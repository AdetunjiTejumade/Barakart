// Removes em dashes from text stored in Sanity (room texts, bio, notes, work fields).
// Known phrases get hand-picked punctuation; anything else " — " becomes ", ".
// A field that is only "—" (an unknown value) is cleared. Safe to run more than once.
// Run: npx sanity exec scripts/remove-em-dashes.ts --with-user-token
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw'})

const known: [string, string][] = [
  ['human figure — hatched in blue', 'human figure, hatched in blue'],
  ['the sea — while the daylight', 'the sea, while the daylight'],
  ['hover one — it steps into the daylight', 'hover one and it steps into the daylight'],
  ['click a work — it takes the centre', 'click a work and it takes the centre'],
  ['and coral — tradition worn as presence', 'and coral: tradition worn as presence'],
  ['crowned in gele — tradition worn as presence', 'crowned in gele: tradition worn as presence'],
  ['Figure Studies series — Chapter', 'Figure Studies series. Chapter'],
  ['by Alabi Mubarak — a self-taught', 'by Alabi Mubarak, a self-taught'],
  ['cultural identity — figures that carry', 'cultural identity, in figures that carry'],
  ['an original — one of one', 'an original: one of one'],
  ['(placeholder — ', '(placeholder: '],
]

const fix = (s: string) => {
  let t = s
  for (const [a, b] of known) t = t.split(a).join(b)
  return t.replace(/\s*—\s*/g, ', ')
}

type Doc = {_id: string; [k: string]: unknown}
const docs: Doc[] = await client.fetch(`*[_type in ["series", "siteSettings", "artwork"] && !(_id in path("_.**"))]`)

const tx = client.transaction()
let n = 0
for (const d of docs) {
  const set: Record<string, unknown> = {}
  const unset: string[] = []
  for (const [k, v] of Object.entries(d)) {
    if (k.startsWith('_')) continue
    if (typeof v === 'string' && v.includes('—')) {
      if (v.trim() === '—') unset.push(k)
      else set[k] = fix(v)
    } else if (Array.isArray(v) && v.every((x) => typeof x === 'string') && v.some((x) => (x as string).includes('—'))) {
      set[k] = (v as string[]).map(fix)
    }
  }
  if (Object.keys(set).length || unset.length) {
    tx.patch(d._id, (p) => (unset.length ? p.set(set).unset(unset) : p.set(set)))
    for (const [k, v] of Object.entries(set)) console.log(`  ${d._id} ${k}: ${JSON.stringify(v).slice(0, 110)}`)
    for (const k of unset) console.log(`  ${d._id} ${k}: cleared (was "—")`)
    n++
  }
}
if (n) await tx.commit()
console.log(`\nRemoved em dashes in ${n} document(s).`)
