import {mask,rings} from './land.js'
import {createSynapses} from './synapses.js'

const rad=Math.PI/180, turn=Math.PI*2
export const cities = {
  Chennai:[80.27,13.08], Singapore:[103.82,1.35], Tokyo:[139.7,35.7], London:[-.1,51.5],
  Sydney:[151.2,-33.86], CapeTown:[18.4,-33.9], Nairobi:[36.8,-1.29], Dubai:[55.3,25.2],
  Jakarta:[106.8,-6.2], Seoul:[127,37.57], Beijing:[116.4,39.9], Mumbai:[72.88,19.08],
  Frankfurt:[8.68,50.11], Istanbul:[29,41], Paris:[2.35,48.86], Lagos:[3.38,6.52],
  NewYork:[-74,40.7], Toronto:[-79.4,43.7], SaoPaulo:[-46.63,-23.5], SanFrancisco:[-122.4,37.77],
  Honolulu:[-157.86,21.3], Vancouver:[-123,49.28], Lima:[-77,-12], Karachi:[67,24.86],
  Perth:[115.86,-31.9], Almaty:[76.9,43.2], Moscow:[37.62,55.7], HongKong:[114.17,22.3]
}
export const paths=[
  ['London','Chennai',.36],['Chennai','Singapore',.105],['Chennai','Tokyo',.28],
  ['Chennai','Nairobi',.22],['Chennai','Sydney',.4],['Dubai','Chennai',.13],
  ['Nairobi','Dubai',.14],['Dubai','Frankfurt',.25],['CapeTown','Nairobi',.16],
  ['Seoul','Singapore',.2],['Frankfurt','Beijing',.39],['London','Lagos',.21],
  ['Tokyo','Sydney',.23],['Lagos','Nairobi',.18],['Tokyo','SanFrancisco',.48],
  ['Singapore','Perth',.15],['NewYork','Paris',.3],['NewYork','SaoPaulo',.33],
  ['SaoPaulo','Lagos',.32],['Vancouver','Toronto',.22],['Lima','SaoPaulo',.17],
  ['CapeTown','Perth',.114],['SanFrancisco','Honolulu',.2],['London','Toronto',.34],
  ['SanFrancisco','NewYork',.2],['Honolulu','Sydney',.42],['SanFrancisco','Lima',.28],
  ['Istanbul','Almaty',.18],['Moscow','HongKong',.37],['Mumbai','Istanbul',.18],
  ['Sydney','Singapore',.22],['Jakarta','HongKong',.16],['Karachi','Mumbai',.06],
  ['Mumbai','Chennai',.054],['Singapore','Jakarta',.046],['HongKong','Tokyo',.094]
]
const readable=key=>key==='SaoPaulo'?'São Paulo':key.replace(/([a-z])([A-Z])/g,'$1 $2')

// Breadth-first search on the illustrative bidirectional links. All edges cost one hop.
export function routesToChennai(){
  const routes=new Map([['Chennai',{links:[],nodes:['Chennai']}]])
  const queue=['Chennai']
  for(const city of queue){
    const route=routes.get(city)
    paths.forEach(([a,b],i)=>{
      const next=city===a?b:city===b?a:null
      if(!next||routes.has(next))return
      routes.set(next,{links:[i,...route.links],nodes:[next,...route.nodes]})
      queue.push(next)
    })
  }
  for(const city of Object.keys(cities)){
    if(!routes.has(city))throw Error('Missing route for '+city)
  }
  return routes
}
function point(lon,lat) {
  const r=Math.cos(lat*rad)
  return [r*Math.sin(lon*rad),Math.sin(lat*rad),r*Math.cos(lon*rad)]
}
function vectorArc([from,to,elevation]){
  const a=point(...cities[from]), b=point(...cities[to])
  const distance=Math.acos(a.reduce((sum,x,i)=>sum+x*b[i],0))
  return Array.from({length:85},(_,i)=>{
    const t=i/84
    const h=(1.012+elevation*Math.sin(t*Math.PI))/Math.sin(distance)
    return a.map((v,k)=>h*(v*Math.sin((1-t)*distance)+b[k]*Math.sin(t*distance)))
  })
}

function createLand(){
  let bit=0
  const points=[]
  for(let j=0;j<rings;j++) {
    const n=Math.round(2*rings*Math.sin((j+.5)*Math.PI/rings))
    for(let i=0;i<n;i++,bit++){
      if(mask.charCodeAt(bit>>3)&(1<<(bit%8))){
        points.push(...point((i+.5+.25*(j%2))*360/n-180,90-180*(j+.5)/rings))
      }
    }
  }
  return new Float32Array(points)
}

export function mountGlobe(container, motion,signal){
  const canvas=container.querySelector('canvas')
  const ctx=canvas.getContext('2d')
  const synapses=createSynapses(ctx,container,signal)
  const tag=container.querySelector('.place')
  const home=container.querySelector('.globe-home')
  const land=createLand()
  const arcs=paths.map(vectorArc)
  const hubs=Object.entries(cities).map(([name,p])=>[name,point(...p)])
  const routes=routesToChennai()
  const report=container.querySelector('#path-report')
  const hint=container.querySelector('.globe-tools span')
  const initialHint=hint.innerHTML
  const visible=[]
  let selected='Chennai'
  const grid=[]
  for(let i=-80;i<=80;i+=20)grid.push(Array.from({length:121},(_,k)=>point(k*3,i)))
  for(let i=0;i<360;i+=20)grid.push(Array.from({length:61},(_,k)=>point(i,k*3-90)))
  // Orthographic projection. Rotate the geography, packet routes and anchors together.
  let width,height,cx,cy,r,dpi
  let lon=73,lat=21,goalLon=lon,goalLat=lat,roll=-.23
  let speed=0, held=null, t=0, raf, last=0, awake=true, settle=0
  let A,B,C,D,E,F,G,H,I

  function basis(){
    const y=lon*rad,p=lat*rad,u=Math.cos(y),v=Math.sin(y),w=Math.cos(p),s=Math.sin(p)
    const a=Math.cos(roll),b=Math.sin(roll)
    A=u*a-v*s*b; B=w*b; C=-v*a-u*s*b
    D=-u*b-v*s*a; E=w*a; F=v*b-u*s*a
    G=v*w; H=s; I=u*w
  }
  function screen([x,y,z]){
    return [(A*x+B*y+C*z)*r, -(D*x+E*y+F*z)*r, G*x+H*y+I*z]
  }
  function circle(x,y,size,fill,stroke,line=1){
    ctx.beginPath()
    ctx.arc(x,y,size,0,turn)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function wire(points,color,thickness,hideBack=true){
    ctx.beginPath()
    let pen=false
    for(const [x,y,z] of points){
      if(z<0 && (hideBack || x*x+y*y < r*r)){pen=false;continue}
      if(pen)ctx.lineTo(x,y)
      else ctx.moveTo(x,y)
      pen=true
    }
    ctx.lineWidth=thickness
    ctx.strokeStyle=color
    ctx.stroke()
  }
  function orbit(angle,rx,ry,phase,front,solid){
    ctx.save()
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.ellipse(0,0,rx*r,ry*r,0,front?0:Math.PI,front?Math.PI:turn)
    ctx.setLineDash(solid?[]:[3,5])
    ctx.lineWidth=solid?.8:1
    ctx.strokeStyle=solid?'rgba(87,187,255,.42)':'rgba(105,153,255,.49)'
    ctx.stroke()
    const a=(phase+t*.13)%turn
    if((a<Math.PI)===front){
      circle(rx*r*Math.cos(a),ry*r*Math.sin(a),r*.012,'#54bcff','#fff',1)
    }
    ctx.restore()
  }
  // Rasterize dots in a compact texture. Each point covers only a few device pixels.
  const texture=document.createElement('canvas')
  const pixels=texture.getContext('2d')
  const colors=[[80,126,238],[71,151,255],[89,195,255],[108,230,255],[62,175,253],[74,116,242]]
  let image,paintLon,paintLat
  function drawLand(){
    const res=r*dpi
    const size=texture.width
    const data=image.data
    const unit=Math.max(.64,r*.00428)*dpi
    data.fill(0)
    for(let i=0;i<land.length;i+=3){
      const x=land[i],y=land[i+1],z=land[i+2]
      const f=G*x+H*y+I*z
      if(f<.018)continue
      const dx=A*x+B*y+C*z,dy=-(D*x+E*y+F*z)
      const shade=Math.max(0,Math.min(5,Math.floor(2.15+f*1.55+dy*2.4+dx*.92+Math.sin(i*3)*.9)))
      const radius=unit*(.77+.23*f)*(.96+.075*Math.sin(i))
      const rgb=colors[shade],limit=radius+.5
      const u=dx*res+(size-1)/2,v=dy*res+(size-1)/2
      for(let py=Math.ceil(v-limit);py<=v+limit;py++){
        const dv=(py-v)**2
        for(let px=Math.ceil(u-limit);px<=u+limit;px++){
          const d=(px-u)**2+dv
          if(d>=limit*limit)continue
          const k=4*(py*size+px)
          const alpha=255*(limit-Math.sqrt(d))*(.78+.22*Math.sin(i*2.8))
          if(data[k+3]>=alpha)continue
          data[k]=rgb[0];data[k+1]=rgb[1];data[k+2]=rgb[2];data[k+3]=alpha
        }
      }
    }
    pixels.putImageData(image,0,0)
    paintLon=lon;paintLat=lat
  }
  function planet(){
    const halo=ctx.createRadialGradient(0,0,r*.96,0,0,r*1.25)
    halo.addColorStop(0,'#2689ffe3');halo.addColorStop(.24,'#1762ff60');halo.addColorStop(.62,'#0144ac20');halo.addColorStop(1,'#105dfe00')
    circle(0,0,r*1.25,halo)
    const sea=ctx.createRadialGradient(-r*.16,-r*.54,r*.02,-r*.06,-r*.17,r*1.15)
    sea.addColorStop(0,'#124687');sea.addColorStop(.4,'#0d3064')
    sea.addColorStop(.75,'#081e49');sea.addColorStop(.93,'#071837');sea.addColorStop(1,'#082258')
    circle(0,0,r,sea)
    const rim=ctx.createRadialGradient(0,0,.68*r,0,0,r)
    rim.addColorStop(0,'#0760ff00')
    rim.addColorStop(.68,'#1464ff20')
    rim.addColorStop(.90,'#088aff5c')
    rim.addColorStop(.985,'#4fceffae')
    rim.addColorStop(1,'#b9f6ff')
    circle(0,0,r,rim,'#66a8ffa8',1)
    for (const ring of grid) wire(ring.map(screen),'rgba(102,192,255,.19)',.66)
    if(Math.abs(paintLon-lon)+Math.abs(paintLat-lat)>.04)drawLand()
    ctx.save()
    ctx.resetTransform()
    ctx.drawImage(texture,Math.round(cx*dpi-texture.width/2),Math.round(cy*dpi-texture.height/2))
    ctx.restore()
  }
  function draw(){
    if(!width)return
    basis()
    ctx.clearRect(0,0,width,height)
    synapses.behind(t)
    ctx.save()
    ctx.translate(cx,cy)
    orbit(-.42,1.36,.52,2.7,false,true)
    orbit(.45,1.265,.68,5,false,false)
    planet()
    orbit(-.42,1.36,.52,2.7,true,true)
    orbit(.45,1.265,.68,5,true,false)
    const trace=routes.get(selected)
    const anchor=screen(hubs[0][1])
    signal.hops=anchor[2]>.14?trace.links.length:0
    const relayProgress=signal.relay&&motion.active?(performance.now()-signal.time)/signal.relay:Infinity
    visible.length=0
    arcs.forEach((arc,i)=>{
      const pts=arc.map(screen)
      const main=i<6
      const direction=trace.links.indexOf(i)
      const traced=direction!==-1
      const visibility=traced?1:Math.max(0,Math.min(1,(Math.min(pts[0][2],pts[84][2])+.46)*2.7))
      if(!visibility)return
      ctx.globalAlpha=visibility*(traced||!trace.links.length?1:.28)
      if(traced){
        if(paths[i][0]!==trace.nodes[direction])pts.reverse()
        wire(pts,'#00faca47',7,false)
        wire(pts,'#55ffdb',2.7,false)
      }else wire(pts,main?'rgba(156,234,255,.90)':'rgba(118,161,255,.73)',main?1.28:.87,false)
      const loc=(traced?(t*.65)%1:(t*(.105+(i%5)*.019)+i*.327)%1)*(pts.length-1)
      const j=Math.floor(loc), k=loc-j
      const [x,y,z]=pts[j].map((q,m)=>q+(pts[j+1][m]-q)*k)
      if(z<0 && x*x+y*y<r*r)return
      if(main||traced){
        const trail=pts.slice(Math.max(0,j-7),j+1)
        trail.push([x,y,z])
        wire(trail,traced?'#ecfff9':'#7ef6ff',traced?3:1.8,false)
      }
      circle(x,y,traced?4:main?2.4:1.7,traced?'#3dffbd':'#b7f4ff','#effaff',.85)
      if(traced && relayProgress<1){
        const hop=relayProgress*trace.links.length-direction
        if(hop>=0&&hop<1){
          const head=Math.floor(hop*(pts.length-1))
          const [px,py,pz]=pts[head]
          if(pz>0||px*px+py*py>r*r){
            ctx.save()
            ctx.shadowColor='#15ffd9'
            ctx.shadowBlur=18
            wire(pts.slice(Math.max(0,head-15),head+1),'#c5fff4',4.2,false)
            circle(px,py,5,'#ffffff','#7fffee',2)
            ctx.restore()
          }
        }
      }
    })
    ctx.globalAlpha=1
    const visibility=Math.min(1,Math.max(0,anchor[2]*3))
    const core=[cx+anchor[0]*visibility,cy+anchor[1]*visibility]
    ctx.save()
    ctx.translate(-cx,-cy)
    synapses.front(core,t,motion.active)
    ctx.restore()
    for(const [key,p] of hubs){
      const [x,y,z]=screen(p)
      const here=key===selected
      if(here) {
        tag.style.opacity=z>.14?'1':'0'
        tag.style.transform='translate3d('+(cx+x)+'px,'+(cy+y)+'px,0)'
        tag.classList.toggle('flip', cx+x>width-(key==='Chennai'?127:166))
        tag.classList.toggle('up', cy+y>height*.75)
      }
      if(z<=.02)continue
      visible.push({key,x:cx+x,y:cy+y})
      const sz=here?6:trace.nodes.includes(key)?5:Math.max(2.3,r*.012)
      const wave=(t*.48+p[0]+1)%1
      circle(x,y,sz*(1.45+wave*2.3),null,'rgba(130,224,255,'+((1-wave)*.74)+')',1.1)
      circle(x,y,sz*2.25,'rgba(13,141,255,.28)')
      ctx.shadowColor='#17dbff';ctx.shadowBlur=here?18:8
      circle(x,y,sz,here&&key!=='Chennai'?'#29ebba':here?'#37eaff':'#76caff','#fff',here?2.1:1.2)
      ctx.shadowBlur=0
    }
    ctx.restore()
  }
  function tick(ms){
    raf=null
    const dt=Math.min((ms-last)/1000,.06)
    if(dt<1/42){raf=requestAnimationFrame(tick);return}
    last=ms
    if(motion.active&&!held){
      t+=dt
      goalLon+=speed*dt
      speed*=Math.exp(-dt*3.9)
      if(ms>settle&&selected==='Chennai')goalLon+=dt*.66*Math.cos(t*.073)
    }
    const step=motion.active?1-Math.exp(-dt*(held?25:10)):1
    lon+=(goalLon-lon)*step;lat+=(goalLat-lat)*step
    draw()
    if(awake && !document.hidden && motion.active)raf=requestAnimationFrame(tick)
  }
  function wake(){
    if(!raf && awake && !document.hidden)raf=requestAnimationFrame(tick)
  }
  new ResizeObserver(()=>{
    dpi=Math.min(window.devicePixelRatio||1,2)
    width=canvas.clientWidth;height=canvas.clientHeight
    if(!width||!height)return
    canvas.width=Math.round(width*dpi);canvas.height=Math.round(height*dpi)
    ctx.setTransform(dpi,0,0,dpi,0,0)
    cx=width*.5;cy=height*.485;r=Math.min(width*.302,height*.35)
    synapses.resize(width,height,dpi)
    texture.width=texture.height=2*Math.ceil(r*dpi+6)
    image=pixels.createImageData(texture.width,texture.height)
    paintLon=paintLat=Infinity
    if(r>0){draw();wake()}
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{awake=entry.isIntersecting;wake()}).observe(canvas)
  document.addEventListener('visibilitychange',wake)
  document.addEventListener('motionchange',wake)
  function select(key){
    selected=key
    const trace=routes.get(key)
    const label=tag.querySelector('span')
    tag.classList.toggle('selected',key!=='Chennai')
    label.textContent=key==='Chennai'?'Chennai, IN':readable(key)
    const hops=trace.links.length
    const count=hops+' '+(hops===1?'hop':'hops')+' to Chennai'
    if(hops){
      const details=document.createElement('small')
      details.textContent=count
      label.append(details)
    }
    const path=trace.nodes.map(readable).join(' → ')
    report.textContent=hops?'Simulated route, '+count+'. '+path:'Chennai, India'
    hint.classList.toggle('hops',!!hops)
    if(hops)hint.textContent=path
    else hint.innerHTML=initialHint
    speed=0
    settle=performance.now()+7000
    wake()
  }
  function hit(e){
    const box=canvas.getBoundingClientRect()
    let nearest=null, distance=e.pointerType==='touch'?21:13
    for(const {key,x,y} of visible){
      const d=Math.hypot(e.clientX-box.left-x,e.clientY-box.top-y)
      if(d<distance){distance=d;nearest=key}
    }
    return nearest
  }
  function move(dx,dy){
    goalLon-=dx*60/r
    goalLat=Math.min(76,Math.max(-68,goalLat+dy*58/r))
    settle=performance.now()+7000
    wake()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    held={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
    speed=0
  })
  canvas.addEventListener('pointermove',e=>{
    if(!held){canvas.classList.toggle('hot',Boolean(hit(e)));return}
    if(held.id!==e.pointerId)return
    const dx=e.clientX-held.x
    if(!held.moved&&Math.hypot(dx,e.clientY-held.y)<4)return
    if(!held.moved&&selected!=='Chennai')select('Chennai')
    held.moved=true
    canvas.classList.remove('hot')
    move(dx,e.clientY-held.y)
    held.x=e.clientX;held.y=e.clientY
    speed=Math.max(-90,Math.min(90,-dx*5))
  })
  canvas.addEventListener('pointerup',e=>{
    if(!held||held.id!==e.pointerId||held.moved)return
    const key=hit(e)
    select(key&&key!==selected?key:'Chennai')
  })
  canvas.addEventListener('lostpointercapture',()=>{held=null})
  function reset(){select('Chennai');goalLon=73+360*Math.round((lon-73)/360);goalLat=21;t=0;wake()}
  home.addEventListener('click',reset)
  canvas.addEventListener('keydown',e=>{
    const steps={ArrowLeft:[50,0],ArrowRight:[-50,0],ArrowUp:[0,40],ArrowDown:[0,-40]}
    if(e.key==='Home'){e.preventDefault();reset()}
    if(e.key==='Enter'&&visible.length){
      e.preventDefault()
      select(visible[(visible.findIndex(h=>h.key===selected)+1)%visible.length].key)
    }
    if(steps[e.key]){e.preventDefault();if(selected!=='Chennai')select('Chennai');speed=0;move(...steps[e.key])}
  })
  wake()
}
