import type { Company, CompanyStatus } from '../types.ts';

const VALID_STATUSES = new Set<CompanyStatus>([
  'Active',
  'Strike Off',
  'Amalgamated',
  'Under Liquidation',
]);

/**
 * Minimal RFC-4180 CSV line parser that handles quoted fields and escaped quotes.
 */
function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

/**
 * Decode an Indian MCA 21-character Corporate Identification Number (CIN).
 * Format: [U|L][5-digit NIC][2-letter State][4-digit Year][3-letter Type][6-digit RegNo]
 */
export function decodeCin(cin: string) {
  const clean = cin.trim().toUpperCase();
  const match = clean.match(/^([UL])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/);
  if (!match) {
    return {
      listingStatus: 'Unknown' as const,
      nicCode: '—',
      rocStateCode: '—',
      cinYear: 0,
      entityCode: '—',
      entityType: 'Other' as const,
      regNumber: '—',
      isValidFormat: false,
    };
  }

  const [, listing, nicCode, rocStateCode, yearStr, entityCode, regNumber] = match;
  const entityType =
    entityCode === 'PTC'
      ? ('Private Limited' as const)
      : entityCode === 'PLC'
        ? ('Public Limited' as const)
        : ('Other' as const);

  return {
    listingStatus: listing === 'L' ? ('Listed' as const) : ('Unlisted' as const),
    nicCode,
    rocStateCode,
    cinYear: Number(yearStr),
    entityCode,
    entityType,
    regNumber,
    isValidFormat: true,
  };
}

export function parseCompaniesCsv(csvText: string): Company[] {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error('Company CSV file is empty or missing data rows.');
  }

  const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const colIndex = (name: string) => {
    const idx = header.indexOf(name);
    if (idx === -1) {
      throw new Error(`Missing required CSV column: "${name}"`);
    }
    return idx;
  };

  const idxCin = colIndex('company_number');
  const idxName = colIndex('name');
  const idxOldName = colIndex('old_name');
  const idxState = colIndex('state');
  const idxInc = colIndex('incorporated');
  const idxStatus = colIndex('status');
  const idxCapital = colIndex('paid_up_capital_inr');

  const companies: Company[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < header.length) continue;

    const cin = (cols[idxCin] ?? '').trim().toUpperCase();
    const name = (cols[idxName] ?? '').trim();
    if (!cin || !name) continue;

    const oldNameRaw = (cols[idxOldName] ?? '').trim();
    const state = (cols[idxState] ?? '').trim();
    const incorporated = (cols[idxInc] ?? '').trim();
    const rawStatus = (cols[idxStatus] ?? '').trim() as CompanyStatus;
    const status: CompanyStatus = VALID_STATUSES.has(rawStatus) ? rawStatus : 'Active';
    const paidUpCapitalInr = Number((cols[idxCapital] ?? '0').trim()) || 0;

    const decoded = decodeCin(cin);
    const incYearMatch = incorporated.match(/^(\d{4})/);
    const incorporatedYear = incYearMatch ? Number(incYearMatch[1]) : decoded.cinYear;

    // Fallback entityType inference if CIN format were ever unusual
    const entityType =
      decoded.entityType !== 'Other'
        ? decoded.entityType
        : /\bprivate\s+limited\b|\bpvt\.?\s*ltd\.?\b/i.test(name)
          ? 'Private Limited'
          : /\blimited\b|\bltd\.?\b/i.test(name)
            ? 'Public Limited'
            : 'Other';

    companies.push({
      cin,
      name,
      oldName: oldNameRaw.length > 0 ? oldNameRaw : null,
      state,
      incorporated,
      incorporatedYear,
      status,
      paidUpCapitalInr,
      entityType,
      entityCode: decoded.entityCode,
      listingStatus: decoded.listingStatus,
      nicCode: decoded.nicCode,
      rocStateCode: decoded.rocStateCode,
      regNumber: decoded.regNumber,
    });
  }

  return companies;
}
