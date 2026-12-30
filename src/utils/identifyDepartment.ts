import type { DepartmentIdentificationResult } from '../types/attendance';

export function identifyDepartment(qrValue: string): DepartmentIdentificationResult {
  const value = qrValue.trim();

  if (!value || !/^[a-zA-Z0-9]+$/.test(value)) {
    return 'INVALID';
  }

  // Standard roll number format (e.g., 24R91A04Q7 -> 04 = ECE, 24R91A0523 -> 05 = CSE)
  if (value.length >= 8) {
    const branchCode = value.slice(6, 8);
    if (branchCode === '04') return 'ECE';
    if (branchCode === '05') return 'CSE';
  }

  // Fallback: last character rule (4 = ECE, 5 = CSE)
  const lastCharacter = value.slice(-1);

  if (lastCharacter === '4') return 'ECE';
  if (lastCharacter === '5') return 'CSE';

  return 'UNKNOWN';
}
