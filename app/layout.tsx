import './globals.css';
import './design-system.css';
import './layout-fix.css';
import './extra.css';
import './document-themes.css';
import './responsive.css';
import './public-motion.css';
import './legal.css';
import './brand.css';
import type { Metadata } from 'next';
import SiteShell from '../components/SiteShell';

export const metadata: Metadata = {
  title: 'La Fabrique à Impact | La RSE qui fait avancer votre PME',
  description: 'Identifiez vos priorités RSE, passez à l’action et produisez les preuves qui comptent.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><head><link rel="preload" href="/fonts/sora.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/></head><body><SiteShell>{children}</SiteShell></body></html>;
}
