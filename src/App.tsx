import { useEffect, useState } from 'react';
import { CalendarPlus, ExternalLink, MapPin } from 'lucide-react';
import { BotanicalDivider, BotanicalSprig } from './components/BotanicalLineArt';
import { CountdownTimer } from './components/CountdownTimer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloralGallery, ResilientImageFrame } from './components/FloralGallery';
import { HostDashboardModal } from './components/HostDashboardModal';
import { RsvpSection } from './components/RsvpSection';
import { fetchWeddingBySlug, type WeddingEvent } from './lib/firebase';
import { TRANSLATIONS, type Language } from './lib/i18n';
import {
  buildGoogleCalendarUrl,
  getActiveWeddingSlug,
  WEDDING,
} from './lib/weddingConfig';

const LANG_STORAGE_KEY = 'wedding_lang';

function readInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'my') {
      return saved;
    }
  } catch {
    // Ignore storage access issues
  }
  return 'my';
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => readInitialLanguage());
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [activeSlug] = useState<string>(() => getActiveWeddingSlug());
  const [remoteWedding, setRemoteWedding] = useState<WeddingEvent | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    let mounted = true;
    void fetchWeddingBySlug(activeSlug).then((event) => {
      if (mounted && event) {
        setRemoteWedding(event);
      }
    });
    return () => {
      mounted = false;
    };
  }, [activeSlug]);

  const coupleTitle =
    remoteWedding && (lang === 'my' ? remoteWedding.coupleNameMy : remoteWedding.coupleNameEn)
      ? lang === 'my'
        ? remoteWedding.coupleNameMy
        : remoteWedding.coupleNameEn
      : t.couple;

  const dateDisplay =
    remoteWedding && (lang === 'my' ? remoteWedding.dateDisplayMy : remoteWedding.dateDisplayEn)
      ? lang === 'my'
        ? remoteWedding.dateDisplayMy
        : remoteWedding.dateDisplayEn
      : t.hero.dateDisplay;

  const isCustomCouple =
    remoteWedding !== null &&
    coupleTitle !== t.couple &&
    coupleTitle.trim().length > 0;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = isCustomCouple ? `${coupleTitle} — Wedding Invitation` : t.metaTitle;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write issues
    }
  }, [lang, t.metaTitle, coupleTitle, isCustomCouple]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAF8F3] text-[#222622]">
        {/* Top Bar Contract: 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-40 border-b border-[#DDD7C9]/80 bg-[#FAF8F3]/95 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 md:px-10">
            <a
              href="#top"
              className="font-display text-lg font-medium tracking-tight text-[#222622] whitespace-nowrap shrink-0 sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
            >
              {coupleTitle}
            </a>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-7 text-sm font-medium text-[#5A625A] md:flex"
            >
              <a
                href="#schedule"
                className="transition-colors hover:text-[#222622] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
              >
                {t.nav.schedule}
              </a>
              <a
                href="#gallery"
                className="transition-colors hover:text-[#222622] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
              >
                {t.nav.gallery}
              </a>
              <a
                href="#rsvp"
                className="transition-colors hover:text-[#222622] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
              >
                {t.nav.rsvp}
              </a>
            </nav>

            <div className="flex items-center gap-2 shrink-0 sm:gap-3">
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex border border-[#DDD7C9] bg-white p-0.5 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setLang('my')}
                  aria-pressed={lang === 'my'}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'my'
                      ? 'bg-[#4F6352] text-white'
                      : 'text-[#5A625A] hover:text-[#222622]'
                  }`}
                >
                  မြန်မာ
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'en'
                      ? 'bg-[#4F6352] text-white'
                      : 'text-[#5A625A] hover:text-[#222622]'
                  }`}
                >
                  EN
                </button>
              </div>

              <a
                href="#rsvp"
                className="hidden min-h-[38px] items-center justify-center bg-[#4F6352] px-4 py-1.5 text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap shrink-0 sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
              >
                {t.nav.rsvpCta}
              </a>
            </div>
          </div>
        </header>

        <main id="top">
          {/* Editorial Hero Split */}
          <section className="mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20 lg:py-24">
            <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="flex flex-col justify-center lg:col-span-6">
                <div className="hero-fade-in">
                  <BotanicalSprig className="mb-6" />
                  <p className="text-xs font-medium tracking-[0.18em] text-[#5A625A] uppercase">
                    {t.hero.kicker}
                  </p>
                </div>

                <h1 className="hero-fade-in-delay mt-5 font-display text-[clamp(2.6rem,5.5vw,4.75rem)] leading-[1.12] font-medium tracking-tight text-[#222622] text-balance">
                  {isCustomCouple ? (
                    coupleTitle
                  ) : (
                    <>
                      {t.partnerOne}
                      <span className="mx-3 font-normal italic text-[#B59352]">&amp;</span>
                      <span className="block sm:inline">{t.partnerTwo}</span>
                    </>
                  )}
                </h1>

                <div className="hero-fade-in-slow mt-7 space-y-5">
                  <p className="max-w-md text-base leading-relaxed text-[#5A625A]">{t.hero.lead}</p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-y border-[#DDD7C9] py-4 text-sm text-[#222622]">
                    <span className="font-medium">{dateDisplay}</span>
                    <span className="text-[#B59352]" aria-hidden="true">
                      ·
                    </span>
                    <span>{t.hero.time}</span>
                    <span className="text-[#B59352]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#5A625A]">{t.hero.venueName}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href="#rsvp"
                      className="inline-flex min-h-[46px] items-center justify-center bg-[#4F6352] px-7 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
                    >
                      {t.hero.primaryCta}
                    </a>
                    <a
                      href="#schedule"
                      className="inline-flex min-h-[46px] items-center justify-center border-b border-[#B59352] px-1 py-2 text-sm font-medium text-[#222622] transition-colors hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
                    >
                      {t.hero.secondaryCta}
                    </a>
                  </div>
                </div>
              </div>

              <div className="hero-fade-in-delay lg:col-span-6">
                <figure className="h-full flex flex-col">
                  <div className="group relative aspect-[3/4] w-full overflow-hidden border border-[#DDD7C9] bg-[#EBE6DA] lg:h-full lg:aspect-auto lg:min-h-[540px]">
                    <ResilientImageFrame
                      src={WEDDING.heroImage.src}
                      alt={WEDDING.heroImage.alt}
                      title={coupleTitle}
                    />
                  </div>
                  <figcaption className="mt-3 text-right font-display text-xs italic text-[#5A625A]">
                    {t.hero.imageCaption}
                  </figcaption>
                </figure>
              </div>
            </div>
          </section>

          {/* Full-width Live Countdown Ribbon */}
          <CountdownTimer t={t} />

          {/* Quiet Editorial Quote */}
          <section className="py-16 md:py-22">
            <div className="mx-auto max-w-3xl px-6 text-center md:px-10">
              <BotanicalDivider className="mb-8" />
              <blockquote className="font-display text-2xl leading-relaxed font-normal italic text-[#222622] text-balance sm:text-3xl md:text-4xl">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <p className="mt-5 text-xs tracking-[0.16em] text-[#5A625A] uppercase">
                {dateDisplay} · {t.hero.venueCity}
              </p>
            </div>
          </section>

          {/* Event Details & Venue Section */}
          <section
            id="schedule"
            className="scroll-mt-20 border-t border-[#DDD7C9] bg-white py-20 md:py-28"
          >
            <div className="mx-auto max-w-6xl px-6 md:px-10">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium tracking-[0.16em] text-[#5A625A] uppercase">
                    {t.scheduleSection.kicker}
                  </p>
                  <h2 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#222622] text-balance sm:text-5xl">
                    {t.scheduleSection.heading}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#5A625A]">
                    {t.scheduleSection.intro}
                  </p>

                  <dl className="mt-8 space-y-5 border-t border-[#DDD7C9] pt-8 text-sm">
                    <div>
                      <dt className="text-xs font-medium tracking-[0.12em] text-[#5A625A] uppercase">
                        {t.scheduleSection.venueLabel}
                      </dt>
                      <dd className="mt-1.5 font-medium text-[#222622]">{t.hero.venueName}</dd>
                      <dd className="text-[#5A625A]">{t.scheduleSection.venueAddress}</dd>
                      <dd className="text-[#5A625A]">{t.hero.venueCity}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium tracking-[0.12em] text-[#5A625A] uppercase">
                        {t.scheduleSection.attireLabel}
                      </dt>
                      <dd className="mt-1.5 text-[#5A625A]">{t.scheduleSection.dressCode}</dd>
                    </div>
                  </dl>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <a
                      href={WEDDING.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#4F6352] px-5 py-2.5 text-sm font-medium text-[#4F6352] transition-colors hover:bg-[#4F6352] hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
                    >
                      <MapPin className="h-4 w-4 stroke-[1.6]" />
                      <span>{t.scheduleSection.mapsButton}</span>
                      <ExternalLink className="h-3.5 w-3.5 stroke-[1.6]" />
                    </a>
                    <a
                      href={buildGoogleCalendarUrl(coupleTitle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#DDD7C9] px-5 py-2.5 text-sm font-medium text-[#222622] transition-colors hover:border-[#B59352] hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
                    >
                      <CalendarPlus className="h-4 w-4 stroke-[1.6]" />
                      <span>{t.scheduleSection.calendarButton}</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="divide-y divide-[#DDD7C9] border-y border-[#DDD7C9]">
                    {t.scheduleSection.items.map((item) => (
                      <div
                        key={item.index}
                        className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12 sm:gap-6"
                      >
                        <div className="sm:col-span-4">
                          <span className="font-display text-sm italic text-[#B59352]">
                            {item.index}.
                          </span>
                          <p className="mt-1 text-sm font-medium text-[#222622] tabular-nums">
                            {item.time}
                          </p>
                          <p className="mt-1 text-xs text-[#5A625A]">{item.location}</p>
                        </div>
                        <div className="sm:col-span-8">
                          <h3 className="font-display text-2xl font-medium text-[#222622] sm:text-3xl">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#5A625A]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Floral Photo Gallery & Lightbox */}
          <FloralGallery t={t} />

          {/* RSVP Section scoped strictly to active wedding slug */}
          <RsvpSection t={t} weddingId={activeSlug} />
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-[#DDD7C9] bg-[#FAF8F3] py-12">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 text-center md:flex-row md:px-10 md:text-left">
            <div>
              <p className="font-display text-2xl font-medium text-[#222622]">{coupleTitle}</p>
              <p className="mt-1 text-xs text-[#5A625A]">
                {dateDisplay} · {t.hero.venueName}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#5A625A]">
              <a href="#schedule" className="hover:text-[#222622] transition-colors">
                {t.nav.schedule}
              </a>
              <a href="#gallery" className="hover:text-[#222622] transition-colors">
                {t.nav.gallery}
              </a>
              <a href="#rsvp" className="hover:text-[#222622] transition-colors">
                {t.nav.rsvp}
              </a>
              <button
                type="button"
                onClick={() => setHostModalOpen(true)}
                className="border-b border-[#DDD7C9] pb-0.5 text-[#5A625A] transition-colors hover:border-[#4F6352] hover:text-[#222622] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
              >
                {t.footer.hostAccess}
              </button>
            </div>
          </div>
        </footer>

        <HostDashboardModal
          isOpen={hostModalOpen}
          onClose={() => setHostModalOpen(false)}
          t={t}
          activeWeddingSlug={activeSlug}
        />
      </div>
    </ErrorBoundary>
  );
}
