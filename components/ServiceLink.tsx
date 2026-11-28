'use client';

import { SELECT_SERVICE_EVENT } from './InquiryForm';

/**
 * A link to the inquiry form that arrives with a service already chosen. It
 * lands on the form itself, so the chosen option is on screen on a phone.
 * Without JavaScript it is still a plain link to the form.
 */
export default function ServiceLink({ slug, label }: { slug: string; label: string }) {
  // The arrow travels with the last word, so it can never wrap onto a line of its own.
  const cut = label.lastIndexOf(' ') + 1;

  return (
    <a
      href="#inquiry-form"
      className="service-link"
      onClick={() => window.dispatchEvent(new CustomEvent(SELECT_SERVICE_EVENT, { detail: slug }))}
    >
      <span className="visually-hidden">Ask about </span>
      {label.slice(0, cut)}
      <span className="nowrap">
        {label.slice(cut)}
        <svg className="service-link-arrow" viewBox="0 0 20 12" width="20" height="12" aria-hidden="true" focusable="false">
          <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  );
}
