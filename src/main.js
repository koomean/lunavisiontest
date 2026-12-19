import '@fontsource-variable/noto-sans-thai/index.css'
import '@fontsource-variable/manrope/index.css'
import './style.css'
import {setupIntro} from './intro.js'
import { createIcons, BookOpen, CircleHelp, Box, Layers2, Maximize, Minimize, Plus, Minus, RotateCcw,
  Play, Pause, Move3d, MapPin, BookMarked, ShieldCheck, ArrowLeft, ArrowRight, Clock3, LayoutGrid,
  ChevronLeft, ChevronRight, Info, X, Volume2, Square, Sun, Moon, Globe, ChevronDown, ExternalLink } from 'lucide'
import {translations} from './ui.js'

const $=id=>document.getElementById(id)
const icons={BookOpen,CircleHelp,Box,Layers2,Maximize,Minimize,Plus,Minus,RotateCcw,Play,Pause,Move3d,MapPin,
 BookMarked,ShieldCheck,ArrowLeft,ArrowRight,Clock3,LayoutGrid,ChevronLeft,ChevronRight,Info,X,Volume2,Square,Sun,Moon,Globe,ChevronDown,ExternalLink}
const drawIcons=()=>createIcons({icons,attrs:{'aria-hidden':'true'}})
const icon=name=>'<i data-lucide="'+name+'"></i>'
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on))
const root=document.documentElement
const darkMode=matchMedia('(prefers-color-scheme: dark)')
let language, ui, steps, reference, cards
const preview=s=>'./scenes/'+s.id+(s.id==='reading' && language==='en'?'-en':'')+'.webp'
const card=(s,i)=>'<button class="card" data-index="'+i+'"><span class="preview"><img alt="" src="'+preview(s)+'"><b>'+(i+1)+'</b></span><span class="card-name">'+s.short+'</span></button>'
const strip=$('strip'),viewer=$('viewer'),world=$('world'),modal=$('modal'),body=$('body')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let index=0,beat=-1,playing=false,timer,scene,expanded=false,labels=true,reading=false,voice
const step=()=>steps[index]
const hashStep=()=>Math.max(0,steps.findIndex(s=>s.id===location.hash.slice(1)))
const speech=window.speechSynthesis
function voices(){
  const available=speech?.getVoices().filter(v=>v.localService && v.lang.toLowerCase().split(/[_-]/)[0]===language) || []
  voice=available.find(v=>v.lang.toLowerCase()===navigator.language?.toLowerCase()) || available[0]
  $('read').hidden=!voice
}
function speakStop(){
  if(!reading)return
  reading=false
  speech.cancel()
  $('read').innerHTML=icon('volume-2')
  $('read').ariaLabel=ui.read
  $('read').title=ui.readTitle
  drawIcons()
}
function speak(){
  if(reading)return speakStop()
  if(!voice)return
  pause()
  const s=step()
  const sentence=[s.title,s.intro,...s.beats.flatMap(([h,b])=>[h,b]),s.note].join('. ')
  const msg=new SpeechSynthesisUtterance(sentence)
  msg.voice=voice;msg.lang=voice.lang;msg.rate=.93
  reading=true
  $('read').innerHTML=icon('square')
  $('read').ariaLabel=$('read').title=ui.stopRead
  drawIcons()
  msg.onend=msg.onerror=()=>speakStop()
  speech.speak(msg)
}
speech?.addEventListener('voiceschanged',voices)
$('read').onclick=speak
function playState(){
  pressed('play',playing)
  $('play').innerHTML=playing?icon('pause')+ui.pause:icon('play')+(beat<0?ui.play:ui.resume)
  drawIcons()
}
function pause(){
  clearTimeout(timer)
  playing=false
  scene?.pause()
  playState()
}
function highlight(n,jump=false,relabel=false){
  beat=n
  for (const [i,node] of [...$('beats').children].entries()){
    node.setAttribute('aria-pressed',String(i===beat))
    $('markers').children[i].setAttribute('aria-pressed',String(i===beat))
  }
  const caption=$('caption')
  caption.hidden=n<0
  caption.firstElementChild.textContent=n<0?'':(n+1)+'. '+step().beats[n][0]
  caption.lastElementChild.textContent=n<0?'':step().beats[n][1]
  if(!relabel)scene?.show(step(),n,playing,jump)
  playState()
}
function loop(n){
  if(n>=3){
    pause()
    highlight(-1)
    return
  }
  playing=true
  highlight(n)
  timer=setTimeout(()=>loop(n+1),6000)
}
$('play').onclick=()=>{
  speakStop()
  if(playing)pause()
  else loop(Math.max(beat,0))
}
const focusBeat=n=>{
  pause()
  highlight(n===beat?-1:n)
  if(scene&&!expanded && viewer.getBoundingClientRect().top<0) viewer.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
}
function arrows(){
  $('back').disabled=strip.scrollLeft<2
  $('forward').disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2
}
function display(n,jump=false,relabel=false){
  if(!relabel)pause()
  speakStop()
  index=n
  const s=step()
  document.title=s.title+' • '+ui.title
  $('step-label').innerHTML=ui.step+' '+(n+1)+' <span>'+ui.of+' '+steps.length+'</span>'
  $('pages').textContent=s.ref==='survey'?ui.survey:ui.pages+' '+s.pages
  $('progress').innerHTML=steps.map((_,i)=>'<b class="'+(i<=n?'passed':'')+'"></b>').join('')
  $('title').textContent=s.title
  $('intro').textContent=s.intro
  $('beats').innerHTML=s.beats.map(([h,b],i)=>'<button class="beat"><b>'+(i+1)+'</b><span><strong>'+h+'</strong>'+b+'</span></button>').join('')
  $('markers').innerHTML=s.beats.map(([h],i)=>'<button hidden title="'+h+'" aria-label="'+ui.marker+' '+(i+1)+' '+h+'">'+(i+1)+'</button>').join('')
  world.setAttribute('aria-label',viewer.classList.contains('static')?ui.staticView:s.title+' • '+s.intro+' '+ui.keyboard)
  $('hint').lastElementChild.textContent=s.note
  $('prev').disabled=n===0
  $('next').innerHTML=n===steps.length-1?icon('rotate-ccw')+ui.restart:ui.next+icon('arrow-right')
  const selected=strip.children[n]
  for(const item of strip.children){
    if(item===selected)item.setAttribute('aria-current','step')
    else item.removeAttribute('aria-current')
  }
  const x=selected.offsetLeft
  if(x<strip.scrollLeft || x+selected.offsetWidth>strip.scrollLeft+strip.clientWidth){
    strip.scrollTo({left:x-(strip.clientWidth-selected.offsetWidth)/2,behavior:jump||reduced.matches?'instant':'smooth'})
  }
  arrows()
  if(!scene){
    $('still').src=preview(s)
    $('still').alt=ui.still+' '+s.title
    $('still').hidden=false
  }
  highlight(relabel?beat:-1,jump,relabel)
}
function go(n){
  if(modal.open)modal.close()
  if(n<0||n>=steps.length)return
  history.replaceState(null,'','#'+steps[n].id)
  display(n)
  if(!expanded){
    $('title').focus({preventScroll:true})
    if(viewer.getBoundingClientRect().top<0) window.scrollTo({top:0,behavior:'instant'})
  }
}
$('next').onclick=()=>go((index+1)%steps.length)
$('prev').onclick=()=>go(index-1)
window.addEventListener('hashchange',()=>display(hashStep()))
document.querySelector('.brand').onclick=e=>{e.preventDefault();go(0)}
for(const host of [$('beats'),$('markers')]){
  host.onclick=e=>{
    const item=e.target.closest('button')
    if(item)focusBeat([...host.children].indexOf(item))
  }
}
for(const host of [strip,body]){
  host.onclick=e=>{
    const choice=e.target.closest('[data-index]')
    if(choice)go(Number(choice.dataset.index))
  }
}
new ResizeObserver(arrows).observe(strip)
strip.onscroll=arrows
for(const [id,d] of [['back',-1],['forward',1]]){
  $(id).onclick=()=>strip.scrollBy({left:d*strip.clientWidth*.83,behavior:reduced.matches?'instant':'smooth'})
}
const viewMode=above=>{
  pressed('above',above)
  pressed('perspective',!above)
}
for(const id of ['above','perspective','reset']){
  $(id).onclick=()=>{pause();highlight(-1);scene?.reset(id==='above')}
}
$('in').onclick=()=>scene?.zoom(.81)
$('out').onclick=()=>scene?.zoom(1.24)
$('labels').onclick=()=>{
  labels=!labels
  pressed('labels',labels)
  scene?.labels(labels)
}
function fontLabel(){
  const on=root.classList.contains('large')
  const sign=on?'−':'+'
  pressed('font',on)
  $('font').innerHTML=ui.font+'<span>'+sign+'</span>'
  $('font').title=on?ui.smaller:ui.larger
  $('font').ariaLabel=ui.font+sign+' '+$('font').title
}
$('font').onclick=()=>{
  root.classList.toggle('large')
  fontLabel()
}
function expand(){
  expanded=!expanded
  viewer.classList.toggle('expanded',expanded)
  for(const el of document.querySelectorAll('header, #lesson, #story, footer'))el.inert=expanded
  $('expand').innerHTML=icon(expanded?'minimize':'maximize')
  $('expand').ariaLabel=$('expand').title=expanded?ui.collapse:ui.expand
  drawIcons()
  $('expand').focus({preventScroll:true})
}
$('expand').onclick=expand
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!modal.open&&!$('luna-intro').open){
    if(expanded)expand()
    else {pause();highlight(-1);speakStop()}
  }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();speakStop()}})
function openDialog(title,mode){
  pause();speakStop()
  $('modal-title').textContent=title
  modal.className=mode
  $('tabs').replaceChildren()
  body.replaceChildren()
  modal.showModal()
  $('close').focus()
  body.scrollTop=0
}
function guide(topic='ethics'){
  openDialog(ui.guide,'guide')
  const tabs=$('tabs')
  tabs.innerHTML=reference.map(t=>'<button data-topic="'+t.id+'">'+t.title+'</button>').join('')
  function select(id){
    for(const btn of tabs.children){
      const chosen=btn.dataset.topic===id
      btn.setAttribute('aria-pressed',String(chosen))
      if(chosen)tabs.scrollLeft=btn.offsetLeft-(tabs.clientWidth-btn.offsetWidth)/2
    }
    const sections=reference.find(t=>t.id===id).sections
    body.innerHTML=sections.map(s=>'<section><small>'+ui.source+' '+s.pages+'</small><h3>'+s.heading+'</h3>'+
     (s.paragraphs||[]).map(p=>'<p>'+p+'</p>').join('')+
     (s.bullets?'<ul class="'+(/^\d+\./.test(s.bullets[0])?'numbered':'')+'">'+s.bullets.map(item=>'<li>'+item+'</li>').join('')+'</ul>':'')+'</section>').join('')
    body.scrollTop=0
  }
  tabs.onclick=e=>{if(e.target.dataset.topic) select(e.target.dataset.topic)}
  select(topic)
}
$('details').onclick=()=>guide(step().ref)
$('guide').onclick=$('cert').onclick=()=>guide()
$('all').onclick=()=>{
  openDialog(ui.overview,'overview')
  body.innerHTML=cards
  body.children[index].setAttribute('aria-current','step')
}
$('help').onclick=()=>{
  openDialog(ui.helpTitle,'help')
  body.innerHTML=ui.instructions.map(([h,p])=>'<section><h3>'+h+'</h3><p>'+p+'</p></section>').join('')
}
$('close').onclick=()=>modal.close()
modal.addEventListener('click',e=>{
  if(e.target===modal){
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
  }
})
function updateTheme(){
  const choice=$('theme').value
  const dark=choice==='auto'?darkMode.matches:choice==='dark'
  root.dataset.theme=dark?'dark':'light'
  document.querySelector('meta[name="theme-color"]').content=dark?'#0c1322':'#f6f8fc'
  $('theme-icon').innerHTML=icon(dark?'moon':'sun')
  $('theme').title=ui.theme+' · '+(dark?ui.dark:ui.light)
  drawIcons()
}

function updateLanguage(){
  const choice=$('language').value
  const primary=navigator.language || navigator.languages?.[0] || 'en'
  const resolved=choice==='auto'?(/^th([-_]|$)/i.test(primary)?'th':'en'):choice
  if(resolved===language)return
  const initial=!language
  speakStop()
  language=resolved
  root.lang=language
  ui=translations[language]
  steps=ui.steps
  reference=ui.reference
  document.querySelector('meta[name="description"]').content=ui.description
  for(const el of document.querySelectorAll('[data-text]'))el.textContent=ui[el.dataset.text]
  for(const el of document.querySelectorAll('[data-name]')){
    el.setAttribute('aria-label',ui[el.dataset.name])
    if(el.hasAttribute('data-tooltip'))el.title=ui[el.dataset.name]
  }
  $('current-language').textContent=language.toUpperCase()
  $('language').title=ui.language
  $('read').ariaLabel=ui.read
  $('read').title=ui.readTitle
  $('details').title=ui.details
  if(expanded)$('expand').ariaLabel=$('expand').title=ui.collapse
  fontLabel()
  voices()
  cards=steps.map(card).join('')
  strip.innerHTML=cards
  const n=initial?hashStep():index
  scene?.localize(steps[n],language)
  display(n,true,!initial)
  if(modal.open){
    const topic=$('tabs').querySelector('[aria-pressed=true]')?.dataset.topic
    if(topic)guide(topic)
    else if(modal.classList.contains('overview'))$('all').click()
    else $('help').click()
  }
  updateTheme()
}
for(const key of ['language','theme']){
  const select=$(key)
  const saved=root.dataset[key+'Choice']
  select.value=[...select.options].some(option=>option.value===saved)?saved:'auto'
  select.onchange=()=>{
    try {
      const name='lunavisiontest.'+key
      if(select.value==='auto')localStorage.removeItem(name)
      else localStorage.setItem(name,select.value)
    } catch { /* Keep the selected setting for this visit. */ }
    if(key==='language')updateLanguage()
    else updateTheme()
  }
}
darkMode.addEventListener('change',updateTheme)
window.addEventListener('languagechange',updateLanguage)
updateLanguage()
setupIntro(reduced,()=>{pause();speakStop()})
function fallback(){
  scene?.dispose()
  scene=null
  viewer.classList.add('static')
  $('fallback').hidden=false
  world.querySelector('canvas')?.remove()
  $('markers').hidden=true
  world.removeAttribute('tabindex')
  display(index,true)
}
async function start(){
  try{
    const [{mountScene}]=await Promise.all([
      import('./scene.js'),document.fonts.load('800 18px "Noto Sans Thai Variable"','ห้องสมุด'),
      document.fonts.load('800 18px "Manrope Variable"','LunaV')
    ])
    scene=mountScene(world,$('markers'),viewMode)
    scene.localize(step(),language)
    scene.show(step(),beat,playing,true)
    scene.labels(labels)
    world.querySelector('canvas').addEventListener('webglcontextlost',fallback,{once:true})
    requestAnimationFrame(()=>{$('still').hidden=!!scene})
  }catch(error){
    console.warn('แสดงภาพประกอบแทน WebGL',error)
    fallback()
  }
}
start()
