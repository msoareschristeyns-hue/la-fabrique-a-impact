// Informations légales du site. Toute valeur laissée à null s'affiche
// « À compléter avant publication » et bloque scripts/check-export.mjs.
export const legal: Record<
  'company' | 'legalForm' | 'address' | 'siret' | 'vat' | 'publisher' | 'email' | 'phone' | 'serverLocation' | 'emailProvider' | 'retention',
  string | null
> = {
  company: 'MSDG INNOVATION', // Raison sociale de l'éditeur
  legalForm: 'Société par actions simplifiée à associé unique, au capital de 1 000 €', // Forme juridique et capital, ou « Entrepreneur individuel »
  address: '8 ter rue de l’Isac, 44810 Héric, France', // Adresse du siège
  siret: '944 102 938 RCS Nantes', // Numéro et ville d'immatriculation
  vat: 'FR06 944102938', // Numéro de TVA intracommunautaire
  publisher: 'Manuel Soares, président', // Directeur ou directrice de la publication
  email: 'contact@msdg-innovation.fr', // Adresse de contact publique
  phone: '06 62 39 51 19', // Téléphone de l'éditeur
  serverLocation: 'France', // Pays du serveur qui héberge la base
  emailProvider: 'Hostinger', // Service qui envoie les e-mails de compte
  retention: '12 mois après la fermeture du compte', // Ex. « 12 mois après la fermeture du compte »
};

export const missingText = 'À compléter avant publication';

export const premiumContactHref = legal.email
  ? `mailto:${legal.email}?subject=${encodeURIComponent('Demande d’information sur l’offre Premium')}`
  : '/mentions-legales/#contact';
