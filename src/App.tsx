import { useState } from 'react';
import { CalendarPlus, ExternalLink, MapPin } from 'lucide-react';
import { BotanicalDivider, BotanicalSprig } from './components/BotanicalLineArt';
import { CountdownTimer } from './components/CountdownTimer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloralGallery, ResilientImageFrame } from './components/FloralGallery';
import { HostDashboardModal } from './components/HostDashboardModal';
import { RsvpSection } from './components/RsvpSection';
import { buildGoogleCalendarUrl, WEDDING } from './lib/weddingConfig';

export default function App() {
  const [hostModalOpen, setHostModalOpen] = useState(false);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAF8F3] text-[#222622]">
        {/* Top Bar Contract: 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-40 border-b border-[#DDD7C9]/80 bg-[#FAF8F3]/95 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 md:px-10">
            <a
              href="#top"
              className="font-display text-xl font-medium tracking-tight text-[#222622] whitespace-nowrap shrink-0 sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
            >
              {WEDDING.couple}
            </a>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-7 text-sm font-medium text-[#5A625A] md:flex"
            >
              <a
                href="#schedule"
                className="transition-colors hover:text-[#222622] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
              >
                Schedule
              </a>
              <a
                href="#gallery"
                className="transition-colors hover:text-[#222622] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
              >
                Gallery
              </a>
              <a
                href="#rsvp"
                className="transition-colors hover:text-[#222622] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
              >
                RSVP
              </a>
            </nav>

            <a
              href="#rsvp"
              className="inline-flex min-h-[40px] items-center justify-center bg-[#4F6352] px-5 py-2 text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
            >
              RSVP Now
            </a>
          </div>
        </header>

        <main id="top">
          {/* Editorial Hero Split */}
          <section className="mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20 lg:py-24">
            <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left typography column */}
              <div className="flex flex-col justify-center lg:col-span-6">
                <div className="hero-fade-in">
                  <BotanicalSprig className="mb-6" />
                  <p className="text-xs font-medium tracking-[0.2em] text-[#5A625A] uppercase">
                    Together with their families
                  </p>
                </div>

                <h1 className="hero-fade-in-delay mt-5 font-display text-[clamp(3rem,6vw,5rem)] leading-[1.03] font-medium tracking-tight text-[#222622] text-balance">
                  {WEDDING.partnerOne}
                  <span className="mx-3 font-normal italic text-[#B59352]">&amp;</span>
                  <span className="block sm:inline">{WEDDING.partnerTwo}</span>
                </h1>

                <div className="hero-fade-in-slow mt-7 space-y-5">
                  <p className="max-w-md text-base leading-relaxed text-[#5A625A]">
                    Request the honor of your presence as we celebrate our marriage amidst the
                    spring gardens and sunlit glass pavilion.
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-y border-[#DDD7C9] py-4 text-sm text-[#222622]">
                    <span className="font-medium">{WEDDING.dateDisplay}</span>
                    <span className="text-[#B59352]" aria-hidden="true">
                      ·
                    </span>
                    <span>3:30 PM</span>
                    <span className="text-[#B59352]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#5A625A]">{WEDDING.venueName}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href="#rsvp"
                      className="inline-flex min-h-[46px] items-center justify-center bg-[#4F6352] px-7 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
                    >
                      Confirm Attendance
                    </a>
                    <a
                      href="#schedule"
                      className="inline-flex min-h-[46px] items-center justify-center border-b border-[#B59352] px-1 py-2 text-sm font-medium text-[#222622] transition-colors hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
                    >
                      View Event Details
                    </a>
                  </div>
                </div>
              </div>

              {/* Right visual anchor */}
              <div className="hero-fade-in-delay lg:col-span-6">
                <figure className="h-full flex flex-col">
                  <div className="group relative aspect-[3/4] w-full overflow-hidden border border-[#DDD7C9] bg-[#EBE6DA] lg:h-full lg:aspect-auto lg:min-h-[540px]">
                    <ResilientImageFrame
                      src={WEDDING.heroImage.src}
                      alt={WEDDING.heroImage.alt}
                      title={WEDDING.couple}
                    />
                  </div>
                  <figcaption className="mt-3 text-right font-display text-xs italic text-[#5A625A]">
                    {WEDDING.heroImage.caption}
                  </figcaption>
                </figure>
              </div>
            </div>
          </section>

          {/* Full-width Live Countdown Ribbon */}
          <CountdownTimer />

          {/* Quiet Editorial Quote */}
          <section className="py-16 md:py-22">
            <div className="mx-auto max-w-3xl px-6 text-center md:px-10">
              <BotanicalDivider className="mb-8" />
              <blockquote className="font-display text-2xl leading-snug font-normal italic text-[#222622] text-balance sm:text-3xl md:text-4xl">
                &ldquo;{WEDDING.quote}&rdquo;
              </blockquote>
              <p className="mt-5 text-xs tracking-[0.18em] text-[#5A625A] uppercase">
                {WEDDING.shortDate} · {WEDDING.venueCity}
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
                {/* Left: Venue & Directions */}
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium tracking-[0.18em] text-[#5A625A] uppercase">
                    Event Details
                  </p>
                  <h2 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#222622] text-balance sm:text-5xl">
                    Celebration Schedule &amp; Venue
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#5A625A]">
                    Both the ceremony and reception will take place within the gardens and glass
                    pavilion, allowing guests to enjoy the entire evening in one serene setting.
                  </p>

                  <dl className="mt-8 space-y-5 border-t border-[#DDD7C9] pt-8 text-sm">
                    <div>
                      <dt className="text-xs font-medium tracking-[0.14em] text-[#5A625A] uppercase">
                        Venue Address
                      </dt>
                      <dd className="mt-1.5 font-medium text-[#222622]">{WEDDING.venueName}</dd>
                      <dd className="text-[#5A625A]">{WEDDING.venueAddress}</dd>
                      <dd className="text-[#5A625A]">{WEDDING.venueCity}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium tracking-[0.14em] text-[#5A625A] uppercase">
                        Attire
                      </dt>
                      <dd className="mt-1.5 text-[#5A625A]">{WEDDING.dressCode}</dd>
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
                      <span>Open in Google Maps</span>
                      <ExternalLink className="h-3.5 w-3.5 stroke-[1.6]" />
                    </a>
                    <a
                      href={buildGoogleCalendarUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#DDD7C9] px-5 py-2.5 text-sm font-medium text-[#222622] transition-colors hover:border-[#B59352] hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
                    >
                      <CalendarPlus className="h-4 w-4 stroke-[1.6]" />
                      <span>Save to Google Calendar</span>
                    </a>
                  </div>
                </div>

                {/* Right: Timeline */}
                <div className="lg:col-span-7">
                  <div className="divide-y divide-[#DDD7C9] border-y border-[#DDD7C9]">
                    {WEDDING.schedule.map((item) => (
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
          <FloralGallery />

          {/* RSVP Section backed by Google Firebase Firestore */}
          <RsvpSection />
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-[#DDD7C9] bg-[#FAF8F3] py-12">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 text-center md:flex-row md:px-10 md:text-left">
            <div>
              <p className="font-display text-2xl font-medium text-[#222622]">{WEDDING.couple}</p>
              <p className="mt-1 text-xs text-[#5A625A]">
                {WEDDING.shortDate} · {WEDDING.venueName}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#5A625A]">
              <a href="#schedule" className="hover:text-[#222622] transition-colors">
                Schedule
              </a>
              <a href="#gallery" className="hover:text-[#222622] transition-colors">
                Gallery
              </a>
              <a href="#rsvp" className="hover:text-[#222622] transition-colors">
                RSVP
              </a>
              <button
                type="button"
                onClick={() => setHostModalOpen(true)}
                className="border-b border-[#DDD7C9] pb-0.5 text-[#5A625A] transition-colors hover:border-[#4F6352] hover:text-[#222622] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
              >
                Host Access
              </button>
            </div>
          </div>
        </footer>

        <HostDashboardModal isOpen={hostModalOpen} onClose={() => setHostModalOpen(false)} />
      </div>
    </ErrorBoundary>
  );
}
