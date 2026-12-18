import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {makePerson} from './people.js'

const materials = new Map(), geometries = new Map()
const blue = '#3766ec', ink = '#273656', milk = '#fffefa', oak = '#e6af78'
function material(color) {
  if (color.isMaterial) return color
  if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.74}))
  return materials.get(color)
}
function add(parent, obj, x=0,y=0,z=0) {
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
const group = (parent,...pos) => add(parent,new T.Group(),...pos)
function mesh(parent,geo,col,...pos) {
  const obj=new T.Mesh(geo,material(col))
  obj.castShadow=obj.receiveShadow=true
  return add(parent,obj,...pos)
}
function box(p,c,x,y,z,w,h,d,r=0) {
  const key=[w,h,d,r].join()
  if(!geometries.has(key)) geometries.set(key,r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d))
  return mesh(p,geometries.get(key),c,x,y,z)
}
function cyl(p,c,x,y,z,r,h,base=r) {
  return mesh(p,new T.CylinderGeometry(r,base,h,32),c,x,y,z)
}
function orb(p,c,x,y,z,w,h,d) {
  const m=mesh(p,new T.SphereGeometry(1,18,14),c,x,y,z)
  m.scale.set(w,h,d)
  return m
}
function texture(w,h,draw) {
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  draw(cv.getContext('2d'),w,h)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
const contactMap=texture(128,128,ctx=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'rgba(38,37,68,.9)')
  g.addColorStop(.5,'rgba(38,37,68,.46)')
  g.addColorStop(1,'rgba(38,37,68,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
})
function shadow(p,x,y,z,w,d,opacity=.45) {
  const a=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,opacity}))
  add(p,a,x,y+.006,z).rotation.x=-Math.PI/2
}
function decal(p,x,y,z,w,h,txt,size=90,color=ink,bg='transparent') {
  const map=texture(768,Math.round(768*h/w),(ctx,W,H)=>{
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
    ctx.fillStyle=color
    ctx.font='800 '+size+'px "Manrope Variable", "Noto Sans Thai Variable", sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(txt,W/2,H*.515,W*.95)
  })
  return add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})),x,y,z)
}
function plant(p,x,y,z,s=1) {
  const a=group(p,x,y,z)
  a.scale.setScalar(s)
  shadow(a,0,0,0,1.15,1.15,.48)
  cyl(a,'#ede9dd',0,.27,0,.34,.54,.27)
  cyl(a,milk,0,.52,0,.355,.09)
  cyl(a,'#664635',0,.57,0,.31,.025)
  for(let i=0;i<12;i++) {
    const stem=group(a,0,.55,0);stem.rotation.y=2.4*i
    const b=group(stem)
    b.rotation.z=.17+(i%5)*.23
    const h=.95-(i%5)*.092
    cyl(b,'#469464',0,h*.25,0,.016,h*.5)
    const leaf=orb(b,['#389872','#61ae58','#177c68','#7fc666'][i%4],0,h*.75,0,.145,h*.51,.06)
    leaf.rotation.y=i*.97
  }
}
function book(p,x,y,z,w,d,c=blue,yaw=0) {
  const a=group(p,x,y,z)
  a.rotation.y=yaw
  box(a,c,0,.06,0,w,.12,d,.025)
  box(a,milk,.024,.06,0,w-.04,.075,d+.003,.012)
  box(a,c,0,.117,0,w,.016,d,.008)
  box(a,milk,.04,.128,-.04,w*.54,.005,d*.16)
  shadow(a,0,0,0,w*1.6,d*1.6,.32)
  return a
}
function chair(p,x,z,yaw) {
  const a=group(p,x,0,z);a.rotation.y=yaw
  shadow(a,0,0,0,1.25,1.1,.34)
  for(const dx of [-1,1])for(const dz of [-1,1]){
    const leg=cyl(a,oak,dx*.28,.34,dz*.24,.043,.67,.032)
    leg.rotation.z=dx*.13;leg.rotation.x=-dz*.13
  }
  box(a,'#547fed',0,.665,0,.82,.145,.73,.07)
  const back=box(a,'#547fed',0,1.01,-.33,.82,.7,.13,.065)
  back.rotation.x=-.12
  box(a,'#638ef5',0,.728,.02,.78,.08,.61,.04)
}
function room(p) {
  // Cutaway walls and soft-edged architectural plinth
  shadow(p,.08,-.31,.09,10.6,7.8,.54)
  box(p,'#b0c4e7',0,-.175,0,7.64,.25,5.68,.115)
  box(p,'#fff0db',0,-.073,0,7.6,.14,5.64,.065)
  for (let i=0;i<13;i++){
    const z=-2.561+i*.426
    box(p,['#f7deb9','#f5d8b0','#f9e1c1','#f6dbb8'][i%4],0,-.014,z,7.48,.031,.423,.006)
    for(let j=0;j<2;j++) box(p,'#e6c8a0',-3.38+((i*7)%13)*.19+j*3.5,.002,z,.006,.002,.411)
  }
  box(p,'#ccdcee',-3.68,1.47,0,.21,3,5.63,.05)
  box(p,'#dce8f9',.01,1.47,-2.71,7.54,3,.21,.05)
  box(p,'#f8fafc',-3.55,.09,0,.08,.19,5.58,.02)
  box(p,'#f8fafc',.04,.09,-2.57,7.45,.19,.08,.02)
  box(p,'#f5faff',-3.68,2.97,0,.24,.071,5.64,.035)
  box(p,'#f5faff',0,2.97,-2.71,7.56,.071,.24,.035)
  // Tall, softly lit window facing into the room
  const win=group(p,-3.55,1.79,.15)
  win.rotation.y=Math.PI/2
  box(win,milk,0,0,0,3.27,1.98,.14,.04)
  const sky=texture(640,360,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#83c6ff');g.addColorStop(1,'#f9ffff')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    for (let i=0;i<12;i++){
      ctx.fillStyle=i%2?'#a4d9c8':'#b6e6d9'
      ctx.beginPath();ctx.arc(i*60,375,48+(i%5)*13,0,7);ctx.fill()
    }
    ctx.fillStyle='#ffffffbc'
    for(const [x,y,r] of [[118,120,28],[160,110,42],[200,128,21],[495,158,28],[537,151,42],[580,167,19]]){
      ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
    }
  })
  add(win,new T.Mesh(new T.PlaneGeometry(3.07,1.78),new T.MeshBasicMaterial({map:sky})),0,0,.074)
  for(const dx of [-.52,.52])box(win,milk,dx,0,.09,.063,1.84,.063,.017)
  box(win,milk,0,-.94,.04,3.45,.11,.42,.035)
  for(let j=0;j<4;j++)box(win,'#eef3ff',0,.92-j*.088,.11,3.24,.08,.13,.02)
  plant(p,-2.96,.01,2.03,1.04)
  // Cabinet along the back wall
  const cab=group(p,-2.18,0,-2.08)
  shadow(cab,0,.01,0,3.3,1.44)
  box(cab,'#cea379',0,.12,0,2.25,.2,.63,.034)
  box(cab,'#fdfaf5',0,.56,0,2.47,.89,.81,.056)
  box(cab,oak,0,1.025,0,2.53,.092,.86,.04)
  for(let i=-1;i<=1;i++) {
    box(cab,'#edf4fe',i*.79,.57,.417,.764,.78,.053,.026)
    box(cab,'#a1b0cf',i*.79,.81,.46,.21,.036,.04,.016)
  }
  plant(cab,-.78,1.08,0,.5)
  for(let j=0;j<4;j++){
    const h=.39+((j*5)%4)*.045
    box(cab,[blue,'#fff3cc','#fa8860','#1ea799'][j],-.22+j*.123,1.08+h/2,-.06,.12,h,.39,.018)
    box(cab,milk,-.22+j*.123,1.17,.14,.073,.025,.012)
  }
  book(cab,.72,1.08,0,.6,.38,blue)
  book(cab,.72,1.21,0,.57,.4,'#f4b157',-.12)
  // Wordmark on wall
  decal(p,.16,2.13,-2.586,1.82,.72,'LunaV',244,'#29498c')
  const crescent=texture(192,192,ctx=>{
    ctx.fillStyle=blue
    ctx.beginPath();ctx.arc(95,96,81,0,7);ctx.fill()
    ctx.globalCompositeOperation='destination-out'
    ctx.beginPath();ctx.arc(129,60,70,0,7);ctx.fill()
    ctx.globalCompositeOperation='source-over'
    ctx.beginPath();for(let i=0;i<8;i++){
      const a=i*Math.PI/4,r=i%2?12:34;ctx.lineTo(126+Math.cos(a)*r,58+Math.sin(a)*r)
    }ctx.fill()
  })
  add(p,new T.Mesh(new T.PlaneGeometry(.6,.6),new T.MeshBasicMaterial({map:crescent,transparent:true})), -.99,2.16,-2.585)
  // Framed illustration and a wall clock
  const frame=group(p,2.54,1.84,-2.52)
  box(frame,milk,0,0,0,1.26,1.61,.09,.045)
  box(frame,'#abcffa',0,0,.05,1.08,1.42,.02)
  cyl(frame,'#ffdd7f',.16,.27,.065,.213,.02).rotation.x=Math.PI/2
  for(const [x,y,r,c] of [[-.17,-.29,.36,'#4377e9'],[.19,-.35,.34,'#15a8a2']]) {
    cyl(frame,c,x,y,.08+(x>0?.02:0),r,.025).rotation.x=Math.PI/2
  }
  box(frame,'#126c93',0,-.525,.108,1.08,.37,.028)
  const clock=group(p,-2.36,2.22,-2.51)
  cyl(clock,'#364d7a',0,0,0,.4,.13).rotation.x=Math.PI/2
  cyl(clock,milk,0,0,.075,.348,.035).rotation.x=Math.PI/2
  for (let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(clock,ink,.295*Math.sin(a),.295*Math.cos(a),.1,.017,.045,.012).rotation.z=-a
  }
  box(clock,ink,-.072,.048,.119,.185,.027,.018,.006).rotation.z=-.61
  box(clock,ink,.068,.094,.12,.028,.25,.019,.007).rotation.z=-.62
  cyl(clock,'#f96e55',0,0,.136,.035,.018).rotation.x=Math.PI/2
  plant(p,3.08,.01,-1.95,.9)
  chair(p,2.83,.65,-1.12)
  // Research table and cable-free work surface
  const table=group(p,1.36,0,.18)
  shadow(table,.04,.01,.08,3.35,2.72,.31)
  for(const x of [-.8,.8])for(const z of [-.63,.63]){
    shadow(table,x,0,z,.42,.42,.52)
    cyl(table,'#a46b45',x,.51,z,.08,1,.055)
    cyl(table,'#455570',x,.046,z,.06,.092)
  }
  box(table,'#cf8f58',0,.945,0,1.96,.14,1.52,.05)
  box(table,'#ffca90',0,1.046,0,2.12,.14,1.78,.065)
  return group(table,0,1.118,0)
}

function bottle(p,x,z) {
  const a=group(p,x,0,z)
  shadow(a,0,0,0,.52,.52)
  const plastic='#88d6f9'
  cyl(a,plastic,0,.31,0,.145,.55)
  orb(a,plastic,0,.07,0,.145,.07,.145)
  cyl(a,plastic,0,.612,0,.078,.112,.145)
  cyl(a,'#3764e6',0,.702,0,.084,.102)
  cyl(a,milk,0,.34,0,.15,.245)
  cyl(a,'#3775ed',0,.283,0,.151,.08)
  for(const y of [.143,.185,.495,.54])cyl(a,'#a0e2ff',0,y,0,.15,.021)
}
function carton(p,x,z){
  const a=group(p,x,0,z)
  a.rotation.y=-.14
  shadow(a,0,0,0,1.1,1)
  box(a,'#dd914b',0,.27,0,.68,.54,.61,.02)
  box(a,'#ffe1a7',0,.546,0,.144,.012,.6)
  box(a,'#ffe1a7',0,.47,.308,.144,.15,.006)
  box(a,milk,-.153,.208,.312,.23,.13,.009)
  for(let i=0;i<7;i++)box(a,ink,-.235+.025*i,.2,.319,i%2?.014:.01,.065,.004)
}
function form(p,x,z,yaw,check){
  const a=group(p,x,.015,z);a.rotation.y=yaw
  box(a,blue,0,.015,0,.78,.032,1.075,.014)
  box(a,milk,0,.043,0,.713,.029,.99,.014)
  box(a,'#7a8caa',0,.077,-.45,.31,.04,.09,.014)
  box(a,blue,-.071,.061,-.32,.45,.01,.057)
  for(let i=0;i<6;i++){
    box(a,'#93a5bc',-.08,.062,-.19+.084*i,.41,.011,.022)
    for(let j=0;j<(check?4:1);j++)box(a,'#5381ec',.18+j*.046,.063,-.19+.084*i,.03,.012,.03)
  }
  box(a,'#4483e9',.12,.062,.37,.254,.012,.021)
  const pen=group(a,.355,.109,.126)
  pen.rotation.y=.18;pen.rotation.x=Math.PI/2
  cyl(pen,ink,0,0,0,.024,.58);cyl(pen,'#ddeeff',0,-.327,0,.024,.074,.004)
  return a
}
function arrangements(surface) {
  const kit={}
  for (const name of ['mixed','consent','survey','distance','object','reading','close']) kit[name]=group(surface)
  bottle(kit.mixed,-.53,.16)
  carton(kit.mixed,.33,-.36)
  book(kit.mixed,.36,0,.4,.75,.49,blue,.17)
  book(kit.mixed,.34,0,.41,.75,.49,'#42b7a1',-.14).position.y=.128
  bottle(kit.object,-.27,0)
  carton(kit.distance,-.035,0)
  box(kit.distance,'#ffdf68',-.43,.011,.518,1.21,.021,.14)
  for(let i=0;i<26;i++)box(kit.distance,ink,-1+i*.041,.024,.475,.007,.005,i%5?.03:.08)
  box(kit.distance,'#fbbb24',.18,.12,.52,.32,.236,.225,.066)
  cyl(kit.distance,ink,.18,.12,.63,.084,.03).rotation.x=Math.PI/2
  form(kit.consent,-.35,-.09,-.63,false)
  form(kit.survey,-.28,.024,-.73,true)
  book(kit.survey,.52,0,-.36,.71,.46,'#1cb6a4')
  const camera=group(kit.consent,.61,0,-.29)
  cyl(camera,ink,0,.04,0,.156,.08)
  box(camera,'#343c54',0,.31,0,.17,.56,.14,.048)
  box(camera,'#475678',0,.44,.079,.22,.15,.035,.015)
  box(camera,ink,0,.69,0,.218,.21,.178,.046)
  cyl(camera,'#497297',0,.69,.091,.069,.04).rotation.x=Math.PI/2
  const sign=group(kit.reading,.15,0,.08)
  sign.rotation.y=-1.04
  box(sign,'#909cb3',0,.06,0,.86,.12,.35,.035)
  box(sign,blue,0,.484,0,1.25,.73,.085,.04)
  const signs={
    th:decal(sign,0,.47,.048,1.09,.53,'ห้องสมุด',168,'#ffffff'),
    en:decal(sign,0,.47,.048,1.09,.53,'Library',168,'#ffffff')
  }
  signs.en.visible=false
  const pc=group(kit.close,.23,0,-.2)
  pc.rotation.y=-.43
  box(pc,'#9baecb',0,.032,0,1.11,.062,.73,.026)
  box(pc,ink,0,.067,-.093,.96,.018,.38)
  box(pc,'#d1deeb',0,.067,.208,.32,.018,.17)
  const screen=group(pc,0,.407,-.4)
  screen.rotation.x=-.21
  box(screen,ink,0,0,0,1.105,.726,.05,.03)
  box(screen,'#b0cfff',0,0,.029,1.035,.651,.01)
  for(let i=0;i<3;i++)box(screen,milk,-.038,.161-.14*i,.041,.68-i*.08,.064,.012)
  form(kit.close,-.59,.2,.03,false).scale.setScalar(.74)
  return {kit,signs}
}

export function buildRoom(scene) {
  const surface=room(scene)
  const {kit,signs}=arrangements(surface)
  const participant=makePerson('participant'), researcher=makePerson('researcher')
  add(scene,participant.group,-1.06,0,.99).rotation.y=1.72
  add(scene,researcher.group,-.54,0,-1.05).rotation.y=.13
  shadow(scene,-1.06,.002,.99,1.36,1.02,.59)
  shadow(scene,-.54,.002,-1.05,1.26,1.02,.54)
  const backdrop=group(surface,.7,0,.02)
  box(backdrop,'#4a7896',0,.55,0,.063,1.1,1.41,.025)
  const targets={mixed:[.86,1.48,.34],object:[1.09,1.48,.18],distance:[1.33,1.41,.18],reading:[1.5,1.58,.26]}
  const anchors={
    floor:[-.69,.03,1.99],researcher:[-.54,1.95,-1.05],participant:[-1.06,1.97,.99],phone:[-.49,1.2,.99],
    camera:[1.97,1.83,-.11],paper:[1,1.22,.38],laptop:[1.6,1.57,-.37],target:targets.mixed
  }
  function configure(id,beat){
    let kitName=({alert:'distance',offline:'object'})[id]||id
    if(!Object.hasOwn(kit,kitName))kitName='mixed'
    for(const [name,obj] of Object.entries(kit))obj.visible=name===kitName
    anchors.target=targets[kitName]||targets.mixed
    backdrop.visible=id==='offline' && beat>=0
    backdrop.rotation.y=-.32
    if(participant.phone)participant.phone.visible=!['people','consent','close','survey'].includes(id)
    participant.group.rotation.y=['people','consent','close','survey'].includes(id)?2.36:1.86
    researcher.group.rotation.y=['people','consent','close','survey'].includes(id)?-.17:.19
    participant.group.updateMatrixWorld(true)
    if(participant.phone?.visible) anchors.phone=participant.phone.getWorldPosition(new T.Vector3()).toArray()
    anchors.paper= id==='close'?[.78,1.2,.4]:[1,1.2,.2]
  }
  function setLanguage(language){
    signs.th.visible=language==='th'
    signs.en.visible=language==='en'
  }
  return {anchors,configure,participant,researcher,setLanguage}
}
