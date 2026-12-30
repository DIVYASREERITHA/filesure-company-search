const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

/**
 * Formats an INR amount in Indian short notation (Cr / L) for fast scanning.
 * e.g. 42900000 -> "₹4.29 Cr", 8500000 -> "₹85.0 L", 200000 -> "₹2.0 L"
 */
export function formatCapitalShort(inr: number): string {
  if (inr >= 1_00_00_000) {
    const cr = inr / 1_00_00_000;
    return `₹${cr.toFixed(cr >= 10 ? 1 : 2)} Cr`;
  }
  if (inr >= 1_00_000) {
    const lakhs = inr / 1_00_000;
    return `₹${lakhs.toFixed(lakhs >= 10 ? 1 : 2)} L`;
  }
  return INR_FORMATTER.format(inr);
}

/**
 * Exact INR formatted with Indian digit grouping (e.g. ₹4,29,00,000).
 */
export function formatCapitalExact(inr: number): string {
  return INR_FORMATTER.format(inr);
}

/**
 * Formats YYYY-MM-DD as "23 Oct 1997".
 */
export function formatDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return DATE_FORMATTER.format(date);
}

/**
 * Calculates company age in whole years relative to reference date.
 */
export function formatCompanyAge(isoDate: string, referenceDate = new Date()): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const inc = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  let years = referenceDate.getUTCFullYear() - inc.getUTCFullYear();
  const mDiff = referenceDate.getUTCMonth() - inc.getUTCMonth();
  if (mDiff < 0 || (mDiff === 0 && referenceDate.getUTCDate() < inc.getUTCDate())) {
    years--;
  }
  if (years <= 0) return '<1 yr';
  return `${years} yr${years === 1 ? '' : 's'}`;
}

export function getStatusSlug(status: string): string {
  return status.toLowerCase().replace(/\s+/g, '-');
}

export function getCinSegments(cin: string) {
  const clean = cin.trim().toUpperCase();
  if (clean.length !== 21) return null;
  return [
    { label: 'Listing', value: clean.slice(0, 1), meaning: clean[0] === 'L' ? 'Listed' : 'Unlisted' },
    { label: 'Industry (NIC)', value: clean.slice(1, 6), meaning: '5-digit NIC code' },
    { label: 'RoC State', value: clean.slice(6, 8), meaning: 'State registration code' },
    { label: 'Year', value: clean.slice(8, 12), meaning: 'Incorporation year' },
    { label: 'Entity Type', value: clean.slice(12, 15), meaning: clean.slice(12, 15) === 'PTC' ? 'Private Limited' : 'Public Limited' },
    { label: 'Reg. No.', value: clean.slice(15, 21), meaning: '6-digit RoC serial' },
  ];
}
