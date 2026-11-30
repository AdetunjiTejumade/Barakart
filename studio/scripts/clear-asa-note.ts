// Removes the "the order of I and II is to confirm" note from the Àsà room.
// Run: npx sanity exec scripts/clear-asa-note.ts --with-user-token
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw'})
const ids: string[] = await client.fetch(`*[_type == "series" && wallNote match "to confirm"]._id`)
if (ids.length) {
  const tx = client.transaction()
  ids.forEach((id) => tx.patch(id, (p) => p.unset(['wallNote'])))
  await tx.commit()
}
console.log(`Cleared the note on ${ids.length} document(s).`)
