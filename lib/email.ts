import 'server-only';
import type Stripe from 'stripe';
import { siteUrl } from './env';
import { formatCents } from './money';
import { TERMS_VERSION, balanceDuePhrase, buildTerms, type RenderedTerms } from './terms';
import { hasUnpricedItems, lineAmountCents } from './types';
import type { Invoice, PaymentType } from './types';

// Email delivery via the Resend REST API (no SDK — mirrors the original
// api/contact.js pattern). If Resend isn't configured yet, sendEmail reports
// { sent: false, error: 'not_configured' } and NEVER throws, so every feature
// keeps working before email is set up.

/**
 * The site's palette and type, restated as literals a mail client can read:
 * six-digit hex and system font stacks only. Web fonts do not load in mail.
 */
export const EMAIL = {
  ground: '#FCFAF5', panel: '#E7EEF0', ink: '#263D49', muted: '#566770',
  accent: '#35698D', onAccent: '#FCFAF5', rule: '#C9D3D8', ruleSoft: '#DDE3E6',
  danger: '#A4372D', success: '#2C6650',
  serif: "Baskerville,'Libre Baskerville',Georgia,'Times New Roman',serif",
  sans: "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif",
  mono: "ui-monospace,Menlo,Consolas,monospace",
} as const;

export const escapeHtml = (str: unknown): string =>
  String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c] as string);

export interface SendResult {
  sent: boolean;
  /** Resend's message id on success. */
  id?: string;
  error?: string;
}

export interface EmailAttachment {
  filename: string;
  /** Base64-encoded file bytes. */
  content: string;
  content_type?: string;
}

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
  /** Plain-text alternative. Resend derives one from the HTML when omitted. */
  text?: string;
  /** Overrides CONTACT_FROM. Must be an address at a domain verified in Resend. */
  from?: string;
  cc?: string[];
  bcc?: string[];
  replyTo?: string;
  attachments?: EmailAttachment[];
}): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = opts.from || process.env.CONTACT_FROM || 'Tailored Taste <onboarding@resend.dev>';

  if (!apiKey) {
    console.error('sendEmail skipped: RESEND_API_KEY not configured.');
    return { sent: false, error: 'not_configured' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(opts.to) ? opts.to : [opts.to],
        ...(opts.cc?.length ? { cc: opts.cc } : {}),
        ...(opts.bcc?.length ? { bcc: opts.bcc } : {}),
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
        subject: opts.subject,
        html: opts.html,
        ...(opts.text ? { text: opts.text } : {}),
        ...(opts.attachments?.length ? { attachments: opts.attachments } : {}),
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error(`Resend error: ${res.status} ${body}`);
      // Surface Resend's own message (e.g. "domain is not verified") — it is
      // the one thing the admin needs to fix the problem.
      let detail = '';
      try {
        const parsed = JSON.parse(body) as { message?: unknown };
        if (typeof parsed.message === 'string') detail = `: ${parsed.message.slice(0, 200)}`;
      } catch {
        /* non-JSON error body */
      }
      return { sent: false, error: `Resend error: ${res.status}${detail}` };
    }
    let id: string | undefined;
    try {
      const parsed = (await res.json()) as { id?: unknown };
      if (typeof parsed.id === 'string') id = parsed.id;
    } catch {
      /* a 2xx without a body still counts as sent */
    }
    return { sent: true, id };
  } catch (err) {
    console.error('Resend request failed:', err);
    return { sent: false, error: err instanceof Error ? err.message : 'send_failed' };
  }
}

// ---------------------------------------------------------------------------
// Branded template helpers. Email-safe inline styles only: six-digit hex, no
// CSS variables, no web fonts (mail clients do not load them), so the serif
// and sans stacks fall back to what the reader's device already has.
// ---------------------------------------------------------------------------

// Outlook desktop does not inherit type into tables, so every <table> restates
// it rather than relying on the wrapper.
const TABLE = `font-family:${EMAIL.sans};color:${EMAIL.ink};`;
// Headings and the wordmark: serif at normal weight, never bold.
const HEADING = `font-family:${EMAIL.serif};font-weight:normal;line-height:1.25;`;
const BUTTON = `background:${EMAIL.accent};color:${EMAIL.onAccent};font-family:${EMAIL.sans};font-weight:bold;text-decoration:none;border-radius:2px;display:inline-block;`;
const LABEL = `font-size:13px;font-weight:bold;color:${EMAIL.muted};`;

export function wrap(content: string): string {
  return `
  <div lang="en" style="background:${EMAIL.ground};padding:32px 16px;font-family:${EMAIL.sans};color:${EMAIL.ink};">
    <div style="max-width:560px;margin:0 auto;background:${EMAIL.ground};border:1px solid ${EMAIL.rule};padding:36px 32px;">
      <div style="text-align:center;margin-bottom:28px;">
        <div style="${HEADING}font-size:26px;color:${EMAIL.ink};">Tailored Taste</div>
        <div style="font-family:${EMAIL.serif};font-size:13px;font-style:italic;color:${EMAIL.muted};margin-top:4px;">Flavors True to You</div>
      </div>
      ${content}
      <div style="border-top:1px solid ${EMAIL.rule};margin-top:32px;padding-top:16px;text-align:center;font-size:12px;color:${EMAIL.muted};">
        Tailored Taste · Miami, Florida
      </div>
    </div>
  </div>`;
}

function lineItemRows(invoice: Invoice): string {
  return invoice.line_items
    .map(item => {
      const amount = lineAmountCents(item);
      const cell =
        amount === null
          ? `<span style="color:${EMAIL.muted};">TBD</span>`
          : formatCents(amount, invoice.currency);
      const note =
        item.pricing === 'tbd' && item.tbd_note
          ? `<div style="font-size:13px;color:${EMAIL.muted};">${escapeHtml(item.tbd_note)}</div>`
          : item.pricing === 'waived'
            ? `<div style="font-size:13px;color:${EMAIL.muted};">not required</div>`
            : '';
      return `
      <tr>
        <td style="padding:6px 12px 6px 0;border-bottom:1px solid ${EMAIL.ruleSoft};">${escapeHtml(item.description)}${note}</td>
        <td style="padding:6px 12px;border-bottom:1px solid ${EMAIL.ruleSoft};text-align:center;color:${EMAIL.muted};">×${item.quantity}</td>
        <td style="padding:6px 0;border-bottom:1px solid ${EMAIL.ruleSoft};text-align:right;">${cell}</td>
      </tr>`;
    })
    .join('');
}

// Escape FIRST, then insert <br /> — the other order would escape away the
// tags, and injecting before escaping would be an XSS hole.
function notesBlock(invoice: Invoice): string {
  if (!invoice.notes) return '';
  const body = escapeHtml(invoice.notes).replace(/\n/g, '<br />');
  return `
    <div style="background:${EMAIL.panel};border:1px solid ${EMAIL.rule};padding:16px 18px;margin:24px 0 0;">
      <p style="${LABEL}margin:0 0 8px;">A note from your chef</p>
      <p style="font-size:15px;color:${EMAIL.ink};margin:0;line-height:1.6;">${body}</p>
    </div>`;
}

function termsBlock(terms: RenderedTerms): string {
  const clauses = terms.clauses
    .map(
      clause => `
      <tr>
        <td style="padding:8px 0 0;">
          <div style="font-size:13px;font-weight:bold;color:${EMAIL.ink};">${escapeHtml(clause.title)}</div>
          <div style="font-size:13px;color:${EMAIL.ink};line-height:1.55;">${escapeHtml(clause.body)}</div>
        </td>
      </tr>`
    )
    .join('');

  return `
    <div style="background:${EMAIL.panel};border:1px solid ${EMAIL.rule};padding:18px;margin:24px 0 0;">
      <p style="font-size:14px;font-weight:bold;color:${EMAIL.ink};margin:0 0 4px;">Service Terms</p>
      <p style="font-size:13px;color:${EMAIL.muted};margin:0 0 6px;">${escapeHtml(terms.intro)}</p>
      <table style="${TABLE}width:100%;border-collapse:collapse;">${clauses}</table>
      <p style="font-size:13px;color:${EMAIL.ink};margin:14px 0 0;">${escapeHtml(terms.closing)}</p>
      <p style="font-size:12px;color:${EMAIL.muted};margin:8px 0 0;">
        <a href="${siteUrl()}/terms" style="color:${EMAIL.accent};">Full terms</a> · v${escapeHtml(terms.version)}
      </p>
    </div>`;
}

export function invoiceEmail(invoice: Invoice): { subject: string; html: string } {
  const link = `${siteUrl()}/invoice/${invoice.token}`;
  const terms = buildTerms(invoice);
  const unpriced = hasUnpricedItems(invoice);

  const dateLines: string[] = [];
  if (terms.serviceDateLabel) {
    dateLines.push(`Service ${escapeHtml(terms.serviceDateLabel)}${invoice.service_time ? ` · ${escapeHtml(invoice.service_time)}` : ''}`);
  }
  if (terms.balanceDueLabel) dateLines.push(`Balance due ${escapeHtml(terms.balanceDueLabel)}`);
  const dates = dateLines.length
    ? `<p style="font-size:14px;color:${EMAIL.muted};text-align:center;margin:4px 0 0;">${dateLines.join('<br />')}</p>`
    : '';

  const pending = unpriced
    ? `<tr>
        <td colspan="2" style="padding:4px 12px 0 0;font-size:13px;color:${EMAIL.muted};">Final total pending</td>
        <td style="padding:4px 0 0;text-align:right;font-size:13px;color:${EMAIL.muted};">+ groceries at cost</td>
      </tr>`
    : '';

  const deposit =
    invoice.deposit_cents && invoice.status !== 'deposit_paid'
      ? `<p style="font-size:15px;text-align:center;margin:12px 0 0;color:${EMAIL.ink};">A deposit of <strong>${formatCents(invoice.deposit_cents, invoice.currency)}</strong> reserves your date${unpriced ? '.' : ' — or pay in full.'}</p>`
      : '';

  const html = wrap(`
    <h2 style="${HEADING}font-size:22px;margin:0 0 6px;text-align:center;color:${EMAIL.ink};">${invoice.description ? escapeHtml(invoice.description) : 'Invoice'}</h2>
    <p style="font-size:15px;text-align:center;margin:0 0 20px;color:${EMAIL.muted};">for ${escapeHtml(invoice.customer_name)}</p>
    <table style="${TABLE}width:100%;font-size:15px;border-collapse:collapse;margin-bottom:16px;">
      ${lineItemRows(invoice)}
      <tr>
        <td colspan="2" style="padding:10px 12px 0 0;font-weight:bold;">${unpriced ? 'Priced so far' : 'Total'}</td>
        <td style="padding:10px 0 0;text-align:right;font-weight:bold;">${formatCents(invoice.total_cents, invoice.currency)}</td>
      </tr>
      ${pending}
    </table>
    ${dates}
    ${deposit}
    <div style="text-align:center;margin:28px 0 8px;">
      <a href="${link}" style="${BUTTON}padding:14px 36px;font-size:15px;">View &amp; Pay Invoice</a>
    </div>
    ${notesBlock(invoice)}
    ${termsBlock(terms)}
    <p style="font-size:13px;color:${EMAIL.muted};text-align:center;margin:16px 0 0;">Payments are processed securely by Stripe.</p>
  `);

  return {
    subject: invoice.description
      ? `${invoice.description} — Invoice from Tailored Taste`
      : 'Invoice from Tailored Taste',
    html,
  };
}

export function receiptEmail(
  invoice: Invoice,
  paidCents: number,
  paymentType: PaymentType,
  // The acceptance THIS payment was made under. Passed in rather than looked
  // up so this stays a pure template; without it the email would pair the
  // current terms version with the date of some earlier acceptance.
  acceptance?: { terms_version: string; accepted_at: string } | null
): { subject: string; html: string } {
  const link = `${siteUrl()}/invoice/${invoice.token}`;
  const remaining = invoice.total_cents - invoice.amount_paid_cents;
  const label =
    paymentType === 'deposit' ? 'deposit payment' : paymentType === 'balance' ? 'balance payment' : 'payment';

  const terms = buildTerms(invoice);
  const unpriced = hasUnpricedItems(invoice);
  const dueLine = ` Due ${escapeHtml(balanceDuePhrase(terms))}.`;

  // While items are unpriced there is deliberately NO pay button: the invoice
  // page has no balance option yet, so a button would lead to a dead end.
  const balanceBlock = unpriced
    ? `<p style="font-size:15px;text-align:center;margin:18px 0 0;">
         Remaining balance <em>so far</em>: <strong>${formatCents(remaining, invoice.currency)}</strong>,
         plus the items still to be priced. I&rsquo;ll email your final balance as soon as they&rsquo;re
         set — it&rsquo;s due ${escapeHtml(balanceDuePhrase(terms))}.
       </p>`
    : remaining > 0
      ? `
      <p style="font-size:15px;text-align:center;margin:18px 0 0;">Remaining balance: <strong>${formatCents(remaining, invoice.currency)}</strong>.${dueLine}</p>
      <div style="text-align:center;margin:18px 0 8px;">
        <a href="${link}" style="${BUTTON}padding:12px 32px;font-size:14px;">Pay Remaining Balance</a>
      </div>`
      : `<p style="font-size:15px;text-align:center;margin:18px 0 0;color:${EMAIL.success};"><strong>This invoice is now paid in full — thank you!</strong></p>`;

  // Restating the acceptance makes this email itself dispute evidence, so the
  // version and the date must be the pair that actually went together.
  const acceptedVersion = acceptance?.terms_version ?? TERMS_VERSION;
  const acceptedAt = acceptance?.accepted_at ?? invoice.terms_accepted_at;
  const acceptedLine = acceptedAt
    ? `<p style="font-size:12px;color:${EMAIL.muted};text-align:center;margin:18px 0 0;">
         You accepted the Tailored Taste service terms (v${escapeHtml(acceptedVersion)}) on
         ${escapeHtml(new Date(acceptedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }))}.
         <a href="${siteUrl()}/terms" style="color:${EMAIL.accent};">Read them again</a>
       </p>`
    : '';

  const html = wrap(`
    <h2 style="${HEADING}font-size:22px;margin:0 0 6px;text-align:center;">Thank you, ${escapeHtml(invoice.customer_name)}!</h2>
    <p style="font-size:15px;text-align:center;margin:0 0 20px;color:${EMAIL.muted};">Your ${label} has been received.</p>
    <table style="${TABLE}width:100%;font-size:15px;border-collapse:collapse;">
      <tr>
        <td style="padding:8px 12px 8px 0;color:${EMAIL.muted};">For</td>
        <td style="padding:8px 0;text-align:right;">${invoice.description ? escapeHtml(invoice.description) : 'Invoice'}</td>
      </tr>
      <tr>
        <td style="padding:8px 12px 8px 0;color:${EMAIL.muted};border-top:1px solid ${EMAIL.ruleSoft};">Amount paid</td>
        <td style="padding:8px 0;text-align:right;border-top:1px solid ${EMAIL.ruleSoft};font-weight:bold;">${formatCents(paidCents, invoice.currency)}</td>
      </tr>
    </table>
    ${balanceBlock}
    ${acceptedLine}
    <p style="font-size:13px;color:${EMAIL.muted};text-align:center;margin:20px 0 0;">You can view your invoice anytime at <a href="${link}" style="color:${EMAIL.accent};">your invoice page</a>. Payments are processed securely by Stripe.</p>
  `);

  return {
    subject: invoice.description
      ? `Receipt — ${invoice.description} — Tailored Taste`
      : 'Receipt from Tailored Taste',
    html,
  };
}

export function adminPaymentNotification(
  invoice: Invoice,
  paidCents: number,
  paymentType: PaymentType
): { subject: string; html: string } {
  const remaining = invoice.total_cents - invoice.amount_paid_cents;
  const html = wrap(`
    <h2 style="${HEADING}font-size:20px;margin:0 0 12px;text-align:center;">Payment received</h2>
    <p style="font-size:15px;margin:0;text-align:center;">
      <strong>${escapeHtml(invoice.customer_name)}</strong> paid
      <strong>${formatCents(paidCents, invoice.currency)}</strong> (${paymentType})
      on ${invoice.description ? `&quot;${escapeHtml(invoice.description)}&quot; (invoice #${invoice.invoice_number})` : `invoice #${invoice.invoice_number}`}.
    </p>
    <p style="font-size:14px;color:${EMAIL.muted};text-align:center;margin:12px 0 0;">
      ${
        remaining > 0
          ? `Remaining balance${hasUnpricedItems(invoice) ? ' so far' : ''}: ${formatCents(remaining, invoice.currency)}` +
            (hasUnpricedItems(invoice)
              ? ` + ${invoice.line_items.filter(i => i.pricing === 'tbd').length} unpriced item(s)`
              : '')
          : 'Invoice is now paid in full.'
      }
    </p>
  `);
  return {
    subject: `Payment: ${formatCents(paidCents, invoice.currency)} on invoice #${invoice.invoice_number}`,
    html,
  };
}

/**
 * Sent when the chef prices a TBD item (usually groceries). Never a bare
 * "your invoice was updated" — it states the item, the old and new totals,
 * the new balance and its deadline, and restates the terms, so the email
 * itself stands as customer_communication evidence in a dispute.
 */
export function invoiceUpdatedEmail(
  invoice: Invoice,
  change: { itemDescription: string; previousTotalCents: number }
): { subject: string; html: string } {
  const link = `${siteUrl()}/invoice/${invoice.token}`;
  const terms = buildTerms(invoice);
  const remaining = Math.max(invoice.total_cents - invoice.amount_paid_cents, 0);
  const stillUnpriced = hasUnpricedItems(invoice);
  const dueLine = `due ${escapeHtml(balanceDuePhrase(terms))}`;

  const payButton =
    remaining > 0 && !stillUnpriced
      ? `<div style="text-align:center;margin:24px 0 8px;">
           <a href="${link}" style="${BUTTON}padding:14px 36px;font-size:15px;">View &amp; Pay Balance</a>
         </div>`
      : `<div style="text-align:center;margin:24px 0 8px;">
           <a href="${link}" style="${BUTTON}padding:14px 36px;font-size:15px;">View Your Invoice</a>
         </div>`;

  const html = wrap(`
    <h2 style="${HEADING}font-size:22px;margin:0 0 6px;text-align:center;color:${EMAIL.ink};">Your updated invoice</h2>
    <p style="font-size:15px;text-align:center;margin:0 0 20px;color:${EMAIL.muted};">${invoice.description ? escapeHtml(invoice.description) : 'Invoice'}</p>
    <p style="font-size:15px;margin:0 0 16px;line-height:1.6;">
      Hi ${escapeHtml(invoice.customer_name)} — I&rsquo;ve added the final cost for
      <strong>${escapeHtml(change.itemDescription)}</strong>. As noted on your invoice, this was billed at
      actual cost with no markup, and it&rsquo;s itemised below.
    </p>
    <table style="${TABLE}width:100%;font-size:15px;border-collapse:collapse;margin-bottom:16px;">
      ${lineItemRows(invoice)}
      <tr>
        <td colspan="2" style="padding:10px 12px 0 0;color:${EMAIL.muted};">Previous total</td>
        <td style="padding:10px 0 0;text-align:right;color:${EMAIL.muted};">${formatCents(change.previousTotalCents, invoice.currency)}</td>
      </tr>
      <tr>
        <td colspan="2" style="padding:4px 12px 0 0;font-weight:bold;">${stillUnpriced ? 'Priced so far' : 'New total'}</td>
        <td style="padding:4px 0 0;text-align:right;font-weight:bold;">${formatCents(invoice.total_cents, invoice.currency)}</td>
      </tr>
      ${
        invoice.amount_paid_cents > 0
          ? `<tr>
               <td colspan="2" style="padding:4px 12px 0 0;color:${EMAIL.muted};">Already paid</td>
               <td style="padding:4px 0 0;text-align:right;color:${EMAIL.muted};">&minus;${formatCents(invoice.amount_paid_cents, invoice.currency)}</td>
             </tr>`
          : ''
      }
      <tr>
        <td colspan="2" style="padding:8px 12px 0 0;font-weight:bold;border-top:1px solid ${EMAIL.ruleSoft};">Balance ${stillUnpriced ? 'so far' : 'due'}</td>
        <td style="padding:8px 0 0;text-align:right;font-weight:bold;border-top:1px solid ${EMAIL.ruleSoft};">${formatCents(remaining, invoice.currency)}</td>
      </tr>
    </table>
    <p style="font-size:15px;text-align:center;margin:0;">
      ${
        stillUnpriced
          ? 'There are still items to price — I&rsquo;ll email you again once your final balance is set.'
          : `Your balance is ${dueLine}.`
      }
    </p>
    ${payButton}
    ${notesBlock(invoice)}
    ${termsBlock(terms)}
    <p style="font-size:13px;color:${EMAIL.muted};text-align:center;margin:16px 0 0;">Payments are processed securely by Stripe.</p>
  `);

  return {
    subject: invoice.description
      ? `Your updated invoice — ${invoice.description} — Tailored Taste`
      : 'Your updated invoice — Tailored Taste',
    html,
  };
}

/**
 * Internal alert: money was captured against a voided or already-paid invoice.
 * The payment is recorded but deliberately NOT applied, so a human must refund.
 */
export function terminalPaymentAlert(
  invoice: Invoice,
  payment: { id: string; amount_cents: number; payment_type: PaymentType; stripe_payment_intent_id: string | null },
  sessionId: string
): string {
  return wrap(`
    <h2 style="${HEADING}font-size:20px;margin:0 0 12px;text-align:center;color:${EMAIL.danger};">Refund owed</h2>
    <p style="font-size:15px;margin:0 0 12px;line-height:1.6;">
      A payment of <strong>${formatCents(payment.amount_cents, invoice.currency)}</strong> (${escapeHtml(payment.payment_type)})
      was captured for <strong>${escapeHtml(invoice.customer_name)}</strong> on invoice
      #${invoice.invoice_number}, which is already <strong>${escapeHtml(invoice.status)}</strong>.
      The payment was <em>not</em> applied to the invoice — refund it in Stripe.
    </p>
    <table style="${TABLE}width:100%;font-size:13px;border-collapse:collapse;">
      <tr><td style="padding:5px 12px 5px 0;color:${EMAIL.muted};">Session</td><td style="padding:5px 0;text-align:right;font-family:${EMAIL.mono};">${escapeHtml(sessionId)}</td></tr>
      <tr><td style="padding:5px 12px 5px 0;color:${EMAIL.muted};">PaymentIntent</td><td style="padding:5px 0;text-align:right;font-family:${EMAIL.mono};">${escapeHtml(payment.stripe_payment_intent_id ?? '—')}</td></tr>
    </table>
    <p style="font-size:14px;margin:16px 0 0;">
      <a href="${siteUrl()}/admin/invoices/${invoice.id}" style="color:${EMAIL.accent};">Open the invoice in the admin</a>
    </p>
  `);
}

/** Internal alert. Disputes have a hard deadline; missing it loses by default. */
export function disputeAlertEmail(
  dispute: Stripe.Dispute,
  invoice: Invoice | null,
  dueBy: string,
  eventType: string
): { subject: string; html: string } {
  const amount = formatCents(dispute.amount, dispute.currency);
  const invoiceLine = invoice
    ? `Invoice #${invoice.invoice_number} — ${escapeHtml(invoice.customer_name)} (${escapeHtml(invoice.customer_email)})<br />
       <a href="${siteUrl()}/admin/invoices/${invoice.id}" style="color:${EMAIL.accent};">Open it in the admin</a>`
    : 'Could not match this dispute to an invoice automatically.';

  const html = wrap(`
    <h2 style="${HEADING}font-size:20px;margin:0 0 12px;text-align:center;color:${eventType === 'charge.dispute.closed' ? EMAIL.ink : EMAIL.danger};">
      ${eventType === 'charge.dispute.closed' ? 'Dispute closed' : 'Payment disputed'}
    </h2>
    <table style="${TABLE}width:100%;font-size:14px;border-collapse:collapse;">
      <tr><td style="padding:6px 12px 6px 0;color:${EMAIL.muted};">Amount</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${amount}</td></tr>
      <tr><td style="padding:6px 12px 6px 0;color:${EMAIL.muted};">Reason</td><td style="padding:6px 0;text-align:right;">${escapeHtml(dispute.reason)}</td></tr>
      <tr><td style="padding:6px 12px 6px 0;color:${EMAIL.muted};">Status</td><td style="padding:6px 0;text-align:right;">${escapeHtml(dispute.status)}</td></tr>
      <tr><td style="padding:6px 12px 6px 0;color:${EMAIL.muted};">Respond by</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${escapeHtml(dueBy)}</td></tr>
      <tr><td style="padding:6px 12px 6px 0;color:${EMAIL.muted};">Dispute ID</td><td style="padding:6px 0;text-align:right;font-family:${EMAIL.mono};font-size:12px;">${escapeHtml(dispute.id)}</td></tr>
    </table>
    <p style="font-size:14px;margin:16px 0 0;line-height:1.6;">${invoiceLine}</p>
    ${
      eventType === 'charge.dispute.closed'
        ? ''
        : `<p style="font-size:14px;margin:16px 0 0;line-height:1.6;">
             <strong>Respond before the deadline — missing it loses automatically.</strong>
             Open Stripe &rarr; Payments &rarr; Disputes. Paste the terms text from the invoice&rsquo;s
             Terms Acceptance card into &ldquo;cancellation policy disclosure&rdquo;, and attach your
             service-date confirmation and any photos.
           </p>`
    }
  `);

  return {
    subject:
      eventType === 'charge.dispute.closed'
        ? `Dispute ${dispute.status} — ${amount}`
        : `⚠️ DISPUTE ${amount} — respond by ${dueBy}`,
    html,
  };
}
