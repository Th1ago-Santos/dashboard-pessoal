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
 const s=blank();const d=add(day(),-1);s.occurrences=[occurrence(routine,d)];justify(s,[s.occurrences[0].id],defaultReasons[0],'plantão')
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
