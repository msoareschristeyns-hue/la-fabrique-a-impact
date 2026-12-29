/** Le SIRET sans espaces s'il est valide, sinon null. */
export function parseSiret(text: string): string | null {
  const siret = text.replace(/[\s.]/g, '');
  if (!/^\d{14}$/.test(siret) || /^0+$/.test(siret)) return null;
  const digits = [...siret].map(Number);
  const luhn = digits.reduce((sum, digit, index) => {
    const value = index % 2 ? digit : digit * 2;
    return sum + (value > 9 ? value - 9 : value);
  }, 0);
  if (luhn % 10 === 0) return siret;
  // Les établissements de La Poste suivent une règle propre : somme des chiffres multiple de 5.
  return siret.startsWith('356000000') && digits.reduce((sum, digit) => sum + digit, 0) % 5 === 0 ? siret : null;
}

export const formatSiret = (siret: string) => siret.replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/, '$1 $2 $3 $4');

/** Un nombre entier de salariés, ou null si la saisie n'en est pas un. */
export function parseEmployeeCount(text: string): number | null {
  const clean = text.replace(/\s/g, '');
  return /^\d{1,7}$/.test(clean) && Number(clean) <= 1_000_000 ? Number(clean) : null;
}

export const sizeBands = ['1–9', '10–49', '50–249', '250+'];

export function sizeBand(count: number): string {
  return count < 10 ? sizeBands[0] : count < 50 ? sizeBands[1] : count < 250 ? sizeBands[2] : sizeBands[3];
}
