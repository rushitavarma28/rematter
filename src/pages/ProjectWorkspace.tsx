import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Pencil, Trash2, Plus, Search, Download, FileText, LayoutTemplate, Users, CalendarDays, MapPin, Eye, Recycle, AlertTriangle, ImagePlus, Leaf, TrendingUp, Scale, IndianRupee, Boxes } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts'
import { useStore } from '../lib/store'
import type { Project, WasteItem } from '../types'
import { ITEM_CATEGORIES, MATERIALS } from '../data/materials'
import { projectKg, itemRecoveryKg, itemValueINR, categoryTotals, materialTotals, trendByDate, inr, fmtDate, today } from '../lib/utils'
import { Modal, Field, inputCls, BtnPrimary, BtnGhost, Badge, EmptyState, StatCard, toast } from '../components/ui'
import { exportProjectCSV, printProjectReport } from '../components/ReportExport'
import { EditProjectModal, ConfirmDelete } from '../components/ProjectModals'

const TABS = ['Overview','Waste Inventory','Material Analysis','Recovery Pathways','Impact Analysis','Reports'] as const
const CHART_COLOURS = ['#254C3A','#879B83','#A6A17A','#795B43','#DED4C1','#6B7A6E','#B07B4F','#9DB09A']

function ItemForm({ open, onClose, initial, projectId }: { open: boolean; onClose: () => void; initial?: WasteItem | null; projectId: string }) {
  const { addItem, updateItem, logActivity } = useStore()
  const blank = { name:'', category:'Plastic', material:'PET Plastic (Resin 1)', quantity:1, unit:'kg', source:'', collectionDate: today(), notes:'', condition:'Good', contamination:5, image:'' }
  const [f, setF] = useState<any>(initial || blank)
  useEffect(() => { if (open) setF(initial || blank) }, [open, initial?.id])
  const shown = f
  const set = (k: string, v: any) => setF({ ...shown, [k]: v })
  const [err, setErr] = useState('')
  if (!open) return null
  const onFile = (file?: File) => { if (!file) return; const r = new FileReader(); r.onload = () => set('image', String(r.result)); r.readAsDataURL(file) }
  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit inventory item' : 'Add waste item'} subtitle="Your entered quantities are recorded as user-entered measurements.">
      <div className="space-y-4">
        <Field label="Item name *"><input value={shown.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. PET bottles from canteen" className={inputCls}/></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category"><select value={shown.category} onChange={e=>set('category',e.target.value)} className={inputCls}>{ITEM_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></Field>
          <Field label="Primary material"><select value={shown.material} onChange={e=>set('material',e.target.value)} className={inputCls}>{MATERIALS.map(m=><option key={m.id}>{m.name}</option>)}<option>Other / Mixed</option></select></Field>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Field label="Quantity"><input type="number" min="0" step="any" value={shown.quantity} onChange={e=>set('quantity',Number(e.target.value))} className={inputCls}/></Field>
          <Field label="Unit"><select value={shown.unit} onChange={e=>set('unit',e.target.value)} className={inputCls}>{['kg','g','L','pcs','custom'].map(u=><option key={u}>{u}</option>)}</select></Field>
          <Field label="Collection date"><input type="date" value={shown.collectionDate} onChange={e=>set('collectionDate',e.target.value)} className={inputCls}/></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Source"><input value={shown.source} onChange={e=>set('source',e.target.value)} placeholder="Kitchen, canteen, workshop…" className={inputCls}/></Field>
          <Field label="Condition"><select value={shown.condition} onChange={e=>set('condition',e.target.value)} className={inputCls}>{['Good','Used','Fresh','Damaged','Mixed'].map(c=><option key={c}>{c}</option>)}</select></Field>
        </div>
        <Field label={`Contamination — ${shown.contamination}%`} hint="Food/oil/other material mixed in. Recovery estimates are adjusted down transparently.">
          <input type="range" min={0} max={100} value={shown.contamination} onChange={e=>set('contamination',Number(e.target.value))} className="w-full"/>
        </Field>
        <Field label="Notes"><textarea value={shown.notes} onChange={e=>set('notes',e.target.value)} rows={2} className={inputCls}/></Field>
        <label className="flex items-center gap-3 rounded-2xl border border-dashed border-sage/60 bg-white px-4 py-3 cursor-pointer hover:bg-sagelight/40 transition">
          <ImagePlus size={18} className="text-forest"/>
          <span className="text-sm font-semibold text-forest">{shown.image ? 'Photo attached — tap to replace' : 'Attach an item photo (optional)'}</span>
          <input type="file" accept="image/*" className="hidden" onChange={e=>onFile(e.target.files?.[0])}/>
        </label>
        {shown.image && <img src={shown.image} alt="" className="rounded-2xl max-h-44 w-full object-cover border border-sandlight"/>}
        {err && <p className="text-sm font-semibold text-[#9B3B2E]">{err}</p>}
      </div>
      <div className="flex gap-3 mt-6">
        <BtnPrimary className="flex-1 !py-3" onClick={()=>{
          if (!shown.name.trim()) return setErr('Please give the item a name.')
          if (initial) { updateItem(initial.id, shown); toast('Item updated') }
          else { addItem({ ...shown, projectId }); logActivity(`You added “${shown.name}” to inventory`, projectId, 'item'); toast('Item added to inventory') }
          onClose()
        }}>Save item</BtnPrimary>
        <BtnGhost onClick={onClose}>Cancel</BtnGhost>
      </div>
    </Modal>
  )
}

export default function ProjectWorkspace({ project, onBack, openScan }: { project: Project; onBack: () => void; openScan: () => void }) {
  const { data, deleteProject, saveAsTemplate, logActivity } = useStore()
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview')
  const [search, setSearch] = useState(''); const [catFilter, setCatFilter] = useState('All')
  const [itemOpen, setItemOpen] = useState(false); const [editItem, setEditItem] = useState<WasteItem|null>(null)
  const [editOpen, setEditOpen] = useState(false); const [delOpen, setDelOpen] = useState(false); const [delItem, setDelItem] = useState<WasteItem|null>(null)
  const items = useMemo(()=> (data?.items || []).filter(i=>i.projectId===project.id), [data, project.id])
  const filtered = items.filter(i => (catFilter==='All'||i.category===catFilter) && (`${i.name} ${i.material} ${i.source}`.toLowerCase().includes(search.toLowerCase())))
  const kg = projectKg(items); const recKg = items.reduce((s,i)=>s+itemRecoveryKg(i),0); const val = items.reduce((s,i)=>s+itemValueINR(i),0)
  const cats = categoryTotals(items); const mats = materialTotals(items); const trend = trendByDate(items)
  const catsPresent = Array.from(new Set(items.map(i=>i.category)))
  const nonWeight = items.filter(i=>!['kg','g'].includes(i.unit)).length
  const hardMaterials = mats.filter(m=>{ const mat = MATERIALS.find(x=>x.name===m.name); return mat && mat.recoveryRate < 0.5 })
  const activity = (data?.activity||[]).filter(a=>a.projectId===project.id).slice(0,6)
  const progress = Math.min(100, Math.round((items.length/10)*100)) // progress toward a first meaningful inventory (10 items milestone)

  return (
    <div>
      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-bold text-forest/70 hover:text-forest mb-4"><ArrowLeft size={16}/> All projects</button>
      <div className="rounded-[28px] bg-forest text-ivory p-6 sm:p-8 relative overflow-hidden grain">
        <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-sage/25 blur-3xl"/>
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap gap-2"><Badge tone="forest">{project.category}</Badge><Badge>{project.visibility}</Badge>{project.isDemo && <Badge tone="brown">Demo data</Badge>}</div>
            <h1 className="font-serif text-3xl sm:text-5xl mt-3 leading-tight">{project.name}</h1>
            <p className="text-ivory/65 text-sm leading-relaxed mt-3 max-w-xl">{project.description || 'No description yet.'}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 text-xs font-semibold text-ivory/60">
              {project.location && <span className="inline-flex items-center gap-1.5"><MapPin size={13}/>{project.location}</span>}
              <span className="inline-flex items-center gap-1.5"><CalendarDays size={13}/>Created {fmtDate(project.createdAt.slice(0,10))}</span>
              <span className="inline-flex items-center gap-1.5"><Users size={13}/>{project.collaborators.length} collaborator{project.collaborators.length!==1?'s':''}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button onClick={()=>setEditOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-ivory/15 hover:bg-ivory/25 px-3.5 py-2.5 text-sm font-bold transition"><Pencil size={15}/> Edit</button>
            <button onClick={()=>{saveAsTemplate(project); toast('Saved as a reusable template')}} className="inline-flex items-center gap-1.5 rounded-xl bg-ivory/15 hover:bg-ivory/25 px-3.5 py-2.5 text-sm font-bold transition"><LayoutTemplate size={15}/> Save as template</button>
            <button onClick={()=>setDelOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B3B2E] hover:bg-[#843126] px-3.5 py-2.5 text-sm font-bold transition"><Trash2 size={15}/> Delete</button>
          </div>
        </div>
        <div className="relative mt-7 max-w-md"><div className="flex justify-between text-xs font-bold text-ivory/70"><span>Inventory milestone · {Math.min(items.length,10)}/10 items</span><span>{progress}%</span></div>
          <div className="h-2.5 rounded-full bg-ivory/15 mt-2 overflow-hidden"><div className="h-full bg-gradient-to-r from-sage to-olive rounded-full transition-all" style={{width:`${progress}%`}}/></div></div>
      </div>

      <div className="flex gap-2 mt-5 overflow-x-auto pb-1 -mx-1 px-1">
        {TABS.map(t=><button key={t} onClick={()=>setTab(t)} className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition ${tab===t?'bg-forest text-ivory shadow-soft':'bg-white border border-sand text-forest hover:border-sage'}`}>{t}</button>)}
      </div>

      <motion.div key={tab} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="mt-6">
      {tab==='Overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Recorded waste" value={`${kg.toFixed(1)} kg`} sub={`${items.length} items · ${nonWeight} in non-weight units`} icon={<Scale size={19}/>}/>
            <StatCard label="Est. recoverable" value={`${recKg.toFixed(1)} kg`} sub="Adjusted for contamination & condition" icon={<Recycle size={19}/>}/>
            <StatCard label="Indicative value" value={inr(val)} sub="Reference scrap values — verify locally" icon={<IndianRupee size={19}/>}/>
            <StatCard label="Material categories" value={String(catsPresent.length)} sub={catsPresent.slice(0,3).join(' · ') || 'None yet'} icon={<Boxes size={19}/>}/>
          </div>
          {project.objective && <div className="rounded-2xl bg-sandlight/60 border border-sand px-5 py-4"><p className="text-[11px] font-extrabold uppercase tracking-widest text-brown">Project objective</p><p className="font-serif text-xl text-forest mt-1">{project.objective}</p></div>}
          <div className="grid lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 rounded-3xl bg-white border border-sandlight shadow-card p-6">
              <h3 className="font-serif text-2xl text-forest">Waste recorded over time</h3>
              {trend.length ? <div className="h-64 mt-4"><ResponsiveContainer><AreaChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="#EFE9DC"/><XAxis dataKey="date" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip/><Area type="monotone" dataKey="kg" name="kg recorded" stroke="#254C3A" fill="#879B83" fillOpacity={0.35}/></AreaChart></ResponsiveContainer></div>
              : <p className="text-sm text-charcoal/50 mt-3">Add dated inventory items to see trends over time.</p>}
            </div>
            <div className="lg:col-span-2 rounded-3xl bg-white border border-sandlight shadow-card p-6">
              <h3 className="font-serif text-2xl text-forest">Recent activity</h3>
              <div className="mt-4 space-y-3.5">{activity.length? activity.map(a=><div key={a.id} className="flex gap-3"><span className="mt-1.5 w-2 h-2 rounded-full bg-sage shrink-0"/><div><p className="text-sm text-charcoal/75 leading-snug">{a.text}</p><p className="text-[11px] text-charcoal/40 mt-0.5">{fmtDate(a.createdAt)}</p></div></div>) : <p className="text-sm text-charcoal/50">Activity in this project will appear here.</p>}</div>
              {project.collaborators.length>0 && <div className="mt-6 border-t border-sandlight pt-4"><p className="text-[11px] font-extrabold uppercase tracking-widest text-charcoal/45 mb-2.5">Team & roles</p>{project.collaborators.map((c,i)=><div key={i} className="flex items-center justify-between py-1.5 text-sm"><span className="font-semibold text-charcoal/75 truncate">{c.name || c.email}</span><Badge>{c.role}</Badge></div>)}</div>}
            </div>
          </div>
        </div>
      )}

      {tab==='Waste Inventory' && (
        <div>
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-2.5 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[180px] max-w-sm"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/35"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search items, materials, sources…" className={inputCls+' pl-10'}/></div>
              <select value={catFilter} onChange={e=>setCatFilter(e.target.value)} className="rounded-xl border border-sand bg-white px-3 text-sm font-semibold"><option>All</option>{ITEM_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
            </div>
            <div className="flex gap-2">
              <BtnGhost onClick={openScan}><Recycle size={15}/> Quick Scan</BtnGhost>
              <BtnPrimary onClick={()=>{setEditItem(null); setItemOpen(true)}}><Plus size={16}/> Add item</BtnPrimary>
            </div>
          </div>
          {items.length===0 ? (
            <div className="mt-5"><EmptyState icon={<Boxes size={24}/>} title="No waste recorded yet" text="Add your first item manually, or run a Quick Scan and save the result into this project. Quantities can be grams, kilograms, litres or pieces." actions={<><BtnPrimary onClick={()=>setItemOpen(true)}><Plus size={15}/> Add item manually</BtnPrimary><BtnGhost onClick={openScan}>Run a Quick Scan</BtnGhost></>}/></div>
          ) : filtered.length===0 ? <p className="mt-6 text-sm text-charcoal/55 bg-white border border-sandlight rounded-2xl px-5 py-4">No items match your search/filter. <button className="font-bold text-forest underline" onClick={()=>{setSearch('');setCatFilter('All')}}>Clear filters</button></p>
          : (
            <div className="mt-5 rounded-3xl bg-white border border-sandlight shadow-card overflow-hidden">
              <div className="overflow-x-auto"><table className="w-full text-sm min-w-[860px]">
                <thead><tr className="bg-forest text-ivory text-left">{['Item','Category / Material','Quantity','Source · Date','Est. recoverable','Value',''].map(h=><th key={h} className="px-4 py-3.5 font-bold whitespace-nowrap">{h}</th>)}</tr></thead>
                <tbody>{filtered.map(i=>(
                  <tr key={i.id} className="border-t border-sandlight hover:bg-cream">
                    <td className="px-4 py-3"><div className="flex items-center gap-3">{i.image ? <img src={i.image} alt="" className="w-11 h-11 rounded-xl object-cover border border-sandlight"/> : <span className="w-11 h-11 rounded-xl bg-sagelight flex items-center justify-center text-forest shrink-0"><Boxes size={17}/></span>}<div><p className="font-bold text-forest">{i.name}</p><p className="text-[11px] text-charcoal/45">{i.condition} · {i.contamination}% contamination</p></div></div></td>
                    <td className="px-4 py-3"><Badge>{i.category}</Badge><p className="text-xs text-charcoal/55 mt-1">{i.material}</p></td>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">{i.quantity} {i.unit}</td>
                    <td className="px-4 py-3 text-charcoal/60">{i.source||'—'}<span className="block text-[11px] text-charcoal/40">{fmtDate(i.collectionDate)}</span></td>
                    <td className="px-4 py-3 font-bold text-forest whitespace-nowrap">{['kg','g'].includes(i.unit)? `${itemRecoveryKg(i).toFixed(2)} kg` : '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{['kg','g'].includes(i.unit)? inr(itemValueINR(i)) : '—'}</td>
                    <td className="px-4 py-3"><div className="flex gap-1"><button onClick={()=>{setEditItem(i); setItemOpen(true)}} className="p-2 rounded-lg hover:bg-sagelight text-forest" title="Edit"><Pencil size={15}/></button><button onClick={()=>setDelItem(i)} className="p-2 rounded-lg hover:bg-[#F7E8E2] text-[#9B3B2E]" title="Delete"><Trash2 size={15}/></button></div></td>
                  </tr>))}
                </tbody>
              </table></div>
              <p className="px-4 py-3 text-[11px] text-charcoal/45 bg-cream border-t border-sandlight">Recoverable/value columns are estimates from reference rates, adjusted for your recorded contamination & condition. Non-weight units (L, pcs) are counted separately — never converted by assumption.</p>
            </div>
          )}
        </div>
      )}

      {tab==='Material Analysis' && (
        items.length===0 ? <EmptyState icon={<TrendingUp size={24}/>} title="Nothing to analyse yet" text="Add inventory items with quantities in kg or g, and material composition will be calculated from your records." actions={<BtnPrimary onClick={()=>{setEditItem(null);setItemOpen(true)}}><Plus size={15}/> Add an item</BtnPrimary>}/>
        : kg===0 ? <EmptyState icon={<AlertTriangle size={24}/>} title="No weight-based items" text="This project records litres/pieces. Material composition by mass needs weight units (g/kg) — add a weighed item to enable analysis. Counts are still shown in the inventory." actions={<BtnPrimary onClick={()=>{setEditItem(null);setItemOpen(true)}}><Plus size={15}/> Add a weighed item</BtnPrimary>}/>
        : (
          <div className="space-y-5">
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6"><h3 className="font-serif text-2xl text-forest">Material composition (by recorded mass)</h3>
                <div className="h-72 mt-2"><ResponsiveContainer><PieChart><Pie data={mats} dataKey="value" nameKey="name" innerRadius={62} outerRadius={98} paddingAngle={2}>{mats.map((_,idx)=><Cell key={idx} fill={CHART_COLOURS[idx%CHART_COLOURS.length]}/>)}</Pie><Tooltip formatter={(v:any)=>`${v} kg`}/></PieChart></ResponsiveContainer></div>
                <div className="space-y-1.5">{mats.map((m,idx)=><div key={m.name} className="flex justify-between text-sm"><span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{background:CHART_COLOURS[idx%CHART_COLOURS.length]}}/>{m.name}</span><b className="text-forest">{m.value} kg · {Math.round(m.value/kg*100)}%</b></div>)}</div>
              </div>
              <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6"><h3 className="font-serif text-2xl text-forest">Category distribution</h3>
                <div className="h-72 mt-4"><ResponsiveContainer><BarChart data={cats}><CartesianGrid strokeDasharray="3 3" stroke="#EFE9DC"/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip formatter={(v:any)=>`${v} kg`}/><Bar dataKey="value" name="kg" fill="#254C3A" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>
                <p className="text-xs text-charcoal/50 mt-2">Dominant category: <b className="text-forest">{cats[0]?.name}</b> ({cats[0]? Math.round(cats[0].value/kg*100):0}% of recorded mass).</p>
              </div>
            </div>
            <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
              <h3 className="font-serif text-2xl text-forest">Confidence & data sources</h3>
              <div className="grid sm:grid-cols-3 gap-4 mt-4 text-sm">
                {[['User-entered measurements','Quantities, sources, dates and contamination you recorded in the inventory.', 'Strongest source'],
                  ['Reference material rates','Recovery yields and indicative INR values from the Material Library.', 'Estimate'],
                  ['Visual scan estimates','Any items added via Quick Scan are flagged in notes as reference-based.', 'Weakest — verify']].map(([t,d,b])=>(
                  <div key={t} className="rounded-2xl bg-cream border border-sandlight p-4"><div className="flex justify-between gap-2"><b className="text-forest">{t}</b><Badge tone="brown">{b}</Badge></div><p className="text-charcoal/55 mt-2 leading-relaxed">{d}</p></div>
                ))}
              </div>
              <p className="flex items-start gap-2 text-xs text-charcoal/50 mt-4"><AlertTriangle size={14} className="text-brown shrink-0 mt-0.5"/>Estimated material losses (≈ {Math.max(0,kg-recKg).toFixed(1)} kg) reflect contamination, condition and process yield assumptions — not measured losses. Weigh outputs to verify.</p>
            </div>
          </div>
        )
      )}

      {tab==='Recovery Pathways' && (
        items.length===0 ? <EmptyState icon={<Recycle size={24}/>} title="No pathways yet" text="Add inventory items and ReMatter will map each material to reuse, recycling and specialist routes with handling notes." actions={<BtnPrimary onClick={()=>setTab('Waste Inventory')}><Plus size={15}/> Go to inventory</BtnPrimary>}/>
        : (
          <div className="space-y-4">
            {Array.from(new Set(items.map(i=>i.material))).map(matName=>{
              const m = MATERIALS.find(x=>x.name===matName); const mine = items.filter(i=>i.material===matName)
              return (
                <div key={matName} className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-serif text-2xl text-forest flex items-center gap-2.5"><span className="w-3 h-3 rounded-full" style={{background:m?.colour||'#879B83'}}/>{matName}</h3><Badge>{m? `${Math.round(m.recoveryRate*100)}% reference recovery` : 'Reference rate unavailable'}</Badge></div>
                  <p className="text-sm font-semibold text-charcoal/60 mt-1">{mine.length} inventoried item{mine.length>1?'s':''} · {mine.reduce((s,i)=>s+itemRecoveryKg(i),0).toFixed(2)} kg est. recoverable</p>
                  {m ? <div className="grid md:grid-cols-3 gap-4 mt-4 text-sm">
                    <div className="rounded-2xl bg-cream border border-sandlight p-4"><p className="text-[11px] font-extrabold uppercase tracking-widest text-olive mb-1.5">Recovery methods</p><p className="text-charcoal/65 leading-relaxed">{m.recoveryMethods}</p></div>
                    <div className="rounded-2xl bg-cream border border-sandlight p-4"><p className="text-[11px] font-extrabold uppercase tracking-widest text-olive mb-1.5">Processing considerations</p><p className="text-charcoal/65 leading-relaxed">{m.processing}</p></div>
                    <div className="rounded-2xl bg-[#FDF3E7] border border-[#EED9BE] p-4"><p className="text-[11px] font-extrabold uppercase tracking-widest text-brown mb-1.5">Limitations</p><p className="text-charcoal/65 leading-relaxed">{m.limitations}</p></div>
                  </div> : <p className="text-sm text-charcoal/55 mt-3">No library reference for this material name yet — described as “Other/Mixed”. Add a library material in the inventory editor to unlock pathway guidance.</p>}
                  {(matName.includes('Batter')||matName.includes('Circuit')||matName.includes('Electronic')) && <p className="flex gap-2 mt-4 rounded-2xl bg-[#F7E8E2] text-[#7A3126] text-sm font-semibold px-4 py-3"><AlertTriangle size={16} className="shrink-0 mt-0.5"/>Specialist handling: route through authorised e-waste/battery recyclers only (E-Waste Rules 2022; Battery Waste Rules 2022, India). Do not burn, dump or acid-strip.</p>}
                </div>
              )
            })}
            <p className="text-xs text-charcoal/45">Availability of a route locally is never assumed. Confirm collectors and authorised processors in your area before promising diversion.</p>
          </div>
        )
      )}

      {tab==='Impact Analysis' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Waste diversion potential" value={kg? `${Math.round(recKg/kg*100)}%`:'—'} sub="Share of recorded mass est. recoverable" icon={<Leaf size={19}/>}/>
            <StatCard label="Est. CO₂ avoided" value={`${items.reduce((s,i)=>{const m=MATERIALS.find(x=>x.name===i.material); return s+itemRecoveryKg(i)*(m?m.co2SavedPerKg:1)},0).toFixed(1)} kg`} sub="vs virgin production (reference factors)" icon={<TrendingUp size={19}/>}/>
            <StatCard label="Indicative material value" value={inr(val)} sub="At reference scrap rates — not a quotation" icon={<IndianRupee size={19}/>}/>
            <StatCard label="Hard-to-recover materials" value={String(hardMaterials.length)} sub={hardMaterials.map(h=>h.name).slice(0,2).join(', ')||'None flagged'} icon={<AlertTriangle size={19}/>}/>
          </div>
          <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
            <h3 className="font-serif text-2xl text-forest">Scenario comparison</h3>
            <p className="text-sm text-charcoal/55 mt-1">Same inventory, different ambition. Yields are transparent reference assumptions.</p>
            <div className="space-y-4 mt-5">
              {[['Current practice (segregated, typical collector)',0.72,'Segregation at source, standard dry-waste collection'],['Improved segregation & cleaning',0.88,'Washed, sorted by material/resin, dry storage'],['Specialist / take-back routes',0.96,'Authorised processors for e-waste, batteries, composites']].map(([n,f,d])=>{
                const y = recKg * (f as number) / 0.75 // normalise roughly against blended baseline
                return <div key={n as string}><div className="flex justify-between text-sm"><b className="text-forest">{n}</b><span className="font-bold">{Math.min(kg, y).toFixed(1)} kg recoverable</span></div>
                <div className="h-3 rounded-full bg-sandlight mt-1.5 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-sage to-forest" style={{width:`${kg?Math.min(100, Math.min(kg,y)/kg*100):0}%`}}/></div>
                <p className="text-xs text-charcoal/45 mt-1">{d}</p></div>
              })}
            </div>
            <p className="text-[11px] text-charcoal/40 mt-4">Scenario factors are illustrative multipliers on the library recovery rates. Open <b>Recovery Intelligence</b> for item-level calculation with your own contamination/condition values.</p>
          </div>
        </div>
      )}

      {tab==='Reports' && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-white border border-sandlight shadow-card p-7">
            <FileText className="text-sage" size={26}/><h3 className="font-serif text-2xl text-forest mt-3">Project summary report</h3>
            <p className="text-sm text-charcoal/55 mt-2 leading-relaxed">Summary, material breakdown, recovery estimates and the full inventory — generated from this project’s live records.</p>
            <div className="flex flex-wrap gap-2.5 mt-5">
              <BtnPrimary onClick={()=>{printProjectReport(project, items); logActivity(`Generated PDF/print report for “${project.name}”`, project.id,'report')}}><Download size={15}/> PDF / Print</BtnPrimary>
              <BtnGhost onClick={()=>{exportProjectCSV(project, items); toast('CSV downloaded')}}><Download size={15}/> Download CSV</BtnGhost>
            </div>
          </div>
          <div className="rounded-3xl bg-forest text-ivory p-7 relative overflow-hidden grain">
            <h3 className="relative font-serif text-2xl">At a glance</h3>
            <div className="relative grid grid-cols-2 gap-3 mt-5">
              {[['Items recorded', items.length],['Recorded mass', `${kg.toFixed(1)} kg`],['Est. recoverable', `${recKg.toFixed(1)} kg`],['Indicative value', inr(val)]].map(([k,v])=>(
                <div key={k as string} className="rounded-2xl bg-ivory/10 border border-ivory/10 p-4"><p className="text-[10px] uppercase tracking-wider text-ivory/50 font-bold">{k}</p><p className="font-serif text-2xl mt-1">{v}</p></div>
              ))}
            </div>
            <p className="relative text-xs text-ivory/50 mt-5">Reports state estimates as estimates. No fabricated figures are added.</p>
          </div>
        </div>
      )}
      </motion.div>

      <ItemForm open={itemOpen} onClose={()=>setItemOpen(false)} initial={editItem} projectId={project.id}/>
      <EditProjectModal project={project} open={editOpen} onClose={()=>setEditOpen(false)}/>
      <ConfirmDelete open={delOpen} onClose={()=>setDelOpen(false)} title="Delete this project?" text={`“${project.name}” and its ${items.length} inventory item(s) will be permanently removed from your workspace.`} onConfirm={()=>{deleteProject(project.id); toast('Project deleted'); onBack()}}/>
      {delItem && <DeleteItemHelper item={delItem} close={()=>setDelItem(null)}/>}
    </div>
  )
}
function DeleteItemHelper({ item, close }: { item: WasteItem; close: () => void }) {
  const { deleteItem } = useStore()
  return <Modal open onClose={close} title="Delete inventory item?"><p className="text-sm text-charcoal/65">Remove “{item.name}” from the inventory?</p><div className="flex gap-3 mt-6"><button onClick={()=>{deleteItem(item.id); toast('Item deleted'); close()}} className="flex-1 rounded-xl bg-[#9B3B2E] text-white font-bold py-2.5 text-sm">Delete item</button><BtnGhost onClick={close}>Keep it</BtnGhost></div></Modal>
}
