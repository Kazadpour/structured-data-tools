export const locales = ['en', 'fr'];

export const routes = {
  home: '/',
  tools: '/tools/',
  compare: '/tools/compare/',
  csv: '/tools/csv/',
  'json-yaml': '/tools/json-yaml/',
  minify: '/tools/minify/',
  visualize: '/tools/visualize/'
};

export function localePath(locale, id) {
  return (locale === 'fr' ? '/fr' : '') + routes[id];
}

export const copy = {
  en: {
    site: 'Structured Data Tools',
    skip: 'Skip to main content',
    nav: 'Main navigation',
    language: 'Language',
    license: 'Released under the MIT License.',
    pages: {
      home: ['Home', 'Format and inspect structured data.'],
      tools: ['Tools', 'Choose a tool for working with structured data.'],
      compare: ['Compare', 'Compare two structured documents.'],
      csv: ['CSV', 'Convert CSV to JSON or XML.'],
      'json-yaml': ['JSON / YAML', 'Convert between JSON and YAML.'],
      minify: ['Minify', 'Remove unnecessary whitespace.'],
      visualize: ['Visualize', 'Explore the structure of your data.']
    }
  },
  fr: {
    site: 'Outils de données structurées',
    skip: 'Aller au contenu principal',
    nav: 'Navigation principale',
    language: 'Langue',
    license: 'Publié sous licence MIT.',
    pages: {
      home: ['Accueil', 'Mettez en forme et examinez des données structurées.'],
      tools: ['Outils', 'Choisissez un outil pour traiter des données structurées.'],
      compare: ['Comparer', 'Comparez deux documents structurés.'],
      csv: ['CSV', 'Convertissez un fichier CSV en JSON ou XML.'],
      'json-yaml': ['JSON / YAML', 'Convertissez des données entre JSON et YAML.'],
      minify: ['Minifier', 'Supprimez les espaces superflus.'],
      visualize: ['Visualiser', 'Explorez la structure de vos données.']
    }
  }
};
