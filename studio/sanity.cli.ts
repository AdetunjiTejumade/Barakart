import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'pe6cjxru',
    dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  },
  // Alabi edits at https://barakart.sanity.studio once deployed.
  studioHost: 'barakart',
})
