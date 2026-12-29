/**
 * Validation & OCR Auto-Fix Engine for CIN (21-char) and LLPIN (AAA-1234).
 */

function trySuggestOCR(raw) {
  const clean = raw.replace(/\s+/g, '').toUpperCase();
  if (clean.length === 21) {
    const listing = clean[0];
    const nic = clean.slice(1, 6).replace(/O/g, '0').replace(/I/g, '1');
    const state = clean.slice(6, 8);
    const year = clean.slice(8, 12).replace(/O/g, '0').replace(/I/g, '1');
    const type = clean.slice(12, 15);
    const reg = clean.slice(15, 21).replace(/O/g, '0').replace(/I/g, '1');
    const fixed = listing + nic + state + year + type + reg;
    if (fixed !== clean && validateCode(fixed).valid) {
      return fixed;
    }
  }
  if (/^[A-Z]{3}\d{4}$/.test(clean)) {
    return clean.slice(0, 3) + '-' + clean.slice(3);
  }
  return null;
}

function validateCode(raw) {
  const code = raw.trim().toUpperCase();
  const errors = [];

  // LLPIN check (AAA-1234 or AAB1234)
  if (/^[A-Z]{3}-?\d{4}$/.test(code) || (code.includes('-') && code.length <= 10)) {
    const llpExact = /^[A-Z]{3}-\d{4}$/;
    if (llpExact.test(code)) {
      return {
        raw, code, valid: true, entityType: 'LLP', listed: 'Unlisted',
        stateCode: '—', state: 'N/A (not encoded)', year: '—',
        companyType: 'Limited Liability Partnership',
        nic: '—', sector: '—', regNo: code.slice(4),
        errors: [], suggestion: null
      };
    } else {
      if (!/^[A-Z]{3}/.test(code)) errors.push('LLPIN must start with 3 uppercase letters');
      if (!code.includes('-')) errors.push('Missing hyphen between letters and digits (expected AAA-1234)');
      if (!/\d{4}$/.test(code)) errors.push('LLPIN must end with exactly 4 digits');
      return {
        raw, code, valid: false, entityType: 'LLP (invalid)', listed: '—',
        stateCode: '—', state: '—', year: '—', companyType: '—',
        nic: '—', sector: '—', regNo: '—',
        errors, suggestion: trySuggestOCR(raw)
      };
    }
  }

  // CIN check (21 characters)
  if (code.length !== 21) {
    errors.push(`Expected 21 chars for CIN (got ${code.length}) or AAA-1234 for LLPIN`);
    return {
      raw, code, valid: false, entityType: 'Unknown', listed: '—',
      stateCode: '—', state: '—', year: '—', companyType: '—',
      nic: '—', sector: '—', regNo: '—',
      errors, suggestion: trySuggestOCR(raw)
    };
  }

  const listing = code[0];
  const nic = code.slice(1, 6);
  const stateCode = code.slice(6, 8);
  const yearStr = code.slice(8, 12);
  const typeCode = code.slice(12, 15);
  const regNo = code.slice(15, 21);

  if (!['L', 'U'].includes(listing)) {
    errors.push(`Pos 1 ('${listing}') must be 'L' (Listed) or 'U' (Unlisted)`);
  }
  if (!/^\d{5}$/.test(nic)) {
    errors.push(`Pos 2–6 ('${nic}') must be a 5-digit NIC industry code`);
  }
  if (!STATE_CODES[stateCode]) {
    errors.push(`Pos 7–8 ('${stateCode}') is not a valid Indian state/ROC code`);
  }
  const yearNum = Number(yearStr);
  if (!/^\d{4}$/.test(yearStr) || yearNum < 1850 || yearNum > CURRENT_YEAR) {
    errors.push(`Pos 9–12 ('${yearStr}') must be a valid incorporation year (1850–${CURRENT_YEAR})`);
  }
  if (!COMPANY_TYPES[typeCode]) {
    errors.push(`Pos 13–15 ('${typeCode}') is not a recognized company ownership code`);
  }
  if (!/^\d{6}$/.test(regNo)) {
    errors.push(`Pos 16–21 ('${regNo}') must be a 6-digit registration number`);
  }

  const nic2 = nic.slice(0, 2);
  const sector = NIC_SECTORS[nic2] || 'General / Other Industry';

  return {
    raw, code,
    valid: errors.length === 0,
    entityType: 'Company',
    listed: listing === 'L' ? 'Listed' : listing === 'U' ? 'Unlisted' : `Invalid (${listing})`,
    stateCode,
    state: STATE_CODES[stateCode] || `Invalid (${stateCode})`,
    year: /^\d{4}$/.test(yearStr) ? yearStr : `Invalid (${yearStr})`,
    companyType: COMPANY_TYPES[typeCode] || `Invalid (${typeCode})`,
    typeCode, nic, sector, regNo,
    errors,
    suggestion: errors.length > 0 ? trySuggestOCR(raw) : null
  };
}
