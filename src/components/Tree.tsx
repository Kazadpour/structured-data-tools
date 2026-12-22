import React, { memo, useState } from 'react';
import { getStrings, type Locale } from '../lib/i18n';

const batchSize = 100;
type Props = { data: unknown; locale?: Locale; controls?: boolean };
type Branch = Props & { level: number; label?: string; expanded?: boolean };

const Node = memo(function Node({ data, level, label, expanded, locale }: Branch) {
  const [open, setOpen] = useState(expanded ?? level < 2);
  const [limit, setLimit] = useState(batchSize);
  const style = { marginLeft: 12 + level * 12 };
  const key = label !== undefined && <span className="data-key">{label}: </span>;
  const item = { role: 'treeitem', 'aria-level': level + 1, tabIndex: 0, style };

  if (data === null || typeof data !== 'object') {
    return (
      <div {...item}>
        {key}<span className={'data-' + (data === null ? 'null' : typeof data)}>
          {typeof data === 'string' ? JSON.stringify(data) : String(data)}
        </span>
      </div>
    );
  }

  const array = Array.isArray(data);
  const keys = open && !array ? Object.keys(data) : [];
  const count = array ? data.length : keys.length;
  const end = Math.min(limit, count);
  const close = array ? ']' : '}';
  const toggle = () => setOpen(value => !value);
  const onKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowLeft': setOpen(false); break;
      case 'ArrowRight': setOpen(true); break;
      case 'Enter': case ' ': toggle(); break;
      default: return;
    }
    event.preventDefault();
  };

  return (
    <div>
      <div {...item} className="collapsible" aria-expanded={open} onClick={toggle} onKeyDown={onKeyDown}>
        {key}{array ? '[' : '{'}{!open && ' … ' + close}
      </div>
      {open && <>
        <div role="group">
          {Array.from({ length: end }, (_, index) => {
            const name = array ? String(index) : keys[index];
            return <Node key={name} label={array ? undefined : name}
              data={(data as Record<string, unknown>)[name]} level={level + 1} locale={locale}
              expanded={expanded ?? (count > batchSize ? false : undefined)} />;
          })}
          {end < count && <button className="btn-secondary" style={style}
            onClick={() => setLimit(n => n + batchSize)}>
            {locale === 'fr' ? 'Afficher la suite' : 'Show more'} ({end}/{count})
          </button>}
        </div>
        <div className="closer" style={style}>{close}</div>
      </>}
    </div>
  );
});

export function Tree({ data, locale, controls }: Props) {
  const [mode, setMode] = useState<{ revision: number; expanded?: boolean }>({ revision: 0 });
  const change = (expanded: boolean) => setMode(prev => ({ revision: prev.revision + 1, expanded }));
  const s = getStrings(locale);
  return (
    <>
      {controls && <div className="button-group">
        <button className="btn-secondary" onClick={() => change(true)}>{s.expandAll}</button>
        <button className="btn-secondary" onClick={() => change(false)}>{s.collapseAll}</button>
      </div>}
      <div role="tree" aria-label={s.treeView}>
        <Node key={mode.revision} level={0} data={data} expanded={mode.expanded} locale={locale} />
      </div>
    </>
  );
}
