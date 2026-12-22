export type Locale = 'en' | 'fr';

type Strings = {
  parse: string; clear: string; loadSample: string; copyOutput: string; downloadJson: string;
  showTree: string; hideTree: string; treeView: string; jsonOutput: string; input: string; error: string;
  convert: string; swap: string; downloadOutput: string; csvInput: string; root: string; item: string;
  visualize: string; jsonMinifier: string; xmlMinifier: string; left: string; right: string; compare: string;
  loadSamples: string; copyDiff: string; downloadDiff: string; expandAll: string; collapseAll: string;
};

const dict: Record<Locale, Strings> = {
  en: {
    parse: 'Parse & Display', clear: 'Clear', loadSample: 'Load Sample', copyOutput: 'Copy Output', downloadJson: 'Download JSON',
    showTree: 'Show Tree', hideTree: 'Hide Tree', treeView: 'Tree View', jsonOutput: 'JSON Output', input: 'Input', error: 'Error',
    convert: 'Convert', swap: 'Swap', downloadOutput: 'Download Output', csvInput: 'CSV Input', root: 'Root', item: 'Item',
    visualize: 'Visualize', jsonMinifier: 'JSON Minifier', xmlMinifier: 'XML Minifier', left: 'Left', right: 'Right', compare: 'Compare',
    loadSamples: 'Load Samples', copyDiff: 'Copy Diff JSON', downloadDiff: 'Download Diff', expandAll: 'Expand All', collapseAll: 'Collapse All'
  },
  fr: {
    parse: 'Analyser et afficher', clear: 'Effacer', loadSample: 'Charger un exemple', copyOutput: 'Copier la sortie', downloadJson: 'Télécharger JSON',
    showTree: 'Afficher l’arborescence', hideTree: 'Masquer l’arborescence', treeView: 'Vue arborescente', jsonOutput: 'Sortie JSON', input: 'Entrée', error: 'Erreur',
    convert: 'Convertir', swap: 'Inverser', downloadOutput: 'Télécharger la sortie', csvInput: 'Entrée CSV', root: 'Racine', item: 'Élément',
    visualize: 'Visualiser', jsonMinifier: 'Minifier JSON', xmlMinifier: 'Minifier XML', left: 'Gauche', right: 'Droite', compare: 'Comparer',
    loadSamples: 'Charger des exemples', copyDiff: 'Copier le diff JSON', downloadDiff: 'Télécharger le diff', expandAll: 'Tout développer', collapseAll: 'Tout réduire'
  }
};

export function getStrings(locale: Locale | undefined): Strings {
  return dict[locale || 'en'];
}
