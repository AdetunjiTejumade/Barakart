import {defineField, defineType} from 'sanity'

// Notes left in the guestbook. They arrive unapproved; Alabi ticks “Show on the site” to publish one.
export const guestbookEntry = defineType({
  name: 'guestbookEntry',
  title: 'Guestbook note',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', readOnly: true}),
    defineField({name: 'email', title: 'Email (for replies — never shown)', type: 'string', readOnly: true}),
    defineField({name: 'message', title: 'Note', type: 'text', rows: 4, readOnly: true}),
    defineField({name: 'receivedAt', title: 'Received', type: 'datetime', readOnly: true}),
    defineField({name: 'approved', title: 'Show on the site', type: 'boolean', initialValue: false}),
  ],
  orderings: [{title: 'Newest first', name: 'newest', by: [{field: 'receivedAt', direction: 'desc'}]}],
  preview: {
    select: {title: 'name', subtitle: 'message', approved: 'approved'},
    prepare: ({title, subtitle, approved}) => ({title: `${approved ? '✓ ' : ''}${title ?? 'Someone'}`, subtitle}),
  },
})
