import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

// Set these in a .env file (see README):
//   SANITY_STUDIO_PROJECT_ID=xxxxxxxx
//   SANITY_STUDIO_DATASET=production
const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'pe6cjxru'
const dataset = process.env.SANITY_STUDIO_DATASET ?? 'production'

const SINGLETONS = new Set(['siteSettings'])

export default defineConfig({
  name: 'barakart',
  title: 'Barakart — Alabi Mubarak',
  projectId,
  dataset,
  plugins: [structureTool({structure})],
  schema: {
    types: schemaTypes,
    // Site settings is a single document: hide it from “Create new”.
    templates: (templates) => templates.filter(({schemaType}) => !SINGLETONS.has(schemaType)),
  },
  document: {
    // No duplicate/delete for Site settings.
    actions: (input, context) =>
      SINGLETONS.has(context.schemaType)
        ? input.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : input,
  },
})
