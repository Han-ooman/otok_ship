const T=THREE, scene=new T.Scene(), boat=new T.Group()
const renderer=new T.WebGLRenderer({antialias:true}), camera=new T.OrthographicCamera(-5,5,5,-5,.1,100)
document.body.append(renderer.domElement)
scene.background=new T.Color(0x82d7cc)
scene.add(boat,new T.HemisphereLight(0xfffdfa,0x8adacf,1.85))
const sun=new T.DirectionalLight(0xffefd1,2.2)
sun.position.set(-5,9,3)
scene.add(sun)
function mesh(parent,geometry,color,x,y,z,options={}){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,flatShading:true,...options}))
 m.position.set(x,y,z)
 parent.add(m)
 return m
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const red=0xe63322, gold=0xffb31d, teal=0x008d91, ivory=0xfff3cb
function hull(y,h,c){
 const shape=new T.Shape()
 shape.moveTo(-1.6,-.5)
 shape.lineTo(.2,-.5)
 shape.quadraticCurveTo(1,-.5,1.6,0)
 shape.quadraticCurveTo(1,.5,.2,.5)
 shape.lineTo(-1.6,.5)
 shape.closePath()
 mesh(boat,new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),c,0,y,0).rotation.x=-Math.PI/2
}
hull(-.14,.32,red)
hull(.18,.035,ivory)
hull(.215,.035,gold)
box(boat,0x153443,-1,.26,0,1,.02,.65)
for(const z of [-.13,.13]){
 let path=new T.CatmullRomCurve3([[-1.95,-.065],[-1.63,-.065],[-1.35,.13],[-.85,.4],[-.25,.51]].map(([x,y])=>new T.Vector3(x,y,z)))
 mesh(boat,new T.TubeGeometry(path,20,.036,8,false),0xc57337,0,0,0)
}
for(const x of [-.54,.5])for(const z of [-.33,.33])box(boat,teal,x,.49,z,.065,.48,.065)
// Atap seng lengkung dengan lis krem dan lubang angin.
function trim(points,r,color){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 return mesh(boat,new T.TubeGeometry(curve,32,r,8,false),color,0,0,0,{metalness:.26,roughness:.32})
}
for(const s of [-1,1]){
 trim([[-1.58,.266,s*.49],[.18,.266,s*.49],[.86,.27,s*.4],[1.56,.28,0]],.033,red)
 box(boat,teal,0,.56,s*.345,1.15,.34,.035)
 box(boat,ivory,0,.415,s*.37,1.16,.05,.025)
 for(const x of [-.37,0,.37]){
  const port=(color,r,z)=>mesh(boat,new T.CylinderGeometry(r,r,.022,20),color,x,.59,s*z)
  port(gold,.123,.38).rotation.x=Math.PI/2
  port(0x123548,.089,.395).rotation.x=Math.PI/2
 }
 for(let j=0;j<6;j++){
  mesh(boat,new T.SphereGeometry(.024,8,6),ivory,-1.42+j*.35,.255,s*.418)
 }
}
function arch(x,y,z){
 const section=new T.Shape()
 section.moveTo(-.43,0)
 section.quadraticCurveTo(0,.23,.43,0)
 section.lineTo(.43,-.04)
 section.quadraticCurveTo(0,.15,-.43,-.04)
 section.closePath()
 const m=mesh(boat,new T.ExtrudeGeometry(section,{depth:z,bevelEnabled:false}),y,x,y===ivory?.756:.748,0,{metalness:.14,roughness:.32})
 m.rotation.y=Math.PI/2
}
arch(-.63,teal,1.26)
for(const x of [-.635,-.35,.29,.575])arch(x,ivory,.06)
for(const s of [-1,1])box(boat,gold,0,.73,s*.43,1.29,.055,.035)
const pole=mesh(boat,new T.CylinderGeometry(.018,.023,.59,10),ivory,1.06,.54,0)
mesh(boat,new T.SphereGeometry(.04,10,8),gold,1.06,.85,0)
const pennant=new T.Group()
boat.add(pennant)
pennant.position.set(1.06,.8,0)
for(const i of [0,1])box(pennant,i?ivory:red,-.17,-.05-i*.1,0,.34,.1,.017)
const cylinder=(c,y,r,h)=>mesh(boat,new T.CylinderGeometry(r,r,h,24),c,0,y,0)
cylinder(0xbe642d,.56,.31,.09)
cylinder(red,.95,.135,.33)
cylinder(ivory,1.12,.16,.05)
cylinder(0x193440,1.15,.112,.01)
const flame=mesh(boat,new T.ConeGeometry(.088,.23,8),gold,0,.376,0,{emissive:0xff7213})
flame.visible=false
// Dasar sungai, tepian, dan air tembus pandang
const bed=box(scene,0xa6ceaa,0,-.62,0,100,.1,64)
// Riak permukaan, cahaya dasar sungai, dan gelombang haluan dalam koordinat dunia.
const reflection=new T.WebGLRenderTarget(384,384)
const river={image:{value:reflection.texture},viewport:{value:new T.Vector2()},daylight:{value:1},clock:{value:0},center:{value:new T.Vector2()},axis:{value:new T.Vector2(1,0)},speed:{value:0}}
const water=new T.Mesh(new T.PlaneGeometry(100,64),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:river,
 vertexShader:`
 varying vec2 world;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 fragmentShader:`
 varying vec2 world;
 uniform float clock,speed,daylight;
 uniform vec2 center,axis,viewport;
 uniform sampler2D image;
 void main(){
  float t=clock;
  vec2 p=world;
  vec2 q=p*vec2(3.6,6.4)+.9*sin(p.yx*1.75+t*.32)+.5*cos(p*2.3+p.yx*1.45);
  q+=.52*sin(q.yx*.86+t*.73)+.38*cos(q.xy*1.24-t*.61);
  float wave=sin(q.x+t)+cos(q.y-t*.6)+.62*sin(q.x+q.y*.78+t*.3);
  float sun=smoothstep(2.18,2.61,wave);
  float light=1.-smoothstep(.015,.24,abs(wave+.25*sin(q.x*2.)));
  float shore=smoothstep(.48,1.,(abs(p.y-2.8*sin(p.x*.083))+.23*wave)/(10.5+1.1*sin(p.x*.15)));
  vec3 col=mix(vec3(.005,.34,.42),vec3(.09,.74,.55),shore);
  col+=vec3(.012,.047,.045)*wave+.11*light;
  vec2 d=p-center;
  vec2 local=vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x)));
  float shadow=1.-smoothstep(.56,1.25,length((local-vec2(.1,.14))*vec2(.64,1.42)));
  float radius=length(local*vec2(.58,1.));
  float rings=pow(.5+.5*cos(radius*23.-t*3.),8.)*(1.-smoothstep(.7,1.65,radius));
  float back=1.35-local.x;
  float edge=abs(local.y)-.35-.28*back-.052*sin(7.*back-5.*t);
  float wake=(1.-smoothstep(.015,.115,abs(edge)))*smoothstep(0.,.65,back)*(1.-smoothstep(1.,5.,back))*speed;
  float foam=clamp(sun*.83+rings*.32+wake*(.76+.15*wave),0.,1.);
  gl_FragColor=vec4(mix(col*(1.-.83*shadow),vec3(.86,1.,.98),foam),clamp(.67-.25*shore+.24*shadow+.38*foam,0.,1.));
  gl_FragColor.rgb*=daylight;
  vec2 uv=gl_FragCoord.xy/viewport;
  uv+=vec2(.004*sin(q.y*2.+t),.006*wave);
  vec4 reflected=texture2D(image,uv);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,reflected.rgb,.42*reflected.a*(1.-foam));
  gl_FragColor.a+=.12*reflected.a;
  #include <colorspace_fragment>
 }`
}))
water.rotation.x=-Math.PI/2
scene.add(water)
const stone=new T.DodecahedronGeometry(1)
// Jendela sungai mengikuti kamera. Setiap bagian memakai benih tetap saat dikunjungi kembali.
const bend=x=>2.8*Math.sin(x*.083)
const span=x=>10.5+1.1*Math.sin(x*.15)
const bank=(x,s)=>bend(x)+s*span(x)
function batch(geometry,size){
 const group=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({flatShading:true}),size)
 group.frustumCulled=false
 scene.add(group)
 return group
}
const rocks=batch(stone,3000),land=batch(new T.BoxGeometry(),370)
const leaves=batch(new T.CircleGeometry(1,16,.18,5.85),240)
const obj=new T.Object3D(),paint=new T.Color()
function place(group,color,x,y,z,a,b,c,angle=0){
 obj.position.set(x,y,z)
 obj.scale.set(a,b,c)
 obj.rotation.set(group===leaves?-Math.PI/2:0,0,angle)
 obj.updateMatrix()
 group.setMatrixAt(group.count,obj.matrix)
 group.setColorAt(group.count++,paint.setHex(color))
}
const hazards=[]
let section
function stream(x){
 const next=Math.round(x/12)
 if(section===next)return
 section=next
 hazards.length=0
 const mid=next*12
 water.position.x=bed.position.x=mid
 for(const group of [rocks,land,leaves])group.count=0
 for(let i=mid-46;i<mid+46;i++){
  if((i-9)%17===0){
   const z=bend(i)+4.1*Math.sin(i*.49)
   hazards.push({x:i,z})
   place(rocks,0x536b71,i,.015,z,.91,.74,.86)
   place(rocks,0x8ca378,i-.1,.48,z-.05,.65,.33,.56)
  }
  let seed=Math.imul(i+1357,2654435761)
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  for(let j=0;j<18;j++){
   const r=.05+rand()*.26
   place(rocks,[0x578783,0xe9cc92,0x669992,0x96a789][j%4],i+rand(),-.54,bend(i)+(rand()*2-1)*span(i),r,r*.56,r*.8)
  }
  for(const s of [-1,1]){
   const z=bank(i,s)
   place(land,0x72ab50,i,-.12,z+s*15,1.001,.5,30)
   place(rocks,0xcbb476,i,0,z,.94,.32,.73)
   if(Math.abs(i-Math.round(i/6)*6)>1)place(rocks,i%2?0x397e4f:0x87b746,i,.24,z+s*.75,.98,.45+rand(),1.1)
   place(rocks,0x618377,i+.4,.03,z-s*.43,.4,.3,.4)
   if(rand()<.24&&Math.abs(i-15)>4&&Math.abs(i-28)>4&&Math.abs(i-Math.round(i/6)*6)>2&&Math.abs(i-4)>2){
    place(land,0x8e643b,i,.9,z+s*1.8,.27,2,.27)
    place(rocks,0x267656,i,2,z+s*1.8,1.25,1.3,1.2)
    place(rocks,0x67a84f,i+.26,2.66,z+s*1.8,.94,1,.93)
   }
   if(i%4===0){
    const pond=z-s*(1.35+rand()*.5)
    for(let j=0;j<3;j++){
     const r=.32-.045*j
     place(leaves,j?0x77bf42:0x379959,i+.37*j,.034+j*.007,pond+.28*Math.sin(j*4),r,r,1,i+j)
    }
    for(let j=0;j<6;j++){
     const a=j*Math.PI/3
     place(rocks,0xffbfc8,i+.09*Math.cos(a),.09,pond+.09*Math.sin(a),.105,.068,.095)
    }
    place(rocks,gold,i,.15,pond,.079,.059,.079)
   }
  }
 }
 for(const group of [rocks,land,leaves]){
  group.instanceMatrix.needsUpdate=true
  group.instanceColor.needsUpdate=true
 }
}
function resize(){
 const aspect=innerWidth/innerHeight,h=Math.max(9.7,5.75/aspect)
 Object.assign(camera,{left:-h*aspect,right:h*aspect,top:h,bottom:-h})
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.setSize(innerWidth,innerHeight)
}
onresize=resize
resize()
const go=document.querySelector('#go'),info=document.querySelector('#info')
let stage=0,start=0,last=-1,audio
go.disabled=false
go.onclick=()=>{
 if(stage===0){
  stage=1
  info.textContent='Air masuk lewat dua pipa · Ketel penuh'
  go.textContent='Nyalakan sumbu'
 }else if(stage===1){
  start=performance.now()
  stage=2
  go.disabled=true
  go.textContent='Memanaskan air…'
  info.textContent='Api menyala di bawah ketel'
  const Audio=window.AudioContext||window.webkitAudioContext
  if(Audio){audio??=new Audio();audio.resume()}
 }else{
  stage=0
  last=-1
  resetDrive()
  info.textContent='Ketel masih kosong'
  go.textContent='Isi air'
 }
}
// Nilai permainan, dengan pemanasan yang dipercepat.
const tank=document.querySelector('#tank'),panel=document.querySelector('#panel')
const meters=[...panel.querySelectorAll('b')]
const engine={fuel:100,temp:28,pressure:0}
let yaw=0,impact=0,load=0
tank.onclick=()=>{
 engine.fuel=100
 tank.hidden=true
 if(stage===4){
  stage=2
  start=performance.now()
  go.disabled=true
  pad.hidden=true
  info.textContent='Sumbu menyala kembali'
  go.textContent='Memanaskan air…'
  audio?.resume()
 }
}
function updateEngine(dt,now){
 panel.hidden=stage<2
 if(stage<2)return
 if(stage===2){
  const fraction=Math.min(1,(now-start)/2000)
  engine.temp=Math.max(engine.temp,28+72*fraction)
  engine.pressure=Math.max(engine.pressure,.7*fraction**3)
 }
 if(stage===3){
  engine.fuel=Math.max(0,engine.fuel-dt*(.55+.35*load)*harbor.efficiency())
  if(!engine.fuel&&harbor.auto())engine.fuel=100
  if(!engine.fuel){
   stage=4
   clearControls()
   pad.hidden=true
   load=0
  }
 }
 if(stage>=3){
  const burning=stage===3
  engine.temp=T.MathUtils.damp(engine.temp,burning?101+4*load:28,burning?1.4:.22,dt)
  const steam=burning?T.MathUtils.clamp((engine.temp-92)/12,0,1):0
  engine.pressure=T.MathUtils.damp(engine.pressure,steam,2.3,dt)
  impact=Math.max(0,impact-dt)
  info.textContent=!burning?'Minyak habis':impact?'Terbentur!':engine.fuel<20?'Minyak menipis':'Arus ke kanan →'
 }
 tank.hidden=engine.fuel>25
 const values=[Math.ceil(engine.fuel)+'%',Math.round(engine.temp)+' °C',Math.round(engine.pressure*100)+'%']
 meters.forEach((el,i)=>{
  if(el.textContent!==values[i])el.textContent=values[i]
 })
 meters[0].style.color=engine.fuel<20?'#ff986b':'#ffcf59'
}
function bump(nx,nz,depth){
 const p=boat.position
 p.x+=depth*nx
 p.z+=depth*nz
 const approach=velocity.x*nx+velocity.y*nz
 if(approach>=0)return
 velocity.x-=1.45*approach*nx
 velocity.y-=1.45*approach*nz
 if(!impact&&approach<-.15){
  impact=.65
  yaw+=(Math.cos(heading)*nz+Math.sin(heading)*nx>0?-1:1)*2.6
  knock(true)
 }
}
function collide(){
 const p=boat.position
 // Tiga lingkaran mengikuti haluan, tengah, dan buritan.
 for(const along of [-1,0,.94]){
  const x=p.x+along*Math.cos(heading),z=p.z-along*Math.sin(heading)
  for(const rock of hazards){
   const dx=x-rock.x,dz=z-rock.z,r=Math.hypot(dx,dz)
   if(r<1.43)bump(r?dx/r:0,r?dz/r:1,1.43-r)
  }
  for(const s of [-1,1]){
   const depth=(p.z-along*Math.sin(heading)-bank(x,s))*s+1.55
   if(depth>0)bump(0,-s,depth)
  }
 }
}
function knock(hit=false){
 if(!audio)return
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain()
 o.type='triangle'
 o.frequency.setValueAtTime(hit?145:(last%2?360:285)+engine.pressure*110,t)
 o.frequency.exponentialRampToValueAtTime(99,t+.043)
 g.gain.setValueAtTime(hit?.19:.06+.075*engine.pressure,t)
 g.gain.exponentialRampToValueAtTime(.001,t+.055)
 o.connect(g).connect(audio.destination)
 o.start(t)
 o.stop(t+.06)
}
// Arah input mengikuti layar. Haluan lokal kapal menghadap +X.
const pad=document.querySelector('#pad'),stick=document.querySelector('#stick')
const keys=new Set(), touch=new T.Vector2(), input=new T.Vector2()
const velocity=new T.Vector2()
let pointer=null, heading=0, previous=performance.now(), pulse=0
function release(){
 pointer=null
 touch.set(0,0)
 stick.style.transform=''
}
function clearControls(){
 keys.clear()
 release()
}
function resetDrive(){
 clearControls()
 yaw=impact=load=heading=pulse=0
 Object.assign(engine,{fuel:100,temp:28,pressure:0})
 tank.hidden=panel.hidden=true
 velocity.set(0,0)
 boat.position.set(0,0,0)
 boat.rotation.set(0,0,0)
 document.body.classList.remove('play')
 pad.hidden=true
}
function drag(e){
 if(e.pointerId!==pointer)return
 const rect=pad.getBoundingClientRect(),r=rect.width*.31
 touch.set((e.clientX-rect.left-rect.width/2)/r,(e.clientY-rect.top-rect.height/2)/r).clampLength(0,1)
 stick.style.transform='translate('+touch.x*r+'px,'+touch.y*r+'px)'
}
pad.onpointerdown=e=>{
 if(pointer!==null||stage!==3)return
 pointer=e.pointerId
 pad.setPointerCapture(pointer)
 drag(e)
}
pad.onpointermove=drag
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{
 if(e.pointerId===pointer)release()
}
window.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&/^Key[WASD]$/.test(e.code))keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',clearControls)
document.addEventListener('visibilitychange',clearControls)
function readInput(){
 input.set(keys.has('KeyD')-keys.has('KeyA'),keys.has('KeyS')-keys.has('KeyW'))
 if(pointer!==null)input.copy(touch)
 else if(!input.lengthSq()&&navigator.getGamepads){
  try{
   for(const controller of navigator.getGamepads()){
    if(controller&&Math.hypot(controller.axes[0],controller.axes[1])>.15){
     input.set(controller.axes[0],controller.axes[1])
     break
    }
   }
  }catch{} // Browser dapat membatasi akses gamepad.
 }
 const length=input.length()
 input.setLength(T.MathUtils.clamp((length-.12)/.88,0,1))
}
function drive(dt){
 if(stage===3)readInput()
 else input.set(0,0)
 const power=input.length()
 const p=boat.position
 // Saat kemudi dilepas, pertahankan arah dan jauhi tepian secara bertahap.
 const offset=p.z-bend(p.x)
 const clearance=span(p.x)-Math.abs(offset)-2.6
 const inward=-Math.sign(offset)
 const assist=power?0:1-T.MathUtils.smoothstep(clearance,0,2.5)
 let dx=power?input.x/power:Math.cos(heading)
 let dz=power?input.y/power:-Math.sin(heading)
 if(assist>0){
  dx+=assist*(dx<0?-1:1)*.65
  dz=T.MathUtils.lerp(dz,inward*.65,assist)
 }
 const delta=-Math.atan2(dz,dx)-heading
 const angle=Math.atan2(Math.sin(delta),Math.cos(delta))
 yaw=T.MathUtils.damp(yaw,T.MathUtils.clamp(angle*6,-4.4,4.4),9,dt)
 heading+=yaw*dt
 load=power
 const thrust=(2.45+1.05*power)*Math.sqrt(engine.pressure)*(1-.44*Math.min(1,Math.abs(angle)))
 // Hambatan kuadratik dihitung relatif terhadap arus lokal.
 const flow=.38+.14*Math.sin(.21*p.x)+.06*Math.cos(p.z)
 const vx=velocity.x-flow,vz=velocity.y-flow*.2324*Math.cos(.083*p.x)
 const drag=1.15+.48*Math.hypot(vx,vz)
 const force=thrust*(1.15+.48*thrust)
 velocity.x+=(Math.cos(heading)*force-drag*vx)*dt
 velocity.y+=(-Math.sin(heading)*force-drag*vz)*dt
 p.x+=velocity.x*dt
 p.z+=velocity.y*dt
 collide()
 boat.rotation.y=heading
 pulse+=dt*(2+engine.pressure*4+thrust*.9)
 if(Math.floor(pulse)!==last&&engine.pressure>.05){last=Math.floor(pulse);knock()}
}
const bridge=buildSabbok(T,scene), harbor=createHarbor()
const village=buildVillage()
const landmarks=scenery(), drawMap=atlas()
soundscape()
const shop=document.getElementById("shop")
shop.addEventListener("close",clearControls)
boat.rotation.order='YXZ'
renderer.setAnimationLoop(()=>{
 const now=performance.now(),t=now/1000,dt=Math.min(.05,(now-previous)/1000)
 previous=now
 if(shop.open){clearControls();return}
 if(harbor.fishing()){clearControls();harbor.tick(boat.position.x,dt,stage);return}
 updateEngine(dt,now)
 if(stage===2&&now-start>=2000){
  stage=3
  go.disabled=false
  go.textContent='Mulai ulang'
  info.textContent='Jelajah bebas · WASD'
  document.body.classList.add('play')
  pad.hidden=false
 }
 if(stage>=3)drive(dt)
 flame.visible=stage===2||stage===3
 flame.scale.y=.9+.1*Math.sin(t*25)
 river.clock.value=t
 river.center.value.set(boat.position.x,boat.position.z)
 river.axis.value.set(Math.cos(heading),-Math.sin(heading))
 river.speed.value=T.MathUtils.damp(river.speed.value,stage>=3?velocity.length()/3.4:0,6,dt)
 pennant.rotation.y=.25+.15*Math.sin(t*7)
 boat.position.y=.016*Math.sin(t*3)
 boat.rotation.x=.035*Math.sin(t*2)-.035*yaw

 const {x,z}=boat.position
 stream(x)
 village(t,x,harbor.state)
 harbor.visit(bridge(boat.position,dt),stage>=3)
 harbor.tick(x,dt,stage)
 landmarks(t,x)
 drawMap(x,z,harbor.state)
 const focus=z-2.25
 camera.position.set(x,24,focus+24)
 camera.lookAt(x,0,focus)
 renderer.getDrawingBufferSize(river.viewport.value)
 const bg=scene.background
 scene.background=null
 bed.visible=water.visible=rocks.visible=false
 scene.scale.y=-1
 renderer.setRenderTarget(reflection)
 renderer.render(scene,camera)
 renderer.setRenderTarget(null)
 scene.scale.y=1
 bed.visible=water.visible=rocks.visible=true
 scene.background=bg
 renderer.render(scene,camera)
})
