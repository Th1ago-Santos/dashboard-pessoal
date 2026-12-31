import {useEffect,useRef,useState,type PointerEvent,type ReactNode} from 'react'
import {Check,GripVertical,ArrowUp,ArrowDown,Eye,EyeOff,RotateCcw,Palette} from 'lucide-react'
import {defaultAppearance,type Appearance,type Settings} from './model'
export const themes: {id:Settings['theme'];name:string;bg:string;panel:string;accent:string;heat:string}[]=[
 {id:'auto',name:'Sistema',bg:'#111720',panel:'#222a36',accent:'#8952f6',heat:'#22c55e'},
 {id:'amoled',name:'AMOLED Black',bg:'#000000',panel:'#101216',accent:'#4ade80',heat:'#22c55e'},
 {id:'graphite',name:'Grafite',bg:'#17191d',panel:'#252830',accent:'#a8b5cd',heat:'#42ba83'},
 {id:'midnight',name:'Midnight Blue',bg:'#080f20',panel:'#142039',accent:'#60a5fa',heat:'#38bdf8'},
 {id:'purple',name:'Deep Purple',bg:'#110d1c',panel:'#231b34',accent:'#a78bfa',heat:'#a78bfa'},
 {id:'dark',name:'Escuro',bg:'#090b11',panel:'#131720',accent:'#8952f6',heat:'#22c55e'},
 {id:'light',name:'Claro',bg:'#eef1f6',panel:'#ffffff',accent:'#6246cd',heat:'#168848'}
]
export function AppearanceSettings({settings,patch}:{settings:Settings,patch:(p:Partial<Settings>)=>Promise<void>}){
 const a=settings.appearance??defaultAppearance
 const set=(p:Partial<Appearance>)=>void patch({appearance:{...a,...p}})
 return <><div className="theme-grid" role="group" aria-label="Temas disponíveis">{themes.map(t=><button key={t.id} className="theme-choice" aria-pressed={settings.theme===t.id} onClick={()=>void patch({theme:t.id})}><div className="theme-swatch" style={{background:t.bg,color:t.accent}}><div style={{background:t.panel}}><i style={{background:t.accent}}/><i style={{background:t.heat}}/></div><div className="theme-preview-bars" style={{background:t.panel}}><i style={{background:t.accent,height:'45%'}}/><i style={{background:t.accent,height:'80%'}}/><i style={{background:t.heat,height:'62%'}}/></div>{settings.theme===t.id&&<Check size={15} className="theme-tick"/>}</div><span>{t.name}</span></button>)}</div>
 <button className="secondary" onClick={()=>{const t=themes.find(t=>t.id===settings.theme)!;void patch({accent:t.accent,heat:t.heat,appearance:{...a,chartColor:undefined}})}}><Palette size={16}/> Aplicar cores sugeridas do tema</button>
 <div className="appearance-grid">
 <label>Densidade<select value={a.density} onChange={e=>set({density:e.target.value as Appearance['density']})}><option value="comfortable">Confortável</option><option value="compact">Compacta</option></select></label>
 <label>Tamanho do texto<select value={a.font} onChange={e=>set({font:e.target.value as Appearance['font']})}><option value="small">Pequeno</option><option value="normal">Normal</option><option value="large">Grande</option></select></label>
 <label>Cantos dos cartões<select value={a.radius} onChange={e=>set({radius:e.target.value as Appearance['radius']})}><option value="rounded">Arredondados</option><option value="soft">Suaves</option><option value="square">Retos</option></select></label>
 <label>Superfície<select value={a.surface} onChange={e=>set({surface:e.target.value as Appearance['surface']})}><option value="solid">Sólida</option><option value="glass">Efeito vidro</option></select></label>
 <label>Opacidade dos cartões · {a.surfaceOpacity??90}%<input type="range" min="65" max="100" step="5" disabled={a.surface!=='glass'} value={a.surfaceOpacity??90} onChange={e=>set({surfaceOpacity:+e.target.value})}/></label><label>Contraste<select value={a.contrast} onChange={e=>set({contrast:e.target.value as Appearance['contrast']})}><option value="normal">Normal</option><option value="high">Alto</option></select></label>
 <label>Gráfico de evolução<select value={a.chart} onChange={e=>set({chart:e.target.value as Appearance['chart']})}><option value="bar">Barras</option><option value="line">Linha</option></select></label>
 <label>Indicador de progresso<select value={a.summary} onChange={e=>set({summary:e.target.value as Appearance['summary']})}><option value="ring">Circular</option><option value="bar">Barra horizontal</option></select></label>
 <label>Cor dos gráficos<input type="color" value={a.chartColor??settings.accent} onChange={e=>set({chartColor:e.target.value})}/></label>
 </div>
 <label className="inline"><input type="checkbox" checked={a.haptics} onChange={e=>set({haptics:e.target.checked})}/> Feedback tátil em dispositivos compatíveis</label>
 <button className="secondary" onClick={()=>void patch({appearance:{...defaultAppearance}})}><RotateCcw size={16}/> Restaurar preferências visuais</button></>
}
type Widget=Settings['widgets'][number]
export function moveWidget(list:Widget[],from:Widget,to:Widget){const next=[...list],a=next.indexOf(from),b=next.indexOf(to);if(a<0||b<0||a===b)return next;next.splice(a,1);next.splice(b,0,from);return next}
export function WidgetOrder({settings,labels,patch}:{settings:Settings,labels:Record<Widget,string>,patch:(p:Partial<Settings>)=>Promise<void>}){
 const [drag,setDrag]=useState<Widget|null>(null),[target,setTarget]=useState<Widget|null>(null)
 const last=useRef<Widget|null>(null),dragRef=useRef<Widget|null>(null)
 const list=settings.widgets
 function point(e:PointerEvent<HTMLButtonElement>){const el=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-widget-order]');const k=el?.dataset.widgetOrder as Widget|undefined;if(k&&list.includes(k)){last.current=k;setTarget(k)}}
 return <><p className="muted">Arraste pela alça ou use as setas para organizar os cartões da página inicial.</p>{[...list,...(Object.keys(labels) as Widget[]).filter(k=>!list.includes(k))].map(k=>{const i=list.indexOf(k);return <div data-widget-order={k} className={'list-item order-row '+(target===k&&drag!==k?'drop-target':'')} key={k}>
 <button className="icon-button grip" aria-label={'Arrastar '+labels[k]} disabled={i<0} onPointerDown={e=>{if(i<0||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);last.current=k;dragRef.current=k;setDrag(k);setTarget(k)}} onPointerMove={e=>{if(dragRef.current===k)point(e)}} onPointerUp={e=>{if(dragRef.current===k){point(e);if(last.current)void patch({widgets:moveWidget(list,k,last.current)});dragRef.current=null;setDrag(null);setTarget(null)}}} onPointerCancel={()=>{dragRef.current=null;setDrag(null);setTarget(null)}}><GripVertical size={18}/></button>
 <button className="icon-button" aria-label={(i<0?'Exibir ':'Ocultar ')+labels[k]} onClick={()=>void patch({widgets:i<0?[...list,k]:list.filter(x=>x!==k)})}>{i<0?<EyeOff size={18}/>:<Eye size={18}/>}</button><span className="grow">{labels[k]}</span>
 {i>=0&&<><button disabled={i===0} className="icon-button" aria-label={'Mover '+labels[k]+' acima'} onClick={()=>void patch({widgets:moveWidget(list,k,list[i-1])})}><ArrowUp size={16}/></button><button disabled={i===list.length-1} className="icon-button" aria-label={'Mover '+labels[k]+' abaixo'} onClick={()=>void patch({widgets:moveWidget(list,k,list[i+1])})}><ArrowDown size={16}/></button></>}</div>})}</>
}
export function SwipeActions({children,actions,enabled=true,onComplete,onLongPress}:{children:(toggle:()=>void,open:boolean)=>ReactNode,actions:ReactNode,enabled?:boolean,onComplete?:()=>void,onLongPress?:()=>void}){
 const [open,setOpen]=useState(false)
 const [offset,setOffset]=useState(0)
 const start=useRef<{x:number,y:number}|null>(null), timer=useRef<ReturnType<typeof setTimeout>|null>(null), consumed=useRef(false)
 const cancelTimer=()=>{if(timer.current!==null)clearTimeout(timer.current);timer.current=null}
 const cancel=()=>{cancelTimer();start.current=null;setOffset(0)}
 useEffect(()=>()=>cancelTimer(),[])
 return <div className="swipe-container" onClickCapture={e=>{if(consumed.current){e.stopPropagation();e.preventDefault();consumed.current=false}}} onTouchStart={e=>{if(!enabled||e.touches.length!==1)return;consumed.current=false;const t=e.touches[0];if((e.target as HTMLElement).closest('button,input,a,label,.swipe-actions'))return;start.current={x:t.clientX,y:t.clientY};if(onLongPress)timer.current=setTimeout(()=>{consumed.current=true;start.current=null;onLongPress()},550)}} onTouchMove={e=>{const p=start.current;if(!p)return;const t=e.touches[0],dx=t.clientX-p.x,dy=t.clientY-p.y;if(Math.abs(dx)>10||Math.abs(dy)>10)cancelTimer();if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>16){cancel();return}if(Math.abs(dx)>15&&Math.abs(dx)>Math.abs(dy)*1.4)setOffset(Math.max(-86,Math.min(86,dx*.55)))}} onTouchEnd={e=>{const p=start.current;cancel();if(!p)return;const t=e.changedTouches[0],dx=t.clientX-p.x,dy=t.clientY-p.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4){consumed.current=true;if(dx<0)setOpen(true);else if(onComplete){onComplete();setOpen(false)}else setOpen(false)}}} onTouchCancel={cancel}>
 {offset!==0&&<div aria-hidden="true" className={'swipe-hint '+(offset>0?'swipe-done':'')}>{offset>0?(onComplete?'Concluir':'Fechar'):'Ações'}</div>}
 <div className={'swipe-content '+(offset?'dragging':'')} style={offset?{translate:offset+'px 0'}:undefined}>{children(()=>setOpen(x=>!x),open)}</div>
 {open&&<div className="swipe-actions">{actions}<button type="button" className="secondary" onClick={()=>setOpen(false)}>Fechar</button></div>}</div>
}
export function vibrate(enabled:boolean){if(enabled&&typeof navigator.vibrate==='function'){try{navigator.vibrate(15)}catch{/* unsupported */}}}
