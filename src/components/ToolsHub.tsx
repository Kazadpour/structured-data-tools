import { samplesA, sampleCsv } from '../lib/samples';
import { parseXml } from '../lib/xml.mjs';
import React, { useRef, useState } from 'react';
import { formatJson } from '../lib/format.mjs';
// Heavy libs are dynamically imported when needed
import { Tree } from './Tree';
import { getStrings } from '../lib/i18n';

type Format = 'json' | 'xml' | 'yaml' | 'csv';

const samples = { ...samplesA, csv: sampleCsv };

async function tryParse(format: Exclude<Format, 'json'>, input: string): Promise<any> {
  switch (format) {
    case 'xml': {
      return parseXml(input);
    }
    case 'yaml': {
      const mod = await import('js-yaml');
      return mod.default ? mod.default.load(input) : (mod as any).load(input);
    }
    case 'csv': {
      const Papa = (await import('papaparse')).default;
      const res = Papa.parse(input.trim(), { header: true, skipEmptyLines: true });
      if (res.errors && res.errors.length) throw new Error(res.errors[0].message);
      return res.data;
    }
  }
}

export default function ToolsHub({ locale }: { locale?: 'en' | 'fr' }) {
  const s = getStrings(locale);
  const [format, setFormat] = useState<Format>('json');
  const [input, setInput] = useState<string>(samples.json);
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<{ text: string; data?: unknown }>();
  const pretty = result?.text ?? '';
  const parsed = result?.data;
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showTree, setShowTree] = useState<boolean>(false);
  const treeViewRef = useRef<HTMLDivElement | null>(null);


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

  function onChangeFormat(next: Format) {
    setFormat(next);
    setInput(samples[next]);
    setResult(undefined);
    setError('');
    setFileName("");
    setFileSize("");
  }

  async function parseNow() {
    try {
      setError('');
      if (format === 'json') {
        const { text, treeSafe } = formatJson(input);
        setResult({ text, data: treeSafe ? JSON.parse(text) : undefined });
      } else {
        const data = await tryParse(format, input);
        setResult({ text: JSON.stringify(data, null, 2), data });
      }
    } catch (e: any) {
      setResult(undefined);
      setError(e?.message || 'Failed to parse input.');
    }
  }

  function clearAll() {
    setInput('');
    setResult(undefined);
    setError('');
    setFileName("");
    setFileSize("");
  }

  function loadSample() {
    setInput(samples[format]);
    setResult(undefined);
    setError('');
  }

  return (
    <div style={{ padding: 24 }}>
      {/* File Upload Drop Zone */}
      <div className="file-upload-section">
        <div
          className="file-drop-zone"
          role="button"
          tabIndex={0}
          aria-label="Upload file by dragging and dropping or clicking to browse"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.classList.add('drag-over');
          }}
          onDragLeave={(e) => e.currentTarget.classList.remove('drag-over')}
          onDrop={async (e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('drag-over');
            const file = e.dataTransfer?.files?.[0];
            if (!file) return;
            const text = await file.text();
            const fmt = detectFormatFromName(file.name) || format;
            setFormat(fmt);
            setInput(text);
            setResult(undefined);
            setError('');
            setFileName(file.name);
            setFileSize(readableSize(file.size));
          }}
        >
          <div className="drop-zone-content">
            <div className="drop-zone-icon" aria-hidden="true">📄</div>
            <h3>Drag & Drop Files Here</h3>
            <p>Or click to browse files</p>
            <div className="supported-formats" role="list" aria-label="Supported file formats">
              <span className="format-badge" role="listitem">JSON</span>
              <span className="format-badge" role="listitem">XML</span>
              <span className="format-badge" role="listitem">YAML</span>
              <span className="format-badge" role="listitem">CSV</span>
              <span className="format-badge" role="listitem">TXT</span>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.xml,.yaml,.yml,.csv,.txt"
            style={{ display: 'none' }}
            aria-label="Select file to upload"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const text = await f.text();
              const fmt = detectFormatFromName(f.name) || format;
              setFormat(fmt);
              setInput(text);
              setResult(undefined);
              setError('');
              setFileName(f.name);
              setFileSize(readableSize(f.size));
            }}
          />
        </div>
        {fileName && (
          <div className="file-info" style={{ display: 'block' }}>
            <div className="file-details">
              <span className="file-name">{fileName}</span>
              <span className="file-size">{fileSize}</span>
              <button className="remove-file-btn" onClick={() => { setFileName(''); setFileSize(''); }}>×</button>
            </div>
          </div>
        )}
      </div>
      <div className="format-selector">
        <div className="format-tabs" role="tablist" aria-label="Format tabs">
          {(['json', 'xml', 'yaml', 'csv'] as Format[]).map((f) => (
            <button
              key={f}
              className={"format-tab" + (format === f ? ' active' : '')}
              data-format={f}
              role="tab"
              aria-selected={format === f}
              onClick={() => onChangeFormat(f)}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="input-group" style={{ marginTop: 16 }}>
        <label htmlFor="dataInput">{s.input}:</label>
        {format === 'json' && <p>{locale === 'fr'
          ? "JSON, clés ASCII sans guillemets, chaînes entre apostrophes et virgules finales. Aucune expression."
          : "JSON also accepts unquoted ASCII identifier keys, single-quoted strings and trailing commas. No expressions."}</p>}
        <textarea
          spellCheck={false}
          autoComplete="off"
          id="dataInput"
          placeholder="Paste or type your data here"
          value={input}
          onChange={(e) => { setInput(e.target.value); setResult(undefined); setError(''); }}
          style={{ minHeight: 160 }}
        />
      </div>

      <div className="button-group">
        <button className="btn-primary" onClick={parseNow}>{s.parse}</button>
        <button className="btn-secondary" onClick={clearAll}>{s.clear}</button>
        <button className="btn-success" onClick={loadSample}>{s.loadSample}</button>
        <button className="btn-secondary" onClick={() => copyOutput(pretty)} disabled={!pretty}>{s.copyOutput}</button>
        <button className="btn-secondary" onClick={() => downloadOutput(pretty, fileName || `output-${format}.json`)} disabled={!pretty}>{s.downloadJson}</button>
        <button className="btn-secondary" onClick={() => setShowTree((st) => !st)} disabled={parsed === undefined}>
          {showTree ? s.hideTree : s.showTree}
        </button>
      </div>

      {error && (
        <div role="status" aria-live="polite" style={{ marginTop: 12, color: '#ffb3b3' }}>{s.error}: {error}</div>
      )}

      {parsed !== undefined && showTree && (
        <div ref={treeViewRef} className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3 style={{ marginBottom: 8 }}>{s.treeView}</h3>
          <div className="button-group" style={{ marginBottom: 8 }}>
            <button className="btn-secondary" onClick={() => expandAllIn(treeViewRef.current)}>{s.expandAll}</button>
            <button className="btn-secondary" onClick={() => collapseAllIn(treeViewRef.current)}>{s.collapseAll}</button>
          </div>
          <Tree data={parsed} />
        </div>
      )}
      {pretty && (
        <div className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3>{s.jsonOutput}</h3>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{pretty}</pre>
        </div>
      )}
    </div>
  );
}

function detectFormatFromName(name: string): Format | null {
  const ext = name.split('.').pop()?.toLowerCase();
  if (!ext) return null;
  if (ext === 'json') return 'json';
  if (ext === 'xml') return 'xml';
  if (ext === 'yaml' || ext === 'yml') return 'yaml';
  if (ext === 'csv') return 'csv';
  return null;
}

function readableSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0; let size = bytes;
  while (size >= 1024 && i < units.length - 1) { size /= 1024; i++; }
  return `${size.toFixed(1)} ${units[i]}`;
}

async function copyOutput(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    alert('Copied to clipboard');
  } catch {
    alert('Copy failed');
  }
}

function downloadOutput(text: string, name: string) {
  try {
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name.endsWith('.json') ? name : `${name}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch {}
}
