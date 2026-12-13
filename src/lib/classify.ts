/*
  ReMatter Scan pipeline — transparent fallback classifier.
  ---------------------------------------------------------
  A photograph cannot establish exact chemical composition, weight or
  recoverable quantity. This module therefore produces a REFERENCE-BASED
  estimate from: (1) filename / item-name keywords, (2) user-selected hint
  category, (3) simple image colour statistics sampled in the browser.
  Confidence is capped and the result is always labelled as an estimate.
  To use a real vision model, implement `analyseWithModel()` behind the
  same interface (see README) — callers do not need to change.
*/
export interface ReferenceProfile {
  id: string; detected: string; category: string; keywords: string[];
  composition: Array<{ material: string; pct: number }>;
  pathways: string[]; notes: string[]; recoveryRate: number; co2PerKg: number
}
export interface ImageStats { brightness: number; saturation: number; greenShare: number; blueShare: number; warmShare: number }

export const PROFILES: ReferenceProfile[] = [
  { id:'battery', detected:'Battery (reference match)', category:'Batteries', keywords:['battery','batteries','cell','li-ion','lithium','power bank','aaa','aa cell'],
    composition:[{material:'Batteries (Li-ion / Lead-acid)',pct:70},{material:'Steel / Ferrous Metal',pct:18},{material:'Composite / Multi-layer Packaging',pct:12}],
    pathways:['Do not bin. Tape terminals and store dry, upright.','Hand to an authorised battery recycler / EPR take-back point.','Damaged or swollen cells: isolate and seek specialist handling — fire risk.'], notes:['Hazardous fraction — authorised handling only.','Verify chemistry from markings before choosing a recycler.'], recoveryRate:0.7, co2PerKg:2.5 },
  { id:'pcb', detected:'Circuit board / electronic device (reference match)', category:'E-Waste', keywords:['circuit','pcb','motherboard','phone','mobile','laptop','computer','keyboard','charger','headphone','tablet','electronic','tv','monitor'],
    composition:[{material:'Electronic components',pct:38},{material:'Composite / Multi-layer Packaging',pct:24},{material:'Copper',pct:16},{material:'Steel / Ferrous Metal',pct:14},{material:'Aluminium',pct:8}],
    pathways:['Remove batteries before storage where designed to be removable.','Use an authorised e-waste recycler (E-Waste Rules 2022, India).','Never burn or acid-strip boards — specialist refining recovers Cu/Au safely.'], notes:['Contains valuable and hazardous fractions.','Data-bearing devices should be wiped before disposal.'], recoveryRate:0.55, co2PerKg:6 },
  { id:'pet', detected:'Plastic bottle / PET packaging (reference match)', category:'Plastic', keywords:['pet','bottle','water bottle','soda','jar','shampoo'],
    composition:[{material:'PET Plastic (Resin 1)',pct:82},{material:'Polypropylene (Resin 5)',pct:10},{material:'Composite / Multi-layer Packaging',pct:8}],
    pathways:['Rinse, crush, keep cap separate if your collector asks.','Segregate PET (resin 1) into dry-waste recycling.'], notes:['Labels and adhesives reduce yield.'], recoveryRate:0.72, co2PerKg:1.8 },
  { id:'plastic', detected:'Plastic packaging / container (reference match)', category:'Plastic', keywords:['plastic','polythene','packet','wrapper','tub','container','bucket','bag','film'],
    composition:[{material:'HDPE Plastic (Resin 2)',pct:34},{material:'Polypropylene (Resin 5)',pct:28},{material:'PET Plastic (Resin 1)',pct:20},{material:'Composite / Multi-layer Packaging',pct:18}],
    pathways:['Clean and dry; segregate by resin code where printed.','Rigid plastics recycle more reliably than thin films.','Multi-layer sachets: use brand EPR take-back if available — do not assume local recovery.'], notes:['Thin films are frequently rejected — check your collector.'], recoveryRate:0.55, co2PerKg:1.6 },
  { id:'glass', detected:'Glass bottle / jar (reference match)', category:'Glass', keywords:['glass','jar','wine','beer bottle'],
    composition:[{material:'Glass (Soda-lime)',pct:92},{material:'Aluminium',pct:5},{material:'Paper',pct:3}],
    pathways:['Remove caps/labels; segregate by colour if possible.','Return/refill where a deposit system exists.'], notes:['Cullet value is low but energy savings are real.'], recoveryRate:0.8, co2PerKg:0.6 },
  { id:'metal', detected:'Metal item / can (reference match)', category:'Metal', keywords:['can','aluminium','tin','steel','metal','copper','wire','cable','utensil','vessel','cookware'],
    composition:[{material:'Aluminium',pct:46},{material:'Steel / Ferrous Metal',pct:38},{material:'Copper',pct:8},{material:'Composite / Multi-layer Packaging',pct:8}],
    pathways:['Rinse food residues.','Sell/segregate with scrap metal — magnetic separation recovers steel.'], notes:['Aluminium has high scrap value (indicative ₹90–130/kg nationally; verify locally).'], recoveryRate:0.88, co2PerKg:5 },
  { id:'cardboard', detected:'Cardboard box (reference match)', category:'Cardboard', keywords:['cardboard','carton','box','corrugated','occ'],
    composition:[{material:'Cardboard / OCC',pct:88},{material:'Paper',pct:8},{material:'Composite / Multi-layer Packaging',pct:4}],
    pathways:['Flatten, remove tape and plastic, keep dry.','Wet or food-soiled board goes to composting, not OCC.'], notes:['Dry OCC is a traded commodity in India.'], recoveryRate:0.75, co2PerKg:1.0 },
  { id:'paper', detected:'Paper (reference match)', category:'Paper', keywords:['paper','newspaper','book','notebook','magazine','office paper','document'],
    composition:[{material:'Paper',pct:94},{material:'Composite / Multi-layer Packaging',pct:6}],
    pathways:['Keep dry and bundled.','Food/oil-soiled paper: compost instead.'], notes:['Fibres survive ~5–7 cycles.'], recoveryRate:0.65, co2PerKg:0.9 },
  { id:'organic', detected:'Food / organic waste (reference match)', category:'Organic', keywords:['food','vegetable','fruit','peel','banana','kitchen','leaf','leaves','flower','organic','compost'],
    composition:[{material:'Organic / Food Waste',pct:96},{material:'Paper',pct:4}],
    pathways:['Compost aerobically or vermicompost; or anaerobic digestion for biogas.','Segregate rigorously from plastics and sanitary waste.'], notes:['SWM Rules 2016: wet waste stream (India).'], recoveryRate:0.85, co2PerKg:0.4 },
  { id:'textile', detected:'Textile / fabric item (reference match)', category:'Textile', keywords:['cloth','shirt','dress','fabric','textile','saree','garment','shoe','curtain'],
    composition:[{material:'Textiles & Fabric',pct:92},{material:'Composite / Multi-layer Packaging',pct:8}],
    pathways:['Reuse/donate first if wearable.','Clean textiles can become wiping rags or upcycled products.'], notes:['Blended fibres limit fibre-to-fibre recycling.'], recoveryRate:0.45, co2PerKg:2.2 },
  { id:'appliance', detected:'Household appliance (reference match)', category:'E-Waste', keywords:['fridge','refrigerator','washing','microwave','fan','iron','mixer','appliance','machine'],
    composition:[{material:'Steel / Ferrous Metal',pct:44},{material:'Electronic components',pct:18},{material:'Copper',pct:12},{material:'Composite / Multi-layer Packaging',pct:14},{material:'Aluminium',pct:12}],
    pathways:['Dismantle only if trained; refrigerants need certified recovery.','Use authorised e-waste / scrap channels.'], notes:['Refrigerant and capacitor handling is regulated.'], recoveryRate:0.65, co2PerKg:3 },
]

export async function sampleImage(file: File | string): Promise<ImageStats> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = typeof file === 'string' ? file : URL.createObjectURL(file)
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); const s = 48
        c.width = s; c.height = s
        const ctx = c.getContext('2d')!; ctx.drawImage(img, 0, 0, s, s)
        const d = ctx.getImageData(0, 0, s, s).data
        let bright = 0, sat = 0, green = 0, blue = 0, warm = 0, n = 0
        for (let i = 0; i < d.length; i += 16) {
          const r = d[i], g = d[i+1], b = d[i+2]
          bright += (r+g+b)/3; sat += (Math.max(r,g,b)-Math.min(r,g,b)); n++
          if (g > r && g > b) green++; if (b > r && b > g) blue++; if (r > b && g > b) warm++
        }
        if (typeof file !== 'string') URL.revokeObjectURL(url)
        resolve({ brightness: bright/n, saturation: sat/n, greenShare: green/n, blueShare: blue/n, warmShare: warm/n })
      } catch { resolve({ brightness: 128, saturation: 40, greenShare: .3, blueShare: .2, warmShare: .5 }) }
    }
    img.onerror = () => resolve({ brightness: 128, saturation: 40, greenShare: .3, blueShare: .2, warmShare: .5 })
    img.src = url
  })
}

export interface ClassifyInput { itemName: string; fileName: string; hintCategory: string; description: string; stats: ImageStats }

export function classifyFallback(inp: ClassifyInput): ReferenceProfile & { confidence: number; signals: string[] } {
  const text = `${inp.itemName} ${inp.fileName} ${inp.description} ${inp.hintCategory}`.toLowerCase()
  const signals: string[] = []
  let best: ReferenceProfile | null = null; let bestScore = 0
  for (const p of PROFILES) {
    let score = 0
    p.keywords.forEach(k => { if (text.includes(k)) score += k.includes(' ') ? 3 : 2 })
    if (inp.hintCategory && p.category.toLowerCase() === inp.hintCategory.toLowerCase()) score += 4
    if (score > bestScore) { bestScore = score; best = p }
  }
  // weak visual priors (deliberately small weight — colour alone is not identification)
  if (!best || bestScore === 0) {
    if (inp.stats.greenShare > 0.35) { best = PROFILES.find(p=>p.id==='organic')!; signals.push('Dominant green tones — weak prior for organic material') }
    else if (inp.stats.saturation < 28) { best = PROFILES.find(p=>p.id==='paper')!; signals.push('Low colour saturation — weak prior for paper/cardboard') }
    else best = PROFILES.find(p=>p.id==='plastic')!
  }
  if (bestScore >= 6) signals.push('Strong keyword/hint match against reference profiles')
  else if (bestScore > 0) signals.push('Partial keyword match — please verify the category below')
  else signals.push('No keyword match; used a weak visual prior only. Manual correction recommended.')

  const confidence = Math.min(74, 34 + bestScore * 7 + (inp.hintCategory ? 6 : 0))
  return { ...best!, confidence, signals }
}
