import { Link } from 'react-router-dom';
import { Globe, Mail, Youtube } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { YOUTUBE_CHANNEL_URL } from './SiteHeader';
import { LANDING_COPY } from '../i18n/landingCopy';
import type { Language } from '../types/medicamp';

export const TRUST_EMAIL = 'poomukhams@gmail.com';

interface SiteFooterProps {
  language: Language;
  onSelectLanguage: (language: Language) => void;
}

export function SiteFooter({ language, onSelectLanguage }: SiteFooterProps) {
  const t = LANDING_COPY[language];
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#1D523A] bg-[#123D2B] text-[#F2EDE3]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:items-start">
          {/* Trust Identity */}
          <div className="flex flex-col items-start gap-4">
            <BrandLogo size="md" surface="dark" />
            <div>
              <p className="font-serif text-xl font-semibold tracking-wide text-white">
                {t.brandName}
              </p>
              <p className="mt-1 text-sm text-[#D7E0DA]">{t.footer.location}</p>
              <p className="mt-2 font-serif text-sm italic text-[#DEC78E]">
                {t.footer.tagline}
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:justify-self-center">
            <p className="text-xs font-semibold tracking-wider text-[#DEC78E]">
              {t.footer.linksTitle}
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-[#E7EFEA]">
              <li>
                <a href="#about" className="transition-colors hover:text-white hover:underline hover:underline-offset-4">
                  {t.footer.aboutLink}
                </a>
              </li>
              <li>
                <a href="#medical-camp" className="transition-colors hover:text-white hover:underline hover:underline-offset-4">
                  {t.footer.campLink}
                </a>
              </li>
              <li>
                <Link
                  to="/medical-camp/registration"
                  className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  {t.footer.registrationLink}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Links + Footer Language Switcher */}
          <div className="space-y-6 md:justify-self-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#DEC78E]">
                {t.footer.connectTitle}
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-[#E7EFEA]">
                <li>
                  <a
                    href={`mailto:${TRUST_EMAIL}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-white hover:underline hover:underline-offset-4"
                  >
                    <Mail className="h-4 w-4 text-[#DEC78E]" aria-hidden="true" />
                    <span>{TRUST_EMAIL}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={YOUTUBE_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-white hover:underline hover:underline-offset-4"
                  >
                    <Youtube className="h-4 w-4 text-[#DEC78E]" aria-hidden="true" />
                    <span>youtube.com/@poomukhams</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#DEC78E]">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.footer.languageTitle}</span>
              </p>
              <div
                role="group"
                aria-label="Language selection"
                className="mt-2.5 inline-flex overflow-hidden rounded-md border border-white/25 bg-white/10 p-0.5"
              >
                <button
                  type="button"
                  data-testid="footer-lang-ml"
                  aria-pressed={language === 'ml'}
                  onClick={() => onSelectLanguage('ml')}
                  className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    language === 'ml'
                      ? 'rounded-sm bg-[#FAF8F3] text-[#123D2B]'
                      : 'text-[#E7EFEA] hover:text-white'
                  }`}
                >
                  മലയാളം
                </button>
                <button
                  type="button"
                  data-testid="footer-lang-en"
                  aria-pressed={language === 'en'}
                  onClick={() => onSelectLanguage('en')}
                  className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    language === 'en'
                      ? 'rounded-sm bg-[#FAF8F3] text-[#123D2B]'
                      : 'text-[#E7EFEA] hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#C8D4CC] sm:flex-row sm:items-center">
          <p>&copy; {year} {t.footer.rights}</p>
          <p>{t.footer.officialWebsite}</p>
        </div>
      </div>
    </footer>
  );
}
