/** Un montant en euros, avec virgule ou point et deux décimales au plus, sinon null. */
export function parseAmount(text: string): number | null {
  const clean = text.replace(/[\s€]/g, '').replace(',', '.');
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(clean)) return null;
  const amount = Number(clean);
  return amount <= 100_000_000 ? amount : null;
}

export const formatAmount = (amount: number) => new Intl.NumberFormat('fr-FR', {
  style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2,
}).format(amount);

/** Le total des montants saisis et leur nombre ; une action sans montant n'est pas comptée comme zéro. */
export function sumAmounts(values: (number | null)[]) {
  const entered = values.filter((value): value is number => value !== null);
  return { total: entered.reduce((sum, value) => sum + Math.round(value * 100), 0) / 100, count: entered.length };
}
