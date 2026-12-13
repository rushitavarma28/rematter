import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { WorkspaceData, Project, WasteItem, ScanResult, Activity, ProjectTemplate, UserProfile } from '../types'
import { uid, today } from './utils'
import { BUILTIN_TEMPLATES } from '../data/materials'

/* Name-only identity (v2): a user is just a display name entered on this device.
   No email, no password. Entering the same name again resumes the same local
   workspace. Legacy v1 (email/password) users are migrated by matching name. */
interface StoredUser { id: string; name: string; createdAt: string }
interface LegacyUser { name: string; email: string; passHash: string; createdAt: string }
const usersKey = 'rematter_users_v2'
const legacyKey = 'rematter_users_v1'
const sessionKey = 'rematter_session_v2'
const loadUsers = (): StoredUser[] => { try { return JSON.parse(localStorage.getItem(usersKey) || '[]') } catch { return [] } }
const saveUsers = (u: StoredUser[]) => localStorage.setItem(usersKey, JSON.stringify(u))
const loadLegacy = (): LegacyUser[] => { try { return JSON.parse(localStorage.getItem(legacyKey) || '[]') } catch { return [] } }
const dataKeyFor = (u: StoredUser) => 'rematter_data_id_' + u.id
const normName = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

export function emptyWorkspace(profile: UserProfile): WorkspaceData {
  return { projects: [], items: [], scans: [], activity: [], customTemplates: [], profile }
}

export function seededWorkspace(profile: UserProfile): WorkspaceData {
  const p1: Project = { id: uid(), name:'Household Waste Audit — May', category:'Household', description:'One week of segregated household waste at home, Pune.', objective:'Reduce landfill-bound dry waste by 30%.', location:'Pune, Maharashtra', visibility:'Private', collaborators:[{email:'partner@example.com', role:'Editor'}], createdAt:'2026-05-01T09:00:00', updatedAt: today(), isDemo:true }
  const p2: Project = { id: uid(), name:'Personal E-Waste Inventory', category:'Individual', description:'Devices and batteries collected over two years, awaiting authorised recycling.', objective:'Route all e-waste through an authorised recycler with EPR.', location:'Bengaluru, Karnataka', visibility:'Private', collaborators:[], createdAt:'2026-04-12T09:00:00', updatedAt: today(), isDemo:true }
  const p3: Project = { id: uid(), name:'College Recycling Drive 2026', category:'Educational', description:'Campus segregation drive across canteen, library and hostels.', objective:'Weigh and segregate 500 kg of dry waste during fest week.', location:'IIT Campus, Chennai', visibility:'Shared', collaborators:[{email:'eco.club@college.edu', role:'Editor'},{email:'warden@college.edu', role:'Viewer'}], createdAt:'2026-03-20T09:00:00', updatedAt: today(), isDemo:true }
  const mk = (projectId: string, name: string, category: string, material: string, quantity: number, unit: string, source: string, daysAgo: number, contamination = 8, condition='Good'): WasteItem => ({
    id: uid(), projectId, name, category, material, quantity, unit, source, collectionDate: daysAgoStr(daysAgo), notes:'', condition, contamination, createdAt: daysAgoStr(daysAgo) + 'T10:00:00'
  })
  const items: WasteItem[] = [
    mk(p1.id,'PET bottles (week)','Plastic','PET Plastic (Resin 1)',4.2,'kg','Kitchen',6,10),
    mk(p1.id,'Vegetable & food waste','Organic','Organic / Food Waste',11.5,'kg','Kitchen',5,4,'Fresh'),
    mk(p1.id,'Cardboard boxes','Cardboard','Cardboard / OCC',3.4,'kg','Store room',4,5),
    mk(p1.id,'Newspapers','Paper','Paper',2.1,'kg','Living room',3,0),
    mk(p1.id,'Glass jars','Glass','Glass (Soda-lime)',1.8,'kg','Kitchen',2,12),
    mk(p1.id,'Aluminium foil & cans','Metal','Aluminium',0.9,'kg','Kitchen',2,15),
    mk(p2.id,'Old smartphones','E-Waste','Electronic components',3,'pcs','Drawer',30,0,'Used'),
    mk(p2.id,'Laptop + charger','E-Waste','Electronic components',1,'pcs','Study',28,0,'Used'),
    mk(p2.id,'Li-ion phone batteries','Batteries','Batteries (Li-ion / Lead-acid)',6,'pcs','Drawer',25,0,'Used'),
    mk(p2.id,'Circuit boards from PC repair','E-Waste','Circuit Boards (PCB)',1.4,'kg','Workshop',12,0),
    mk(p3.id,'Canteen PET bottles','Plastic','PET Plastic (Resin 1)',18,'kg','Canteen',9,14),
    mk(p3.id,'Library paper waste','Paper','Paper',26,'kg','Library',8,6),
    mk(p3.id,'Hostel cardboard','Cardboard','Cardboard / OCC',14,'kg','Hostels',7,9),
    mk(p3.id,'Steel furniture fittings','Metal','Steel / Ferrous Metal',22,'kg','Maintenance',6,4),
  ]
  return {
    projects:[p1,p2,p3], items, customTemplates:[], scans:[],
    activity:[
      { id:uid(), text:'You added “Aluminium foil & cans” to Household Waste Audit — May', projectId:p1.id, createdAt:new Date(Date.now()-86400000*2).toISOString(), kind:'item' },
      { id:uid(), text:'Demo workspace loaded — sample project “College Recycling Drive 2026”', projectId:p3.id, createdAt:new Date(Date.now()-86400000*6).toISOString(), kind:'project' },
      { id:uid(), text:'You created project “Personal E-Waste Inventory”', projectId:p2.id, createdAt:new Date(Date.now()-86400000*28).toISOString(), kind:'project' },
    ],
    profile
  }
}
function daysAgoStr(n: number) { const d = new Date(); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10) }

interface Ctx {
  user: StoredUser | null; data: WorkspaceData | null;
  enter(name: string): string | null;
  logout(): void;
  logActivity(text: string, projectId?: string, kind?: string): void;
  createProject(p: Omit<Project,'id'|'createdAt'|'updatedAt'>, template?: ProjectTemplate): Project;
  updateProject(id: string, patch: Partial<Project>): void;
  deleteProject(id: string): void;
  addItem(it: Omit<WasteItem,'id'|'createdAt'>): WasteItem;
  updateItem(id: string, patch: Partial<WasteItem>): void;
  deleteItem(id: string): void;
  addScan(s: ScanResult): void;
  saveAsTemplate(p: Project): void;
  setData(fn: (d: WorkspaceData) => WorkspaceData): void;
}
const StoreCtx = createContext<Ctx>(null as unknown as Ctx)
export const useStore = () => useContext(StoreCtx)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<StoredUser | null>(() => {
    try { const id = localStorage.getItem(sessionKey); return loadUsers().find(u => u.id === id) || null } catch { return null }
  })
  const [data, setDataState] = useState<WorkspaceData | null>(null)

  useEffect(() => {
    if (!user) { setDataState(null); return }
    const key = dataKeyFor(user)
    let raw = localStorage.getItem(key)
    if (!raw) {
      const ws = emptyWorkspace({ name: user.name, location:'', country:'India', currency:'INR', defaultUnit:'kg' })
      raw = JSON.stringify(ws); localStorage.setItem(key, raw)
    }
    try { setDataState(JSON.parse(raw)) } catch { setDataState(emptyWorkspace({ name:user.name, location:'', country:'India', currency:'INR', defaultUnit:'kg' })) }
  }, [user])

  const persist = (next: WorkspaceData) => {
    setDataState(next)
    if (user) localStorage.setItem(dataKeyFor(user), JSON.stringify(next))
  }
  const setData = (fn: (d: WorkspaceData) => WorkspaceData) => { if (data) persist(fn(data)) }

  const logActivity = (text: string, projectId?: string, kind = 'general') => {
    if (!data) return
    persist({ ...data, activity: [{ id: uid(), text, projectId, createdAt: new Date().toISOString(), kind }, ...data.activity].slice(0, 200) })
  }

  const value: Ctx = useMemo(() => ({
    user, data,
    enter(rawName) {
      const name = rawName.trim().replace(/\s+/g, ' ')
      if (name.length < 2) return 'Please enter your name (at least 2 characters).'
      const all = loadUsers()
      const existing = all.find(x => normName(x.name) === normName(name))
      if (existing) { localStorage.setItem(sessionKey, existing.id); setUser(existing); return null }
      const u: StoredUser = { id: uid(), name, createdAt: new Date().toISOString() }
      // One-time migration: a legacy email/password user with the same name
      // keeps their old workspace data under the new name-only identity.
      const legacy = loadLegacy().find(x => normName(x.name) === normName(name))
      if (legacy) {
        const oldRaw = localStorage.getItem('rematter_data_' + legacy.email)
        if (oldRaw) {
          try { const parsed = JSON.parse(oldRaw); if (parsed && parsed.profile) { delete parsed.profile.email; parsed.profile.name = name; localStorage.setItem(dataKeyFor(u), JSON.stringify(parsed)) } } catch { /* start fresh */ }
        }
      }
      saveUsers([...all, u]); localStorage.setItem(sessionKey, u.id); setUser(u); return null
    },
    logout() { localStorage.removeItem(sessionKey); setUser(null); setDataState(null) },
    logActivity, setData,
    createProject(p, template) {
      const proj: Project = { ...p, id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), templateId: template?.id }
      if (!data) return proj
      const starters: WasteItem[] = (template?.starterItems || []).map(s => ({ ...s, id: uid(), projectId: proj.id, createdAt: new Date().toISOString(), collectionDate: s.collectionDate || today() }))
      persist({ ...data, projects:[proj, ...data.projects], items:[...starters, ...data.items],
        activity:[{ id:uid(), text:`You created project “${proj.name}”`, projectId:proj.id, createdAt:new Date().toISOString(), kind:'project' }, ...data.activity] })
      return proj
    },
    updateProject(id, patch) { if (data) persist({ ...data, projects: data.projects.map(p => p.id===id ? {...p, ...patch, updatedAt:new Date().toISOString()} : p) }) },
    deleteProject(id) { if (data) persist({ ...data, projects: data.projects.filter(p=>p.id!==id), items: data.items.filter(i=>i.projectId!==id), activity:[{id:uid(), text:`Project deleted`, createdAt:new Date().toISOString(), kind:'project'}, ...data.activity] }) },
    addItem(it) {
      const item: WasteItem = { ...it, id: uid(), createdAt: new Date().toISOString() }
      if (data) persist({ ...data, items:[item, ...data.items], activity:[{id:uid(), text:`You added “${item.name}” (${item.quantity} ${item.unit})`, projectId:item.projectId, createdAt:new Date().toISOString(), kind:'item'}, ...data.activity] })
      return item
    },
    updateItem(id, patch) { if (data) persist({ ...data, items: data.items.map(i=>i.id===id?{...i,...patch}:i) }) },
    deleteItem(id) { if (data) persist({ ...data, items: data.items.filter(i=>i.id!==id) }) },
    addScan(s) { if (data) persist({ ...data, scans:[s, ...data.scans] }) },
    saveAsTemplate(p) {
      if (!data) return
      const tpl: ProjectTemplate = { id: uid(), name: p.name + ' (Template)', description: p.description, category: p.category, objective: p.objective, starterItems: data.items.filter(i=>i.projectId===p.id).slice(0,20).map(i=>({name:i.name,category:i.category,material:i.material,quantity:i.quantity,unit:i.unit,source:i.source,collectionDate:'',notes:i.notes,condition:i.condition,contamination:i.contamination})) }
      persist({ ...data, customTemplates:[tpl, ...data.customTemplates], activity:[{id:uid(), text:`Saved “${p.name}” as a reusable template`, projectId:p.id, createdAt:new Date().toISOString(), kind:'template'}, ...data.activity] })
    },
  }), [user, data])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export { BUILTIN_TEMPLATES }
