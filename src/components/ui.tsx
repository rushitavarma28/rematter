import React from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'

export const inputCls = 'w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal/35 outline-none focus:border-sage focus:ring-2 focus:ring-sage/25 transition'
export const labelCls = 'block text-xs font-bold uppercase tracking-wider text-charcoal/55 mb-1.5'

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block"><span className={labelCls}>{label}</span>{children}{hint && <span className="block mt-1 text-xs text-charcoal/45">{hint}</span>}</label>
}
export function BtnPrimary({ children, onClick, className='', type }: { children: React.ReactNode; onClick?: () => void; className?: string; type?: 'button'|'submit' }) {
  return <button type={type||'button'} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-ivory shadow-soft hover:bg-forest2 active:scale-[0.98] transition ${className}`}>{children}</button>
}
export function BtnGhost({ children, onClick, className='' }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return <button onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl border border-sand bg-white px-4 py-2.5 text-sm font-bold text-forest hover:border-sage hover:bg-sagelight/50 active:scale-[0.98] transition ${className}`}>{children}</button>
}
export function Badge({ children, tone='sage' }: { children: React.ReactNode; tone?: 'sage'|'sand'|'forest'|'brown' }) {
  const tones: Record<string,string> = { sage:'bg-sagelight text-forest', sand:'bg-sandlight text-brown', forest:'bg-forest text-ivory', brown:'bg-[#EFE3D5] text-brown' }
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${tones[tone]}`}>{children}</span>
}
export function Modal({ open, onClose, title, subtitle, children, wide }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-charcoal/45 backdrop-blur-sm p-0 sm:p-6" onClick={onClose}>
      <motion.div initial={{y:24, opacity:0}} animate={{y:0, opacity:1}} transition={{type:'spring', damping:26, stiffness:300}} onClick={e=>e.stopPropagation()}
        className={`w-full ${wide?'max-w-3xl':'max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-cream shadow-2xl`}>
        <div className="sticky top-0 bg-cream/95 backdrop-blur px-6 py-5 flex items-start justify-between border-b border-sandlight z-10">
          <div><h3 className="font-serif text-2xl text-forest">{title}</h3>{subtitle && <p className="text-sm text-charcoal/55 mt-0.5">{subtitle}</p>}</div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-sandlight text-charcoal/60" aria-label="Close"><X size={19}/></button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </motion.div>
    </motion.div>
  )
}
export function EmptyState({ icon, title, text, actions }: { icon: React.ReactNode; title: string; text: string; actions?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-sage/50 bg-cream px-6 py-14 text-center">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-sagelight flex items-center justify-center text-forest">{icon}</div>
      <h3 className="font-serif text-2xl text-forest mt-4">{title}</h3>
      <p className="text-sm text-charcoal/60 max-w-md mx-auto mt-2 leading-relaxed">{text}</p>
      {actions && <div className="flex flex-wrap justify-center gap-3 mt-6">{actions}</div>}
    </div>
  )
}
export function StatCard({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white border border-sandlight shadow-card p-5">
      <div className="flex items-center justify-between"><span className="text-[11px] font-extrabold uppercase tracking-widest text-charcoal/45">{label}</span><span className="text-sage">{icon}</span></div>
      <div className="font-serif text-[32px] leading-none text-forest mt-3">{value}</div>
      {sub && <p className="text-xs text-charcoal/50 mt-2">{sub}</p>}
    </div>
  )
}
export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return <div className="mb-6"><p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-olive">{kicker}</p><h2 className="font-serif text-3xl sm:text-4xl text-forest mt-1">{title}</h2>{sub && <p className="text-sm text-charcoal/55 mt-2 max-w-xl leading-relaxed">{sub}</p>}</div>
}
export function toast(msg: string) {
  const el = document.createElement('div')
  el.textContent = msg
  el.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] bg-forest text-ivory text-sm font-semibold px-5 py-3 rounded-2xl shadow-2xl'
  document.body.appendChild(el); setTimeout(()=>el.remove(), 2600)
}
