import { getCertificateByCertId } from './api';
import { Certificate } from '../types/database';

export interface VerificationResult {
  status: 'valid' | 'revoked' | 'not_found' | 'error';
  certificate?: Certificate | null;
  message: string;
}

export async function verifyCertificateById(certId: string): Promise<VerificationResult> {
  const normalizedId = certId.trim().toUpperCase();
  if (!/^NDC-\d{4}-[2-9A-HJ-NP-Z]{6}$/.test(normalizedId)) {
    return {
      status: 'not_found',
      message: 'Enter a complete certificate ID in the format NDC-YYYY-XXXXXX.',
    };
  }

  try {
    const cert = await getCertificateByCertId(normalizedId);
    if (!cert) {
      return {
        status: 'not_found',
        message: `Certificate with ID "${certId}" was not found in the Clearline verification records.`,
      };
    }

    if (cert.status === 'revoked') {
      return {
        status: 'revoked',
        certificate: cert,
        message: 'This certificate has been revoked by an administrator.',
      };
    }

    return {
      status: 'valid',
      certificate: cert,
      message: 'Certificate is authentic and digitally verified by Clearline.',
    };
  } catch (err: any) {
    return {
      status: 'error',
      message: err.message || 'An error occurred while querying the verification ledger.',
    };
  }
}
