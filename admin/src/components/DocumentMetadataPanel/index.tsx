import { useFormatters } from '../../hooks/useFormatters';
import DocumentMetadata from '../DocumentMetadata';

//
// Types
//

import type { PanelComponent } from '@strapi/content-manager/strapi-admin';
import type { CollectionType, ContentTypeUID, DocumentID } from '../../types';

//
// Config
//

const config: {
  supportedCollectionType: CollectionType;
} = {
  /**
   * The supported collection type.
   * We currently only support "collection-types", as the last-opened tracking relies on a document ID.
   */
  supportedCollectionType: 'collection-types',
};

//
// Components
//

/**
 * A side panel in the edit view that shows the `DocumentMetadata` when the current document is supported.
 *
 * Side panels are shown in the sidebar on desktop and in the scrollable drawer at the bottom on smaller screens.
 * Strapi renders this function as a component, so it can use hooks.
 *
 * - See also: https://docs.strapi.io/cms/plugins-development/content-manager-apis#addeditviewsidepanel
 */
const DocumentMetadataPanel: PanelComponent = ({ model, collectionType, documentId, document }) => {
  const { translate } = useFormatters();

  // Strapi passes no `documentId` while creating a document, and no `document` while cloning one.
  if (collectionType !== config.supportedCollectionType || !documentId || !document) {
    return null;
  }

  // When creating a new locale for an existing document, Strapi returns an empty document (`data: {}`),
  // as the document doesn't exist in the requested locale yet. There's no metadata to show in that case.
  if (!document.updatedAt || !document.createdAt) {
    return null;
  }

  return {
    title: translate('title'),
    content: (
      <DocumentMetadata
        collectionType={collectionType}
        uid={model as ContentTypeUID}
        documentId={documentId as DocumentID}
        document={document}
      />
    ),
  };
};

export default DocumentMetadataPanel;
