// A seeded dendrite field keeps the fibres in place between resizes.
// The background is baked once per layout, only light travels every frame.
const TAU=2*Math.PI
const tones=['#57c9ff','#809bff','#5b9aff','#61e9ff']
function seeded(seed){
  return ()=>{ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
}
export function filament(a,b,bow,twist,steps=42) {
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const len=Math.max(.001,Math.hypot(dx,dy))
  const nx=-dy/len,ny=dx/len
  const pts=[]
  for(let k=0;k<=steps;k++){
    const t=k/steps
    const offset=4*t*(1-t)*(bow+twist*(1-2*t))
    pts.push([a[0]+t*dx+nx*offset,a[1]+t*dy+ny*offset])
  }
  return pts
}
function bead(ctx,[x,y],size,color,alpha=1){
  ctx.globalAlpha=alpha
  ctx.beginPath()
  ctx.arc(x,y,size,0,TAU)
  ctx.fillStyle=color
  ctx.fill()
  ctx.globalAlpha=1
}
function haze(ctx,[x,y],r,color,alpha=1){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(.19,color+'86')
  g.addColorStop(.53,color+'26')
  g.addColorStop(1,color+'00')
  ctx.globalAlpha=alpha
  ctx.fillStyle=g
  ctx.fillRect(x-r,y-r,2*r,2*r)
  ctx.globalAlpha=1
}
function stroke(ctx,pts,color,w,alpha=1){
  ctx.globalAlpha=alpha
  ctx.strokeStyle=color
  ctx.lineWidth=w
  ctx.beginPath()
  ctx.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i])
  ctx.stroke()
  ctx.globalAlpha=1
}
function at(points,fraction){
  const p=Math.max(0,Math.min(.999999,fraction))*(points.length-1)
  const a=points[Math.floor(p)],b=points[Math.ceil(p)]
  const k=p%1
  return [a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]
}
// White-hot front and a tapered, blue-shifted trail, both following the curve.
function packet(ctx,pts,t,strength,scale,color){
  if(t<0||t>1.3)return
  const head=at(pts,t)
  const alpha=strength*Math.min(1,t*12,(1.3-t)/.3)
  if(alpha<.01)return
  const tail=[at(pts,t-.28),at(pts,t-.19),at(pts,t-.11),at(pts,t-.045),head]
  for(let k=0;k<4;k++){
    const line=tail.slice(k,k+2)
    stroke(ctx,line,color,scale*(2+k*1.65),alpha*(k+1)*.044)
    stroke(ctx,line,k===3?'#efffff':color,scale*(.6+k*.55),alpha*(k+1)*.25)
  }
  haze(ctx,head,scale*18,color,alpha*.84)
  bead(ctx,head,scale*2.35,'#fff',alpha)
}

export function createSynapses(ctx,container,signal){
  const world=container.querySelector('.world')
  const buttons=[...container.querySelectorAll('.terminals b')]
  const background=document.createElement('canvas')
  const bg=background.getContext('2d')
  let roots=[],twigs=[],flares=[],width,height,scale
  const charge=[0,0,0,0]
  function resize(w,h,dpi){
    width=w;height=h;scale=Math.max(.64,Math.min(1.1,width/740))
    const box=world.getBoundingClientRect()
    roots=buttons.map(el=>{
      const rect=el.getBoundingClientRect()
      return [rect.left-box.left+rect.width/2,rect.top-box.top+rect.height/2]
    })
    background.width=Math.round(w*dpi)
    background.height=Math.round(h*dpi)
    bg.setTransform(dpi,0,0,dpi,0,0)
    bg.lineCap='round'
    bg.globalCompositeOperation='lighter'
    twigs=[];flares=[]
    const random=seeded(18124)
    for(let j=0;j<Math.round(w*.71);j++){
      const p=[random()*w,random()*h]
      const size=(.33+random()**4*1.4)*scale
      bead(bg,p,size,'#80baff',.14+random()*.6)
      if(size>scale*1.3)haze(bg,p,8*scale,'#347eff',.47)
    }
    // Bundled axons across the far side of the sphere.
    for(const [a,b,bend] of [[0,1,-.105*h],[2,3,.124*h],[0,2,.075*w],[1,3,-.08*w]]){
      for(let i=0;i<6;i++){
        const pts=filament(roots[a],roots[b],bend*(.65+random()*.75),(random()-.5)*w*.24,72)
        stroke(bg,pts,tones[a],(.5+random()*.6)*scale,.1+random()*.17)
        if(i===0)twigs.push({pts,owner:a,phase:random(),depth:0})
      }
    }
    function sprout(p,theta,len,depth,owner){
      const dir=theta+(random()-.5)*.42
      const end=[p[0]+Math.cos(dir)*len,p[1]+Math.sin(dir)*len]
      const pts=filament(p,end,(random()-.5)*len*.38,(random()-.5)*len*.61,26)
      const color=tones[owner]
      const strength=(.16+random()*.26)*(1-depth*.21)
      stroke(bg,pts,color,scale*(depth===0?1.18:.83),strength)
      if(!depth){
        stroke(bg,pts,'#216aff',scale*4.5,.07)
        stroke(bg,filament(p,end,len*.12,-len*.2),color,.65*scale,.14)
        twigs.push({pts,owner,phase:random(),depth})
      }
      for(let i=0;i<10;i++){
        const [x,y]=at(pts,random())
        const spread=(i%3===0?18:6)*scale
        bead(bg,[x+spread*(random()-.5),y+spread*(random()-.5)],(.36+random()*.93)*scale,color,.35+random()*.4)
      }
      const pin=(.8+random()*1.65)*scale
      haze(bg,end,pin*5,'#337fff',strength+.14)
      bead(bg,end,pin,'#90d9ff',strength+.25)
      if(!depth)flares.push({p:end,phase:random()})
      if(depth>=2)return
      const split=at(pts,.35+random()*.45)
      sprout(split,dir+(random()>.5?1:-1)*(.35+random()*.89),len*.52,depth+1,owner)
      sprout(end,dir+(random()-.5)*1.42,len*(.43+random()*.33),depth+1,owner)
    }
    roots.forEach((p,i)=>{
      haze(bg,p,130*scale,'#115dff',.39)
      for(let j=0;j<11;j++)sprout(p,j*TAU/11,scale*(52+94*random()),0,i)
    })
    // Feather the artwork at the canvas edges, independent of the page background.
    bg.globalCompositeOperation='destination-in'
    for(const [x,y] of [[w,0],[0,h]]){
      const fade=bg.createLinearGradient(0,0,x,y)
      fade.addColorStop(0,'transparent');fade.addColorStop(.085,'white')
      fade.addColorStop(.92,'white');fade.addColorStop(1,'transparent')
      bg.fillStyle=fade;bg.fillRect(0,0,w,h)
    }
  }
  function behind(t){
    ctx.save()
    ctx.drawImage(background,0,0,width,height)
    ctx.globalCompositeOperation='lighter'
    for(const {p,phase} of flares)bead(ctx,p,1.1*scale,'#adfaff',.35+.34*Math.sin(t*1.8+phase*TAU))
    ctx.restore()
  }
  function front(hub,t,active){
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    ctx.lineCap='round'
    const now=performance.now()
    const progress=active?(now-signal.time-signal.relay)/signal.duration:Infinity
    for(let i=0;i<roots.length;i++){
      const p=roots[i],color=tones[i]
      const chosen=signal.target===i+1&&progress>=0&&progress<1.38
      const emphasis=signal.hover===i+1||chosen
      charge[i]=active ? charge[i]+((emphasis?1:0)-charge[i])*.3 : Number(emphasis)
      const c=charge[i]
      const flash=chosen?Math.exp(-(((progress-.66)*7)**2)):0
      const breath=.5+.5*Math.sin(t*1.86-i*1.3)
      const curve=(i%2?-1:1)*(i>1?-1:1)
      const arc=filament(hub,p,curve*height*.047,width*.077*curve)
      stroke(ctx,arc,color,scale*(1.15+c),.38+c*.44)
      for(let j=-1;j<=1;j+=2){
        const parallel=filament(hub,p,curve*height*(.047+j*.015),width*curve*(.077+j*.069))
        stroke(ctx,parallel,color,.84*scale,.18+c*.21)
        if(chosen)packet(ctx,parallel,progress*1.6-.16,1,scale*.72,color)
      }
      packet(ctx,arc,(t*.19+i*.41)%1.7,.68+c*.25,scale*.78,color)
      if(active&&signal.hover===i+1&&!chosen&&progress>1.38){
        packet(ctx,arc.slice().reverse(),(now-signal.hoverTime)/520,.95,scale*1.38,color)
      }
      if(chosen){
        packet(ctx,arc,progress*1.52,1,scale*2.12,'#3adcff')
        packet(ctx,arc.slice().reverse(),(progress-.65)*2.55,.92,scale*1.3,'#9c83ff')
        haze(ctx,hub,scale*60,'#62eaff',Math.max(0,1-progress*2))
      }
      haze(ctx,p,(63+23*c+23*flash)*scale,'#127aff',.57+breath*.23)
      haze(ctx,p,(20+breath*7+c*13)*scale,color,.95)
      const flare=(13+breath*8+flash*32)*scale
      stroke(ctx,[[p[0]-flare,p[1]],[p[0]+flare,p[1]]],color,scale,.48)
      stroke(ctx,[[p[0],p[1]-flare*.6],[p[0],p[1]+flare*.6]],color,scale*.9,.55)
      bead(ctx,p,(4.5+breath*.7+c*1.2)*scale,'#ecffff')
    }
    twigs.forEach(({pts,phase,owner},k)=>{
      if(k%3===0)packet(ctx,pts,(t*.32+phase*2.6)%3.6,.57,.64*scale,tones[owner])
      if(signal.target===owner+1&&progress<1.3)packet(ctx,pts,(progress-.58-phase*.15)*2.7,.92,scale*1.15,tones[owner])
    })
    ctx.restore()
  }
  return {resize,behind,front}
}
