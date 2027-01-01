import {z} from 'zod'
export const uid=()=>crypto.randomUUID()
export const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
export const parse=(s:string)=>new Date(s+'T12:00:00')
export const add=(s:string,n:number)=>{const d=parse(s);d.setDate(d.getDate()+n);return day(d)}
export const week=(s:string)=>add(s,-((parse(s).getDay()+6)%7))
export const month=(s:string)=>s.slice(0,7)+'-01'
export const days=(a:string,b:string)=>{const out:string[]=[];for(let d=a;d<=b;d=add(d,1)){out.push(d);if(out.length>15000)throw Error('Período excessivo')}return out}
export const fmt=(s:string)=>parse(s).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})
export type Period='day'|'week'|'month'|'quarter'|'year'
export function range(s:string,p:Period):[string,string]{const d=parse(s);if(p==='day')return[s,s];if(p==='week')return[week(s),add(week(s),6)];const m=p==='year'?0:p==='quarter'?Math.floor(d.getMonth()/3)*3:d.getMonth();const span=p==='year'?12:p==='quarter'?3:1;return[day(new Date(d.getFullYear(),m,1)),day(new Date(d.getFullYear(),m+span,0))]}
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>!isNaN(parse(s).getTime())&&day(parse(s))===s)
const color=z.string().regex(/^#[0-9a-fA-F]{6}$/)
const catSchema=z.object({id:z.string(),name:z.string().min(1),color,icon:z.string(),weight:z.number().positive().max(100),hidden:z.boolean(),image:z.string().optional()})
const repeatEndSchema=z.discriminatedUnion('mode',[z.object({mode:z.literal('never')}),z.object({mode:z.literal('date'),date}),z.object({mode:z.literal('count'),count:z.number().int().min(1).max(10000)})])
export type RepeatEnd=z.infer<typeof repeatEndSchema>
const taskSchema=z.object({id:z.string(),title:z.string().min(1),category:z.string(),start:date.nullable(),time:z.string(),repeat:z.enum(['none','daily','weekly','monthly','yearly']),interval:z.number().int().min(1).max(365),weekdays:z.array(z.number().int().min(0).max(6)),repeatEnd:repeatEndSchema.optional(),subs:z.array(z.string()),archived:z.boolean(),effective:date,notes:z.string().max(4000).optional(),link:z.string().max(2000).optional(),trashedAt:date.optional(),pauseUntil:date.optional(),pauseFrom:date.optional()})
export const impactSchema=z.enum(['neutral','negative','excused'])
export type Impact=z.infer<typeof impactSchema>
export const impactOf=(x:{neutral:boolean,impact?:Impact}):Impact=>x.impact??(x.neutral?'neutral':'negative')
export const impactLabel=(x:{neutral:boolean,impact?:Impact})=>({neutral:'Neutro',negative:'Negativo',excused:'Justificado (abonado)'})[impactOf(x)]
const reasonSchema=z.object({id:z.string().min(1),name:z.string().trim().min(1).max(100),neutral:z.boolean(),impact:impactSchema.optional()})
const justificationSchema=z.object({reasonId:z.string(),reason:z.string().min(1).max(100),neutral:z.boolean(),impact:impactSchema.optional(),note:z.string().max(2000),recorded:date})
export type Reason=z.infer<typeof reasonSchema>
export type Justification=z.infer<typeof justificationSchema>
export const defaultReasons:Reason[]=[
 ['service','Serviço militar',true],['health','Saúde ou indisposição',true],['personal','Compromisso pessoal',true],['unexpected','Imprevisto',true],['rest','Descanso planejado',true],['time','Falta de tempo',false],['discipline','Falta de disciplina',false],['other','Outro motivo',false]
].map(([id,name,neutral])=>({id:id as string,name:name as string,neutral:neutral as boolean}))
const occurrenceSchema=z.object({id:z.string(),taskId:z.string(),title:z.string(),category:z.string(),date:date.nullable(),time:z.string(),recurring:z.boolean(),subs:z.array(z.object({text:z.string(),done:z.boolean()})),status:z.enum(['pending','done','cancelled']),completed:date.nullable(),justification:justificationSchema.optional(),notes:z.string().max(4000).optional(),link:z.string().max(2000).optional(),scheduled:date.optional(),override:z.boolean().optional(),deletedAt:date.optional(),deletedBySeries:z.boolean().optional(),paused:z.boolean().optional()})
const goalSchema=z.object({id:z.string(),title:z.string(),category:z.string(),start:date,end:date,target:z.number().int().positive()}).refine(x=>x.start<=x.end)
export const appearanceSchema=z.object({density:z.enum(['comfortable','compact']),font:z.enum(['small','normal','large']),radius:z.enum(['soft','rounded','square']),surface:z.enum(['solid','glass']),surfaceOpacity:z.number().int().min(65).max(100).optional(),contrast:z.enum(['normal','high']),chart:z.enum(['bar','line']),summary:z.enum(['ring','bar']),haptics:z.boolean(),chartColor:color.optional(),motion:z.enum(['off','soft','normal']).optional(),pageMotion:z.boolean().optional(),scrollMotion:z.boolean().optional(),chartMotion:z.boolean().optional(),swipe:z.boolean().optional(),hideNav:z.boolean().optional(),pullRefresh:z.boolean().optional()})
export type Appearance=z.infer<typeof appearanceSchema>
export const defaultAppearance:Appearance={density:'comfortable',font:'normal',radius:'rounded',surface:'solid',surfaceOpacity:90,contrast:'normal',chart:'bar',summary:'ring',haptics:false,motion:'soft',pageMotion:true,scrollMotion:true,chartMotion:true,swipe:true,hideNav:false,pullRefresh:true}
const settingsSchema=z.object({name:z.string(),theme:z.enum(['auto','dark','light','amoled','graphite','midnight','purple']),accent:color,heat:color,widgets:z.array(z.enum(['progress','heat','categories','today','streak'])),rest:z.array(date),backupAt:z.string(),backupDays:z.number().int().min(0),morning:z.string(),evening:z.string(),weekly:z.string(),reviews:z.record(z.string(),z.string()),reminders:z.boolean(),reasons:z.array(reasonSchema).optional(),appearance:appearanceSchema.optional(),taskOrder:z.array(z.string()).optional()})
export const schema=z.object({version:z.literal(1),categories:z.array(catSchema),tasks:z.array(taskSchema),occurrences:z.array(occurrenceSchema),goals:z.array(goalSchema),settings:settingsSchema})
export type Category=z.infer<typeof catSchema>;export type Task=z.infer<typeof taskSchema>;export type Occurrence=z.infer<typeof occurrenceSchema>;export type Goal=z.infer<typeof goalSchema>;export type Settings=z.infer<typeof settingsSchema>;export type Backup=z.infer<typeof schema>
export const defaults:Settings={name:'',theme:'auto',accent:'#8952f6',heat:'#22c55e',widgets:['progress','heat','categories','today','streak'],rest:[],backupAt:'',backupDays:7,morning:'08:00',evening:'20:00',weekly:'18:00',reviews:{},reminders:false,reasons:defaultReasons}
export const initialCategories:Category[]=[['estudo','Estudo','#339bff','BookOpen'],['corrida','Corrida','#22c55e','Footprints'],['musculacao','Musculação','#ff5968','Dumbbell'],['leitura','Leitura','#b46cff','BookMarked'],['faculdade','Faculdade','#22cedb','GraduationCap']].map(([id,name,color,icon])=>({id,name,color,icon,weight:1,hidden:false}))
const diff=(a:string,b:string)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)
export function matches(t:Task,d:string){if(!t.start||d<t.start||d<t.effective||t.archived||(t.repeat!=='none'&&t.repeatEnd?.mode==='date'&&d>t.repeatEnd.date))return false;const start=parse(t.start),cur=parse(d),delta=diff(t.start,d);if(t.repeat==='none')return delta===0;if(t.repeat==='daily')return delta%t.interval===0;if(t.repeat==='weekly')return Math.floor(diff(week(t.start),week(d))/7)%t.interval===0&&(t.weekdays.length?t.weekdays:[start.getDay()]).includes(cur.getDay());if(t.repeat==='monthly'){const n=(cur.getFullYear()-start.getFullYear())*12+cur.getMonth()-start.getMonth();return n%t.interval===0&&cur.getDate()===start.getDate()}return (cur.getFullYear()-start.getFullYear())%t.interval===0&&cur.getMonth()===start.getMonth()&&cur.getDate()===start.getDate()}
// Existing tasks without repeatEnd retain unlimited recurrence.
export function recurrenceDates(t:Task,until:string,previousCount=0):string[]{
 if(!t.start||t.archived||t.repeat==='none')return []
 const first=t.start>t.effective?t.start:t.effective
 const last=t.repeatEnd?.mode==='date'&&t.repeatEnd.date<until?t.repeatEnd.date:until
 const limit=t.repeatEnd?.mode==='count'?Math.max(0,t.repeatEnd.count-previousCount):Infinity
 const result:string[]=[]
 if(limit===0||last<first)return result
 for(let d=first;d<=last;d=add(d,1)){if(matches(t,d)){result.push(d);if(result.length>=limit)break}}
 return result
}
export function occurrence(t:Task,d:string|null):Occurrence{return{id:t.id+':'+(d??'inbox'),taskId:t.id,title:t.title,category:t.category,date:d,time:t.time,recurring:t.repeat!=='none',subs:t.subs.map(text=>({text,done:false})),status:'pending',completed:null,notes:t.notes,link:t.link}}
export function activeDate(o:Occurrence){return o.date??o.completed??o.justification?.recorded??null}
export function between(os:Occurrence[],a:string,b:string){return os.filter(o=>{const d=activeDate(o);return !o.deletedAt&&!o.paused&&d&&d>=a&&d<=b})}
export function canJustify(o:Occurrence,today=day()){return !o.deletedAt&&!o.paused&&o.status==='pending'&&(!o.date||o.date<=today)}
export function statusLabel(o:Occurrence){return o.status==='done'?'Concluída':o.status==='cancelled'?'Cancelada':o.justification?'Justificada':'Pendente'}
function score(os:Occurrence[],cats:Category[],adjusted=false){
 const groups=new Map<string,{total:number,done:number}>()
 for(const o of os){const g=groups.get(o.category)??{total:0,done:0};g.total++;if(o.status==='done'||(adjusted&&o.status==='pending'&&o.justification&&impactOf(o.justification)==='excused'))g.done++;groups.set(o.category,g)}
 let weight=0,sum=0;for(const [id,g] of groups){const w=cats.find(c=>c.id===id)?.weight??1;weight+=w;sum+=w*g.done/g.total}
 return weight?Math.round(100*sum/weight):null
}
export function metrics(os:Occurrence[],cats:Category[],rest:string[]=[]){
 os=os.filter(o=>!o.deletedAt&&!o.paused)
 const raw=os.filter(o=>o.status!=='cancelled'&&!rest.includes(activeDate(o)??''))
 const eligible=raw.filter(o=>!(o.status==='pending'&&o.justification&&impactOf(o.justification)==='neutral'))
 const done=eligible.filter(o=>o.status==='done').length
 const justified=os.filter(o=>o.status==='pending'&&o.justification).length
 const neutral=raw.length-eligible.length
 const excused=eligible.filter(o=>o.status==='pending'&&o.justification&&impactOf(o.justification)==='excused').length
 return{done,total:eligible.length,pending:eligible.filter(o=>o.status==='pending'&&!o.justification).length,justified,neutral,excused,rawTotal:raw.length,rawPct:score(raw,cats),cancelled:os.filter(o=>o.status==='cancelled').length,pct:score(eligible,cats,true)}
}
export function consistency(os:Occurrence[],cats:Category[],rest:string[],today:string){const all=os.map(activeDate).filter((d):d is string=>!!d&&d<=today).sort();let current=0,best=0;for(const d of days(all[0]??today,today)){const m=metrics(between(os,d,d),cats,rest);if(m.pct===null)continue;if(m.pct===100){current++;best=Math.max(best,current)}else if(d!==today)current=0}return{current,best}}
export function goalProgress(g:Goal,os:Occurrence[]){return between(os,g.start,g.end).filter(o=>o.status==='done'&&(!g.category||o.category===g.category)).length}
