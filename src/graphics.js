// All paths and packets are drawn locally, in logical rather than device pixels.
export const turn=2*Math.PI
export const clamp=x=>Math.max(0,Math.min(1,x))
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function random(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
export const sample=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n,i))
export function along(points,t){
  const f=clamp(t)*(points.length-1)
  return mix(points[Math.floor(f)],points[Math.ceil(f)],f%1)
}
export function brush(ctx){
  function line(points,color,width=1,alpha=1,fill=null){
    ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo(x,y)
    ctx.globalAlpha=alpha
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    if(color&&width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
    ctx.globalAlpha=1
  }
  function dot([x,y],size,color,alpha=1){
    ctx.globalAlpha=alpha;ctx.fillStyle=color
    ctx.beginPath();ctx.arc(x,y,size,0,turn);ctx.fill()
    ctx.globalAlpha=1
  }
  function ring([x,y],r,color,alpha=1,width=1,ratio=1,angle=0,from=0,to=turn){
    ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width
    ctx.beginPath();ctx.ellipse(x,y,r,r*ratio,angle,from,to);ctx.stroke()
    ctx.globalAlpha=1
  }
  function halo([x,y],r,c,alpha=1){
    if(r<=0)return
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,c);g.addColorStop(.24,c+'75');g.addColorStop(.64,c+'1e');g.addColorStop(1,c+'00')
    ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
    ctx.globalAlpha=1
  }
  function glow(p,c,size=4,alpha=1){
    halo(p,size*6,c,alpha*.85)
    dot(p,size*1.25,c,alpha)
    dot(p,size*.72,'#efffff',alpha)
  }
  function cable(path,c,w=1,alpha=1){
    line(path,c,w*9,.05*alpha)
    line(path,c,w*4,.14*alpha)
    line(path,c,w,.94*alpha)
  }
  function pulse(path,t,c,size=3,tail=.17,alpha=1){
    if(t<0||t>1+tail)return
    const a=alpha*clamp((1+tail-t)/tail)
    const pos=along(path,t)
    const streak=sample(8,k=>along(path,t-(1-k)*tail))
    line(streak,c,size*3,a*.16)
    line(streak.slice(2),c,size*1.2,a*.86)
    line(streak.slice(5),'#edffff',size*.6,a)
    glow(pos,c,size,a)
  }
  function label(text,[x,y],color='#bfe2ff',size=13,align='center'){
    ctx.fillStyle=color;ctx.font='500 '+size+'px "IBM Plex Mono",monospace'
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y)
  }
  function gradient(a,b,colors){
    const g=ctx.createLinearGradient(...a,...b)
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
    return g
  }
  return {line,dot,ring,halo,glow,cable,pulse,label,gradient}
}

export function space(g,yaw=.76,tilt=.43,cx=380,cy=233){
  const a=Math.cos(yaw),b=Math.sin(yaw),up=Math.sqrt(1-tilt*tilt)
  const project=([x,z,h=0])=>[cx+x*a-z*b,cy+(x*b+z*a)*tilt-h*up]
  const on=(x,z,h)=>project([x,z,h])
  // Parallel projection of solid plates with independently shaded faces.
  function box([x,z,h],w,d,height,c,light=.52){
    const base=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
    const floor=base.map(([i,j])=>on(i,j,h))
    const top=base.map(([i,j])=>on(i,j,h+height))
    for(const k of [1,2]){
      const pts=[top[k],top[k+1],floor[k+1],floor[k]]
      g.line(pts,'#5c80b7',.9,1,g.gradient(top[k],floor[k],[k===1?'#152b51':'#102343','#040c1b']))
      g.line(pts,c,.7,light*.62,c+(k===1?'1c':'0d'))
    }
    g.line(top,'#6896ba',.95,1,g.gradient(top[0],top[2],['#1f4068','#081531']))
    g.line(top,c,1.4,light,c+'50')
    g.line(top.slice(1),c,1.5,light)
    return top
  }
  function platform(p,w,c){
    const [x,z,y]=p,base=on(x,z,y)
    g.halo(base,w*1.1,c,.31)
    for(let j=2;j>=0;j--){
      const s=w*(.5+j*.09)
      const edge=[on(x-s,z-s,y),on(x+s,z-s,y),on(x+s,z+s,y),on(x-s,z+s,y)]
      g.line([...edge,edge[0]],c,1.4,.14+(2-j)*.16)
    }
    box(p,w,w,6,c,.54)
  }
  function server([x,z,h],w,n,c,router=false){
    const dy=w*.22
    platform([x,z,h],w*1.32,c)
    for(let k=0;k<n;k++){
      const y=h+10+dy*k
      const top=box([x,z,y],w,w,dy*.77,c,k===n-1?.95:.47)
      for(let j=0;j<8;j++){
        const lat=x+w*(-.4+j*.072)
        g.line([on(lat,z+w*.5,y+dy*.23),on(lat,z+w*.5,y+dy*.56)],'#010b1a',3)
      }
      for(let j of [.24,.34,.41]){
        const p=on(x+w*j,z+w*.5,y+dy*.36)
        g.dot(p,1.6,j===.24?'#7effc4':c)
      }
      g.line([on(x+w*.5,z-w*.38,y+dy*.39),on(x+w*.5,z+w*.36,y+dy*.39)],c,1.4,.66)
      if(k===n-1){
        const mid=on(x,z,y+dy*.77)
        g.halo(mid,w*.69,c,.32)
        if(router){
          for(const sign of [1,-1]){
            const edge=on(x+sign*w*.29,z-sign*w*.29,y+dy*.77)
            g.line([mid,edge],'#e2fcff',2.2)
            g.line([[edge[0]-sign*7,edge[1]-5],edge,[edge[0]-sign*7,edge[1]+5]],'#e2fcff',2.1)
          }
        }else{
          g.line(top.map(p=>mix(p,mid,.45)),c,1.2,.8,c+'18')
          g.line(top.map(p=>mix(p,mid,.68)),'#cafbff',1.6,1,c+'42')
        }
      }
    }
  }
  function grid(c,n=12,step=39){
    for(let i=-n;i<=n;i++){
      const r=n*step,offset=i*step
      g.line([on(offset,-r,0),on(offset,r,0)],c,.85,.1)
      g.line([on(-r,offset,0),on(r,offset,0)],c,.85,.1)
      for(let j=-7;j<=7;j+=2)g.dot(on(offset,j*step,0),1,c,.25)
    }
  }
  return {project,on,box,platform,server,grid}
}
