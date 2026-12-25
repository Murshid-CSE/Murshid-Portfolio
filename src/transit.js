import {brush,turn,sample,clamp,mix,along} from './graphics.js'
import {portfolio} from './projects.js'

// Each route owns its transmission geometry. Coordinates are relative to the viewport.
const cyan='#62eaff',indigo='#748aff',green='#50ffd1',red='#ff566e'
const arc=(p,q,h)=>sample(60,t=>{
  const [x,y]=mix(p,q,t)
  return [x,y-h*Math.sin(Math.PI*t)]
})
const colors=Object.fromEntries(portfolio.map(p=>[p.slug,p.color]))

export const transmissions={
  home({g,w,h,t,r}){
    const target=w<760?[w*.5,h*.71]:[w*.72,h*.47]
    for(let i=0;i<28;i++){
      const a=turn*i/28
      const source=[target[0]+Math.cos(a)*w,target[1]+Math.sin(a)*h]
      const p=arc(source,target,Math.sin(a*3)*r*.55)
      g.line(p,cyan,1,.2)
      g.pulse(p,t*1.66-(i%4)*.07,cyan,3.6,.21)
    }
    const size=r*(.1+clamp(t*2-.91))
    for(let i=0;i<6;i++)g.ring(target,size,cyan,.48,1.4,.17+i*.16,i*.42+t)
    g.halo(target,size*1.4,cyan,.64)
  },
  work({g,w,h,t,r}){
    // A single stream fans out through switch ports to seven destinations.
    const mid=[w*.36,h*.5]
    for(let j=-3;j<=3;j++){
      const k=j/3,off=k*r*.94
      const path=sample(80,u=>[u*w,h*.5+off*(.08+.92/(1+Math.exp(22*(.54-u))))])
      const color=portfolio[j+3].color
      g.cable(path,color,1.2,.59)
      for(const d of [-1,1]){
        const branch=sample(32,u=>{
          const [x,y]=along(path,.72+u*.28)
          return [x,y+d*.083*r*Math.sin(u*1.54)]
        })
        g.line(branch,color,.8,.54)
        g.pulse(branch,(t-.48)*4.4-Math.abs(k)*.28,color,2.3,.16)
      }
      g.pulse(path,t*1.49-Math.abs(k)*.28,color,5,.24)
      for(const v of [.36,.72,.88]){
        const p=along(path,v)
        g.glow(p,color,3+5*Math.exp(-(((t-v*.75)*17)**2)))
      }
    }
    g.halo(mid,76,cyan,.66)
  },
  experience({g,w,h,t,r}){
    const path=sample(4,(v,i)=>[w*(.1+.8*v),h*.5+(i%2?-.36:.36)*r-i*r*.076])
    g.cable(path,indigo,1.6,.58)
    for(const [i,p] of path.entries()){
      const local=clamp((t-.12-i*.134)*3.9)
      // Smaller access nodes wake up as the trace visits their relay.
      for(let j=-3;j<=3;j++){
        const x=p[0]+j*w*.03
        const y=p[1]+(i%2?-1:1)*r*(.3+Math.cos(j*2)*.12+.16*Math.sin(j*5))
        const span=[p,[p[0]+j*w*.013,(y+p[1])*.5],[x,y]]
        g.line(span,indigo,.9,.1+.38*local)
        g.dot([x,y],2,cyan,.22+.42*local)
        if(local>0&&local<1)g.pulse(span,local,cyan,1.8,.22)
      }
      g.ring(p,8+local*r*.3,cyan,1-local,1.4)
      g.glow(p,cyan,local>0?7:2.8)
      g.label('0'+(i+1),[p[0],p[1]+(i%2?-29:29)],cyan,13)
    }
    g.pulse(path,(t-.11)*1.86,cyan,5,.19)
  },
  about({g,t,r,mid}){
    const angle=turn*(1.6*t-.21)
    for(let i=0;i<6;i++)g.ring(mid,r*(.15+i*.18),cyan,.33)
    for(let k=0;k<55;k++){
      const a=angle-k*.016
      g.line([mid,[mid[0]+Math.cos(a)*r*1.18,mid[1]+Math.sin(a)*r*1.18]],cyan,2.4,(1-k/55)*.48)
    }
    for(let j=1;j<=27;j++){
      const a=j*2.4,d=(.33+(j%6)*.12)*r
      const p=[mid[0]+Math.cos(a)*d,mid[1]+Math.sin(a)*d]
      const v=(turn*20+angle-a)%turn
      g.line([mid,p],indigo,1,.28)
      g.glow(p,cyan,2+5*Math.exp(-v*1.6))
    }
  },
  contact({g,w,h,t,r}){
    const a=[w*.18,h*.5],b=[w*.82,h*.5]
    for(const [j,word] of ['SYN','SYN + ACK','ACK'].entries()){
      const c=[cyan,'#b497ff',green][j]
      const path=arc(j===1?b:a,j===1?a:b,r*.58*(1-j))
      const progress=clamp((t-.07-j*.21)*4.5)
      g.cable(path,c,1.7,.36+progress*.5)
      g.pulse(path,progress,c,5,.28)
      const [x,y]=path[30]
      g.label(word,[x,y-17],c,14)
    }
    for(const [i,p] of [a,b].entries()){
      const c=i?green:cyan
      for(let k=0;k<4;k++){
        g.ring(p,19+k*9,c,.7-k*.13,1.5,.75,t*turn+k)
        const distance=(t*2+k/4)%1
        g.ring(p,24+r*.48*distance,c,(1-distance)*.41)
      }
      g.glow(p,c,8)
    }
  },
  routeproof({g,w,h,t,r,c}){
    const a=[.06*w,h*.5],b=[w*.94,h*.5]
    const net=[a,[w*.38,h*.5-r*.47],[w*.64,h*.5-r*.47],b]
    const alt=[a,[w*.38,h*.5+r*.47],[w*.64,h*.5+r*.47],b]
    const lost=t>.33
    g.cable(net,lost?red:c,2,.63)
    g.cable(alt,lost?green:indigo,2)
    for(let j=1;j<=2;j++){
      for(let i=1;i<=2;i++)g.line([net[j],alt[i]],indigo,.9,.24)
    }
    for(const p of [...net,...alt.slice(1,3)]){
      const color=lost?(p[1]<h*.5?red:green):c
      g.ring(p,14,color,.7)
      g.ring(p,20,color,.32,2,.72,-t*turn)
      g.glow(p,color,6)
    }
    if(lost){
      const [x,y]=along(net,.5)
      const wave=clamp((t-.33)*2.96)
      g.ring([x,y],12+wave*r*.38,red,1-wave,1.4)
      g.dot([x,y],12,red)
      for(const k of [-1,1])g.line([[x-5,y-5*k],[x+5,y+5*k]],'#fff',2)
      g.pulse(alt,(t-.32)*1.95,green,7,.3)
    }else g.pulse(net,t*1.45,c,6,.16)
  },
  relayflow({g,mid,t,r,c}){
    for(let k=0;k<21;k++){
      const u=(t*1.5+k/21)%1
      const radius=r*(.08+u**2*2.5)
      g.ring(mid,radius,k%4?c:cyan,u,.5+u*2,1,0,k*.37,k*.37+5.4)
      const a=k*2.41
      const end=[mid[0]+Math.cos(a)*radius,mid[1]+Math.sin(a)*radius]
      g.pulse([mid,end],1,c,6*u,.34)
    }
  },
  verifyflow({g,w,h,t,c}){
    const x=w*clamp(t*1.55-.28)
    for(let j=-5;j<=5;j++){
      const y=h*(.5+j*.054)
      const risk=j===-2||j===3
      const path=[[0,y],[w,y]]
      g.line(path,c,1,.26)
      const phase=(1.1-t*.82-(j%3)*.06)
      const stop=risk&&phase*w<x
      g.pulse(path.slice().reverse(),stop?1-x/w:1-phase,stop?red:c,5,.18)
      const extent=38+Math.abs(j%4)*15
      for(let n=-2;n<=2;n++)g.line([[x-extent,y+n*4],[x,y+n*4]],stop?red:c,1,.3)
      if(stop){
        g.ring([x,y],11,red,.85,2)
        g.line([[x-5,y-5],[x+5,y+5]],red,2)
      }
    }
    for(let j=0;j<25;j++)g.line([[x-j*3,0],[x-j*3,h]],c,3,(1-j/25)**3*.37)
    g.cable([[x,0],[x,h]],c,3)
  },
  govchain({g,w,h,t,r,c}){
    const center=[w*.51,h*.5],end=[w*.86,h*.5]
    for(let j=0;j<9;j++){
      const y=h*.5+r*(j-4)*.2
      const p=[[w*.07,y],[w*.26,y],center]
      g.line(p,c,1.4,.5)
      g.pulse(p,t*2-j*.032,c,4)
    }
    const edge=[center,end]
    g.cable(edge,c,1.6)
    g.pulse(edge,(t-.45)*2.6,c,7,.32)
    for(let n=0;n<3;n++){
      g.ring(center,15+n*9,c,.85,1,1,t*turn+n,1.55*turn*t+n+1)
      const u=clamp((t-.42-n*.025)*3)
      const y=end[1]+(1-n)*r*.13
      const dx=Math.min(.068*w,63)
      const d=dx*.43
      const layer=[[end[0]-dx,y],[end[0],y-d],[end[0]+dx,y],[end[0],y+d]]
      g.line(layer,c,1.25,.17+.8*u,'#1e1921')
      g.line(layer.map(p=>mix(p,[end[0],y],.72)),c,1,u,'#523624')
    }
    g.glow(end,c,8)
  },
  dataforge({g,w,h,t,c}){
    const layers=[3,6,8,6,3].map((n,j)=>sample(n-1,u=>[w*(.12+.19*j),h*.5+h*(u-.5)*n*.075]))
    for(const [j,group] of layers.entries())for(const [i,p] of group.entries()){
      const phase=(t-.09)*6-j
      for(const q of layers[j+1]||[]){
        g.line([p,q],c,1.1,.25)
        if(phase>0&&phase<1.2)g.pulse([p,q],phase,i%2?c:cyan,2.2,.15)
      }
      g.glow(p,c,phase<0?2.6:5.3)
      if(phase>0&&phase<1.2)g.ring(p,8+phase*19,c,1-phase/1.2,1.3)
    }
  },
  'pair-notes'({g,t,r,mid,c}){
    const [x,y]=mid
    for(let j=0;j<2;j++){
      const d=j?1:-1
      const path=arc([x+d*r*.8,y],[x-d*r*.8,y],d*r*.52)
      const tone=j?green:c
      for(let row=0;row<10;row++){
        const dy=(row-4.5)*r*.077
        const a=[x+d*r*.865,y+dy],b=[x+d*r*1.15,y+dy]
        const done=clamp((t-(j?.21:.41)-row*.021)*8)
        g.cable([a,b],tone,2,.18+done*.66)
        g.dot(a,2.4,tone,.13+done*.8)
        if(done>0&&done<1)g.pulse([a,b],done,tone,2,.44)
      }
      g.cable(path,j?green:c,1.6)
      for(let k=0;k<6;k++)g.pulse(path,t*1.85-.09*k,j?green:c,4,.06)
      g.glow(path[0],c,9)
    }
  },
  safewalk({g,w,h,t,r,c}){
    const p=[.36*w,.55*h]
    for(let j=0;j<9;j++){
      const d=(t*1.3+j/9)%1
      g.ring(p,8+d*r*2.8,c,1-d,2,1,0,-.84,.84)
    }
    const packet=sample(122,(k,j)=>[w*k,p[1]-r*.09*(j%4<2?1:-1)*Math.sin(k*Math.PI)])
    for(let j=0;j<36;j++){
      const x=j*w/35
      const delta=r*(.07+.2*Math.exp(-(((x/w-t*1.24)*9)**2)))
      g.line([[x,p[1]-delta],[x,p[1]+delta]],c,1,.42)
      g.dot([x,p[1]-delta],1.6,c,.61)
    }
    g.line(packet,c,1.5,.7)
    g.pulse(packet,t*1.3,c,5)
    g.glow(p,c,7)
  }
}

// The first pulse expands from the activated control. The last one opens
// the destination along the path taken by the packet, using a soft alpha mask.
function aperture(ctx,key,t,w,h,origin){
  const closing=t<.5
  const progress=clamp(closing?t/.34:(t-.64)/.36)
  if(closing?progress===1:progress===0)return
  const ease=progress*progress*(3-2*progress)
  let mask
  if(!closing&&['work','experience','verifyflow','routeproof','dataforge','govchain'].includes(key)){
    const shear=key==='routeproof'?-.24:key==='work'?.18:0
    const width=.22*w,delta=shear*w
    const x=(w+width+Math.abs(delta))*ease-width-Math.max(0,delta)
    mask=ctx.createLinearGradient(x,0,x+width,delta*width/h)
  }else{
    const [x,y]=closing?origin:({
      home:w<760?[w*.5,h*.71]:[w*.72,h*.47],
      contact:[w*.82,h*.5],safewalk:[w*.36,h*.55]
    }[key]||[w/2,h/2])
    const radius=Math.hypot(Math.max(w-x,x),Math.max(h-y,y))
    const edge=ease*radius*1.37
    mask=ctx.createRadialGradient(x,y,Math.max(0,edge-.37*radius),x,y,Math.max(1,edge))
  }
  mask.addColorStop(0,closing?'#fff':'#fff0')
  mask.addColorStop(1,closing?'#fff0':'#fff')
  ctx.globalCompositeOperation='destination-in'
  ctx.fillStyle=mask
  ctx.fillRect(0,0,w+1,h+1)
  ctx.globalCompositeOperation='source-over'
}
export function transmit(key,point,delay,commit,finish){
  const canvas=document.querySelector('#transit')
  const ctx=canvas.getContext('2d')
  const top=document.querySelector('header').offsetHeight
  const w=innerWidth,h=Math.max(1,innerHeight-top)
  const origin=[point[0],Math.max(0,point[1]-top)]
  const dpr=Math.min(devicePixelRatio,1.5)
  canvas.width=w*dpr;canvas.height=h*dpr
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.lineCap='round';ctx.lineJoin='round'
  const g=brush(ctx),mid=[w*.5,h*.5],c=colors[key]||cyan,r=Math.min(w*.42,h*.34)
  const start=performance.now()+delay
  const duration=key==='contact'?960:840
  let frame,done=false
  function stop(){
    cancelAnimationFrame(frame)
    canvas.hidden=true
  }
  function draw(now){
    const t=clamp((now-start)/duration)
    if(t>0){
      canvas.hidden=false
      canvas.style.opacity=Math.min(clamp(t/.18),clamp((1-t)/.17))
      ctx.fillStyle='#040c1c'
      ctx.fillRect(0,0,w+1,h+1)
      g.halo(mid,r*1.8,c,.137)
      transmissions[key]({g,w,h,t,r,mid,c})
      aperture(ctx,key,t,w,h,origin)
    }
    if(!done&&t>=.5){done=true;commit()}
    if(t<1)frame=requestAnimationFrame(draw)
    else {stop();finish()}
  }
  frame=requestAnimationFrame(draw)
  return stop
}
