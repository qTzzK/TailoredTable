import Link from 'next/link';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/site-content';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="woven-stripe" aria-hidden="true" />
      <div className="site-footer-inner">
        <div>
          <p className="site-footer-name">Tailored Taste · Miami, Florida</p>
          <p className="site-footer-signature">Flavors True to You</p>
        </div>
        <ul className="site-footer-links">
          <li><Link href="/terms">Terms</Link></li>
          <li>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              Instagram<span className="visually-hidden"> (@{INSTAGRAM_HANDLE}, opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
