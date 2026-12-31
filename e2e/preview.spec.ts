import {test,expect} from '@playwright/test'
import {mkdir} from 'node:fs/promises'
test('capturas da versão de revisão com dados fictícios',async({page})=>{
 await mkdir('test-results/preview',{recursive:true})
 await page.goto('/')
 for(const [title,sub] of [['Rotina de leitura','Ler 10 páginas\nRevisar anotações\nRegistrar resumo da leitura e as principais ideias do capítulo'],['Organizar o dia','Planejar agenda\nRevisar pendências']]){
  await page.getByRole('button',{name:'Nova tarefa',exact:true}).click()
  await page.getByLabel('Título').fill(title)
  await page.getByLabel('Subtarefas (uma por linha)').fill(sub)
  await page.getByRole('button',{name:'Salvar tarefa'}).click()
  await expect(page.getByRole('group',{name:'Subtarefas de '+title})).toBeVisible()
 }
 const group=page.getByRole('group',{name:'Subtarefas de Rotina de leitura'})
 await group.getByRole('checkbox').nth(0).click()
 await expect(group.getByRole('progressbar')).toHaveAttribute('aria-valuenow','1')
 await page.getByRole('button',{name:'Concluir Organizar o dia',exact:true}).click()
 await expect(page.getByRole('button',{name:'Desmarcar Organizar o dia',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Ajustes',exact:true}).click()
 const move=page.getByRole('button',{name:'Mover Tarefas de hoje acima',exact:true})
 for(let i=0;i<3;i++){
  if(await move.isEnabled()){const old=await page.locator('[data-widget-order]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-widget-order')).join(','));await move.click();await expect.poll(()=>page.locator('[data-widget-order]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-widget-order')).join(','))).not.toBe(old)}
 }
 await page.getByRole('button',{name:'Início',exact:true}).click()
 await expect(page.locator('.dashboard-widget').first()).toHaveClass(/widget-today/)
 await page.screenshot({path:'test-results/preview/inicio-compacto-393.png',animations:'disabled'})
 await page.getByRole('button',{name:'Tarefas',exact:true}).click()
 await page.screenshot({path:'test-results/preview/tarefas-393.png',fullPage:true,animations:'disabled'})
 await page.getByRole('button',{name:'Início',exact:true}).click()
 await page.screenshot({path:'test-results/preview/inicio-393.png',fullPage:true,animations:'disabled'})
 await page.getByRole('button',{name:'Tarefas',exact:true}).click()
 await page.getByRole('button',{name:'Calendário',exact:true}).click()
 await page.screenshot({path:'test-results/preview/calendario-393.png',fullPage:true,animations:'disabled'})
 await page.getByRole('button',{name:'Metas',exact:true}).click()
 await page.screenshot({path:'test-results/preview/metas-393.png',fullPage:true,animations:'disabled'})
 await page.getByRole('button',{name:'Estatísticas',exact:true}).click()
 await page.screenshot({path:'test-results/preview/estatisticas-393.png',fullPage:true,animations:'disabled'})
 await page.getByRole('button',{name:'Ajustes',exact:true}).click()
 await page.screenshot({path:'test-results/preview/ajustes-393.png',fullPage:true,animations:'disabled'})
 await page.setViewportSize({width:1280,height:900})
 await page.getByRole('button',{name:'Início',exact:true}).click()
 await page.screenshot({path:'test-results/preview/inicio-1280.png',fullPage:true,animations:'disabled'})
})
