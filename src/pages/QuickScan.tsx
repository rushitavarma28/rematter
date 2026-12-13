import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { UploadCloud, ScanLine, Loader2, AlertTriangle, CheckCircle2, Recycle, Leaf, Save, PencilLine, Camera, Info, Images, Play } from 'lucide-react'
import { useStore } from '../lib/store'
import type { ScanResult } from '../types'
import { MATERIALS, ITEM_CATEGORIES } from '../data/materials'
import { EXAMPLE_PHOTOS, exampleThumb, exampleFull, exampleById, type ExamplePhoto } from '../data/examples'
import { sampleImage, classifyFallback } from '../lib/classify'
import { inr, uid } from '../lib/utils'
import { Field, inputCls, BtnPrimary, BtnGhost, Badge, SectionTitle, toast } from '../components/ui'

export default function QuickScan({ onSavedToProject, goProjects }: { onSavedToProject: (id: string) => void; goProjects: () => void }) {
  const { data, addScan, addItem, logActivity } = useStore()
  const [image, setImage] = useState(''); const [fileName, setFileName] = useState('')
  const [itemName, setItemName] = useState(''); const [weight, setWeight] = useState(''); const [unit, setUnit] = useState(data?.profile.defaultUnit || 'kg')
  const [hint, setHint] = useState(''); const [desc, setDesc] = useState('')
  const [busy, setBusy] = useState(false); const [drag, setDrag] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [editMode, setEditMode] = useState(false); const [saveProjectId, setSaveProjectId] = useState('')
  const [loadingExample, setLoadingExample] = useState('')
  const [exampleNote, setExampleNote] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const consumedExample = useRef(false)

  const onFile = (f?: File) => {
    if (!f) return
    if (!f.type.startsWith('image/')) { toast('Please choose an image file'); return }
    const r = new FileReader(); r.onload = () => { setImage(String(r.result)); setFileName(f.name); setResult(null) }; r.readAsDataURL(f)
  }
  const runAnalysis = async (img: string, name: string, hintCat: string, fname: string, descText: string, weightVal: string, unitVal: string) => {
    setBusy(true); setResult(null)
    const stats = await sampleImage(img)
    await new Promise(r=>setTimeout(r, 700))
    const p = classifyFallback({ itemName: name, fileName: fname, hintCategory: hintCat, description: descText, stats })
    const scan: ScanResult = {
      id: uid(), image: img, itemName: name || p.detected.replace(' (reference match)',''), detected: p.detected, category: p.category,
      composition: p.composition, confidence: p.confidence, weight: weightVal ? Number(weightVal) : 0, unit: unitVal,
      description: descText, notes: [...p.notes, ...p.signals], createdAt: new Date().toISOString(),
      sourceLabel: 'Fallback reference classifier — visual estimate, not a verified AI measurement',
    }
    setResult(scan); addScan(scan); setBusy(false); setEditMode(false)
    logActivity(`Quick Scan: “${scan.itemName}” → ${scan.category} (${scan.confidence}% confidence, estimate)`, undefined, 'scan')
    return scan
  }
  const analyse = () => {
    if (!image) return toast('Upload a photo first — or pick an example below')
    void runAnalysis(image, itemName, hint, fileName, desc, weight, unit)
  }

  /* Load one of the provided example photos (Pexels), pre-fill name/hint from
     its title (fully editable afterwards) and run the scan immediately. */
  const loadExample = async (ex: ExamplePhoto) => {
    if (busy || loadingExample) return
    setLoadingExample(ex.id); setExampleNote('')
    const url = exampleFull(ex.id)
    let dataUrl = url
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error('fetch failed')
      const blob = await res.blob()
      dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = reject; r.readAsDataURL(blob)
      })
    } catch { dataUrl = url } // offline/CORS fallback: display + analyse by URL, sampler degrades gracefully
    const fname = ex.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.jpg'
    setImage(dataUrl); setFileName(fname); setItemName(ex.title); setHint(ex.hintCategory)
    setDesc(ex.description); setWeight(ex.suggestedWeight); setUnit('kg')
    setExampleNote(`Example photo: “${ex.title}” by ${ex.photographer} via Pexels. Name, hint${' '}and a suggested weight were pre-filled from the example — edit or clear them and re-analyse anytime.`)
    setLoadingExample('')
    await runAnalysis(dataUrl, ex.title, ex.hintCategory, fname, ex.description, ex.suggestedWeight, 'kg')
    document.getElementById('scan-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Consume an example pre-selected elsewhere (landing page / dashboard).
  useEffect(() => {
    if (consumedExample.current) return
    const id = sessionStorage.getItem('rematter_example_id')
    if (!id) return
    consumedExample.current = true; sessionStorage.removeItem('rematter_example_id')
    const ex = exampleById(id); if (ex) void loadExample(ex)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const recKg = result && result.weight ? (result.weight * (result.unit==='g'?0.001: result.unit==='kg'?1:0)) : 0
  const profileRate = result ? (MATERIALS.find(m=>result.composition.some(c=>c.material===m.name))?.recoveryRate ?? 0.55) : 0.55
  const estRecoverable = recKg * profileRate
  const estValue = result ? result.composition.reduce((s,c)=>{ const m=MATERIALS.find(x=>x.name===c.material); return s + estRecoverable*(c.pct/100)*(m?m.inrPerKg:10) },0) : 0

  const saveToProject = () => {
    if (!result) return
    const targetId = saveProjectId
    if (!targetId) { goProjects(); toast('Create the project first, then save the scan into it'); return }
    const w = result.weight || 1
    addItem({ projectId: targetId, name: result.itemName || result.detected, category: result.category, material: result.composition[0]?.material || 'Other / Mixed',
      quantity: w, unit: result.unit==='custom'?'kg':result.unit, source:'Quick Scan', collectionDate: new Date().toISOString().slice(0,10),
      notes:`Quick Scan estimate (${result.confidence}% confidence) — ${result.sourceLabel}. Composition: ${result.composition.map(c=>`${c.material} ${c.pct}%`).join(', ')}`,
      condition:'Used', contamination:10, image: result.image })
    logActivity(`Saved Quick Scan “${result.itemName}” into a project`, targetId, 'scan')
    toast('Saved to project inventory'); onSavedToProject(targetId)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <SectionTitle kicker="Quick Scan" title="Photograph it. Understand it." sub="Upload a photo and ReMatter proposes a category and reference material composition. A photo cannot verify exact chemistry or weight — every result is labelled with its source and confidence, and you can correct it."/>

      {/* Provided example photos — one click loads + scans */}
      <div className="mb-7 rounded-[28px] bg-forest text-ivory p-5 sm:p-6 relative overflow-hidden grain">
        <div className="relative flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-serif text-2xl flex items-center gap-2"><Images size={20} className="text-sage"/> No photo handy? Try an example</h3>
            <p className="text-sm text-ivory/60 mt-1">Real waste photographs provided by us (Pexels). Tap one — it loads into the scanner and analyses immediately. The name &amp; hint are pre-filled from the example title; edit or clear them anytime.</p>
          </div>
          <Badge tone="sand">{EXAMPLE_PHOTOS.length} examples</Badge>
        </div>
        <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-3">
          {EXAMPLE_PHOTOS.map(ex => {
            const loading = loadingExample === ex.id
            return (
              <button key={ex.id} disabled={!!loadingExample || busy} onClick={() => void loadExample(ex)}
                className="group text-left rounded-2xl bg-ivory/[0.07] border border-ivory/10 overflow-hidden hover:bg-ivory/[0.14] hover:-translate-y-0.5 transition disabled:opacity-70">
                <span className="relative block h-24 overflow-hidden">
                  <img src={exampleThumb(ex.id)} alt={ex.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
                  <span className="absolute inset-0 bg-gradient-to-t from-charcoal/45 to-transparent"/>
                  <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-full bg-forest text-ivory text-[10px] font-extrabold px-2 py-1">
                    {loading ? <Loader2 size={11} className="animate-spin"/> : <Play size={10}/>} {loading ? 'Loading…' : 'Scan'}
                  </span>
                  <span className="absolute top-1.5 left-1.5"><Badge>{ex.hintCategory}</Badge></span>
                </span>
                <span className="block px-3 py-2.5">
                  <span className="block text-[13px] font-bold leading-tight">{ex.title}</span>
                  <span className="block text-[10px] text-ivory/45 mt-1">Photo: {ex.photographer} · Pexels</span>
                </span>
              </button>
            )
          })}
        </div>
        {exampleNote && <p className="relative text-xs text-sage mt-4 flex gap-1.5"><Info size={13} className="shrink-0 mt-0.5"/>{exampleNote}</p>}
      </div>

      <div className="grid lg:grid-cols-5 gap-6 items-start" id="scan-result">
        <div className="lg:col-span-2 space-y-5">
          <div onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);onFile(e.dataTransfer.files?.[0])}}
            onClick={()=>fileRef.current?.click()}
            className={`rounded-[28px] border-2 border-dashed bg-white p-8 text-center cursor-pointer transition ${drag?'border-forest bg-sagelight/40 scale-[1.01]':'border-sage/50 hover:border-forest'}`}>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e=>onFile(e.target.files?.[0])}/>
            {image ? <img src={image} alt="Uploaded waste item" className="rounded-2xl max-h-72 w-full object-cover shadow-card"/> : <>
              <span className="mx-auto w-14 h-14 rounded-2xl bg-sagelight flex items-center justify-center text-forest"><UploadCloud size={26}/></span>
              <p className="font-serif text-2xl text-forest mt-4">Drop a photo here</p>
              <p className="text-sm text-charcoal/55 mt-1">or tap to browse · bottles, packaging, e-waste, food waste…</p>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal/40 mt-4"><Camera size={13}/> Photos stay in your browser workspace in this build</p>
            </>}
            {image && <p className="text-xs font-bold text-forest mt-3">{fileName || 'Image attached'} — tap to replace</p>}
          </div>
          <div className="rounded-3xl bg-white border border-sandlight shadow-card p-6 space-y-4">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-charcoal/45">Optional details — improve the estimate</p>
            <Field label="Item name"><input value={itemName} onChange={e=>setItemName(e.target.value)} placeholder="e.g. Glass pickle jar" className={inputCls}/></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Approx. weight (if known)"><input type="number" min="0" step="any" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="0.25" className={inputCls}/></Field>
              <Field label="Unit"><select value={unit} onChange={e=>setUnit(e.target.value)} className={inputCls}>{['kg','g','pcs','L'].map(u=><option key={u}>{u}</option>)}</select></Field>
            </div>
            <Field label="I think this is… (hint)"><select value={hint} onChange={e=>setHint(e.target.value)} className={inputCls}><option value="">Not sure</option>{ITEM_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></Field>
            <Field label="Description"><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={2} placeholder="Anything visible: markings, resin code, damage, contents…" className={inputCls}/></Field>
            <BtnPrimary onClick={analyse} className="w-full !py-3.5 !text-base">{busy? <><Loader2 size={18} className="animate-spin"/> Analysing image…</> : <><ScanLine size={18}/> Analyse photo</>}</BtnPrimary>
            <p className="flex gap-2 text-[11px] text-charcoal/45 leading-relaxed"><Info size={13} className="shrink-0 mt-0.5"/>No AI model is configured in this build, so ReMatter uses its transparent fallback classifier (keywords + hint + basic colour sampling). It never claims a verified AI identification.</p>
          </div>
        </div>

        <div className="lg:col-span-3">
          {!result && !busy && (
            <div className="rounded-[28px] border border-dashed border-sage/50 bg-cream px-6 py-16 text-center">
              <span className="mx-auto w-14 h-14 rounded-2xl bg-sagelight flex items-center justify-center text-forest"><ScanLine size={24}/></span>
              <h3 className="font-serif text-2xl text-forest mt-4">Your analysis will appear here</h3>
              <p className="text-sm text-charcoal/55 max-w-sm mx-auto mt-2">Detected object, material composition, confidence, recovery pathways and environmental estimates — with honest labels for what is visual, reference-based or user-entered.</p>
              <div className="flex flex-wrap justify-center gap-2 mt-6">{ITEM_CATEGORIES.slice(0,8).map(c=><Badge key={c}>{c}</Badge>)}</div>
            </div>
          )}
          {busy && <div className="rounded-[28px] bg-white border border-sandlight shadow-card px-6 py-20 text-center"><Loader2 size={34} className="animate-spin mx-auto text-forest"/><p className="font-serif text-2xl text-forest mt-4">Reading your photo…</p><p className="text-sm text-charcoal/50 mt-1">Sampling colours and matching reference profiles</p></div>}
          {result && (
            <motion.div initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} className="rounded-[28px] bg-white border border-sandlight shadow-card overflow-hidden">
              <div className="grid sm:grid-cols-5">
                <img src={result.image} alt={result.itemName} className="sm:col-span-2 h-52 sm:h-full w-full object-cover"/>
                <div className="sm:col-span-3 p-6">
                  <div className="flex flex-wrap gap-2"><Badge tone="forest">{result.category}</Badge><Badge tone="brown">Estimate · {result.confidence}% confidence</Badge></div>
                  <h3 className="font-serif text-3xl text-forest mt-2.5 capitalize">{result.itemName.replace(' (reference match)','')}</h3>
                  <p className="text-sm text-charcoal/55 mt-1">{result.detected}</p>
                  <div className="mt-4"><div className="flex justify-between text-xs font-bold"><span>Confidence in this reference match</span><span>{result.confidence}%</span></div>
                    <div className="h-2.5 rounded-full bg-sandlight mt-1.5 overflow-hidden"><motion.div initial={{width:0}} animate={{width:`${result.confidence}%`}} className="h-full bg-gradient-to-r from-sage to-forest rounded-full"/></div>
                    <p className="text-[11px] text-charcoal/45 mt-1.5">Fallback classifier confidence — not a laboratory measurement. Correct it below if wrong.</p></div>
                </div>
              </div>
              <div className="p-6 border-t border-sandlight space-y-6">
                <div>
                  <h4 className="font-serif text-xl text-forest">Likely material composition <span className="text-xs font-sans font-bold text-brown align-middle">· reference-based estimate</span></h4>
                  {editMode ? (
                    <div className="mt-3 space-y-2.5">
                      <Field label="Detected object / item name"><input value={result.itemName} onChange={e=>setResult({...result, itemName:e.target.value})} className={inputCls}/></Field>
                      <Field label="Waste category"><select value={result.category} onChange={e=>setResult({...result, category:e.target.value})} className={inputCls}>{ITEM_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></Field>
                      {result.composition.map((c,i)=>(
                        <div key={i} className="flex gap-2"><select value={c.material} onChange={e=>{const comp=[...result.composition]; comp[i]={...comp[i],material:e.target.value}; setResult({...result,composition:comp})}} className={inputCls}>{MATERIALS.map(m=><option key={m.id}>{m.name}</option>)}<option>Other / Mixed</option></select>
                        <input type="number" min={0} max={100} value={c.pct} onChange={e=>{const comp=[...result.composition]; comp[i]={...comp[i],pct:Number(e.target.value)}; setResult({...result,composition:comp})}} className="w-24 rounded-xl border border-sand bg-white px-3 text-sm"/></div>
                      ))}
                      <p className="text-xs text-charcoal/50">Percentages: {result.composition.reduce((s,c)=>s+c.pct,0)}% total (aim for 100%). Manual corrections are stored with the scan.</p>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2.5">{result.composition.map(c=>(
                      <div key={c.material}><div className="flex justify-between text-sm"><span className="font-semibold text-charcoal/75">{c.material}</span><b className="text-forest">{c.pct}%</b></div>
                      <div className="h-2 rounded-full bg-sandlight mt-1 overflow-hidden"><motion.div initial={{width:0}} animate={{width:`${c.pct}%`}} transition={{duration:.7}} className="h-full bg-sage rounded-full"/></div></div>
                    ))}</div>
                  )}
                  <button onClick={()=>setEditMode(!editMode)} className="inline-flex items-center gap-1.5 text-sm font-bold text-forest mt-3 hover:underline"><PencilLine size={14}/>{editMode?'Done correcting':'Correct category or composition'}</button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-cream border border-sandlight p-4"><p className="text-[10px] font-extrabold uppercase tracking-wider text-charcoal/45">Recovery potential</p><p className="font-serif text-xl text-forest mt-1">{result.weight? `~${estRecoverable.toFixed(2)} kg`:'add weight'}</p><p className="text-[11px] text-charcoal/45">at ~{Math.round(profileRate*100)}% reference yield</p></div>
                  <div className="rounded-2xl bg-cream border border-sandlight p-4"><p className="text-[10px] font-extrabold uppercase tracking-wider text-charcoal/45">Indicative value</p><p className="font-serif text-xl text-forest mt-1">{result.weight? inr(estValue):'—'}</p><p className="text-[11px] text-charcoal/45">reference rates, not a quote</p></div>
                  <div className="rounded-2xl bg-cream border border-sandlight p-4"><p className="text-[10px] font-extrabold uppercase tracking-wider text-charcoal/45">Est. CO₂ saved</p><p className="font-serif text-xl text-forest mt-1">{result.weight? `~${(estRecoverable*(MATERIALS.find(m=>m.name===result.composition[0]?.material)?.co2SavedPerKg||1)).toFixed(2)} kg`:'—'}</p><p className="text-[11px] text-charcoal/45">vs virgin production</p></div>
                </div>
                <div>
                  <h4 className="font-serif text-xl text-forest flex items-center gap-2"><Recycle size={18} className="text-sage"/> Suggested pathways</h4>
                  <ul className="mt-2.5 space-y-2">{result.notes.filter(n=>!n.includes('confidence')&&!n.includes('match')&&!n.includes('prior')).slice(0,4).map((n,i)=><li key={i} className="flex gap-2 text-sm text-charcoal/70 leading-relaxed"><CheckCircle2 size={15} className="text-sage shrink-0 mt-0.5"/>{n}</li>)}</ul>
                </div>
                <div className="rounded-2xl bg-[#FDF3E7] border border-[#EED9BE] px-4 py-3.5">
                  <p className="flex gap-2 text-sm font-semibold text-brown"><AlertTriangle size={16} className="shrink-0 mt-0.5"/>How to read this result</p>
                  <ul className="text-xs text-charcoal/65 mt-1.5 space-y-1 leading-relaxed">
                    <li>• Source: {result.sourceLabel}</li>
                    <li>• Signals used: {result.notes.filter(n=>n.includes('match')||n.includes('prior')||n.includes('observed')).join(' · ')||'item name / hint'}</li>
                    <li>• Weight, if entered ({result.weight? `${result.weight} ${result.unit}`:'none entered'}), is user-entered — never measured from the photo.</li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-sand bg-cream p-5">
                  <h4 className="font-serif text-lg text-forest flex items-center gap-2"><Save size={16}/> Save this scan</h4>
                  {(data?.projects||[]).length===0 ? <p className="text-sm text-charcoal/55 mt-2">You have no projects yet. Create one, then save scans into it.</p> : (
                    <div className="flex flex-wrap gap-2.5 mt-3">
                      <select value={saveProjectId} onChange={e=>setSaveProjectId(e.target.value)} className="flex-1 min-w-[200px] rounded-xl border border-sand bg-white px-3 py-2.5 text-sm font-semibold">
                        <option value="">Choose a project…</option>
                        {(data?.projects||[]).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <BtnPrimary onClick={saveToProject}><Save size={15}/> Save to project</BtnPrimary>
                    </div>
                  )}
                  {(data?.projects||[]).length===0 && <BtnPrimary onClick={goProjects} className="mt-3">Create a project first</BtnPrimary>}
                  <p className="text-[11px] text-charcoal/45 mt-2">Saving adds an inventory item with your entered weight (or 1 unit) and flags the composition as a scan estimate in its notes.</p>
                </div>
                <p className="flex items-center gap-2 text-xs text-charcoal/40"><Leaf size={13} className="text-sage"/> Scan saved to your scan history automatically. {(data?.scans.length||0)>0 && `(${data!.scans.length} scan(s) recorded)`}</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
