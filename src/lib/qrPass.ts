import QRCode from 'qrcode';
import type { BannerConfig, Language, RegistrationRecord } from '../types/medicamp';

const PASS_WIDTH = 638;
const PASS_HEIGHT = 1011;
const OUTPUT_WIDTH = PASS_WIDTH;
const OUTPUT_SCALE = OUTPUT_WIDTH / PASS_WIDTH;
const CARD_RADIUS = 28;
const CONTENT_X = 44;
const EVENT_TITLE = 'Poomukham - Malankara Medical Mission';

const PASS_COPY = {
  en: {
    name: 'NAME',
    registrationId: 'REGISTRATION ID',
    mobile: 'MOBILE',
    brand: 'POOMUKHAM / MALANKARA MEDICAL MISSION',
  },
  ml: {
    name: 'പേര്',
    registrationId: 'രജിസ്ട്രേഷൻ ഐഡി',
    mobile: 'മൊബൈൽ',
    brand: 'പൂമുഖം / മലങ്കര മെഡിക്കൽ മിഷൻ',
  },
} as const;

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
    width: 420,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#173D2D',
      light: '#FFFFFF',
    },
  });
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });

  if (line) lines.push(line);
  return lines.length > 0 ? lines : ['—'];
}

function drawLines(
  context: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number
): void {
  lines.forEach((line, index) => {
    context.fillText(line, x, y + index * lineHeight);
  });
}

function roundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height - r);
  context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  context.lineTo(x + r, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function topRoundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height);
  context.beginPath();
  context.moveTo(x, y + height);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height);
  context.closePath();
}

function fitFont(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  weight: number,
  startingSize: number,
  minimumSize: number,
  family: string
): string {
  let size = startingSize;
  while (size > minimumSize) {
    context.font = `${weight} ${size}px ${family}`;
    if (context.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  return `${weight} ${size}px ${family}`;
}

function drawLabel(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number
): void {
  context.fillStyle = '#66736B';
  context.font = '700 20px "Plus Jakarta Sans", "Anek Malayalam", system-ui, sans-serif';
  context.fillText(text, x, y);
}

export async function generateQrPassPng(
  record: RegistrationRecord,
  banner: BannerConfig,
  language: Language
): Promise<{ blob: Blob; dataUrl: string }> {
  const qrDataUrl = await generateQrMatrixDataUrl(buildQrPayload(record));
  const qrImage = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = qrDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_WIDTH;
  canvas.height = 1;
  let context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas rendering is unavailable.');
  }

  const copy = PASS_COPY[language];
  const isMalayalam = language === 'ml';
  const title =
    (isMalayalam ? banner.titleMl : banner.titleEn).trim() ||
    (isMalayalam ? 'മൾട്ടി സ്പെഷ്യാലിറ്റി മെഡിക്കൽ ക്യാമ്പ്' : EVENT_TITLE);
  const clinicFontFamily = '"Plus Jakarta Sans", "Anek Malayalam", system-ui, sans-serif';
  const titleFontFamily = '"Cormorant Garamond", "Anek Malayalam", Georgia, serif';
  const contentWidth = PASS_WIDTH - CONTENT_X * 2;
  let titleFontSize = 36;
  let titleLines: string[];
  do {
    context.font = `700 ${titleFontSize}px ${titleFontFamily}`;
    titleLines = wrapText(context, title, contentWidth);
    if (titleLines.length <= 2 || titleFontSize === 26) break;
    titleFontSize -= 1;
  } while (true);

  const brandY = 28;
  const titleY = 63;
  const titleLineHeight = titleFontSize + 5;
  const accentY = titleY + titleLines.length * titleLineHeight + 7;
  const headerHeight = Math.max(158, accentY + 24);
  const nameLabelY = headerHeight + 34;
  const nameValueY = nameLabelY + 25;
  let nameFontSize = 30;
  let nameLines: string[];
  do {
    context.font = `700 ${nameFontSize}px ${clinicFontFamily}`;
    nameLines = wrapText(context, record.fullName, contentWidth);
    if (nameLines.length <= 2 || nameFontSize === 22) break;
    nameFontSize -= 1;
  } while (true);
  const nameLineHeight = nameFontSize + 5;
  const mobileLabelY = nameValueY + nameLines.length * nameLineHeight + 19;
  const mobileValueY = mobileLabelY + 26;
  const qrBoxSize = 380;
  const qrBoxX = (PASS_WIDTH - qrBoxSize) / 2;
  const qrBoxY = mobileValueY + 46;
  const registrationPanelX = CONTENT_X;
  const registrationPanelY = qrBoxY + qrBoxSize + 24;
  const registrationPanelWidth = contentWidth;
  const registrationPanelHeight = 96;
  const registrationLabelY = registrationPanelY + 17;
  const registrationIdY = registrationPanelY + 50;

  canvas.height = Math.ceil(PASS_HEIGHT * OUTPUT_SCALE);
  context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas rendering is unavailable.');
  }
  context.scale(OUTPUT_SCALE, OUTPUT_SCALE);

  context.save();
  roundedRectPath(context, 0, 0, PASS_WIDTH, PASS_HEIGHT, CARD_RADIUS);
  context.clip();
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, PASS_WIDTH, PASS_HEIGHT);

  topRoundedRectPath(context, 0, 0, PASS_WIDTH, headerHeight, CARD_RADIUS);
  context.fillStyle = '#0F766E';
  context.fill();
  context.fillStyle = '#A68438';
  context.fillRect(0, 0, 8, headerHeight);

  context.save();
  context.globalAlpha = 0.1;
  context.strokeStyle = '#D8F0E7';
  context.lineWidth = 1;
  for (let x = 430; x < PASS_WIDTH; x += 30) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, headerHeight);
    context.stroke();
  }
  for (let y = 16; y < headerHeight; y += 30) {
    context.beginPath();
    context.moveTo(410, y);
    context.lineTo(PASS_WIDTH, y);
    context.stroke();
  }
  for (let radius = 78; radius <= 180; radius += 34) {
    context.beginPath();
    context.arc(PASS_WIDTH - 18, 12, radius, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();

  context.textBaseline = 'top';
  context.textAlign = 'left';
  context.fillStyle = '#F0D98F';
  context.font = `700 17px ${clinicFontFamily}`;
  context.fillText(copy.brand, CONTENT_X, brandY);

  context.fillStyle = '#FFFFFF';
  context.font = `700 ${titleFontSize}px ${titleFontFamily}`;
  drawLines(context, titleLines, CONTENT_X, titleY, titleLineHeight);
  context.strokeStyle = '#C94B43';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(CONTENT_X, accentY);
  context.lineTo(CONTENT_X + 64, accentY);
  context.stroke();

  drawLabel(context, copy.name, CONTENT_X, nameLabelY);
  context.fillStyle = '#173D2D';
  context.font = `700 ${nameFontSize}px ${clinicFontFamily}`;
  drawLines(context, nameLines, CONTENT_X, nameValueY, nameLineHeight);

  drawLabel(context, copy.mobile, CONTENT_X, mobileLabelY);
  context.fillStyle = '#173D2D';
  context.font = fitFont(
    context,
    record.mobile,
    contentWidth,
    700,
    30,
    22,
    '"JetBrains Mono", monospace'
  );
  context.fillText(record.mobile, CONTENT_X, mobileValueY);

  roundedRectPath(context, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 22);
  context.fillStyle = '#F0F6F1';
  context.fill();
  context.strokeStyle = '#DCE4DD';
  context.lineWidth = 1;
  context.stroke();
  const qrImageSize = qrBoxSize - 36;
  const qrImageX = (PASS_WIDTH - qrImageSize) / 2;
  const qrImageY = qrBoxY + 18;
  roundedRectPath(context, qrImageX, qrImageY, qrImageSize, qrImageSize, 14);
  context.fillStyle = '#FFFFFF';
  context.fill();
  context.drawImage(qrImage, qrImageX, qrImageY, qrImageSize, qrImageSize);

  roundedRectPath(
    context,
    registrationPanelX,
    registrationPanelY,
    registrationPanelWidth,
    registrationPanelHeight,
    16
  );
  context.fillStyle = '#F0F6F1';
  context.fill();
  context.strokeStyle = '#DCE4DD';
  context.lineWidth = 1;
  context.stroke();

  context.textAlign = 'center';
  drawLabel(context, copy.registrationId, PASS_WIDTH / 2, registrationLabelY);
  context.fillStyle = '#173D2D';
  context.font = fitFont(
    context,
    record.registrationId,
    contentWidth,
    700,
    26,
    18,
    '"JetBrains Mono", monospace'
  );
  context.fillText(record.registrationId, PASS_WIDTH / 2, registrationIdY);
  context.textAlign = 'left';

  context.restore();

  roundedRectPath(context, 1, 1, PASS_WIDTH - 2, PASS_HEIGHT - 2, CARD_RADIUS - 1);
  context.strokeStyle = '#D6DFD7';
  context.lineWidth = 2;
  context.stroke();

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
  if (!blob) throw new Error('Could not export the registration pass as a PNG.');

  return { blob, dataUrl };
}
