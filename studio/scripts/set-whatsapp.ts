// Sets the artist's WhatsApp number (used by every Enquire button).
// Run: npx sanity exec scripts/set-whatsapp.ts --with-user-token
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw'})
const ids: string[] = await client.fetch(`*[_type == "siteSettings"]._id`)
const tx = client.transaction()
ids.forEach((id) => tx.patch(id, (p) => p.set({whatsappNumber: '2347030544261'})))
if (ids.length) await tx.commit()
console.log(`WhatsApp number set on ${ids.length} document(s).`)
