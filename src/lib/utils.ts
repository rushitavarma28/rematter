import type { WasteItem } from '../types'
import { MATERIALS } from '../data/materials'

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36)
export const today = () => new Date().toISOString().slice(0, 10)
export const fmtDate = (d?: string) => d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' }) : '—'
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

/** Convert weight units to kg. Returns null for non-weight units — we never invent conversions. */
export function toKg(qty: number, unit: string): number | null {
  if (unit === 'kg') return qty
  if (unit === 'g') return qty / 1000
  return null
}
export function itemKg(it: WasteItem): number { return toKg(it.quantity, it.unit) ?? 0 }
export function projectKg(items: WasteItem[]) { return items.reduce((s, i) => s + itemKg(i), 0) }

export function materialFor(name: string) {
  const n = name.toLowerCase()
  return MATERIALS.find(m => n.includes(m.name.toLowerCase()) || m.name.toLowerCase().includes(n) || n.split(' ').some(w => w.length > 3 && m.name.toLowerCase().includes(w)))
}
export function itemRecoveryKg(it: WasteItem): number {
  const kg = itemKg(it); if (!kg) return 0
  const m = materialFor(it.material || it.category)
  const base = m ? m.recoveryRate : 0.5
  const contaminationFactor = Math.max(0, 1 - (it.contamination || 0) / 200)
  const conditionFactor = it.condition === 'Damaged' ? 0.7 : it.condition === 'Fresh' ? 1 : 0.92
  return kg * base * contaminationFactor * conditionFactor
}
export function itemValueINR(it: WasteItem): number {
  const kg = itemRecoveryKg(it); const m = materialFor(it.material || it.category)
  return kg * (m ? m.inrPerKg : 10)
}
export function categoryTotals(items: WasteItem[]) {
  const map = new Map<string, number>()
  items.forEach(i => { const kg = itemKg(i); if (kg) map.set(i.category, (map.get(i.category) || 0) + kg) })
  return Array.from(map.entries()).map(([name, value]) => ({ name, value: +value.toFixed(2) })).sort((a,b)=>b.value-a.value)
}
export function materialTotals(items: WasteItem[]) {
  const map = new Map<string, number>()
  items.forEach(i => { const kg = itemKg(i); if (kg) map.set(i.material || i.category, (map.get(i.material || i.category) || 0) + kg) })
  return Array.from(map.entries()).map(([name, value]) => ({ name, value: +value.toFixed(2) })).sort((a,b)=>b.value-a.value)
}
export function trendByDate(items: WasteItem[]) {
  const map = new Map<string, number>()
  items.forEach(i => { const d = i.collectionDate || i.createdAt.slice(0,10); const kg = itemKg(i); if (kg) map.set(d, (map.get(d)||0)+kg) })
  return Array.from(map.entries()).sort().map(([date, value]) => ({ date, kg: +value.toFixed(2) }))
}
export function download(filename: string, content: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function toCSV(rows: Record<string, unknown>[]) {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [headers.join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))].join('\n')
}
