import { unstable_useDocument as useDocument, useQueryParams } from '@strapi/strapi/admin';
import { Grid } from '@strapi/design-system';
import { useFormatters } from '../../hooks/useFormatters';

import LastOpenedMetadataGuard from '../LastOpenedMetadataGuard';
import MetadataRow from '../MetadataRow';

//
// Types
//

import type { PanelComponentProps } from '@strapi/content-manager/strapi-admin';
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
  document,
}: {
  collectionType: CollectionType;
  uid: ContentTypeUID;
  documentId: DocumentID;
  /**
   * The document of the edit view, matching its current status and locale.
   * It's kept in sync by Strapi when the document is updated, and validated by the `DocumentMetadataPanel`,
   * so the fields `updatedAt` and `createdAt` are guaranteed to be present.
   */
  document: NonNullable<PanelComponentProps['document']>;
}) => {
  const { translate, formatDate, formatUserDisplayName } = useFormatters();

  // Fetch the current locale from the query parameters (if available).
  const [queryParams] = useQueryParams({ plugins: { i18n: { locale: undefined } } });
  const locale = queryParams.query.plugins?.i18n?.locale;

  // We only need the schema here, as the document itself is passed in by the edit view.
  // Therefore we skip fetching the document a second time.
  const { schema } = useDocument(
    {
      documentId,
      model: uid,
      collectionType,
      params: { locale },
    },
    { skip: true }
  );

  if (!schema) {
    return null;
  }

  // The field `updatedAt` is guaranteed to be present at this point (see `DocumentMetadataPanel`),
  // where the field `updatedBy` may be missing (e.g. when updated via an API call).
  const formattedUpdatedAt = formatDate(new Date(document.updatedAt));
  const formattedUpdatedByUsername = document.updatedBy
    ? formatUserDisplayName(document.updatedBy)
    : null;

  const formattedUpdatedBy = formattedUpdatedByUsername
    ? translate('updated-by', { username: formattedUpdatedByUsername })
    : null;

  // The field `createdAt` is guaranteed to be present at this point (see `DocumentMetadataPanel`),
  // where the field `createdBy` may be missing (e.g. when created via an API call).
  const formattedCreatedAt = formatDate(new Date(document.createdAt));
  const formattedCreatedByUsername = document.createdBy
    ? formatUserDisplayName(document.createdBy)
    : null;

  const formattedCreatedBy = formattedCreatedByUsername
    ? translate('created-by', { username: formattedCreatedByUsername })
    : null;

  return (
    <Grid.Root gap="8px" gridCols={1} width="100%">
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
