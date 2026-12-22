import { sampleCsv } from '../lib/samples';
import React, { useState } from 'react';
// dynamic import PapaParse when converting
import { Tree } from './Tree';
import { getStrings } from '../lib/i18n';

type Mode = 'csv-to-json' | 'csv-to-xml';



export default function CsvConverters({ locale }: { locale?: 'en' | 'fr' }) {
  const s = getStrings(locale);
  const [mode, setMode] = useState<Mode>('csv-to-json');
  const [input, setInput] = useState<string>(sampleCsv);
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [root, setRoot] = useState<string>('items');
  const [item, setItem] = useState<string>('item');
  const [showObject, setShowObject] = useState<boolean>(false);

  async function convert() {
    try {
      setError('');
      const Papa = (await import('papaparse')).default;
      const res = Papa.parse(input.trim(), { header: true, skipEmptyLines: true });
      if (res.errors && res.errors.length) throw new Error(res.errors[0].message);
      const rows = res.data as any[];
      if (mode === 'csv-to-json') {
        setOutput(JSON.stringify(rows, null, 2));
      } else {
        const xml = rowsToXml(rows, root, item);
        setOutput(xml);
      }
    } catch (e: any) {
      setOutput('');
      setError(e?.message || 'Conversion failed');
    }
  }

  function loadSample() {
    setInput(sampleCsv);
    setOutput('');
    setError('');
  }

  return (
    <div style={{ padding: 24 }}>
      <div className="format-selector">
        <div className="format-tabs" role="tablist">
          <button className={"format-tab" + (mode === 'csv-to-json' ? ' active' : '')} onClick={() => setMode('csv-to-json')}>CSV → JSON</button>
          <button className={"format-tab" + (mode === 'csv-to-xml' ? ' active' : '')} onClick={() => setMode('csv-to-xml')}>CSV → XML</button>
        </div>
      </div>

      {mode === 'csv-to-xml' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
          <label>{s.root}:</label>
          <input value={root} onChange={(e) => setRoot(e.target.value)} />
          <label>{s.item}:</label>
          <input value={item} onChange={(e) => setItem(e.target.value)} />
        </div>
      )}

      <div className="input-group" style={{ marginTop: 16 }}>
        <label htmlFor="csv-input">{s.csvInput}</label>
        <textarea id="csv-input" style={{ minHeight: 160 }} value={input} onChange={(e) => setInput(e.target.value)} />
      </div>

      <div className="button-group">
        <button className="btn-primary" onClick={convert}>{s.convert}</button>
        <button className="btn-success" onClick={loadSample}>{s.loadSample}</button>
        <button className="btn-secondary" onClick={() => copyText(output)} disabled={!output}>{s.copyOutput}</button>
        <button className="btn-secondary" onClick={() => download(output, mode)} disabled={!output}>{s.downloadOutput}</button>
      </div>

      {error && <div role="status" aria-live="polite" style={{ marginTop: 12, color: '#ffb3b3' }}>{s.error}: {error}</div>}
      {output && (
        <div className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3>Output</h3>
          {mode === 'csv-to-json' && (
            <div style={{ marginBottom: 8 }}>
              <button className="btn-secondary" onClick={() => setShowObject((s) => !s)}>
                {showObject ? 'Hide Object View' : 'Show Object View'}
              </button>
            </div>
          )}
          {showObject && mode === 'csv-to-json' ? (
            (() => { try { const obj = JSON.parse(output); return <Tree data={obj} locale={locale} />; } catch { return <pre style={{ whiteSpace: 'pre-wrap' }}>{output}</pre>; } })()
          ) : (
            <pre style={{ whiteSpace: 'pre-wrap' }}>{output}</pre>
          )}
        </div>
      )}
    </div>
  );
}

function rowsToXml(rows: any[], root: string, item: string): string {
  function esc(v: any) {
    return String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
  const items = rows
    .map((row) => {
      const fields = Object.entries(row)
        .map(([k, v]) => `<${k}>${esc(v ?? '')}</${k}>`)
        .join('');
      return `<${item}>${fields}</${item}>`;
    })
    .join('');
  return `<${root}>${items}</${root}>`;
}

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); alert('Copied'); } catch {}
}

function download(text: string, mode: Mode) {
  try {
    const isJson = mode === 'csv-to-json';
    const name = isJson ? 'output.json' : 'output.xml';
    const type = isJson ? 'application/json;charset=utf-8' : 'application/xml;charset=utf-8';
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  } catch {}
}
