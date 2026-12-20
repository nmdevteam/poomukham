import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Stethoscope } from 'lucide-react';
import { DEFAULT_BANNER_IMAGE } from '../data/defaults';
import { TRANSLATIONS } from '../i18n/translations';
import { UiverseLoader } from './UiverseLoader';
import type { BannerConfig, Language } from '../types/medicamp';

interface CampHeroBannerProps {
  banner: BannerConfig;
  language: Language;
}

export function CampHeroBanner({ banner, language }: CampHeroBannerProps) {
  const copy = TRANSLATIONS[language];
  const shouldReduceMotion = useReducedMotion();
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgSrc, setImgSrc] = useState(banner.imageUrl || DEFAULT_BANNER_IMAGE);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgSrc(banner.imageUrl || DEFAULT_BANNER_IMAGE);
    setImgLoaded(false);
    setImgFailed(false);
  }, [banner.imageUrl]);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [imgSrc]);

  const title = language === 'ml' ? banner.titleMl : banner.titleEn;
  const subtitle = language === 'ml' ? banner.subtitleMl : banner.subtitleEn;
  const dateText = (language === 'ml' ? banner.dateMl : banner.dateEn)?.trim();
  const venueText = (language === 'ml' ? banner.venueMl : banner.venueEn)?.trim();

  const metaItems = [dateText, venueText].filter(Boolean);

  return (
    <section
      aria-label="Camp Registration Header"
      className="mx-auto max-w-4xl px-4 pt-5 sm:px-6 sm:pt-7"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        {/* Clean banner image above text (no overlay inside the image) */}
        {banner.visible && (
          <div className="relative min-h-[180px] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
            {!imgLoaded && !imgFailed && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50">
                <UiverseLoader size="md" />
              </div>
            )}

            {!imgFailed ? (
              <img
                ref={imgRef}
                src={imgSrc}
                alt={title}
                referrerPolicy="no-referrer"
                onLoad={() => setImgLoaded(true)}
                onError={() => {
                  if (imgSrc !== DEFAULT_BANNER_IMAGE) {
                    setImgSrc(DEFAULT_BANNER_IMAGE);
                    setImgLoaded(false);
                  } else {
                    setImgFailed(true);
                    setImgLoaded(true);
                  }
                }}
                className={`block max-h-[420px] w-full object-cover object-center transition-opacity duration-300 ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-[#123D2B] via-[#1B523B] to-[#123D2B]"
              >
                <Stethoscope className="h-16 w-16 text-white/30" />
              </div>
            )}
          </div>
        )}

        {/* Text content directly below the image inside the same card */}
        <div className="p-5 sm:p-7">
          <p className="text-xs font-semibold text-teal-800">{copy.hero.kicker}</p>
          <h1 className="mt-1.5 text-[clamp(1.4rem,2.8vw,2.15rem)] font-bold leading-tight tracking-tight text-slate-900">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              {subtitle}
            </p>
          )}
          {metaItems.length > 0 && (
            <p className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-700 sm:text-sm">
              {metaItems.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </p>
          )}
        </div>
      </motion.div>
    </section>
  );
}
