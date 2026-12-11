// lib/checklist/walkthroughMetalDetector.ts
export const WT_CATEGORY = 'Metal Detector'
export const WT_SUB_CATEGORY = 'Walkthrough Metal Detector'

export type WtFrequency = 'Weekly' | 'Monthly' | 'Quarterly' | 'Annually'

export type WtItem = {
  id: string
  label: string
  kind: 'check' | 'number' | 'text'
  unit?: string
  limit_text?: string
  min?: number
  max?: number
  optional?: boolean
}

export const WT_SCHEDULE: Record<WtFrequency, { title: string; items: WtItem[] }> = {
  Weekly: {
    title: 'Pemeriksaan Mingguan',
    items: [
      { id: 'wk_fisik', label: 'Kondisi fisik unit tidak rusak dan tidak ada kabel terkelupas', kind: 'check' },
      { id: 'wk_power', label: 'Indikator power menyala normal dan tidak ada status error', kind: 'check' },
      { id: 'wk_fe', label: 'Sensitivitas Fe terdeteksi di semua arah', kind: 'check' },
      { id: 'wk_nonfe', label: 'Sensitivitas non Fe terdeteksi di semua arah', kind: 'check' },
      { id: 'wk_area', label: 'Area sekitar bebas logam besar', kind: 'check' },
    ],
  },
  Monthly: {
    title: 'Pemeliharaan Bulanan',
    items: [
      {
        id: 'mo_volt', label: 'Tegangan catu daya', kind: 'number', unit: 'V',
        limit_text: '198 - 242 V (220 V -10% / +10%)', min: 198, max: 242,
      },
      {
        id: 'mo_ground', label: 'Resistansi grounding', kind: 'number', unit: 'Ω',
        limit_text: 'maksimal 5 Ω', max: 5,
      },
      { id: 'mo_bersih', label: 'Kebersihan dalam panel', kind: 'check' },
      { id: 'mo_sensor', label: 'Visual sensor tidak retak atau rusak', kind: 'check' },
      { id: 'mo_log', label: 'Log error di panel terbaca', kind: 'check' },
      { id: 'mo_kabel', label: 'Sambungan kabel dan konektor tidak longgar atau terbakar', kind: 'check' },
    ],
  },
  Quarterly: {
    title: 'Pemeliharaan Triwulanan',
    items: [
      { id: 'q_sens', label: 'Uji sensitivitas', kind: 'check' },
      { id: 'q_setting', label: 'Verifikasi setting sensitivitas', kind: 'check' },
      { id: 'q_kabel', label: 'Pastikan tidak ada kerusakan kabel dan konektor', kind: 'check' },
    ],
  },
  Annually: {
    title: 'Pemeliharaan Tahunan',
    items: [
      {
        id: 'an_kalib', label: 'Kalibrasi atau verifikasi pihak ketiga (isi nomor sertifikat)',
        kind: 'text', limit_text: 'wajib diisi',
      },
      {
        id: 'an_ganti', label: 'Penggantian komponen aus (isi nama komponen, kosongkan jika tidak ada)',
        kind: 'text', optional: true,
      },
    ],
  },
}

export type WtAnswer = { ok?: boolean; value?: string }
export type WtAnswers = Record<string, WtAnswer>

export type WtRow = {
  item: WtItem
  label: string
  result: 'OK' | 'NOK' | 'EMPTY'
  value: number | null
  text: string | null
  min: number | null
  max: number | null
}

function parseNum(s: string): number | null {
  const t = s.trim().replace(',', '.')
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

export function buildWtRows(freq: string, answers: WtAnswers): WtRow[] {
  const sched = WT_SCHEDULE[freq as WtFrequency]
  if (!sched) return []
  return sched.items.map((item): WtRow => {
    const a = answers[item.id] ?? {}
    const min = item.min ?? null
    const max = item.max ?? null
    const base = { item, label: item.label, min, max, text: null as string | null, value: null as number | null }

    if (item.kind === 'check') {
      if (a.ok === undefined) return { ...base, result: 'EMPTY' }
      return { ...base, result: a.ok ? 'OK' : 'NOK' }
    }

    if (item.kind === 'number') {
      const v = parseNum(a.value ?? '')
      if (v === null) return { ...base, result: 'EMPTY' }
      const ok = (min === null || v >= min) && (max === null || v <= max)
      return { ...base, value: v, result: ok ? 'OK' : 'NOK' }
    }

    // text
    const txt = (a.value ?? '').trim()
    if (item.optional) return { ...base, text: txt || null, result: 'OK' }
    if (txt === '') return { ...base, result: 'EMPTY' }
    return { ...base, text: txt, result: 'OK' }
  })
}

// Teks (nomor sertifikat, nama komponen) disimpan di kolom label,
// karena kolom value di checklist_items berupa angka.
export function wtSaveLabel(r: WtRow): string {
  return r.text ? `${r.label}: ${r.text}` : r.label
}