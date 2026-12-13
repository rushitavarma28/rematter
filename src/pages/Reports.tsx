import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie } from 'recharts'
import { FileText, Download, ArrowRight, GitCompareArrows, FileSpreadsheet } from 'lucide-react'
import { useStore } from '../lib/store'
import { projectKg, itemRecoveryKg, itemValueINR, categoryTotals } from '../lib/utils'
import { exportProjectCSV, exportAllCSV, printProjectReport } from '../components/ReportExport'
import { SectionTitle, BtnPrimary, BtnGhost, Badge, EmptyState } from '../components/ui'
const COLOURS = ['#254C3A','#879B83','#A6A17A','#795B43','#DED4C1','#6B7A6E']

export default function Reports({ openProject }: { openProject: (id:string)=>void }) {
  const { data } = useStore()
  const projects = data?.projects || []; const items = data?.items || []
  const [a, setA] = useState(''); const [b, setB] = useState('')
  const pa = projects.find(p=>p.id===a) || projects[0]; const pb = projects.find(p=>p.id===b) || projects[1]
  const summarise = (pid?: string) => { const its = items.filter(i=>i.projectId===pid); return { kg: projectKg(its), rec: its.reduce((s,i)=>s+itemRecoveryKg(i),0), val: its.reduce((s,i)=>s+itemValueINR(i),0), n: its.length, cats: categoryTotals(its) } }
  const compareData = [pa,pb].filter(Boolean).map(p=>{ const s=summarise(p!.id); return { name: p!.name.length>22? p!.name.slice(0,22)+'…':p!.name, kg:+s.kg.toFixed(1), recoverable:+s.rec.toFixed(1) } })
  const allCats = categoryTotals(items)

  if (!projects.length) return <div><SectionTitle kicker="Reports" title="Reports that mean something."/><EmptyState icon={<FileText size={24}/>} title="No projects to report on yet" text="Create a project and record inventory — reports are generated from your real records, never fabricated."/></div>

  return (
    <div>
      <SectionTitle kicker="Reports · Project Intelligence" title="Reports & comparisons." sub="Every figure below is computed live from your stored projects. Export a project PDF/print report or CSV, or download everything at once."/>
      <div className="flex flex-wrap gap-2.5 mb-6">
        <BtnPrimary onClick={()=>exportAllCSV(projects, items)}><FileSpreadsheet size={15}/> Download all data (CSV)</BtnPrimary>
        <span className="text-xs text-charcoal/45 self-center">{projects.length} project(s) · {items.length} item(s) · {data?.scans.length||0} scan(s)</span>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        {projects.map(p=>{ const s=summarise(p.id); return (
          <div key={p.id} className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
            <div className="flex items-start justify-between gap-2"><h3 className="font-serif text-xl text-forest leading-snug">{p.name}</h3><Badge>{p.category}</Badge></div>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              <div className="rounded-xl bg-cream border border-sandlight py-2.5"><p className="text-[10px] font-extrabold uppercase text-charcoal/40">Recorded</p><p className="font-serif text-lg text-forest">{s.kg.toFixed(1)} kg</p></div>
              <div className="rounded-xl bg-cream border border-sandlight py-2.5"><p className="text-[10px] font-extrabold uppercase text-charcoal/40">Recoverable</p><p className="font-serif text-lg text-forest">{s.rec.toFixed(1)} kg</p></div>
              <div className="rounded-xl bg-cream border border-sandlight py-2.5"><p className="text-[10px] font-extrabold uppercase text-charcoal/40">Items</p><p className="font-serif text-lg text-forest">{s.n}</p></div>
            </div>
            <p className="text-xs text-charcoal/50 mt-3">Top category: <b className="text-forest">{s.cats[0]?.name || '—'}</b>{s.cats[0]? ` (${s.kg?Math.round(s.cats[0].value/s.kg*100):0}%)`:''}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <button onClick={()=>printProjectReport(p, items.filter(i=>i.projectId===p.id))} className="inline-flex items-center gap-1.5 rounded-lg bg-forest text-ivory text-xs font-bold px-3 py-2 hover:bg-forest2 transition"><Download size={13}/> PDF / Print</button>
              <button onClick={()=>exportProjectCSV(p, items.filter(i=>i.projectId===p.id))} className="inline-flex items-center gap-1.5 rounded-lg border border-sand text-forest text-xs font-bold px-3 py-2 hover:border-sage transition"><FileSpreadsheet size={13}/> CSV</button>
              <button onClick={()=>openProject(p.id)} className="inline-flex items-center gap-1.5 rounded-lg text-forest text-xs font-bold px-3 py-2 hover:bg-sagelight/60 transition">Workspace <ArrowRight size={13}/></button>
            </div>
          </div>)})}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-3xl bg-white border border-sandlight shadow-card p-6">
          <h3 className="font-serif text-2xl text-forest flex items-center gap-2"><GitCompareArrows size={20} className="text-sage"/> Compare projects</h3>
          <div className="flex flex-wrap gap-3 mt-4">
            <select value={pa?.id||''} onChange={e=>setA(e.target.value)} className="flex-1 min-w-[180px] rounded-xl border border-sand bg-white px-3 py-2.5 text-sm font-semibold">{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <span className="self-center font-serif text-xl text-charcoal/30">vs</span>
            <select value={pb?.id||''} onChange={e=>setB(e.target.value)} className="flex-1 min-w-[180px] rounded-xl border border-sand bg-white px-3 py-2.5 text-sm font-semibold">{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
          </div>
          {compareData.length>1 ? <div className="h-72 mt-4"><ResponsiveContainer><BarChart data={compareData}><CartesianGrid strokeDasharray="3 3" stroke="#EFE9DC"/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip/><Bar dataKey="kg" name="Recorded kg" fill="#DED4C1" radius={[8,8,0,0]}/><Bar dataKey="recoverable" name="Est. recoverable kg" fill="#254C3A" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>
          : <p className="text-sm text-charcoal/50 mt-4">Create a second project to compare recorded and recoverable mass side by side.</p>}
          <p className="text-xs text-charcoal/45 mt-2">Which is most frequent? Which recovers best? The bars answer from your records — non-weight units excluded from kg bars.</p>
        </div>
        <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6">
          <h3 className="font-serif text-2xl text-forest">All projects · category mix</h3>
          {allCats.length? <><div className="h-56 mt-2"><ResponsiveContainer><PieChart><Pie data={allCats} dataKey="value" nameKey="name" innerRadius={52} outerRadius={84} paddingAngle={2}>{allCats.map((_,i)=><Cell key={i} fill={COLOURS[i%COLOURS.length]}/>)}</Pie><Tooltip formatter={(v:any)=>`${v} kg`}/></PieChart></ResponsiveContainer></div>
          <div className="space-y-1.5">{allCats.map((c,i)=><div key={c.name} className="flex justify-between text-sm"><span className="inline-flex gap-2 items-center"><span className="w-2.5 h-2.5 rounded-full" style={{background:COLOURS[i%COLOURS.length]}}/>{c.name}</span><b className="text-forest">{c.value} kg</b></div>)}</div></>
          : <p className="text-sm text-charcoal/50 mt-3">No weight-based items yet across projects.</p>}
        </div>
      </div>
      <p className="text-xs text-charcoal/40 mt-5">PDF reports open a print-ready page generated from live project data (choose “Save as PDF” in the print dialog). CSVs include estimates labelled as estimates.</p>
    </div>
  )
}
