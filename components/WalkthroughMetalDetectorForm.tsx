'use client'
import {
  WT_SCHEDULE,
  buildWtRows,
  type WtAnswers,
  type WtFrequency,
} from '@/lib/checklist/walkthroughMetalDetector'

type Props = {
  frequency: WtFrequency
  answers: WtAnswers
  onChange: (next: WtAnswers) => void
}

const card: React.CSSProperties = {
  background: 'var(--bg-card)', padding: '24px', borderRadius: '8px',
  boxShadow: 'var(--shadow)', marginBottom: '16px',
}
const input: React.CSSProperties = {
  padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)',
  fontSize: '14px', boxSizing: 'border-box',
}

function toggleStyle(active: boolean, color: string): React.CSSProperties {
  return {
    padding: '6px 14px', borderRadius: 6, fontSize: 13, cursor: 'pointer',
    border: '1px solid var(--border)',
    background: active ? color : 'white',
    color: active ? 'white' : 'var(--text-primary)',
  }
}

export default function WalkthroughMetalDetectorForm({ frequency, answers, onChange }: Props) {
  const sched = WT_SCHEDULE[frequency]
  if (!sched) return null
  const rows = buildWtRows(frequency, answers)

  const setCheck = (id: string, ok: boolean) =>
    onChange({ ...answers, [id]: { ...answers[id], ok } })
  const setValue = (id: string, value: string) =>
    onChange({ ...answers, [id]: { ...answers[id], value } })

  return (
    <div style={card}>
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)', marginBottom: 12 }}>
        {sched.title}
      </div>

      {sched.items.map(item => {
        const row = rows.find(r => r.item.id === item.id)
        const a = answers[item.id] ?? {}
        const badgeColor =
          row?.result === 'OK' ? 'var(--success)' :
          row?.result === 'NOK' ? 'var(--danger)' : 'var(--text-secondary)'

        return (
          <div key={item.id} style={{
            display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
            padding: '10px 0', borderBottom: '1px solid var(--border-light)',
          }}>
            <div style={{ flex: '1 1 220px' }}>
              <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{item.label}</div>
              {item.limit_text && (
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Batas: {item.limit_text}</div>
              )}
              {item.optional && (
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Opsional</div>
              )}
            </div>

            {item.kind === 'check' && (
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={() => setCheck(item.id, true)}
                  style={toggleStyle(a.ok === true, 'var(--success)')}>OK</button>
                <button type="button" onClick={() => setCheck(item.id, false)}
                  style={toggleStyle(a.ok === false, 'var(--danger)')}>NOK</button>
              </div>
            )}

            {item.kind === 'number' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  inputMode="decimal"
                  value={a.value ?? ''}
                  onChange={e => setValue(item.id, e.target.value)}
                  style={{ ...input, width: 110, textAlign: 'right' }}
                />
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.unit}</span>
              </div>
            )}

            {item.kind === 'text' && (
              <input
                type="text"
                value={a.value ?? ''}
                onChange={e => setValue(item.id, e.target.value)}
                style={{ ...input, width: 220 }}
              />
            )}

            <span style={{ minWidth: 48, textAlign: 'right', fontWeight: 600, fontSize: 12, color: badgeColor }}>
              {row?.result === 'EMPTY' || !row ? '—' : row.result}
            </span>
          </div>
        )
      })}
    </div>
  )
}