import {describe,it,expect} from 'vitest'
import {matches,metrics,occurrence,consistency,goalProgress,range,initialCategories,type Task} from './model'
import {blank,materialize,saveTask,archiveTask,toggle} from './db'
const t:Task={id:'a',title:'Estudar',category:'estudo',start:'2026-12-28',time:'',repeat:'weekly',interval:1,weekdays:[1,3,5],subs:['A','B'],archived:false,effective:'2026-12-28'}
describe('recorrência',()=>{
 it('usa dias da semana e intervalo',()=>{expect(matches(t,'2026-12-28')).toBe(true);expect(matches(t,'2026-12-29')).toBe(false);expect(matches({...t,interval:2},'2027-01-04')).toBe(false);expect(matches({...t,interval:2},'2027-01-11')).toBe(true)})
 it('materializa sem duplicatas e mantém faltas',()=>{const s=blank();s.tasks=[{...t}];materialize(s,'2027-01-03');materialize(s,'2027-01-03');expect(s.occurrences.map(o=>o.date)).toEqual(['2026-12-28','2026-12-30','2027-01-01']);expect(metrics(s.occurrences,initialCategories).total).toBe(3)})
 it('edição preserva ocorrência passada',()=>{const s=blank();s.tasks=[{...t}];materialize(s,'2027-01-03');saveTask(s,{...t,title:'Novo título'},'2026-12-30');expect(s.occurrences.find(o=>o.date==='2026-12-28')?.title).toBe('Estudar');expect(s.occurrences.find(o=>o.date==='2026-12-30')?.title).toBe('Novo título')})
 it('remarcar tarefa única não duplica',()=>{const s=blank();const single={...t,repeat:'none' as const};s.tasks=[single];materialize(s);saveTask(s,{...single,start:'2027-01-02'},'2026-12-29');expect(s.occurrences).toHaveLength(1);expect(s.occurrences[0].date).toBe('2027-01-02')})
 it('arquivar não apaga conclusão',()=>{const s=blank();s.tasks=[{...t}];s.occurrences=[occurrence(t,'2026-12-28')];toggle(s,s.occurrences[0].id);archiveTask(s,t.id);expect(s.occurrences[0].status).toBe('done');expect(s.tasks[0].archived).toBe(true)})
 it('concluir e desfazer sincroniza subtarefas',()=>{const s=blank();s.occurrences=[occurrence(t,'2026-12-28')];toggle(s,s.occurrences[0].id);expect(s.occurrences[0].subs.every(x=>x.done)).toBe(true);toggle(s,s.occurrences[0].id);expect(s.occurrences[0].subs.every(x=>!x.done)).toBe(true)})
})
describe('indicadores',()=>{
 it('dias vazios e descanso são neutros',()=>{expect(metrics([],initialCategories).pct).toBeNull();expect(metrics([occurrence(t,'2026-12-28')],initialCategories,['2026-12-28']).pct).toBeNull()})
 it('pondera categorias, exclui canceladas',()=>{const a=occurrence(t,'2026-12-28');a.status='done';const b=occurrence({...t,id:'b',category:'corrida'},'2026-12-28');const c={...b,status:'cancelled' as const};expect(metrics([a,b,c],initialCategories).pct).toBe(50);expect(metrics([a,b,c],initialCategories.map(x=>x.id==='estudo'?{...x,weight:3}:x)).pct).toBe(75)})
 it('descanso não interrompe sequência',()=>{const a={...occurrence(t,'2026-12-28'),status:'done' as const};const b={...occurrence(t,'2026-12-30'),status:'done' as const};expect(consistency([a,b],initialCategories,['2026-12-29'],'2026-12-30')).toEqual({current:2,best:2})})
 it('metas encerram no período original',()=>{const a={...occurrence(t,'2026-12-28'),status:'done' as const};const b={...occurrence(t,'2027-01-04'),status:'done' as const};expect(goalProgress({id:'g',title:'Meta',category:'estudo',start:'2026-12-28',end:'2027-01-03',target:2},[a,b])).toBe(1)})
 it('semana começa segunda e atravessa ano',()=>expect(range('2026-12-29','week')).toEqual(['2026-12-28','2027-01-03']))
})
describe('término das séries',()=>{
 it('inclui o último dia permitido e não agenda além dele',()=>{const s=blank();s.tasks=[{...t,repeatEnd:{mode:'date',date:'2026-12-30'}}];materialize(s,'2027-02-01');expect(s.occurrences.map(o=>o.date)).toEqual(['2026-12-28','2026-12-30'])})
 it('limita o total de ocorrências ao repetir materialização',()=>{const s=blank();s.tasks=[{...t,repeatEnd:{mode:'count',count:4}}];materialize(s,'2026-12-30');materialize(s,'2027-02-01');materialize(s,'2027-03-01');expect(s.occurrences.map(o=>o.date)).toEqual(['2026-12-28','2026-12-30','2027-01-01','2027-01-04'])})
 it('conta ocorrências canceladas e faltas, sem gerar substitutas',()=>{const s=blank();s.tasks=[{...t,repeatEnd:{mode:'count',count:2}}];materialize(s,'2026-12-28');s.occurrences[0].status='cancelled';materialize(s,'2027-02-01');expect(s.occurrences.map(o=>o.date)).toEqual(['2026-12-28','2026-12-30'])})
 it('ao editar, conserva histórico e considera as ocorrências anteriores no limite',()=>{const s=blank();s.tasks=[{...t}];materialize(s,'2027-01-10');s.occurrences[0].status='done';saveTask(s,{...t,repeatEnd:{mode:'count',count:3}},'2026-12-31');materialize(s,'2027-03-01');expect(s.occurrences.map(o=>[o.date,o.status])).toEqual([['2026-12-28','done'],['2026-12-30','pending'],['2027-01-01','pending']])})
 it('série já encerrada não perde o histórico mesmo com data de término anterior à edição',()=>{const s=blank();s.tasks=[{...t}];materialize(s,'2027-01-10');saveTask(s,{...t,repeatEnd:{mode:'date',date:'2026-12-30'}},'2027-01-02');materialize(s,'2027-02-01');expect(s.occurrences.map(o=>o.date)).toEqual(['2026-12-28','2026-12-30','2027-01-01'])})
 it('mantém recorrência sem término de versões antigas',()=>{const s=blank();s.tasks=[{...t}];materialize(s,'2027-01-10');expect(s.occurrences).toHaveLength(6)})
})

describe('justificativas de produtividade',()=>{
 it('exclui somente justificativas neutras do ajustado e mantém o bruto',()=>{
  const a=occurrence(t,'2026-12-28'), b=occurrence(t,'2026-12-30'), c=occurrence(t,'2027-01-01')
  a.status='done'; b.justification={reasonId:'service',reason:'Serviço',neutral:true,note:'',recorded:'2026-12-30'}
  c.justification={reasonId:'time',reason:'Falta de tempo',neutral:false,note:'',recorded:'2027-01-01'}
  expect(metrics([a,b,c],initialCategories)).toMatchObject({done:1,total:2,rawTotal:3,pct:50,rawPct:33,justified:2,neutral:1,pending:0})
 })
 it('dia inteiramente justificado é neutro na sequência, mas não é conclusão de meta',()=>{
  const a={...occurrence(t,'2026-12-28'),status:'done' as const},b=occurrence(t,'2026-12-29'),c={...occurrence(t,'2026-12-30'),status:'done' as const}
  b.justification={reasonId:'service',reason:'Serviço',neutral:true,note:'',recorded:'2026-12-29'}
  expect(metrics([b],initialCategories)).toMatchObject({pct:null,rawPct:0,neutral:1})
  expect(consistency([a,b,c],initialCategories,[],'2026-12-30')).toEqual({current:2,best:2})
  expect(goalProgress({id:'g',title:'Meta',category:'estudo',start:'2026-12-28',end:'2026-12-30',target:3},[a,b,c])).toBe(2)
 })
})

it('três classificações distinguem bruto, ajustado, conclusão real e metas',()=>{
 const date='2026-12-28'
 const os=Array.from({length:5},(_,i)=>occurrence({...t,id:'impact-'+i},date))
 os.slice(0,3).forEach(o=>o.status='done')
 const j={reasonId:'service',reason:'Serviço',note:'',recorded:date,neutral:true}
 os[4].justification=j
 expect(metrics(os,initialCategories)).toMatchObject({pct:75,rawPct:60,done:3,neutral:1,excused:0})
 os[4].justification={...j,neutral:false,impact:'negative'}
 expect(metrics(os,initialCategories)).toMatchObject({pct:60,rawPct:60,done:3,neutral:0,excused:0})
 os[4].justification={...j,neutral:false,impact:'excused'}
 expect(metrics(os,initialCategories)).toMatchObject({pct:80,rawPct:60,done:3,neutral:0,excused:1})
 expect(goalProgress({id:'g',title:'Meta',category:'estudo',start:date,end:date,target:5},os)).toBe(3)
 expect(metrics(os,initialCategories,[date]).pct).toBeNull()
})
it('abono respeita pesos das categorias e não vira conclusão real',()=>{
 const a=occurrence(t,'2026-12-28'),b=occurrence({...t,id:'b',category:'corrida'},'2026-12-28')
 a.justification={reasonId:'r',reason:'Serviço',neutral:false,impact:'excused',note:'',recorded:'2026-12-28'}
 const cats=initialCategories.map(c=>c.id==='estudo'?{...c,weight:3}:c)
 expect(metrics([a,b],cats)).toMatchObject({pct:75,rawPct:0,done:0,excused:1})
})

it('mapa bruto respeita pesos, descanso, dias vazios e abono sem mudar a sequência',()=>{
 const d='2026-12-28',a=occurrence(t,d),b=occurrence({...t,id:'b',category:'corrida'},d)
 a.status='done'
 b.justification={reasonId:'r',reason:'Serviço',neutral:false,impact:'excused',note:'',recorded:d}
 const cats=initialCategories.map(c=>c.id==='estudo'?{...c,weight:3}:c)
 expect(metrics([],cats).rawPct).toBeNull()
 expect(metrics([a,b],cats,[d]).rawPct).toBeNull()
 expect(metrics([b],cats)).toMatchObject({rawPct:0,pct:100})
 expect(metrics([a,b],cats)).toMatchObject({rawPct:75,pct:100})
 expect(consistency([a,b],cats,[],d).current).toBe(1)
})
