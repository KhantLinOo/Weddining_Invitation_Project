export const DEFAULT_WEDDING_SLUG = 'htinlin-hnin';
const IMAGE_BASE_URL = `${import.meta.env.BASE_URL}src/assets/images/`;

export const WEDDING = {
  slug: DEFAULT_WEDDING_SLUG,
  couple: 'Htin Lin & Hnin',
  partnerOne: 'Htin Lin',
  partnerTwo: 'Hnin',
  dateDisplay: 'Saturday, April 17, 2027',
  shortDate: 'April 17, 2027',
  year: '2027',
  isoDateTime: '2027-04-17T15:30:00',
  rsvpDeadline: 'March 15, 2027',
  venueName: 'The Botanical Conservatory Pavilion',
  venueAddress: '142 Garden Terrace Avenue, Blossom Hill Gardens',
  venueCity: 'Yangon Botanical District',
  mapsUrl: 'https://maps.google.com/?q=Botanical+Conservatory+Pavilion+Garden+Terrace',
  dressCode: 'Garden Formal in ivory, sage, warm champagne, or muted earth tones',
  quote:
    'Two lives gathered quietly in spring light, surrounded by the people who shaped our story.',
  hostEmail: 'khantlynn2012@gmail.com',
  heroImage: {
    src: `${IMAGE_BASE_URL}hero_garden_arch_1797613733987.jpg`,
    alt: 'Sunlit glass conservatory wedding arch draped with ivory garden roses, olive branches, and sage eucalyptus',
    caption: 'Fig. 00 — The Glass Conservatory Arch',
  },
  schedule: [
    {
      index: '01',
      title: 'The Ceremony',
      time: '3:30 PM – 4:30 PM',
      location: 'South Glasshouse Lawn',
      description:
        'Please arrive twenty minutes early to take your seat beneath the botanical arch before the processional begins.',
    },
    {
      index: '02',
      title: 'Garden Cocktail Hour',
      time: '4:45 PM – 6:00 PM',
      location: 'The Hydrangea Courtyard',
      description:
        'Light botanical refreshments, seasonal canapés, and portraits along the stone garden walkway as afternoon light softens.',
    },
    {
      index: '03',
      title: 'The Reception Dinner',
      time: '6:15 PM – 10:00 PM',
      location: 'The Conservatory Pavilion',
      description:
        'An intimate candlelit dinner beneath blooming trees with toasts, acoustic strings, and late-evening cake cutting.',
    },
  ],
  gallery: [
    {
      id: 'bouquet',
      figure: 'Fig. 01',
      title: 'Heirloom Bridal Bouquet',
      detail: 'White ranunculus, garden roses & champagne silk',
      src: `${IMAGE_BASE_URL}gallery_floral_bouquet_1797613732357.jpg`,
      alt: 'Loose bridal bouquet of white ranunculus, ivory garden roses, chamomile blossoms, and sage eucalyptus tied with champagne silk ribbon',
      layout: 'wide',
      aspect: 'aspect-[4/3]',
    },
    {
      id: 'path',
      figure: 'Fig. 02',
      title: 'The Hydrangea Walkway',
      detail: 'Morning light leading to the glass pavilion',
      src: `${IMAGE_BASE_URL}gallery_botanical_path_1797613733455.jpg`,
      alt: 'Stone garden pathway lined with blooming ivory hydrangeas and olive greenery leading toward a sunlit glass pavilion',
      layout: 'tall',
      aspect: 'aspect-[3/4]',
    },
    {
      id: 'chairs',
      figure: 'Fig. 03',
      title: 'The Ceremony Lawn',
      detail: 'Wooden seating framed by ivory meadow florals',
      src: `${IMAGE_BASE_URL}gallery_ceremony_chairs_1797613735506.jpg`,
      alt: 'Outdoor garden wedding ceremony seating facing an ivory rose floral arch across a sunlit lawn',
      layout: 'standard',
      aspect: 'aspect-[4/3]',
    },
    {
      id: 'table',
      figure: 'Fig. 04',
      title: 'Candlelit Reception Table',
      detail: 'Sage linen napkins & antique brass tapers',
      src: `${IMAGE_BASE_URL}gallery_conservatory_table_1797613734224.jpg`,
      alt: 'Long outdoor garden wedding reception table set with ivory linen, sage green napkins, white roses, and taper candles in brass holders',
      layout: 'full',
      aspect: 'aspect-[16/9]',
    },
  ],
} as const;

/**
 * Verbatim validation constraints mirrored from firebase-blueprint.json
 * and enforced identically in firestore.rules.
 */
export const RSVP_CONSTRAINTS = {
  fullNameMin: 1,
  fullNameMax: 100,
  emailMin: 5,
  emailMax: 120,
  emailPattern: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
  guestCountMin: 1,
  guestCountMax: 6,
  notesMax: 300,
  slugPattern: /^[a-z0-9\-]{2,64}$/,
  uidPattern: /^[a-zA-Z0-9_\-]{6,128}$/,
} as const;

export function getActiveWeddingSlug(): string {
  if (typeof window === 'undefined') {
    return DEFAULT_WEDDING_SLUG;
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const candidate = (params.get('wedding') || '').trim().toLowerCase();
    if (RSVP_CONSTRAINTS.slugPattern.test(candidate)) {
      return candidate;
    }
  } catch {
    // Ignore malformed query string
  }
  return DEFAULT_WEDDING_SLUG;
}

export function buildWeddingShareUrl(slug: string): string {
  if (typeof window === 'undefined') {
    return `?wedding=${encodeURIComponent(slug)}`;
  }
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  if (slug !== DEFAULT_WEDDING_SLUG) {
    url.searchParams.set('wedding', slug);
  }
  return url.toString();
}

export function buildGoogleCalendarUrl(coupleTitle: string = WEDDING.couple): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${coupleTitle} Wedding Celebration`,
    dates: '20270417T153000/20270417T220000',
    details: `Join us for the wedding ceremony and reception of ${coupleTitle}. ${WEDDING.dressCode}.`,
    location: `${WEDDING.venueName}, ${WEDDING.venueAddress}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
