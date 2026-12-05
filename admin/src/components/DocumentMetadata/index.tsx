import { unstable_useDocument as useDocument, useQueryParams } from '@strapi/strapi/admin';
import { Grid } from '@strapi/design-system';
import { useFormatters } from '../../hooks/useFormatters';

import LastOpenedMetadataGuard from '../LastOpenedMetadataGuard';
import MetadataRow from '../MetadataRow';

//
// Types
//

import type { CollectionType, ContentTypeUID, DocumentID } from '../../types';

//
// Components
//

/**
 * Renders various metadata about the given document, shown in the `DocumentMetadataPanel`.
 */
const DocumentMetadata = ({
  collectionType,
  uid,
  documentId,
}: {
  collectionType: CollectionType;
  uid: ContentTypeUID;
  documentId: DocumentID;
}) => {
  const { translate, formatDate, formatUserDisplayName } = useFormatters();

  // Fetch the current locale from the query parameters (if available).
  const [queryParams] = useQueryParams({ plugins: { i18n: { locale: undefined } } });
  const locale = queryParams.query.plugins?.i18n?.locale;

  // Using the `useDocument()` hook here keeps our metadata value `updatedAt` in sync when the document is updated.
  const { document, schema } = useDocument({
    documentId,
    model: uid,
    collectionType,
    params: { locale },
  });

  if (!document || !schema) {
    return null;
  }

  // When creating a new locale for an existing document, Strapi returns an empty document (`data: {}`),
  // as the document doesn't exist in the requested locale yet. There's no metadata to show in that case.
  if (!document.updatedAt || !document.createdAt) {
    return null;
  }

  // The field `updatedAt` is guaranteed to be present at this point (see guard above),
  // where the field `updatedBy` may be missing (e.g. when updated via an API call).
  const formattedUpdatedAt = formatDate(new Date(document.updatedAt));
  const formattedUpdatedByUsername = document.updatedBy
    ? formatUserDisplayName(document.updatedBy)
    : null;

  const formattedUpdatedBy = formattedUpdatedByUsername
    ? translate('updated-by', { username: formattedUpdatedByUsername })
    : null;

  // The field `createdAt` is guaranteed to be present at this point (see guard above),
  // where the field `createdBy` may be missing (e.g. when created via an API call).
  const formattedCreatedAt = formatDate(new Date(document.createdAt));
  const formattedCreatedByUsername = document.createdBy
    ? formatUserDisplayName(document.createdBy)
    : null;

  const formattedCreatedBy = formattedCreatedByUsername
    ? translate('created-by', { username: formattedCreatedByUsername })
    : null;

  // Below the desktop breakpoint Strapi shows the side panels without a box, only 8px apart,
  // while each title is 16px from its content.
  // So we add a divider below the content there, with 16px of space on both sides, to separate the panels.
  return (
    <Grid.Root
      gap="8px"
      gridCols={1}
      width="100%"
      paddingBottom={{ initial: 4, large: 0 }}
      marginBottom={{ initial: 2, large: 0 }}
      borderStyle="solid"
      borderWidth="0 0 1px 0"
      borderColor={{ initial: 'neutral150', large: 'transparent' }}
    >
      <LastOpenedMetadataGuard uid={uid} documentId={documentId} locale={locale} schema={schema} />

      <MetadataRow
        title={translate('updated-at')}
        line1={formattedUpdatedAt}
        line2={formattedUpdatedBy ?? undefined}
      />

      <MetadataRow
        title={translate('created-at')}
        line1={formattedCreatedAt}
        line2={formattedCreatedBy ?? undefined}
      />
    </Grid.Root>
  );
};

export default DocumentMetadata;
