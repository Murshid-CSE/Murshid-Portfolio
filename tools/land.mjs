// Bake Natural Earth's land polygons into a compact latitude ring mask.
// Runtime needs just the mask, with no geographic library or tile requests.
import {readFileSync, writeFileSync} from 'node:fs'
import {feature} from 'topojson-client'
import {geoEquirectangular, geoStream} from 'd3-geo'
const topo = JSON.parse(readFileSync('node_modules/world-atlas/land-50m.json'))
const earth = feature(topo,topo.objects.land)
const rings=244
const edges=Array.from({length:rings},()=>[])
let first, last
function point(x,y) {
  if (!last) first = [x,y]
  else {
    const [u,v]=last
    for(let idx=Math.max(0,Math.ceil(Math.min(y,v)-0.5));idx<Math.min(rings,Math.max(y,v)-0.5);idx++){
      edges[idx].push(u+(idx+0.5-v)*(x-u)/(y-v))
    }
  }
  last=[x,y]
}
const projection = geoEquirectangular().scale(rings / Math.PI).translate([rings,rings/2])
geoStream(earth,projection.stream({
  point, lineStart(){last=null}, lineEnd(){if(first)point(...first)},
  polygonStart(){}, polygonEnd(){}, sphere(){}
}))
const bits=[]
for (let j=0;j<rings;j++){
  const xs=edges[j].sort((a,b)=>a-b)
  const n=Math.round(2*rings*Math.sin((j+.5)*Math.PI/rings))
  let k=0
  for(let i=0;i<n;i++){
    const x=(i+.5+.25*(j%2))*2*rings/n
    while(k<xs.length && xs[k]<x) k++
    bits.push(k%2)
  }
}
const bytes=Buffer.alloc(Math.ceil(bits.length/8))
bits.forEach((b,i)=>bytes[i>>3]|=b<<(i%8))
writeFileSync('src/land.js','// Generated with npm run map from Natural Earth land polygons.\nexport const rings = '+rings+'\nexport const mask = atob("'+bytes.toString('base64')+'")\n')
console.log(bits.filter(Boolean).length,'land points from',bits.length,'samples')
