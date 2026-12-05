import { PLUGIN_ID } from './pluginId';
import { Initializer } from './components/Initializer';
import DocumentMetadataPanel from './components/DocumentMetadataPanel';

import { type StrapiApp } from '@strapi/strapi/admin';
import type { ContentManagerPlugin } from '@strapi/content-manager/strapi-admin';

export default {
  register(app: StrapiApp) {
    app.registerPlugin({
      id: PLUGIN_ID,
      initializer: Initializer,
      isReady: false,
      name: PLUGIN_ID,
    });
  },

  bootstrap(app: StrapiApp) {
    // `app.getPlugin()` types `apis` as `unknown`,
    // see https://docs.strapi.io/cms/plugins-development/content-manager-apis
    const contentManagerAPIs = app.getPlugin('content-manager')
      .apis as ContentManagerPlugin['config']['apis'];

    contentManagerAPIs.addEditViewSidePanel([DocumentMetadataPanel]);
  },

  async registerTrads({ locales }: { locales: string[] }) {
    return Promise.all(
      locales.map(async (locale) => {
        try {
          const { default: data } = await import(`./translations/${locale}.json`);

          return { data, locale };
        } catch {
          return { data: {}, locale };
        }
      })
    );
  },
};
