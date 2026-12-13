import { useRef, useState } from 'react'
import { Download, Upload, Trash2, Sparkles, User, Globe2, LogOut } from 'lucide-react'
import { useStore, seededWorkspace, emptyWorkspace } from '../lib/store'
import { download } from '../lib/utils'
import { SectionTitle, Field, inputCls, BtnPrimary, BtnGhost, Badge, toast } from '../components/ui'
import { ConfirmDelete } from '../components/ProjectModals'

export default function Settings() {
  const { data, user, setData, logout, logActivity } = useStore()
  const [confirmClear, setConfirmClear] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  if (!data || !user) return null
  const p = data.profile
  const set = (k: string, v: string) => setData(d => ({ ...d, profile: { ...d.profile, [k]: v } }))

  const exportJSON = () => { download('rematter-workspace-backup.json', JSON.stringify(data, null, 2), 'application/json'); toast('Workspace backup downloaded') }
  const importJSON = (f?: File) => {
    if (!f) return; const r = new FileReader()
    r.onload = () => { try { const parsed = JSON.parse(String(r.result)); if (!parsed.projects || !parsed.profile) throw new Error('bad'); parsed.profile = { ...parsed.profile, name: p.name }; delete parsed.profile.email; setData(()=>parsed); toast('Workspace imported') } catch { toast('That file is not a valid ReMatter backup') } }
    r.readAsText(f)
  }
  const seed = () => { const s = seededWorkspace(p); setData(d => ({ ...s, profile: p })); logActivity('Demo workspace loaded (labelled sample data)'); toast('Demo workspace loaded — projects are flagged “Demo data”') }
  const clearAll = () => { setData(()=>emptyWorkspace(p)); toast('Workspace cleared') }

  return (
    <div className="max-w-3xl">
      <SectionTitle kicker="Settings" title="Your workspace, your rules." sub="Profile, regional defaults and data controls. ReMatter is configurable by country and currency — India defaults are a starting point, not an assumption baked into the data."/>
      <div className="space-y-5">
        <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
          <h3 className="font-serif text-2xl text-forest flex items-center gap-2"><User size={19} className="text-sage"/> Profile</h3>
          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            <Field label="Your name"><input value={p.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Ananya Sharma" className={inputCls}/></Field>
            <Field label="Location"><input value={p.location} onChange={e=>set('location',e.target.value)} placeholder="City, State" className={inputCls}/></Field>
            <Field label="Default unit"><select value={p.defaultUnit} onChange={e=>set('defaultUnit',e.target.value)} className={inputCls}>{['kg','g','L','pcs'].map(u=><option key={u}>{u}</option>)}</select></Field>
          </div>
          <p className="text-xs text-charcoal/45 mt-3">Changes save automatically to your workspace.</p>
        </div>

        <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
          <h3 className="font-serif text-2xl text-forest flex items-center gap-2"><Globe2 size={19} className="text-sage"/> Region & currency</h3>
          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            <Field label="Country / jurisdiction"><select value={p.country} onChange={e=>set('country',e.target.value)} className={inputCls}>{['India','United States','United Kingdom','Germany','UAE','Australia','Other'].map(c=><option key={c}>{c}</option>)}</select></Field>
            <Field label="Currency for value estimates"><select value={p.currency} onChange={e=>set('currency',e.target.value)} className={inputCls}>{['INR','USD','EUR','GBP','AED','AUD'].map(c=><option key={c}>{c}</option>)}</select></Field>
          </div>
          <p className="text-xs text-charcoal/45 mt-3 leading-relaxed">Material-library values are INR-referenced for India. Changing currency here records your preference; a production build would localise rates per jurisdiction. Regulatory notes (EPR, SWM Rules 2016, E-Waste Rules 2022, Battery Rules 2022) are shown for India and should be localised before use elsewhere.</p>
        </div>

        <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
          <h3 className="font-serif text-2xl text-forest">Data controls</h3>
          <div className="space-y-3 mt-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream border border-sandlight px-4 py-3.5"><div><b className="text-forest text-sm">Export workspace backup</b><p className="text-xs text-charcoal/50">All projects, items, scans and settings as JSON.</p></div><BtnGhost onClick={exportJSON}><Download size={15}/> Export</BtnGhost></div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream border border-sandlight px-4 py-3.5"><div><b className="text-forest text-sm">Import a backup</b><p className="text-xs text-charcoal/50">Restores a previously exported workspace.</p></div><BtnGhost onClick={()=>fileRef.current?.click()}><Upload size={15}/> Import</BtnGhost><input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={e=>importJSON(e.target.files?.[0])}/></div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream border border-sandlight px-4 py-3.5"><div><b className="text-forest text-sm">Load demo workspace</b><p className="text-xs text-charcoal/50">Replaces current data with clearly labelled sample projects. <Badge tone="brown">Demo</Badge></p></div><BtnPrimary onClick={seed}><Sparkles size={15}/> Load demo</BtnPrimary></div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#EBD3C8] bg-[#FDF6F2] p-6">
          <h3 className="font-serif text-2xl text-[#8A382A]">Danger zone</h3>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4"><p className="text-sm text-charcoal/65 max-w-sm">Remove every project, item and scan from this workspace. Your account and profile remain.</p>
          <button onClick={()=>setConfirmClear(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#9B3B2E] text-white px-4 py-2.5 text-sm font-bold hover:bg-[#843126] transition"><Trash2 size={15}/> Clear all data</button></div>
          <button onClick={logout} className="inline-flex items-center gap-2 text-sm font-bold text-forest mt-5 hover:underline"><LogOut size={15}/> Leave workspace — use a different name</button>
        </div>
      </div>
      <ConfirmDelete open={confirmClear} onClose={()=>setConfirmClear(false)} title="Clear this workspace?" text="All projects, inventory items and scans will be deleted. This cannot be undone — export a backup first if unsure." onConfirm={clearAll}/>
    </div>
  )
}
