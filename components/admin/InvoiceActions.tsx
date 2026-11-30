'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { InvoiceStatus } from '@/lib/types';

interface Props {
  invoiceId: string;
  status: InvoiceStatus;
  invoiceUrl: string;
  customerEmail: string;
}

export default function InvoiceActions({ invoiceId, status, invoiceUrl, customerEmail }: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(invoiceUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy — select the link text and copy it manually.');
    }
  }

  async function post(action: 'send' | 'void' | 'mark-paid', confirmMsg?: string) {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    setBusy(action);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/invoices/${invoiceId}/${action}`, { method: 'POST' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || 'Action failed.');
      } else if (data?.notice) {
        setNotice(data.notice);
      }
      router.refresh();
    } catch {
      setError('Action failed.');
    }
    setBusy(null);
  }

  const isFinal = status === 'paid' || status === 'void';

  return (
    <div className="admin-card">
      <h2>Invoice Link &amp; Actions</h2>

      <div className="admin-link-row">
        <input className="admin-link-input" aria-label="Invoice link" readOnly value={invoiceUrl} onFocus={e => e.currentTarget.select()} />
        <button type="button" className="btn btn-outline btn-sm" onClick={copyLink}>
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
        <span className="visually-hidden" role="status">{copied ? 'Invoice link copied' : ''}</span>
      </div>

      <div className="admin-actions-row">
        {!isFinal && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={busy !== null}
            onClick={() => post('send')}
          >
            {busy === 'send' ? 'Sending…' : status === 'draft' ? `Email Invoice to ${customerEmail}` : 'Resend Invoice Email'}
          </button>
        )}
        {!isFinal && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={busy !== null}
            onClick={() =>
              post('mark-paid', 'Mark this invoice as fully paid? Use this for cash, Zelle, or other offline payments.')
            }
          >
            {busy === 'mark-paid' ? 'Saving…' : 'Mark Paid (offline)'}
          </button>
        )}
        {!isFinal && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={busy !== null}
            onClick={() => post('void', 'Void this invoice? The payment link will stop working. This cannot be undone.')}
          >
            {busy === 'void' ? 'Voiding…' : 'Void Invoice'}
          </button>
        )}
        {/* Always available: a contract or follow-up is just as likely after
            the invoice is paid as before. */}
        <Link href={`/admin/email/new?invoice=${invoiceId}`} className="btn btn-outline btn-sm">
          Email Customer
        </Link>
      </div>

      {error && <p className="admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-note" role="status">{notice}</p>}
      {status === 'draft' && (
        <p className="admin-note">
          This invoice is a draft — the link already works, so you can preview it before sending.
        </p>
      )}
    </div>
  );
}
