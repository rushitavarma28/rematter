import type { Project, WasteItem } from '../types'
import { download, toCSV, projectKg, itemRecoveryKg, itemValueINR, inr, fmtDate } from '../lib/utils'

export function exportProjectCSV(p: Project, items: WasteItem[]) {
  const rows = items.map(i => ({
    'Item': i.name, 'Category': i.category, 'Material': i.material, 'Quantity': i.quantity, 'Unit': i.unit,
    'Quantity (kg, where applicable)': i.unit==='kg'? i.quantity : i.unit==='g'? +(i.quantity/1000).toFixed(3) : 'n/a (non-weight unit)',
    'Est. recoverable (kg)': +itemRecoveryKg(i).toFixed(2), 'Indicative value (INR)': Math.round(itemValueINR(i)),
    'Source': i.source, 'Collection date': i.collectionDate, 'Condition': i.condition, 'Contamination %': i.contamination, 'Notes': i.notes,
  }))
  download(`rematter-${p.name.replace(/\s+/g,'-').toLowerCase()}-inventory.csv`, toCSV(rows.length?rows:[{Item:'(no items recorded)'}]), 'text/csv')
}
export function exportAllCSV(projects: Project[], items: WasteItem[]) {
  const rows = items.map(i => ({ Project: projects.find(p=>p.id===i.projectId)?.name || '', Item:i.name, Category:i.category, Material:i.material, Quantity:i.quantity, Unit:i.unit, 'Est. recoverable kg': +itemRecoveryKg(i).toFixed(2), 'Indicative INR': Math.round(itemValueINR(i)), Source:i.source, Date:i.collectionDate }))
  download('rematter-all-projects.csv', toCSV(rows.length?rows:[{Project:'(no items)'}]), 'text/csv')
}
export function printProjectReport(p: Project, items: WasteItem[]) {
  const rec = items.reduce((s,i)=>s+itemRecoveryKg(i),0); const val = items.reduce((s,i)=>s+itemValueINR(i),0)
  const w = window.open('', '_blank'); if (!w) return
  const rows = items.map(i=>`<tr><td>${i.name}</td><td>${i.category}</td><td>${i.material}</td><td>${i.quantity} ${i.unit}</td><td>${itemRecoveryKg(i).toFixed(2)} kg</td><td>${inr(itemValueINR(i))}</td><td>${fmtDate(i.collectionDate)}</td></tr>`).join('')
  w.document.write(`<!doctype html><html><head><title>ReMatter Report — ${p.name}</title><style>body{font-family:Georgia,serif;color:#303832;background:#F5F3EB;padding:40px}h1{color:#254C3A}table{border-collapse:collapse;width:100%;background:#fff}td,th{border:1px solid #DED4C1;padding:8px 10px;font-size:13px;font-family:system-ui}th{background:#254C3A;color:#F5F3EB;text-align:left}.k{display:flex;gap:16px;margin:20px 0}.c{background:#fff;border:1px solid #DED4C1;border-radius:12px;padding:16px;flex:1}</style></head><body>
  <h1>ReMatter — Project Report</h1><p><b>${p.name}</b> · ${p.category} · ${p.location||''} · Generated ${new Date().toLocaleDateString()}</p>
  <p>${p.description}</p><p><b>Objective:</b> ${p.objective||'—'}</p>
  <div class="k"><div class="c"><b>Recorded weight</b><br/>${projectKg(items).toFixed(1)} kg</div><div class="c"><b>Est. recoverable</b><br/>${rec.toFixed(1)} kg</div><div class="c"><b>Indicative material value</b><br/>${inr(val)}</div><div class="c"><b>Items</b><br/>${items.length}</div></div>
  <table><tr><th>Item</th><th>Category</th><th>Material</th><th>Qty</th><th>Est. recoverable</th><th>Value</th><th>Date</th></tr>${rows||'<tr><td colspan=7>No items recorded yet.</td></tr>'}</table>
  <p style="font-size:12px;color:#795B43;margin-top:18px">Estimates are reference-based and adjusted for recorded contamination/condition. They are not verified measurements or a price quotation. Verify recovery routes and prices locally.</p>
  <script>window.onload=()=>window.print()<\/script></body></html>`)
  w.document.close()
}
