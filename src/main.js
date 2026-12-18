import '@fontsource-variable/noto-sans-thai/index.css'
import '@fontsource-variable/manrope/index.css'
import './style.css'
import { createIcons, BookOpen, CircleHelp, Box, Layers2, Maximize, Minimize, Plus, Minus, RotateCcw,
  Play, Pause, Move3d, MapPin, BookMarked, ShieldCheck, ArrowLeft, ArrowRight, Clock3, LayoutGrid,
  ChevronLeft, ChevronRight, Info, X, Volume2, Square } from 'lucide'
import {steps} from './steps.js'
import {reference} from './reference.js'

const $=id=>document.getElementById(id)
const icons={BookOpen,CircleHelp,Box,Layers2,Maximize,Minimize,Plus,Minus,RotateCcw,Play,Pause,Move3d,MapPin,
 BookMarked,ShieldCheck,ArrowLeft,ArrowRight,Clock3,LayoutGrid,ChevronLeft,ChevronRight,Info,X,Volume2,Square}
const drawIcons=()=>createIcons({icons,attrs:{'aria-hidden':'true'}})
const icon=name=>'<i data-lucide="'+name+'"></i>'
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on))
const card=(s,i)=>'<button class="card" data-index="'+i+'"><span class="preview"><img alt="" src="./scenes/'+s.id+'.webp"><b>'+(i+1)+'</b></span><span class="card-name">'+s.short+'</span></button>'
const cards=steps.map(card).join('')
const strip=$('strip'),viewer=$('viewer'),world=$('world'),modal=$('modal'),body=$('body')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let index=0,beat=-1,playing=false,timer,scene,expanded=false,labels=true,reading=false,voice
const step=()=>steps[index]
const hashStep=()=>Math.max(0,steps.findIndex(s=>s.id===location.hash.slice(1)))
const speech=window.speechSynthesis
function voices(){
  voice=speech?.getVoices().find(v=>v.localService && /^th\b/i.test(v.lang))
  $('read').hidden=!voice
}
function speakStop(){
  if(!reading)return
  reading=false
  speech.cancel()
  $('read').innerHTML=icon('volume-2')
  $('read').ariaLabel='อ่านขั้นตอนนี้'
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
  $('read').ariaLabel='หยุดอ่าน'
  drawIcons()
  msg.onend=msg.onerror=()=>speakStop()
  speech.speak(msg)
}
$('step-label').insertAdjacentHTML('afterend','<button hidden id="read" aria-label="อ่านขั้นตอนนี้" title="อ่านออกเสียงด้วยเสียงภาษาไทยในอุปกรณ์">'+icon('volume-2')+'</button>')
voices()
speech?.addEventListener('voiceschanged',voices)
$('read').onclick=speak
function playState(){
  pressed('play',playing)
  $('play').innerHTML=playing?icon('pause')+'หยุดชั่วคราว':icon('play')+(beat<0?'เล่นตัวอย่าง':'เล่นต่อ')
  drawIcons()
}
function pause(){
  clearTimeout(timer)
  playing=false
  scene?.pause()
  playState()
}
function highlight(n,jump=false){
  beat=n
  for (const [i,node] of [...$('beats').children].entries()){
    node.setAttribute('aria-pressed',String(i===beat))
    $('markers').children[i].setAttribute('aria-pressed',String(i===beat))
  }
  const caption=$('caption')
  caption.hidden=n<0
  caption.firstElementChild.textContent=n<0?'':(n+1)+'. '+step().beats[n][0]
  caption.lastElementChild.textContent=n<0?'':step().beats[n][1]
  scene?.show(step(),n,playing,jump)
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
function display(n,jump=false){
  pause();speakStop()
  index=n
  const s=step()
  document.title=s.title+' • ห้องจำลองการทดสอบ LunaV'
  $('step-label').innerHTML='ขั้นตอนที่ '+(n+1)+' <span>จาก '+steps.length+'</span>'
  $('pages').textContent=s.ref==='survey'?'ดู 31 คำถาม':'หน้า '+s.pages
  $('progress').innerHTML=steps.map((_,i)=>'<b class="'+(i<=n?'passed':'')+'"></b>').join('')
  $('title').textContent=s.title
  $('intro').textContent=s.intro
  $('beats').innerHTML=s.beats.map(([h,b],i)=>'<button class="beat"><b>'+(i+1)+'</b><span><strong>'+h+'</strong>'+b+'</span></button>').join('')
  $('markers').innerHTML=s.beats.map(([h],i)=>'<button hidden title="'+h+'" aria-label="จุดที่ '+(i+1)+' '+h+'">'+(i+1)+'</button>').join('')
  if(!viewer.classList.contains('static'))world.setAttribute('aria-label',s.title+' • '+s.intro+' ใช้ปุ่มลูกศรหมุนภาพ บวกลบซูม และ Home คืนมุมมอง')
  $('hint').lastElementChild.textContent=s.note
  $('prev').disabled=n===0
  $('next').innerHTML=n===steps.length-1?icon('rotate-ccw')+'เริ่มดูอีกครั้ง':'ขั้นตอนถัดไป'+icon('arrow-right')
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
    $('still').src='./scenes/'+s.id+'.webp'
    $('still').alt='ภาพจำลอง '+s.title
    $('still').hidden=false
  }
  highlight(-1,jump)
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
strip.innerHTML=cards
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
$('font').onclick=()=>{
  const on=document.documentElement.classList.toggle('large')
  pressed('font',on)
  $('font').ariaLabel=on?'ก− คืนขนาดตัวอักษร':'ก+ เพิ่มขนาดตัวอักษร'
  $('font').lastElementChild.textContent=on?'−':'+'
}
function expand(){
  expanded=!expanded
  viewer.classList.toggle('expanded',expanded)
  for(const el of document.querySelectorAll('header, #lesson, #story, footer'))el.inert=expanded
  $('expand').innerHTML=icon(expanded?'minimize':'maximize')
  $('expand').ariaLabel=$('expand').title=expanded?'ย่อมุมมอง':'ขยายมุมมอง'
  drawIcons()
  $('expand').focus({preventScroll:true})
}
$('expand').onclick=expand
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!modal.open){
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
  openDialog('คู่มือจริยธรรม','guide')
  const tabs=$('tabs')
  tabs.innerHTML=reference.map(t=>'<button data-topic="'+t.id+'">'+t.title+'</button>').join('')
  function select(id){
    for(const btn of tabs.children){
      const chosen=btn.dataset.topic===id
      btn.setAttribute('aria-pressed',String(chosen))
      if(chosen)tabs.scrollLeft=btn.offsetLeft-(tabs.clientWidth-btn.offsetWidth)/2
    }
    const sections=reference.find(t=>t.id===id).sections
    body.innerHTML=sections.map(s=>'<section><small>เอกสารหน้า '+s.pages+'</small><h3>'+s.heading+'</h3>'+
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
  openDialog('ลำดับการทดสอบทั้ง 13 ขั้น','overview')
  body.innerHTML=cards
  body.children[index].setAttribute('aria-current','step')
}
$('help').onclick=()=>{
  openDialog('วิธีใช้ห้องจำลอง','help')
  body.innerHTML=[
    ['เริ่มดูทีละขั้น','เลือก “เล่นตัวอย่าง” เพื่อชม 3 จุดในฉากปัจจุบัน หรือกดหมายเลขในฉากและคำอธิบายที่ตรงกันเพื่อดูใกล้ ๆ กดจุดเดิมซ้ำเพื่อกลับ'],
    ['สำรวจห้อง','ลากภาพเพื่อเปลี่ยนมุม ใช้สองนิ้วหรือปุ่มบวกและลบเพื่อซูม กดมุมบนเพื่อดูผังห้อง กดลูกศรวงกลมเพื่อคืนมุมมอง และกดหมุดเพื่อซ่อนหรือแสดงจุดอธิบาย'],
    ['เลือกกิจกรรม','กดขั้นตอนถัดไปหรือย้อนกลับ เลื่อนแถบภาพเพื่อข้ามขั้น หรือกดดูทั้งหมด เลือกเลขหน้าเพื่อเปิดหมวดที่เกี่ยวข้องในคู่มือ'],
    ['ปรับการอ่านและใช้แป้นพิมพ์','กด ก+ เพื่อขยายตัวอักษร ปุ่มลำโพงจะแสดงเมื่ออุปกรณ์มีเสียงภาษาไทยในเครื่อง ใช้ Tab เลือกภาพ ลูกศรหมุนภาพ + และ − ซูม Home คืนมุมมอง และ Esc ย่อภาพหรือปิดหน้าต่าง'],
    ['ขอบเขตของเว็บ','ฉาก ลำดับ และอุปกรณ์ที่วาดเป็นตัวอย่างประกอบ PDF 19 หน้าเท่านั้น เวลาเล่นไม่ใช่เวลาทดสอบจริง เว็บไม่ขอใช้กล้องหรือไมโครโฟน ไม่รับความยินยอมหรือคำตอบ หากเครื่องไม่รองรับ WebGL จะแสดงภาพนิ่งพร้อมคำอธิบายแทน']
  ].map(([h,p])=>'<section><h3>'+h+'</h3><p>'+p+'</p></section>').join('')
}
$('close').onclick=()=>modal.close()
modal.addEventListener('click',e=>{
  if(e.target===modal){
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
  }
})
display(hashStep(),true)
function fallback(){
  scene?.dispose()
  scene=null
  viewer.classList.add('static')
  $('fallback').hidden=false
  world.querySelector('canvas')?.remove()
  $('markers').hidden=true
  world.removeAttribute('tabindex')
  display(index,true)
  world.setAttribute('aria-label','ภาพนิ่งประกอบขั้นตอน')
}
async function start(){
  try{
    const [{mountScene}]=await Promise.all([
      import('./scene.js'),document.fonts.load('800 18px "Noto Sans Thai Variable"','ห้องสมุด'),
      document.fonts.load('800 18px "Manrope Variable"','LunaV')
    ])
    scene=mountScene(world,$('markers'),viewMode)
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
