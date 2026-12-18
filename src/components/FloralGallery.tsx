import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Flower2, Maximize2, X } from 'lucide-react';
import type { TranslationDict } from '../lib/i18n';
import { WEDDING } from '../lib/weddingConfig';

interface FloralGalleryProps {
  t: TranslationDict;
}

interface GalleryImageFrameProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function ResilientImageFrame({ src, alt, title, className = '' }: GalleryImageFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBE6DA] text-[#4F6352] px-6 text-center ${className}`}
      >
        <Flower2 className="h-7 w-7 stroke-[1.25] text-[#B59352]" aria-hidden="true" />
        <span className="mt-3 font-display text-xl font-medium text-[#222622]">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${className}`}
    />
  );
}

export function FloralGallery({ t }: FloralGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const items = WEDDING.gallery.map((item) => ({
    ...item,
    localized: t.gallerySection.items[item.id],
  }));
  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % items.length));
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + items.length) % items.length));
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, items.length]);

  const showPrev = () => {
    setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + items.length) % items.length));
  };

  const showNext = () => {
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % items.length));
  };

  return (
    <section id="gallery" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DDD7C9] pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#5A625A] uppercase">
              {t.gallerySection.kicker}
            </p>
            <h2 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#222622] text-balance sm:text-5xl">
              {t.gallerySection.heading}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#5A625A]">
            {t.gallerySection.intro}
          </p>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-8">
          <figure className="group md:col-span-7">
            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              className="relative block w-full overflow-hidden bg-[#EBE6DA] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
              aria-label={`${items[0].localized.title} — ${t.gallerySection.viewFullscreen}`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <ResilientImageFrame
                  src={items[0].src}
                  alt={items[0].alt}
                  title={items[0].localized.title}
                />
              </div>
              <span
                className="absolute right-4 bottom-4 flex h-9 w-9 items-center justify-center bg-[#FAF8F3]/90 text-[#222622] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden="true"
              >
                <Maximize2 className="h-4 w-4 stroke-[1.5]" />
              </span>
            </button>
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-lg font-medium text-[#222622]">
                {items[0].localized.figure} — {items[0].localized.title}
              </span>
              <span className="text-xs text-[#5A625A]">{items[0].localized.detail}</span>
            </figcaption>
          </figure>

          <figure className="group md:col-span-5">
            <button
              type="button"
              onClick={() => setActiveIndex(1)}
              className="relative block w-full overflow-hidden bg-[#EBE6DA] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
              aria-label={`${items[1].localized.title} — ${t.gallerySection.viewFullscreen}`}
            >
              <div className="aspect-[3/4] w-full overflow-hidden md:aspect-[4/5]">
                <ResilientImageFrame
                  src={items[1].src}
                  alt={items[1].alt}
                  title={items[1].localized.title}
                />
              </div>
              <span
                className="absolute right-4 bottom-4 flex h-9 w-9 items-center justify-center bg-[#FAF8F3]/90 text-[#222622] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden="true"
              >
                <Maximize2 className="h-4 w-4 stroke-[1.5]" />
              </span>
            </button>
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-lg font-medium text-[#222622]">
                {items[1].localized.figure} — {items[1].localized.title}
              </span>
              <span className="text-xs text-[#5A625A]">{items[1].localized.detail}</span>
            </figcaption>
          </figure>

          <figure className="group md:col-span-5">
            <button
              type="button"
              onClick={() => setActiveIndex(2)}
              className="relative block w-full overflow-hidden bg-[#EBE6DA] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
              aria-label={`${items[2].localized.title} — ${t.gallerySection.viewFullscreen}`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden md:h-full md:aspect-[4/3]">
                <ResilientImageFrame
                  src={items[2].src}
                  alt={items[2].alt}
                  title={items[2].localized.title}
                />
              </div>
              <span
                className="absolute right-4 bottom-4 flex h-9 w-9 items-center justify-center bg-[#FAF8F3]/90 text-[#222622] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden="true"
              >
                <Maximize2 className="h-4 w-4 stroke-[1.5]" />
              </span>
            </button>
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-lg font-medium text-[#222622]">
                {items[2].localized.figure} — {items[2].localized.title}
              </span>
              <span className="text-xs text-[#5A625A]">{items[2].localized.detail}</span>
            </figcaption>
          </figure>

          <figure className="group md:col-span-7">
            <button
              type="button"
              onClick={() => setActiveIndex(3)}
              className="relative block w-full overflow-hidden bg-[#EBE6DA] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6352]"
              aria-label={`${items[3].localized.title} — ${t.gallerySection.viewFullscreen}`}
            >
              <div className="aspect-[16/9] w-full overflow-hidden">
                <ResilientImageFrame
                  src={items[3].src}
                  alt={items[3].alt}
                  title={items[3].localized.title}
                />
              </div>
              <span
                className="absolute right-4 bottom-4 flex h-9 w-9 items-center justify-center bg-[#FAF8F3]/90 text-[#222622] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden="true"
              >
                <Maximize2 className="h-4 w-4 stroke-[1.5]" />
              </span>
            </button>
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-lg font-medium text-[#222622]">
                {items[3].localized.figure} — {items[3].localized.title}
              </span>
              <span className="text-xs text-[#5A625A]">{items[3].localized.detail}</span>
            </figcaption>
          </figure>
        </div>
      </div>

      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.localized.title}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#181B18]/92 px-4 py-6 backdrop-blur-sm sm:px-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between text-[#FAF8F3]">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-xl font-medium sm:text-2xl">
                  {activeItem.localized.figure} — {activeItem.localized.title}
                </span>
                <span className="hidden text-xs text-[#DDD7C9] sm:inline">
                  {activeIndex + 1} / {items.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="flex h-10 w-10 items-center justify-center text-[#FAF8F3] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#D5C197]"
                aria-label={t.gallerySection.closeAria}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex max-h-[75vh] items-center justify-center overflow-hidden bg-[#121412]">
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 text-[#DDD7C9]">
              <p className="text-sm italic font-display sm:text-base">
                {activeItem.localized.detail}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={showPrev}
                  className="inline-flex h-10 items-center gap-1.5 border border-[#DDD7C9]/30 px-3.5 text-xs font-medium text-[#FAF8F3] transition-colors hover:border-[#D5C197] hover:bg-white/10 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#D5C197]"
                  aria-label={t.gallerySection.previous}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">{t.gallerySection.previous}</span>
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="inline-flex h-10 items-center gap-1.5 border border-[#DDD7C9]/30 px-3.5 text-xs font-medium text-[#FAF8F3] transition-colors hover:border-[#D5C197] hover:bg-white/10 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#D5C197]"
                  aria-label={t.gallerySection.next}
                >
                  <span className="hidden sm:inline">{t.gallerySection.next}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
