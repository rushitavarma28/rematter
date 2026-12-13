import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { Leaf, ScanLine, FolderPlus, Recycle, ArrowRight, ArrowDown, Layers, TrendingUp, Globe2, ShieldCheck, Sparkles, Boxes, FlaskConical, HandHeart } from 'lucide-react'
import { MATERIALS } from '../data/materials'
import { EXAMPLE_PHOTOS, exampleThumb } from '../data/examples'
import { Images, Play } from 'lucide-react'
import { ParallaxBotanical } from '../components/Botanical'

export default function Landing({ onStart, onTryExample }: { onStart: (intent?: 'scan') => void; onTryExample: (id: string) => void }) {
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  /* Parallax: layers move at different rates against scroll (transform-only,
     GPU-friendly). Hero layers ease up/down with page scroll; the materials
     and circular sections drift as they pass through the viewport. */
  const { scrollY, scrollYProgress } = useScroll()
  const progressScaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })
  const heroTextY = useTransform(scrollY, [0, 700], [0, -36])
  const heroCardY = useTransform(scrollY, [0, 700], [0, 54])
  const heroOrbY = useTransform(scrollY, [0, 700], [0, 120])
  const heroOrbY2 = useTransform(scrollY, [0, 700], [0, -80])
  const materialsRef = useRef<HTMLElement>(null)
  const { scrollYProgress: matProgress } = useScroll({ target: materialsRef, offset: ['start end', 'end start'] })
  const matCardY = useTransform(matProgress, [0, 1], [34, -34])
  const matTextY = useTransform(matProgress, [0, 1], [-16, 16])
  const matOrbY = useTransform(matProgress, [0, 1], [-40, 60])
  const circularRef = useRef<HTMLElement>(null)
  const { scrollYProgress: circProgress } = useScroll({ target: circularRef, offset: ['start end', 'end start'] })
  const circCardY = useTransform(circProgress, [0, 1], [26, -26])
  const circTextY = useTransform(circProgress, [0, 1], [-14, 14])
  const stats = [
    { k: 'PET bottle', v: '82% PET', c: '#879B83' }, { k: 'Aluminium can', v: '₹110/kg value', c: '#A6A17A' },
    { k: 'Circuit board', v: 'Cu + Au traces', c: '#795B43' }, { k: 'Cardboard', v: '75% recoverable', c: '#254C3A' },
  ]
  return (
    <div className="bg-ivory texture min-h-screen overflow-x-hidden">
      {/* Scroll progress */}
      <motion.div style={{ scaleX: progressScaleX }} className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-sage via-olive to-forest z-[60]"/>
      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur bg-ivory/85 border-b border-sandlight">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <button onClick={() => window.scrollTo({top:0,behavior:'smooth'})} className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-forest flex items-center justify-center text-ivory"><Leaf size={18}/></span>
            <span className="font-serif text-[22px] text-forest">ReMatter</span>
          </button>
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-charcoal/65">
            {[['How it works','how'],['Material intelligence','materials'],['Two ways','ways'],['Circular economy','circular']].map(([l,id])=>(
              <button key={id} onClick={()=>scrollTo(id)} className="hover:text-forest transition">{l}</button>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <button onClick={() => onStart()} className="rounded-xl bg-forest text-ivory text-sm font-bold px-4 py-2.5 hover:bg-forest2 transition shadow-soft">Get started — just your name</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative grain">
        <motion.div style={{ y: heroOrbY }} className="pointer-events-none absolute -left-28 top-24 w-80 h-80 rounded-full bg-sage/20 blur-3xl"/>
        <motion.div style={{ y: heroOrbY2 }} className="pointer-events-none absolute -right-24 bottom-0 w-96 h-96 rounded-full bg-olive/20 blur-3xl"/>
        <ParallaxBotanical variant="sprig" depth="slow" opacity={0.32} className="pointer-events-none absolute -left-7 top-44 w-44 text-sage hidden md:block" rotateClass="-rotate-[10deg]"/>
        <ParallaxBotanical variant="fern" depth="fast" opacity={0.28} className="pointer-events-none absolute -right-5 top-16 w-40 text-olive hidden lg:block" rotateClass="rotate-[12deg]"/>
        <ParallaxBotanical variant="eucalyptus" depth="mid" opacity={0.22} className="pointer-events-none absolute right-[38%] bottom-[-2rem] w-32 text-sage hidden xl:block" rotateClass="rotate-[6deg]"/>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center relative">
          <motion.div style={{ y: heroTextY }} className="lg:col-span-6">
          <motion.div initial={{opacity:0, y:24}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
            <span className="inline-flex items-center gap-2 rounded-full border border-sage/40 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-forest"><Sparkles size={13}/> Material intelligence & recovery</span>
            <h1 className="font-serif text-[52px] sm:text-7xl leading-[1.02] text-forest mt-6">Give materials<br/>another <em className="text-olive not-italic font-serif italic">purpose.</em></h1>
            <p className="text-lg text-charcoal/65 leading-relaxed mt-6 max-w-lg">ReMatter helps you see the resources hidden inside the waste you throw away — identify materials from a photo, track them across projects, and find honest, evidence-based recovery pathways.</p>
            <div className="flex flex-wrap gap-3 mt-8">
              <button onClick={() => onStart('scan')} className="inline-flex items-center gap-2 rounded-2xl bg-forest text-ivory font-bold px-6 py-3.5 shadow-soft hover:bg-forest2 transition"><ScanLine size={18}/> Start a Quick Scan</button>
              <button onClick={() => onStart()} className="inline-flex items-center gap-2 rounded-2xl bg-white border border-sand font-bold px-6 py-3.5 text-forest hover:border-sage transition"><FolderPlus size={18}/> Create a Project</button>
            </div>
            <p className="flex items-center gap-2 text-xs text-charcoal/45 mt-5"><ShieldCheck size={14} className="text-sage"/> Estimates are labelled honestly — a photo never pretends to be a measurement.</p>
            <button onClick={()=>scrollTo('how')} className="mt-10 hidden lg:inline-flex items-center gap-2 text-sm font-bold text-forest/70 hover:text-forest">How ReMatter works <ArrowDown size={15} className="animate-bounce"/></button>
          </motion.div>
          </motion.div>

          <motion.div style={{ y: heroCardY }} initial={{opacity:0, scale:.96}} animate={{opacity:1, scale:1}} transition={{duration:.8, delay:.15}} className="lg:col-span-6 relative">
            <div className="relative rounded-[32px] bg-forest text-ivory p-6 sm:p-8 shadow-2xl overflow-hidden">
              <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-sage/25 blur-2xl"/>
              <div className="absolute -left-10 bottom-0 w-56 h-56 rounded-full bg-olive/20 blur-2xl"/>
              <div className="relative">
                <div className="flex items-center justify-between"><span className="text-xs font-extrabold uppercase tracking-[0.2em] text-sage">Quick Scan · reference analysis</span><span className="rounded-full bg-ivory/15 px-2.5 py-1 text-[11px] font-bold">Estimate</span></div>
                <div className="mt-6 rounded-2xl bg-ivory/10 border border-ivory/15 p-5">
                  <p className="font-serif text-2xl">Plastic bottle, 500 ml</p>
                  <p className="text-ivory/60 text-sm mt-1">Visually detected · reference-based composition</p>
                  <div className="mt-5 space-y-3">
                    {[['PET plastic',82,'#879B83'],['Polypropylene cap',10,'#A6A17A'],['Label & adhesive',8,'#DED4C1']].map(([n,v,c])=>(
                      <div key={n as string}><div className="flex justify-between text-xs font-bold"><span>{n}</span><span>{v}%</span></div>
                      <div className="h-2 rounded-full bg-ivory/15 mt-1.5 overflow-hidden"><motion.div initial={{width:0}} animate={{width:`${v}%`}} transition={{duration:1, delay:.4}} className="h-full rounded-full" style={{background:c as string}}/></div></div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {[['Recovery potential','~72%'],['Est. CO₂ saved','1.8 kg / kg'],['Best route','Mechanical recycling']].map(([k,v])=>(
                    <div key={k} className="rounded-2xl bg-ivory/10 border border-ivory/10 p-3.5"><p className="text-[10px] uppercase tracking-wider text-ivory/50 font-bold">{k}</p><p className="font-serif text-lg mt-1 leading-tight">{v}</p></div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-5">
                  {stats.map(s=><span key={s.k} className="inline-flex items-center gap-1.5 rounded-full bg-ivory/10 px-3 py-1.5 text-xs font-semibold"><span className="w-2 h-2 rounded-full" style={{background:s.c}}/>{s.k} · {s.v}</span>)}
                </div>
              </div>
            </div>
            <motion.div animate={{y:[0,-8,0]}} transition={{repeat:Infinity, duration:5}} className="absolute -bottom-5 -left-3 sm:-left-6 bg-white rounded-2xl shadow-xl border border-sandlight px-4 py-3 flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-sagelight flex items-center justify-center text-forest"><Recycle size={17}/></span>
              <div><p className="text-sm font-extrabold text-forest leading-none">Every item, accounted for</p><p className="text-[11px] text-charcoal/50 mt-1">Inventories · pathways · reports</p></div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 relative">
        <ParallaxBotanical variant="eucalyptus" depth="slow" opacity={0.26} className="pointer-events-none absolute -left-12 top-36 w-40 text-sage hidden md:block" rotateClass="rotate-[8deg]"/>
        <ParallaxBotanical variant="sprig" depth="fast" opacity={0.2} className="pointer-events-none absolute -right-8 bottom-16 w-36 text-olive hidden lg:block" rotateClass="rotate-[14deg]"/>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-olive">How ReMatter works</p>
        <h2 className="font-serif text-4xl sm:text-5xl text-forest mt-2 max-w-2xl">From discarded object to understood material.</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {[
            {n:'01', icon:<ScanLine size={22}/>, t:'Photograph & identify', d:'Upload a photo of any waste item. ReMatter proposes a category and reference material composition — clearly labelled as an estimate, with confidence and the reasoning shown.'},
            {n:'02', icon:<Layers size={22}/>, t:'Measure & inventory', d:'Add real quantities in grams, kilograms, litres or pieces. Your measurements are kept distinct from visual estimates and reference data — always.'},
            {n:'03', icon:<TrendingUp size={22}/>, t:'Recover & report', d:'Compare reuse, recycling and specialist scenarios with transparent yield assumptions, indicative INR values, and exportable project reports.'},
          ].map((c,i)=>(
            <motion.div key={c.n} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.12}} className="rounded-3xl bg-white border border-sandlight shadow-card p-7">
              <div className="flex items-center justify-between"><span className="w-11 h-11 rounded-2xl bg-sagelight text-forest flex items-center justify-center">{c.icon}</span><span className="font-serif text-3xl text-sand">{c.n}</span></div>
              <h3 className="font-serif text-2xl text-forest mt-5">{c.t}</h3><p className="text-sm text-charcoal/60 leading-relaxed mt-2">{c.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Material intelligence */}
      <section id="materials" ref={materialsRef} className="bg-forest text-ivory relative overflow-hidden">
        <motion.div style={{ y: matOrbY }} className="pointer-events-none absolute -top-32 right-[-8rem] w-[28rem] h-[28rem] rounded-full bg-sage/15 blur-3xl"/>
        <motion.div style={{ y: matOrbY }} className="pointer-events-none absolute -bottom-40 left-[-6rem] w-96 h-96 rounded-full bg-olive/10 blur-3xl"/>
        <ParallaxBotanical variant="sprig" depth="slow" opacity={0.3} className="pointer-events-none absolute -left-6 bottom-8 w-48 text-sage hidden md:block" rotateClass="-rotate-[8deg]"/>
        <ParallaxBotanical variant="fern" depth="fast" opacity={0.26} className="pointer-events-none absolute -right-4 top-14 w-44 text-olive hidden lg:block" rotateClass="rotate-[10deg]"/>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center relative">
          <motion.div style={{ y: matTextY }}>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-sage">Material intelligence</p>
            <h2 className="font-serif text-4xl sm:text-5xl mt-2 leading-tight">A living library of the<br/>materials around us.</h2>
            <p className="text-ivory/65 leading-relaxed mt-5 max-w-md">Every material in ReMatter carries its properties, typical sources, recovery methods, processing considerations and limitations — so recommendations are grounded, not generic.</p>
            <div className="grid grid-cols-2 gap-3 mt-8 max-w-md">
              {MATERIALS.slice(0,8).map(m=>(
                <button key={m.id} onClick={() => onStart()} className="text-left rounded-2xl bg-ivory/[0.07] border border-ivory/10 px-4 py-3 hover:bg-ivory/[0.13] transition">
                  <span className="flex items-center gap-2 text-sm font-bold"><span className="w-2.5 h-2.5 rounded-full shrink-0" style={{background:m.colour}}/>{m.name}</span>
                  <span className="block text-[11px] text-ivory/50 mt-1">{m.category} · ~{Math.round(m.recoveryRate*100)}% recovery</span>
                </button>
              ))}
            </div>
            <button onClick={() => onStart()} className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-sage hover:text-ivory transition">Explore the full library <ArrowRight size={15}/></button>
          </motion.div>
          <motion.div style={{ y: matCardY }} className="rounded-[28px] bg-ivory text-charcoal p-7 shadow-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-olive">Recovery intelligence, explained</p>
            <h3 className="font-serif text-3xl text-forest mt-2">Why aluminium beats plastic film</h3>
            <div className="space-y-4 mt-6">
              {[['Aluminium cans',88,'Metal value + save ~95% energy vs virgin'],['PET bottles',72,'Established collection & pelletising'],['Cardboard (dry)',75,'Fibres shorten each cycle — keep dry'],['Multi-layer sachets',25,'Bonded layers defeated by basic sorting']].map(([n,v,d])=>(
                <div key={n as string}><div className="flex justify-between text-sm font-bold text-forest"><span>{n}</span><span>{v}%</span></div>
                <div className="h-2.5 rounded-full bg-sandlight mt-1.5 overflow-hidden"><motion.div initial={{width:0}} whileInView={{width:`${v}%`}} viewport={{once:true}} transition={{duration:.9}} className="h-full rounded-full bg-gradient-to-r from-sage to-forest"/></div>
                <p className="text-xs text-charcoal/50 mt-1">{d}</p></div>
              ))}
            </div>
            <p className="text-[11px] text-charcoal/40 mt-5 border-t border-sandlight pt-4">Indicative reference rates. ReMatter adjusts for your recorded contamination, condition and separation effort — and shows its assumptions.</p>
          </motion.div>
        </div>
      </section>

      {/* Two ways */}
      <section id="ways" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 relative">
        <ParallaxBotanical variant="eucalyptus" depth="mid" opacity={0.24} className="pointer-events-none absolute -left-10 top-24 w-36 text-sage hidden lg:block" rotateClass="rotate-[7deg]"/>
        <ParallaxBotanical variant="sprig" depth="fast" opacity={0.18} className="pointer-events-none absolute -right-6 bottom-10 w-32 text-olive hidden md:block" rotateClass="rotate-[12deg]"/>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-olive">Two ways to use ReMatter</p>
        <h2 className="font-serif text-4xl sm:text-5xl text-forest mt-2">A quick answer, or a complete project.</h2>
        <div className="grid md:grid-cols-2 gap-5 mt-10">
          <div className="rounded-[28px] bg-white border border-sandlight shadow-card p-8">
            <span className="w-12 h-12 rounded-2xl bg-sagelight text-forest flex items-center justify-center"><ScanLine size={22}/></span>
            <h3 className="font-serif text-3xl text-forest mt-5">Quick Scan</h3>
            <p className="text-sm text-charcoal/60 leading-relaxed mt-2">One photo, one item. Get an identification, likely composition, recovery pathways and environmental estimates in seconds — then save it to a project if you want to keep it.</p>
            <ul className="mt-5 space-y-2.5 text-sm text-charcoal/70">{['Plastic, glass, metal, paper & cardboard','E-waste, boards & batteries','Organic waste and mixed items'].map(x=><li key={x} className="flex gap-2"><Leaf size={15} className="text-sage mt-0.5 shrink-0"/>{x}</li>)}</ul>
            <button onClick={() => onStart()} className="mt-7 inline-flex items-center gap-2 font-bold text-forest hover:gap-3 transition-all">Try a Quick Scan <ArrowRight size={16}/></button>
          </div>
          <div className="rounded-[28px] bg-forest text-ivory p-8 shadow-soft relative overflow-hidden">
            <div className="absolute -right-14 -top-14 w-52 h-52 rounded-full bg-sage/20 blur-2xl"/>
            <span className="relative w-12 h-12 rounded-2xl bg-ivory/15 flex items-center justify-center"><FolderPlus size={22}/></span>
            <h3 className="relative font-serif text-3xl mt-5">Full Projects</h3>
            <p className="relative text-sm text-ivory/65 leading-relaxed mt-2">Household audits, campus drives, e-waste collections, industrial scrap. Separate inventories, quantities, analyses, scenarios and reports for every project you run.</p>
            <ul className="relative mt-5 space-y-2.5 text-sm text-ivory/80">{['Templates for common audits','Material & impact analysis with charts','Scenario comparison and PDF/CSV reports'].map(x=><li key={x} className="flex gap-2"><Boxes size={15} className="text-sage mt-0.5 shrink-0"/>{x}</li>)}</ul>
            <button onClick={() => onStart()} className="relative mt-7 inline-flex items-center gap-2 font-bold text-sage hover:text-ivory hover:gap-3 transition-all">Create a project <ArrowRight size={16}/></button>
          </div>
        </div>

        <div className="mt-14">
          <p className="text-sm font-extrabold uppercase tracking-widest text-charcoal/45 mb-4 text-center">Built for every scale</p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {['Households','Students & colleges','Communities','Recycling businesses','Industry & workshops','Researchers','Municipal teams'].map(c=>(
              <span key={c} className="rounded-full bg-white border border-sand px-4 py-2 text-sm font-bold text-forest">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Try with an example photo */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="rounded-[32px] bg-white border border-sandlight shadow-card p-6 sm:p-10 relative overflow-hidden">
          <ParallaxBotanical variant="fern" depth="slow" opacity={0.22} className="pointer-events-none absolute -right-5 -top-8 w-40 text-sage hidden md:block" rotateClass="rotate-[16deg]"/>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-olive flex items-center gap-1.5"><Images size={13}/> No photo handy?</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-forest mt-1.5">Try a scan on one of our example photos.</h2>
              <p className="text-sm text-charcoal/55 mt-2 max-w-xl">Real waste photographs provided by ReMatter (via Pexels). Pick one and it opens straight into Quick Scan, pre-loaded and ready to analyse — then correct the result like your own photo.</p>
            </div>
            <button onClick={() => onStart()} className="text-sm font-bold text-forest hover:underline">How scanning works ↑</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 mt-6">
            {EXAMPLE_PHOTOS.slice(0, 7).map(ex => (
              <button key={ex.id} onClick={() => onTryExample(ex.id)} className="group text-left rounded-2xl overflow-hidden border border-sandlight bg-cream hover:shadow-soft hover:-translate-y-0.5 transition">
                <span className="relative block h-28 overflow-hidden">
                  <img src={exampleThumb(ex.id)} alt={ex.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
                  <span className="absolute inset-0 bg-gradient-to-t from-charcoal/50 to-transparent"/>
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-forest text-ivory text-[10px] font-extrabold px-2 py-1"><Play size={10}/> Try scan</span>
                </span>
                <span className="block px-3 py-2.5"><span className="block text-[13px] font-bold text-forest leading-tight">{ex.title}</span><span className="block text-[10px] text-charcoal/45 mt-1">{ex.hintCategory} · Photo: {ex.photographer}</span></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Circular */}
      <section id="circular" ref={circularRef} className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 relative">
        <div className="rounded-[32px] bg-sandlight/70 border border-sand px-6 py-12 sm:p-14 grid lg:grid-cols-12 gap-10 items-center overflow-hidden relative">
          <ParallaxBotanical variant="sprig" depth="slow" opacity={0.28} className="pointer-events-none absolute -left-5 bottom-4 w-40 text-sage hidden md:block" rotateClass="-rotate-[9deg]"/>
          <ParallaxBotanical variant="eucalyptus" depth="fast" opacity={0.22} className="pointer-events-none absolute -right-4 top-6 w-36 text-olive hidden lg:block" rotateClass="rotate-[10deg]"/>
          <motion.div style={{ y: circTextY }} className="lg:col-span-7 relative">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-brown">The circular economy</p>
            <h2 className="font-serif text-4xl text-forest mt-2 leading-tight">Waste is a design flaw.<br/>Materials are resources in the wrong place.</h2>
            <p className="text-charcoal/60 leading-relaxed mt-4 max-w-lg">ReMatter exists to close loops — keeping PET in bottles, aluminium in circulation, organics in soil and hazardous fractions in authorised hands. Small, well-measured actions compound.</p>
            <div className="flex flex-wrap gap-6 mt-7">
              {[[ <FlaskConical key="i" size={18}/>, 'Evidence over slogans'],[ <HandHeart key="i" size={18}/>, 'Built for India, usable anywhere'],[ <Globe2 key="i" size={18}/>, 'INR values & local rules flagged']].map(([ic,t])=>(
                <span key={t as string} className="inline-flex items-center gap-2 text-sm font-bold text-forest"><span className="text-sage">{ic}</span>{t as string}</span>
              ))}
            </div>
          </motion.div>
          <motion.div style={{ y: circCardY }} className="lg:col-span-5 grid grid-cols-2 gap-3 relative">
            {[['Reuse','Keep value longest'],['Recycle','Recover material value'],['Compost','Return organics to soil'],['Authorised disposal','When recovery is unsafe']].map(([t,d],i)=>(
              <motion.div key={t} initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.1}} className="rounded-2xl bg-white p-5 shadow-card">
                <p className="font-serif text-xl text-forest">{t}</p><p className="text-xs text-charcoal/55 mt-1 leading-relaxed">{d}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-24">
        <div className="text-center rounded-[32px] bg-forest text-ivory px-6 py-16 relative overflow-hidden grain">
          <ParallaxBotanical variant="sprig" depth="slow" opacity={0.34} className="pointer-events-none absolute -left-4 bottom-2 w-44 text-sage hidden md:block" rotateClass="-rotate-[8deg]"/>
          <ParallaxBotanical variant="vine" depth="fast" opacity={0.3} className="pointer-events-none absolute -right-3 top-6 w-48 text-olive hidden lg:block" rotateClass="rotate-[8deg]"/>
          <h2 className="relative font-serif text-4xl sm:text-6xl leading-tight">Start seeing waste<br/>as material.</h2>
          <p className="relative text-ivory/60 mt-4 max-w-md mx-auto">Create a free workspace, run your first scan, or load the labelled demo data to explore.</p>
          <div className="relative flex flex-wrap justify-center gap-3 mt-8">
            <button onClick={() => onStart()} className="rounded-2xl bg-ivory text-forest font-bold px-7 py-3.5 hover:bg-white transition shadow-xl">Create your workspace</button>
            <button onClick={() => onTryExample(EXAMPLE_PHOTOS[0].id)} className="rounded-2xl border border-ivory/30 font-bold px-7 py-3.5 hover:bg-ivory/10 transition">Try an example scan</button>
          </div>
        </div>
      </section>

      <footer className="border-t border-sandlight">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-charcoal/50">
          <span className="flex items-center gap-2 font-bold text-forest"><span className="w-7 h-7 rounded-lg bg-forest text-ivory flex items-center justify-center"><Leaf size={14}/></span>ReMatter</span>
          <p>Material intelligence for a circular world · Estimates labelled · Data stays in your workspace</p>
          <button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} className="font-bold text-forest hover:underline">Back to top ↑</button>
        </div>
      </footer>
    </div>
  )
}
