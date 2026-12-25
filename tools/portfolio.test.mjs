import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { paths, cities, routesToChennai } from '../src/globe.js'
import { projects, portfolio } from '../src/projects.js'
import {sceneKeys} from '../src/visuals.js'
import {transmissions} from '../src/transit.js'
import {traceRoute,routeFor} from '../src/navigation.js'
import {filament} from '../src/synapses.js'

test('Every navigation pulse visits each intermediate relay in order, in both directions',()=>{
  const html=readFileSync('index.html','utf8')
  const destinations=block=>Array.from(block.matchAll(/href="#([^"]+)"/g),m=>m[1])
  const nav=destinations(html.match(/<nav id="nav-links"[^]*?<\/nav>/)[0])
  const nodes=destinations(html.match(/<div class="terminals"[^]*?<\/div>/)[0])
  assert.deepEqual(nav,['home','work','experience','about','contact'])
  assert.deepEqual(nodes,nav.slice(1))
  for(const [i,id] of nav.entries()){
    assert.ok(html.includes('id="'+id+'"'))
    for(const j of nav.keys()){
      const route=traceRoute(i,j)
      assert.equal(route[0],i)
      assert.equal(route.at(-1),j)
      assert.equal(route.length,Math.abs(j-i)+1)
      assert.deepEqual(route,traceRoute(j,i).reverse())
    }
  }
})

test('Pulses start and finish at their anchors on narrow and wide screens',()=>{
  for(const width of [320,390,768,1440,1920]){
    const start=[width*.5,230],end=[width*.17,110]
    const path=filament(start,end,28,-73)
    assert.deepEqual(path[0],start)
    assert.ok(Math.hypot(path.at(-1)[0]-end[0],path.at(-1)[1]-end[1])<.001)
    assert.ok(path.flat().every(Number.isFinite))
  }
})

test('All nodes have a continuous minimum-hop route to Chennai',()=>{
  const routes=routesToChennai()
  assert.equal(routes.size,Object.keys(cities).length)
  assert.deepEqual(routes.get('Chennai').links,[])
  for(const [source,{nodes,links}] of routes){
    assert.equal(nodes.length,links.length+1)
    assert.equal(nodes[0],source)
    assert.equal(nodes.at(-1),'Chennai')
    for(const [i,link] of links.entries()){
      const pair=paths[link].slice(0,2)
      assert.deepEqual(pair.sort(),nodes.slice(i,i+2).sort())
    }
  }
  // Neighboring distances differ by at most one hop on the undirected graph.
  for(const [a,b] of paths){
    const d=routes.get(a).links.length-routes.get(b).links.length
    assert.ok(Math.abs(d)<=1)
  }
  assert.deepEqual(routes.get('Jakarta').nodes,['Jakarta','Singapore','Chennai'])
})

test('Public projects have unique sources, evidence and HTTPS demos',()=>{
  assert.equal(projects.length,5)
  assert.equal(new Set(projects.map(p=>p.repo)).size,projects.length)
  assert.equal(new Set(projects.map(p=>p.demo)).size,projects.length)
  assert.equal(projects[0].name,'RouteProof')
  projects.forEach(p=>{
    assert.equal(new URL(p.demo).protocol,'https:')
    assert.ok(p.problem && p.approach && p.result && p.evidence && p.evidenceText)
    assert.ok(p.categories.length && p.categories.every(c=>['networks','backend','ai'].includes(c)))
  })
})

test('The page uses the winning certificate and omits phone and resume links',()=>{
  const html=readFileSync('index.html','utf8')
  assert.match(html,/ecoverse-award\.jpg/)
  assert.doesNotMatch(html,/tel:|\.pdf|résumé|resume\.|participation certificate/i)
  for(const file of ['murshid.jpg','ecoverse-award.jpg']){
    const data=readFileSync('static/'+file)
    assert.equal(data.readUInt16BE(0),0xffd8)
    assert.equal(data.includes('Exif\0\0'),false)
  }
})

test('All twelve destinations resolve to dedicated, distinct network sequences',()=>{
  const pages=['home','work','experience','about','contact']
  const keys=pages.concat(portfolio.map(p=>p.slug))
  assert.equal(keys.length,12)
  assert.equal(new Set(keys.map(k=>transmissions[k])).size,12)
  assert.ok(keys.every(k=>typeof transmissions[k]==='function'))
  for(const view of pages)assert.equal(routeFor('#'+view).view,view)
  assert.equal(routeFor('').view,'home')
  assert.equal(routeFor('#unknown').view,'home')
  assert.equal(routeFor('#projects').view,'work')
  assert.equal(new Set(portfolio.map(p=>p.transition)).size,7)
  for(const p of portfolio){
    const route=routeFor(p.hash)
    assert.equal(route.view,'study')
    assert.equal(route.item,p)
    assert.equal(route.index,1)
    assert.equal(routeFor('#projects/'+p.slug).item,p)
    assert.ok(sceneKeys.includes(route.key))
    assert.ok(p.stages.length>=2 && p.stages.every(s=>s.length===3&&s.every(Boolean)))
  }
})

test('Private project views keep their demos and sources off the public site',()=>{
  const prototypes=portfolio.filter(p=>!p.repo)
  assert.deepEqual(prototypes.map(p=>p.slug),['pair-notes','safewalk'])
  assert.ok(prototypes.every(p=>!p.demo&&!p.evidence))
})
