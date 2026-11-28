import { NextResponse } from 'next/server';
import { dbInsert, dbUpdate } from '@/lib/db';
import { EMAIL, escapeHtml, sendEmail, wrap } from '@/lib/email';
import { serviceBySlug } from '@/lib/site-content';

// Inquiries from the homepage form: saved to Supabase first so nothing is
// lost if the email fails; the row's email_status records the outcome for
// later retry.

const MAX = {
  name: 200,
  email: 320,
  service: 50,
  location: 200,
  guests: 20,
  date: 200,
  frequency: 100,
  message: 5000,
};

function clip(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

/** 2027-03-14 → March 14, 2027. Anything else (free text) passes through. */
function readableDate(value: string | null): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const name = clip(body.name, MAX.name);
  const email = clip(body.email, MAX.email);
  const service = serviceBySlug(clip(body.service, MAX.service));
  const location = clip(body.location, MAX.location);
  const guests = clip(body.guests, MAX.guests);
  const date = clip(body.date, MAX.date);
  const endDate = clip(body.end_date, MAX.date);
  const frequency = clip(body.frequency, MAX.frequency);
  const message = clip(body.message, MAX.message);

  // Honeypot: a hidden field real visitors never fill in. The sender is told
  // it worked and no email goes out, but the message is kept, marked
  // "trapped", so a real inquiry caught by mistake can still be found in the
  // inquiries table.
  if (body.website) {
    if (name && email) {
      try {
        await dbInsert('inquiries', {
          name,
          email,
          service: service?.slug ?? null,
          location,
          guests,
          event_date: date,
          end_date: endDate,
          frequency,
          message,
          email_status: 'trapped',
          email_error: 'Hidden field was filled in; not emailed.',
        });
      } catch (err) {
        console.error('Failed to save trapped inquiry:', err);
      }
    }
    return NextResponse.json({ ok: true });
  }

  if (!name) {
    return NextResponse.json({ error: 'Please add your name.' }, { status: 400 });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please add an email address I can reply to.' }, { status: 400 });
  }
  if (!service) {
    return NextResponse.json({ error: 'Please choose a service, or “Still deciding”.' }, { status: 400 });
  }

  // 1. Save to Supabase so the inquiry survives even if the email fails.
  let inquiryId: string | null = null;
  try {
    const row = await dbInsert<{ id: string }>('inquiries', {
      name,
      email,
      service: service.slug,
      location,
      guests,
      event_date: date,
      end_date: endDate,
      frequency,
      message,
    });
    inquiryId = row.id;
  } catch (err) {
    console.error(err);
  }

  // 2. Send the email and record the outcome on the saved row.
  const when =
    service.timing === 'range'
      ? [readableDate(date), readableDate(endDate)].filter(Boolean).join(' to ') || null
      : service.timing === 'frequency'
        ? frequency
        : readableDate(date);
  const whenLabel =
    service.timing === 'range' ? 'Retreat dates' : service.timing === 'frequency' ? 'How often' : 'Date';

  const detailRows = [
    ['Name', name],
    ['Email', email],
    ['Service', service.label],
    [whenLabel, when],
    ['City or neighborhood', location],
    ['Number of people', guests],
  ]
    .filter((row): row is [string, string] => Boolean(row[1]))
    .map(
      ([label, v]) =>
        `<tr><td style="padding:5px 16px 5px 0;color:${EMAIL.muted};vertical-align:top;white-space:nowrap;">${label}</td><td style="padding:5px 0;color:${EMAIL.ink};">${escapeHtml(v)}</td></tr>`
    )
    .join('');

  const note = message
    ? `<h3 style="margin:24px 0 6px;font-family:${EMAIL.sans};font-size:14px;font-weight:600;color:${EMAIL.muted};">About the food or occasion</h3>
       <p style="margin:0;white-space:pre-wrap;font-family:${EMAIL.sans};font-size:15px;line-height:1.55;color:${EMAIL.ink};">${escapeHtml(message)}</p>`
    : '';

  let emailError: string | null = null;
  const to = process.env.CONTACT_TO;
  if (to) {
    const result = await sendEmail({
      to,
      replyTo: email,
      subject: `New inquiry from ${name} — ${service.label}`,
      html: wrap(`
        <h2 style="margin:0 0 16px;font-family:${EMAIL.serif};font-size:22px;font-weight:normal;color:${EMAIL.ink};">New inquiry from the website</h2>
        <table cellpadding="0" cellspacing="0" style="font-family:${EMAIL.sans};font-size:15px;line-height:1.45;">${detailRows}</table>
        ${note}
      `),
    });
    if (!result.sent) emailError = result.error || 'send_failed';
  } else {
    emailError = 'CONTACT_TO not configured.';
    console.error(emailError);
  }

  if (inquiryId) {
    try {
      await dbUpdate('inquiries', `id=eq.${inquiryId}`, {
        email_status: emailError ? 'failed' : 'sent',
        email_error: emailError,
      });
    } catch (err) {
      console.error('Failed to record email status:', err);
    }
  }

  // The inquiry is safe if it reached the database OR the inbox.
  if (inquiryId || !emailError) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json(
    { error: 'Your inquiry didn’t go through. Please try again in a moment.' },
    { status: 502 }
  );
}
