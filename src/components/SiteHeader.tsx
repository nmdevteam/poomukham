import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X, Youtube } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LANDING_COPY } from '../i18n/landingCopy';
import type { Language } from '../types/medicamp';

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@poomukhams';

interface SiteHeaderProps {
  language: Language;
}

export function SiteHeader({ language }: SiteHeaderProps) {
  const t = LANDING_COPY[language];
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  const navItems = [
    { id: 'home', label: t.nav.home, href: '#home' },
    { id: 'about', label: t.nav.about, href: '#about' },
    { id: 'medical-camp', label: t.nav.medicalCamp, href: '#medical-camp' },
    { id: 'contact', label: t.nav.contact, href: '#contact' },
  ];

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = ['home', 'about', 'medical-camp', 'contact'];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#D6CCBA] bg-[#FAF8F3]/95 shadow-[0_6px_24px_-18px_rgba(18,61,43,0.45)] backdrop-blur-md'
          : 'border-b border-[#E5DEC9] bg-[#FAF8F3]/90 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Official logo & trust name */}
        <a
          href="#home"
          onClick={() => {
            setMobileOpen(false);
            setActiveId('home');
          }}
          className="flex min-w-0 shrink-0 items-center gap-3 whitespace-nowrap text-[#123D2B] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123D2B]"
        >
          <BrandLogo size="sm" />
          <span className="hidden truncate font-serif text-lg font-semibold tracking-tight lg:inline lg:text-xl">
            {t.brandName}
          </span>
        </a>

        {/* Zone 2: Primary navigation with shared-layout active indicator */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveId(item.id)}
                className={`relative shrink-0 whitespace-nowrap px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B] ${
                  isActive ? 'text-[#123D2B]' : 'text-[#4A5851] hover:text-[#123D2B]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute bottom-0.5 left-3.5 right-3.5 h-[2px] rounded-full bg-[#A68438]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Official YouTube action & mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.nav.officialYoutube}
            className="hidden min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-[#123D2B] bg-white px-4 py-2 text-xs font-semibold text-[#123D2B] transition-all duration-150 hover:bg-[#123D2B] hover:text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B] md:inline-flex"
          >
            <Youtube className="h-4 w-4" aria-hidden="true" />
            <span>{t.nav.youtubeLabel}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#DDD5C7] bg-white text-[#123D2B] transition-colors hover:bg-[#F2EDE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B] md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ opacity: 0, rotate: -45 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 45 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ opacity: 0, rotate: 45 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: -45 }}
                  transition={{ duration: 0.15 }}
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Scroll reading progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-gradient-to-r from-[#123D2B] via-[#A68438] to-[#123D2B]"
      />

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-primary-nav"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#DDD5C7] bg-[#FAF8F3] px-4 pb-5 pt-2 shadow-lg md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#E7E0D4]">
              {navItems.map((item, idx) => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.18 }}
                  onClick={() => {
                    setActiveId(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between text-sm font-medium transition-colors ${
                    activeId === item.id ? 'font-semibold text-[#123D2B]' : 'text-[#33403A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {activeId === item.id && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#A68438]" aria-hidden="true" />
                  )}
                </motion.a>
              ))}
              <motion.a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: navItems.length * 0.04, duration: 0.18 }}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#123D2B]"
              >
                <Youtube className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.officialYoutube}</span>
              </motion.a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
