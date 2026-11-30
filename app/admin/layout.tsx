import type { Metadata } from 'next';
import '../admin-invoice.css';
import '../terms-invoice-extras.css';

export const metadata: Metadata = {
  title: 'Admin | Tailored Taste',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-shell">{children}</div>;
}
