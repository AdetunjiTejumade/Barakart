// One-off: Adetokunbo sizes (from the artist) and image order.
// Adetokunbo I is the square drawing (34 × 34 cm); II is the marigold one (34 × 42 cm).
// Safe to run more than once: each title gets the image whose proportions match its size.
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw'})

type Doc = {_id: string; title: string; image?: {asset?: {_ref: string}}; alt?: string; ratio?: number}
const docs: Doc[] = await client.fetch(
  `*[_type == "artwork" && series->slug.current == "adetokunbo"]{_id, title, image, "alt": image.alt, "ratio": image.asset->metadata.dimensions.aspectRatio}`,
)
const published = (d: Doc) => !d._id.startsWith('drafts.')
const square = docs.filter(published).find((d) => d.ratio && Math.abs(d.ratio - 1) < 0.05)
const tall = docs.filter(published).find((d) => d.ratio && d.ratio < 0.95)
if (!square?.image || !tall?.image) throw new Error('Could not tell the two Adetokunbo images apart: ' + JSON.stringify(docs))

const want: Record<string, {image: Doc['image']; w: number; h: number; alt: string}> = {
  'Adetokunbo I': {image: square.image, w: 34, h: 34, alt: 'A young man with blue skin in a yellow-green top and coral beads, against a ground split between blue and red.'},
  'Adetokunbo II': {image: tall.image, w: 34, h: 42, alt: 'The same young man in a sweater and coral beads, standing against a ground of marigold flowers.'},
}

const tx = client.transaction()
for (const d of docs) {
  const w = want[d.title]
  if (!w) { console.log(`  ? skipped "${d.title}"`); continue }
  tx.patch(d._id, (p) => p.set({image: {...w.image, alt: w.alt}, widthCm: w.w, heightCm: w.h}))
  console.log(`  ${d._id}: "${d.title}" → ${w.w} × ${w.h} cm`)
}

const series: {_id: string; statement?: string}[] = await client.fetch(`*[_type == "series" && slug.current == "adetokunbo"]{_id, statement}`)
for (const s of series) {
  const from = 'marigold flowers, then a field split between blue and red'
  if (s.statement?.includes(from)) {
    tx.patch(s._id, (p) => p.set({statement: s.statement!.replace(from, 'a field split between blue and red, then marigold flowers')}))
    console.log(`  ${s._id}: room text reordered`)
  }
}
await tx.commit()
console.log('\nAdetokunbo updated.')
