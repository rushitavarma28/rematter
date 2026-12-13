import { useState } from 'react'
import { motion } from 'framer-motion'
import { Leaf, ArrowLeft, User, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react'
import { useStore } from '../lib/store'
import { Field, inputCls, BtnPrimary } from '../components/ui'
import { BotanicalArt, ParallaxBotanical } from '../components/Botanical'

/* Name-only entry: no email, no password, no sign-in. Enter a name and
   ReMatter opens (or resumes) your local workspace on this device. */
export default function Auth({ onBack }: { onBack: () => void }) {
  const { enter } = useStore()
  const [name, setName] = useState('')
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    if (name.trim().length < 2) return setErr('Please enter your name (at least 2 characters).')
    setBusy(true)
    setTimeout(() => { const r = enter(name); setBusy(false); if (r) setErr(r) }, 350)
  }
  return (
    <div className="min-h-screen bg-ivory texture flex">
      <div className="hidden lg:flex w-[44%] bg-forest text-ivory p-12 flex-col justify-between relative overflow-hidden grain">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-sage/25 blur-3xl"/>
        <BotanicalArt variant="sprig" className="absolute -left-8 bottom-24 w-48 text-sage opacity-30 rotate-[-8deg]"/>
        <ParallaxBotanical variant="fern" depth="slow" opacity={0.28} className="absolute -right-4 bottom-10 w-44 text-olive" rotateClass="rotate-[12deg]"/>
        <button onClick={onBack} className="relative flex items-center gap-2 text-ivory/70 hover:text-ivory text-sm font-bold w-fit"><ArrowLeft size={16}/> Back to site</button>
        <div className="relative max-w-md">
          <span className="w-12 h-12 rounded-2xl bg-ivory/15 flex items-center justify-center"><Leaf size={22}/></span>
          <h1 className="font-serif text-5xl leading-tight mt-6">Just your name.<br/>That’s all.</h1>
          <p className="text-ivory/60 leading-relaxed mt-4">No email, no password, no sign-in form. Type your name and your workspace opens — projects, scans and reports saved on this device under that name.</p>
        </div>
        <p className="relative text-xs text-ivory/40">ReMatter · Give materials another purpose</p>
      </div>
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10 relative overflow-hidden">
        <ParallaxBotanical variant="eucalyptus" depth="slow" opacity={0.2} className="pointer-events-none absolute -right-8 bottom-8 w-44 text-sage hidden sm:block" rotateClass="rotate-[10deg]"/>
        <ParallaxBotanical variant="sprig" depth="fast" opacity={0.16} className="pointer-events-none absolute -left-10 top-16 w-36 text-olive hidden lg:block" rotateClass="-rotate-[10deg]"/>
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="w-full max-w-md relative">
          <button onClick={onBack} className="lg:hidden flex items-center gap-2 text-sm font-bold text-forest mb-6"><ArrowLeft size={16}/> Back</button>
          <span className="lg:hidden w-12 h-12 rounded-2xl bg-forest text-ivory flex items-center justify-center mb-5"><Leaf size={22}/></span>
          <h2 className="font-serif text-4xl text-forest">What should we call you?</h2>
          <p className="text-sm text-charcoal/55 mt-2">Your workspace starts empty — or load the labelled demo data inside. Entering the same name again on this device picks up where you left off.</p>
          <form onSubmit={submit} className="mt-7 space-y-4">
            <Field label="Your name"><div className="relative"><User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/35"/><input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Ananya Sharma" className={inputCls+' pl-10 !py-3.5 !text-base'} /></div></Field>
            {err && <p className="flex items-center gap-2 rounded-xl bg-[#FDF0E6] border border-[#EFC9A8] text-brown text-sm font-semibold px-4 py-3"><AlertCircle size={16} className="shrink-0"/>{err}</p>}
            <BtnPrimary type="submit" className="w-full !py-3.5 !text-base">{busy?'Opening your workspace…': <>Enter ReMatter <ArrowRight size={17}/></>}</BtnPrimary>
          </form>
          <p className="flex items-start gap-2 text-xs text-charcoal/45 mt-6 leading-relaxed"><ShieldCheck size={14} className="text-sage shrink-0 mt-0.5"/>Nothing is sent anywhere — your name and workspace stay in this browser. There is no password to remember or lose; anyone using this device who types your name sees your workspace, so use a name you're comfortable with.</p>
          <p className="text-xs text-charcoal/40 mt-3">Tip: after entering, try a Quick Scan on one of the provided example photos — no photo of your own needed.</p>
        </motion.div>
      </div>
    </div>
  )
}
