import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Youtube,
} from 'lucide-react';
import { SiteFooter, TRUST_EMAIL } from '../components/SiteFooter';
import { SiteHeader, YOUTUBE_CHANNEL_URL } from '../components/SiteHeader';
import { UiverseLoader } from '../components/UiverseLoader';
import { DEFAULT_HERO_IMAGE } from '../data/defaults';
import { LANDING_COPY, type LandingCopy } from '../i18n/landingCopy';
import type { CampAnnouncement, CampSettings, HeroConfig, Language } from '../types/medicamp';

const MANORAMA_ARTICLE_URL =
  'https://www.manoramaonline.com/district-news/thrissur/2024/09/18/vadakkekad-poomukham-cultural-center-opening.html';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface LandingPageProps {
  settings: CampSettings;
  language: Language;
  onSelectLanguage: (language: Language) => void;
}

function HeroVisual({ hero }: { hero?: HeroConfig }) {
  const customUrl = hero?.useCustomImage ? hero.imageUrl?.trim() : '';
  const targetUrl = customUrl || DEFAULT_HERO_IMAGE;
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failedCustom, setFailedCustom] = useState(false);

  const activeSrc = failedCustom || !customUrl ? DEFAULT_HERO_IMAGE : targetUrl;

  useEffect(() => {
    setLoaded(false);
    setFailedCustom(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [targetUrl]);

  return (
    <div className="relative flex min-h-[200px] w-full items-center justify-center overflow-hidden bg-[#EAE3D5] sm:min-h-[300px]">
      {!loaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#FAF8F3]">
          <UiverseLoader size="sm" />
        </div>
      )}
      <img
        ref={imgRef}
        src={activeSrc}
        alt={hero?.altText?.trim() || 'Poomukham Charitable Trust, Kochannur'}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (customUrl && !failedCustom) {
            setFailedCustom(true);
          } else {
            setLoaded(true);
          }
        }}
        className={`block h-auto max-h-[560px] w-full object-cover object-center transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

function AnnouncementPoster({ src, alt }: { src: string; alt: string }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  if (!src || failed) return null;

  return (
    <div className="relative h-full min-h-[200px] overflow-hidden border-b border-[#DDD5C7] bg-[#EAE3D5] lg:border-b-0 lg:border-r">
      {!loaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#FAF8F3]">
          <UiverseLoader size="md" />
        </div>
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        className={`h-full max-h-[360px] w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.03] lg:max-h-none ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

function getDisplayAnnouncements(
  settings: CampSettings,
  language: Language,
  t: LandingCopy
): CampAnnouncement[] {
  if (settings.announcements && settings.announcements.length > 0) {
    return settings.announcements.map((item) => ({
      ...item,
      title: language === 'ml' && item.titleMl ? item.titleMl : item.title,
      description:
        language === 'ml' && item.descriptionMl ? item.descriptionMl : item.description,
      date: language === 'ml' && item.dateMl ? item.dateMl : item.date,
      hours: language === 'ml' && item.hoursMl ? item.hoursMl : item.hours,
      venue: language === 'ml' && item.venueMl ? item.venueMl : item.venue,
      additionalInfo:
        language === 'ml' && item.additionalInfoMl
          ? item.additionalInfoMl
          : item.additionalInfo,
    }));
  }

  if (settings.hasLiveBanner && settings.banner.visible && settings.banner.titleEn.trim()) {
    const b = settings.banner;
    return [
      {
        id: 'current-camp-banner',
        title: (language === 'ml' ? b.titleMl : b.titleEn)?.trim() || b.titleEn.trim(),
        description: (language === 'ml' ? b.subtitleMl : b.subtitleEn)?.trim(),
        date: (language === 'ml' ? b.dateMl : b.dateEn)?.trim(),
        venue: (language === 'ml' ? b.venueMl : b.venueEn)?.trim(),
        hours: (language === 'ml' ? b.hoursMl : b.hoursEn)?.trim(),
        imageUrl: b.imageUrl?.startsWith('/src/assets/') ? '' : b.imageUrl?.trim(),
        status: 'open',
        registrationOpen: true,
        visible: true,
      },
    ];
  }

  return [
    {
      id: 'poomukham-malankara-2027',
      title: t.camp.featured.title,
      description: t.camp.featured.description,
      date: t.camp.featured.date,
      hours: t.camp.featured.hours,
      venue: t.camp.featured.venue,
      status: 'open',
      registrationOpen: true,
      visible: true,
    },
  ];
}

function statusLabel(status: CampAnnouncement['status'], t: LandingCopy): string {
  switch (status) {
    case 'closed':
      return t.camp.statusClosed;
    case 'upcoming':
      return t.camp.statusUpcoming;
    case 'open':
    default:
      return t.camp.statusOpen;
  }
}

export function LandingPage({
  settings,
  language,
  onSelectLanguage,
}: LandingPageProps) {
  const t = LANDING_COPY[language];
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const logoParallaxY = useTransform(heroScroll, [0, 1], [0, -28]);
  const logoScale = useTransform(heroScroll, [0, 1], [1, 0.97]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, 16]);

  const announcements = getDisplayAnnouncements(settings, language, t);

  const reveal = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.5, delay, ease: EASE_OUT_EXPO },
        };

  const drawRule = (delay = 0.08) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { scaleX: 0 },
          whileInView: { scaleX: 1 },
          viewport: { once: true, amount: 0.4 },
          transition: { duration: 0.55, delay, ease: EASE_OUT_EXPO },
        };

  return (
    <div id="home" className="flex min-h-screen flex-col bg-[#FAF8F3] text-[#1A2420]">
      <SiteHeader language={language} />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          ref={heroRef}
          className="relative overflow-hidden border-b border-[#DDD5C7] bg-[radial-gradient(ellipse_at_top,_#FFFFFF_0%,_#FAF8F3_55%,_#F0E9DC_100%)]"
        >
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="flex w-full flex-col items-center text-center">
              <motion.div
                style={shouldReduceMotion ? undefined : { y: logoParallaxY, scale: logoScale }}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="mb-8 w-full overflow-hidden rounded-md border border-[#DED6C7] bg-[#EAE3D5] shadow-[0_18px_45px_-28px_rgba(18,61,43,0.45)] sm:mb-10"
              >
                <HeroVisual hero={settings.hero} />
              </motion.div>

              <motion.div
                style={shouldReduceMotion ? undefined : { y: heroTextY }}
                className="flex flex-col items-center"
              >
                <motion.div
                  aria-hidden="true"
                  initial={shouldReduceMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_EXPO }}
                  className="mb-6 h-px w-20 origin-center bg-[#A68438]"
                />

                <motion.h1
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT_EXPO }}
                  className="font-serif text-[clamp(2.6rem,6.5vw,4.75rem)] font-semibold leading-[1.08] tracking-[0.04em] text-[#123D2B]"
                >
                  {t.hero.title}
                </motion.h1>

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT_EXPO }}
                  className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-sm sm:text-base"
                >
                  <span className="font-semibold text-[#1A2420]">{t.hero.trustName}</span>
                  <span aria-hidden="true" className="text-[#A68438]">
                    ·
                  </span>
                  <span className="text-[#4A5851]">{t.hero.location}</span>
                </motion.div>

                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.31, ease: EASE_OUT_EXPO }}
                  className="mt-5 font-serif text-xl italic text-[#7A5E1E] sm:text-2xl"
                >
                  {t.hero.tagline}
                </motion.p>

                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.38, ease: EASE_OUT_EXPO }}
                  className="mt-5 max-w-2xl text-sm leading-relaxed text-[#4A5851] sm:text-base"
                >
                  {t.hero.intro}
                </motion.p>

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.45, ease: EASE_OUT_EXPO }}
                  className="mt-9 flex w-full flex-col items-stretch justify-center gap-3.5 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
                >
                  <motion.div
                    whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  >
                    <Link
                      to="/medical-camp/registration"
                      className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-md bg-[#123D2B] px-7 py-3 text-sm font-semibold text-[#FAF8F3] shadow-[0_12px_26px_-12px_rgba(18,61,43,0.75)] transition-colors duration-150 hover:bg-[#1B523B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B] sm:w-auto"
                    >
                      <span>{t.hero.registerCta}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </motion.div>

                  <a
                    href="#medical-camp"
                    className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-md border border-[#CFC5B4] bg-white px-6 py-3 text-sm font-semibold text-[#123D2B] transition-colors duration-150 hover:border-[#123D2B] hover:bg-[#F7F3EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B] sm:w-auto"
                  >
                    <span>{t.hero.exploreCta}</span>
                    <ArrowDown
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* About Poomukham */}
        <section id="about" className="scroll-mt-16 border-b border-[#DDD5C7] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
              <motion.div {...reveal(0)} className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#7A5E1E]">
                  {t.about.kicker}
                </p>
                <h2 className="mt-3 font-serif text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-tight text-[#123D2B]">
                  {t.about.heading}
                </h2>
                <motion.div
                  aria-hidden="true"
                  {...drawRule(0.1)}
                  className="mt-4 h-px w-14 origin-left bg-[#A68438]"
                />

                <div className="mt-7 max-w-2xl space-y-5 text-sm leading-[1.85] text-[#33403A] sm:text-base">
                  <p className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#123D2B]">
                    {t.about.paragraph1}
                  </p>
                  <p>{t.about.paragraph2}</p>
                </div>
              </motion.div>

              <motion.aside
                {...reveal(0.12)}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                aria-label="In the News"
                className="group relative flex flex-col justify-between overflow-hidden rounded-md border border-[#DDD5C7] bg-[#FAF8F3] p-6 shadow-[0_12px_32px_-24px_rgba(18,61,43,0.4)] transition-colors duration-200 hover:border-[#A68438] sm:p-8 lg:col-span-5"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-[#123D2B] transition-colors duration-200 group-hover:bg-[#A68438]"
                />

                <div>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#7A5E1E]">
                    <span>{t.about.newsPublisher}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{t.about.newsDate}</span>
                  </p>

                  <h3 className="mt-4 font-serif text-2xl font-semibold leading-snug text-[#1A2420] sm:text-[1.65rem]">
                    വായനയുടെ വെളിച്ചമാകാൻ കൊച്ചന്നൂരിന്റെ ‘പൂമുഖം’
                  </h3>

                  <p className="mt-3 text-xs leading-relaxed text-[#4A5851] sm:text-sm">
                    {t.about.newsCaption}
                  </p>
                </div>

                <div className="mt-7 border-t border-[#E4DDD0] pt-4">
                  <a
                    href={MANORAMA_ARTICLE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#123D2B] underline decoration-[#A68438] underline-offset-4 transition-colors hover:text-[#1B523B]"
                  >
                    <span>{t.about.readMore}</span>
                    <ExternalLink
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </motion.aside>
            </div>
          </div>
        </section>

        {/* Medical Camp Updates */}
        <section
          id="medical-camp"
          className="scroll-mt-16 border-b border-[#DDD5C7] bg-[#F2EDE3]"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <motion.div {...reveal(0)} className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#7A5E1E]">
                {t.camp.kicker}
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-tight text-[#123D2B]">
                {t.camp.heading}
              </h2>
              <motion.div
                aria-hidden="true"
                {...drawRule(0.1)}
                className="mt-4 h-px w-14 origin-left bg-[#A68438]"
              />
              <p className="mt-4 text-sm leading-relaxed text-[#4A5851] sm:text-base">
                {t.camp.subtitle}
              </p>
            </motion.div>

            {announcements.length > 0 ? (
              <div className="mt-10 space-y-6">
                {announcements.map((item, idx) => {
                  const hasImage = Boolean(item.imageUrl && item.imageUrl.trim().length > 0);
                  const isOpen = item.registrationOpen !== false && item.status !== 'closed';
                  return (
                    <motion.article
                      key={item.id}
                      {...reveal(idx * 0.08)}
                      whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                      className={`group overflow-hidden rounded-md border border-[#DDD5C7] bg-white shadow-[0_14px_34px_-26px_rgba(18,61,43,0.45)] transition-colors duration-200 hover:border-[#123D2B]/40 ${
                        hasImage ? 'grid grid-cols-1 lg:grid-cols-12' : ''
                      }`}
                    >
                      {hasImage && (
                        <div className="lg:col-span-5">
                          <AnnouncementPoster src={item.imageUrl!} alt={item.title} />
                        </div>
                      )}

                      <div
                        className={`flex flex-col justify-between p-6 sm:p-8 lg:p-10 ${
                          hasImage ? 'lg:col-span-7' : ''
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#123D2B]">
                            {statusLabel(item.status, t)}
                          </p>

                          <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#1A2420] sm:text-3xl">
                            {item.title}
                          </h3>

                          {item.description && (
                            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5851] sm:text-base">
                              {item.description}
                            </p>
                          )}

                          {(item.date || item.hours || item.venue) && (
                            <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E8E1D5] pt-5 text-sm text-[#1A2420] sm:grid-cols-2">
                              {item.date && (
                                <div className="flex items-start gap-2">
                                  <Calendar
                                    className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5E1E]"
                                    aria-hidden="true"
                                  />
                                  <div>
                                    <dt className="sr-only">Camp date</dt>
                                    <dd className="tabular-nums">{item.date}</dd>
                                  </div>
                                </div>
                              )}
                              {item.hours && (
                                <div className="flex items-start gap-2">
                                  <Clock
                                    className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5E1E]"
                                    aria-hidden="true"
                                  />
                                  <div>
                                    <dt className="sr-only">Camp hours</dt>
                                    <dd className="tabular-nums">{item.hours}</dd>
                                  </div>
                                </div>
                              )}
                              {item.venue && (
                                <div className="flex items-start gap-2 sm:col-span-2">
                                  <MapPin
                                    className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5E1E]"
                                    aria-hidden="true"
                                  />
                                  <div>
                                    <dt className="sr-only">Venue</dt>
                                    <dd>{item.venue}</dd>
                                  </div>
                                </div>
                              )}
                            </dl>
                          )}

                          {item.additionalInfo && (
                            <p className="mt-4 text-xs leading-relaxed text-[#4A5851] sm:text-sm">
                              {item.additionalInfo}
                            </p>
                          )}
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                          <Link
                            to="/medical-camp/registration"
                            className="group/btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#123D2B] px-6 py-2.5 text-sm font-semibold text-[#FAF8F3] transition-colors duration-150 hover:bg-[#1B523B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D2B]"
                          >
                            <span>{isOpen ? t.camp.registerCta : t.camp.openPortalCta}</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ) : (
              <motion.div
                {...reveal(0.1)}
                className="relative mt-10 overflow-hidden rounded-md border border-[#DDD5C7] bg-white p-8 shadow-[0_14px_34px_-28px_rgba(18,61,43,0.45)] sm:p-10"
              >
                <h3 className="font-serif text-2xl font-semibold text-[#1A2420] sm:text-3xl">
                  {t.camp.emptyTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A5851] sm:text-base">
                  {t.camp.emptyDesc}
                </p>
              </motion.div>
            )}
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="scroll-mt-16 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
              <motion.div {...reveal(0)} className="md:col-span-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#7A5E1E]">
                  {t.contact.kicker}
                </p>
                <h2 className="mt-3 font-serif text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-tight text-[#123D2B]">
                  {t.contact.heading}
                </h2>
                <motion.div
                  aria-hidden="true"
                  {...drawRule(0.1)}
                  className="mt-4 h-px w-14 origin-left bg-[#A68438]"
                />
                <p className="mt-4 text-sm leading-relaxed text-[#4A5851] sm:text-base">
                  {t.contact.subtitle}
                </p>
              </motion.div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:col-span-7">
                <motion.a
                  {...reveal(0.08)}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  href={`mailto:${TRUST_EMAIL}`}
                  className="group flex flex-col justify-between rounded-md border border-[#DDD5C7] bg-[#FAF8F3] p-6 transition-colors duration-200 hover:border-[#123D2B]"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5DEC9] bg-white text-[#123D2B]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="mt-6">
                    <p className="text-xs font-semibold text-[#7A5E1E]">{t.contact.emailLabel}</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 break-all text-base font-semibold text-[#1A2420] transition-colors group-hover:text-[#123D2B] group-hover:underline group-hover:underline-offset-4">
                      <span>{TRUST_EMAIL}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#7A5E1E] transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </p>
                  </div>
                </motion.a>

                <motion.a
                  {...reveal(0.16)}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  href={YOUTUBE_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-md border border-[#DDD5C7] bg-[#FAF8F3] p-6 transition-colors duration-200 hover:border-[#123D2B]"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5DEC9] bg-white text-[#123D2B]">
                    <Youtube className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="mt-6">
                    <p className="text-xs font-semibold text-[#7A5E1E]">{t.contact.youtubeLabel}</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-base font-semibold text-[#1A2420] transition-colors group-hover:text-[#123D2B] group-hover:underline group-hover:underline-offset-4">
                      <span>@poomukhams</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 text-[#7A5E1E] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </p>
                  </div>
                </motion.a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter language={language} onSelectLanguage={onSelectLanguage} />
    </div>
  );
}
