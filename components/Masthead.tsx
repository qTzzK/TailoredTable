import Link from 'next/link';
import { SAMPLE_WEEKS } from '@/lib/site-content';

// The wordmark sits in the centre with two links either side, in the order
// the page runs. "Inquire" is the action and is drawn as one. Links are
// root-relative so they also work from /terms.
export default function Masthead() {
  return (
    <header className="site-masthead">
      <div className="site-masthead-inner">
        <Link href="/" className="site-wordmark">
          Tailored Taste
        </Link>
        <nav className="site-nav" aria-label="Main">
          <ul className="site-nav-list site-nav-start">
            <li><Link href="/#meet-gaby">Meet Gaby</Link></li>
            {/* The menus section is left out while there are no sample menus. */}
            {SAMPLE_WEEKS.length > 0 && <li><Link href="/#menus">Menus</Link></li>}
          </ul>
          <ul className="site-nav-list site-nav-end">
            <li><Link href="/#services">Services</Link></li>
            <li><Link href="/#inquire" className="site-nav-action">Inquire</Link></li>
          </ul>
        </nav>
      </div>
      <div className="woven-stripe" aria-hidden="true" />
    </header>
  );
}
