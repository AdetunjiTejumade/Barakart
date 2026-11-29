// One-off: real titles for "Everything, nothing. All at once" (from the artist's Instagram captions).
// Run: npx sanity exec scripts/fix-en-titles.ts --with-user-token
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw'})

const fixes: [string, string, string][] = [
  // old slug, new title, new slug
  ['everything-nothing-1', 'When She Chose Him', 'when-she-chose-him'],
  ['everything-nothing-2', 'When She Chose Gold', 'when-she-chose-gold'],
  ['everything-nothing-3', 'The Cost', 'the-cost'],
  ['between-the-pull-and-the-hold', 'Between the Hold and the Pull', 'between-the-hold-and-the-pull'],
  ['everything-nothing-8', 'When Her Hand Slipped Away', 'when-her-hand-slipped-away'],
]

const tx = client.transaction()
let n = 0
for (const [oldSlug, title, slug] of fixes) {
  const docs: {_id: string; title: string}[] = await client.fetch(
    `*[_type == "artwork" && slug.current in [$oldSlug, $slug]]{_id, title}`,
    {oldSlug, slug},
  )
  if (!docs.length) console.log(`  ! not found: ${oldSlug}`)
  for (const d of docs) {
    tx.patch(d._id, (p) => p.set({title, slug: {_type: 'slug', current: slug}}))
    console.log(`  ${d._id}: "${d.title}" → "${title}"`)
    n++
  }
}
if (n) await tx.commit()
console.log(`\nUpdated ${n} document(s).`)
