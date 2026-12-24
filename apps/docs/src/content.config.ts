import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // O Starlight procura a interface de "es-419" e não acha: ele só tira sub-etiquetas de 2 letras
  // ("pt-BR" vira "pt"), então "es-419" cairia no português. O dicionário em espanhol vem em
  // src/content/i18n/es-419.json (cópia do es.js do Starlight, conferida por teste).
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
