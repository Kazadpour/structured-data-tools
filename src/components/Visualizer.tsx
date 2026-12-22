import { samplesA as samples } from '../lib/samples';
import { parseXml } from '../lib/xml.mjs';
import React, { useEffect, useState } from 'react';
import { Tree } from './Tree';
import { getStrings } from '../lib/i18n';

type Format = 'json' | 'xml' | 'yaml';



export default function Visualizer({ locale }: { locale?: 'en' | 'fr' }) {
  const s = getStrings(locale);
  const [format, setFormat] = useState<Format>('json');
  const [input, setInput] = useState<string>(samples.json);
  const [error, setError] = useState<string>('');
  const [parsed, setParsed] = useState<any>(null);
  const [showTree, setShowTree] = useState<boolean>(false);
  const treeViewRef = React.useRef<HTMLDivElement | null>(null);
  const jsonViewRef = React.useRef<HTMLDivElement | null>(null);

  function expandAllIn(container: HTMLDivElement | null) {
    if (!container) return;
    container.querySelectorAll('.collapsible').forEach((el) => el.classList.remove('collapsed'));
    container.querySelectorAll('.collapsible-content').forEach((el) => el.classList.remove('hidden'));
    container.querySelectorAll('.closer').forEach((el) => ((el as HTMLElement).style.display = 'block'));
    container.querySelectorAll('.closer-preview').forEach((el) => ((el as HTMLElement).style.display = 'none'));
  }
  function collapseAllIn(container: HTMLDivElement | null) {
    if (!container) return;
    container.querySelectorAll('.collapsible').forEach((el) => el.classList.add('collapsed'));
    container.querySelectorAll('.collapsible-content').forEach((el) => el.classList.add('hidden'));
    container.querySelectorAll('.closer').forEach((el) => ((el as HTMLElement).style.display = 'none'));
    container.querySelectorAll('.closer-preview').forEach((el) => ((el as HTMLElement).style.display = 'inline'));
  }

  // Persist last used format
  useEffect(() => {
    try {
      const saved = localStorage.getItem('of_viz_format') as Format | null;
      if (saved && ['json','xml','yaml'].includes(saved)) {
        setFormat(saved);
        setInput(samples[saved]);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try { localStorage.setItem('of_viz_format', format); } catch {}
  }, [format]);

  async function parse() {
    try {
      setError('');
      let out: any;
      if (format === 'json') out = JSON.parse(input);
      else if (format === 'yaml') {
        const mod = await import('js-yaml');
        out = (mod.default || (mod as any)).load(input);
      } else {
        out = await parseXml(input);
      }
      setParsed(out);
    } catch (e: any) {
      setParsed(null);
      setError(e?.message || 'Failed to parse');
    }
  }

  function loadSample() {
    setInput(samples[format]); setParsed(null); setError('');
  }

  return (
    <div style={{ padding: 24 }}>
      <div className="format-selector">
        <div className="format-tabs" role="tablist">
          {(['json','xml','yaml'] as Format[]).map((f) => (
            <button key={f} className={"format-tab" + (format === f ? ' active' : '')} onClick={() => { setFormat(f); setInput(samples[f]); setParsed(null); setError(''); }}>{f.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div className="input-group" style={{ marginTop: 16 }}>
        <label htmlFor="viz-input">{s.input}</label>
        <textarea id="viz-input" style={{ minHeight: 160 }} value={input} onChange={(e) => setInput(e.target.value)} />
      </div>

      <div className="button-group">
        <button className="btn-primary" onClick={parse}>{s.visualize}</button>
        <button className="btn-success" onClick={loadSample}>{s.loadSample}</button>
        <button className="btn-secondary" onClick={() => setShowTree((st) => !st)} disabled={!parsed}>{showTree ? s.hideTree : s.showTree}</button>
      </div>

      {error && <div role="status" aria-live="polite" style={{ marginTop: 12, color: '#ffb3b3' }}>{s.error}: {error}</div>}

      {parsed != null && showTree && (
        <div ref={treeViewRef} className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3>{s.treeView}</h3>
          <div className="button-group" style={{ marginBottom: 8 }}>
            <button className="btn-secondary" onClick={() => expandAllIn(treeViewRef.current)}>{s.expandAll}</button>
            <button className="btn-secondary" onClick={() => collapseAllIn(treeViewRef.current)}>{s.collapseAll}</button>
          </div>
          <Tree data={parsed} />
        </div>
      )}
      {parsed != null && (
        <div ref={jsonViewRef} className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3>{s.jsonOutput}</h3>
          <div className="button-group" style={{ marginBottom: 8 }}>
            <button className="btn-secondary" onClick={() => expandAllIn(jsonViewRef.current)}>{s.expandAll}</button>
            <button className="btn-secondary" onClick={() => collapseAllIn(jsonViewRef.current)}>{s.collapseAll}</button>
          </div>
          <Tree data={parsed} />
        </div>
      )}
    </div>
  );
}

// no extra helpers
