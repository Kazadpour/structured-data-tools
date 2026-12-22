import { samplesA, samplesB } from '../lib/samples';
import { parseXml } from '../lib/xml.mjs';
import React, { useEffect, useState } from 'react';
import { getStrings } from '../lib/i18n';
// dynamic imports when comparing

type Format = 'json' | 'xml' | 'yaml';



export default function Compare({ locale }: { locale?: 'en' | 'fr' }) {
  const s = getStrings(locale);
  const [format, setFormat] = useState<Format>('json');
  const [left, setLeft] = useState<string>(samplesA.json);
  const [right, setRight] = useState<string>(samplesB.json);
  const [error, setError] = useState<string>('');
  const [diff, setDiff] = useState<DiffNode | null>(null);

  // Persist last used format
  useEffect(() => {
    try {
      const saved = localStorage.getItem('of_compare_format') as Format | null;
      if (saved && ['json','xml','yaml'].includes(saved)) {
        setFormat(saved);
        setLeft(samplesA[saved]);
        setRight(samplesB[saved]);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try { localStorage.setItem('of_compare_format', format); } catch {}
  }, [format]);

async function run() {
  try {
    setError('');
    const a = await parse(format, left);
    const b = await parse(format, right);
    const d = diffValues(a, b);
    setDiff(d);
  } catch (e: any) {
    setDiff(null);
    setError(e?.message || 'Compare failed');
  }
}

  function loadSamples() {
    setLeft(samplesA[format]);
    setRight(samplesB[format]);
    setDiff(null); setError('');
  }

  return (
    <div style={{ padding: 24 }}>
      <div className="format-selector">
        <div className="format-tabs" role="tablist">
          {(['json','xml','yaml'] as Format[]).map((f) => (
            <button key={f} className={"format-tab" + (format === f ? ' active' : '')} onClick={() => { setFormat(f); setLeft(samplesA[f]); setRight(samplesB[f]); setDiff(null); setError(''); }}>{f.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
        <div className="input-group">
          <label htmlFor="left">{s.left}</label>
          <textarea id="left" style={{ minHeight: 160 }} value={left} onChange={(e) => setLeft(e.target.value)} />
        </div>
        <div className="input-group">
          <label htmlFor="right">{s.right}</label>
          <textarea id="right" style={{ minHeight: 160 }} value={right} onChange={(e) => setRight(e.target.value)} />
        </div>
      </div>

      <div className="button-group">
        <button className="btn-primary" onClick={run}>{s.compare}</button>
        <button className="btn-success" onClick={loadSamples}>{s.loadSamples}</button>
        <button className="btn-secondary" onClick={() => copyText(JSON.stringify(diff, null, 2))} disabled={!diff}>{s.copyDiff}</button>
        <button className="btn-secondary" onClick={() => download(JSON.stringify(diff, null, 2), 'diff.json')} disabled={!diff}>{s.downloadDiff}</button>
      </div>

      {error && <div role="status" aria-live="polite" style={{ marginTop: 12, color: '#ffb3b3' }}>{s.error}: {error}</div>}

      {diff && (
        <div className="data-viewer" style={{ padding: 16, marginTop: 16 }}>
          <h3>Differences</h3>
          <CollapsibleDiffTree node={diff} path="root" labels={s} />
        </div>
      )}
  </div>
  );
}

type DiffStatus = 'same' | 'added' | 'removed' | 'changed';
type DiffNode = { status: DiffStatus; value?: any; left?: any; right?: any; children?: Record<string, DiffNode> | DiffNode[] };

async function parse(fmt: Format, text: string): Promise<any> {
  if (fmt === 'json') return JSON.parse(text);
  if (fmt === 'yaml') {
    const mod = await import('js-yaml');
    return (mod.default || (mod as any)).load(text);
  }
  return parseXml(text);
}

function isObject(x: any) { return x && typeof x === 'object' && !Array.isArray(x); }

function diffValues(a: any, b: any): DiffNode {
  if (a === b) return { status: 'same', value: a };
  if (Array.isArray(a) && Array.isArray(b)) {
    const len = Math.max(a.length, b.length);
    const children: DiffNode[] = [];
    for (let i = 0; i < len; i++) {
      if (i >= a.length) children.push({ status: 'added', value: b[i] });
      else if (i >= b.length) children.push({ status: 'removed', value: a[i] });
      else children.push(diffValues(a[i], b[i]));
    }
    const same = children.every((c) => c.status === 'same');
    return { status: same ? 'same' : 'changed', children };
  }
  if (isObject(a) && isObject(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    const children: Record<string, DiffNode> = {};
    let allSame = true;
    for (const k of keys) {
      if (!(k in a)) { children[k] = { status: 'added', value: b[k] }; allSame = false; continue; }
      if (!(k in b)) { children[k] = { status: 'removed', value: a[k] }; allSame = false; continue; }
      const child = diffValues(a[k], b[k]);
      children[k] = child;
      if (child.status !== 'same') allSame = false;
    }
    return { status: allSame ? 'same' : 'changed', children };
  }
  return { status: 'changed', left: a, right: b };
}

function Badge({ status }: { status: DiffStatus }) {
  const map: Record<DiffStatus, string> = {
    same: 'rgba(255,255,255,0.2)',
    added: '#198754',
    removed: '#dc3545',
    changed: '#ffc107'
  };
  const label: Record<DiffStatus, string> = { same: 'same', added: 'added', removed: 'removed', changed: 'changed' };
  return <span style={{ background: map[status], padding: '2px 6px', borderRadius: 6, fontSize: '0.8rem', marginRight: 6 }}>{label[status]}</span>;
}

function CollapsibleDiffTree({ node, path, labels }: { node: DiffNode; path: string; labels: ReturnType<typeof getStrings> }) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggle = (p: string, expand?: boolean) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      const isCol = next.has(p);
      if (expand === true) next.delete(p);
      else if (expand === false) next.add(p);
      else if (isCol) next.delete(p); else next.add(p);
      return next;
    });
  };

  function Node({ n, p, level }: { n: DiffNode; p: string; level: number }) {
    const pad = { paddingLeft: 12 + level * 12 } as const;
    const isGroup = n.children != null;
    const isArray = Array.isArray(n.children);
    const isCollapsed = collapsed.has(p);
    const arrow = isGroup ? (isCollapsed ? '▶' : '▼') : '•';
    const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
      if (e.key === 'ArrowLeft') toggle(p, false);
      else if (e.key === 'ArrowRight') toggle(p, true);
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (isGroup) toggle(p); }
    };

    if (!isGroup) {
      if ('left' in n || 'right' in n) {
        return (
          <div style={pad} role="treeitem" tabIndex={0} onKeyDown={onKeyDown}>
            <Badge status={n.status} /> {p}: {JSON.stringify(n.left)} → {JSON.stringify(n.right)}
          </div>
        );
      }
      return <div style={pad} role="treeitem" tabIndex={0} onKeyDown={onKeyDown}><Badge status={n.status} /> {p}: {JSON.stringify(n.value)}</div>;
    }
    return (
      <div>
        <div style={pad} role="treeitem" aria-expanded={!isCollapsed} tabIndex={0} onKeyDown={onKeyDown} onClick={() => toggle(p)}>
          <span aria-hidden="true" style={{ marginRight: 6 }}>{arrow}</span>
          <Badge status={n.status} /> {p} {isArray ? '[' : '{'}
        </div>
        {!isCollapsed && (
          <div role="group">
            {isArray
              ? (n.children as DiffNode[]).map((c, i) => (
                  <Node key={i} n={c} p={`${p}[${i}]`} level={level + 1} />
                ))
              : Object.entries(n.children as Record<string, DiffNode>).map(([k, v]) => (
                  <Node key={k} n={v} p={`${p}.${k}`} level={level + 1} />
                ))}
            <div style={{ paddingLeft: 12 + (level + 1) * 12, opacity: 0.8 }}>{isArray ? ']' : '}'}</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div role="tree" aria-label="Diff tree">
      <div className="button-group" style={{ marginBottom: 8 }}>
        <button className="btn-secondary" onClick={() => setCollapsed(new Set())}>{labels.expandAll}</button>
        <button className="btn-secondary" onClick={() => {
          const all = new Set<string>();
          const walk = (n: DiffNode, p: string) => {
            if (n && n.children != null) {
              all.add(p);
              if (Array.isArray(n.children)) (n.children as DiffNode[]).forEach((c, i) => walk(c, `${p}[${i}]`));
              else Object.entries(n.children as Record<string, DiffNode>).forEach(([k, v]) => walk(v, `${p}.${k}`));
            }
          };
          walk(node, path);
          setCollapsed(all);
        }}>{labels.collapseAll}</button>
      </div>
      <Node n={node} p={path} level={0} />
    </div>
  );
}

async function copyText(text: string) { try { await navigator.clipboard.writeText(text); alert('Copied'); } catch {} }
function download(text: string, name: string) {
  try { const blob = new Blob([text], { type: 'application/json;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); } catch {}
}
