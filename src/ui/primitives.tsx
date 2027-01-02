import type {CSSProperties, ReactNode} from 'react'

export function Card({children, cls = ''}: {children: ReactNode; cls?: string}) {
  return <section className={'card '+cls}>{children}</section>
}

/** Null is absence of eligible data, not zero progress. */
export function BarProgress({pct, color, label = 'Progresso'}: {pct: number | null; color?: string; label?: string}) {
  const value = pct === null ? null : Math.max(0, Math.min(100, pct))
  return <div className="track" role={value === null ? 'img' : 'progressbar'} aria-label={value === null ? label + ': sem dados' : label}
      aria-valuemin={value === null ? undefined : 0} aria-valuemax={value === null ? undefined : 100} aria-valuenow={value ?? undefined}>
    <div style={{'--progress': (value ?? 0) / 100, background: color ?? 'var(--accent)'} as CSSProperties}/>
  </div>
}

/** These are filters, not ARIA tabs: expose the selected state without claiming a tabpanel. */
export function Tabs<T extends string>({values, value, onChange}: {values: [T, string][]; value: T; onChange: (v:T) => void}) {
  return <div className="tabs" role="group" aria-label="Filtros">
    {values.map(([k, label]) => <button type="button" key={k} aria-pressed={value === k} className={value === k ? 'selected' : ''} onClick={() => onChange(k)}>{label}</button>)}
  </div>
}

export function Empty({text}: {text:string}) {
  return <p className="empty">{text}</p>
}
