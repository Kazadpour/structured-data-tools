import { samplesA } from '../lib/samples';
import React, { useMemo, useState } from 'react';
// dynamic import yaml when converting
import { Tree } from './Tree';
import { getStrings } from '../lib/i18n';

type Direction = 'json-to-yaml' | 'yaml-to-json';

const { json: sampleJson, yaml: sampleYaml } = samplesA;

export default function JsonYamlConverter({ locale }: { locale?: 'en' | 'fr' }) {
  const s = getStrings(locale);
  const [dir, setDir] = useState<Direction>('json-to-yaml');
  const [input, setInput] = useState<string>(sampleJson);
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [showObject, setShowObject] = useState<boolean>(false);

  function swap() {
    const next: Direction = dir === 'json-to-yaml' ? 'yaml-to-json' : 'json-to-yaml';
    setDir(next);
    setInput(next === 'json-to-yaml' ? sampleJson : sampleYaml);
    setOutput('');
    setError('');
  }

  async function convert() {
    try {
      setError('');
      if (dir === 'json-to-yaml') {
        const obj = JSON.parse(input);
        const mod = await import('js-yaml');
        const y = (mod.default || (mod as any)).dump(obj, { noRefs: true, lineWidth: 120 });
        setOutput(y);
      } else {
        const mod = await import('js-yaml');
        const obj = (mod.default || (mod as any)).load(input);
        const j = JSON.stringify(obj, null, 2);
        setOutput(j);
      }
    } catch (e: any) {
      setOutput('');
      setError(e?.message || 'Conversion failed');
    }
  }

  function loadSample() {
    setInput(dir === 'json-to-yaml' ? sampleJson : sampleYaml);
    setOutput('');
    setError('');
  }

  function download() {
    if (!output) return;
    const isYaml = dir === 'json-to-yaml';
    const name = isYaml ? 'output.yaml' : 'output.json';
    const mime = isYaml ? 'text/yaml;charset=utf-8' : 'application/json;charset=utf-8';
    downloadText(output, name, mime);
  }

  return (
    <div style={{ padding: 24 }}>
      <div className="format-selector">
        <div className="format-tabs" role="tablist">
          <button className={"format-tab" + (dir === 'json-to-yaml' ? ' active' : '')} onClick={() => setDir('json-to-yaml')}>JSON → YAML</button>
          <button className={"format-tab" + (dir === 'yaml-to-json' ? ' active' : '')} onClick={() => setDir('yaml-to-json')}>YAML → JSON</button>
        </div>
      </div>

      <div className="input-group" style={{ marginTop: 16 }}>
        <label htmlFor="jy-input">{s.input}</label>
        <textarea id="jy-input" style={{ minHeight: 160 }} value={input} onChange={(e) => setInput(e.target.value)} />
      </div>

      <div className="button-group">
        <button className="btn-primary" onClick={convert}>{s.convert}</button>
        <button className="btn-secondary" onClick={swap}>{s.swap}</button>
        <button className="btn-success" onClick={loadSample}>{s.loadSample}</button>
        <button className="btn-secondary" onClick={() => copyText(output)} disabled={!output}>{s.copyOutput}</button>
        <button className="btn-secondary" onClick={download} disabled={!output}>{s.downloadOutput}</button>
      </div>

      {error && <div role="status" aria-live="polite" style={{ marginTop: 12, color: '#ffb3b3' }}>{s.error}: {error}</div>}

      {output && (
        <div className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3>Output</h3>
          {(dir === 'yaml-to-json') && (
            <div style={{ marginBottom: 8 }}>
              <button className="btn-secondary" onClick={() => setShowObject((s) => !s)}>
                {showObject ? 'Hide Object View' : 'Show Object View'}
              </button>
            </div>
          )}
          {showObject && dir === 'yaml-to-json' ? (
            (() => {
              try { const obj = JSON.parse(output); return <Tree data={obj} locale={locale} />; } catch { return <pre style={{ whiteSpace: 'pre-wrap' }}>{output}</pre>; }
            })()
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

function downloadText(text: string, name: string, type: string) {
  try {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  } catch {}
}
