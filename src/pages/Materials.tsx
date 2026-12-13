import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Recycle, AlertTriangle, BookOpen, IndianRupee, Leaf, Wrench, X } from 'lucide-react'
import { MATERIALS, MATERIAL_CATEGORIES } from '../data/materials'
import type { MaterialRecord } from '../types'
import { SectionTitle, Badge, inputCls } from '../components/ui'
import { inr } from '../lib/utils'

export default function Materials() {
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [sel, setSel] = useState<MaterialRecord|null>(null)
  useEffect(() => { const s = sessionStorage.getItem('rematter_mat_q'); if (s) { setQ(s); sessionStorage.removeItem('rematter_mat_q') } }, [])
  const list = useMemo(()=> MATERIALS.filter(m => (cat==='All'||m.category===cat) && (`${m.name} ${m.applications} ${m.sources} ${m.category}`.toLowerCase().includes(q.toLowerCase()))), [q,cat])
  return (
    <div>
      <SectionTitle kicker="Material Library" title="Know your materials." sub="Properties, sources, recovery methods and limitations for the materials that make up everyday waste — with reference recovery rates and indicative INR values."/>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px] max-w-md"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/35"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search materials, applications, sources…" className={inputCls+' pl-10'}/></div>
        <div className="flex flex-wrap gap-2">{MATERIAL_CATEGORIES.map(c=><button key={c} onClick={()=>setCat(c)} className={`rounded-full px-3.5 py-2 text-xs font-bold border transition ${cat===c?'bg-forest text-ivory border-forest':'bg-white border-sand text-forest hover:border-sage'}`}>{c}</button>)}</div>
      </div>
      {list.length===0 ? <p className="rounded-2xl bg-white border border-sandlight px-5 py-6 text-sm text-charcoal/55">No materials match “{q}”. <button className="font-bold text-forest underline" onClick={()=>{setQ('');setCat('All')}}>Clear search</button></p> : (
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {list.map((m,i)=>(
          <motion.button key={m.id} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*0.03}} onClick={()=>setSel(m)} className="text-left rounded-3xl bg-white border border-sandlight shadow-card p-6 hover:shadow-soft hover:-translate-y-0.5 transition">
            <div className="flex items-start justify-between"><span className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-serif text-lg" style={{background:m.colour}}>{m.name[0]}</span><Badge>{m.category}</Badge></div>
            <h3 className="font-serif text-[22px] text-forest mt-3 leading-tight">{m.name}</h3>
            <p className="text-sm text-charcoal/55 mt-1.5 leading-relaxed line-clamp-2">{m.applications}</p>
            <div className="mt-4"><div className="flex justify-between text-xs font-bold"><span className="text-charcoal/50">Reference recovery</span><span className="text-forest">~{Math.round(m.recoveryRate*100)}%</span></div>
              <div className="h-2 rounded-full bg-sandlight mt-1.5 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-sage to-forest" style={{width:`${m.recoveryRate*100}%`}}/></div></div>
            <div className="flex gap-4 mt-4 text-xs font-bold text-charcoal/55">
              <span className="inline-flex items-center gap-1"><IndianRupee size={12}/>{m.inrPerKg}/kg*</span>
              <span className="inline-flex items-center gap-1"><Leaf size={12}/>{m.co2SavedPerKg} kg CO₂/kg</span>
            </div>
            <p className="text-[11px] font-bold text-forest mt-4">View full record →</p>
          </motion.button>
        ))}
      </div>)}
      <p className="text-[11px] text-charcoal/40 mt-4">* Indicative national reference values for recovered material. Local prices vary — verify with your collector before budgeting.</p>

      {sel && (
        <div className="fixed inset-0 z-[80] bg-charcoal/45 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6" onClick={()=>setSel(null)}>
          <motion.div initial={{y:24,opacity:0}} animate={{y:0,opacity:1}} onClick={e=>e.stopPropagation()} className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-cream shadow-2xl">
            <div className="sticky top-0 bg-forest text-ivory px-6 py-6 flex items-start justify-between grain relative">
              <div className="relative"><Badge tone="sand">{sel.category}</Badge><h3 className="font-serif text-3xl mt-2">{sel.name}</h3><p className="text-ivory/60 text-sm mt-1">{sel.applications}</p></div>
              <button onClick={()=>setSel(null)} className="relative p-2 rounded-full bg-ivory/15 hover:bg-ivory/25"><X size={18}/></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-3">
                {[['Reference recovery',`${Math.round(sel.recoveryRate*100)}%`],['Indicative value',`${inr(sel.inrPerKg)}/kg`],['CO₂ saved',`${sel.co2SavedPerKg} kg/kg`]].map(([k,v])=>(
                  <div key={k} className="rounded-2xl bg-white border border-sandlight p-4 text-center"><p className="text-[10px] font-extrabold uppercase tracking-wider text-charcoal/45">{k}</p><p className="font-serif text-xl text-forest mt-1">{v}</p></div>
                ))}
              </div>
              {[
                [<BookOpen key="i" size={15}/>,'Properties',sel.properties],
                [<Recycle key="i" size={15}/>,'Typical sources',sel.sources],
                [<Recycle key="i" size={15}/>,'Recyclability',sel.recyclability],
                [<Wrench key="i" size={15}/>,'Recovery methods',sel.recoveryMethods],
                [<Wrench key="i" size={15}/>,'Processing considerations',sel.processing],
              ].map(([ic,t,d])=>(
                <div key={t as string}><h4 className="flex items-center gap-2 text-sm font-extrabold text-forest"><span className="text-sage">{ic}</span>{t as string}</h4><p className="text-sm text-charcoal/65 leading-relaxed mt-1.5">{d as string}</p></div>
              ))}
              <div className="rounded-2xl bg-[#FDF3E7] border border-[#EED9BE] p-4"><h4 className="flex items-center gap-2 text-sm font-extrabold text-brown"><AlertTriangle size={15}/>Limitations</h4><p className="text-sm text-charcoal/65 leading-relaxed mt-1.5">{sel.limitations}</p></div>
              <p className="text-[11px] text-charcoal/40">Reference: {sel.reference}. Rates are population-level references, not guarantees for a specific item or locality.</p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
