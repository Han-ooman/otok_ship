// Tepian kampung dibuat ulang hanya saat berpindah bagian sungai atau naik tingkat.
function buildVillage(){
 const buildings=batch(new T.BoxGeometry(),1800)
 const windows=batch(new T.BoxGeometry(),160)
 windows.material=new T.MeshBasicMaterial()
 const pitch=new T.Object3D()
 function piece(group,c,x,y,z,w,h,d,angle=0){
  pitch.position.set(x,y,z)
  pitch.rotation.x=angle
  pitch.scale.set(w,h,d)
  pitch.updateMatrix()
  group.setMatrixAt(group.count,pitch.matrix)
  group.setColorAt(group.count++,paint.setHex(c))
 }
 const block=(...args)=>piece(buildings,...args)
 const wood=0x975b37,cream=0xffe4a1
 function house(x,z,s,style){
  const wall=[0xf5ae37,0x2b9a89,0xc55337,0x4384a6][style]
  for(const i of [-1,1])for(const j of [-1,1])block(wood,x+i*1.25,.56,z+j*.86,.15,1.25,.15)
  block(wood,x,1.1,z-s*.45,3.5,.19,3.35)
  block(wall,x,1.99,z,3.15,1.64,2.15)
  for(const j of [-1,1]){
   block(0x723632,x,3.23,z+j*.78,3.94,.18,1.97,j*.59)
   block(style%2?0x18705a:0xb94930,x,3.31,z+j*.78,3.99,.15,1.95,j*.59)
   block(cream,x+j*1.48,2,z-s*1.09,.115,1.72,.09)
   block(0x184945,x+j*.86,2.03,z-s*1.1,.69,.91,.1)
   piece(windows,0xffd572,x+j*.86,2.1,z-s*1.16,.53,.51,.04)
   block(wood,x+j*.86,2.1,z-s*1.2,.055,.58,.03)
   block(cream,x+j*1.48,1.98,z-s*1.91,.1,1.69,.1)
   block(cream,x+j*1.05,1.73,z-s*1.94,1.19,.09,.09)
   for(let n=0;n<5;n++)block(cream,x+j*(.55+n*.23),1.43,z-s*1.94,.06,.5,.06)
  }
  block(0x51352a,x,1.83,z-s*1.11,.62,1.31,.1)
  block(cream,x,3.87,z,4.14,.14,.17)
  block(0x176957,x,2.81,z-s*1.62,3.65,.14,1.39,-s*.23)
 }
 let last=''
 function refresh(x,level){
  const id=section+':'+level
  if(id===last)return
  last=id
  buildings.count=windows.count=0
  for(let i=section*12-36;i<=section*12+36;i+=6){
   const side=-1,z=bank(i,side)
   if(i!==0&&i!==6&&![12,18,24,30].includes(i))house(i,z-1.08,side,Math.abs(i/6)%4)
   if(i%12===0&&i!==12)house(i,bank(i,1)+2,1,Math.abs(i/6+1)%4)
   if(i%12===0){
    const length=7+Math.floor(level/2)
    for(let j=0;j<length;j++)block(j%2?0xbd8052:0xd79b65,i,.33,z+.22*j,1.55,.14,.21)
    for(const sign of [-1,1]){
     block(wood,i+sign*.74,.32,z+.22*length,.16,1.15,.16)
     block(cream,i+sign*.74,.93,z+.22*length,.18,.15,.18)
     if(level>=2)block(0xffb52d,i+sign*.76,.78,z+.1*length,.08,.08,.21*length)
    }
    if(level>=4)block(0x007457,i,1.22,z+.19*length,1.83,.1,1.2)
    if(level>=4)for(const sign of [-1,1])block(wood,i+sign*.7,.81,z+.19*length,.09,.89,.09)
    if(level>=6)for(let n=0;n<Math.floor(level/3);n++)block(0xba5a28,i-.46+n*.45,.61,z+.51,.4,.43,.4)
   }
  }
  for(const group of [buildings,windows]){
   group.instanceMatrix.needsUpdate=true
   group.instanceColor.needsUpdate=true
  }
 }
 const fleet=Array.from({length:4},(_,i)=>{
  const g=new T.Group()
  scene.add(g)
  const hull=mesh(g,new T.SphereGeometry(1,10,6),[0x00605b,0xe16b2e,0xffc244,0x4d65ac][i],0,.04,0)
  hull.scale.set(1,.27,.4)
  box(g,cream,0,.24,0,1.45,.09,.62)
  box(g,0x824730,-.23,.42,0,.56,.3,.45)
  box(g,0xffc133,-.23,.59,0,.7,.08,.6)
  return g
 })
 const fish=Array.from({length:9},(_,i)=>{
  const g=new T.Group();scene.add(g)
  const c=i%2?0xff9f22:0x235a64
  mesh(g,new T.SphereGeometry(1,8,5),c,0,0,0).scale.set(.29,.1,.105)
  mesh(g,new T.ConeGeometry(.14,.21,4),c,-.3,0,0).rotation.z=-Math.PI/2
  return g
 })
 const hemi=scene.children.find(m=>m.isHemisphereLight)
 const night=new T.Color(0x365080),day=new T.Color(0xffffff)
 return function(t,x,state){
  refresh(x,state.dock)
  const phase=(Date.now()/1000%480)/480
  const light=.5-.5*Math.cos(phase*2*Math.PI)
  hemi.intensity=1.05+light*.82
  hemi.color.copy(night).lerp(day,.52+light*.48)
  sun.intensity=.44+1.81*light
  sun.color.set(0xff8846).lerp(day,light)
  river.daylight.value=.5+.5*light
  windows.material.color.setScalar(1.8-light*1.36)
  fleet.forEach((g,i)=>{
   g.visible=i<state.fleet
   const u=x+((t*1.7+i*13-x+15)%30+30)%30-15
   g.position.set(u,.045*Math.sin(t*3+i),bend(u)+(i%2?1:-1)*(5.2+Math.floor(i/2)*1.45))
  })
  fish.forEach((g,i)=>{
   const u=x+((t*.76+i*7-x+11)%22+22)%22-11
   g.position.set(u,-.21,bend(u)+Math.sin(i*7.7)*6+.38*Math.sin(t+i))
   g.rotation.y=.32*Math.sin(5*t+i)
  })
  if(shop.open)return
  const label=['Malam','Fajar','Pagi','Siang','Siang','Sore','Senja','Malam'][Math.floor(phase*8)]
  if(document.getElementById('period').textContent!==label)document.getElementById('period').textContent=label
 }
}
