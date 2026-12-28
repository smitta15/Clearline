import { DepartmentType } from '../types/database';

/**
 * Generates a collision-resistant uppercase alphanumeric string
 */
export function randomAlphaNumeric(length: number = 5): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // exclude easily confused chars like 0, O, 1, I
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => chars[byte % chars.length]).join('');
}

/**
 * Generates department-specific verification ID
 * Example: LIB-2026-8F92K
 */
export function generateDepartmentVerificationId(dept: DepartmentType): string {
  const prefixMap: Record<DepartmentType, string> = {
    library: 'LIB',
    hostel: 'HST',
    sports: 'SPT',
    accounts: 'ACC',
  };
  const prefix = prefixMap[dept] || dept.toUpperCase().slice(0, 3);
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${randomAlphaNumeric(5)}`;
}

/**
 * Generates official No-Dues Certificate ID
 * Example: NDC-2026-A4B7D9
 */
export function generateCertificateId(): string {
  const year = new Date().getFullYear();
  return `NDC-${year}-${randomAlphaNumeric(6)}`;
}
