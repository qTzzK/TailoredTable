// DEV-ONLY REVIEW AID. Renders each email template from fixture data so the
// styling can be reviewed in a browser without a database, Stripe or Resend.
// Nothing is sent. Returns 404 outside `next dev`.
//
//   GET /api/dev/email-preview                  index of every template
//   GET /api/dev/email-preview?template=<name>  that template's HTML

import type Stripe from 'stripe';
import {
  EMAIL,
  adminPaymentNotification,
  disputeAlertEmail,
  escapeHtml,
  invoiceEmail,
  invoiceUpdatedEmail,
  receiptEmail,
  terminalPaymentAlert,
} from '@/lib/email';
import { plainToHtml } from '@/lib/outbound-mail';
import { TERMS_VERSION } from '@/lib/terms';
import type { Invoice } from '@/lib/types';

export const dynamic = 'force-dynamic';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const SENT: Invoice = {
  id: '00000000-0000-4000-8000-000000001042',
  invoice_number: 1042,
  token: 'dev-preview-token',
  created_at: '2026-11-02T15:20:00Z',
  updated_at: '2026-11-03T10:05:00Z',
  customer_name: 'Marisol Ferrer',
  customer_email: 'marisol.ferrer@example.com',
  description: 'Anniversary Dinner for 8',
  notes:
    "Menu is set: burrata & heirloom tomato, braised short rib, olive oil cake.\n\nI'll arrive around 4:30 to set up — street parking out front is fine.",
  line_items: [
    { id: 'item-1', description: 'Four-course dinner', quantity: 8, pricing: 'priced', unit_amount_cents: 14500 },
    { id: 'item-2', description: 'Service & cleanup', quantity: 1, pricing: 'priced', unit_amount_cents: 18000 },
  ],
  currency: 'usd',
  total_cents: 134000,
  deposit_cents: 40000,
  amount_paid_cents: 0,
  status: 'sent',
  due_date: null,
  service_date: '2026-12-12',
  service_time: '6:30 PM',
  sent_at: '2026-11-02T15:31:00Z',
  paid_at: null,
  voided_at: null,
  terms_accepted_at: null,
  last_email_status: 'sent',
  last_email_error: null,
};

/** Same booking with groceries still to be priced and one waived item. */
const SENT_TBD: Invoice = {
  ...SENT,
  line_items: [
    ...SENT.line_items,
    {
      id: 'item-3',
      description: 'Groceries',
      quantity: 1,
      pricing: 'tbd',
      unit_amount_cents: null,
      tbd_note: 'billed at cost, usually $250–$350',
      origin: 'tbd',
    },
    { id: 'item-4', description: 'Travel', quantity: 1, pricing: 'waived', unit_amount_cents: 0, origin: 'tbd' },
  ],
};

const DEPOSIT_PAID: Invoice = {
  ...SENT,
  status: 'deposit_paid',
  amount_paid_cents: 40000,
  terms_accepted_at: '2026-11-03T10:04:00Z',
};

const DEPOSIT_PAID_TBD: Invoice = { ...DEPOSIT_PAID, line_items: SENT_TBD.line_items };

/** After the groceries were priced: the "updated invoice" state. */
const REPRICED: Invoice = {
  ...DEPOSIT_PAID,
  line_items: [
    ...SENT.line_items,
    {
      id: 'item-3',
      description: 'Groceries',
      quantity: 1,
      pricing: 'priced',
      unit_amount_cents: 28640,
      origin: 'tbd',
      priced_at: '2026-12-09T20:15:00Z',
    },
  ],
  total_cents: 162640,
};

const PAID: Invoice = {
  ...REPRICED,
  status: 'paid',
  amount_paid_cents: 162640,
  paid_at: '2026-12-10T09:00:00Z',
};

const VOID: Invoice = { ...SENT, status: 'void', voided_at: '2026-11-20T12:00:00Z' };

const ACCEPTANCE = { terms_version: TERMS_VERSION, accepted_at: '2026-11-03T10:04:00Z' };

function dispute(status: string): Stripe.Dispute {
  // Only the fields the template reads.
  return {
    id: 'dp_1QdevPreview0000000000',
    amount: 40000,
    currency: 'usd',
    reason: 'product_not_received',
    status,
  } as unknown as Stripe.Dispute;
}

const PLAIN_BODY =
  'Hi Marisol,\n\nThe service agreement for your anniversary dinner is attached. Have a read and send back any questions.\n\nA couple of things to confirm:\n- final guest count by December 10\n- any allergies I should plan around\n\nTalk soon,\nGaby';

interface Preview {
  label: string;
  /** Who receives it, for the index page only. */
  audience: 'Customer' | 'Admin';
  render: () => { subject: string; html: string };
}

const TEMPLATES: Record<string, Preview> = {
  invoice: {
    label: 'Invoice, with deposit, note and terms',
    audience: 'Customer',
    render: () => invoiceEmail(SENT),
  },
  'invoice-tbd': {
    label: 'Invoice, with a TBD item and a waived item',
    audience: 'Customer',
    render: () => invoiceEmail(SENT_TBD),
  },
  'receipt-deposit': {
    label: 'Receipt, deposit paid, balance remaining (pay button)',
    audience: 'Customer',
    render: () => receiptEmail(DEPOSIT_PAID, 40000, 'deposit', ACCEPTANCE),
  },
  'receipt-deposit-tbd': {
    label: 'Receipt, deposit paid, items still to be priced (no button)',
    audience: 'Customer',
    render: () => receiptEmail(DEPOSIT_PAID_TBD, 40000, 'deposit', ACCEPTANCE),
  },
  'receipt-balance': {
    label: 'Receipt, balance paid, paid in full',
    audience: 'Customer',
    render: () => receiptEmail(PAID, 122640, 'balance', ACCEPTANCE),
  },
  'receipt-full': {
    label: 'Receipt, paid in full in one payment, no acceptance passed',
    audience: 'Customer',
    render: () => receiptEmail({ ...PAID, terms_accepted_at: null }, 162640, 'full'),
  },
  'invoice-updated': {
    label: 'Updated invoice, item priced, balance due',
    audience: 'Customer',
    render: () => invoiceUpdatedEmail(REPRICED, { itemDescription: 'Groceries', previousTotalCents: 134000 }),
  },
  'invoice-updated-tbd': {
    label: 'Updated invoice, one item priced, another still TBD',
    audience: 'Customer',
    render: () =>
      invoiceUpdatedEmail(
        {
          ...REPRICED,
          line_items: [
            ...REPRICED.line_items,
            { id: 'item-5', description: 'Wine pairing', quantity: 1, pricing: 'tbd', unit_amount_cents: null, origin: 'tbd' },
          ],
        },
        { itemDescription: 'Groceries', previousTotalCents: 134000 }
      ),
  },
  'admin-payment': {
    label: 'Payment notification, balance remaining',
    audience: 'Admin',
    render: () => adminPaymentNotification(DEPOSIT_PAID, 40000, 'deposit'),
  },
  'admin-payment-full': {
    label: 'Payment notification, paid in full',
    audience: 'Admin',
    render: () => adminPaymentNotification(PAID, 122640, 'balance'),
  },
  'refund-owed': {
    label: 'Refund owed (payment captured on a void invoice)',
    audience: 'Admin',
    render: () => ({
      // The subject for this alert is composed by the Stripe webhook, not by
      // the template, so there is none to show here.
      subject: '(subject is set by the webhook)',
      html: terminalPaymentAlert(
        VOID,
        { id: 'pay_dev_1', amount_cents: 40000, payment_type: 'deposit', stripe_payment_intent_id: 'pi_3QdevPreview000000000' },
        'cs_test_a1B2c3D4e5F6g7H8i9J0kDevPreview'
      ),
    }),
  },
  'dispute-opened': {
    label: 'Dispute opened',
    audience: 'Admin',
    render: () => disputeAlertEmail(dispute('needs_response'), DEPOSIT_PAID, 'December 3, 2026', 'charge.dispute.created'),
  },
  'dispute-opened-unmatched': {
    label: 'Dispute opened, no matching invoice',
    audience: 'Admin',
    render: () => disputeAlertEmail(dispute('needs_response'), null, 'December 3, 2026', 'charge.dispute.created'),
  },
  'dispute-closed': {
    label: 'Dispute closed',
    audience: 'Admin',
    render: () => disputeAlertEmail(dispute('won'), DEPOSIT_PAID, 'December 3, 2026', 'charge.dispute.closed'),
  },
  plain: {
    label: 'Admin-composed email (plainToHtml)',
    audience: 'Customer',
    render: () => ({ subject: 'Anniversary Dinner for 8 — Tailored Taste', html: plainToHtml(PLAIN_BODY) }),
  },
};

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

function page(title: string, body: string): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" /><title>${escapeHtml(title)}</title></head><body style="margin:0;">${body}</body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  );
}

export async function GET(req: Request): Promise<Response> {
  if (process.env.NODE_ENV !== 'development') {
    return new Response('Not found', { status: 404 });
  }

  const name = new URL(req.url).searchParams.get('template');

  if (!name) {
    const rows = Object.entries(TEMPLATES)
      .map(([key, preview]) => {
        const { subject } = preview.render();
        return `<li style="margin:0 0 14px;">
          <a href="?template=${encodeURIComponent(key)}" style="color:${EMAIL.accent};font-weight:bold;">${escapeHtml(key)}</a>
          <span style="color:${EMAIL.muted};"> · ${escapeHtml(preview.audience)}</span><br />
          ${escapeHtml(preview.label)}<br />
          <span style="color:${EMAIL.muted};font-size:13px;">Subject: ${escapeHtml(subject)}</span>
        </li>`;
      })
      .join('');
    return page(
      'Email previews (dev)',
      `<div style="max-width:640px;margin:0 auto;padding:32px 16px;font-family:${EMAIL.sans};font-size:15px;line-height:1.5;color:${EMAIL.ink};">
        <h1 style="font-size:22px;margin:0 0 4px;">Email previews</h1>
        <p style="margin:0 0 24px;color:${EMAIL.muted};">Dev only. Rendered from fixtures; nothing is sent. <a href="/dev/kit" style="color:${EMAIL.accent};">Component kit</a></p>
        <ul style="list-style:none;margin:0;padding:0;">${rows}</ul>
      </div>`
    );
  }

  const preview = Object.prototype.hasOwnProperty.call(TEMPLATES, name) ? TEMPLATES[name] : null;
  if (!preview) {
    return new Response(`Unknown template "${name}".`, { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }

  const { subject, html } = preview.render();
  return page(subject, html);
}
