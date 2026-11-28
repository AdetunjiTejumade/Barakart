import {orderRankField} from '@sanity/orderable-document-list'
import {defineField, defineType} from 'sanity'
import {STATUSES} from './palette'

const STATUS_LABEL: Record<string, string> = Object.fromEntries(STATUSES.map((s) => [s.value, s.title]))

export const artwork = defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  groups: [
    {name: 'work', title: 'The work', default: true},
    {name: 'sale', title: 'Status & price'},
    {name: 'more', title: 'More'},
  ],
  fields: [
    // Position on the wall — set by dragging in “Arrange the walls”.
    orderRankField({type: 'artwork'}),

    defineField({
      name: 'image',
      title: 'Photo',
      type: 'image',
      group: 'work',
      description: 'A straight-on photo of the whole work, edges included. The site never crops it.',
      options: {hotspot: false},
      fields: [
        defineField({
          name: 'alt',
          title: 'Describe the drawing',
          type: 'string',
          description:
            'For blind visitors. Say what the drawing shows, e.g. “A blue-skinned man kneels, arms crossed, on a red ground.”',
          validation: (r) => r.required().min(10),
        }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'work',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'work',
      options: {source: 'title', maxLength: 80},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'labelNumber',
      title: 'Number on the wall label',
      type: 'string',
      group: 'work',
      description: 'e.g. 27, XXX or I',
    }),
    defineField({
      name: 'series',
      title: 'Series',
      type: 'reference',
      group: 'work',
      to: [{type: 'series'}],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'chapter',
      title: 'Chapter (wall)',
      type: 'string',
      group: 'work',
      description: 'Only for series with chapters, e.g. Figure Studies: I, II or III.',
    }),
    defineField({
      name: 'medium',
      title: 'Medium',
      type: 'string',
      group: 'work',
      description: 'e.g. Pastel on toned paper',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'widthCm',
      title: 'Width (cm)',
      type: 'number',
      group: 'work',
      description: 'Leave empty if not measured yet — the site shows “To confirm” and hides “See it at scale”.',
      validation: (r) => r.positive().max(1000),
    }),
    defineField({
      name: 'heightCm',
      title: 'Height (cm)',
      type: 'number',
      group: 'work',
      validation: (r) =>
        r
          .positive()
          .max(1000)
          .custom((h, ctx) => {
            const w = (ctx.document as {widthCm?: number} | undefined)?.widthCm
            if ((w && !h) || (!w && h)) return 'Fill in both width and height, or leave both empty.'
            return true
          }),
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      group: 'work',
      validation: (r) => r.integer().min(1990).max(2100),
    }),

    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'sale',
      options: {list: STATUSES, layout: 'radio'},
      initialValue: 'available-enquire',
      description: 'Sold shows a red dot and hides the WhatsApp button everywhere.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price (₦)',
      type: 'number',
      group: 'sale',
      description: 'Shown in rooms and on the work’s page — never on the homepage.',
      hidden: ({document}) => document?.status !== 'available-price',
      validation: (r) =>
        r.custom((price, ctx) => {
          const status = (ctx.document as {status?: string} | undefined)?.status
          if (status === 'available-price' && !price) return 'Add a price, or choose “Available — enquire”.'
          if (price !== undefined && price <= 0) return 'Price must be more than 0.'
          return true
        }),
    }),
    defineField({
      name: 'edition',
      title: 'Edition',
      type: 'string',
      group: 'sale',
      initialValue: 'Original · 1 of 1 · signed',
    }),

    defineField({
      name: 'note',
      title: 'About this work',
      type: 'text',
      rows: 4,
      group: 'more',
      description: 'A few sentences in Alabi’s words. Shown on the work’s page.',
    }),
    defineField({
      name: 'featured',
      title: 'Feature on the homepage',
      type: 'boolean',
      group: 'more',
      description: 'For “Take one home” and the featured rooms. Only available works are shown there.',
      initialValue: false,
    }),
  ],
  orderings: [
    {title: 'Wall order', name: 'wall', by: [{field: 'orderRank', direction: 'asc'}]},
    {title: 'Newest first', name: 'newest', by: [{field: '_createdAt', direction: 'desc'}]},
  ],
  preview: {
    select: {title: 'title', series: 'series.title', status: 'status', media: 'image'},
    prepare: ({title, series, status, media}) => ({
      title: status === 'sold' ? `● ${title}` : title,
      subtitle: [series, STATUS_LABEL[status] ?? status].filter(Boolean).join(' · '),
      media,
    }),
  },
})
