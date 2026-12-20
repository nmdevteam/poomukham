import QRCode from 'qrcode';
import type { BannerConfig, Language, RegistrationRecord } from '../types/medicamp';

export function buildQrPayload(record: RegistrationRecord): string {
  return JSON.stringify({
    app: 'MEDICAMP',
    id: record.registrationId,
    token: record.qrToken,
    name: record.fullName,
    depts: record.selectedDepartments,
  });
}

export async function generateQrMatrixDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });
}

export async function generateQrPassPng(
  record: RegistrationRecord,
  banner: BannerConfig,
  lang: Language
): Promise<{ blob: Blob; dataUrl: string }> {
  const payload = buildQrPayload(record);
  const qrDataUrl = await generateQrMatrixDataUrl(payload);

  const width = 760;
  const height = 980;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    const res = await fetch(qrDataUrl);
    return { blob: await res.blob(), dataUrl: qrDataUrl };
  }

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Header band
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(0, 0, width, 156);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MEDICAMP', 48, 66);

  ctx.fillStyle = '#CCFBF1';
  ctx.font = '500 20px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif';
  const titleText = lang === 'ml' ? banner.titleMl : banner.titleEn;
  ctx.fillText(titleText.slice(0, 52), 48, 108);

  ctx.fillStyle = '#99F6E4';
  ctx.font = '400 17px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif';
  const dateVenue =
    lang === 'ml'
      ? `${banner.dateMl} · ${banner.venueMl}`
      : `${banner.dateEn} · ${banner.venueEn}`;
  ctx.fillText(dateVenue.slice(0, 62), 48, 136);

  // QR Container
  const qrImage = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = qrDataUrl;
  });

  const qrSize = 330;
  const qrX = (width - qrSize) / 2;
  const qrY = 196;

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40);
  ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

  // Registration ID
  ctx.fillStyle = '#64748B';
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(lang === 'ml' ? 'രജിസ്ട്രേഷൻ ഐഡി / REGISTRATION ID' : 'REGISTRATION ID', width / 2, 592);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 36px "JetBrains Mono", monospace';
  ctx.fillText(record.registrationId, width / 2, 638);

  // Divider
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 672);
  ctx.lineTo(width - 48, 672);
  ctx.stroke();

  // Participant details
  const rows: Array<[string, string]> = [
    [
      lang === 'ml' ? 'പേര് / Participant' : 'Participant',
      `${record.fullName} (${record.age} yrs)`,
    ],
    [lang === 'ml' ? 'മൊബൈൽ / Mobile' : 'Mobile', record.mobile],
    [
      lang === 'ml' ? 'വിഭാഗങ്ങൾ / Clinics' : 'Selected Clinics',
      (lang === 'ml' ? record.selectedDepartmentNamesMl : record.selectedDepartmentNamesEn).join(' · '),
    ],
    [
      lang === 'ml' ? 'രക്തദാനം / Blood Donor' : 'Blood Donor Registry',
      record.bloodDonationWillingness === 'yes'
        ? `Yes (${record.bloodGroup || 'Unknown'})`
        : record.bloodDonationWillingness === 'maybe'
          ? 'Maybe Later'
          : 'No',
    ],
  ];

  let y = 716;
  rows.forEach(([label, value]) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '500 16px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif';
    ctx.fillText(label, 48, y);

    ctx.fillStyle = '#0F172A';
    ctx.font = '600 20px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif';
    ctx.fillText(value.slice(0, 56), 48, y + 28);
    y += 66;
  });

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b ?? new Blob()), 'image/png');
  });

  return { blob, dataUrl };
}
