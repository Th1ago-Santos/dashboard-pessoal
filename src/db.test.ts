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
