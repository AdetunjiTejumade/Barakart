import {defineField, defineType} from 'sanity'

// One document, edited from “Site settings” at the top of the Studio.
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp number',
      type: 'string',
      description: 'International format, digits only — e.g. 2348012345678 (no +, no spaces, no leading 0).',
      validation: (r) =>
        r.required().regex(/^[1-9]\d{9,14}$/, {name: 'international number', invert: false}),
    }),
    defineField({
      name: 'instagram',
      title: 'Instagram handle',
      type: 'string',
      initialValue: 'barakart_',
      description: 'Without the @',
      validation: (r) => r.regex(/^[A-Za-z0-9._]+$/),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: (r) => r.email(),
    }),
    defineField({
      name: 'headline',
      title: 'Homepage headline',
      type: 'string',
      initialValue: 'An exploration of form, presence and expression.',
      validation: (r) => r.required().max(80),
    }),
    defineField({
      name: 'intro',
      title: 'Homepage introduction',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'bio',
      title: 'About Alabi (Artist section)',
      type: 'text',
      rows: 5,
    }),
    defineField({
      name: 'portrait',
      title: 'Portrait',
      type: 'image',
      description: 'Black and white. The site crops it square on desktop and tall on phones.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Describe the photo',
          type: 'string',
          initialValue: 'Alabi Mubarak in front of his work',
          validation: (r) => r.required(),
        }),
      ],
    }),
    defineField({
      name: 'catalogue',
      title: 'Catalogue (PDF)',
      type: 'file',
      options: {accept: 'application/pdf'},
    }),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
