export type Section = 'overview' | 'projects' | 'scan' | 'materials' | 'recovery' | 'reports' | 'settings'
export type Unit = 'g' | 'kg' | 'L' | 'pcs' | 'custom'
export interface Collaborator { email?: string; name?: string; role: 'Owner' | 'Editor' | 'Viewer' }
export interface Project {
  id: string; name: string; category: string; description: string; objective: string;
  location: string; visibility: 'Private' | 'Shared' | 'Public'; collaborators: Collaborator[];
  createdAt: string; updatedAt: string; isDemo?: boolean; templateId?: string
}
export interface WasteItem {
  id: string; projectId: string; name: string; category: string; material: string;
  quantity: number; unit: Unit | string; source: string; collectionDate: string; notes: string;
  condition: string; contamination: number; image?: string; createdAt: string
}
export interface CompositionPart { material: string; pct: number }
export interface ScanResult {
  id: string; image: string; itemName: string; detected: string; category: string;
  composition: CompositionPart[]; confidence: number; weight: number; unit: string;
  description: string; notes: string[]; createdAt: string; projectId?: string; sourceLabel: string
}
export interface Activity { id: string; text: string; projectId?: string; createdAt: string; kind: string }
export interface ProjectTemplate {
  id: string; name: string; description: string; category: string; objective: string;
  starterItems: Array<Omit<WasteItem, 'id' | 'projectId' | 'createdAt'> & { quantity: number }>; builtIn?: boolean
}
export interface UserProfile { name: string; email?: string; location: string; country: string; currency: string; defaultUnit: string }
export interface WorkspaceData {
  projects: Project[]; items: WasteItem[]; scans: ScanResult[]; activity: Activity[];
  customTemplates: ProjectTemplate[]; profile: UserProfile
}
export interface MaterialRecord {
  id: string; name: string; category: string; applications: string; properties: string;
  sources: string; recyclability: string; recoveryMethods: string; processing: string;
  limitations: string; reference: string; recoveryRate: number; inrPerKg: number; co2SavedPerKg: number; colour: string
}
