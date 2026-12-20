import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { Language } from '../types/medicamp';

interface LanguageSelectorModalProps {
  open: boolean;
  onSelectLanguage: (language: Language) => void;
}

export function LanguageSelectorModal({
  open,
  onSelectLanguage,
}: LanguageSelectorModalProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="language-modal-title"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#123D2B]/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#FAF8F3] p-6 text-center shadow-2xl sm:p-8"
          >
            <div className="mx-auto mb-5 flex justify-center rounded-md border border-[#DED6C7] bg-white p-2.5 shadow-sm">
              <BrandLogo size="md" className="max-w-full" />
            </div>

            <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD5C7] bg-white text-[#123D2B]">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>

            <h2
              id="language-modal-title"
              className="font-serif text-2xl font-semibold text-[#123D2B] sm:text-3xl"
            >
              Select Your Language
            </h2>
            <p className="mt-1 text-base font-medium text-[#33403A]">
              നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#4A5851]">
              Your preference is saved for future visits. You can change it anytime from the footer.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                data-testid="select-lang-ml"
                onClick={() => onSelectLanguage('ml')}
                className="flex min-h-[56px] flex-col items-center justify-center rounded-xl border border-[#123D2B] bg-[#123D2B] px-5 py-3 text-white transition-colors hover:bg-[#1B523B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B]"
              >
                <span className="text-lg font-bold">മലയാളം</span>
                <span className="text-[11px] text-[#D7E0DA]">Malayalam</span>
              </button>

              <button
                type="button"
                data-testid="select-lang-en"
                onClick={() => onSelectLanguage('en')}
                className="flex min-h-[56px] flex-col items-center justify-center rounded-xl border border-[#123D2B] bg-white px-5 py-3 text-[#123D2B] transition-colors hover:bg-[#F2EDE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B]"
              >
                <span className="text-lg font-bold">English</span>
                <span className="text-[11px] text-[#4A5851]">ഇംഗ്ലീഷ്</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
