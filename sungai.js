// Koordinat di dunia permainan. Bangunan dibuat dari bentuk sederhana dalam satu batch.
const stops=[[4,'Sabbok'],[15,'Keraton'],[28,'Masjid Jami']]
function scenery(){
 const pieces=[],o=new T.Object3D()
 function part(c,x,y,z,w,h,d,a=0,b=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,b,0,"YXZ")
  o.updateMatrix();pieces.push([o.matrix.clone(),new T.Color(c)])
 }
 const cream=0xffe8a2,pine=0x076044,saffron=0xffb40d,wood=0x784730
 function roof(x,y,z,w,d,c){
  for(const s of [-1,1]){
   part(c,x,y,z+s*d*.25,w,.18,d*.59,s*.53)
   part(cream,x,y-.29*d*.5,z+s*d*.5,w+.1,.11,.1)
  }
  part(saffron,x,y+d*.15,z,w+.32,.13,.13)
 }
 for(const [cx,name] of stops.slice(1)){
  const z=bank(cx,-1)+.06
  const palace=cx===15
  for(const i of [-1,0,1]){
   const x=cx+i*2.36,base=i?1.92:2.55
   part(palace?saffron:cream,x,base/2+.28,z,2.37,base,2.5)
   for(const s of [-1,1]){
    part(pine,x+s*.68,1.43,z+1.27,.54,.86,.12)
    part(cream,x+s*.68,1.45,z+1.35,.06,.84,.04)
    part(pine,x+s*1.08,1.38,z+1.66,.12,2.25,.12)
   }
   if(palace)roof(x,base+.57,z,2.92,3.55,i?0x8d381d:0xb43a1d)
   part(pine,x,.74,z+1.96,2.3,.12,.12)
   part(wood,x,.39,z+1.6,2.36,.16,1.13)
  }
  part(wood,cx,1.17,z+1.31,.76,1.65,.1)
  if(palace){
   roof(cx,2.36,z+1.73,2.8,1.4,pine)
   for(const s of [-1,1])part(saffron,cx+s*1.17,3.86,z,.15,.82,.15)
  }else{
   for(let i=0;i<3;i++){
    const y=2.54+i*.98,w=4.28-i*1.26
    part(cream,cx,y,z,w*.7,.76,w*.7)
    const tier=mesh(scene,new T.CylinderGeometry(w*.4,w*.78,.87,4),pine,cx,y+.45,z)
    tier.rotation.y=Math.PI/4
    const rim=mesh(scene,new T.CylinderGeometry(w*.78,w*.81,.105,4),saffron,cx,y,z)
    rim.rotation.y=Math.PI/4
   }
   for(const s of [-1,1])roof(cx+s*2.87,2.56,z,1.82,3.16,pine)
   part(saffron,cx,5.65,z,.09,.92,.09)
   mesh(scene,new T.SphereGeometry(.17,10,8),saffron,cx,6.03,z)
  }
  for(let j=0;j<4;j++)part(cream,cx,.38-.079*j,z+2.1+j*.22,1.65,.11,.31)
 }
 // Kelapa dan pandan
 for(let i=-7;i<=12;i++){
  const x=i*6+3,s=i%2?-1:1,z=bank(x,s)+s*.86
  if(Math.abs(x-4)<2||Math.abs(x-15)<4||Math.abs(x-28)<4)continue
  part(wood,x,1.34,z,.2,2.9,.21)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   for(const [r,y,w,l] of [[.81,2.69,.37,1.72],[.47,.42,.17,.82]]){
    part(j%2?0x83b737:0x267341,x+Math.sin(a)*r,y,z+Math.cos(a)*r,w,.12,l,.32,a)
   }
  }
 }
 const model=batch(new T.BoxGeometry(),pieces.length)
 pieces.forEach(([m,c],i)=>{model.setMatrixAt(i,m);model.setColorAt(i,c)})
 const rowers=[-1,1].map((s,i)=>{
  const g=new T.Group();scene.add(g)
  mesh(g,new T.SphereGeometry(1,12,6),wood,0,.11,0).scale.set(1.42,.23,.36)
  box(g,0xe2a858,0,.26,0,1.86,.11,.57)
  box(g,i?pine:0xce4631,0,.57,0,.39,.59,.39)
  mesh(g,new T.SphereGeometry(.221,10,8),0xb97446,0,1,0)
  mesh(g,new T.ConeGeometry(.44,.35,12),0xf5b638,0,1.28,0)
  const paddle=new T.Group();g.add(paddle);paddle.position.set(0,.82,.26)
  box(paddle,wood,0,-.36,0,.07,1.52,.07)
  box(paddle,cream,0,-.97,0,.2,.4,.08)
  paddle.rotation.x=-.42
  for(const hand of [-1,1])box(paddle,0xb97446,0,hand*.19,-.09,.16,.13,.31)
  return {g,paddle,s}
 })
 return (t,x)=>{
  for(const {g,paddle,s} of rowers){
   const u=x+((s*t*1.05+7*s-x+18)%36+36)%36-18
   let lane=bend(u)+s*(3.6+.45*Math.sin(u*.28))
   for(const rock of hazards){
    if(Math.abs(rock.z-lane)<1.9)lane+=s*2.2*(1-T.MathUtils.smoothstep(Math.abs(rock.x-u),0,3.5))
   }
   g.position.set(u,.034*Math.sin(4*t),lane)
   g.rotation.y=s===1?0:Math.PI
   paddle.rotation.z=.68*Math.sin(t*3.3+s)
  }
 }
}

function soundscape(){
 const btn=document.getElementById('sound')
 let timer,track
 btn.onclick=()=>{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio){btn.textContent='Audio tidak tersedia';return}
  audio??=new Audio();audio.resume()
  if(track){
   clearInterval(timer);track.stopNoise();track.disconnect();track=null
   btn.textContent='♫ Musik & sungai · Mati';return
  }
  track=audio.createGain();track.gain.value=.18;track.connect(audio.destination)
  const noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.39
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
  filter.frequency.value=610;src.buffer=noise;src.loop=true;src.connect(filter).connect(track);src.start()
  const bus=track
  const notes=[0,7,12,14,16,14,7,4,2,9,14,19,16,12,9,7]
  let step=0
  timer=setInterval(()=>{
   if(track!==bus){src.stop();return}
   if(document.hidden)return
   const t=audio.currentTime,osc=audio.createOscillator(),env=audio.createGain()
   osc.frequency.value=220*2**(notes[step++%notes.length]/12)
   env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(.31,t+.02)
   env.gain.exponentialRampToValueAtTime(.001,t+1.06)
   osc.connect(env).connect(track);osc.start(t);osc.stop(t+1.1)
  },460)
  track.stopNoise=()=>src.stop()
  btn.textContent='♫ Musik & sungai · Aktif'
 }
}
function atlas(){
 const map=document.getElementById('map'),ctx=map.getContext('2d'),label=document.getElementById('place')
 const ornaments=[]
 for(let s of [-1,1])for(let i=0;i<7;i++){
  const m=box(boat,0xfff1a1,-1.38+i*.266,.129,s*.508,.119,.119,.014)
  ornaments.push(m)
 }
 const colors=[0xe63322,0x005cc4,0x009052,0x9b42ac]
 const panels=boat.children.filter(m=>m.material?.color.getHex()===red&&m!==pennant)
 let style=''
 return (x,z,state)=>{
  const id=[state.paintId,state.styleId,state.shapeId].join()
  if(style!==id){
   style=id
   panels.forEach(m=>m.material.color.setHex(colors[state.paintId]||red))
   boat.scale.set(state.shapeId===1?1.09:state.shapeId===2?.88:1,1,state.shapeId===1?.82:state.shapeId===2?1.21:1)
   ornaments.forEach(m=>{
    m.visible=!!state.styleId
    m.rotation.z=state.styleId===1?Math.PI/4:0
    m.scale.set(state.styleId===2?2.25:1,state.styleId===2?.46:1,1)
   })
  }
  ctx.setTransform(2,0,0,2,0,0)
  ctx.fillStyle='#21584c';ctx.fillRect(0,0,180,56)
  const u=i=>90+(i-x)*2.75,v=j=>28+j*1.64
  ctx.fillStyle='#44beb7';ctx.beginPath()
  for(const s of [-1,1])for(let i=-34;i<=34;i++)ctx.lineTo(u(x-i*s),v(bank(x-i*s,s)))
  ctx.closePath();ctx.fill()
  for(let i=Math.floor(x/12)-3;i<=Math.floor(x/12)+3;i++){
   ctx.fillStyle='#fff6bc';ctx.fillRect(u(i*12)-2,v(bank(i*12,-1)),4,6)
  }
  const nearest=stops.reduce((a,b)=>Math.abs(a[0]-x)<Math.abs(b[0]-x)?a:b)
  for(const [i,n] of stops){
   ctx.fillStyle='#ffe186';ctx.beginPath();ctx.arc(u(i),i===4?28:v(bank(i,-1)),4.2,0,Math.PI*2);ctx.fill()
  }
  ctx.save();ctx.translate(90,v(z));ctx.rotate(-heading)
  ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-5,-5);ctx.lineTo(-3,0);ctx.lineTo(-5,5);ctx.closePath()
  ctx.fillStyle='#ff483d';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.3;ctx.stroke();ctx.restore()
  const text=Math.abs(nearest[0]-x)<4?nearest[1]:nearest[1]+' '+(nearest[0]>x?'→':'←')+' '+Math.round(Math.abs(nearest[0]-x))+' m'
  if(label.textContent!==text)label.textContent=text
 }
}
