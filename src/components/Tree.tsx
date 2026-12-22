import React, { useEffect, useRef, memo } from 'react';

export function Tree({ data }: { data: any }) {
  // No React state for collapsed nodes — toggle CSS classes directly to avoid rerenders
  useEffect(() => { /* reset handled by DOM classes per render */ }, [data]);

  function ValueSpan({ value }: { value: any }) {
    if (value === null) return <span className="data-null">null</span>;
    const t = typeof value;
    if (t === 'string') return <span className="data-string">"{value}"</span>;
    if (t === 'number') return <span className="data-number">{String(value)}</span>;
    if (t === 'boolean') return <span className="data-boolean">{String(value)}</span>;
    return <span>{String(value)}</span>;
  }

  type NodeProps = { value: any; path: string; level: number; label?: string; isCollapsed: boolean; onToggle: (path: string, expand?: boolean) => void };

  const NodeComponent = memo(function Node({ value, path, level, label }: { value: any; path: string; level: number; label?: string }) {
    const isLeaf = value === null || typeof value !== 'object';
    const isArray = Array.isArray(value);

    if (isLeaf) {
      return (
        <div role="treeitem" aria-level={level + 1} tabIndex={0} style={{ marginLeft: 12 + level * 12 }}>
          {label && (<><span className="data-key">{label}</span><span>: </span></>)}
          <ValueSpan value={value} />
        </div>
      );
    }
    const headerRef = useRef<HTMLDivElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);
    const previewRef = useRef<HTMLSpanElement | null>(null);
    const closerRef = useRef<HTMLDivElement | null>(null);
    const labelRef = useRef<HTMLSpanElement | null>(null);
    const labelWidthRef = useRef<number>(0);

    const collapse = () => {
      if (headerRef.current) headerRef.current.classList.add('collapsed');
      if (contentRef.current) contentRef.current.classList.add('hidden');
      if (previewRef.current) previewRef.current.style.display = 'inline';
      if (closerRef.current) closerRef.current.style.display = 'none';
    };
    const expand = () => {
      if (headerRef.current) headerRef.current.classList.remove('collapsed');
      if (contentRef.current) contentRef.current.classList.remove('hidden');
      if (previewRef.current) previewRef.current.style.display = 'none';
      if (closerRef.current) closerRef.current.style.display = 'block';
    };
    const toggle = () => {
      if (!headerRef.current || !contentRef.current) return;
      if (headerRef.current.classList.contains('collapsed')) expand(); else collapse();
    };

    const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
      if (e.key === 'ArrowLeft') collapse();
      else if (e.key === 'ArrowRight') expand();
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    };

    // Measure label width to horizontally align closer with opener
    const measure = () => {
      try {
        const w = labelRef.current ? labelRef.current.offsetWidth : 0;
        labelWidthRef.current = w;
        if (closerRef.current) closerRef.current.style.paddingLeft = w + 'px';
      } catch {}
    };
    useEffect(() => {
      measure();
      const onResize = () => measure();
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }, [label]);

    return (
      <div>
        <div
          ref={headerRef}
          className={"collapsible"}
          style={{ marginLeft: 12 + level * 12 }}
          role="treeitem"
          aria-expanded={true}
          aria-level={level + 1}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onClick={toggle}
        >
          {label && (
            <>
              <span ref={labelRef} className="data-key">{label}: </span>
            </>
          )}
          <span>{isArray ? '[' : '{'}</span>
          <span className="closer-preview" ref={previewRef} style={{ display: 'none' }}> … {isArray ? ']' : '}'}</span>
        </div>
        <div ref={contentRef} className={`collapsible-content ${isArray ? 'data-array' : 'data-object'}`}>
          {isArray
            ? (value as any[]).map((item, idx) => (
                <NodeComponent key={idx} value={item} path={`${path}[${idx}]`} level={level + 1} />
              ))
            : Object.entries(value).map(([k, v]) => (
                <NodeComponent key={k} value={v} label={k} path={`${path}.${k}`} level={level + 1} />
              ))}
        </div>
        <div className="closer" ref={closerRef} style={{ marginLeft: 12 + level * 12 }}>{isArray ? ']' : '}'}</div>
      </div>
    );
  });

  return (
    <div role="tree" aria-label="Data tree">
      <NodeComponent value={data} path="$" level={0} />
    </div>
  );
}
