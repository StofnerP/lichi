/**
 * Single source of truth for everything the business says about itself.
 *
 * The footer, the contact page, all four legal pages and the JSON-LD structured
 * data read from this file — nothing below is duplicated anywhere else in the
 * codebase. Filling in the real company details is one edit here.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * BEFORE THIS SITE GOES LIVE
 *
 * Italian law (art. 2250 c.c.) requires a business website to publish its real
 * partita IVA, REA number, codice fiscale and registered office. Publishing
 * invented ones is a fabricated legal record, so none were written here.
 *
 * Every value still wrapped in `pending()` renders on the page as a visible
 * amber marker. Replace them all with real data — when `pending()` no longer
 * appears in this file, the site is ready to publish.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** A value that must be supplied by the farm before launch. */
export interface Pending {
  readonly __pending: true;
  /** Rendered on the page, e.g. "add partita IVA". */
  readonly label: string;
}

/** Marks a value as not-yet-supplied. Renders as a visible placeholder. */
export const pending = (label: string): Pending => ({ __pending: true, label });

export const isPending = (value: unknown): value is Pending =>
  typeof value === 'object' && value !== null && '__pending' in value;

/** Text of a field, for use in `title`/`content` attributes and plain strings. */
export const plain = (value: string | Pending): string =>
  isPending(value) ? `[${value.label}]` : value;

export type Field = string | Pending;

export const SITE = {
  /**
   * Production domain. Used for canonical URLs, the sitemap and Open Graph
   * tags. Change this to the real domain before launch — everything that
   * references an absolute URL derives from it.
   */
  url: 'https://lichi.patrickstofner.com',

  name: 'OW Elements',
  /** Used where the brand needs the article, e.g. mid-sentence prose. */
  tagline: "Italy's only lychee farm",
  shortDescription:
    'Lychee grown under glass in Lombardy — the only commercial lychee orchard in Italy.',
  longDescription:
    'OW Elements grows lychee under glass outside Milan. Twenty thousand trees on an ' +
    'eighty-hectare estate produce around 600 tonnes in a six-week harvest — fruit picked ' +
    'ripe and sold within days, not shipped green from twelve thousand kilometres away.',

  /** Year the farm was taken over. Shown on the story page and in the footer. */
  founded: 2016,
  /** First commercial crop. */
  firstHarvest: 2021,

  address: {
    /*
     * PLACEHOLDER — invented on request, not the farm's real address. The CAP is
     * a genuine Milan-province code; the street is not. Everything else in this
     * block is real. Replace both before anyone is asked to find the place.
     */
    street: 'Via delle Serre 12',
    postalCode: '20080',
    locality: 'Ambrosio',
    province: 'MI',
    region: 'Lombardy',
    country: 'Italy',
    countryCode: 'IT',
  },

  contact: {
    email: 'info@owelemts.com',
    phone: '+39 329 8588508',
    /** Certified email — required on Italian business correspondence. */
    pec: pending('add PEC address'),
  },

  /**
   * Company registration data. Required by art. 2250 c.c. on the Impressum.
   * Do not invent these.
   */
  legal: {
    /**
     * As supplied by the farm. Note it is spelled "Elemets", not "Elements"
     * like the brand — worth confirming it is not a typo, because this is the
     * name that appears on the Impressum.
     */
    legalName: 'OW Elemets S.r.l',
    vatId: '05601880653',
    taxCode: pending('add codice fiscale'),
    /**
     * Chamber of Commerce (Registro Imprese) entry. The RM prefix is Rome,
     * while the registered office above is in the province of Milan — also
     * worth a check.
     */
    reaNumber: 'RM-549354',
    /** Only required for S.r.l. / S.p.A. Delete the line if not applicable. */
    shareCapital: pending('add share capital'),
    /** Person legally responsible for the site's content. */
    representative: pending('add legal representative'),
  },

  /** Farm-gate opening hours. `null` means closed that day. */
  hours: {
    note: 'The farm shop opens only during the harvest window.',
    days: [
      { day: 'Thursday', open: '15:00', close: '19:00' },
      { day: 'Friday', open: '15:00', close: '19:00' },
      { day: 'Saturday', open: '09:00', close: '18:00' },
    ],
  },

  /** Harvest window, used on the home page calendar and the visit page. */
  season: {
    flowering: 'February – March',
    fruitSet: 'April – May',
    harvest: 'Late June – early August',
    /** Weeks of actual picking. */
    harvestWeeks: 6,
  },

  /**
   * Orchard facts, quoted across the site. Keep these consistent — several are
   * also spelled out in words inside the page copy, so changing one here means
   * grepping for the written-out form too ("twenty thousand", "eighty hectares").
   */
  facts: {
    trees: 20000,
    greenhouses: 3,
    /** Size of the whole holding, not the area under cover. */
    hectares: 80,
    /** Hectares at the point the farm was taken over in 2016. */
    hectaresAtStart: 35,
    /** Tonnes of fruit in an average season. */
    tonnes: 600,
    /** Metres above sea level. */
    altitude: 122,
    /** Year-round employees. Harvest brings in seasonal crews on top. */
    staff: 15,
    tractors: 13,
  },

  social: [
    // Add real profiles here — each becomes a footer link and a `sameAs` entry
    // in the structured data. Left empty rather than linking to accounts that
    // may not exist.
  ] as ReadonlyArray<{ label: string; url: string }>,
} as const;

/**
 * Lowercases only the first character, so a phrase written for the start of a
 * sentence can be dropped into the middle of one without flattening the proper
 * nouns inside it: "Late June – early August" → "late June – early August".
 */
export const lcFirst = (value: string): string =>
  value.charAt(0).toLowerCase() + value.slice(1);

/** Formatted single-line address, skipping any field not yet supplied. */
export const addressLine = (): string =>
  [
    plain(SITE.address.street),
    `${plain(SITE.address.postalCode)} ${SITE.address.locality} (${SITE.address.province})`,
    SITE.address.country,
  ].join(', ');

export const NAV = [
  { label: 'The Orchard', href: '/orchard' },
  { label: 'Our Lychees', href: '/lychees' },
  { label: 'Story', href: '/story' },
  { label: 'Visit', href: '/visit' },
  { label: 'Contact', href: '/contact' },
] as const;

export const LEGAL_NAV = [
  { label: 'Legal Notice', href: '/legal/impressum' },
  { label: 'Privacy', href: '/legal/privacy' },
  { label: 'Cookies', href: '/legal/cookies' },
  { label: 'Terms', href: '/legal/terms' },
] as const;
