import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, FolderOpen, MapPin, Users, Eye } from 'lucide-react'
import { useStore } from '../lib/store'
import { projectKg, itemRecoveryKg, fmtDate } from '../lib/utils'
import { SectionTitle, BtnPrimary, Badge, EmptyState, inputCls } from '../components/ui'

export default function Projects({ openProject, createProject }: { openProject: (id:string)=>void; createProject: ()=>void }) {
  const { data } = useStore()
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All')
  const projects = data?.projects || []; const items = data?.items || []
  const cats = ['All', ...Array.from(new Set(projects.map(p=>p.category)))]
  const filtered = projects.filter(p => (cat==='All'||p.category===cat) && (`${p.name} ${p.description} ${p.location}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle kicker="My Projects" title="Every project, its own world." sub="Separate inventories, analyses and reports. Private by default."/>
        <BtnPrimary onClick={createProject} className="mb-6"><Plus size={16}/> New project</BtnPrimary>
      </div>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px] max-w-sm"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/35"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search projects…" className={inputCls+' pl-10'}/></div>
        <div className="flex flex-wrap gap-2">{cats.map(c=><button key={c} onClick={()=>setCat(c)} className={`rounded-full px-3.5 py-2 text-xs font-bold border transition ${cat===c?'bg-forest text-ivory border-forest':'bg-white border-sand text-forest hover:border-sage'}`}>{c}</button>)}</div>
      </div>
      {projects.length===0 ? <EmptyState icon={<FolderOpen size={24}/>} title="No projects yet" text="Start from a template (household audit, e-waste collection, campus drive…) or create a blank custom project." actions={<BtnPrimary onClick={createProject}><Plus size={15}/> Create your first project</BtnPrimary>}/>
      : filtered.length===0 ? <p className="rounded-2xl bg-white border border-sandlight px-5 py-6 text-sm text-charcoal/55">No projects match. <button className="font-bold text-forest underline" onClick={()=>{setQ('');setCat('All')}}>Clear filters</button></p>
      : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p,i)=>{ const its=items.filter(x=>x.projectId===p.id); const kg=projectKg(its); const progress=Math.min(100,Math.round(its.length/10*100)); return (
          <motion.button key={p.id} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}} onClick={()=>openProject(p.id)} className="text-left rounded-3xl bg-white border border-sandlight shadow-card p-6 hover:shadow-soft hover:-translate-y-0.5 transition">
            <div className="flex items-center justify-between gap-2"><Badge>{p.category}</Badge><span className="inline-flex items-center gap-1 text-[11px] font-bold text-charcoal/45"><Eye size={12}/>{p.visibility}</span></div>
            <h3 className="font-serif text-[22px] text-forest mt-3 leading-snug">{p.name}{p.isDemo && <span className="ml-2 align-middle"><Badge tone="brown">Demo</Badge></span>}</h3>
            <p className="text-sm text-charcoal/55 mt-1.5 leading-relaxed line-clamp-2 min-h-[42px]">{p.description||'No description yet.'}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-charcoal/45 mt-3">
              {p.location && <span className="inline-flex items-center gap-1"><MapPin size={11}/>{p.location}</span>}
              <span className="inline-flex items-center gap-1"><Users size={11}/>{p.collaborators.length} people</span><span>Updated {fmtDate(p.updatedAt.slice(0,10))}</span>
            </div>
            <div className="mt-4"><div className="flex justify-between text-[11px] font-bold"><span className="text-charcoal/45">{its.length} items · {kg.toFixed(1)} kg · {its.reduce((s,x)=>s+itemRecoveryKg(x),0).toFixed(1)} kg recoverable</span><span className="text-forest">{progress}%</span></div>
            <div className="h-2 rounded-full bg-sandlight mt-1.5 overflow-hidden"><div className="h-full bg-gradient-to-r from-sage to-forest rounded-full" style={{width:`${progress}%`}}/></div></div>
            <p className="text-xs font-bold text-forest mt-4">Open workspace →</p>
          </motion.button>)})}
      </div>}
    </div>
  )
}
