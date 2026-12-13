import { useMemo, useState } from 'react'
import { FolderPlus, LayoutTemplate, Pencil, Trash2, UserPlus, X } from 'lucide-react'
import { useStore, BUILTIN_TEMPLATES } from '../lib/store'
import { PROJECT_CATEGORIES } from '../data/materials'
import type { Project, ProjectTemplate } from '../types'
import { Modal, Field, inputCls, BtnPrimary, BtnGhost, Badge, toast } from './ui'

export function CreateProjectModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (p: Project) => void }) {
  const { data, createProject, customTemplatesSafe } = useStore() as any
  const templates: ProjectTemplate[] = [...(data?.customTemplates || []), ...BUILTIN_TEMPLATES]
  const [tab, setTab] = useState<'template'|'custom'>('template')
  const [tplId, setTplId] = useState(BUILTIN_TEMPLATES[0].id)
  const [name, setName] = useState(''); const [category, setCategory] = useState('Household')
  const [description, setDescription] = useState(''); const [objective, setObjective] = useState('')
  const [location, setLocation] = useState(''); const [visibility, setVisibility] = useState<Project['visibility']>('Private')
  const [collabEmail, setCollabEmail] = useState(''); const [collabRole, setCollabRole] = useState<'Editor'|'Viewer'>('Editor')
  const [collabs, setCollabs] = useState<Array<{email:string; role:'Editor'|'Viewer'}>>([])
  const [err, setErr] = useState('')
  const selectedTpl = templates.find(t=>t.id===tplId)

  const reset = () => { setName(''); setDescription(''); setObjective(''); setLocation(''); setCollabs([]); setErr(''); setVisibility('Private') }
  const submit = () => {
    const tpl = tab==='template' ? selectedTpl : undefined
    const finalName = name.trim() || tpl?.name || ''
    if (!finalName) return setErr('Please give your project a name.')
    if (tab==='template' && !tpl) return setErr('Please choose a template.')
    const p = createProject({
      name: finalName, category: tpl && tab==='template' ? tpl.category : category,
      description: description || tpl?.description || '', objective: objective || tpl?.objective || '',
      location, visibility: collabs.length ? visibility : 'Private',
      collaborators: [{ name: (data.profile.name || 'You') + ' (you)', role:'Owner' }, ...collabs],
    }, tpl)
    toast(`Project “${p.name}” created`); reset(); onClose(); onCreated(p)
  }
  const addCollab = () => {
    if (!collabEmail.includes('@')) return setErr('Enter a valid collaborator email.')
    setCollabs([...collabs, { email: collabEmail.toLowerCase(), role: collabRole }]); setCollabEmail(''); setErr('')
  }

  return (
    <Modal open={open} onClose={onClose} title="Create a project" subtitle="Templates come with starter streams you can edit or delete." wide>
      <div className="flex gap-2 mb-6">
        {([['template',<LayoutTemplate key="i" size={15}/>,'Start from a template'],['custom',<FolderPlus key="i" size={15}/>,'Custom project']] as const).map(([t,icon,l])=>(
          <button key={t} onClick={()=>setTab(t)} className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold border transition ${tab===t?'bg-forest text-ivory border-forest':'bg-white border-sand text-forest hover:border-sage'}`}>{icon}{l}</button>
        ))}
      </div>
      {tab==='template' && (
        <div className="grid sm:grid-cols-2 gap-3 mb-6 max-h-64 overflow-y-auto pr-1">
          {templates.map(t=>(
            <button key={t.id} onClick={()=>{setTplId(t.id); if(!name) setName(t.name)}} className={`text-left rounded-2xl border p-4 transition ${tplId===t.id?'border-forest bg-sagelight/50 ring-2 ring-sage/30':'border-sand bg-white hover:border-sage'}`}>
              <div className="flex items-center justify-between gap-2"><span className="font-bold text-forest text-sm">{t.name}</span><Badge>{t.category}</Badge></div>
              <p className="text-xs text-charcoal/55 mt-1.5 leading-relaxed">{t.description}</p>
              <p className="text-[11px] text-charcoal/40 mt-2">{t.builtIn?'ReMatter template':''}{t.starterItems.length?` · ${t.starterItems.length} starter item${t.starterItems.length>1?'s':''}`:' · starts empty'}</p>
            </button>
          ))}
        </div>
      )}
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Project name *"><input value={name} onChange={e=>setName(e.target.value)} placeholder={tab==='template'?'Uses template name if left empty':'e.g. Summer Kitchen Audit'} className={inputCls}/></Field>
        <Field label="Category"><select value={category} onChange={e=>setCategory(e.target.value)} disabled={tab==='template'} className={inputCls}>{PROJECT_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></Field>
        <div className="sm:col-span-2"><Field label="Description"><textarea value={description} onChange={e=>setDescription(e.target.value)} rows={2} placeholder="What is this project about?" className={inputCls}/></Field></div>
        <div className="sm:col-span-2"><Field label="Objective"><input value={objective} onChange={e=>setObjective(e.target.value)} placeholder="e.g. Quantify and divert 30% of household dry waste" className={inputCls}/></Field></div>
        <Field label="Location (optional)"><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="City, State" className={inputCls}/></Field>
        <Field label="Visibility"><select value={visibility} onChange={e=>setVisibility(e.target.value as Project['visibility'])} className={inputCls}><option>Private</option><option>Shared</option><option>Public</option></select>{visibility==='Public' && <span className="text-xs text-brown font-semibold">Public projects are listed as public in this local build — private is the default everywhere.</span>}</Field>
      </div>
      <div className="mt-5 rounded-2xl border border-sand bg-white p-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-charcoal/55 flex items-center gap-2"><UserPlus size={14}/> Collaborators (optional)</p>
        <div className="flex gap-2 mt-3">
          <input value={collabEmail} onChange={e=>setCollabEmail(e.target.value)} placeholder="teammate@example.com" className={inputCls}/>
          <select value={collabRole} onChange={e=>setCollabRole(e.target.value as any)} className="rounded-xl border border-sand bg-white px-2 text-sm font-semibold"><option>Editor</option><option>Viewer</option></select>
          <BtnGhost onClick={addCollab}>Add</BtnGhost>
        </div>
        {collabs.length>0 && <div className="flex flex-wrap gap-2 mt-3">{collabs.map((c,i)=><span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-sagelight text-forest text-xs font-bold px-3 py-1.5">{c.email} · {c.role}<button onClick={()=>setCollabs(collabs.filter((_,j)=>j!==i))}><X size={13}/></button></span>)}</div>}
        <p className="text-[11px] text-charcoal/40 mt-2">In this local build collaborators are stored on the project record with roles; a synced backend will enforce permissions (see README).</p>
      </div>
      {err && <p className="mt-4 rounded-xl bg-[#FDF0E6] border border-[#EFC9A8] text-brown text-sm font-semibold px-4 py-3">{err}</p>}
      <div className="flex gap-3 mt-6"><BtnPrimary onClick={submit} className="flex-1 !py-3">Create project</BtnPrimary><BtnGhost onClick={onClose}>Cancel</BtnGhost></div>
    </Modal>
  )
}

export function EditProjectModal({ project, open, onClose }: { project: Project | null; open: boolean; onClose: () => void }) {
  const { updateProject, logActivity } = useStore() as any
  const [form, setForm] = useState<Project | null>(null)
  const cur = useMemo(()=> form && project && form.id===project.id ? form : project, [form, project])
  if (!project) return null
  const f = cur!
  const set = (k: keyof Project, v: any) => setForm({ ...f, [k]: v })
  return (
    <Modal open={open} onClose={onClose} title="Edit project" subtitle={f.name}>
      <div className="space-y-4">
        <Field label="Project name"><input value={f.name} onChange={e=>set('name',e.target.value)} className={inputCls}/></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category"><select value={f.category} onChange={e=>set('category',e.target.value)} className={inputCls}>{PROJECT_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></Field>
          <Field label="Visibility"><select value={f.visibility} onChange={e=>set('visibility',e.target.value)} className={inputCls}><option>Private</option><option>Shared</option><option>Public</option></select></Field>
        </div>
        <Field label="Description"><textarea value={f.description} onChange={e=>set('description',e.target.value)} rows={2} className={inputCls}/></Field>
        <Field label="Objective"><input value={f.objective} onChange={e=>set('objective',e.target.value)} className={inputCls}/></Field>
        <Field label="Location"><input value={f.location} onChange={e=>set('location',e.target.value)} className={inputCls}/></Field>
      </div>
      <div className="flex gap-3 mt-6">
        <BtnPrimary className="flex-1" onClick={()=>{ updateProject(f.id, f); logActivity(`You edited project “${f.name}”`, f.id, 'project'); toast('Project saved'); onClose() }}><Pencil size={15}/> Save changes</BtnPrimary>
        <BtnGhost onClick={onClose}>Cancel</BtnGhost>
      </div>
    </Modal>
  )
}

export function ConfirmDelete({ open, onClose, title, text, onConfirm }: { open: boolean; onClose: () => void; title: string; text: string; onConfirm: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-charcoal/65 leading-relaxed">{text}</p>
      <div className="flex gap-3 mt-6">
        <button onClick={()=>{onConfirm(); onClose()}} className="flex-1 inline-flex justify-center items-center gap-2 rounded-xl bg-[#9B3B2E] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#843126] transition"><Trash2 size={15}/> Delete permanently</button>
        <BtnGhost onClick={onClose}>Keep it</BtnGhost>
      </div>
    </Modal>
  )
}
