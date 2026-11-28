'use client';

import { useEffect, useRef, useState } from 'react';
import { FREQUENCIES, INSTAGRAM_HANDLE, INSTAGRAM_URL, SERVICE_OPTIONS, serviceBySlug } from '@/lib/site-content';

/** Fired by <ServiceLink> so a service chosen anywhere on the page lands here. */
export const SELECT_SERVICE_EVENT = 'tt:select-service';

type Status = 'idle' | 'sending' | 'sent' | 'error';

// Every answer stays in state, including timing answers for services that
// are not currently selected — switching service never loses what was typed.
interface Values {
  name: string;
  email: string;
  service: string;
  frequency: string;
  partyDate: string;
  startDate: string;
  endDate: string;
  openDate: string;
  location: string;
  guests: string;
  message: string;
}

const EMPTY: Values = {
  name: '',
  email: '',
  service: '',
  frequency: '',
  partyDate: '',
  startDate: '',
  endDate: '',
  openDate: '',
  location: '',
  guests: '',
  message: '',
};

// In the order the fields appear, so focus goes to the first one that needs fixing.
const ERROR_FIELDS = ['name', 'email', 'service', 'partyDate', 'startDate', 'endDate', 'guests'] as const;
type Errors = Partial<Record<(typeof ERROR_FIELDS)[number], string>>;

/** Today in the visitor's own time zone, as a date input writes it. */
function localToday(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const PAST_DATE = 'That date has already passed. Check the day and the year.';

function validate(v: Values): Errors {
  const errors: Errors = {};
  const today = localToday();
  if (!v.name.trim()) errors.name = 'Add your name so I know who’s writing.';
  if (!v.email.trim()) errors.email = 'Add an email address so I can reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
    errors.email = 'That email doesn’t look complete. It should read like name@example.com.';
  if (!serviceBySlug(v.service)) errors.service = 'Choose a service, or “Still deciding” if you’re not sure yet.';
  if (v.service === 'dinner-party' && v.partyDate && v.partyDate < today) errors.partyDate = PAST_DATE;
  if (v.service === 'retreat') {
    if (v.startDate && v.startDate < today) errors.startDate = PAST_DATE;
    if (v.startDate && v.endDate && v.endDate < v.startDate)
      errors.endDate = 'The last day is before the first day. Check the two dates.';
  }
  if (v.guests.trim() && !(Number(v.guests) >= 1)) errors.guests = 'Enter a number of people, 1 or more, or leave this empty.';
  return errors;
}

/** Only the timing answers that belong to the chosen service are sent. */
function payload(v: Values, honeypot: string) {
  const timing = serviceBySlug(v.service)?.timing;
  return {
    website: honeypot,
    name: v.name,
    email: v.email,
    service: v.service,
    location: v.location,
    guests: v.guests,
    message: v.message,
    frequency: timing === 'frequency' ? v.frequency : '',
    date: timing === 'date' ? v.partyDate : timing === 'range' ? v.startDate : timing === 'open' ? v.openDate : '',
    end_date: timing === 'range' ? v.endDate : '',
  };
}

const optional = <span className="field-optional"> (optional)</span>;

export default function InquiryForm({ connected }: { connected: boolean }) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');
  // Set after mount: the server's "today" may not be the visitor's.
  const [today, setToday] = useState<string | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // A service picked from the services list, or carried in ?service=.
  useEffect(() => {
    setToday(localToday());
    const fromUrl = new URLSearchParams(window.location.search).get('service');
    if (serviceBySlug(fromUrl)) setValues(v => ({ ...v, service: fromUrl as string }));

    function onSelect(event: Event) {
      const slug = (event as CustomEvent<string>).detail;
      if (!serviceBySlug(slug)) return;
      setValues(v => ({ ...v, service: slug }));
      setErrors(e => ({ ...e, service: undefined }));
    }
    window.addEventListener(SELECT_SERVICE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_SERVICE_EVENT, onSelect);
  }, []);

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus();
  }, [status]);

  function set<K extends keyof Values>(key: K, value: string) {
    setValues(v => ({ ...v, [key]: value }));
    if (key in errors) setErrors(e => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!connected || status === 'sending') return;

    const found = validate(values);
    setErrors(found);
    const firstInvalid = ERROR_FIELDS.find(key => found[key]);
    if (firstInvalid) {
      const target = firstInvalid === 'service' ? 'inq-service-private-chef' : `inq-${firstInvalid}`;
      formRef.current?.querySelector<HTMLElement>(`#${target}`)?.focus();
      return;
    }

    setStatus('sending');
    setServerError('');
    const honeypot = new FormData(e.currentTarget).get('website');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload(values, typeof honeypot === 'string' ? honeypot : '')),
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;

      // Success is shown only once the server has accepted the inquiry.
      if (res.ok && body?.ok) {
        setStatus('sent');
        return;
      }
      setServerError(body?.error || 'Your inquiry didn’t go through. Please try again in a moment.');
      setStatus('error');
    } catch {
      setServerError('I couldn’t reach the server. Check your connection and try again.');
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className="inquiry-success" ref={successRef} tabIndex={-1} role="status">
        <p>
          Thanks for telling me about your plans. I’ll be in touch within <span className="nowrap">24–48 hours</span>.
        </p>
        <p className="signoff">Gaby</p>
      </div>
    );
  }

  const timing = serviceBySlug(values.service)?.timing;

  return (
    <form className="inquiry-form" id="inquiry-form" ref={formRef} onSubmit={handleSubmit} noValidate>
      {!connected && (
        <p className="inquiry-preview" role="note">
          <strong>Preview.</strong> This form isn’t connected to an inbox yet, so sending is turned off.
        </p>
      )}

      {/* Honeypot: hidden from people, filled in by bots. Named for something
          no browser autofills, so a saved contact card can never trip it. */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="inq-website">Website</label>
        <input type="text" id="inq-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="inq-name">Name</label>
          <input
            type="text"
            id="inq-name"
            name="name"
            autoComplete="name"
            required
            value={values.name}
            onChange={e => set('name', e.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'inq-name-error' : undefined}
          />
          {errors.name && <p className="field-error" id="inq-name-error">{errors.name}</p>}
        </div>
        <div className="form-group">
          <label htmlFor="inq-email">Email</label>
          <input
            type="email"
            id="inq-email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            value={values.email}
            onChange={e => set('email', e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'inq-email-error' : undefined}
          />
          {errors.email && <p className="field-error" id="inq-email-error">{errors.email}</p>}
        </div>
      </div>

      <fieldset
        className="inquiry-services"
        role="radiogroup"
        aria-required="true"
        aria-labelledby="inq-service-legend"
        aria-invalid={errors.service ? true : undefined}
        aria-describedby={errors.service ? 'inq-service-error' : undefined}
      >
        <legend className="field-label" id="inq-service-legend">Service</legend>
        <div className="inquiry-service-options">
          {SERVICE_OPTIONS.map(option => (
            <label className="inquiry-service-option" key={option.slug} htmlFor={`inq-service-${option.slug}`}>
              <input
                type="radio"
                id={`inq-service-${option.slug}`}
                name="service"
                value={option.slug}
                required
                checked={values.service === option.slug}
                onChange={() => set('service', option.slug)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        {errors.service && <p className="field-error" id="inq-service-error">{errors.service}</p>}
      </fieldset>

      {timing === 'frequency' && (
        <div className="form-group">
          <label htmlFor="inq-frequency">How often would you like me to cook?{optional}</label>
          <select id="inq-frequency" name="frequency" value={values.frequency} onChange={e => set('frequency', e.target.value)}>
            <option value="">Choose one</option>
            {FREQUENCIES.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
      )}

      {timing === 'date' && (
        <div className="form-group">
          <label htmlFor="inq-partyDate">Date of the party{optional}</label>
          <input
            type="date"
            id="inq-partyDate"
            name="date"
            min={today}
            value={values.partyDate}
            onChange={e => set('partyDate', e.target.value)}
            aria-invalid={errors.partyDate ? true : undefined}
            aria-describedby={errors.partyDate ? 'inq-partyDate-error' : undefined}
          />
          {errors.partyDate && <p className="field-error" id="inq-partyDate-error">{errors.partyDate}</p>}
        </div>
      )}

      {timing === 'range' && (
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="inq-startDate">First day of the retreat{optional}</label>
            <input
              type="date"
              id="inq-startDate"
              name="date"
              min={today}
              value={values.startDate}
              onChange={e => set('startDate', e.target.value)}
              aria-invalid={errors.startDate ? true : undefined}
              aria-describedby={errors.startDate ? 'inq-startDate-error' : undefined}
            />
            {errors.startDate && <p className="field-error" id="inq-startDate-error">{errors.startDate}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="inq-endDate">Last day{optional}</label>
            <input
              type="date"
              id="inq-endDate"
              name="end_date"
              min={values.startDate || today}
              value={values.endDate}
              onChange={e => set('endDate', e.target.value)}
              aria-invalid={errors.endDate ? true : undefined}
              aria-describedby={errors.endDate ? 'inq-endDate-error' : undefined}
            />
            {errors.endDate && <p className="field-error" id="inq-endDate-error">{errors.endDate}</p>}
          </div>
        </div>
      )}

      {timing === 'open' && (
        <div className="form-group">
          <label htmlFor="inq-openDate">Any dates in mind?{optional}</label>
          <input
            type="text"
            id="inq-openDate"
            name="date"
            value={values.openDate}
            onChange={e => set('openDate', e.target.value)}
          />
        </div>
      )}

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="inq-location">City or neighborhood{optional}</label>
          <input
            type="text"
            id="inq-location"
            name="location"
            autoComplete="address-level2"
            value={values.location}
            onChange={e => set('location', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="inq-guests">Number of people{optional}</label>
          <input
            type="number"
            id="inq-guests"
            name="guests"
            min={1}
            inputMode="numeric"
            value={values.guests}
            onChange={e => set('guests', e.target.value)}
            aria-invalid={errors.guests ? true : undefined}
            aria-describedby={errors.guests ? 'inq-guests-error' : undefined}
          />
          {errors.guests && <p className="field-error" id="inq-guests-error">{errors.guests}</p>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="inq-message">A little about the food or the occasion{optional}</label>
        <textarea
          id="inq-message"
          name="message"
          rows={5}
          maxLength={5000}
          value={values.message}
          onChange={e => set('message', e.target.value)}
        />
      </div>

      {status === 'error' && (
        <p className="inquiry-error" role="alert">
          {serverError} If it keeps happening, message me on Instagram at{' '}
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            @{INSTAGRAM_HANDLE}
          </a>
          .
        </p>
      )}

      <div className="inquiry-submit">
        <button type="submit" className="btn btn-primary" disabled={!connected || status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send inquiry'}
        </button>
        <p className="inquiry-next">I’ll reply by email with a few questions and a first menu idea.</p>
      </div>
    </form>
  );
}
