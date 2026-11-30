// Sizes and years supplied by the artist (30 Nov 2026).
// Run: npx sanity exec scripts/set-sizes.ts --with-user-token
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw'})

const sizes: [string, number, number, number][] = [
  // slug, width cm, height cm, year
  ['i-dont-seem-so-bright-in-daylight-1', 30, 40, 2026],
  ['i-dont-seem-so-bright-in-daylight-2', 30, 40, 2026],
  ['i-dont-seem-so-bright-in-daylight-3', 30, 40, 2026],
  ['adetokunbo-i', 34, 34, 2025],
  ['adetokunbo-ii', 34, 42, 2025],
  ['blue-maiden-ii', 23, 23, 2024],
  ['blue-maiden-iii', 24, 25, 2024],
]

const tx = client.transaction()
let n = 0
for (const [slug, widthCm, heightCm, year] of sizes) {
  const docs: {_id: string; title: string}[] = await client.fetch(
    `*[_type == "artwork" && slug.current == $slug]{_id, title}`,
    {slug},
  )
  if (!docs.length) console.log(`  ! not found: ${slug}`)
  for (const d of docs) {
    tx.patch(d._id, (p) => p.set({widthCm, heightCm, year}))
    console.log(`  ${d.title}: ${widthCm} × ${heightCm} cm, ${year}`)
    n++
  }
}
if (n) await tx.commit()
console.log(`\nUpdated ${n} document(s).`)
