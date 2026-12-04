/**
 * One place that answers “what is on the walls?”.
 * With SANITY_PROJECT_ID set, content comes from Sanity at build time;
 * otherwise from the local catalogue in src/data/local.ts.
 */
import {createClient} from '@sanity/client'
import {local} from '../data/local'
import type {Catalogue, Pic, Series, Settings, Status, Work, WallColour} from './types'

// Content comes from Sanity (project pe6cjxru, public dataset). Set CONTENT_SOURCE=local to build
// from src/data/local.ts instead, e.g. offline or where Sanity's API can't be reached.
const useLocal = (import.meta.env.CONTENT_SOURCE as string | undefined) === 'local'
const projectId = useLocal ? undefined : (import.meta.env.SANITY_PROJECT_ID as string | undefined) || 'pe6cjxru'
const dataset = (import.meta.env.SANITY_DATASET as string | undefined) || 'production'
const token = import.meta.env.SANITY_READ_TOKEN as string | undefined

type SanityImage = {
  alt?: string
  asset?: {_id: string; url: string; metadata?: {lqip?: string; dimensions?: {width: number; height: number}}}
} | null

function pic(img: SanityImage, fallbackAlt: string): Pic | undefined {
  if (!img?.asset) return undefined
  const d = img.asset.metadata?.dimensions
  return {
    kind: 'sanity',
    ref: img.asset._id,
    url: img.asset.url,
    width: d?.width ?? 1000,
    height: d?.height ?? 1250,
    lqip: img.asset.metadata?.lqip,
    alt: img.alt || fallbackAlt,
  }
}

const IMG = `{alt, asset->{_id, url, metadata{lqip, dimensions{width, height}}}}`

async function fromSanity(): Promise<Catalogue> {
  // useCdn: false, so a rebuild started seconds after a publish never reads a stale cached copy.
  const client = createClient({projectId, dataset, token, apiVersion: '2025-01-01', useCdn: false, perspective: 'published'})
  const data = await client.fetch(`{
    "settings": *[_id == "siteSettings"][0]{..., "portrait": portrait${IMG}, "catalogueUrl": catalogue.asset->url},
    "series": *[_type == "series"] | order(roomNumber asc){..., "slug": slug.current, "openingWork": openingWork->slug.current},
    "works": *[_type == "artwork" && defined(image.asset)] | order(orderRank asc){..., "slug": slug.current, "series": series->slug.current, "image": image${IMG}}
  }`)

  const design = new Map(local.series.map((s) => [s.slug, s]))
  const series: Series[] = (data.series ?? []).map((s: any): Series => {
    const d = design.get(s.slug)
    return {
      slug: s.slug,
      title: s.title ?? '',
      titleInYoruba: !!s.titleInYoruba,
      roomNumber: s.roomNumber,
      wallColour: s.wallColour ?? 'paper/0',
      moment: s.moment ?? 'plain',
      year: s.year,
      // A statement ending in “(placeholder …)” is shown without that note, with the small placeholder line under it.
      statement: s.statement?.replace(/\s*\(placeholder[^)]*\)\s*$/i, ''),
      statementIsPlaceholder: /placeholder/i.test(s.statement ?? ''),
      chapters: s.chapters ?? [],
      openingWork: s.openingWork,
      blurb: d?.blurb,
      displayLines: d && d.title === s.title ? d.displayLines : undefined,
      wallNote: d?.wallNote,
      wallHeading: d?.wallHeading,
      wallMeta: d?.wallMeta,
    }
  })
  const works: Work[] = (data.works ?? []).map(
    (w: any): Work => ({
      slug: w.slug,
      title: w.title,
      labelNumber: w.labelNumber,
      series: w.series,
      chapter: w.chapter,
      medium: w.medium || '',
      widthCm: w.widthCm,
      heightCm: w.heightCm,
      year: w.year,
      status: w.status,
      price: w.price,
      edition: w.edition || 'Original · 1 of 1 · signed',
      note: w.note,
      featured: w.featured,
      image: pic(w.image, w.title)!,
    }),
  )
  // A work that is missing its slug, room or photo is skipped rather than breaking the build.
  works.splice(0, works.length, ...works.filter((w) => w.slug && w.series && w.image && w.title))
  const s = data.settings ?? {}
  const portrait = pic(s.portrait, 'Alabi Mubarak')
  const settings: Settings = {
    ...local.settings,
    whatsappNumber: s.whatsappNumber?.replace(/\D/g, ''),
    instagram: s.instagram || local.settings.instagram,
    email: s.email || local.settings.email,
    headline: s.headline || local.settings.headline,
    intro: s.intro || local.settings.intro,
    bio: s.bio || local.settings.bio,
    portraitSquare: portrait ?? local.settings.portraitSquare,
    portraitTall: portrait ?? local.settings.portraitTall,
    catalogueUrl: s.catalogueUrl,
  }
  return {settings, series, works}
}

let cache: Promise<Catalogue> | undefined
export function getCatalogue(): Promise<Catalogue> {
  cache ??= projectId ? fromSanity() : Promise.resolve(local)
  return cache
}

/* ───────── helpers ───────── */

export const WALL: Record<WallColour, string> = {
  'tint/blue': 'var(--tint-blue)',
  'tint/daylight': 'var(--tint-daylight)',
  'indigo/900': 'var(--indigo-900)',
  'tint/adetokunbo': 'var(--tint-adetokunbo)',
  'tint/asa': 'var(--tint-asa)',
  'tint/maiden-blue': 'var(--tint-maiden-blue)',
  'tint/red': 'var(--tint-red)',
  'paper/0': 'var(--paper-0)',
}
export const isDark = (c: WallColour) => c === 'indigo/900'

export function worksIn(cat: Catalogue, slug: string): Work[] {
  return cat.works.filter((w) => w.series === slug)
}

export const isAvailable = (s: Status) => s === 'available-price' || s === 'available-enquire'

export function roomStats(cat: Catalogue, s: Series) {
  const ws = worksIn(cat, s.slug)
  const available = ws.filter((w) => isAvailable(w.status)).length
  const prices = ws.filter((w) => w.status === 'available-price' && w.price).map((w) => w.price!)
  return {
    count: ws.length,
    available,
    // A dash until any work in the room has a status that says it can be bought.
    availableText: ws.some((w) => w.status === 'available-price') ? String(available) : '',
    min: prices.length ? Math.min(...prices) : undefined,
    max: prices.length ? Math.max(...prices) : undefined,
  }
}

export const naira = (n: number) => '₦' + n.toLocaleString('en-NG')
export const nairaShort = (n: number) => (n >= 1000 ? `₦${Math.round(n / 1000)}k` : naira(n))

export function sizeText(w: Work) {
  return w.widthCm && w.heightCm ? `${w.widthCm} × ${w.heightCm} cm` : undefined
}

/** The caption line on a wall label: medium · size · year, with “—” for anything not known yet. */
export function metaLine(w: Work) {
  return [w.medium, sizeText(w), w.year].filter(Boolean).join(' · ')
}

export function statusText(w: Work): {text: string; kind: 'available' | 'sold' | 'muted'} {
  switch (w.status) {
    case 'sold':
      return {text: 'Sold', kind: 'sold'}
    case 'not-for-sale':
      return {text: 'Not for sale', kind: 'muted'}
    case 'available-price':
      return {text: 'Available · enquire', kind: 'available'}
    default:
      return {text: 'Enquire', kind: 'available'}
  }
}

/** Short price-or-status line used under thumbnails. */
export function priceLine(w: Work) {
  if (w.status === 'available-price' && w.price) return naira(w.price)
  if (w.status === 'sold') return 'Sold'
  if (w.status === 'not-for-sale') return 'Not for sale'
  return 'Price on request'
}

export function pageUrl(path: string) {
  const base = (import.meta.env.SITE as string | undefined) ?? ''
  return new URL(path, base || 'https://barakart.pages.dev').toString()
}

/** WhatsApp link with a pre-filled message; falls back to an Instagram DM when no number is set. */
export function enquireHref(settings: Settings, w: Work | undefined, path: string, seriesTitle?: string) {
  const size = w && sizeText(w)
  const msg = !w
    ? 'Hello Alabi, I’d like to ask about your work.'
    : !isAvailable(w.status)
      ? `Hello Alabi, I saw ${w.title} on your site. Do you have similar work available? ${pageUrl(path)}`
      : `Hello Alabi, I'm interested in ${w.title}${size ? ` (${size})` : ''}${seriesTitle ? ` from ${seriesTitle}` : ''}. Is it still available? ${pageUrl(path)}`
  if (settings.whatsappNumber) {
    return {href: `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`, label: 'WhatsApp'}
  }
  return {href: `https://ig.me/m/${settings.instagram}`, label: 'Instagram'}
}

export const roomPath = (slug: string) => `/rooms/${slug}`
export const workPath = (slug: string) => `/works/${slug}`
export const two = (n: number) => String(n).padStart(2, '0')
