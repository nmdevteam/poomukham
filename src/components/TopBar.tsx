import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types/medicamp';

interface TopBarProps {
  language: Language;
  routeMode: 'registration' | 'admin';
}

export function TopBar({ language, routeMode }: TopBarProps) {
  const copy = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#DDD5C7] bg-[#FAF8F3]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Logo only */}
        <Link
          to="/"
          aria-label="Poomukham Charitable Trust Home"
          className="flex shrink-0 items-center rounded-sm bg-white p-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123D2B]"
        >
          <BrandLogo size="sm" />
        </Link>

        {/* Zone 2: Clean single-line links (language changer removed from navbar — available in footer) */}
        <nav
          aria-label="Medical Camp Navigation"
          className="flex min-w-0 items-center gap-4 text-xs font-medium text-[#4A5851] sm:gap-6 sm:text-sm"
        >
          <Link
            to="/"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#123D2B] hover:underline hover:underline-offset-4"
          >
            {language === 'ml' ? 'ഹോം' : 'Home'}
          </Link>
          {routeMode === 'admin' && (
            <Link
              to="/medical-camp/registration"
              className="truncate whitespace-nowrap transition-colors hover:text-[#123D2B] hover:underline hover:underline-offset-4"
            >
              {copy.nav.backToRegistration}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
