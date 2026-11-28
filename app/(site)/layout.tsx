import Footer from '@/components/Footer';
import Masthead from '@/components/Masthead';
import './site.css';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Masthead />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
