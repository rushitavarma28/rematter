import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { FolderOpen, Scale, Recycle, Layers, Plus, ScanLine, Sparkles, ArrowRight, Clock3, Boxes } from 'lucide-react'
import { useStore, seededWorkspace } from '../lib/store'
import { projectKg, itemRecoveryKg, fmtDate, inr } from '../lib/utils'
import { StatCard, BtnPrimary, BtnGhost, Badge, EmptyState } from '../components/ui'
import { EXAMPLE_PHOTOS, exampleThumb } from '../data/examples'
import { Images, Play } from 'lucide-react'

export default function Dashboard({ go, openProject, createProject }: { go: (s: any) => void; openProject: (id:string)=>void; createProject: () => void }) {
  const { data, setData, logActivity } = useStore()
  const projects = data?.projects || []; const items = data?.items || []
  const totalKg = projectKg(items); const recKg = items.reduce((s,i)=>s+itemRecoveryKg(i),0)
  const cats = useMemo(()=> new Set(items.map(i=>i.category)).size, [items])
  const recent = [...projects].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0,3)
  const loadDemo = () => { setData(d => ({ ...seededWorkspace(d.profile), profile: d.profile })); logActivity('Demo workspace loaded (labelled sample data)'); }
  const hour = new Date().getHours(); const greeting = hour<12?'Good morning':hour<17?'Good afternoon':'Good evening'

  if (projects.length===0) return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-olive">{greeting}</p>
      <h1 className="font-serif text-4xl text-forest mt-1">{data?.profile.name.split(' ')[0] || 'there'}, let’s find what’s hidden in your waste.</h1>
      <div className="mt-6"><EmptyState icon={<Sparkles size={24}/>} title="Your workspace is ready" text="Create your first project — a household audit, an e-waste inventory, a campus drive — or run a Quick Scan on a single item. Everything you record stays private to this workspace." actions={<>
        <BtnPrimary onClick={createProject}><Plus size={16}/> Create a project</BtnPrimary>
        <BtnGhost onClick={()=>go('scan')}><ScanLine size={16}/> Run a Quick Scan</BtnGhost>
        <BtnGhost onClick={loadDemo}><Sparkles size={16}/> Load demo workspace</BtnGhost>
      </>}/></div>
      <div className="grid sm:grid-cols-3 gap-4 mt-5">
        {[['Household Waste Audit','One week of segregated waste at home.'],['Personal E-Waste Inventory','Devices & batteries for authorised recycling.'],['College Recycling Drive','Campus collection with weighing stations.']].map(([t,d])=>(
          <button key={t} onClick={createProject} className="text-left rounded-3xl bg-white border border-sandlight shadow-card p-6 hover:shadow-soft transition"><Badge>Template</Badge><h3 className="font-serif text-xl text-forest mt-3">{t}</h3><p className="text-sm text-charcoal/55 mt-1">{d}</p></button>
        ))}
      </div>

      <div className="rounded-[28px] bg-forest text-ivory p-6 mt-5 relative overflow-hidden grain">
        <div className="relative flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h3 className="font-serif text-2xl flex items-center gap-2"><Images size={19} className="text-sage"/> Or try an example photo first</h3>
            <p className="text-sm text-ivory/60 mt-1 max-w-lg">Provided by ReMatter via Pexels — tap any photo and it opens in Quick Scan, pre-loaded and ready to analyse.</p>
          </div>
          <button onClick={()=>go('scan')} className="text-sm font-bold text-sage hover:text-ivory">Open Quick Scan →</button>
        </div>
        <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-3">
          {EXAMPLE_PHOTOS.map(ex=>(
            <button key={ex.id} onClick={()=>{sessionStorage.setItem('rematter_example_id', ex.id); go('scan')}} className="group text-left rounded-2xl bg-ivory/[0.07] border border-ivory/10 overflow-hidden hover:bg-ivory/[0.14] hover:-translate-y-0.5 transition">
              <span className="relative block h-24 overflow-hidden"><img src={exampleThumb(ex.id)} alt={ex.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
              <span className="absolute inset-0 bg-gradient-to-t from-charcoal/45 to-transparent"/>
              <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-full bg-forest text-ivory text-[10px] font-extrabold px-2 py-1"><Play size={10}/> Scan</span></span>
              <span className="block px-3 py-2.5"><span className="block text-[13px] font-bold leading-tight">{ex.title}</span><span className="block text-[10px] text-ivory/45 mt-1">{ex.hintCategory} · {ex.photographer}</span></span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-olive">{greeting}</p>
        <h1 className="font-serif text-4xl text-forest mt-1">Welcome back, {data?.profile.name.split(' ')[0]}.</h1>
        <p className="text-sm text-charcoal/55 mt-1.5">Here is what your recorded data says — nothing fabricated.</p></div>
        <div className="flex gap-2.5">
          <BtnGhost onClick={()=>go('scan')}><ScanLine size={15}/> Quick Scan</BtnGhost>
          <BtnPrimary onClick={createProject}><Plus size={15}/> New project</BtnPrimary>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <StatCard label="Active projects" value={String(projects.length)} sub={`${projects.filter(p=>p.visibility==='Private').length} private · ${projects.length-projects.filter(p=>p.visibility==='Private').length} shared/public`} icon={<FolderOpen size={19}/>}/>
        <StatCard label="Recorded waste" value={`${totalKg.toFixed(1)} kg`} sub={`${items.length} items (weight-based)`} icon={<Scale size={19}/>}/>
        <StatCard label="Est. recoverable" value={`${recKg.toFixed(1)} kg`} sub={totalKg? `${Math.round(recKg/totalKg*100)}% of recorded mass`:'Add weighed items'} icon={<Recycle size={19}/>}/>
        <StatCard label="Categories analysed" value={String(cats)} sub={`${data?.scans.length||0} Quick Scan(s) run`} icon={<Layers size={19}/>}/>
      </div>

      <div className="grid lg:grid-cols-5 gap-5 mt-5">
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-3"><h2 className="font-serif text-2xl text-forest">Recently opened projects</h2><button onClick={()=>go('projects')} className="text-sm font-bold text-forest inline-flex items-center gap-1 hover:underline">View all <ArrowRight size={14}/></button></div>
          <div className="space-y-3">
            {recent.map(p=>{ const its=items.filter(i=>i.projectId===p.id); const progress=Math.min(100,Math.round(its.length/10*100)); return (
              <motion.button key={p.id} whileHover={{y:-2}} onClick={()=>openProject(p.id)} className="w-full text-left rounded-3xl bg-white border border-sandlight shadow-card p-5 flex gap-4 items-center">
                <span className="w-12 h-12 rounded-2xl bg-sagelight text-forest flex items-center justify-center shrink-0"><Boxes size={20}/></span>
                <span className="flex-1 min-w-0"><span className="flex flex-wrap items-center gap-2"><b className="text-forest truncate">{p.name}</b><Badge>{p.category}</Badge>{p.isDemo && <Badge tone="brown">Demo</Badge>}</span>
                <span className="block text-xs text-charcoal/50 mt-1">{its.length} items · {projectKg(its).toFixed(1)} kg recorded · updated {fmtDate(p.updatedAt.slice(0,10))}</span>
                <span className="block h-2 rounded-full bg-sandlight mt-2.5 overflow-hidden"><span className="block h-full bg-gradient-to-r from-sage to-forest rounded-full" style={{width:`${progress}%`}}/></span></span>
                <ArrowRight size={17} className="text-sage shrink-0"/>
              </motion.button>)})}
          </div>
        </div>
        <div className="lg:col-span-2 rounded-3xl bg-white border border-sandlight shadow-card p-6 self-start">
          <h2 className="font-serif text-2xl text-forest flex items-center gap-2"><Clock3 size={19} className="text-sage"/> Recent activity</h2>
          <div className="mt-4 space-y-3.5">{(data?.activity||[]).slice(0,6).map(a=>(
            <div key={a.id} className="flex gap-3"><span className="mt-1.5 w-2 h-2 rounded-full bg-sage shrink-0"/><div><p className="text-sm text-charcoal/75 leading-snug">{a.text}</p><p className="text-[11px] text-charcoal/40">{fmtDate(a.createdAt)}</p></div></div>
          ))}</div>
          <div className="border-t border-sandlight mt-5 pt-4 flex gap-2.5">
            <BtnGhost onClick={()=>go('recovery')} className="flex-1 !text-xs">Recovery Intelligence</BtnGhost>
            <BtnGhost onClick={()=>go('reports')} className="flex-1 !text-xs">Reports</BtnGhost>
          </div>
        </div>
      </div>
      <p className="text-xs text-charcoal/40 mt-5">Tip: est. recoverable is {inr(items.reduce((s,i)=>s+(itemRecoveryKg(i)*25),0))} at a blended ~₹25/kg reference — open Recovery Intelligence for per-material figures.</p>
    </div>
  )
}
