import type { Metadata } from 'next';
import './style.css';
export const metadata: Metadata = { title: 'UAE Passport Photo AI — Free Browser Editor', description: 'Free private browser-based passport photo preparation tool. No API key required.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
