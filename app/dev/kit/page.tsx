// DEV-ONLY REVIEW AID. Renders the admin and invoice components against
// fixture data so the styling can be reviewed without a database, a session
// or Stripe. Returns 404 outside `next dev`. Nothing here is linked from the
// site, and nothing here should be imported by real pages.
//
// The interactive admin components (InvoiceActions, PriceItemControl) are the
// real ones: their buttons call the real admin API with a fixture id, which
// answers 401/404. InvoicePayment is NOT mounted, because importing it loads
// Stripe.js from the network; its markup is reproduced statically below.

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import InvoiceTerms from '@/components/InvoiceTerms';
import InvoiceActions from '@/components/admin/InvoiceActions';
import InvoiceTable from '@/components/admin/InvoiceTable';
import PaymentsTable, { type PaymentWithInvoice } from '@/components/admin/PaymentsTable';
import PriceItemControl from '@/components/admin/PriceItemControl';
import SentEmailsTable, { type SentEmailWithInvoice } from '@/components/admin/SentEmailsTable';
import { formatCents } from '@/lib/money';
import { buildTerms } from '@/lib/terms';
import { hasUnpricedItems, lineAmountCents } from '@/lib/types';
import type { Invoice, InvoiceStatus, Payment } from '@/lib/types';
import Icon from '@/components/Icon';
import '../../admin-invoice.css';
import '../../terms-invoice-extras.css';

export const metadata: Metadata = {
  title: 'Component kit (dev)',
  robots: { index: false, follow: false },
};

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const OPEN_INVOICE: Invoice = {
  id: '00000000-0000-4000-8000-000000001042',
  invoice_number: 1042,
  token: 'dev-kit-token',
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
  currency: 'usd',
  total_cents: 134000,
  deposit_cents: 40000,
  amount_paid_cents: 40000,
  status: 'deposit_paid',
  due_date: null,
  service_date: '2026-12-12',
  service_time: '6:30 PM',
  sent_at: '2026-11-02T15:31:00Z',
  paid_at: null,
  voided_at: null,
  terms_accepted_at: '2026-11-03T10:04:00Z',
  last_email_status: 'sent',
  last_email_error: null,
};

const PAID_INVOICE: Invoice = {
  ...OPEN_INVOICE,
  id: '00000000-0000-4000-8000-000000001038',
  invoice_number: 1038,
  customer_name: 'Daniel Okafor',
  customer_email: 'daniel.okafor@example.com',
  description: 'Weekly Meal Prep, November',
  notes: null,
  line_items: [
    { id: 'item-1', description: 'Weekly meal prep', quantity: 4, pricing: 'priced', unit_amount_cents: 32000 },
    { id: 'item-2', description: 'Groceries', quantity: 1, pricing: 'priced', unit_amount_cents: 41875, origin: 'tbd' },
  ],
  total_cents: 169875,
  deposit_cents: 50000,
  amount_paid_cents: 169875,
  status: 'paid',
  service_date: '2026-11-09',
  service_time: null,
  paid_at: '2026-11-07T18:12:00Z',
};

function variant(status: InvoiceStatus, number: number, patch: Partial<Invoice>): Invoice {
  return {
    ...OPEN_INVOICE,
    id: `00000000-0000-4000-8000-00000000${number}`,
    invoice_number: number,
    status,
    amount_paid_cents: 0,
    terms_accepted_at: null,
    ...patch,
  };
}

const INVOICES: Invoice[] = [
  variant('draft', 1044, {
    customer_name: 'Priya Raman',
    customer_email: 'priya.raman@example.com',
    description: 'Retreat Catering, 3 days',
    line_items: [{ id: 'a', description: 'Retreat catering', quantity: 3, pricing: 'priced', unit_amount_cents: 95000 }],
    total_cents: 285000,
    deposit_cents: null,
    service_date: null,
    service_time: null,
    sent_at: null,
  }),
  variant('sent', 1043, {
    customer_name: 'Tomás Villanueva',
    customer_email: 'tomas.villanueva@example.com',
    line_items: OPEN_INVOICE.line_items.slice(0, 2),
    service_date: '2026-12-20',
  }),
  OPEN_INVOICE,
  PAID_INVOICE,
  variant('void', 1036, {
    customer_name: 'Helen Abernathy-Castellanos',
    customer_email: 'helen.abernathy.castellanos@example.com',
    line_items: OPEN_INVOICE.line_items.slice(0, 1),
    total_cents: 116000,
    deposit_cents: null,
    service_date: '2026-10-18',
    voided_at: '2026-10-10T12:00:00Z',
  }),
];

const STATUSES: { status: InvoiceStatus; label: string }[] = [
  { status: 'draft', label: 'Draft' },
  { status: 'sent', label: 'Sent' },
  { status: 'deposit_paid', label: 'Deposit Paid' },
  { status: 'paid', label: 'Paid' },
  { status: 'void', label: 'Void' },
];

function payment(
  id: string,
  invoice: Invoice,
  patch: Pick<Payment, 'amount_cents' | 'payment_type' | 'paid_at'> & Partial<Payment>
): PaymentWithInvoice {
  return {
    id,
    invoice_id: invoice.id,
    stripe_session_id: `cs_test_a1B2c3D4e5F6g7H8i9J0k${id}`,
    stripe_payment_intent_id: `pi_3QdevKit${id}`,
    status: 'succeeded',
    created_at: patch.paid_at ?? '2026-11-03T10:05:00Z',
    invoices: {
      id: invoice.id,
      invoice_number: invoice.invoice_number,
      customer_name: invoice.customer_name,
      customer_email: invoice.customer_email,
      currency: invoice.currency,
    },
    ...patch,
  };
}

const PAYMENTS: PaymentWithInvoice[] = [
  payment('p1', OPEN_INVOICE, { amount_cents: 40000, payment_type: 'deposit', paid_at: '2026-11-03T10:05:00Z' }),
  payment('p2', PAID_INVOICE, { amount_cents: 50000, payment_type: 'deposit', paid_at: '2026-10-28T14:40:00Z' }),
  payment('p3', PAID_INVOICE, {
    amount_cents: 119875,
    payment_type: 'manual',
    paid_at: '2026-11-07T18:12:00Z',
    stripe_payment_intent_id: null,
  }),
  // Settled without a payment intent on the row: falls back to the session id.
  payment('p4', INVOICES[1], {
    amount_cents: 134000,
    payment_type: 'full',
    paid_at: '2026-11-05T09:02:00Z',
    stripe_payment_intent_id: null,
  }),
];

const SENT_EMAILS: SentEmailWithInvoice[] = [
  {
    id: 'e1',
    invoice_id: OPEN_INVOICE.id,
    from_address: 'Gaby Mendez <gaby@mytailoredtaste.com>',
    to_addresses: [OPEN_INVOICE.customer_email],
    cc_addresses: ['events@example.com'],
    reply_to: null,
    subject: 'Anniversary Dinner for 8 — Tailored Taste',
    body_text: 'Hi Marisol,\n\nThe contract is attached.',
    attachments: [{ filename: 'service-agreement.pdf', size: 184320, content_type: 'application/pdf' }],
    status: 'sent',
    resend_id: 're_devkit_1',
    error: null,
    created_at: '2026-11-02T16:02:00Z',
    invoices: { id: OPEN_INVOICE.id, invoice_number: 1042, customer_name: OPEN_INVOICE.customer_name },
  },
  {
    id: 'e2',
    invoice_id: null,
    from_address: 'hello@mytailoredtaste.com',
    to_addresses: ['newclient@example.com'],
    cc_addresses: [],
    reply_to: null,
    subject: 'Following up on your enquiry',
    body_text: 'Hi,\n\nJust following up.',
    attachments: [],
    status: 'failed',
    resend_id: null,
    error: 'Resend error: 403: The mytailoredtaste.com domain is not verified.',
    created_at: '2026-11-01T11:15:00Z',
    invoices: null,
  },
  {
    id: 'e3',
    invoice_id: PAID_INVOICE.id,
    from_address: 'Gaby Mendez <gaby@mytailoredtaste.com>',
    to_addresses: [PAID_INVOICE.customer_email],
    cc_addresses: [],
    reply_to: null,
    subject: 'Next month’s menu',
    body_text: 'Hi Daniel,\n\nHere is the plan.',
    attachments: [],
    status: 'sending',
    resend_id: null,
    error: null,
    created_at: '2026-11-08T08:30:00Z',
    invoices: { id: PAID_INVOICE.id, invoice_number: 1038, customer_name: PAID_INVOICE.customer_name },
  },
];

const STRIPE_BASE = 'https://dashboard.stripe.com/test';

function fmtDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function KitSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="admin-card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** The public invoice card, mirroring app/invoice/[token]/page.tsx. */
function PublicInvoice({ invoice, children }: { invoice: Invoice; children?: React.ReactNode }) {
  const terms = buildTerms(invoice);
  const unpriced = hasUnpricedItems(invoice);
  const unpricedCount = invoice.line_items.filter(i => i.pricing === 'tbd').length;
  const remaining = invoice.total_cents - invoice.amount_paid_cents;

  return (
    <div className="invoice-card">
      <div className="invoice-card-header">
        <span className="invoice-number">Invoice</span>
        <div className="invoice-meta">
          Issued {fmtDate(invoice.created_at)}
          {terms.serviceDateLabel && (
            <>
              <br />
              <span className="invoice-meta-strong">
                Service {terms.serviceDateLabel}
                {invoice.service_time ? ` · ${invoice.service_time}` : ''}
              </span>
            </>
          )}
          {terms.balanceDueLabel && invoice.status !== 'paid' && (
            <>
              <br />
              Balance due {terms.balanceDueLabel}
            </>
          )}
        </div>
      </div>

      <div className="invoice-billto">
        <p className="admin-detail-label">Billed to</p>
        <p className="admin-detail-value">
          {invoice.customer_name}
          <br />
          <span className="text-muted">{invoice.customer_email}</span>
        </p>
        {invoice.description && <p className="admin-note">{invoice.description}</p>}
      </div>

      <table className="invoice-items">
        <thead>
          <tr>
            <th>Item</th>
            <th className="num">Qty</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.line_items.map((item, i) => {
            const amount = lineAmountCents(item);
            return (
              <tr key={item.id ?? i}>
                <td>
                  {item.description}
                  {item.pricing === 'tbd' && item.tbd_note && (
                    <span className="invoice-item-note">{item.tbd_note}</span>
                  )}
                  {item.pricing === 'waived' && <span className="invoice-item-note">not required</span>}
                </td>
                <td className="num">{item.quantity}</td>
                <td className="num">
                  {amount === null ? <span className="invoice-tbd">TBD</span> : formatCents(amount, invoice.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="invoice-total-row">
        <span>{unpriced ? 'Priced so far' : 'Total'}</span>
        <span>{formatCents(invoice.total_cents, invoice.currency)}</span>
      </div>
      {unpriced && (
        <div className="invoice-subrow">
          <span>Still to be priced</span>
          <span>
            {unpricedCount} item{unpricedCount === 1 ? '' : 's'} — you&apos;ll be emailed
          </span>
        </div>
      )}
      {invoice.amount_paid_cents > 0 && (
        <>
          <div className="invoice-subrow">
            <span>Paid</span>
            <span>−{formatCents(invoice.amount_paid_cents, invoice.currency)}</span>
          </div>
          <div className="invoice-subrow invoice-subrow-strong">
            <span>{unpriced ? 'Balance so far' : 'Balance due'}</span>
            <span>{formatCents(Math.max(remaining, 0), invoice.currency)}</span>
          </div>
        </>
      )}

      {invoice.notes && (
        <div className="invoice-notes">
          <p className="admin-detail-label">A note from your chef</p>
          <p className="invoice-notes-body">{invoice.notes}</p>
        </div>
      )}

      <InvoiceTerms terms={terms} />

      {children}
    </div>
  );
}

export default function DevKitPage() {
  if (process.env.NODE_ENV !== 'development') notFound();

  const tbdItem = OPEN_INVOICE.line_items[2];
  const paidPayments = PAYMENTS.filter(p => p.invoice_id === PAID_INVOICE.id);

  return (
    <>
      <div className="admin-shell">
        {/* Static copy of app/admin/(dashboard)/layout.tsx. The real Sign Out
            button would end the session, so it is plain markup here. */}
        <header className="admin-header">
          <Link href="/dev/kit" className="admin-header-brand">
            Tailored Taste <span>Admin</span>
          </Link>
          <div className="admin-header-actions">
            <Link href="/api/dev/email-preview" className="btn btn-outline btn-sm">
              Email previews
            </Link>
            <span className="btn btn-outline btn-sm">Compose Email</span>
            <span className="btn btn-primary btn-sm">New Invoice</span>
            <button type="button" className="btn btn-outline btn-sm">
              Sign Out
            </button>
          </div>
        </header>

        <main className="admin-main">
          <div className="admin-title-row">
            <h1 className="admin-title">
              Component kit{' '}
              <span className="status-pill status-sent" style={{ verticalAlign: 'middle' }}>
                Dev only
              </span>
            </h1>
            <Link href="/api/dev/email-preview" className="admin-tab">
              Email previews
            </Link>
          </div>

          <nav className="admin-tabs" aria-label="Invoices">
            <a href="#tables" className="admin-tab active" aria-current="page">
              Active
            </a>
            <a href="#tables" className="admin-tab">
              Completed
            </a>
            <a href="#tables" className="admin-tab">
              Payments
            </a>
            <a href="#tables" className="admin-tab">
              Emails
            </a>
            <a href="#tables" className="admin-tab">
              Void
            </a>
          </nav>

          <KitSection title="Status pills">
            <div className="admin-actions-row">
              {STATUSES.map(s => (
                <span key={s.status} className={`status-pill status-${s.status}`}>
                  {s.label}
                </span>
              ))}
            </div>
          </KitSection>

          <KitSection title="Buttons">
            <div className="admin-actions-row">
              <button type="button" className="btn btn-primary">
                Primary
              </button>
              <button type="button" className="btn btn-outline">
                Outline
              </button>
              <button type="button" className="btn btn-danger">
                Danger
              </button>
              <button type="button" className="btn btn-primary" disabled>
                Primary disabled
              </button>
              <button type="button" className="btn btn-outline" disabled>
                Outline disabled
              </button>
            </div>
            <div className="admin-actions-row" style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-primary btn-sm">
                Primary small
              </button>
              <button type="button" className="btn btn-outline btn-sm">
                Outline small
              </button>
              <button type="button" className="btn btn-danger btn-sm">
                Danger small
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled>
                Small disabled
              </button>
              <button type="button" className="btn btn-danger btn-sm" disabled>
                Danger disabled
              </button>
            </div>
            <p className="admin-note">
              Links: <a href="#tables" className="link">a .link</a> and <span className="text-muted">.text-muted</span>.
            </p>
          </KitSection>

          <div className="admin-form">
            <KitSection title="Form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="kit_name">Name</label>
                  <input type="text" id="kit_name" defaultValue="Marisol Ferrer" />
                </div>
                <div className="form-group">
                  <label htmlFor="kit_email">Email</label>
                  <input type="email" id="kit_email" placeholder="customer@example.com" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="kit_select">Send as</label>
                  <select id="kit_select" defaultValue="gaby">
                    <option value="gaby">Gaby Mendez &lt;gaby@mytailoredtaste.com&gt;</option>
                    <option value="hello">Tailored Taste &lt;hello@mytailoredtaste.com&gt;</option>
                    <option value="custom">Custom…</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="kit_date">Service date (optional)</label>
                  <input type="date" id="kit_date" defaultValue="2026-12-12" />
                  <p className="form-hint">The day you cook. Fills the real dates into the terms.</p>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="kit_local">Address</label>
                <div className="mail-from-row">
                  <input type="text" id="kit_local" defaultValue="gaby" />
                  <span className="mail-from-domain">@mytailoredtaste.com</span>
                </div>
              </div>
              <div className="form-group">
                <span className="field-label" id="kit_deposit">
                  Deposit
                </span>
                <div className="deposit-toggle" role="group" aria-labelledby="kit_deposit">
                  <button type="button" aria-pressed="false">
                    None
                  </button>
                  <button type="button" className="active" aria-pressed="true">
                    $ Amount
                  </button>
                  <button type="button" aria-pressed="false">
                    % of priced subtotal
                  </button>
                </div>
                <p className="admin-error" style={{ margin: '0.75rem 0 0' }}>
                  TBD items require a deposit — it&apos;s the only thing the customer can pay before you price them.
                </p>
              </div>
              <div className="form-group">
                <label htmlFor="kit_notes">Note (optional)</label>
                <textarea id="kit_notes" defaultValue={OPEN_INVOICE.notes ?? ''} />
                <p className="form-hint">A message to your client — appears on the invoice and in the email.</p>
              </div>
              <div className="form-group">
                <label htmlFor="kit_file">Add PDF or Word files</label>
                <input type="file" id="kit_file" />
              </div>
              <label className="price-item-notify">
                <input type="checkbox" defaultChecked />
                Email the customer this update
              </label>
            </KitSection>

            <KitSection title="Line item rows and the TBD switch">
              <div className="line-item-row">
                <input type="text" aria-label="Item description" defaultValue="Four-course dinner" />
                <input type="number" aria-label="Quantity" defaultValue={8} />
                <label className="line-item-tbd">
                  <input type="checkbox" />
                  <span className="line-item-switch" />
                  <span className="line-item-tbd-text">TBD</span>
                </label>
                <input type="number" aria-label="Unit price in dollars" defaultValue={145} />
                <button type="button" className="line-item-remove" aria-label="Remove line item">
                  <Icon name="close" />
                </button>
              </div>
              <div className="line-item-row">
                <input type="text" aria-label="Item description" defaultValue="Groceries" />
                <input type="number" aria-label="Quantity" defaultValue={1} />
                <label className="line-item-tbd">
                  <input type="checkbox" defaultChecked />
                  <span className="line-item-switch" />
                  <span className="line-item-tbd-text">TBD</span>
                </label>
                <input type="text" aria-label="TBD note" placeholder="e.g. billed at cost, usually $200–$300" />
                <button type="button" className="line-item-remove" aria-label="Remove line item">
                  <Icon name="close" />
                </button>
              </div>
              <button type="button" className="btn btn-outline btn-sm line-item-add">
                <Icon name="plus" /> Add Item
              </button>
              <div className="admin-total-row">
                <span>Priced so far</span>
                <span>{formatCents(116000)} + 1 TBD</span>
              </div>
              <ul className="mail-files">
                <li>
                  <span>
                    service-agreement.pdf <span className="mail-file-size">180 KB</span>
                  </span>
                  <button type="button" className="line-item-remove" aria-label="Remove service-agreement.pdf">
                    <Icon name="close" />
                  </button>
                </li>
                <li className="mail-files-total">
                  <span>Total</span>
                  <span>180 KB</span>
                </li>
              </ul>
            </KitSection>
          </div>

          <KitSection title="Banners and notes">
            <div className="admin-banner">
              1 item still needs a price. Until you set it, the customer can only pay the deposit — they cannot pay
              their balance.
            </div>
            <p className="admin-error" style={{ margin: 0 }}>
              .admin-error: The email failed to send.
            </p>
            <p className="admin-note">.admin-note: Creating an invoice doesn&apos;t send anything.</p>
            <p className="admin-notes-preview" style={{ marginTop: '1rem' }}>
              {OPEN_INVOICE.notes}
            </p>
            <div className="invoice-status-note success">Deposit of $400.00 received — thank you!</div>
            <div className="invoice-status-note muted">
              A deposit of $400.00 reserves your date — or pay in full below.
            </div>
            <p className="invoice-status-note error" role="alert">
              Unable to start the payment. Please try again.
            </p>
            <p className="admin-empty">
              No emails composed yet.{' '}
              <a href="#tables" className="link">
                Write one
              </a>
              .
            </p>
          </KitSection>

          <div className="admin-card mail-sent-card">
            <h2>Email sent</h2>
            <div className="admin-detail-grid">
              <div>
                <p className="admin-detail-label">From</p>
                <p className="admin-detail-value">Gaby Mendez &lt;gaby@mytailoredtaste.com&gt;</p>
              </div>
              <div>
                <p className="admin-detail-label">To</p>
                <p className="admin-detail-value">{OPEN_INVOICE.customer_email}</p>
              </div>
              <div>
                <p className="admin-detail-label">Subject</p>
                <p className="admin-detail-value">Anniversary Dinner for 8 — Tailored Taste</p>
              </div>
              <div>
                <p className="admin-detail-label">Attachments</p>
                <p className="admin-detail-value">service-agreement.pdf</p>
              </div>
            </div>
          </div>

          <h2 id="tables" className="admin-title" style={{ fontSize: '1.25rem', margin: '2.5rem 0 1rem' }}>
            InvoiceTable
          </h2>
          <div className="admin-table-wrap">
            <InvoiceTable invoices={INVOICES} />
          </div>

          <h2 className="admin-title" style={{ fontSize: '1.25rem', margin: '2.5rem 0 1rem' }}>
            PaymentsTable
          </h2>
          <div className="admin-table-wrap">
            <div className="admin-total-row admin-table-summary">
              <span>{PAYMENTS.length} payments received · 3 via Stripe, 1 offline</span>
              <span>{formatCents(PAYMENTS.reduce((sum, p) => sum + p.amount_cents, 0))}</span>
            </div>
            <PaymentsTable payments={PAYMENTS} stripeBase={STRIPE_BASE} />
          </div>

          <h2 className="admin-title" style={{ fontSize: '1.25rem', margin: '2.5rem 0 1rem' }}>
            SentEmailsTable
          </h2>
          <div className="admin-table-wrap" style={{ marginBottom: '2.5rem' }}>
            <SentEmailsTable emails={SENT_EMAILS} showInvoice />
          </div>

          <KitSection title="Line items with PriceItemControl">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th>Amount</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {OPEN_INVOICE.line_items.map((item, i) => {
                    const amount = lineAmountCents(item);
                    return (
                      <tr key={item.id ?? i}>
                        <td style={{ whiteSpace: 'normal' }}>
                          {item.description}
                          {item.pricing === 'tbd' && item.tbd_note && (
                            <span className="invoice-item-note">{item.tbd_note}</span>
                          )}
                          {item.pricing === 'waived' && <span className="invoice-item-note">waived — not required</span>}
                        </td>
                        <td>{item.quantity}</td>
                        <td>{item.pricing === 'tbd' ? '—' : formatCents(item.unit_amount_cents ?? 0)}</td>
                        <td>{amount === null ? 'TBD' : formatCents(amount)}</td>
                        <td>
                          {item.origin === 'tbd' && item.id && (
                            <PriceItemControl
                              invoiceId={OPEN_INVOICE.id}
                              itemId={item.id}
                              description={item.description}
                              quantity={item.quantity}
                              currentCents={item.unit_amount_cents}
                              alreadyPriced={item.pricing !== 'tbd'}
                              expectedUpdatedAt={OPEN_INVOICE.updated_at}
                              defaultNotify
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="admin-note">
              Open &quot;Set price&quot; on {tbdItem.description} to see the inline control. Saving calls the real
              admin API with a fixture id and fails.
            </p>
          </KitSection>

          {/* Renders its own .admin-card. The buttons call the real admin API
              with a fixture id, which fails harmlessly. */}
          <InvoiceActions
            invoiceId={OPEN_INVOICE.id}
            status="draft"
            invoiceUrl={`https://www.mytailoredtaste.com/invoice/${OPEN_INVOICE.token}`}
            customerEmail={OPEN_INVOICE.customer_email}
          />
        </main>
      </div>

      {/* ---------------- Public invoice ---------------- */}
      <div className="invoice-shell">
        <div className="invoice-brand">
          <span className="invoice-brand-name">Tailored Taste</span>
          <span className="invoice-brand-tag">Flavors True to You</span>
        </div>

        <PublicInvoice invoice={OPEN_INVOICE}>
          <div className="invoice-status-note success">
            Deposit of {formatCents(OPEN_INVOICE.amount_paid_cents)} received — thank you!
          </div>

          {/* Static copy of the markup InvoicePayment renders (see the note at
              the top of this file). The checkbox is live, so the selected
              state can be checked; the buttons show both states side by side. */}
          <div>
            <label className="invoice-terms-accept">
              <input type="checkbox" aria-describedby="invoice-terms-heading" />
              <span>
                I&apos;ve read and agree to the service terms above, including the deposit and cancellation policy.
              </span>
            </label>
            <p className="invoice-terms-prior">You accepted these terms on November 3, 2026.</p>
            <div className="invoice-pay-actions">
              <button type="button" className="btn btn-primary">
                Pay Deposit ($400.00)
              </button>
              <button type="button" className="btn btn-outline">
                Pay in Full ($1,340.00)
              </button>
            </div>
            <div className="invoice-pay-actions">
              <button type="button" className="btn btn-primary" disabled>
                Pay Deposit ($400.00)
              </button>
              <button type="button" className="btn btn-outline" disabled>
                Pay in Full ($1,340.00)
              </button>
            </div>
            <p className="invoice-pay-hint">Check the box above to continue to payment.</p>

            <div className="invoice-zelle">
              <p className="invoice-zelle-note">Prefer Zelle? Agree to the terms above, then pick an amount.</p>
              <div className="invoice-zelle-actions">
                <button type="button" className="btn btn-outline btn-sm">
                  Zelle the Deposit ($400.00)
                </button>
                <button type="button" className="btn btn-outline btn-sm" disabled>
                  Zelle in Full ($1,340.00)
                </button>
              </div>
              <p className="invoice-zelle-note" style={{ marginTop: '1rem' }}>
                Zelle <strong>$400.00</strong> to <strong>(305) 555-0100</strong> with your name in the note, and
                I&apos;ll mark this invoice paid as soon as it lands.
              </p>
            </div>

            <div className="invoice-checkout-loading" role="status">
              <span className="invoice-spinner" aria-hidden="true" />
              Opening secure checkout…
            </div>
            <button type="button" className="invoice-change-amount">
              <Icon name="arrow-left" /> Choose a different amount
            </button>
          </div>
        </PublicInvoice>

        <p className="invoice-footer" style={{ marginBottom: '3rem' }}>
          Questions about this invoice? Reply to your email thread or reach out via{' '}
          <a href="#tables" className="link">
            Instagram
          </a>
          .<br />
          Payments are processed securely by Stripe.
        </p>

        <PublicInvoice invoice={PAID_INVOICE}>
          <div className="invoice-status-note success">Paid in full — thank you!</div>
          <table className="invoice-items invoice-items-payments">
            <thead>
              <tr>
                <th>Payment</th>
                <th className="num">Date</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {paidPayments.map(p => (
                <tr key={p.id}>
                  <td>{p.payment_type === 'manual' ? 'payment' : p.payment_type}</td>
                  <td className="num">{fmtDate(p.paid_at ?? p.created_at)}</td>
                  <td className="num">{formatCents(p.amount_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PublicInvoice>

        <div className="invoice-card" style={{ marginTop: '3rem' }}>
          <div className="invoice-card-header">
            <span className="invoice-number">Invoice</span>
          </div>
          <div className="invoice-status-note muted">
            This invoice is no longer active. Please contact Tailored Taste with any questions.
          </div>
        </div>
      </div>
    </>
  );
}
