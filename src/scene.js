import * as T from 'three'
import { buildRoom } from './room.js'

const v=(...args)=>new T.Vector3(...args)
const bounded=(val,min,max)=>Math.min(max,Math.max(min,val))
const lerp=T.MathUtils.lerp
const motion=matchMedia('(prefers-reduced-motion: reduce)')
// Target x,y,z, orthographic height, azimuth, elevation. The camera cuts to the item in each activity.
const poses={
  room:[0,1.29,0,8.23,.62,.51], people:[-.82,1.12,.1,3.65,.97,.32],
  consent:[.93,1.33,.16,2.72,.35,.87], phone:[-.85,1.31,.72,2.25,.25,.31],
  voice:[-.75,1.28,.74,2.46,1.13,.23], object:[.38,1.25,.46,3.22,.1,.41],
  distance:[.68,1.18,.36,3.08,-.3,.7], alert:[.13,1.2,.5,3.12,.55,.34],
  reading:[1.14,1.44,.32,2.14,-.77,.23], describe:[.62,1.23,.46,3.28,.34,.55],
  offline:[.39,1.31,.34,3.22,.14,.39], survey:[.95,1.2,.25,2.69,.35,1.03],
  close:[1.23,1.39,.15,2.6,-.06,.58]
}

export function mountScene(host, markers, onView) {
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!context) throw Error('WebGL2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,100)
  const light=new T.DirectionalLight(0xfff4df,2.05)
  light.position.set(-3.1,8,4.3);light.castShadow=true
  light.shadow.mapSize.set(1536,1536)
  Object.assign(light.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.5,far:20})
  light.shadow.normalBias=.014;light.shadow.bias=-.00022;light.shadow.radius=4
  const fill=new T.DirectionalLight(0xe0eeff,1.04)
  fill.position.set(4,4,1)
  scene.add(new T.HemisphereLight(0xfffbff,0xffe6e5,1.76),light,fill)
  const {anchors,configure,participant,researcher,setLanguage}=buildRoom(scene)
  host.prepend(canvas)
  let width=0,height=0,step,current=[...poses.room],desired=[...current],top=false
  let active=-1,playing=false,start=0,frame,last=0,manual=false,noLabels=false
  const tmp=v(),center=v()
  const rings=Array.from({length:3},()=>{
    const ring=new T.Mesh(new T.TorusGeometry(.28,.015,8,48),new T.MeshBasicMaterial({color:'#2b72ff',transparent:true,depthWrite:false}))
    scene.add(ring)
    return ring
  })
  const ray=new T.Mesh(new T.CylinderGeometry(.009,.009,1,10),new T.MeshBasicMaterial({color:'#0858ea'}))
  const tip=new T.Mesh(new T.SphereGeometry(.044),ray.material)
  scene.add(ray,tip)
  const activeEffects=['distance','alert','object','reading','describe','offline']
  function illustrate(t){
    const {id}=step
    const show=activeEffects.includes(id) && (active===1 || active===-1)
    ray.visible=tip.visible=show
    const progress=motion.matches || !playing ? 1 : Math.min(1,t*.82)
    if(show){
      const origin=participant.phone.getWorldPosition(v()).add(v(.04,.106,0))
      const dest=v(...anchors.target)
      // Keep the line of sight clear of the letters on both versions of the sign.
      if(id==='reading')dest.y-=.22
      dest.x-=id==='distance'||id==='alert'?.34:id==='reading'?0:.105
      const delta=dest.clone().sub(origin)
      const end=origin.clone().lerp(dest,progress)
      ray.scale.y=end.distanceTo(origin)
      ray.position.copy(origin).lerp(end,.5)
      ray.quaternion.setFromUnitVectors(v(0,1,0),delta.normalize())
      tip.position.copy(end)
    }
    const focus=step.beats[active]?.[2]
    rings.forEach((ring,i)=>{
      const pulse=(focus==='phone' || (focus==='participant'&&['voice','describe'].includes(id))) && ['voice','alert','phone','offline','describe'].includes(id)
      const scan=focus==='target'||focus==='floor'
      ring.visible=pulse||scan
      if(!ring.visible)return
      const fract=motion.matches||!playing ? .15+i*.22 : (t*.64+i/3)%1
      ring.position.set(...anchors[focus])
      if(scan){
        ring.position.y=focus==='floor'?.045:1.137
        ring.scale.setScalar((.84+fract)*(focus==='floor'?2.05:1))
        ring.rotation.set(Math.PI/2,0,0)
      }else{
        if(focus==='participant')ring.position.add(v(.48,-.47,-.03))
        ring.scale.setScalar(.5+fract*1.2)
        ring.quaternion.copy(camera.quaternion)
      }
      ring.material.opacity=(1-fract)*.9
    })
  }
  function pose(){
    const aspect=width/height, [x,y,z,h,theta,phi]=current
    let size=h*Math.max(1, (step.id==='room' || top ? 1.31 : 1.22)/aspect)
    if(top)size=h*Math.max(1,1.26/aspect)
    camera.top=size/2;camera.bottom=-camera.top
    camera.right=size*aspect/2;camera.left=-camera.right
    center.set(x,y,z)
    camera.position.setFromSphericalCoords(18,Math.PI/2-phi,theta).add(center)
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function project(){
    const placed=[]
    for(const [i,el] of [...markers.children].entries()){
      const k=step.beats[i][2]
      tmp.set(...anchors[k])
      if(step.id==='room' && k==='target')tmp.set(1.76,1.67,-.12)
      if(k==='target' && step.id==='reading')tmp.y+=.19
      tmp.project(camera)
      let x=(tmp.x+1)*width/2
      let y=(1-tmp.y)*height/2
      if(k==='participant'||k==='researcher') y-=height<420?19:28
      if(k==='target')y-=height<420?23:40
      if(['paper','phone','camera'].includes(k))y-=height<420?19:30
      if(k==='phone')x+=width<550?16:27
      const clearance=width<570?37:50
      if (placed.some(([xx,yy])=>Math.hypot(xx-x,yy-y)<clearance)) x+=clearance
      const off=x<18||x>width-18||y<18||y>height-20||
        (x<165&&y<68)||(x>width-71&&y<70)||(x>width-70&&Math.abs(y-height/2)<86)||
        (y>height-70 && (x<158||x>width-65))
      el.hidden=off||noLabels||active!==-1
      el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)'
      if(!off)placed.push([x,y])
    }
  }
  function draw(time=performance.now()){
    frame=0
    if(!width||!height||!step)return
    const dt=bounded((time-last)/1000,.01,.12)
    last=time
    let moving=false
    current=current.map((val,i)=>{
      if(motion.matches||Math.abs(desired[i]-val)<.0009)return desired[i]
      moving=true
      return lerp(val,desired[i],1-Math.exp(-dt*9))
    })
    pose()
    const t=Math.max(0,(time-start)/1000)
    const k=step.beats[active]?.[2]
    const animate=playing&&!motion.matches
    const speed=animate?Math.sin(t*3.1):0
    participant.head.rotation.y=(k==='researcher'?-.22:.03)+speed*.043
    participant.head.rotation.x=(k==='phone'||k==='paper'?.16:-.08)+speed*.038
    participant.arm.rotation.x=(participant.phone.visible?(k==='phone'?-.1:.02):.8)+speed*.046
    researcher.arm.rotation.x=(k==='researcher'?-.69:0)+speed*.12
    researcher.head.rotation.y=(k==='target'?.35:-.12)+speed*.04
    illustrate(t)
    project()
    renderer.render(scene,camera)
    if(animate||moving) request()
  }
  function request(){
    if(!frame)frame=requestAnimationFrame(draw)
  }
  function size(){
    width=host.clientWidth;height=host.clientHeight
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2,1900/Math.max(width,height)))
    renderer.setSize(width,height,false)
    request()
  }
  const observer=new ResizeObserver(size);observer.observe(host);size()
  function setTop(value){
    top=value
    onView(value)
  }
  function reset(above=false,jump=false){
    setTop(above)
    desired=above?[0,.2,0,7.46,0,1.569]:[...poses[step.id]]
    if(jump||motion.matches)current=[...desired]
    manual=false
    request()
  }
  function show(s,beat=-1,run=false,jump=false){
    const changed=step!==s
    step=s;active=beat;playing=run;start=performance.now()
    configure(s.id,beat)
    renderer.shadowMap.needsUpdate=true
    if(changed||beat===-1)reset(false,jump)
    if(beat!==-1){
      const key=step.beats[beat][2]
      setTop(false)
      manual=false
      const [a,b,c]=anchors[key]
      const [distance,angle,tilt]=({
        floor:[5.85,.6,.95],researcher:[2.86,.18,.37],participant:[2.98,1.12,.26],
        target:[2.55,s.id==='reading'?-.84:.06,s.id==='reading'?.25:.56],
        phone:[2.18,s.id==='voice'?.94:.43,.25],paper:[2.18,.22,1.15],
        camera:[2,.16,.45],laptop:[2.31,-.27,.39]
      })[key]
      desired=[key==='floor'?0:a,key==='floor'?.65:key==='researcher'||key==='participant'?1.22:b,key==='floor'?.55:c,distance,angle,tilt]
      if(beat===1 && activeEffects.includes(s.id)) {
        // Keep both the camera and target in view while showing the line of sight.
        desired=s.id==='reading' ? [.47,1.36,.42,3.12,-.59,.26] : [.36,1.26,.4,3.25,.1,.32]
      }
      if(jump||motion.matches)current=[...desired]
    }
    request()
  }
  function zoom(multiplier){
    desired[3]=bounded(desired[3]*multiplier,1.35,11)
    request()
  }
  function rotate(dx,dy){
    if(!manual){desired=[...current];manual=true}
    setTop(false)
    desired[4]=bounded(desired[4]+dx,-1.2,1.43)
    desired[5]=bounded(desired[5]+dy,.125,1.51)
    request()
  }
  const pointers=new Map()
  let span=0
  const spacing=()=>Math.hypot(...['clientX','clientY'].map(k=>[...pointers.values()][0][k]-[...pointers.values()][1][k]))
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
    if(pointers.size===2)span=spacing()
  }
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev)return
    pointers.set(e.pointerId,e)
    if(pointers.size===2){
      const now=spacing()
      if(span&&now)zoom(span/now)
      span=now
    }else rotate((prev.clientX-e.clientX)*.009,(e.clientY-prev.clientY)*.008)
  }
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
  host.onkeydown=e=>{
    if(e.target!==host)return
    const cmd={ArrowLeft:()=>rotate(-.15,0),ArrowRight:()=>rotate(.15,0),ArrowDown:()=>rotate(0,-.12),ArrowUp:()=>rotate(0,.12),'+':()=>zoom(.84),'=':()=>zoom(.84),'-':()=>zoom(1.18),Home:()=>reset()}[e.key]
    if(cmd){e.preventDefault();cmd()}
  }
  function localize(translatedStep,language){
    // The camera and playback stay put when only the displayed language changes.
    if(step)step=translatedStep
    setLanguage(language)
    request()
  }
  return {show,zoom,reset,localize,dispose(){playing=false;observer.disconnect();cancelAnimationFrame(frame);host.onkeydown=null;renderer.dispose()},labels(on){noLabels=!on;request()},pause(){playing=false;request()},
    snapshot(){current=[...desired];cancelAnimationFrame(frame);draw();return canvas.toDataURL('image/webp',.92)}}
}
