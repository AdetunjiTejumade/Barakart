import type {ImageMetadata} from 'astro'

/** A picture either from the local catalogue (src/assets) or from Sanity's image CDN. */
export type Pic =
  | {kind: 'local'; src: ImageMetadata; alt: string; file?: string}
  | {kind: 'sanity'; ref: string; url: string; width: number; height: number; lqip?: string; alt: string}

export type WallColour =
  | 'tint/blue'
  | 'tint/daylight'
  | 'indigo/900'
  | 'tint/adetokunbo'
  | 'tint/asa'
  | 'tint/maiden-blue'
  | 'tint/red'
  | 'paper/0'

export type Moment = 'plain' | 'core-glow' | 'daylight' | 'halo'
export type Status = 'available-price' | 'available-enquire' | 'sold' | 'not-for-sale'

export interface Chapter {
  numeral: string
  name: string
  note?: string
}

export interface Series {
  slug: string
  title: string
  titleInYoruba: boolean
  roomNumber: number
  wallColour: WallColour
  moment: Moment
  year?: string
  statement?: string
  /** Shown under the statement until Alabi replaces the text. */
  statementIsPlaceholder?: boolean
  chapters: Chapter[]
  openingWork?: string
  /** One line for the gallery floor plan. */
  blurb?: string
  /** Design-only: how the big room name breaks over lines. */
  displayLines?: string[]
  /** Design-only: the hand-written note above the wall. */
  wallNote?: string
  /** Design-only: the heading over the wall when there are no chapters. */
  wallHeading?: string
  wallMeta?: string
}

export interface Work {
  slug: string
  title: string
  labelNumber?: string
  series: string
  chapter?: string
  medium: string
  widthCm?: number
  heightCm?: number
  year?: number
  status: Status
  price?: number
  edition: string
  note?: string
  featured?: boolean
  image: Pic
}

export interface Settings {
  whatsappNumber?: string
  instagram: string
  email: string
  headline: string
  intro: string
  bio: string
  portraitSquare?: Pic
  portraitTall?: Pic
  catalogueUrl?: string
}

export interface Catalogue {
  settings: Settings
  series: Series[]
  works: Work[]
}
