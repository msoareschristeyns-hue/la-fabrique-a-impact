import Link from 'next/link';

export default function LegalLinks() {
  return <nav className="legalLinks" aria-label="Informations légales">
    <Link href="/mentions-legales/">Mentions légales</Link>
    <Link href="/confidentialite/">Confidentialité</Link>
  </nav>;
}
