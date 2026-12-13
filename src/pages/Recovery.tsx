import { useMemo, useState } from 'react'
import { Recycle, Leaf, IndianRupee, AlertTriangle, RefreshCw, FlaskConical } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import { useStore } from '../lib/store'
import { MATERIALS } from '../data/materials'
import { projectKg, itemRecoveryKg, inr } from '../lib/utils'
import { SectionTitle, Field, inputCls, Badge, StatCard } from '../components/ui'

interface Scenario { name: string; yieldFactor: number; desc: string; colour: string }
const SCENARIOS: Scenario[] = [
  { name:'Reuse as-is', yieldFactor:1.0, desc:'Highest value retention where the item still functions (devices, textiles, containers).', colour:'#A6A17A' },
  { name:'Mechanical recycling', yieldFactor:0.92, desc:'Sorting, washing, shredding and reprocessing into secondary material.', colour:'#254C3A' },
  { name:'Material recovery (specialist)', yieldFactor:0.85, desc:'Authorised smelting/refining/composting for complex or hazardous fractions.', colour:'#879B83' },
  { name:'Energy recovery / disposal', yieldFactor:0.25, desc:'Only where material recovery is unsafe or impractical — last resort, honestly labelled.', colour:'#DED4C1' },
]

export default function Recovery({ openProject }: { openProject: (id:string)=>void }) {
  const { data } = useStore()
  const projects = data?.projects || []
  const [projectId, setProjectId] = useState(projects[0]?.id || '')
  const [materialId, setMaterialId] = useState(MATERIALS[4].id)
  const [qty, setQty] = useState(10); const [contamination, setContamination] = useState(15)
  const [condition, setCondition] = useState(0.92); const [separation, setSeparation] = useState(0.9)
  const [mode, setMode] = useState<'project'|'custom'>('custom')

  const mat = MATERIALS.find(m=>m.id===materialId) || MATERIALS[0]
  const proj = projects.find(p=>p.id===projectId) || projects[0]
  const projItems = proj ? (data?.items||[]).filter(i=>i.projectId===proj.id) : []
  const projKg = projectKg(projItems); const projRec = projItems.reduce((s,i)=>s+itemRecoveryKg(i),0)

  // Transparent calculation: quantity × reference rate × contamination × condition × separation
  const calc = (baseKg: number, rate: number, factor: number) =>
    baseKg * rate * Math.max(0,1-contamination/200) * condition * separation * factor
  const chartData = SCENARIOS.map(s => mode==='custom'
    ? { name: s.name.split('(')[0].trim(), kg: +calc(qty, mat.recoveryRate, s.yieldFactor).toFixed(2), colour: s.colour }
    : { name: s.name.split('(')[0].trim(), kg: +(projRec * s.yieldFactor / 0.9).toFixed(2), colour: s.colour })

  const co2For = (kg: number) => kg * mat.co2SavedPerKg
  const hardest = useMemo(()=> [...MATERIALS].sort((a,b)=>a.recoveryRate-b.recoveryRate).slice(0,3), [])

  return (
    <div className="max-w-6xl mx-auto">
      <SectionTitle kicker="Recovery Intelligence" title="Compare pathways honestly." sub="Adjust quantity, contamination, condition and separation effort — every scenario recomputes from the same transparent formula. Assumptions are shown, never hidden."/>
      <div className="flex gap-2 mb-5">
        {([['custom','Single material'],['project','From a project']] as const).map(([m,l])=>(
          <button key={m} onClick={()=>setMode(m)} className={`rounded-full px-4 py-2.5 text-sm font-bold border transition ${mode===m?'bg-forest text-ivory border-forest':'bg-white border-sand text-forest hover:border-sage'}`}>{l}</button>
        ))}
      </div>

      {mode==='custom' ? (
        <div className="grid lg:grid-cols-5 gap-5 items-start">
          <div className="lg:col-span-2 rounded-3xl bg-white border border-sandlight shadow-card p-6 space-y-5">
            <Field label="Material"><select value={materialId} onChange={e=>setMaterialId(e.target.value)} className={inputCls}>{MATERIALS.map(m=><option key={m.id} value={m.id}>{m.name} — ~{Math.round(m.recoveryRate*100)}%</option>)}</select></Field>
            <Field label={`Quantity — ${qty} kg`}><input type="range" min={1} max={200} value={qty} onChange={e=>setQty(Number(e.target.value))} className="w-full"/></Field>
            <Field label={`Contamination — ${contamination}%`} hint="Food, oil or mixed material. Halves impact at 100%."><input type="range" min={0} max={100} value={contamination} onChange={e=>setContamination(Number(e.target.value))} className="w-full"/></Field>
            <Field label="Condition"><select value={condition} onChange={e=>setCondition(Number(e.target.value))} className={inputCls}><option value={1}>Good / intact</option><option value={0.92}>Used, functional</option><option value={0.7}>Damaged</option></select></Field>
            <Field label="Separation effort"><select value={separation} onChange={e=>setSeparation(Number(e.target.value))} className={inputCls}><option value={1}>Segregated by material</option><option value={0.9}>Mostly segregated</option><option value={0.65}>Mixed waste stream</option></select></Field>
            <div className="rounded-2xl bg-cream border border-sandlight p-4 text-xs text-charcoal/60 leading-relaxed">
              <p className="font-extrabold text-forest flex items-center gap-1.5 mb-1.5"><FlaskConical size={13}/> Calculation</p>
              <p className="font-mono text-[11px] break-words">{qty} kg × {mat.recoveryRate} (reference) × {(1-contamination/200).toFixed(2)} (contamination) × {condition} (condition) × {separation} (separation) × scenario factor</p>
            </div>
          </div>
          <div className="lg:col-span-3 space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <StatCard label="Reference rate" value={`${Math.round(mat.recoveryRate*100)}%`} sub={mat.category} icon={<Recycle size={17}/>}/>
              <StatCard label="Best-case recovered" value={`${calc(qty, mat.recoveryRate, 1).toFixed(1)} kg`} sub="Reuse scenario, your settings" icon={<RefreshCw size={17}/>}/>
              <StatCard label="Indicative value" value={inr(calc(qty, mat.recoveryRate, 0.92)*mat.inrPerKg)} sub="Mechanical recycling scenario" icon={<IndianRupee size={17}/>}/>
            </div>
            <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
              <h3 className="font-serif text-2xl text-forest">Scenario comparison — {mat.name}</h3>
              <div className="h-64 mt-4"><ResponsiveContainer><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#EFE9DC"/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip formatter={(v:any)=>`${v} kg`}/><Bar dataKey="kg" radius={[8,8,0,0]}>{chartData.map(d=><Cell key={d.name} fill={d.colour}/>)}</Bar></BarChart></ResponsiveContainer></div>
              <div className="space-y-2.5 mt-4">{SCENARIOS.map((s,i)=>{ const kgv=chartData[i].kg; return (
                <div key={s.name} className="flex gap-3 items-start rounded-2xl bg-cream border border-sandlight px-4 py-3">
                  <span className="w-3 h-3 rounded-full mt-1 shrink-0" style={{background:s.colour}}/>
                  <div className="flex-1"><div className="flex flex-wrap justify-between gap-2"><b className="text-forest text-sm">{s.name}</b><span className="text-sm font-bold">{kgv} kg · {inr(kgv*mat.inrPerKg)} · ~{co2For(kgv).toFixed(1)} kg CO₂</span></div>
                  <p className="text-xs text-charcoal/55 mt-0.5">{s.desc}</p></div>
                </div>)})}
              </div>
            </div>
            <p className="flex gap-2 text-xs text-charcoal/50 bg-[#FDF3E7] border border-[#EED9BE] rounded-2xl px-4 py-3"><AlertTriangle size={15} className="text-brown shrink-0 mt-0.5"/>Values use reference rates ({inr(mat.inrPerKg)}/kg for {mat.name}). ReMatter does not claim a route exists locally — verify collectors/processors near you. {mat.limitations}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {projects.length===0 ? <p className="rounded-2xl bg-white border border-sandlight px-5 py-6 text-sm text-charcoal/55">Create a project first, then compare its recovery scenarios here.</p> : <>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[240px] max-w-md"><Field label="Project"><select value={projectId} onChange={e=>setProjectId(e.target.value)} className={inputCls}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Field></div>
            {proj && <button onClick={()=>openProject(proj.id)} className="rounded-xl bg-forest text-ivory px-4 py-2.5 text-sm font-bold hover:bg-forest2 transition">Open project workspace</button>}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Recorded mass" value={`${projKg.toFixed(1)} kg`} icon={<Recycle size={17}/>}/>
            <StatCard label="Est. recoverable (blended)" value={`${projRec.toFixed(1)} kg`} sub="With recorded contamination/condition" icon={<RefreshCw size={17}/>}/>
            <StatCard label="Mechanical scenario" value={`${(projRec*0.92/0.9).toFixed(1)} kg`} icon={<Leaf size={17}/>}/>
            <StatCard label="Specialist scenario" value={`${(projRec*0.85/0.9).toFixed(1)} kg`} icon={<IndianRupee size={17}/>}/>
          </div>
          <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
            <h3 className="font-serif text-2xl text-forest">Project scenario comparison</h3>
            <div className="h-64 mt-4"><ResponsiveContainer><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#EFE9DC"/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip formatter={(v:any)=>`${v} kg`}/><Bar dataKey="kg" radius={[8,8,0,0]}>{chartData.map(d=><Cell key={d.name} fill={d.colour}/>)}</Bar></BarChart></ResponsiveContainer></div>
            <p className="text-xs text-charcoal/50 mt-2">Derived from this project’s blended estimate ({projRec.toFixed(1)} kg) with scenario factors shown in the single-material view. Open the project’s Impact tab for detail.</p>
          </div></>}
        </div>
      )}

      <div className="mt-8 rounded-3xl bg-forest text-ivory p-7 relative overflow-hidden grain">
        <div className="relative"><p className="text-[11px] font-extrabold uppercase tracking-widest text-sage">Hardest to recover</p>
        <h3 className="font-serif text-2xl mt-1.5">Materials that need design — and take-back — most</h3>
        <div className="grid sm:grid-cols-3 gap-3 mt-5">{hardest.map(m=>(
          <div key={m.id} className="rounded-2xl bg-ivory/10 border border-ivory/10 p-4"><div className="flex justify-between"><b>{m.name}</b><Badge>{Math.round(m.recoveryRate*100)}%</Badge></div><p className="text-xs text-ivory/55 mt-2 leading-relaxed">{m.limitations}</p></div>
        ))}</div></div>
      </div>
    </div>
  )
}
