import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'

/*
  Botanical watermark system.
  ---------------------------
  Hand-drawn-feeling inline SVGs (leaf sprigs, ferns, eucalyptus, vines) in
  muted earthy tones. No image assets are downloaded — the artwork is vector
  markup, so it costs almost nothing to load or render.

  ParallaxBotanical drifts its artwork vertically as it passes through the
  viewport (three depth speeds) and fades it in/out at the section edges.
  With prefers-reduced-motion it renders completely static.
*/

const LEAF = 'M0,0 C-15,-20 -17,-42 0,-62 C17,-42 15,-20 0,0 Z'

function Sprig() {
  // Upright stem with paired leaves shrinking toward the tip.
  const leaves = [0.95, 0.85, 0.72, 0.58, 0.45, 0.33]
  return (
    <svg viewBox="0 0 200 310" fill="currentColor" className="w-full h-full" aria-hidden="true">
      <path d="M100,308 C96,230 104,150 100,18" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      {leaves.map((s, i) => {
        const y = 258 - i * 38
        return (
          <g key={i}>
            <path d={LEAF} transform={`translate(100 ${y}) rotate(-52) scale(${s})`} opacity={0.9} />
            <path d={LEAF} transform={`translate(100 ${y - 16}) rotate(52) scale(${s * 0.92})`} opacity={0.75} />
          </g>
        )
      })}
      <path d={LEAF} transform="translate(100 34) rotate(6) scale(0.42)" opacity={0.9} />
    </svg>
  )
}

function Fern() {
  // Central frond with fine pinnae tapering to the tip.
  const rows = 11
  return (
    <svg viewBox="0 0 220 300" fill="none" stroke="currentColor" className="w-full h-full" aria-hidden="true">
      <path d="M110,298 C106,210 114,120 108,14" strokeWidth="4" strokeLinecap="round"/>
      {Array.from({ length: rows }).map((_, i) => {
        const t = i / (rows - 1)
        const y = 272 - t * 232
        const len = 78 - t * 58
        const sway = Math.sin(t * 5) * 8
        return (
          <g key={i} opacity={0.95 - t * 0.25} strokeWidth={3.4 - t * 1.4} strokeLinecap="round">
            <path d={`M110,${y} C ${110 - len * 0.5},${y - 8} ${110 - len * 0.85},${y - 20 + sway} ${110 - len},${y - 34 + sway}`} />
            <path d={`M110,${y - 10} C ${110 + len * 0.5},${y - 18} ${110 + len * 0.85},${y - 30 + sway} ${110 + len},${y - 44 + sway}`} />
          </g>
        )
      })}
    </svg>
  )
}

function Eucalyptus() {
  // Curved stem with round, dusty leaves.
  const pairs: Array<[number, number, number]> = [
    [252, -1, 30], [222, 1, 34], [192, -1, 32], [164, 1, 29], [136, -1, 25], [110, 1, 21], [86, -1, 17],
  ]
  return (
    <svg viewBox="0 0 200 300" fill="currentColor" className="w-full h-full" aria-hidden="true">
      <path d="M92,298 C110,220 84,130 104,22" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      {pairs.map(([y, side, r], i) => (
        <g key={i} opacity={0.85 - i * 0.03}>
          <circle cx={100 + side * (r + 8)} cy={y} r={r} />
          <circle cx={100 - side * (r * 0.72 + 5)} cy={y - 20} r={r * 0.72} opacity={0.75} />
        </g>
      ))}
      <circle cx="104" cy="26" r="12" opacity={0.9} />
    </svg>
  )
}

function Vine() {
  // A curling corner vine with leaves along its length.
  const leaves: Array<[number, number, number, number]> = [
    [40, 250, -58, 0.8], [78, 214, -40, 0.95], [122, 190, -18, 1.05], [164, 178, 8, 0.9], [196, 168, 34, 0.7],
  ]
  return (
    <svg viewBox="0 0 260 300" fill="currentColor" className="w-full h-full" aria-hidden="true">
      <path d="M18,296 C30,220 70,196 128,190 C188,184 228,168 240,120 C248,88 228,66 202,70 C180,73 172,94 184,106 C194,116 208,110 208,98" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      {leaves.map(([x, y, r, s], i) => (
        <path key={i} d={LEAF} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={0.85} />
      ))}
    </svg>
  )
}

export type BotanicalVariant = 'sprig' | 'fern' | 'eucalyptus' | 'vine'

export function BotanicalArt({ variant, className = '' }: { variant: BotanicalVariant; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      {variant === 'sprig' && <Sprig/>}
      {variant === 'fern' && <Fern/>}
      {variant === 'eucalyptus' && <Eucalyptus/>}
      {variant === 'vine' && <Vine/>}
    </div>
  )
}

interface Props {
  variant: BotanicalVariant
  /** Positioning + size classes for the (absolute) wrapper, e.g. "-left-6 top-10 w-40". */
  className?: string
  /** Rotation / flip applied to the artwork itself (kept off the parallax element). */
  rotateClass?: string
  depth?: 'slow' | 'mid' | 'fast'
  /** Peak opacity while the element is centred in the viewport (0–1). */
  opacity?: number
}

/**
 * A botanical watermark that drifts vertically as it passes through the
 * viewport and gently fades at the section edges. Foreground stays put.
 */
export function ParallaxBotanical({ variant, className = '', rotateClass = '', depth = 'mid', opacity = 0.4 }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const dist = depth === 'slow' ? 24 : depth === 'fast' ? 60 : 42
  const y = useTransform(scrollYProgress, [0, 1], [-dist, dist])
  const o = useTransform(scrollYProgress, [0, 0.22, 0.78, 1], [opacity * 0.3, opacity, opacity, opacity * 0.3])
  if (reduce) {
    return <div ref={ref} className={className} style={{ opacity }} aria-hidden="true"><BotanicalArt variant={variant} className={rotateClass}/></div>
  }
  return (
    <motion.div ref={ref} style={{ y, opacity: o }} className={className} aria-hidden="true">
      <BotanicalArt variant={variant} className={rotateClass}/>
    </motion.div>
  )
}

/**
 * Fixed background layer for the logged-in workspace: a few very faint
 * botanicals in the corners that drift slowly against the page scroll,
 * like plants seen through frosted glass behind the interface.
 */
export function FixedBotanicals() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const ySlow = useTransform(scrollY, [0, 2400], [0, 130])
  const yMid = useTransform(scrollY, [0, 2400], [0, -90])
  const yFast = useTransform(scrollY, [0, 2400], [0, 190])
  if (reduce) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <motion.div style={{ y: ySlow }} className="absolute -left-10 top-24 w-52 text-sage opacity-[0.13] hidden md:block">
        <BotanicalArt variant="sprig" className="-rotate-6"/>
      </motion.div>
      <motion.div style={{ y: yMid }} className="absolute right-[-2rem] top-[38%] w-56 text-olive opacity-[0.12] hidden lg:block">
        <BotanicalArt variant="fern" className="rotate-[14deg]"/>
      </motion.div>
      <motion.div style={{ y: yFast }} className="absolute -left-14 bottom-[-4rem] w-64 text-[#A6A17A] opacity-[0.10] hidden md:block">
        <BotanicalArt variant="eucalyptus" className="rotate-6"/>
      </motion.div>
      <motion.div style={{ y: yMid }} className="absolute right-16 top-16 w-36 text-sage opacity-[0.10] hidden xl:block">
        <BotanicalArt variant="vine" className="-rotate-[8deg]"/>
      </motion.div>
    </div>
  )
}
