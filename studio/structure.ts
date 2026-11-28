import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'
import type {StructureResolver} from 'sanity/structure'

// What Alabi sees in the left-hand menu, in the order he'll use it.
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Barakart')
    .items([
      S.listItem()
        .title('All works')
        .schemaType('artwork')
        .child(S.documentTypeList('artwork').title('All works').defaultOrdering([{field: '_createdAt', direction: 'desc'}])),
      S.listItem()
        .title('Works by series')
        .child(
          S.documentTypeList('series')
            .title('Choose a series')
            .defaultOrdering([{field: 'roomNumber', direction: 'asc'}])
            .child((seriesId) =>
              S.documentList()
                .title('Works in this series')
                .schemaType('artwork')
                .filter('_type == "artwork" && series._ref == $seriesId')
                .params({seriesId})
                .defaultOrdering([{field: 'orderRank', direction: 'asc'}]),
            ),
        ),
      orderableDocumentListDeskItem({type: 'artwork', title: 'Arrange the walls (drag to reorder)', S, context}),
      S.listItem()
        .title('Available')
        .child(
          S.documentList()
            .title('Available works')
            .schemaType('artwork')
            .filter('_type == "artwork" && status in ["available-price", "available-enquire"]'),
        ),
      S.listItem()
        .title('Sold')
        .child(S.documentList().title('Sold works').schemaType('artwork').filter('_type == "artwork" && status == "sold"')),
      S.divider(),
      S.documentTypeListItem('series').title('Series (rooms)'),
      S.listItem()
        .title('Guestbook')
        .child(
          S.documentTypeList('guestbookEntry')
            .title('Guestbook notes')
            .defaultOrdering([{field: 'receivedAt', direction: 'desc'}]),
        ),
      S.divider(),
      S.listItem()
        .title('Site settings')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Site settings')),
    ])
