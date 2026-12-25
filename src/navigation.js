import {portfolio} from './projects.js'
import {transmit} from './transit.js'

const pages=['home','work','experience','about','contact']
export function routeFor(hash){
  const part=hash.replace(/^#\/?/,'').replace(/^projects(?=\/|$)/,'work')
  const item=portfolio.find(p=>p.hash==='#'+part)
  const view=item?'study':pages.includes(part)?part:'home'
  const index=item?1:pages.indexOf(view)
  return {view,index,item,key:item?.slug||view,hash:item?.hash||'#'+view}
}

// The navigation is an undirected chain of relays. Coordinates come from the
// actual controls, including the alternate layout in the compact menu.
export function traceRoute(start, end) {
  const step = Math.sign(end - start)
  return Array.from({length:Math.abs(end-start)+1}, (_,i)=>start + i*step)
}

function axon(a,b,vertical,offset=0) {
  const [x,y]=a, [u,v]=b
  const d = vertical ? v-y : u-x
  const bend = Math.min(12,Math.abs(d)*.085)+offset
  return vertical
    ? 'C'+[x+bend,y+d*.52,u-bend,v-d*.52,u,v]
    : 'C'+[x+d*.39,y-bend,u-d*.4,v+bend,u,v]
}

const NS='http://www.w3.org/2000/svg'
function shape(tag,parent,props){
  const el=document.createElementNS(NS,tag)
  for(const [key,val] of Object.entries(props))el.setAttribute(key,val)
  parent.appendChild(el)
  return el
}
function link(parent,d,stroke,width,alpha=1){
  return shape('path',parent,{d,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round',opacity:alpha,pathLength:100})
}

function mountFibres(nav,links,cta){
  const svg=nav.querySelector('svg')
  let points=[], vertical=false
  function paint(){
    const box=svg.getBoundingClientRect()
    if(!box.width){points=[];return}
    vertical=links.at(-1).offsetWidth!==0
    points=links.map((el,i)=>{
      if(!vertical&&i===links.length-1){
        const rect=cta.getBoundingClientRect()
        return [rect.left-box.left+2, rect.top-box.top+rect.height*.5]
      }
      const rect=el.querySelector('.junction').getBoundingClientRect()
      return [rect.left-box.left+rect.width*.5,rect.top-box.top+rect.height*.5]
    })
    svg.replaceChildren()
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      const group=shape('g',svg,{class:!vertical&&i===points.length-1?'outbound':'axon'})
      const segment='M'+a+axon(a,b,vertical)
      link(group,segment,'#3273d5',4,.1)
      const wire=link(group,segment,'#659cee',1,.73)
      link(group,'M'+a+axon(a,b,vertical,-19),'#5795fb',.8,.45)
      const d=wire.getTotalLength()
      for(const [ratio,turn] of [[.28,1],[.56,-1],[.81,1]]){
        const {x,y}=wire.getPointAtLength(d*ratio)
        const tx=x+(vertical?23*turn:14)
        const ty=y+(vertical?9:turn*9)
        link(group,'M'+[x,y]+'Q'+[x+3,y+3*turn,tx,ty],'#70aaff',.6,.5)
        shape('circle',group,{cx:tx,cy:ty,r:1,fill:'#508dd9'})
        shape('circle',group,{cx:x,cy:y,r:1.4,fill:'#92ceff'})
      }
      const packet=link(group,segment,'#a5faff',1.8)
      packet.setAttribute('class','drift')
      packet.style.animationDelay=(-i*.93)+'s'
    }
  }
  function spark(from,to,duration){
    svg.querySelector('.signal')?.remove()
    if(!points.length||from===to)return
    const route=traceRoute(from,to)
    const group=shape('g',svg,{class:'signal'})
    let d='M'+points[from]
    for(let j=1;j<route.length;j++){
      const p=route[j-1],q=route[j]
      // Reverse a cubic by reversing the order of the two control points.
      if(q>p)d+=axon(points[p],points[q],vertical)
      else{
        const data=axon(points[q],points[p],vertical).slice(1).split(',')
        d+='C'+[data[2],data[3],data[0],data[1],...points[q]]
      }
      const relay=links[q].querySelector('.junction')
      if(relay.offsetWidth)relay.animate([
        {boxShadow:'0 0 0 transparent'},
        {boxShadow:'0 0 6px 3px #fff,0 0 18px 8px #138dff',background:'#fff',offset:.31},
        {boxShadow:'0 0 12px #388bff'}
      ],{duration:370,delay:Math.max(0,duration*j/(route.length-1)-105)})
    }
    for(const [stroke,w,length,opacity] of [['#325eff',9,32,.32],['#038cff',5,24,.7],['#41f3ff',2.8,15,1],['#fff',2.5,6,1]]){
      const ray=link(group,d,stroke,w,opacity)
      ray.setAttribute('stroke-dasharray',length+' 150')
      ray.animate([{strokeDashoffset:length},{strokeDashoffset:length-100}],{duration,fill:'forwards'})
    }
    group.animate([{opacity:1},{opacity:0}],{duration:230,delay:duration,fill:'forwards'}).onfinish=()=>group.remove()
  }
  const observer=new ResizeObserver(paint)
  observer.observe(nav)
  observer.observe(cta)
  window.addEventListener('resize',paint)
  document.fonts.ready.then(paint)
  return {spark,paint}
}

export function mountNavigation(motion,icon,showProject){
  const nav=document.querySelector('#nav-links')
  const header=document.querySelector('header')
  const menu=document.querySelector('#menu')
  const links=[...nav.querySelectorAll('a')]
  const cta=document.querySelector('.top-actions a')
  const sections=[...document.querySelectorAll('[data-view]')]
  const terminals=[...document.querySelectorAll('.terminals a')]
  const fibres=mountFibres(nav,links,cta)
  const signal={hover:0, target:0, time:-Infinity, duration:500, hops:0, relay:0, hoverTime:-Infinity}
  let current=0,pending=null,route=null,workScroll=0
  const title=document.title
  history.scrollRestoration='manual'
  const open=()=>nav.classList.contains('open')
  function showMenu(state){
    menu.setAttribute('aria-expanded',String(state))
    nav.classList.toggle('open',state)
    menu.innerHTML=icon(state?'x':'menu')
    if(state)fibres.paint()
  }
  menu.onclick=e=>{
    if(pending)cancel()
    showMenu(!open())
    if(open()&&e.detail===0)links[0].focus()
  }

  const allAnchors=()=>[...document.querySelectorAll('a[href^="#"]:not(.skip-link)')]
  const pageLink=a=>a&&a.matches('a[href^="#"]:not(.skip-link)')
  function highlight(a,on){
    if(!pageLink(a)||pending)return
    const i=routeFor(a.hash).index
    signal.hover=on?i:0
    if(on&&motion.active)signal.hoverTime=performance.now()
    header.classList.toggle('toward-contact',on&&i===4)
    if(!motion.active)return
    if(on&&a.closest('nav'))fibres.spark(current,i,520)
    terminals[i-1]?.classList.toggle('preview',on)
  }
  for(const [type,on] of [['pointerover',true],['pointerout',false],['focusin',true],['focusout',false]]){
    document.addEventListener(type,e=>{
      if(e.pointerType&&e.pointerType!=='mouse')return
      const a=e.target.closest('a')
      if(a&&!a.contains(e.relatedTarget))highlight(a,on)
    })
  }
  function clearFire(){
    for(const a of allAnchors())a.classList.remove('firing','preview')
    header.classList.remove('toward-contact')
    signal.hover=0
    signal.time=-Infinity
    nav.querySelector('.signal')?.remove()
  }
  function cancel(){
    if(!pending)return
    pending.stop()
    pending=null
    clearFire()
  }
  function display(next,mode,restore=0){
    const previous=route
    if(previous?.view==='work')workScroll=scrollY
    if(mode==='push'&&next.hash!==location.hash){
      history.replaceState({y:scrollY},'',location.href)
      history.pushState({y:0},'',next.hash)
    }
    route=next
    current=next.index
    if(open())showMenu(false)
    document.querySelector('dialog[open]')?.close()
    for(const section of sections)section.hidden=section.id!==next.view
    const target=document.getElementById(next.view)
    if(next.item)showProject(next.item)
    const heading=target.querySelector('h1')
    heading.tabIndex=-1
    document.title=next.view==='home'?title:(next.item?.name||links[current].textContent)+' · Murshid S'
    for(const a of [...links,cta]){
      if(a.hash===links[current].hash)a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
    let top=mode==='restore'?restore:0
    if(mode==='push'&&previous?.item&&next.view==='work')top=workScroll
    window.scrollTo({top,behavior:'instant'})
    if(mode!=='initial'){
      const card=previous?.item&&next.view==='work'&&target.querySelector('a[href="'+previous.hash+'"]')
      const focus=card&&card.offsetWidth&&card.getBoundingClientRect().bottom>header.offsetHeight&&card.getBoundingClientRect().top<innerHeight?card:heading
      focus.focus({preventScroll:true})
    }
    document.dispatchEvent(new CustomEvent('viewchange',{detail:next.key}))
  }
  function navigate(a,event){
    const next=routeFor(a.hash)
    cancel()
    if(!motion.active){display(next,'push');return}
    const overGlobe=current===0&&!open()&&next.index>0
    signal.relay=overGlobe&&signal.hops?Math.min(340,130+signal.hops*65):0
    for(const other of allAnchors())if(other.hash===a.hash)other.classList.add('firing')
    signal.time=performance.now()
    signal.target=next.index
    signal.duration=overGlobe?460:open()?250:345
    fibres.spark(current,next.index,signal.duration+signal.relay)
    const job={next,done:false}
    pending=job
    const bounds=a.getBoundingClientRect()
    const origin=event.detail?[event.clientX,event.clientY]:[bounds.left+bounds.width/2,bounds.top+bounds.height/2]
    job.stop=transmit(next.key,origin,signal.relay+(overGlobe?176:open()?155:0),()=>{
      job.done=true
      display(next,'push')
    },()=>{
      if(pending===job){pending=null;clearFire()}
    })
  }
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return
    if(e.target.id==='transit')return
    const a=e.target.closest('a')
    if(pageLink(a)){
      e.preventDefault()
      navigate(a,e)
    }else if(!e.composedPath().includes(menu)){
      if(!e.target.closest('.motion'))cancel()
      if(open())showMenu(false)
    }
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      cancel()
      if(open()){showMenu(false);menu.focus()}
    }else if(e.key==='Tab'&&pending)cancel()
  })
  document.addEventListener('focusin',e=>{
    if(open()&&!header.contains(e.target)){cancel();showMenu(false)}
  })
  function restore(){
    cancel()
    const next=routeFor(location.hash)
    if(next.hash!==route.hash)display(next,'restore',history.state?.y||0)
  }
  window.addEventListener('popstate',restore)
  window.addEventListener('hashchange',restore)
  window.addEventListener('wheel',cancel,{passive:true})
  window.addEventListener('touchmove',cancel,{passive:true})
  window.addEventListener('scroll',()=>header.classList.toggle('pinned',scrollY>20),{passive:true})
  window.addEventListener('resize',()=>{if(menu.offsetWidth===0&&open())showMenu(false)})
  document.addEventListener('motionchange',()=>{
    if(!motion.active&&pending){
      const {next,done}=pending
      cancel()
      if(!done)display(next,'push')
    }
  })
  document.querySelector('.skip-link').onclick=e=>{
    e.preventDefault()
    document.querySelector('[data-view]:not([hidden]) h1').focus()
  }
  display(routeFor(location.hash),'initial')
  return signal
}
