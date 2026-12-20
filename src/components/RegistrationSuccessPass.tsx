import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, CheckCircle2, Copy, Download, RotateCcw, Share2 } from 'lucide-react';
import { SUCCESS_MESSAGE_EN, SUCCESS_MESSAGE_ML, TRANSLATIONS } from '../i18n/translations';
import {
  buildQrPayload,
  generateQrMatrixDataUrl,
  generateQrPassPng,
} from '../lib/qrPass';
import { UiverseLoader } from './UiverseLoader';
import type { BannerConfig, Language, RegistrationRecord } from '../types/medicamp';

interface RegistrationSuccessPassProps {
  record: RegistrationRecord;
  banner: BannerConfig;
  language: Language;
  onRegisterAnother: () => void;
}

export function RegistrationSuccessPass({
  record,
  banner,
  language,
  onRegisterAnother,
}: RegistrationSuccessPassProps) {
  const copy = TRANSLATIONS[language];
  const shouldReduceMotion = useReducedMotion();

  const [qrImageUrl, setQrImageUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<'download' | 'share' | null>(null);

  useEffect(() => {
    let active = true;
    generateQrMatrixDataUrl(buildQrPayload(record)).then((url) => {
      if (active) setQrImageUrl(url);
    });
    return () => {
      active = false;
    };
  }, [record]);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(record.registrationId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback selection copy
      const el = document.createElement('textarea');
      el.value = record.registrationId;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const triggerPngDownload = (dataUrl: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `MEDICAMP-${record.registrationId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadQr = async () => {
    setBusyAction('download');
    setShareNotice(null);
    try {
      const { dataUrl } = await generateQrPassPng(record, banner, language);
      triggerPngDownload(dataUrl);
    } finally {
      setBusyAction(null);
    }
  };

  const handleShareQr = async () => {
    setBusyAction('share');
    setShareNotice(null);
    try {
      const { blob, dataUrl } = await generateQrPassPng(record, banner, language);
      const file = new File([blob], `MEDICAMP-${record.registrationId}.png`, {
        type: 'image/png',
      });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `MEDICAMP Pass — ${record.registrationId}`,
          text: `${record.fullName} · ${record.registrationId}`,
          files: [file],
        });
      } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `MEDICAMP Pass — ${record.registrationId}`,
          text: `${copy.success.primaryMessage} (${record.registrationId})`,
        });
      } else {
        triggerPngDownload(dataUrl);
        setShareNotice(copy.success.shareFallbackNotice);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        // User dismissed share sheet intentionally
      } else {
        const { dataUrl } = await generateQrPassPng(record, banner, language);
        triggerPngDownload(dataUrl);
        setShareNotice(copy.success.shareFallbackNotice);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const selectedDeptNames =
    language === 'ml' ? record.selectedDepartmentNamesMl : record.selectedDepartmentNamesEn;

  return (
    <section
      aria-live="polite"
      className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      >
        {/* Confirmation Header */}
        <div className="border-b border-slate-200 bg-teal-50/60 px-6 py-7 sm:px-10">
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-teal-700" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {copy.success.heading}
              </h2>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
                {language === 'ml' ? SUCCESS_MESSAGE_ML : SUCCESS_MESSAGE_EN}
              </p>
              {language === 'ml' && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {SUCCESS_MESSAGE_EN}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Pass Body */}
        <div className="grid gap-8 p-6 sm:p-10 md:grid-cols-12">
          {/* QR Frame */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center md:col-span-5">
            {qrImageUrl ? (
              <img
                src={qrImageUrl}
                alt={`QR Code for ${record.registrationId}`}
                className="h-52 w-52 rounded-lg border border-slate-200 bg-white p-2"
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center rounded-lg border border-slate-200 bg-white">
                <UiverseLoader size="md" />
              </div>
            )}

            <div className="mt-4">
              <div className="text-xs font-medium text-slate-500">
                {copy.success.registrationIdLabel}
              </div>
              <div
                data-testid="success-registration-id"
                className="mt-1 font-mono text-xl font-bold tracking-wide text-slate-950 tabular-nums"
              >
                {record.registrationId}
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              {copy.success.qrCaption}
            </p>
          </div>

          {/* Summary & Actions */}
          <div className="flex flex-col justify-between md:col-span-7">
            <dl className="divide-y divide-slate-200 border-b border-slate-200">
              <div className="py-3">
                <dt className="text-xs text-slate-500">{copy.success.patientLabel}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900 sm:text-base">
                  {record.fullName} · {record.age}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-slate-500">{copy.success.mobileLabel}</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {record.mobile}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-slate-500">{copy.success.departmentsLabel}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                  {selectedDeptNames.join(' · ')}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-slate-500">{copy.success.bloodDonorLabel}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                  {record.bloodDonationWillingness === 'yes'
                    ? `${copy.form.yes} (${record.bloodGroup ?? '—'})`
                    : record.bloodDonationWillingness === 'maybe'
                      ? copy.form.maybe
                      : copy.form.no}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-teal-700 hover:bg-teal-50/50"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  )}
                  <span>{copied ? copy.success.copiedId : copy.success.copyId}</span>
                </button>

                <button
                  type="button"
                  disabled={busyAction === 'download'}
                  onClick={handleDownloadQr}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.success.downloadQr}</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={busyAction === 'share'}
                  onClick={handleShareQr}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 disabled:opacity-60"
                >
                  <Share2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>{copy.success.shareQr}</span>
                </button>

                <button
                  type="button"
                  onClick={onRegisterAnother}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.success.registerAnother}</span>
                </button>
              </div>

              {shareNotice && (
                <p role="status" className="text-xs font-medium text-teal-800">
                  {shareNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
