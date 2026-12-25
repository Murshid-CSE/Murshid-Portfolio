import { brush, space, turn, clamp, mix, sample, along, random } from './graphics.js'
import { portfolio } from './projects.js'

const blue='#4e95ff',ice='#66e4ff',mint='#49ffd2',red='#ff587c',gold='#ffbe67'
const tone=Object.fromEntries(portfolio.map(p=>[p.slug,p.color]))
const {sin,cos,PI}=Math
const arched=(p,q,h)=>sample(48,k=>{const [x,y]=mix(p,q,k);return [x,y-sin(k*PI)*h]})
function flow(g,path,t,color,count=3,strength=1){
  g.cable(path,color,1.4,strength*.73)
  for(let j=0;j<count;j++)g.pulse(path,(t+j/count)%1,color,3.25,.105,strength)
}
function stop(g,p,c){
  g.halo(p,28,c,.8);g.dot(p,12,'#350e2b')
  g.ring(p,12,c,1,2)
  for(const d of [1,-1])g.line([[p[0]-4,p[1]-4*d],[p[0]+4,p[1]+4*d]],'#ffffff',2)
}

function routeproof({g,s,t,stage,tile,canvas}){
  const a=[-183,183,0],b=[-183,-183,0],c=[183,-183,0],d=[183,183,0]
  const [source,top,dest,backup]=[a,b,c,d].map(s.project)
  const path1=[source,top,dest],path2=[source,backup,dest]
  const fail=stage===1,repaired=stage===2
  for(let i=-1;i<=1;i++){
    const upper=path1.map(([x,y])=>[x,y-7+i*7])
    const lower=path2.map(([x,y])=>[x,y-7+i*7])
    if(!stage)flow(g,upper,.33*t+.12*i+1,ice,3,i?.52:1)
    else g.line(upper,'#50729c',1.4,.4)
    if(fail){
      g.line(lower,gold,1,.56)
      g.pulse(lower,(t*.53+.08*i+1)%1*.77,gold,3)
    }else flow(g,lower,.25*t+.07*i+1,repaired?mint:'#637dff',2,repaired?1:.66)
  }
  s.server(b,72,2,stage?'#66769a':ice,true)
  s.server(a,82,3,blue)
  s.server(c,82,4,blue)
  s.server(d,72,2,fail?gold:repaired?mint:'#7296ff',true)
  if(stage)stop(g,mix(source,top,.49),red)
  if(fail)stop(g,mix(backup,dest,.5),gold)
  if(!tile){
    for(const [p,label] of [[source,'LABS'],[dest,'SERVERS'],[top,'PRIMARY'],[backup,'BACKUP']])
      g.label(label,[p[0],p[1]+40],'#bad8fc',canvas.clientWidth<480?21:16)
  }
}
function relayflow({g,s,t,stage,c}){
  const a=[-196,196,0],b=[196,-196,0]
  const paused=stage===1
  const color=paused?gold:stage===2?mint:c
  const start=s.project(a),end=s.project(b)
  const p=[start[0],start[1]-49],q=[end[0],end[1]-49]
  const mid=mix(p,q,.5)
  for(let i=0;i<14;i++){
    const u=i/13,[x,y]=mix(p,q,.25+u*.5),r=70+4*sin(PI*u)
    g.ring([x,y],r,color,.12,1,.4,PI/2)
    if(i%3===0){
      g.ring([x,y],r+6,color,.77,2,.4,PI/2,t*1.85+i,t*1.85+i+4.1)
      g.ring([x,y],r-5,ice,.34,1,.4,PI/2)
    }
  }
  for(let i=0;i<7;i++){
    const lane=[p,[mid[0]-168,mid[1]+(i-3)*14],[mid[0]+168,mid[1]+(i-3)*14],q]
    g.line(lane,color,1,.42)
    const phase=paused?.32:(t*.43+i*.24)%1
    if(i%2===0)g.pulse(lane,phase,color,2.8,.13)
  }
  for(let i=0;i<6;i++){
    const u=paused?.16+i*.054:.15+.7*((t*.35+i/6)%1)
    const [x,y]=mix(a,b,u)
    s.box([x,y,46+(i%2)*20],21,21,19,i%2?color:ice,.98)
    g.halo(s.on(x,y,60),29,color,.55)
  }
  for(const node of [a,b]){
    s.server(node,88,5,node===b?color:c)
    const [x,y]=s.project(node)
    g.ring([x,y+17],81,color,.44,1,.38)
  }
  if(paused)stop(g,[q[0],q[1]-67],red)
  for(let n=0;n<3;n++){
    const p=mix(start,end,.3+n*.2)
    g.ring([p[0],p[1]-49],70,color,.68,2,.4,PI/2,-.04,3.18)
  }
}
function verifyflow({g,s,t,stage,c}){
  const frame=[s.on(0,-146,0),s.on(0,146,0),s.on(0,146,240),s.on(0,-146,240)]
  const risk=stage===1
  for(let i=-2;i<=2;i++){
    const danger=risk&&i===0
    const p=[80,243+i*22],q=[680,188+i*22]
    const path=[p,mix(p,q,danger?.483:1)]
    flow(g,path,t*.31+(i+2)*.13,danger?red:c,3,.81)
    const u=(t*.45+(i+2)*.19)%1
    const pos=along(path,u)
    g.line([[pos[0]-10,pos[1]],[pos[0]+10,pos[1]]],danger?red:'#bbfff2',6)
  }
  for(const dz of [-146,146]){
    const foot=s.on(0,dz,0)
    s.platform([0,dz,0],53,c)
    g.cable([foot,s.on(0,dz,240)],c,2)
  }
  g.line(frame,c,1.4,.94,g.gradient(frame[2],frame[0],['#43ffcb70','#056979b8','#154a865c']))
  for(let i=0;i<=12;i++){
    const u=i/12
    g.line([mix(frame[0],frame[3],u),mix(frame[1],frame[2],u)],c,1,.29)
    g.line([mix(frame[0],frame[1],u),mix(frame[3],frame[2],u)],c,1,.27)
  }
  const scan=.5+.49*cos(t*2.2)
  const a=mix(frame[0],frame[3],scan),b=mix(frame[1],frame[2],scan)
  g.cable([a,b],risk?red:c,2.6);g.glow(mix(a,b,.5),risk?red:c,5)
  const center=mix(frame[0],frame[2],.5)
  g.halo(center,117,risk?red:c,.35)
  if(risk)stop(g,[365,216],red)
  else {
    const [x,y]=center
    g.cable([[x-23,y+3],[x-7,y+21],[x+26,y-26]],'#defff7',4.5)
    g.ring(center,51,c,.9,2,.77,.63)
  }
}
function govchain({g,s,t,stage,c}){
  const positions=[[-228,133,0],[0,0,0],[228,-133,0]]
  const [a,b,d]=positions.map(s.project)
  for(let lane=0;lane<3;lane++){
    const nodes=[a,b,d].map(([x,y])=>[x,y+lane*8])
    const path=arched(nodes[0],nodes[1],lane*32+48)
    flow(g,path,t*.33+lane*.12,c,2,.7)
    if(stage===2)g.line([nodes[1],nodes[2]],red,1,.52)
    else flow(g,arched(nodes[1],nodes[2],lane*30+45),t*.34+.12*lane,stage?mint:c,2,.74)
    if(stage===1)g.pulse(path.slice().reverse(),(t*.45)%1,mint,4)
  }
  positions.forEach(([x,z],i)=>{
    const color=stage===2&&i===2?red:c
    s.platform([x,z,0],132,color)
    for(let j=0;j<4;j++){
      const active=(t*.68+3-i*.24)%1
      const lift=j===3?26*(1-active)**4:0
      const top=s.box([x,z,13+j*18+lift],107,107,12,color,.85)
      if(j===3){
        const p=mix(top[0],top[2],.5)
        for(let k=0;k<3;k++){
          const first=mix(top[0],top[3],.31+.17*k),last=mix(top[1],top[2],.31+.17*k)
          g.line([mix(first,last,.24),mix(first,last,k===2?.53:.76)],'#ffe2a9',2.2)
        }
        g.halo(p,62,color,(1-active)*.58)
      }
    }
  })
  if(stage===2)stop(g,mix(b,d,.48),red)
}
function dataforge({g,s,t,stage,c}){
  const clusters=[]
  for(let j=0;j<5;j++){
    const pts=sample(6,(_,i)=>{
      const k=(j-2)*96
      const spread=(i-3)*(stage?23:38)
      return s.on(k+spread*.48,-k+spread*.48,32+sin(i*.88+j*1.4+t*.55)*9+(3-i)*(stage?15:27))
    })
    clusters.push(pts)
  }
  for(let j=0;j<4;j++)clusters[j].forEach((p,k)=>{
    for(let r=-2;r<=2;r++){
      const q=clusters[j+1][k+r]
      if(!q)continue
      const tint=k<3?ice:c
      const selected=stage?Math.abs(r)<2:r===0
      g.line([p,q],tint,selected?1.45:.92,selected?.68:.23)
      if(selected)g.pulse([p,q],(t*.44+2-j*.2-k*.09)%1*4,tint,3,.22)
    }
  })
  clusters.forEach((ps,j)=>ps.forEach((p,i)=>{
    const t1=(t*.44+2-j*.2-i*.09)%1
    const color=i<3?ice:c
    g.glow(p,color,3.1+3.5*Math.exp(-((t1-.04)**2)*120))
    g.ring(p,10,color,.45)
  }))
}
function pairNotes({g,s,t,stage,c}){
  for(const side of [-1,1]){
    const x=380+side*208,y=212
    const a=[x-89,y-102-side*22],b=[x+89,y-102+side*22],d=[b[0],b[1]+186],e=[a[0],a[1]+186]
    for(let j=3;j>=0;j--){
      const pts=[a,b,d,e].map(([u,v])=>[u+side*j*6,v+j*6])
      g.line(pts,c,1.4,1,g.gradient(a,d,['#143e7a','#061734']))
    }
    for(let i=0;i<7;i++){
      const h=.23+.093*i
      const l=mix(a,e,h),r=mix(b,d,h)
      g.line([mix(l,r,.12),mix(l,r,.53+.31*sin(i*2)**2)],i<2?ice:c,i<2?4:2,.81)
    }
    for(let i=0;i<3;i++)g.dot(mix(mix(a,b,.09+i*.055),mix(e,d,.09+i*.055),.08),2.6,c)
    g.halo([x,y+86],96,blue,.29)
    g.ring([x,y+130],104,c,.35,1,.24)
  }
  const a=[258,180],b=[502,180]
  flow(g,arched(a,b,83),t*.37,c,2)
  const lower=arched([502,222],[258,222],-80)
  if(stage===1){
    g.line(lower,red,1,.5)
    g.pulse(lower,t*.38%1*.48,red,3.5)
    stop(g,along(lower,.5),red)
  }else flow(g,lower,t*.37+.54,mint,2)
  for(let i=0;i<3;i++)s.box([0,0,11+i*18],44,44,11,stage===1?gold:mint,.95)
}
function safewalk({g,s,t,stage,c}){
  const board=[0,0,16]
  s.box([0,0,0],352,310,13,'#177b74',.96)
  for(let i=0;i<11;i++){
    const d=i*14-74
    for(const sign of [-1,1]){
      const pins=[s.on(d,65*sign,15),s.on(d,91*sign,15),s.on(d*1.53,133*sign,15)]
      g.line(pins,c,1.3,.52)
      g.dot(pins[2],2.9,c)
      g.pulse(pins,(t*.68+i*.1)%1,c,1.9)
      s.box([d,68*sign,15],7,23,6,'#8cdbb9')
    }
  }
  s.box(board,157,121,24,c)
  s.box([0,0,40],132,100,4,c)
  for(let j=0;j<3;j++){
    const path=sample(32,k=>s.on((j+1)*17*cos(PI*k-PI*.5),(j+1)*17*sin(PI*k-PI*.5)*.65,46))
    g.cable(path,c,2)
  }
  for(const side of [-131,131]){
    s.box([side,0,14],46,73,10,gold)
    for(let k=-1;k<2;k++)g.line([s.on(side-12,k*16,25),s.on(side+12,k*16,25)],gold,2)
  }
  const color=stage===2?red:stage?gold:c
  const wave=sample(180,k=>{
    const pulse=stage===1?sin(k*80-t*6)*Math.pow(sin(k*PI),12)*66:stage===2?0:12*sin(k*43-t*5)
    return [90+580*k,88+pulse+sin(k*PI*2-t)*3]
  })
  g.cable(wave,color,1.7)
  g.pulse(wave,t*.31%1,color,3.8,.09)
  for(let i=0;i<3;i++){
    const u=(t*.6+i/3)%1
    g.ring([380,196],46+u*230,color,(1-u)*.61,1.5,.42)
  }
}

function experience({g,t,stage,canvas}){
  const r=random(538)
  // An urban network in three planes, with five illuminated relay stations.
  for(let row=0;row<3;row++){
    for(let i=0;i<36;i++){
      const x=6+i*21+r()*5,y=294+row*23+sin(i*.8)*6
      const w=r()*16+11,h=(r()**2*122+28)*(1.12-.23*row)
      const outline=[[x,y],[x,y-h],[x+w*.67,y-h-4],[x+w,y-h],[x+w,y]]
      g.line(outline,'#4777c7',.9,.85,g.gradient([x,y-h],[x,y],['#143565','#040d20']))
      g.line([[x+w*.67,y-h-4],[x+w*.67,y]],'#4565a8',.8,.7)
      for(let dy=8;dy<h;dy+=7)if(r()>.52)
        g.line([[x+2,y-dy],[x+w*.52,y-dy-2]],ice,1,r()*.65)
    }
  }
  const pts=[[82,201],[218,128],[375,174],[504,76],[667,160]]
  for(let i=0;i<5;i++){
    const [x,y]=pts[i],c=i===stage?ice:i<stage?blue:'#7177d7'
    g.line([[x,y],[x-18,317],[x+18,317]],null,0,.62,g.gradient([x,y],[x,317],[c+'b3',c+'00']))
    g.cable([[x,y],[x,300]],c,1,.66)
    g.halo([x,y],64,c,.44)
    if(i<4){
      const edge=arched(pts[i],pts[i+1],i===2?46:53)
      g.cable(edge,c,1.5,.7)
      g.pulse(edge,(t*.37+1-i*.24)%1*4,ice,4)
    }
    g.glow([x,y],c,i===stage?7:4)
    if(i===stage)for(let k=0;k<2;k++){
      const u=(t*.51+k*.5)%1
      g.ring([x,y],10+u*41,ice,1-u,1.7)
    }
    g.label('0'+(i+1),[x,y-25],i===stage?'white':'#9ac3ff',canvas.clientWidth<480?23:16)
  }
}
function about({g,t}){
  const center=[380,210]
  const r=random(341)
  g.halo(center,277,blue,.39)
  for(let i=0;i<4;i++)g.ring(center,128+i*19,ice,.72/(i+1),1.6)
  for(let i=0;i<96;i++){
    const a=i*turn/96,k=i%6===0?201:193
    g.line([[380+188*cos(a),210+188*sin(a)],[380+k*cos(a),210+k*sin(a)]],ice,1,.46)
  }
  const theta=t*.55
  for(let i=0;i<70;i++){
    const a=theta-i/76
    g.line([center,[380+198*cos(a),210+198*sin(a)]],ice,3,.38*(1-i/70)**2)
  }
  for(let i=0;i<14;i++){
    const a=turn*i/14
    const arm=[380+128*cos(a),210+128*sin(a)]
    const b=[380+229*cos(a+.14),210+170*sin(a+.14)]
    const c=[380+(229+130*r())*cos(a),210+(161+23*r())*sin(a)]
    g.line([arm,b,c],blue,1,.55)
    for(let j=0;j<6;j++){
      const p=[c[0]+(r()-.5)*93,c[1]+(r()-.5)*73]
      g.line([b,p],blue,.78,.36)
      g.dot(p,1.8,ice,.8)
    }
    const u=((theta-a)/turn+1)%1
    g.glow(b,ice,2+4*(1-u)**6)
    g.pulse([arm,b,c],u*6,ice,3)
  }
}
function contact({g,s,t,canvas,active}){
  for(let j=0;j<27;j++){
    const curve=sample(82,(k,i)=>{
      const x=k*760
      const y=308+sin(k*6.9+j*.08-t*.85)*32+cos(k*13+j*.06+t)*9+j*3.2
      if((i+j)%4===0)g.dot([x,y],1.2,ice,.29)
      return [x,y]
    })
    g.line(curve,j%2?blue:ice,.7,.22)
  }
  const a=[154,204],b=[606,204]
  const phase=(t*.58)%3
  const paths=[arched(a,b,130),arched(b,a,0),arched(a,b,-91)]
  const labels=canvas.parentElement.querySelectorAll('.sequence span')
  paths.forEach((path,i)=>{
    const color=[ice,'#9985ff',mint][i]
    const elapsed=phase-i,on=elapsed>=0&&elapsed<1
    if(labels[i]?.classList.contains('sent')!==(on||!active))labels[i]?.classList.toggle('sent',on||!active)
    g.cable(path,color,1.7,on?.95:.46)
    g.pulse(path,active?elapsed*1.25:.51,color,5,.18)
    const mid=along(path,.5)
    g.label(['SYN','SYN + ACK','ACK'][i],[mid[0],mid[1]-22],color,canvas.clientWidth<480?21:15)
  })
  for(const [i,p] of [a,b].entries()){
    const color=i?mint:ice
    const k=(t*1.1+i*.5)%1
    g.halo(p,110,color,.43)
    for(let j=0;j<4;j++)g.ring(p,32+j*7,color,.55,1.1,.48,j*PI/4+t*.23)
    g.ring(p,45+k*60,color,(1-k)*.57,1)
    g.glow(p,color,10)
    g.label(i?'SERVER':'CLIENT',[p[0],p[1]+83],'#d2ebff',canvas.clientWidth<480?20:14)
  }
}

const scenes={routeproof,relayflow,verifyflow,govchain,dataforge,'pair-notes':pairNotes,safewalk,experience,about,contact}
export const sceneKeys=Object.keys(scenes)
export function mountScenes(motion){
  const entries=new Map()
  let request=0
  const resize=new ResizeObserver(changes=>{
    for(const {target,contentRect} of changes){
      const item=entries.get(target)
      if(!item||!contentRect.width)continue
      const dpi=Math.min(window.devicePixelRatio||1,2)
      target.width=Math.round(contentRect.width*dpi)
      target.height=Math.round(contentRect.height*dpi)
      item.dirty=true
    }
    wake()
  })
  const observer=new IntersectionObserver(changes=>{
    for(const {target,isIntersecting} of changes){
      const item=entries.get(target)
      if(item){item.visible=isIntersecting;item.dirty=true}
    }
    wake()
  })
  function add(canvas){
    const ctx=canvas.getContext('2d')
    const item={canvas,ctx,g:brush(ctx),t:0,stage:0,key:canvas.dataset.scene,tile:canvas.hasAttribute('data-tile'),dirty:true,visible:false,last:0,dx:0,dy:0,x:0,y:0}
    entries.set(canvas,item)
    resize.observe(canvas);observer.observe(canvas)
    const surface=canvas.closest('.project')||canvas
    surface.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||!motion.active)return
      const r=surface.getBoundingClientRect()
      item.dx=(e.clientX-r.left)/r.width-.5
      item.dy=(e.clientY-r.top)/r.height-.5
    })
    surface.addEventListener('pointerleave',()=>{item.dx=0;item.dy=0})
  }
  function remove(canvas){
    resize.unobserve(canvas)
    observer.unobserve(canvas)
    entries.delete(canvas)
  }
  function paint(item,ms){
    const {canvas,ctx,g,key,tile}=item
    const w=canvas.width,h=canvas.height
    if(!w||!h)return
    const dt=Math.max(0,Math.min(.07,(ms-item.last)/1000))
    if(motion.active)item.t+=dt
    item.x+=(item.dx-item.x)*.14;item.y+=(item.dy-item.y)*.14
    item.last=ms
    ctx.save()
    ctx.clearRect(0,0,w,h)
    ctx.lineCap='round';ctx.lineJoin='round'
    const zoom=Math.min(w/740,h/420)*(tile?1.04:1)
    ctx.translate(w*.5,h*.5);ctx.scale(zoom,zoom);ctx.translate(-380,-210)
    const t=item.t
    const c=tone[key]||ice
    const s=space(g,.785+item.x*.23+sin(t*.43)*.038,.405+item.y*.11,380,key==='verifyflow'?323:key==='relayflow'?264:231)
    g.halo([380,201],296,c,.12)
    if(tone[key]){
      const rand=random(key.charCodeAt(2))
      for(let j=0;j<134;j++)g.dot([rand()*760,rand()*420],rand()*1.3,c,rand()*.41)
      s.grid(c)
    }
    scenes[key]({...item,s,c,active:motion.active})
    ctx.restore()
    item.dirty=false
  }
  function tick(ms){
    request=0
    let playing=false
    for(const item of entries.values()){
      if(!item.canvas.offsetWidth)continue
      if(item.dirty||item.visible&&motion.active&&ms-item.last>=(item.tile?45:22))paint(item,ms)
      if(item.visible&&motion.active)playing=true
    }
    if(playing)wake()
  }
  function wake(){if(!request&&!document.hidden)request=requestAnimationFrame(tick)}
  function refresh(){for(const item of entries.values())item.dirty=true;wake()}
  document.addEventListener('motionchange',refresh)
  document.addEventListener('visibilitychange',refresh)
  document.addEventListener('viewchange',refresh)
  document.fonts.ready.then(refresh)
  document.querySelectorAll('canvas.scene').forEach(add)
  return {add,remove,select(canvas,stage){
    const item=entries.get(canvas)
    item.stage=stage;item.dirty=true
    if(item.key==='experience')item.t=stage*.24/.37
    wake()
  }}
}
