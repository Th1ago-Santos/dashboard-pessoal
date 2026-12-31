import {useEffect,useRef,useState,type TouchEvent} from 'react'
import {type Appearance,type Settings,defaultAppearance} from './model'

export function MotionSettings({settings,patch}:{settings:Settings,patch:(p:Partial<Settings>)=>Promise<void>}){
 const [a,setAppearance]=useState<Appearance>(()=>({...defaultAppearance,...settings.appearance}))
 const pending=useRef(0)
 const latest=useRef(a)
 const persisted=useRef(settings.appearance)
 persisted.current=settings.appearance
 useEffect(()=>{if(!pending.current){const next={...defaultAppearance,...settings.appearance};latest.current=next;setAppearance(next)}},[settings.appearance])
 const set=(p:Partial<Appearance>)=>{
  const next={...latest.current,...p};latest.current=next;setAppearance(next);pending.current++
  void patch({appearance:next}).catch(()=>{if(pending.current===1){const previous={...defaultAppearance,...persisted.current};latest.current=previous;setAppearance(previous)}}).finally(()=>{pending.current--})
 }
 const options:[keyof Appearance,string][]=[['pageMotion','Transições entre páginas'],['scrollMotion','Animações na rolagem'],['chartMotion','Gráficos animados'],['swipe','Gestos de deslize e toque prolongado'],['haptics','Feedback tátil'],['hideNav','Recolher navegação ao rolar'],['pullRefresh','Puxar para atualizar']]
 return <><label>Intensidade das animações<select aria-label="Intensidade das animações" value={a.motion} onChange={e=>set({motion:e.target.value as Appearance['motion']})}><option value="off">Desativada</option><option value="soft">Suave</option><option value="normal">Normal</option></select></label>{options.map(([key,label])=><label key={key} className="inline"><input type="checkbox" checked={!!a[key]} onChange={e=>set({[key]:e.target.checked})}/>{label}</label>)}<small>Deslize para a direita para concluir uma pendência; para a esquerda, abra as ações. Segure o texto da tarefa na lista para selecioná-la. Puxe para baixo a partir do topo para recarregar os dados locais. A preferência de movimento reduzido do sistema é respeitada.</small></>
}

export function useMotion(appearance:Appearance|undefined,page:string){
 const a={...defaultAppearance,...appearance}
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [scrolled,setScrolled]=useState(false),[navHidden,setNavHidden]=useState(false)
 const effective=a.motion==='off'||reduced?'off':a.motion??'soft'
 useEffect(()=>{const q=window.matchMedia('(prefers-reduced-motion: reduce)');const f=()=>setReduced(q.matches);q.addEventListener('change',f);return()=>q.removeEventListener('change',f)},[])
 useEffect(()=>{const root=document.documentElement;root.dataset.motion=effective;root.dataset.pageMotion=String(a.pageMotion);root.dataset.chartMotion=String(a.chartMotion);root.dataset.pullRefresh=String(a.pullRefresh);return()=>{delete root.dataset.motion;delete root.dataset.pageMotion;delete root.dataset.chartMotion;delete root.dataset.pullRefresh}},[effective,a.pageMotion,a.chartMotion,a.pullRefresh])
 useEffect(()=>{let pivot=Math.max(0,window.scrollY),frame=0,hidden=false;setScrolled(pivot>80);setNavHidden(false)
  // Accumulate actual direction changes; ignore minor scroll anchoring when the header shrinks.
  const check=()=>{frame=0;const y=Math.max(0,window.scrollY);setScrolled(y>80)
   if(y<=80||!a.hideNav){hidden=false;pivot=y}
   else if(hidden){pivot=Math.max(pivot,y);if(pivot-y>=36){hidden=false;pivot=y}}
   else{pivot=Math.min(pivot,y);if(y>150&&y-pivot>=36){hidden=true;pivot=y}}
   setNavHidden(hidden)
  }
  const handler=()=>{if(!frame)frame=requestAnimationFrame(check)}
  window.addEventListener('scroll',handler,{passive:true});return()=>{window.removeEventListener('scroll',handler);cancelAnimationFrame(frame)}
 },[page,a.hideNav])
 useEffect(()=>{if(effective==='off'||!a.scrollMotion||!('IntersectionObserver' in window))return
  const seen=new WeakSet<Element>()
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){observer.unobserve(e.target);seen.add(e.target);if(e.target.getBoundingClientRect().top>window.innerHeight*.25)e.target.animate([{opacity:.72,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:effective==='normal'?330:200,easing:'ease-out'})}}),{threshold:.08})
  const observe=()=>document.querySelectorAll('main .card:not(.heat-expanded)').forEach(el=>{if(!seen.has(el))observer.observe(el)})
  observe();const changes=new MutationObserver(observe);const main=document.querySelector('main');if(main)changes.observe(main,{childList:true,subtree:true})
  return()=>{observer.disconnect();changes.disconnect()}
 },[page,effective,a.scrollMotion])
 return {scrolled,navHidden:a.hideNav&&navHidden,charts:effective!=='off'&&!!a.chartMotion,effective}
}

export function usePullRefresh(enabled:boolean,busy:boolean,refresh:()=>Promise<void>){
 const start=useRef<{x:number,y:number}|null>(null)
 const [pull,setPull]=useState(0);const distance=useRef(0)
 const clear=()=>{start.current=null;distance.current=0;setPull(0)}
 return {pull,onTouchStart:(e:TouchEvent)=>{const el=e.target as HTMLElement;if(!enabled||busy||window.scrollY>4||e.touches.length!==1||el.closest('button,input,textarea,select,a,.swipe-container,.overlay,.heat-wrap,.heat-expanded,.tabs'))return;start.current={x:e.touches[0].clientX,y:e.touches[0].clientY}},onTouchMove:(e:TouchEvent)=>{const p=start.current;if(!p)return;const dx=e.touches[0].clientX-p.x,dy=e.touches[0].clientY-p.y;if(Math.abs(dx)>25||dy< -10||window.scrollY>4){clear();return}distance.current=Math.min(90,Math.max(0,dy*.55));setPull(distance.current)},onTouchEnd:()=>{const ready=distance.current>=55;clear();if(ready)void refresh()},onTouchCancel:clear}
}
