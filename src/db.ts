import Dexie,{type EntityTable} from 'dexie'
import {type Backup,type Task,type Occurrence,type Reason,canJustify,day,add,recurrenceDates,occurrence,defaults,initialCategories,schema} from './model'
export const db=new Dexie('dashboard-pessoal') as Dexie & {state:EntityTable<Backup&{id:string},'id'>}
db.version(1).stores({state:'id'})
export const blank=():Backup=>({version:1,categories:structuredClone(initialCategories),tasks:[],occurrences:[],goals:[],settings:structuredClone(defaults)})
export async function change(fn:(s:Backup)=>void){await db.transaction('rw',db.state,async()=>{const current=await db.state.get('main');const s=current??blank();fn(s);await db.state.put({...s,id:'main'})})}
export function materialize(s:Backup,until=add(day(),40)){
 const seen=new Set(s.occurrences.map(o=>o.id))
 for(const t of s.tasks){
  if(t.archived)continue
  if(!t.start||t.repeat==='none'){
   const o=occurrence(t,t.start);if(!seen.has(o.id)){s.occurrences.push(o);seen.add(o.id)}continue
  }
  // Historical occurrences, including missed and cancelled, consume slots in a finite series.
  const previousCount=t.repeatEnd?.mode==='count'?s.occurrences.filter(o=>o.taskId===t.id&&o.recurring&&o.date!==null&&o.date<t.effective).length:0
  for(const d of recurrenceDates(t,until,previousCount)){
   const o=occurrence(t,d);if(!seen.has(o.id)){s.occurrences.push(o);seen.add(o.id)}
  }
 }
}
export function saveTask(s:Backup,t:Task,today=day()){const previous=s.tasks.find(x=>x.id===t.id);if(previous){materialize(s,add(today,-1));t.effective=today;s.occurrences=s.occurrences.filter(o=>o.taskId!==t.id||o.status!=='pending'||!!o.justification||(previous.repeat!=='none'&&o.date!==null&&o.date<today));s.tasks=s.tasks.map(x=>x.id===t.id?t:x)}else s.tasks.push(t);materialize(s)}
export function archiveTask(s:Backup,id:string){const t=s.tasks.find(t=>t.id===id);if(t)t.archived=true;s.occurrences=s.occurrences.filter(o=>o.taskId!==id||o.status!=='pending'||!!o.justification||(o.recurring&&o.date!==null&&o.date<day()))}
export function toggle(s:Backup,id:string){const o=s.occurrences.find(o=>o.id===id);if(!o||o.status==='cancelled')return;const done=o.status!=='done';o.status=done?'done':'pending';o.completed=done?day():null;delete o.justification;o.subs.forEach(sub=>sub.done=done)}
export async function restore(raw:unknown){const s=schema.parse(raw);if(new Set(s.occurrences.map(o=>o.id)).size!==s.occurrences.length||new Set(s.tasks.map(t=>t.id)).size!==s.tasks.length||new Set(s.categories.map(c=>c.id)).size!==s.categories.length)throw Error('Backup contém identificadores duplicados');await db.state.put({...s,id:'main'})}

// Snapshot the label and metric treatment so editing a reason does not rewrite history.
export function justify(s:Backup,ids:string[],reason:Reason,note:string,today=day(),replace=false){
 const wanted=new Set(ids);let count=0
 for(const o of s.occurrences){if(wanted.has(o.id)&&canJustify(o,today)&&(replace||!o.justification)){o.justification={reasonId:reason.id,reason:reason.name,neutral:reason.neutral,note:note.trim().slice(0,2000),recorded:o.justification?.recorded??today};count++}}
 return count
}
export function removeJustification(s:Backup,id:string){const o=s.occurrences.find(o=>o.id===id);if(o)delete o.justification}

// Reprograma somente uma tarefa não recorrente pendente, preservando subtarefas.
export function postponeSingle(s:Backup,id:string,to:string,today=day()){
 const o=s.occurrences.find(x=>x.id===id),t=s.tasks.find(x=>x.id===o?.taskId)
 if(!o||!t||t.archived||t.repeat!=='none'||o.recurring||o.status!=='pending'||o.justification||to<=today||(o.date!==null&&to<=o.date))return false
 const newId=t.id+':'+to
 if(s.occurrences.some(x=>x.id===newId&&x.id!==id))return false
 t.start=to;o.date=to;o.id=newId
 return true
}
