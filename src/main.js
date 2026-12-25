import { createElement, ArrowLeft, ArrowRight, ArrowDown, ArrowUp, ArrowUpRight, ArrowDownRight, Menu, X, Mail, Locate, Pause, Play, MoveHorizontal, Plus, Copy, Check, Trophy, Cpu, NotebookTabs, RotateCcw, Cable, GitBranch, ExternalLink } from 'lucide'
import { faLinkedin, faGithub } from '@fortawesome/free-brands-svg-icons'
import { siCplusplus, siPython, siLinux, siCisco, siDocker, siPostgresql, siGit, siFastapi, siLeetcode } from 'simple-icons'
import { mountGlobe } from './globe.js'
import { mountNavigation } from './navigation.js'
import { portfolio, experience } from './projects.js'
import './views.css'
import { mountScenes } from './visuals.js'

const $ = (selector,parent=document)=>parent.querySelector(selector)
const all = (selector,parent=document)=>[...parent.querySelectorAll(selector)]
const icons={arrowLeft:ArrowLeft,arrowRight:ArrowRight,arrowDown:ArrowDown,arrowUp:ArrowUp,arrowUpRight:ArrowUpRight,arrowDownRight:ArrowDownRight,menu:Menu,x:X,mail:Mail,locate:Locate,pause:Pause,play:Play,moveHorizontal:MoveHorizontal,plus:Plus,copy:Copy,check:Check,trophy:Trophy,cpu:Cpu,notebookTabs:NotebookTabs,reset:RotateCcw,cable:Cable,route:GitBranch,external:ExternalLink}
function icon(name){
  const svg=createElement(icons[name])
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('class','icon')
  return svg.outerHTML
}
function brand(mark){
  const [w,h,,,path]=mark.icon||[24,24,null,null,mark.path]
  return `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="currentColor"><path d="${path}"/></svg>`
}
const profiles={github:faGithub,linkedin:faLinkedin,leetcode:siLeetcode}
all('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
all('[data-brand]').forEach(el=>el.innerHTML=brand(profiles[el.dataset.brand]))
$('.tech-row').innerHTML=[siCisco,siPython,siCplusplus,siLinux,siDocker,siPostgresql,siFastapi,siGit].map(mark=>
  `<span title="${mark.title}" class="tech ${mark.slug}">${brand(mark)}<b>${mark.title}</b></span>`).join('')
$('#year').textContent=new Date().getFullYear()


const rm=matchMedia('(prefers-reduced-motion: reduce)')
const motion={active:!rm.matches}
const control='<button class="motion compact" aria-label="Pause motion"></button>'
all('.view-line').forEach(line=>line.insertAdjacentHTML('beforeend',control))
function syncMotion(){
  document.documentElement.classList.toggle('still',!motion.active)
  for(const button of all('.motion')){
    button.innerHTML=icon(motion.active?'pause':'play')
    button.title=motion.active?'Pause motion':'Play motion'
    button.setAttribute('aria-label',button.title)
  }
  document.dispatchEvent(new Event('motionchange'))
}
document.addEventListener('click',e=>{
  if(!e.target.closest('.motion'))return
  motion.active=!motion.active
  syncMotion()
})
rm.addEventListener('change',()=>{motion.active=!rm.matches;syncMotion()})

const github=p=>'https://github.com/Murshid-CSE/'+p.repo
const count=n=>String(n).padStart(2,'0')
function card(p){
  return `<a class="project" href="${p.hash}" style="--tone:${p.color}" aria-label="Open ${p.name} case study">
    <div class="project-art">
      <canvas class="scene" data-scene="${p.slug}" data-tile aria-hidden="true"></canvas>
      <span class="mono ordinal">${count(p.number)}</span>
      <span class="project-arrow">${icon('arrowUpRight')}</span>
    </div>
    <div class="project-copy">
      <div class="mono">${p.label}</div>
      <h2>${p.name}</h2>
      <p>${p.summary}</p>
    </div>
  </a>`
}
$('.projects').innerHTML=portfolio.filter(p=>p.repo).map(card).join('')
$('.lab-list').innerHTML=portfolio.filter(p=>!p.repo).map(card).join('')
const filters=all('.filters button')
const cards=all('.project')
function filter(value){
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===value)))
  let matches=0
  cards.forEach((el,i)=>{
    el.hidden=value!=='all'&&!portfolio[i].categories.includes(value)
    if(!el.hidden)matches++
  })
  for(const group of ['.projects','.prototypes']){
    const shown=all('.project:not([hidden])',$(group))
    $(group).hidden=!shown.length
    $(group).classList.toggle('compact-grid',shown.length<3)
  }
  $('#filter-result').textContent=matches+(matches===1?' project':' projects')
}
filters.forEach(btn=>btn.onclick=()=>filter(btn.dataset.filter))

const scenes=mountScenes(motion)
const study=$('#study .inner')
const studyLink=(item,dir)=>`<a href="${item.hash}" aria-label="${dir==='left'?'Previous':'Next'} project, ${item.name}">${icon(dir==='left'?'arrowLeft':'arrowRight')}</a>`
function showProject(p){
  const n=p.number-1
  const next=portfolio[(n+1)%portfolio.length],prev=portfolio[(n+portfolio.length-1)%portfolio.length]
  const old=$('.scene',study)
  if(old)scenes.remove(old)
  $('#study').style.setProperty('--tone',p.color)
  study.innerHTML=`<div class="view-line">
    <a href="#work" class="text-link to-work">${icon('arrowLeft')} All projects</a>
    <div class="pager"><span class="mono">${count(p.number)} / ${count(portfolio.length)}</span>${studyLink(prev,'left')}${studyLink(next,'right')}${control}</div>
  </div>
  <div class="study-hero">
    <div class="study-lead">
      <div class="eyebrow mono">${p.label}</div>
      <h1>${p.name}<span>.</span></h1>
      <p>${p.intro}</p>
      <div class="tags">${p.stack.map(t=>'<span>'+t+'</span>').join('')}</div>
      ${p.repo?`<div class="actions">
        <a class="button primary" href="${p.demo}">Live demo ${icon('arrowUpRight')}</a>
        <a class="button outline" href="${github(p)}">${brand(faGithub)} GitHub</a>
      </div>`:'<div class="private mono">Private prototype</div>'}
    </div>
    <figure class="lab">
      <canvas class="scene" data-scene="${p.slug}" role="img" aria-label="${p.transition} simulation for ${p.name}"></canvas>
      <figcaption class="simulation">
        <span class="readout" role="status"></span>
        <button type="button" class="lab-button"></button>
      </figcaption>
    </figure>
  </div>
  <div class="research">
    <div><h2>The problem</h2><p>${p.problem}</p></div>
    <div><h2>How it works</h2><p>${p.approach}</p></div>
    <div><h2>What I tested</h2><p>${p.result}</p>
      ${p.repo?`<a class="text-link" href="${github(p)}/blob/main/${p.evidence}">${p.evidenceText} ${icon('arrowUpRight')}</a>`:''}
    </div>
  </div>
  ${p.caption?'<p class="caption">'+p.caption+'</p>':''}
  <a class="next-project" href="${next.hash}" style="--tone:${next.color}"><span class="mono">Next project</span><strong>${next.name}</strong>${icon('arrowRight')}</a>`
  const canvas=$('.scene',study)
  const action=$('.lab-button',study)
  scenes.add(canvas)
  let stage=0
  function update(){
    const [heading,description,label]=p.stages[stage]
    $('.readout',study).innerHTML=`<strong>${heading}</strong>${description}`
    action.innerHTML=label+icon(stage===p.stages.length-1?'reset':'arrowRight')
    scenes.select(canvas,stage)
  }
  action.onclick=()=>{stage=(stage+1)%p.stages.length;update()}
  update()
  syncMotion()
}
$('.view-award').onclick=()=>{
  $('#award').showModal()
  document.documentElement.classList.add('no-scroll')
}
$('#award .close').onclick=()=>$('#award').close()
$('#award').addEventListener('click',e=>{if(e.target.id==='award')e.target.close()})
$('#award').addEventListener('close',()=>document.documentElement.classList.remove('no-scroll'))

$('.jobs').innerHTML=experience.map(([dates,title,org],i)=>
  `<button class="job" aria-pressed="false">
    <span class="hop" aria-hidden="true"></span>
    <span><small class="mono">${dates}</small><strong>${org}</strong><span class="job-title">${title}</span></span>
    ${icon('arrowRight')}
  </button>`).join('')
function selectJob(i){
  all('.job').forEach((el,j)=>{
    el.setAttribute('aria-pressed',String(i===j))
    el.classList.toggle('passed',j<=i)
    const mobile=$('.mobile-job',el)
    if(mobile)mobile.remove()
    if(i===j)el.insertAdjacentHTML('beforeend','<span class="mobile-job">'+experience[i][3]+'</span>')
  })
  const [,title,org,details]=experience[i]
  $('.job-copy').innerHTML=`<div class="mono">Hop ${count(i+1)} / ${org}</div><h2>${title}</h2><p>${details}</p>`
  scenes.select($('.career .scene'),i)
}
all('.job').forEach((el,i)=>el.onclick=()=>selectJob(i))
selectJob(0)
syncMotion()
let feedback
$('.copy').onclick=async()=>{
  clearTimeout(feedback)
  try{
    await navigator.clipboard.writeText($('.contact-email').textContent.trim())
    $('.copy').innerHTML=icon('check')
    $('.copy-msg').textContent='Copied'
  }catch{
    const range=document.createRange()
    range.selectNodeContents($('.contact-email'))
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    $('.copy-msg').textContent='Email selected. Use Copy.'
  }
  feedback=setTimeout(()=>{$('.copy-msg').textContent='';$('.copy').innerHTML=icon('copy')},2600)
}
const signal=mountNavigation(motion,icon,showProject)
mountGlobe($('.globe'),motion,signal)
