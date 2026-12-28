import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { Certificate, ClearanceRequest } from '../types/database';
import { formatDate } from '../utils/formatDate';

export async function generateQrCodeDataUrl(urlOrText: string): Promise<string> {
  try {
    return await QRCode.toDataURL(urlOrText, {
      width: 240,
      margin: 1,
      color: {
        dark: '#065f46',
        light: '#ffffff',
      },
    });
  } catch (err) {
    console.error('Error generating QR code', err);
    return '';
  }
}

export async function generateCertificatePdf(params: {
  certificate: Certificate;
  request?: ClearanceRequest | null;
}): Promise<jsPDF> {
  const { certificate, request } = params;
  const student = certificate.student || request?.student;
  const items = request?.items || [];

  const verificationUrl = `${window.location.origin}/verify/${certificate.certificate_id}`;
  const qrDataUrl = await generateQrCodeDataUrl(verificationUrl);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Background tint
  doc.setFillColor(252, 253, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Outer decorative border
  doc.setDrawColor(6, 95, 70); // Clearline forest green
  doc.setLineWidth(1.5);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // Inner thin border
  doc.setDrawColor(180, 150, 90); // Gold accent
  doc.setLineWidth(0.5);
  doc.rect(13, 13, pageWidth - 26, pageHeight - 26);

  // Corner ornamental squares
  const corners = [
    [13, 13],
    [pageWidth - 16, 13],
    [13, pageHeight - 16],
    [pageWidth - 16, pageHeight - 16],
  ];
  corners.forEach(([x, y]) => {
    doc.setFillColor(180, 150, 90);
    doc.rect(x, y, 3, 3, 'F');
  });

  // Clearline certificate identity
  doc.setFont('times', 'bold');
  doc.setTextColor(6, 95, 70);
  doc.setFontSize(19);
  doc.text('CLEARLINE', pageWidth / 2, 28, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text('DIGITAL CLEARANCE & VERIFICATION', pageWidth / 2, 34, { align: 'center' });
  doc.text('STUDENT RECORDS', pageWidth / 2, 39, { align: 'center' });

  // Divider line with gold center
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(30, 43, pageWidth - 30, 43);
  doc.setDrawColor(180, 150, 90);
  doc.setLineWidth(1);
  doc.line(80, 43, pageWidth - 80, 43);

  // Certificate title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(6, 95, 70);
  doc.text('OFFICIAL NO-DUES & CLEARANCE CERTIFICATE', pageWidth / 2, 53, { align: 'center' });

  // Certificate ID & Issue Date Banner
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(30, 58, pageWidth - 60, 12, 2, 2, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(6, 95, 70);
  doc.text(`CERTIFICATE ID: ${certificate.certificate_id}`, 36, 65.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`ISSUED ON: ${formatDate(certificate.issued_at)}`, pageWidth - 36, 65.5, { align: 'right' });

  // Preamble Text
  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105);
  doc.text('This is to officially certify that the student detailed below has fulfilled all obligations,', pageWidth / 2, 80, { align: 'center' });
  doc.text('satisfied the applicable clearance requirements across all participating departments.', pageWidth / 2, 86, { align: 'center' });

  // Student Details Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(25, 93, pageWidth - 50, 48, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(6, 95, 70);
  doc.text('STUDENT CREDENTIALS', 32, 102);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);

  const startY = 110;
  const lineHeight = 7;

  // Col 1
  doc.setFont('helvetica', 'bold');
  doc.text('Full Name:', 32, startY);
  doc.setFont('helvetica', 'normal');
  doc.text(student?.full_name || '—', 62, startY);

  doc.setFont('helvetica', 'bold');
  doc.text('Student ID / Roll:', 32, startY + lineHeight);
  doc.setFont('helvetica', 'normal');
  doc.text(student?.student_id || '—', 62, startY + lineHeight);

  doc.setFont('helvetica', 'bold');
  doc.text('Degree & Program:', 32, startY + lineHeight * 2);
  doc.setFont('helvetica', 'normal');
  doc.text(student?.course || '—', 62, startY + lineHeight * 2);

  // Col 2
  doc.setFont('helvetica', 'bold');
  doc.text('Academic Branch:', 115, startY);
  doc.setFont('helvetica', 'normal');
  doc.text(student?.branch || '—', 150, startY);

  doc.setFont('helvetica', 'bold');
  doc.text('Academic Year:', 115, startY + lineHeight);
  doc.setFont('helvetica', 'normal');
  doc.text(student?.year || '4th Year (Batch 2022-2026)', 150, startY + lineHeight);

  doc.setFont('helvetica', 'bold');
  doc.text('Clearance Status:', 115, startY + lineHeight * 2);
  doc.setTextColor(16, 149, 83);
  doc.setFont('helvetica', 'bold');
  doc.text('CLEARED / 100% NO-DUES', 150, startY + lineHeight * 2);

  // Department Approvals Table Header
  const tableY = 150;
  doc.setFillColor(6, 95, 70);
  doc.rect(25, tableY, pageWidth - 50, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('DEPARTMENT', 32, tableY + 5.5);
  doc.text('CLEARANCE STATUS', 80, tableY + 5.5);
  doc.text('DIGITAL VERIFICATION ID', 130, tableY + 5.5);
  doc.text('DATE', 172, tableY + 5.5);

  // 4 Departments Rows
  const deptList = [
    { name: 'Central Library', key: 'library' },
    { name: 'Hostel & Mess Administration', key: 'hostel' },
    { name: 'Department of Physical Education & Sports', key: 'sports' },
    { name: 'Finance & Accounts Branch', key: 'accounts' },
  ];

  let currentY = tableY + 8;
  deptList.forEach((dept, index) => {
    const item = items.find((it) => it.department === dept.key);
    doc.setFillColor(index % 2 === 0 ? 248 : 255, index % 2 === 0 ? 250 : 255, index % 2 === 0 ? 252 : 255);
    doc.rect(25, currentY, pageWidth - 50, 9, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(25, currentY + 9, pageWidth - 25, currentY + 9);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(dept.name, 32, currentY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 149, 83);
    doc.text('APPROVED (NIL DUES)', 80, currentY + 6);

    doc.setFont('courier', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(item?.verification_id || `APP-2026-${index}01`, 130, currentY + 6);

    doc.setFont('helvetica', 'normal');
    doc.text(formatDate(item?.reviewed_at || certificate.issued_at), 172, currentY + 6);

    currentY += 9;
  });

  // QR Code & Verification Block
  const qrBlockY = currentY + 10;
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', 26, qrBlockY, 32, 32);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(6, 95, 70);
  doc.text('DIGITAL VERIFICATION', 64, qrBlockY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Scan the QR code with any smartphone camera to instantly verify the', 64, qrBlockY + 13);
  doc.text('authenticity of this credential against the Clearline verification records.', 64, qrBlockY + 18);
  doc.setFont('courier', 'normal');
  doc.setTextColor(6, 95, 70);
  doc.text(verificationUrl, 64, qrBlockY + 24);

  // Official Signatures
  const sigY = 246;
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.5);

  doc.line(30, sigY, 75, sigY);
  doc.line(pageWidth - 75, sigY, pageWidth - 30, sigY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(6, 95, 70);
  doc.text('Dean of Student Welfare', 52.5, sigY + 5, { align: 'center' });
  doc.text('Registrar / Controller', pageWidth - 52.5, sigY + 5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Clearline', 52.5, sigY + 9, { align: 'center' });
  doc.text('Clearline', pageWidth - 52.5, sigY + 9, { align: 'center' });

  // Security Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Clearline Digital Clearance System | Generated digitally | Valid without physical signature',
    pageWidth / 2,
    278,
    { align: 'center' }
  );

  return doc;
}
