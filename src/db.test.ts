import 'fake-indexeddb/auto'
import {describe,it,expect,beforeEach} from 'vitest'
import {db,change,restore,blank} from './db'
beforeEach(async()=>{await db.state.clear()})
describe('backup e persistência',()=>{
 it('salva e preserva alteração entre transações',async()=>{await change(s=>{s.settings.name='Teste'});await change(s=>{s.settings.theme='dark'});const s=await db.state.get('main');expect(s?.settings.name).toBe('Teste');expect(s?.settings.theme).toBe('dark')})
 it('não substitui dados quando backup inválido',async()=>{await change(s=>{s.settings.name='Preservar'});await expect(restore({version:99})).rejects.toThrow();expect((await db.state.get('main'))?.settings.name).toBe('Preservar')})
 it('restaura backup válido',async()=>{const s=blank();s.settings.name='Restaurado';await restore(s);expect((await db.state.get('main'))?.settings.name).toBe('Restaurado')})
})
it('restaura backups antigos e novos sem descarte dos limites',async()=>{const s=blank();const t={id:'r',title:'Rotina',category:'estudo',start:'2026-12-29',time:'',repeat:'weekly' as const,interval:1,weekdays:[2],subs:[],archived:false,effective:'2026-12-29'};s.tasks=[t,{...t,id:'r2',repeatEnd:{mode:'count',count:13}}];await restore(s);expect((await db.state.get('main'))?.tasks).toEqual(s.tasks)})

import {justify,removeJustification,toggle,saveTask,archiveTask} from './db'
import {occurrence,defaultReasons,type Task,day,add} from './model'
const routine:Task={id:'routine',title:'Rotina',category:'estudo',start:'2026-12-28',time:'',repeat:'daily',interval:1,weekdays:[],subs:['A'],archived:false,effective:'2026-12-28'}
it('justifica em lote sem afetar concluídas, canceladas, futuras ou registros existentes',()=>{
 const s=blank(); const d='2026-12-29'
 s.occurrences=[occurrence(routine,d),{...occurrence({...routine,id:'b'},d),status:'done'},{...occurrence({...routine,id:'c'},d),status:'cancelled'},occurrence(routine,'2026-12-30')]
 const ids=s.occurrences.map(o=>o.id)
 expect(justify(s,ids,defaultReasons[0],'  plantão  ',d)).toBe(1)
 expect(s.occurrences[0].justification?.note).toBe('plantão')
 expect(justify(s,ids,defaultReasons[1],'outro',d)).toBe(0)
 expect(justify(s,[ids[0]],defaultReasons[1],'edição',d,true)).toBe(1)
 expect(s.occurrences[0].justification?.reasonId).toBe('health')
 removeJustification(s,ids[0]);expect(s.occurrences[0].justification).toBeUndefined()
})
it('preserva justificativa em edição e arquivamento de série, mas limpa ao concluir',()=>{
 const s=blank(); const d=day();const task={...routine,start:d,effective:d};s.tasks=[task];s.occurrences=[occurrence(task,d)]
 const id=s.occurrences[0].id
 justify(s,[id],defaultReasons[0],'serviço',d)
 saveTask(s,{...task,title:'Novo'},d);expect(s.occurrences.find(o=>o.id===id)?.justification?.reason).toBe('Serviço militar')
 archiveTask(s,task.id);expect(s.occurrences.find(o=>o.id===id)?.justification).toBeDefined()
 toggle(s,id);expect(s.occurrences.find(o=>o.id===id)?.justification).toBeUndefined()
})
it('backup anterior sem motivos e backup novo com justificativa são restaurados',async()=>{
 const legacy=blank();delete legacy.settings.reasons;await restore(legacy);expect((await db.state.get('main'))?.settings.reasons).toBeUndefined()
 const s=blank();const d=add(day(),-1);s.tasks=[routine];s.occurrences=[occurrence(routine,d)];justify(s,[s.occurrences[0].id],defaultReasons[0],'plantão')
 await restore(s);expect((await db.state.get('main'))?.occurrences[0].justification).toEqual(s.occurrences[0].justification)
})

import {postponeSingle} from './db'
import {defaultAppearance} from './model'
it('preserva estilo e temas no backup e aceita versão antiga',async()=>{
 const s=blank();s.settings.theme='amoled';s.settings.appearance={...defaultAppearance,density:'compact',chart:'line',chartColor:'#123456'}
 await restore(s);expect((await db.state.get('main'))?.settings).toMatchObject({theme:'amoled',appearance:{density:'compact',chart:'line',chartColor:'#123456'}})
 delete s.settings.appearance;await restore(s);expect((await db.state.get('main'))?.settings.appearance).toBeUndefined()
})
it('adiar tarefa única preserva subtarefas e não cria duplicata',()=>{
 const s=blank();const d=day();const t={...routine,start:d,effective:d,repeat:'none' as const};s.tasks=[t];s.occurrences=[occurrence(t,d)];s.occurrences[0].subs[0].done=true
 const next=add(d,1);expect(postponeSingle(s,s.occurrences[0].id,next,d)).toBe(true);expect(s.occurrences[0].date).toBe(next);expect(s.occurrences[0].subs[0].done).toBe(true)
 expect(s.tasks[0].start).toBe(next);expect(postponeSingle(s,s.occurrences[0].id,d,d)).toBe(false)
})

import {editOccurrence,duplicateOccurrence,trashOccurrence,restoreOccurrence,restoreSeries,postponeOccurrence,pauseSeries,materialize,moveOccurrence} from './db'
import {metrics} from './model'
it('troca categoria de tarefa única concluída sem perder estado ou duplicar',()=>{
 const s=blank(),d=day(),t={...routine,repeat:'none' as const,start:d,effective:d}
 s.tasks=[t];s.occurrences=[occurrence(t,d)];toggle(s,s.occurrences[0].id)
 saveTask(s,{...t,category:'corrida'},d)
 expect(s.occurrences).toHaveLength(1);expect(s.occurrences[0]).toMatchObject({category:'corrida',status:'done',completed:d})
})
it('edita apenas ocorrência e preserva categoria nova após materialização e edição da série',()=>{
 const s=blank(),d=day(),t={...routine,start:d,effective:d};s.tasks=[t];materialize(s)
 const id=t.id+':'+d;expect(editOccurrence(s,id,{...t,category:'corrida',notes:'Nota'})).toBe(true)
 saveTask(s,{...t,category:'leitura'},d);materialize(s)
 expect(s.occurrences.find(o=>o.id===id)).toMatchObject({category:'corrida',notes:'Nota'})
 expect(s.occurrences.find(o=>o.date===add(d,1))?.category).toBe('leitura')
})
it('edição desta e próximas mantém ocorrências anteriores',()=>{
 const s=blank(),d=day(),t={...routine,start:d,effective:d};s.tasks=[t];materialize(s)
 saveTask(s,{...t,category:'corrida'},d,add(d,2))
 expect(s.occurrences.find(o=>o.date===d)?.category).toBe('estudo')
 expect(s.occurrences.find(o=>o.date===add(d,2))?.category).toBe('corrida')
})
it('adiamento recorrente mantém slot e não recria a ocorrência original',()=>{
 const s=blank(),d=day(),t={...routine,start:d,effective:d,repeatEnd:{mode:'count' as const,count:3}};s.tasks=[t];materialize(s)
 const id=t.id+':'+d;expect(postponeOccurrence(s,id,add(d,3),d)).toBe(true);materialize(s)
 expect(s.occurrences).toHaveLength(3);expect(s.occurrences.find(o=>o.id===id)).toMatchObject({date:add(d,3),scheduled:d})
})
it('lixeira não recria itens, exclui do cálculo e restaura sem perder histórico',()=>{
 const s=blank(),d=day(),t={...routine,start:d,effective:d};s.tasks=[t];materialize(s)
 const id=t.id+':'+d;toggle(s,id);trashOccurrence(s,id);materialize(s)
 expect(metrics(s.occurrences.filter(o=>o.date===d),s.categories).total).toBe(0)
 restoreOccurrence(s,id);expect(s.occurrences.find(o=>o.id===id)?.status).toBe('done')
 archiveTask(s,t.id);expect(s.tasks[0].trashedAt).toBe(d)
 restoreSeries(s,t.id);expect(s.occurrences.find(o=>o.id===id)?.status).toBe('done')
 expect(s.occurrences.some(o=>o.deletedBySeries)).toBe(false)
})
it('pausa é neutra e retomada preserva as ocorrências, duplicação não copia conclusão',()=>{
 const s=blank(),d=day(),t={...routine,start:d,effective:d};s.tasks=[t];materialize(s)
 const id=t.id+':'+d;pauseSeries(s,t.id,add(d,2),d)
 expect(s.occurrences.filter(o=>o.paused)).toHaveLength(3)
 pauseSeries(s,t.id,null,d);expect(s.occurrences.filter(o=>o.paused)).toHaveLength(0)
 toggle(s,id);duplicateOccurrence(s,id,d)
 expect(s.tasks).toHaveLength(2);expect(s.occurrences.at(-1)).toMatchObject({status:'pending',subs:[{text:'A',done:false}]})
 moveOccurrence(s,['a','b'],'b',-1);expect(s.settings.taskOrder).toEqual(['b','a'])
})
it('backup preserva lixeira, exceções e notas',async()=>{
 const s=blank(),d=day(),t={...routine,start:d,effective:d,notes:'Nota',link:'https://example.com'}
 s.tasks=[t];materialize(s);trashOccurrence(s,t.id+':'+d);await restore(s)
 expect((await db.state.get('main'))?.occurrences[0]).toMatchObject({deletedAt:d,notes:'Nota',link:'https://example.com'})
})

it('altera uma justificativa sem modificar registros vizinhos ou motivo padrão e mantém no backup',async()=>{
 const s=blank(),d=day(),t={...routine,start:d,effective:d}
 s.tasks=[t,{...t,id:'other'}]
 s.occurrences=[occurrence(t,d),occurrence({...t,id:'other'},d)]
 const [a,b]=s.occurrences;justify(s,[a.id,b.id],defaultReasons[0],'Original',d)
 justify(s,[a.id],{...defaultReasons[0],neutral:false,impact:'excused'},'Abonada',d,true)
 expect(a.justification).toMatchObject({neutral:false,impact:'excused',recorded:d,note:'Abonada'})
 expect(b.justification?.neutral).toBe(true);expect(s.settings.reasons?.[0].neutral).toBe(true)
 s.settings.appearance={...defaultAppearance,motion:'off',hideNav:true,swipe:false}
 await restore(s);const recovered=await db.state.get('main')
 expect(recovered?.occurrences[0].justification?.impact).toBe('excused')
 expect(recovered?.settings.appearance).toMatchObject({motion:'off',hideNav:true,swipe:false})
})

import {toggleSubtask} from './db'
describe('subtarefas individuais',()=>{
 it('persiste toques sequenciais, conclui ao completar todas e reabre ao desmarcar',async()=>{
  const d=day(),t={...routine,start:d,effective:d,subs:['1L','1L','Revisão']}
  const s=blank();s.tasks=[t];materialize(s,add(d,1));await restore(s)
  const id=s.occurrences[0].id
  await Promise.all([change(x=>{toggleSubtask(x,id,0,d)}),change(x=>{toggleSubtask(x,id,1,d)})])
  let stored=(await db.state.get('main'))!
  expect(stored.occurrences[0].subs.map(x=>x.done)).toEqual([true,true,false])
  expect(stored.occurrences[0].status).toBe('pending')
  await change(x=>{toggleSubtask(x,id,2,d)})
  stored=(await db.state.get('main'))!
  expect(stored.occurrences[0].status).toBe('done')
  expect(stored.occurrences[0].completed).toBe(d)
  expect(stored.occurrences[1].subs.every(x=>!x.done)).toBe(true)
  await change(x=>{toggleSubtask(x,id,0,d)})
  stored=(await db.state.get('main'))!
  expect(stored.occurrences[0].status).toBe('pending')
  expect(stored.occurrences[0].completed).toBeNull()
  expect(stored.occurrences[0].subs.map(x=>x.done)).toEqual([false,true,true])
  await change(x=>toggle(x,id));expect((await db.state.get('main'))!.occurrences[0].subs.every(x=>x.done)).toBe(true)
 })
 it('protege futuras, canceladas, pausadas, excluídas e índices inválidos; preserva justificativa parcial',()=>{
  const d=day(),s=blank(),t={...routine,subs:['A','B']}
  const o=occurrence(t,d);s.occurrences=[o,occurrence(t,add(d,1))]
  justify(s,[o.id],defaultReasons[0],'Serviço',d)
  expect(toggleSubtask(s,o.id,-1,d)).toBe(false)
  expect(toggleSubtask(s,s.occurrences[1].id,0,d)).toBe(false)
  o.status='cancelled';expect(toggleSubtask(s,o.id,0,d)).toBe(false)
  o.status='pending';o.paused=true;expect(toggleSubtask(s,o.id,0,d)).toBe(false);delete o.paused
  o.deletedAt=d;expect(toggleSubtask(s,o.id,0,d)).toBe(false);delete o.deletedAt
  expect(toggleSubtask(s,o.id,0,d)).toBe(true);expect(o.justification).toBeDefined()
  expect(toggleSubtask(s,o.id,1,d)).toBe(true);expect(o.justification).toBeUndefined()
 })
})

describe('edição e integridade 1.4.4',()=>{
 const d=day()
 const task={...routine,start:d,effective:d,subs:['A','B']}
 it.each(['única','ocorrência','série'])('recalcula ao remover a pendente (%s)',mode=>{
  const s=blank(),t:Task={...task,repeat:mode==='única'?'none':'daily'}
  saveTask(s,t)
  const id=s.occurrences[0].id,next={...t,subs:['A']}
  toggleSubtask(s,id,0)
  if(mode==='ocorrência')editOccurrence(s,id,next)
  else saveTask(s,next)
  expect(s.occurrences.find(o=>o.id===id)).toMatchObject({status:'done',completed:d,subs:[{text:'A',done:true}]})
  expect(s.occurrences.slice(1).every(o=>o.status==='pending'&&o.subs.every(x=>!x.done))).toBe(true)
 })
 it('preserva data ao renomear e reabre ao incluir uma nova subtarefa',()=>{
  const s=blank(),t:Task={...task,repeat:'none'}
  saveTask(s,t)
  const o=s.occurrences[0]
  toggle(s,o.id)
  const yesterday=add(d,-1)
  o.completed=yesterday
  saveTask(s,{...t,subs:['C','B']})
  expect(o.completed).toBe(yesterday)
  saveTask(s,{...t,subs:['C','B','D']})
  expect(o.subs.map(x=>x.done)).toEqual([true,true,false])
  expect(o).toMatchObject({status:'pending',completed:null})
 })
 it.each(['meta duplicada','órfã','categoria da meta','categoria da tarefa','categoria da ocorrência','pendente completa','concluída parcial'])('rejeita %s sem substituir dados',async problem=>{
  await change(x=>{x.settings.name='Preservar'})
  const before=await db.state.get('main')
  const s=blank(),o=occurrence(task,d)
  s.tasks=[{...task}]
  s.occurrences=[o]
  const goal={id:'g',title:'Meta',category:'',start:d,end:d,target:1}
  s.goals=[goal]
  if(problem==='meta duplicada')s.goals.push({...goal})
  if(problem==='órfã')o.taskId='ausente'
  if(problem==='categoria da meta')goal.category='ausente'
  if(problem==='categoria da tarefa')s.tasks[0].category='ausente'
  if(problem==='categoria da ocorrência')o.category='ausente'
  if(problem==='pendente completa')o.subs.forEach(x=>x.done=true)
  if(problem==='concluída parcial'){o.status='done';o.completed=d}
  await expect(restore(s)).rejects.toThrow()
  expect(await db.state.get('main')).toEqual(before)
 })
})

it('mantém referências históricas de uma série arquivada e de motivo removido',async()=>{
 const s=blank(),d=add(day(),-3)
 s.tasks=[{...routine,archived:true,category:'corrida',subs:['Atual']}]
 const o=occurrence({...routine,subs:['Antiga']},d)
 s.occurrences=[o]
 justify(s,[o.id],defaultReasons[0],'Registro histórico')
 s.settings.reasons=[]
 s.settings.taskOrder=['item-antigo',o.id]
 await restore(s)
 expect((await db.state.get('main'))?.occurrences).toEqual([o])
})

it('interrompe a restauração se outra aba gravou depois da cópia',async()=>{
 await change(s=>{s.settings.name='Antes'})
 await expect(restore(blank(),snapshot=>{
  expect(JSON.parse(snapshot).settings.name).toBe('Antes')
  void change(s=>{s.settings.name='Mais recente'})
  return true
 })).rejects.toThrow('Dados alterados')
 expect((await db.state.get('main'))?.settings.name).toBe('Mais recente')
})

it('preserva marcações de textos repetidos e renomeados em edição parcial',()=>{
 const s=blank(),d=day(),t:Task={...routine,repeat:'none',start:d,subs:['A','A','B']}
 saveTask(s,t)
 const o=s.occurrences[0]
 toggleSubtask(s,o.id,0)
 toggleSubtask(s,o.id,2)
 saveTask(s,{...t,subs:['Renomeada','A','A']})
 expect(o.subs.map(x=>x.done)).toEqual([true,true,false])
 expect(o.status).toBe('pending')
 saveTask(s,{...t,subs:[]})
 expect(o.status).toBe('pending')
})

it('cancelar após obter a cópia não grava o backup',async()=>{
 await change(s=>{s.settings.name='Original'})
 const before=await db.state.get('main')
 expect(await restore(blank(),snapshot=>{
  expect(JSON.parse(snapshot)).toEqual(before)
  return false
 })).toBe(false)
 expect(await db.state.get('main')).toEqual(before)
})

it('restaura revisões semanais da v1.4.4 e rejeita valores que não são texto',async()=>{
 const s=blank()
 s.settings.reviews={'2026-12-28':'Manter a rotina'}
 await restore(s)
 const before=await db.state.get('main')
 expect(before?.settings.reviews).toEqual(s.settings.reviews)
 await expect(restore({...s,settings:{...s.settings,reviews:{'2026-12-28':42}}})).rejects.toThrow()
 expect(await db.state.get('main')).toEqual(before)
})
