/**
 * The local catalogue — the same content as the Figma design and the Sanity seed.
 * The site builds from this file until SANITY_PROJECT_ID is set; after that,
 * Sanity is the source and this file is only a fallback for development.
 *
 * Items marked TODO(Alabi) are placeholders waiting for the artist's own words.
 */
import type {ImageMetadata} from 'astro'
import type {Catalogue, Series, Status, Work} from '../lib/types'

const files = import.meta.glob<{default: ImageMetadata}>('../../assets/works/*.jpg', {eager: true})
const site = import.meta.glob<{default: ImageMetadata}>('../../assets/site/*.jpg', {eager: true})

function img(key: string): ImageMetadata {
  const hit = files[`../../assets/works/${key}.jpg`]
  if (!hit) throw new Error(`Missing image assets/works/${key}.jpg`)
  return hit.default
}

const series: Series[] = [
  {
    slug: 'figure-studies',
    title: 'Figure Studies',
    titleInYoruba: false,
    roomNumber: 1,
    wallColour: 'tint/blue',
    moment: 'core-glow',
    year: '2026',
    statement:
      'An ongoing series of studies of the human figure — hatched in blue, with the warmth gathered at the core.',
    statementIsPlaceholder: true,
    chapters: [
      {numeral: 'I', name: 'On white paper', note: 'light, hatched, searching'},
      {numeral: 'II', name: 'Blue grounds', note: 'the blue takes over the paper'},
      {numeral: 'III', name: 'Toned paper, larger', note: 'hover: the core glows'},
    ],
    openingWork: 'figure-study-26', // the back study on blue (file fs-27)
    blurb: 'Three chapters: white paper, blue grounds, toned paper.',
    displayLines: ['Figure', 'Studies'],
  },
  {
    slug: 'i-dont-seem-so-bright-in-daylight',
    title: 'I don’t seem so bright in daylight',
    titleInYoruba: false,
    roomNumber: 2,
    wallColour: 'tint/daylight',
    moment: 'daylight',
    year: '2026',
    statement:
      '“A butterfly that can’t see its wings.” The figure turns away from us, from the field, the sky, the sea — while the daylight finds him anyway.',
    statementIsPlaceholder: true,
    chapters: [],
    openingWork: 'i-dont-seem-so-bright-in-daylight-2',
    blurb: 'A triptych. Three drawings, one figure, turned away from us.',
    displayLines: ['I don’t', 'seem so', 'bright in', 'daylight'],
    wallHeading: 'The triptych',
    wallMeta: '3 works · pastel on paper · 30 × 40 cm each',
    wallNote: 'hover one — it steps into the daylight',
  },
  {
    slug: 'everything-nothing-all-at-once',
    title: 'Everything, nothing. All at once',
    titleInYoruba: false,
    roomNumber: 3,
    wallColour: 'indigo/900',
    moment: 'halo',
    year: '2025',
    statement: 'Halos, rose wreaths and reaching hands. Figures caught between the pull and the hold.',
    statementIsPlaceholder: true,
    chapters: [],
    openingWork: 'between-the-hold-and-the-pull',
    blurb: 'Halos, rose wreaths and reaching hands.',
    displayLines: ['Every-', 'thing,', 'nothing.', 'All at', 'once'],
    wallHeading: 'The halo',
    wallMeta: '8 works · coloured pencil on paper · 2025',
    wallNote: 'click a work — it takes the centre',
  },
  {
    slug: 'adetokunbo',
    title: 'Adetokunbo',
    titleInYoruba: true,
    roomNumber: 4,
    wallColour: 'tint/adetokunbo',
    moment: 'plain',
    statement:
      'One young man, two grounds: a field split between blue and red, then marigold flowers. Coral beads hold both.',
    statementIsPlaceholder: true,
    chapters: [],
    openingWork: 'adetokunbo-i',
    blurb: 'One young man, two grounds.',
    displayLines: ['Adeto-', 'kunbo'],
    wallHeading: 'Adetokunbo I & II',
    wallMeta: '2 works · hung as a pair',
    wallNote: 'same face, two worlds',
  },
  {
    slug: 'asa',
    title: 'Àsà (Culture)',
    titleInYoruba: true,
    roomNumber: 5,
    wallColour: 'tint/asa',
    moment: 'plain',
    statement:
      'Àsà means culture. Women crowned in gele, wrapped in woven cloth and coral — tradition worn as presence.',
    statementIsPlaceholder: true,
    chapters: [],
    openingWork: 'asa-iii',
    blurb: 'Women crowned in gele — tradition worn as presence.',
    displayLines: ['Àsà'],
    wallHeading: 'Àsà I – III',
    wallMeta: '3 works',
    wallNote: 'the order of I and II is to confirm',
  },
  {
    slug: 'blue-maiden',
    title: 'Blue Maiden',
    titleInYoruba: false,
    roomNumber: 6,
    wallColour: 'tint/maiden-blue',
    moment: 'plain',
    statement:
      'Four portraits of a woman painted in blue, garlanded with yellow flowers, set against blocks of pure colour.',
    statementIsPlaceholder: true,
    chapters: [],
    openingWork: 'blue-maiden-ii',
    blurb: 'A woman in blue, garlanded with yellow flowers.',
    displayLines: ['Blue', 'Maiden'],
    wallHeading: 'Blue Maiden I – IV',
    wallMeta: '4 works · hung across the colour line',
    wallNote: 'the garland runs where the colours meet',
  },
]

const ED = 'Original · 1 of 1 · signed'

type FS = [n: number, medium: string, w: number | undefined, h: number | undefined, price: number | undefined, status: Status, alt: string]
const CP = 'Coloured pencil on paper'
const PP = 'Pastel on paper'
const PT = 'Pastel on toned paper'
const PH = 'Pastel on hand-toned paper'

// The first number in each row is the photo's file (assets/works/fs-NN.jpg).
// Figure Study 22 was removed, so every study after it is numbered one lower on the site (see `shown`).
// The last three photos arrived without numbers and hang last; their details are TODO(Alabi).
const fs: FS[] = [
  [1, CP, 28, 32, 150000, 'available-price', 'A man’s back and shoulders hatched in deep blue, a warm pink glow at the spine; the arms and legs left as faint pencil lines.'],
  [2, CP, 28, 34, 150000, 'available-price', 'A standing figure with both arms raised over the head, the face lightly sketched, the chest glowing pink in blue hatching.'],
  [3, CP, 30, 32, 150000, 'available-price', 'A torso bent forward in heavy blue hatching, warm pink at the belly, the rest of the body only outlined.'],
  [4, CP, 28, 32, 150000, 'available-price', 'A muscular torso from the front, cropped at the neck and hips, blue shading with a pink glow at the chest.'],
  [5, CP, 30, 38, 150000, 'available-price', 'A twisting torso seen from the side in blue pencil, a pink-red glow at the ribs.'],
  [6, CP, 28, 32, 100000, 'available-price', 'A large open hand reaching down, drawn in blue with a pink glow in the palm.'],
  [7, CP, 28, 34, 100000, 'available-price', 'An arm and hand bent at the wrist, deep blue hatching around a warm pink palm.'],
  [8, CP, 28, 34, undefined, 'sold', 'An outstretched forearm and hand reaching to the right, blue hatching warming to pink at the fingers.'],
  [9, CP, 26, 34, 150000, 'available-price', 'A figure hunched forward, one hand to the head, drawn in blue with pink highlights.'],
  [10, CP, 26, 34, 150000, 'available-price', 'A twisting torso seen from behind and the side, blue pencil with a pink glow along the back.'],
  [11, CP, 28, 36, 150000, 'available-price', 'A standing figure with one arm raised behind the head, the chest and belly glowing pink.'],
  [12, CP, 28, 38, 150000, 'available-price', 'A man’s back and buttocks in dense blue hatching, with a rectangle of warm pink at the lower back.'],
  [13, CP, 28, 38, 150000, 'available-price', 'A seated figure leaning forward, hands on the knees; the torso shaded blue and pink, the legs left as outline.'],
  [14, PP, 20, 26, 100000, 'available-price', 'A shoulder and back filling the paper in deep blue pastel, warm red at the shoulder blade.'],
  [15, PP, undefined, undefined, undefined, 'not-for-sale', 'Bent knees and a hip in thick blue pastel, a flash of orange where the body folds.'],
  [16, PP, 24, 36, 100000, 'available-price', 'A figure seen from behind, the shoulder glowing orange against blue pastel.'],
  [17, PP, 28, 36, undefined, 'sold', 'A man seen from behind with his hands clasped at his lower back, blue pastel with a pink glow between the shoulders.'],
  [18, CP, 24, 32, 100000, 'available-price', 'A reclining figure with one knee raised, drawn in blue pencil with pink at the hip.'],
  [19, PH, 32, 45, 170000, 'available-price', 'A standing male figure facing us on dark blue-green paper, a red glow at the chest and belly.'],
  [20, PT, 32, 40, 170000, 'available-price', 'A figure stretched across blue paper, arms reaching back, a red glow at the chest.'],
  [21, PT, 32, 40, 170000, 'available-price', 'A twisting figure on blue paper, curled forward, pink at the shoulder.'],
  [23, PT, 24, 48, undefined, 'not-for-sale', 'A pale reclining nude on green paper, an orange glow at the hip.'],
  [24, 'Charcoal and pastel on hand-toned paper', 30, 42, 170000, 'available-price', 'A standing female nude in charcoal on dark green paper, lit softly from the side.'],
  [25, PT, 24, 28, 100000, 'available-price', 'A female torso facing us in blue and white pastel, a red glow across the belly.'],
  [26, PT, 20, 48, undefined, 'not-for-sale', 'A reclining nude on bright green paper, an orange glow at the hip.'],
  [27, PT, 25, 35, 150000, 'available-price', 'A man seen from behind, arms raised behind his head, in blue and white pastel with a pink-red glow along the lower back.'],
  [28, PT, 25, 25, 100000, 'available-price', 'A seated figure folded over the knee, sketched in blue and white with a red glow at the hip.'],
  [29, PH, 22, 30, undefined, 'not-for-sale', 'A figure seen from behind in pale grey pastel on dark green paper, head bowed.'],
  [30, '—', undefined, undefined, undefined, 'available-enquire', 'A standing male figure drawn in blue on grey paper, arms crossed over his head, a red glow at the belly.'],
  [31, '—', undefined, undefined, undefined, 'available-enquire', 'A man in profile on deep blue paper, head bowed, looking down at his open hands.'],
  [32, '—', undefined, undefined, undefined, 'available-enquire', 'A figure seen from behind on blue paper, head turned and an arm raised, a red glow at the shoulder.'],
]

const chapterOf = (n: number) => (n <= 13 ? 'I' : n <= 18 ? 'II' : 'III')
/** The number shown on the site: studies after the removed 22 move up by one. */
const shown = (n: number) => (n > 22 ? n - 1 : n)

const works: Work[] = [
  ...fs.map(([n, medium, w, h, price, status, alt]): Work => ({
    slug: `figure-study-${shown(n)}`,
    title: `Figure Study ${shown(n)}`,
    labelNumber: String(shown(n)),
    series: 'figure-studies',
    chapter: chapterOf(n),
    medium,
    widthCm: w,
    heightCm: h,
    year: n === 15 || n >= 30 ? undefined : 2026,
    status,
    price,
    edition: ED,
    note:
      n === 27
        ? 'From the ongoing Figure Studies series — Chapter III, toned paper.' // file 27, shown as 26
        : undefined,
    featured: [19, 24, 11, 27, 8].includes(n),
    image: {kind: 'local', src: img(`fs-${String(n).padStart(2, '0')}`), file: `fs-${String(n).padStart(2, '0')}`, alt},
  })),

  ...[1, 2, 3].map((n): Work => ({
    slug: `i-dont-seem-so-bright-in-daylight-${n}`,
    title: `I don’t seem so bright in daylight (${n}/3)`,
    labelNumber: `${n}/3`,
    series: 'i-dont-seem-so-bright-in-daylight',
    medium: PP,
    widthCm: 30,
    heightCm: 40,
    year: 2026,
    status: 'available-enquire',
    edition: ED,
    image: {
      kind: 'local',
      src: img(`dl-0${n}`),
      file: `dl-0${n}`,
      alt: [
        'A shirtless man seen from behind, one arm raised, standing in a hazy green field.',
        'A man seen from behind, hands clasped behind his back, under a wide cloudy sky.',
        'A man crouching on rocks above the sea, seen from behind, his back warm in the evening light.',
      ][n - 1],
    },
  })),

  ...(
    [
      ['When She Chose Him', 'A woman in yellow-gold skin and a blue wrap, framed by a wreath of pink roses; a blue hand reaches in from the left.'],
      ['When She Chose Gold', 'A golden woman in a white wrap holding a hand mirror, a pale halo behind her head, her legs left as pencil lines.'],
      ['The Cost', 'A blue figure pulled backwards by many reaching hands against a red ground.'],
      ['After He Broke Free', 'A blue man sitting hunched, arms around his knees, a faint gold halo on a dark ground.'],
      ['Between the Hold and the Pull', 'A man in a white vest and jeans lunges between two arms pulling him from either side, red concentric circles behind him.'],
      ['Everything Went Still', 'A golden woman sits hugging her knees, head bowed, a thin halo behind her on deep blue.'],
      ['The Choice', 'A golden woman in a blue patterned dress stands in a ring of roses on deep blue, golden hands at her feet.'],
      ['When Her Hand Slipped Away', 'A golden woman in a blue wrap lies forward, one hand thrust out towards us, mouth open.'],
    ] as const
  ).map(([title, alt], i): Work => ({
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    title,
    labelNumber: String(i + 1),
    series: 'everything-nothing-all-at-once',
    medium: CP,
    year: 2025,
    status: 'available-enquire',
    edition: ED,
    image: {kind: 'local', src: img(`en-0${i + 1}`), file: `en-0${i + 1}`, alt},
  })),

  ...(
    [
      ['Adetokunbo I', 'ad-02', 34, 34, 'A young man with blue skin in a yellow-green top and coral beads, against a ground split between blue and red.'],
      ['Adetokunbo II', 'ad-01', 34, 42, 'The same young man in a sweater and coral beads, standing against a ground of marigold flowers.'],
    ] as const
  ).map(([title, key, widthCm, heightCm, alt], i): Work => ({
    slug: title.toLowerCase().replace(/\s+/g, '-'),
    title,
    labelNumber: ['I', 'II'][i],
    series: 'adetokunbo',
    medium: CP,
    widthCm,
    heightCm,
    year: 2025,
    status: 'available-enquire',
    edition: ED,
    image: {kind: 'local', src: img(key), file: key, alt},
  })),

  ...(
    [
      ['Àsà I', 'asa-i', 'as-01', 'A green-skinned woman in a huge yellow gele and a striped aso-oke wrap, coral beads at her neck, on red.'],
      ['Àsà II', 'asa-ii', 'as-02', 'A blue-skinned woman in a tall red gele and a red and green wrap, on a pale ground.'],
      ['Àsà (Culture) III', 'asa-iii', 'as-03', 'A blue-skinned woman in a yellow gele and patterned top against a red ground.'],
    ] as const
  ).map(([title, slug, key, alt], i): Work => ({
    slug,
    title,
    labelNumber: ['I', 'II', 'III'][i],
    series: 'asa',
    medium: CP,
    status: 'available-enquire',
    edition: ED,
    image: {kind: 'local', src: img(key), file: key, alt},
  })),

  ...(
    [
      ['Blue Maiden I', 'bm-01', 'A blue-skinned woman reclining on red, wearing a pale dress, yellow flowers trailing around her.'],
      ['Blue Maiden II', 'bm-02', 'A blue-skinned woman kneeling on red in a lace slip, a garland of yellow flowers at her waist.'],
      ['Blue Maiden III', 'bm-03', 'A blue-skinned woman in profile against green and red, a red flower in her hair and a garland of yellow flowers.'],
      ['Blue Maiden IV', 'bm-04', 'A blue-skinned face with red lips against orange flowers, small yellow blossoms in her hair.'],
    ] as const
  ).map(([title, key, alt], i): Work => ({
    slug: title.toLowerCase().replace(/\s+/g, '-'),
    title,
    labelNumber: ['I', 'II', 'III', 'IV'][i],
    series: 'blue-maiden',
    medium: CP,
    // sizes from the artist (I and IV still to come)
    ...({1: {widthCm: 23, heightCm: 23, year: 2024}, 2: {widthCm: 24, heightCm: 25, year: 2024}} as Record<number, Partial<Work>>)[i],
    status: 'available-enquire',
    edition: ED,
    image: {kind: 'local', src: img(key), file: key, alt},
  })),
]

export const local: Catalogue = {
  settings: {
    whatsappNumber: undefined, // TODO(Alabi): international number, digits only, e.g. 2348012345678
    instagram: 'barakart_',
    email: 'alabimubarak6969@gmail.com',
    headline: 'An exploration of form, presence and expression.',
    intro:
      'A small online exhibition of drawings by Alabi Mubarak — a self-taught figurative artist in Lagos, working in coloured pencil and pastel.',
    bio: 'Self-taught, based in Lagos. He draws from African histories, contemporary life and cultural identity — figures that carry stories of aspiration, strength, belonging and responsibility.',
    portraitSquare: {
      kind: 'local',
      src: site['../../assets/site/portrait-square.jpg'].default,
      alt: 'Alabi Mubarak in black and white, standing in front of his drawings.',
    },
    portraitTall: {
      kind: 'local',
      src: site['../../assets/site/portrait-tall.jpg'].default,
      alt: 'Alabi Mubarak in black and white, standing in front of his drawings.',
    },
  },
  series,
  works,
}
