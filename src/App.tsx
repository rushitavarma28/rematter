import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, FolderOpen, ScanLine, BookOpen, Recycle, FileText, Settings as SettingsIcon, Leaf, Search, Bell, Plus, ChevronLeft, ChevronRight, Menu, X, LogOut, ArrowRight } from 'lucide-react'
import { StoreProvider, useStore } from './lib/store'
import type { Section } from './types'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectWorkspace from './pages/ProjectWorkspace'
import QuickScan from './pages/QuickScan'
import Materials from './pages/Materials'
import Recovery from './pages/Recovery'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import { CreateProjectModal } from './components/ProjectModals'
import { FixedBotanicals } from './components/Botanical'
import { MATERIALS } from './data/materials'
import { Badge } from './components/ui'

const NAV: Array<{ id: Section; label: string; icon: any }> = [
  { id:'overview', label:'Overview', icon: LayoutGrid },
  { id:'projects', label:'My Projects', icon: FolderOpen },
  { id:'scan', label:'Quick Scan', icon: ScanLine },
  { id:'materials', label:'Material Library', icon: BookOpen },
  { id:'recovery', label:'Recovery Intelligence', icon: Recycle },
  { id:'reports', label:'Reports', icon: FileText },
  { id:'settings', label:'Settings', icon: SettingsIcon },
]

function Shell() {
  const { user, data, logout } = useStore()
  const [section, setSection] = useState<Section>(() => sessionStorage.getItem('rematter_intent') === 'scan' ? 'scan' : 'overview')
  const [projectId, setProjectId] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchQ, setSearchQ] = useState(''); const [searchFocus, setSearchFocus] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(()=>{ sessionStorage.removeItem('rematter_intent') }, [])
  useEffect(()=>{ if(projectId && !data?.projects.some(p=>p.id===projectId)) setProjectId(null) }, [data, projectId])
  useEffect(()=>{
    const h = (e: MouseEvent) => { if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocus(false) }
    document.addEventListener('mousedown', h); return ()=>document.removeEventListener('mousedown', h)
  },[])

  const results = useMemo(()=>{
    const q = searchQ.trim().toLowerCase(); if (!q) return []
    const projs = (data?.projects||[]).filter(p=>`${p.name} ${p.category} ${p.location}`.toLowerCase().includes(q)).map(p=>({ kind:'Project', label:p.name, sub:p.category, action:()=>{setProjectId(p.id); setSection('projects')} }))
    const mats = MATERIALS.filter(m=>`${m.name} ${m.category} ${m.applications}`.toLowerCase().includes(q)).slice(0,4).map(m=>({ kind:'Material', label:m.name, sub:m.category, action:()=>{setSection('materials'); sessionStorage.setItem('rematter_mat_q', m.name)} }))
    const items = (data?.items||[]).filter(i=>`${i.name} ${i.material}`.toLowerCase().includes(q)).slice(0,4).map(i=>({ kind:'Inventory item', label:i.name, sub: data?.projects.find(p=>p.id===i.projectId)?.name||'', action:()=>{setProjectId(i.projectId); setSection('projects')} }))
    return [...projs, ...mats, ...items].slice(0,8)
  },[searchQ, data])

  const goto = (s: Section) => { setSection(s); setMobileOpen(false); if (s!=='projects') setProjectId(null); window.scrollTo({top:0}) }
  const openProject = (id: string) => { setProjectId(id); setSection('projects'); window.scrollTo({top:0}) }
  const currentProject = data?.projects.find(p=>p.id===projectId)
  const initials = (data?.profile.name||user?.name||'R').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()

  if (!user || !data) return null

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className={`flex items-center gap-2.5 px-4 h-16 border-b border-sandlight shrink-0 ${collapsed?'justify-center':'justify-between'}`}>
        {!collapsed && <button onClick={()=>goto('overview')} className="flex items-center gap-2.5"><span className="w-9 h-9 rounded-xl bg-forest flex items-center justify-center text-ivory shrink-0"><Leaf size={17}/></span><span className="font-serif text-[21px] text-forest">ReMatter</span></button>}
        {collapsed && <span className="w-9 h-9 rounded-xl bg-forest flex items-center justify-center text-ivory"><Leaf size={17}/></span>}
        <button onClick={()=>setCollapsed(!collapsed)} className="hidden lg:flex p-1.5 rounded-lg hover:bg-sandlight text-charcoal/50" title={collapsed?'Expand':'Collapse'}>{collapsed?<ChevronRight size={16}/>:<ChevronLeft size={16}/>}</button>
        <button onClick={()=>setMobileOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-sandlight text-charcoal/60"><X size={18}/></button>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(n=>{
          const active = section===n.id && !(n.id==='projects' && !projectId) ? (section===n.id) : false
          const isActive = section===n.id && (n.id!=='projects' || true)
          return (
            <button key={n.id} onClick={()=>goto(n.id)} title={collapsed?n.label:undefined}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${isActive?'bg-forest text-ivory shadow-soft':'text-charcoal/60 hover:bg-sagelight/60 hover:text-forest'} ${collapsed?'justify-center px-2':''}`}>
              <n.icon size={18} className="shrink-0"/>{!collapsed && <span>{n.label}</span>}
              {!collapsed && n.id==='projects' && <span className={`ml-auto text-[11px] rounded-full px-2 py-0.5 ${isActive?'bg-ivory/20':'bg-sandlight text-forest'}`}>{data.projects.length}</span>}
            </button>
          )
        })}
      </nav>
      <div className="p-3 border-t border-sandlight shrink-0">
        {!collapsed ? <>
          <div className="rounded-2xl bg-sagelight/60 p-4"><p className="text-sm font-extrabold text-forest">One photo. One answer.</p><p className="text-xs text-charcoal/55 mt-1 leading-relaxed">Try a Quick Scan on the next item you’re about to discard.</p>
          <button onClick={()=>goto('scan')} className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-forest hover:gap-2.5 transition-all">Start scan <ArrowRight size={13}/></button></div>
          <div className="flex items-center gap-2.5 mt-3 px-1"><span className="w-9 h-9 rounded-full bg-forest text-ivory flex items-center justify-center text-xs font-extrabold shrink-0">{initials}</span><div className="min-w-0 flex-1"><p className="text-sm font-extrabold text-forest truncate">{data.profile.name}</p><p className="text-[11px] text-charcoal/45 truncate">{data.profile.location || data.profile.country} · Local workspace</p></div></div>
        </> : <div className="flex justify-center"><span className="w-9 h-9 rounded-full bg-forest text-ivory flex items-center justify-center text-xs font-extrabold">{initials}</span></div>}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-ivory flex">
      <FixedBotanicals/>
      <aside className={`hidden lg:flex flex-col sticky top-0 h-screen bg-cream border-r border-sandlight transition-all duration-300 ${collapsed?'w-[76px]':'w-[248px]'} shrink-0 no-print relative z-10`}>{sidebarContent}</aside>
      <AnimatePresence>{mobileOpen && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-charcoal/45" onClick={()=>setMobileOpen(false)}/>
          <motion.aside initial={{x:-280}} animate={{x:0}} exit={{x:-280}} className="absolute left-0 top-0 bottom-0 w-[260px] bg-cream shadow-2xl">{sidebarContent}</motion.aside>
        </motion.div>)}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="sticky top-0 z-40 bg-ivory/90 backdrop-blur border-b border-sandlight no-print">
          <div className="flex items-center gap-3 px-4 sm:px-6 h-16 max-w-[1400px] w-full mx-auto">
            <button onClick={()=>setMobileOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-sandlight text-forest"><Menu size={20}/></button>
            <div ref={searchRef} className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/35"/>
              <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} onFocus={()=>setSearchFocus(true)} placeholder="Search projects, materials, items…" className="w-full rounded-xl border border-sand bg-white pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-sage focus:ring-2 focus:ring-sage/25"/>
              {searchFocus && searchQ.trim() && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-white border border-sand rounded-2xl shadow-2xl overflow-hidden z-50">
                  {results.length? results.map((r,i)=>(
                    <button key={i} onClick={()=>{r.action(); setSearchQ(''); setSearchFocus(false)}} className="w-full text-left px-4 py-3 hover:bg-cream border-b border-sandlight last:border-0 flex items-center justify-between gap-3">
                      <span><span className="block text-sm font-bold text-forest">{r.label}</span><span className="block text-[11px] text-charcoal/45">{r.sub}</span></span><Badge>{r.kind}</Badge>
                    </button>)) : <p className="px-4 py-4 text-sm text-charcoal/50">No matches for “{searchQ}”.</p>}
                </div>)}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <div className="relative">
                <button onClick={()=>{setNotifOpen(!notifOpen); setProfileOpen(false)}} className="relative p-2.5 rounded-xl hover:bg-sandlight text-forest" aria-label="Notifications">
                  <Bell size={19}/>{data.activity.length>0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-olive border-2 border-ivory"/>}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-[320px] max-w-[86vw] bg-white border border-sand rounded-2xl shadow-2xl overflow-hidden z-50">
                    <p className="px-4 py-3 font-extrabold text-forest text-sm border-b border-sandlight bg-cream">Notifications · recent activity</p>
                    {data.activity.slice(0,6).map(a=><button key={a.id} onClick={()=>{setNotifOpen(false); if(a.projectId) openProject(a.projectId); else goto('overview')}} className="w-full text-left px-4 py-3 hover:bg-cream border-b border-sandlight last:border-0"><span className="block text-sm text-charcoal/75 leading-snug">{a.text}</span><span className="block text-[11px] text-charcoal/40 mt-0.5">{new Date(a.createdAt).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</span></button>)}
                    {data.activity.length===0 && <p className="px-4 py-4 text-sm text-charcoal/50">Nothing yet — activity from your projects will appear here.</p>}
                  </div>)}
              </div>
              <button onClick={()=>setCreateOpen(true)} className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-forest text-ivory px-4 py-2.5 text-sm font-bold hover:bg-forest2 transition shadow-soft"><Plus size={16}/> Create Project</button>
              <div className="relative">
                <button onClick={()=>{setProfileOpen(!profileOpen); setNotifOpen(false)}} className="w-10 h-10 rounded-full bg-forest text-ivory flex items-center justify-center text-sm font-extrabold hover:bg-forest2 transition" aria-label="Profile">{initials}</button>
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-sand rounded-2xl shadow-2xl overflow-hidden z-50 py-2">
                    <div className="px-4 py-2.5 border-b border-sandlight"><p className="font-extrabold text-forest text-sm">{data.profile.name}</p><p className="text-[11px] text-charcoal/40 mt-0.5">{data.profile.location||data.profile.country} · {data.profile.currency} · Local workspace</p></div>
                    <button onClick={()=>{setProfileOpen(false); goto('settings')}} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:bg-cream">Settings & profile</button>
                    <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-[#9B3B2E] hover:bg-[#FDF0E6] inline-flex items-center gap-2"><LogOut size={15}/> Leave workspace</button>
                  </div>)}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8 max-w-[1400px] w-full mx-auto pb-24 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div key={section + (projectId||'')} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} transition={{duration:0.22}}>
              {section==='overview' && <Dashboard go={goto} openProject={openProject} createProject={()=>setCreateOpen(true)}/>}
              {section==='projects' && (currentProject
                ? <ProjectWorkspace project={currentProject} onBack={()=>setProjectId(null)} openScan={()=>goto('scan')}/>
                : <Projects openProject={openProject} createProject={()=>setCreateOpen(true)}/>)}
              {section==='scan' && <QuickScan onSavedToProject={openProject} goProjects={()=>setCreateOpen(true)}/>}
              {section==='materials' && <Materials/>}
              {section==='recovery' && <Recovery openProject={openProject}/>}
              {section==='reports' && <Reports openProject={openProject}/>}
              {section==='settings' && <Settings/>}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-cream/95 backdrop-blur border-t border-sandlight no-print">
          <div className="flex justify-around px-1 py-1.5">
            {NAV.slice(0,5).map(n=>(
              <button key={n.id} onClick={()=>goto(n.id)} className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-bold ${section===n.id?'text-forest':'text-charcoal/45'}`}>
                <n.icon size={19}/>{n.label.split(' ')[0]}
              </button>))}
            <button onClick={()=>setCreateOpen(true)} className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-bold text-forest"><span className="w-[19px] h-[19px] rounded-md bg-forest text-ivory flex items-center justify-center"><Plus size={13}/></span>New</button>
          </div>
        </nav>
      </div>

      <CreateProjectModal open={createOpen} onClose={()=>setCreateOpen(false)} onCreated={(p)=>openProject(p.id)}/>
    </div>
  )
}

function Root() {
  const { user, data } = useStore()
  const [authView, setAuthView] = useState(false)
  if (user && data) return <Shell/>
  if (authView) return <Auth onBack={()=>setAuthView(false)}/>
  const tryExample = (id: string) => { sessionStorage.setItem('rematter_example_id', id); sessionStorage.setItem('rematter_intent', 'scan'); setAuthView(true) }
  const start = (intent?: 'scan') => { if (intent === 'scan') sessionStorage.setItem('rematter_intent', 'scan'); setAuthView(true) }
  return <Landing onStart={start} onTryExample={tryExample}/>
}

export default function App() {
  return <StoreProvider><Root/></StoreProvider>
}
