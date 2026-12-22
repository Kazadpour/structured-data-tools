// Keep the formatter, comparison tool and visualizer on the same XML mapping.
export async function parseXml(text) {
  const { XMLParser } = await import('fast-xml-parser');
  return new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' }).parse(text);
}
