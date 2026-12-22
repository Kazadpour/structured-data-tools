import { samplesA } from '../lib/samples';
import React, { useState } from 'react';
import { Tree } from './Tree';
import { getStrings } from '../lib/i18n';

type Mode = 'json' | 'xml';

const { json: sampleJson, xml: sampleXml } = samplesA;

export default function Minifier({ locale }: { locale?: 'en' | 'fr' }) {
  const s = getStrings(locale);
  const [mode, setMode] = useState<Mode>('json');
  const [input, setInput] = useState<string>(sampleJson);
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [showObject, setShowObject] = useState<boolean>(false);

  function run() {
    try {
      setError('');
      if (mode === 'json') {
        const obj = JSON.parse(input);
        setOutput(JSON.stringify(obj));
      } else {
        // Collapse whitespace between tags while preserving text/attributes
        const trimmed = input.replace(/>\s+</g, '><').trim();
        setOutput(trimmed);
      }
    } catch (e: any) {
      setOutput('');
      setError(e?.message || 'Minify failed');
    }
  }

  function loadSample() {
    const s = mode === 'json' ? sampleJson : sampleXml;
    setInput(s); setOutput(''); setError('');
  }

  function onMode(m: Mode) {
    setMode(m);
    setInput(m === 'json' ? sampleJson : sampleXml);
    setOutput(''); setError('');
  }

  return (
    <div style={{ padding: 24 }}>
      <div className="format-selector">
        <div className="format-tabs" role="tablist">
          <button className={"format-tab" + (mode === 'json' ? ' active' : '')} onClick={() => onMode('json')}>JSON Minifier</button>
          <button className={"format-tab" + (mode === 'xml' ? ' active' : '')} onClick={() => onMode('xml')}>XML Minifier</button>
        </div>
      </div>

      <div className="input-group" style={{ marginTop: 16 }}>
          <label htmlFor="min-input">{s.input}</label>
        <textarea id="min-input" style={{ minHeight: 160 }} value={input} onChange={(e) => setInput(e.target.value)} />
      </div>

      <div className="button-group">
        <button className="btn-primary" onClick={run}>{mode === 'json' ? s.jsonMinifier : s.xmlMinifier}</button>
        <button className="btn-success" onClick={loadSample}>{s.loadSample}</button>
        <button className="btn-secondary" onClick={() => copyText(output)} disabled={!output}>{s.copyOutput}</button>
        <button className="btn-secondary" onClick={() => download(output, mode)} disabled={!output}>{s.downloadOutput}</button>
      </div>

      {error && <div role="status" aria-live="polite" style={{ marginTop: 12, color: '#ffb3b3' }}>{s.error}: {error}</div>}
      {output && (
        <div className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3>Output</h3>
          {mode === 'json' && (
            <div style={{ marginBottom: 8 }}>
              <button className="btn-secondary" onClick={() => setShowObject((s) => !s)}>
                {showObject ? 'Hide Object View' : 'Show Object View'}
              </button>
            </div>
          )}
          {showObject && mode === 'json' ? (
            (() => { try { const obj = JSON.parse(output); return <Tree data={obj} locale={locale} />; } catch { return <pre style={{ whiteSpace: 'pre-wrap' }}>{output}</pre>; } })()
          ) : (
            <pre style={{ whiteSpace: 'pre-wrap' }}>{output}</pre>
          )}
        </div>
      )}
    </div>
  );
}

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); alert('Copied'); } catch {}
}

function download(text: string, mode: Mode) {
  try {
    const isJson = mode === 'json';
    const name = isJson ? 'output.json' : 'output.xml';
    const type = isJson ? 'application/json;charset=utf-8' : 'application/xml;charset=utf-8';
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  } catch {}
}
