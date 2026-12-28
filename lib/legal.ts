// Informations légales du site. Toute valeur laissée à null s'affiche
// « À compléter avant publication » et bloque scripts/check-export.mjs.
export const legal: Record<
  'company' | 'legalForm' | 'address' | 'siret' | 'publisher' | 'email' | 'phone' | 'serverLocation' | 'emailProvider' | 'retention',
  string | null
> = {
  company: null, // Raison sociale de l'éditeur
  legalForm: null, // Forme juridique et capital, ou « Entrepreneur individuel »
  address: null, // Adresse du siège
  siret: null, // SIRET, et RCS ou numéro de TVA le cas échéant
  publisher: null, // Directeur ou directrice de la publication
  email: null, // Adresse de contact publique
  phone: null, // Téléphone de l'éditeur
  serverLocation: null, // Pays du serveur qui héberge la base
  emailProvider: null, // Service qui envoie les e-mails de compte
  retention: null, // Ex. « 12 mois après la fermeture du compte »
};

export const missingText = 'À compléter avant publication';

export const premiumContactHref = legal.email
  ? `mailto:${legal.email}?subject=${encodeURIComponent('Demande d’information sur l’offre Premium')}`
  : '/mentions-legales/#contact';
