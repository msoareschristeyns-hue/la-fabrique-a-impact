import type { Metadata } from 'next';
import Link from 'next/link';
import LegalValue from '../../components/LegalValue';
import { legal } from '../../lib/legal';

export const metadata: Metadata = { title: 'Mentions légales | La Fabrique à Impact' };

export default function MentionsLegales() {
  return <main className="legalPage">
    <h1>Mentions légales</h1>

    <h2>Éditeur du site</h2>
    <dl>
      <div><dt>Raison sociale</dt><dd><LegalValue value={legal.company} /></dd></div>
      <div><dt>Forme juridique</dt><dd><LegalValue value={legal.legalForm} /></dd></div>
      <div><dt>Adresse</dt><dd><LegalValue value={legal.address} /></dd></div>
      <div><dt>Immatriculation</dt><dd><LegalValue value={legal.siret} /></dd></div>
      <div><dt>TVA intracommunautaire</dt><dd><LegalValue value={legal.vat} /></dd></div>
      <div><dt>Direction de la publication</dt><dd><LegalValue value={legal.publisher} /></dd></div>
    </dl>

    <h2 id="contact">Contact</h2>
    <dl>
      <div><dt>E-mail</dt><dd>{legal.email ? <a href={`mailto:${legal.email}`}>{legal.email}</a> : <LegalValue value={null} />}</dd></div>
      <div><dt>Téléphone</dt><dd>{legal.phone ? <a href={`tel:${legal.phone.replace(/\s/g, '')}`}>{legal.phone}</a> : <LegalValue value={null} />}</dd></div>
    </dl>

    <h2>Hébergement</h2>
    <p>Hostinger International Ltd., 61 Lordou Vironos Street, 6023 Larnaca, Chypre. Site : <a href="https://www.hostinger.com/fr">hostinger.com</a>.</p>

    <h2>Propriété intellectuelle</h2>
    <p>Le nom, le logo, les textes et les modèles proposés sur ce site sont protégés. Vous pouvez utiliser, modifier et transmettre les documents que vous générez pour les besoins de votre entreprise. Vous ne pouvez pas revendre les modèles ni les republier comme une offre concurrente.</p>

    <h2>Portée des résultats</h2>
    <p>Le score de maturité, les priorités, les modèles et le simulateur aident votre entreprise à s’organiser. Ils ne remplacent ni un conseil juridique, ni un audit, ni une certification.</p>

    <h2>Données personnelles</h2>
    <p>La page <Link href="/confidentialite/">Confidentialité</Link> explique quelles données sont utilisées et comment exercer vos droits.</p>
  </main>;
}
