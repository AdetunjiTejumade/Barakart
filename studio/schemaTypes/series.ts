import {defineArrayMember, defineField, defineType} from 'sanity'
import {ROOM_MOMENTS, WALL_COLOURS} from './palette'

// A series is a room in the exhibition.
export const series = defineType({
  name: 'series',
  title: 'Series (room)',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'As it should appear on the site, e.g. “Everything, nothing. All at once”.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      options: {source: 'title', maxLength: 60},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'titleInYoruba',
      title: 'The title is in Yoruba',
      type: 'boolean',
      description: 'Tick for Àsà, Adetokunbo… so screen readers pronounce it properly.',
      initialValue: false,
    }),
    defineField({
      name: 'roomNumber',
      title: 'Room number',
      type: 'number',
      description: 'Visiting order: 1 is the first room after the entrance.',
      validation: (r) => r.required().integer().min(1).max(20),
    }),
    defineField({
      name: 'wallColour',
      title: 'Wall colour',
      type: 'string',
      options: {list: WALL_COLOURS, layout: 'radio'},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'moment',
      title: 'Room moment',
      type: 'string',
      description: 'The one interaction this room has.',
      options: {list: ROOM_MOMENTS, layout: 'radio'},
      initialValue: 'plain',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'year',
      title: 'Year(s)',
      type: 'string',
      description: 'e.g. 2026 or 2025–2026',
    }),
    defineField({
      name: 'statement',
      title: 'About this series',
      type: 'text',
      rows: 5,
      description: 'In Alabi’s own words. Shown at the top of the room.',
    }),
    defineField({
      name: 'openingWork',
      title: 'Opening work',
      type: 'reference',
      to: [{type: 'artwork'}],
      description: 'The work shown large in the room’s introduction.',
      options: {
        filter: ({document}) => ({
          filter: 'series._ref == $id',
          params: {id: String(document._id).replace(/^drafts\./, '')},
        }),
      },
    }),
    defineField({
      name: 'chapters',
      title: 'Chapters (walls)',
      type: 'array',
      description: 'Only for series hung on more than one wall, like Figure Studies.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'chapter',
          fields: [
            defineField({name: 'numeral', title: 'Numeral', type: 'string', description: 'I, II, III…', validation: (r) => r.required()}),
            defineField({name: 'name', title: 'Wall name', type: 'string', description: 'e.g. On white paper', validation: (r) => r.required()}),
            defineField({name: 'note', title: 'Hand-written note', type: 'string', description: 'Optional, e.g. light, hatched, searching'}),
          ],
          preview: {select: {title: 'name', subtitle: 'numeral'}, prepare: ({title, subtitle}) => ({title: `${subtitle} · ${title}`})},
        }),
      ],
    }),
  ],
  orderings: [{title: 'Room number', name: 'room', by: [{field: 'roomNumber', direction: 'asc'}]}],
  preview: {
    select: {title: 'title', room: 'roomNumber', year: 'year'},
    prepare: ({title, room, year}) => ({
      title,
      subtitle: [room ? `Room ${String(room).padStart(2, '0')}` : null, year].filter(Boolean).join(' · '),
    }),
  },
})
