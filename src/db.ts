import Dexie,{type EntityTable} from 'dexie'
import {type Backup,type Task,type Occurrence,type Reason,canJustify,day,add,recurrenceDates,occurrence,defaults,initialCategories,schema,uid,impactOf} from './model'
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
  const previousCount=t.repeatEnd?.mode==='count'?s.occurrences.filter(o=>o.taskId===t.id&&o.recurring&&slot(o)!==null&&slot(o)!<t.effective).length:0
  for(const d of recurrenceDates(t,until,previousCount)){
   const o=occurrence(t,d);if(t.pauseUntil&&d<=t.pauseUntil&&d>=(t.pauseFrom??day()))o.paused=true;if(!seen.has(o.id)){s.occurrences.push(o);seen.add(o.id)}
  }
 }
}
// The original scheduled slot remains stable when an occurrence is moved.
export const slot=(o:Occurrence)=>o.scheduled??o.date
export function saveTask(s:Backup,t:Task,today=day(),cutoff=today){
 const previous=s.tasks.find(x=>x.id===t.id)
 const prior=new Map(s.occurrences.filter(o=>o.taskId===t.id).map(o=>[o.id,o]))
 if(previous&&previous.repeat==='none'&&t.repeat==='none'){
  const o=s.occurrences.find(o=>o.taskId===t.id&&!o.deletedAt)
  s.tasks=s.tasks.map(x=>x.id===t.id?{...t,effective:today}:x)
  if(o){
   const remaining=[...o.subs]
   o.title=t.title;o.category=t.category;o.time=t.time;o.notes=t.notes;o.link=t.link
   o.subs=t.subs.map(text=>{const i=remaining.findIndex(x=>x.text===text);return {text,done:o.status==='done'||(i>=0&&remaining.splice(i,1)[0].done)}})
   if(o.date!==t.start){o.date=t.start;o.id=t.id+':'+(t.start??'inbox')}
  }
  materialize(s);return
 }
 if(previous){
  materialize(s,add(cutoff,-1))
  t={...t,effective:cutoff}
  s.occurrences=s.occurrences.filter(o=>o.taskId!==t.id||o.status!=='pending'||!!o.justification||!!o.deletedAt||!!o.override||!!o.paused||(previous.repeat!=='none'&&slot(o)!==null&&slot(o)!<cutoff))
  s.tasks=s.tasks.map(x=>x.id===t.id?t:x)
 }else s.tasks.push(t)
 materialize(s)
 // Preserve partially checked subtasks when a pending occurrence is regenerated.
 for(const o of s.occurrences){const old=prior.get(o.id);if(!old||old===o||o.status!=='pending')continue
  const remaining=[...old.subs];o.subs=o.subs.map(sub=>{const i=remaining.findIndex(x=>x.text===sub.text);return {...sub,done:i>=0&&remaining.splice(i,1)[0].done}})
 }
}
export function archiveTask(s:Backup,id:string,today=day()){
 const t=s.tasks.find(t=>t.id===id);if(!t||t.archived)return
 t.archived=true;t.trashedAt=today
 for(const o of s.occurrences)if(o.taskId===id&&!o.deletedAt&&o.status==='pending'&&!o.justification&&(!o.recurring||slot(o)===null||slot(o)!>=today)){o.deletedAt=today;o.deletedBySeries=true}
}
export function trashOccurrence(s:Backup,id:string,today=day()){
 const o=s.occurrences.find(o=>o.id===id);if(!o||o.deletedAt)return false
 o.deletedAt=today;return true
}
export function restoreOccurrence(s:Backup,id:string){
 const o=s.occurrences.find(o=>o.id===id);if(!o||!o.deletedAt||o.deletedBySeries)return false
 delete o.deletedAt;return true
}
export function restoreSeries(s:Backup,id:string){
 const t=s.tasks.find(t=>t.id===id);if(!t?.trashedAt)return
 t.archived=false;delete t.trashedAt
 for(const o of s.occurrences)if(o.taskId===id&&o.deletedBySeries){delete o.deletedAt;delete o.deletedBySeries}
 materialize(s)
}
export function editOccurrence(s:Backup,id:string,t:Task){
 const o=s.occurrences.find(o=>o.id===id)
 if(!o||o.deletedAt||o.paused||!o.recurring)return false
 o.title=t.title;o.category=t.category;o.time=t.time;o.notes=t.notes;o.link=t.link
 const remaining=[...o.subs];o.subs=t.subs.map(text=>{const i=remaining.findIndex(x=>x.text===text);return {text,done:o.status==='done'||(i>=0&&remaining.splice(i,1)[0].done)}})
 o.override=true;return true
}
export function duplicateOccurrence(s:Backup,id:string,today=day()){
 const o=s.occurrences.find(o=>o.id===id);if(!o||o.deletedAt)return
 const t:Task={id:uid(),title:o.title+' (cópia)',category:o.category,start:today,time:o.time,repeat:'none',interval:1,weekdays:[],subs:o.subs.map(x=>x.text),archived:false,effective:today,notes:o.notes,link:o.link}
 s.tasks.push(t);s.occurrences.push(occurrence(t,today))
}
export function postponeOccurrence(s:Backup,id:string,to:string,today=day()){
 const o=s.occurrences.find(x=>x.id===id);if(!o||o.deletedAt||o.paused)return false
 if(!o.recurring)return postponeSingle(s,id,to,today)
 if(!o.date||o.date<today||o.status!=='pending'||o.justification||to<=o.date||to<=today)return false
 o.scheduled=slot(o)!;o.date=to;o.override=true;return true
}
export function pauseSeries(s:Backup,id:string,until:string|null,today=day()){
 const t=s.tasks.find(x=>x.id===id);if(!t||t.archived||t.repeat==='none')return
 materialize(s,add(today,-1))
 if(until&&until>=today){t.pauseUntil=until;t.pauseFrom=today}else{delete t.pauseUntil;delete t.pauseFrom}
 for(const o of s.occurrences)if(o.taskId===id&&o.date&&o.date>=today&&!o.deletedAt&&o.status==='pending'&&!o.justification){
  if(t.pauseUntil&&o.date<=t.pauseUntil)o.paused=true;else delete o.paused
 }
 materialize(s)
}
export function moveOccurrence(s:Backup,ids:string[],id:string,direction:number){
 const i=ids.indexOf(id),j=i+direction;if(i<0||j<0||j>=ids.length)return
 const next=[...ids];[next[i],next[j]]=[next[j],next[i]]
 s.settings.taskOrder=[...(s.settings.taskOrder??[]).filter(x=>!ids.includes(x)),...next]
}
export function toggle(s:Backup,id:string){const o=s.occurrences.find(o=>o.id===id);if(!o||o.deletedAt||o.paused||o.status==='cancelled')return;const done=o.status!=='done';o.status=done?'done':'pending';o.completed=done?day():null;delete o.justification;o.subs.forEach(sub=>sub.done=done)}
// Toggle the current stored value, not a DOM event that can change before IndexedDB runs.
export function toggleSubtask(s:Backup,id:string,index:number,today=day()){
 const o=s.occurrences.find(x=>x.id===id)
 if(!o||o.deletedAt||o.paused||o.status==='cancelled'||(o.date!==null&&o.date>today)||!Number.isInteger(index)||!o.subs[index])return false
 o.subs[index].done=!o.subs[index].done
 const done=o.subs.every(sub=>sub.done)
 o.status=done?'done':'pending'
 o.completed=done?today:null
 if(done)delete o.justification
 return true
}
export async function restore(raw:unknown){const s=schema.parse(raw);if(new Set(s.occurrences.map(o=>o.id)).size!==s.occurrences.length||new Set(s.tasks.map(t=>t.id)).size!==s.tasks.length||new Set(s.categories.map(c=>c.id)).size!==s.categories.length)throw Error('Backup contém identificadores duplicados');await db.state.put({...s,id:'main'})}

// Snapshot the label and metric treatment so editing a reason does not rewrite history.
export function justify(s:Backup,ids:string[],reason:Reason,note:string,today=day(),replace=false){
 const wanted=new Set(ids);let count=0
 for(const o of s.occurrences){if(wanted.has(o.id)&&canJustify(o,today)&&(replace||!o.justification)){o.justification={reasonId:reason.id,reason:reason.name,neutral:impactOf(reason)==='neutral',...(reason.impact?{impact:reason.impact}:{}),note:note.trim().slice(0,2000),recorded:o.justification?.recorded??today};count++}}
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
