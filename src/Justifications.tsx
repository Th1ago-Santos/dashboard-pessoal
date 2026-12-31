import {useState,type FormEvent} from 'react'
import {ClipboardList,Pencil,Plus,Trash2} from 'lucide-react'
import {type Backup,type Occurrence,type Reason,defaultReasons,canJustify,fmt,day,activeDate,uid,impactOf,impactLabel,type Impact} from './model'
import {change,justify,removeJustification} from './db'
const impacts: [Impact,string,string][]=[
 ['neutral','Neutro','Exclui do percentual ajustado.'],
 ['negative','Impacto negativo','Conta como não concluída nos dois indicadores.'],
 ['excused','Justificado (abonado)','Abona no ajustado, mas não conta como conclusão real nem para metas.']
]
function ImpactPicker({value,onChange}:{value:Impact,onChange:(v:Impact)=>void}){
 return <fieldset className="reason-list impact-picker"><legend>Impacto da justificativa</legend>{impacts.map(([id,label,description])=><label key={id}><input name="impact" type="radio" checked={value===id} onChange={()=>onChange(id)}/><span>{label}<small>{description}</small></span></label>)}</fieldset>
}
export function JustifyForm({s,ids,date,close}:{s:Backup,ids?:string[],date?:string,close:()=>void}){
 const single=ids?.length===1?s.occurrences.find(o=>o.id===ids[0]):undefined
 const old=single?.justification
 const reasons=s.settings.reasons??defaultReasons
 const choices=old&&!reasons.some(r=>r.id===old.reasonId&&r.name===old.reason)?[{id:'__original',name:old.reason,neutral:old.neutral,impact:impactOf(old)},...reasons]:reasons
 const [reasonId,setReason]=useState(old?(choices[0]?.id==='__original'?'__original':old.reasonId):choices[0]?.id??'')
 const [impact,setImpact]=useState<Impact>(old?impactOf(old):choices[0]?impactOf(choices[0]):'neutral')
 const [note,setNote]=useState(old?.note??'')
 const [category,setCategory]=useState('')
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 const candidates=s.occurrences.filter(o=>canJustify(o)&& (ids?ids.includes(o.id):o.date===date&&!o.justification&&(!category||category===o.category)))
 const selected=choices.find(r=>r.id===reasonId)
 async function submit(e:FormEvent){e.preventDefault();if(!selected||!candidates.length)return;setBusy(true);try{let n=0;await change(x=>{const currentIds=ids??x.occurrences.filter(o=>o.date===date&&(!category||o.category===category)).map(o=>o.id);n=justify(x,currentIds,{...selected,id:selected.id==='__original'&&old?old.reasonId:selected.id,neutral:impact==='neutral',impact},note,day(),!!ids)});if(!n){setError('Nenhuma atividade elegível.');return}close()}catch{setError('Não foi possível salvar. Tente novamente.')}finally{setBusy(false)}}
 return <form onSubmit={submit}>
  <div className="justification-preview"><ClipboardList size={22}/><div><b>{single?.title??(date?'Atividades de '+fmt(date):'Atividades selecionadas')}</b><small>{single?'Justificativa desta ocorrência':candidates.length+' atividades pendentes elegíveis'}</small></div></div>
  {!ids&&<label>Categoria<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas as categorias</option>{s.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
  <fieldset className="reason-list"><legend>Motivo</legend>{choices.map(r=><label key={r.id}><input type="radio" name="reason" checked={reasonId===r.id} onChange={()=>{setReason(r.id);setImpact(impactOf(r))}}/><span>{r.name}{r.id==='__original'?' (original)':''}<small>{impactLabel(r)} · padrão</small></span></label>)}</fieldset>
  <ImpactPicker value={impact} onChange={setImpact}/>
  <label>Observação (opcional)<textarea maxLength={2000} value={note} onChange={e=>setNote(e.target.value)} placeholder="Descreva o motivo"/></label>
  {selected&&<small>O indicador bruto e as metas continuam contando apenas conclusões reais. A mudança vale para os registros selecionados, não para as próximas recorrências.</small>}
  {!ids&&<small>Atividades concluídas, canceladas e já justificadas não serão alteradas.</small>}
  {error&&<p className="error" role="alert">{error}</p>}
  <button className="primary" disabled={busy||!selected||!candidates.length} type="submit">Salvar justificativa</button>
  {old&&<button type="button" className="danger" disabled={busy} onClick={async()=>{if(confirm('Remover a justificativa desta atividade?')){await change(x=>removeJustification(x,single!.id));close()}}}>Remover justificativa</button>}
  <button type="button" className="secondary" onClick={close}>Cancelar</button>
 </form>
}
export function ReasonSettings({s}:{s:Backup}){
 const reasons=s.settings.reasons??defaultReasons
 const [draft,setDraft]=useState<Reason|null>(null)
 const [error,setError]=useState('')
 return <><p className="muted">Alterações nos motivos valem para novos registros. As justificativas anteriores mantêm seu tratamento original.</p>
 {reasons.map(r=><div key={r.id} className="list-item"><div className="grow"><b>{r.name}</b><small>{impactLabel(r)}</small></div><button className="icon-button" aria-label={'Editar motivo '+r.name} onClick={()=>{setDraft({...r});setError('')}}><Pencil size={16}/></button><button disabled={reasons.length<=1} className="icon-button" aria-label={'Excluir motivo '+r.name} onClick={()=>{if(confirm('Excluir este motivo das próximas justificativas? O histórico será mantido.'))void change(x=>{x.settings.reasons=(x.settings.reasons??defaultReasons).filter(a=>a.id!==r.id)})}}><Trash2 size={16}/></button></div>)}
 {!draft?<button className="secondary" onClick={()=>{setDraft({id:uid(),name:'',neutral:true});setError('')}}><Plus size={16}/> Novo motivo</button>:<form onSubmit={async e=>{e.preventDefault();const name=draft.name.trim();if(!name||reasons.some(r=>r.id!==draft.id&&r.name.toLocaleLowerCase()===name.toLocaleLowerCase())){setError('Informe um nome diferente dos existentes.');return}await change(x=>{const a=x.settings.reasons??defaultReasons;x.settings.reasons=a.some(r=>r.id===draft.id)?a.map(r=>r.id===draft.id?{...draft,name}:r):[...a,{...draft,name}]});setDraft(null)}}><label>Nome do motivo<input required maxLength={100} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><ImpactPicker value={impactOf(draft)} onChange={impact=>setDraft({...draft,impact,neutral:impact==='neutral'})}/>{error&&<p className="error">{error}</p>}<div className="form-grid"><button type="button" className="secondary" onClick={()=>setDraft(null)}>Cancelar</button><button type="submit" className="primary">Salvar motivo</button></div></form>}</>
}
export function ReasonStats({os}:{os:Occurrence[]}){
 const list=os.filter(o=>!o.deletedAt&&!o.paused&&o.status==='pending'&&o.justification)
 const counts=new Map<string,number>()
 list.forEach(o=>{const j=o.justification!;const label=j.reason+' · '+impactLabel(j).toLocaleLowerCase('pt-BR');counts.set(label,(counts.get(label)??0)+1)})
 return list.length?<>{[...counts].sort((a,b)=>b[1]-a[1]).map(([label,count])=><div key={label} className="category-stat"><div className="metric-line"><span>{label}</span><b>{count}</b></div><div className="track"><div style={{width:count/list.length*100+'%',background:'var(--justify)'}}/></div></div>)}</>:<p className="empty">Nenhuma justificativa neste período.</p>
}
export function History({s,edit}:{s:Backup,edit:(o:Occurrence)=>void}){
 const [cat,setCat]=useState(''),[reason,setReason]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState(''),[impactFilter,setImpactFilter]=useState('')
 const all=s.occurrences.filter(o=>!o.deletedAt&&!o.paused&&o.status==='pending'&&o.justification)
 const reasons=[...new Set(all.map(o=>o.justification!.reason))]
 const list=all.filter(o=>(!impactFilter||impactFilter===impactOf(o.justification!))&&(!cat||cat===o.category)&&(!reason||reason===o.justification!.reason)&&(!from||(activeDate(o)??'')>=from)&&(!to||(activeDate(o)??'')<=to)).sort((a,b)=>(activeDate(b)??'').localeCompare(activeDate(a)??''))
 return <><div className="form-grid"><label>Categoria<select value={cat} onChange={e=>setCat(e.target.value)}><option value="">Todas</option>{s.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Motivo<select value={reason} onChange={e=>setReason(e.target.value)}><option value="">Todos</option>{reasons.map(r=><option key={r}>{r}</option>)}</select></label><label>De<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Até<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div><label>Impacto<select aria-label="Filtrar impacto" value={impactFilter} onChange={e=>setImpactFilter(e.target.value)}><option value="">Todos</option>{impacts.map(([id,label])=><option value={id} key={id}>{label}</option>)}</select></label><small>{list.length} registros</small>{list.length?list.map(o=><button className="history-row" key={o.id} onClick={()=>edit(o)}><div><b>{o.title}</b><small>{activeDate(o)?fmt(activeDate(o)!):'Sem prazo'} · {s.categories.find(c=>c.id===o.category)?.name}</small><span className="justify-label">{o.justification!.reason} · {impactLabel(o.justification!)}</span>{o.justification!.note&&<small className="history-note">{o.justification!.note}</small>}</div><Pencil size={16}/></button>):<p className="empty">Nenhuma justificativa encontrada.</p>}</>
}
