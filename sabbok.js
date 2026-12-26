// Satu bentang utama di titik awal. Bagian tengah memudar saat menutupi kapal.
function buildSabbok(T,scene){
 const root=new T.Group(), deck=new T.Group()
 scene.add(root)
 root.add(deck)
 root.position.set(4,0,0)
 root.rotation.y=.33
 const parts=[],cube=new T.BoxGeometry()
 const green=0x006543, yellow=0xffc122,stone=0xb5b9a2
 function beam(c,x,y,z,w,h,l,tilt=0){
  const matrix=new T.Matrix4().makeRotationX(tilt)
  matrix.scale(new T.Vector3(w,h,l)).setPosition(x,y,z)
  parts.push([matrix,new T.Color(c)])
 }
 beam(0x485453,0,2.14,0,2.32,.32,36)
 for(const s of [-1,1]){
  beam(yellow,s*.93,2.34,0,.32,.11,36)
  beam(green,s*1.1,2.06,0,.15,.42,36)
  beam(yellow,s*1.1,1.86,0,.16,.09,36)
  for(const y of [2.46,3.17])beam(green,s*1.05,y,0,.15,.13,36)
  beam(yellow,s*1.05,3.25,0,.17,.055,36)
  for(let j=-12;j<=12;j++){
   const z=j*1.5
   beam(green,s*1.05,2.85,z,.18,1.04,.18)
   beam(yellow,s*1.05,3.39,z,.24,.12,.24)
   if(j===12)continue
   for(const dir of [1,-1])beam(yellow,s*1.05,2.81,z+.75,.09,.094,1.53,dir*.445)
  }
  for(const z of [-12,-6,6,12]){
   beam(green,s*1.04,3.94,z,.09,1.4,.09)
   beam(0xffedaa,s*1.04,4.72,z,.32,.4,.32)
   beam(green,s*1.04,4.96,z,.48,.1,.48)
   beam(yellow,s*1.04,5.07,z,.18,.17,.18)
  }
 }
 for(let i=-17;i<18;i++)beam(0xffefd3,0,2.31,i,.053,.02,.52)
 for(const z of [-14,-11,11,14]){
  beam(stone,0,.85,z,2.1,2.1,.7)
  beam(0x707a73,0,1.73,z,2.56,.36,1.13)
 }
 const mat=new T.MeshStandardMaterial({roughness:.8})
 const model=new T.InstancedMesh(cube,mat,parts.length)
 parts.forEach(([matrix,color],i)=>{model.setMatrixAt(i,matrix);model.setColorAt(i,color)})
 deck.add(model)
 const shadow=new T.Mesh(new T.PlaneGeometry(2.7,36),new T.MeshBasicMaterial({color:0x093442,transparent:true,opacity:.22,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2
 shadow.position.set(.28,.022,.22)
 root.add(shadow)
 const local=new T.Vector3()
 return (p,dt)=>{
  local.copy(p).sub(root.position).applyAxisAngle(T.Object3D.DEFAULT_UP,-root.rotation.y)
  const opacity=T.MathUtils.smoothstep(Math.abs(local.x+1),1.54,2.7)
  mat.opacity=T.MathUtils.damp(mat.opacity,.13+.87*opacity,12,dt)
  mat.transparent=mat.opacity<.99
  mat.depthWrite=!mat.transparent
  return local.x
 }
}

function createHarbor(){
 const key='otok_ship.harbor.v1', $=id=>document.getElementById(id)
 const state={coins:0,fleet:0,rare:0,epic:0,paintId:0,styleId:0,shapeId:0,fish:0,caught:0,sent:0,job:0,day:0,dock:0,wick:0,auto:0,time:Date.now()}
 let persistent=true
 try{
  const old=JSON.parse(localStorage.getItem(key))
  if(old)for(const k of Object.keys(state))if(Number.isFinite(old[k])&&old[k]>=0)state[k]=Math.floor(old[k])
 }catch{persistent=false}
 const rate=()=>(state.dock+state.fleet*3)*6
 function settle(){
  const now=Date.now(),periods=Math.floor(Math.min(28800000,Math.max(0,now-state.time))/10000)
  if(!state.dock){state.time=now;return 0}
  const amount=periods*(state.dock+state.fleet*3)
  state.coins+=amount
  state.time=now-(Math.max(0,now-state.time)%10000)
  return amount
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{persistent=false}
  $('storage').hidden=persistent
 }
 const items=[
  ['fleet','Kapal niaga',4,()=>45*(state.fleet+1),'+18 koin/menit per kapal'],
  ['dock','Dermaga',10,()=>25*state.dock,'+6 koin/menit'],
  ['wick','Sumbu hemat',5,()=>15*(state.wick+1),'−10% pemakaian minyak'],
  ['auto','Pompa otomatis',1,()=>60,'Isi gratis saat minyak habis']
 ]
 const fishValue=()=>state.fish*8+state.rare*10+state.epic*37
 for(const k of ["paintId","styleId","shapeId"])$(k).onchange=()=>{state[k]=Number($(k).value);save();render()}
 let angling=false,bite=0,aim=0
 const today=()=>Math.floor((Date.now()+7*3600000)/86400000)
 const badges=[['dock','Perintis Sabbok'],['caught','Pemancing'],['sent','Kurir sungai'],['fleet','Pemilik armada']]
 function commit(message){
  save();render()
  $('report').textContent=message
  if(!$('shop').open)flash(message)
 }
 $('daily').onclick=()=>{
  if(state.day>=today())return
  state.day=today();state.coins+=20;commit('Hadiah hari ini +20 koin')
 }
 $('sell').onclick=()=>{
  const n=state.fish
  if(!n)return
  const amount=fishValue();state.coins+=amount;state.fish=state.rare=state.epic=0;commit('Hasil penjualan +'+amount+' koin')
 }
 $('cargo').onclick=()=>{
  if(state.job||!state.dock)return
  state.job=1
  aim=(Math.floor(boat.position.x/12)+2)*12
  $('shop').close()
  commit('Antar peti ke dermaga kedua di kanan')
 }
 $('cast').onclick=()=>{
  if(stage!==3)return
  if(!angling){
   angling=true
   bite=performance.now()+1400+Math.random()*2200
   $('cast').textContent='Menunggu…'
   $('cast').classList.remove('ready')
   setTimeout(()=>{
    if(angling&&performance.now()>=bite-20){
     $('cast').textContent='Tarik!'
     $('cast').classList.add('ready')
    }
   },Math.ceil(bite-performance.now())+10)
   return
  }
  const delay=performance.now()-bite
  angling=false
  $('cast').textContent='Pancing'
  $('cast').classList.remove('ready')
  if(delay>=0&&delay<=2400){
   state.caught++;state.fish++
   const roll=Math.random()
   if(roll<.06)state.epic++
   else if(roll<.30)state.rare++
   commit(roll<.06?"Arwana · Istimewa · 45 koin":roll<.30?"Baung · Langka · 18 koin":"Seluang · Biasa · 8 koin")
  }else flash(delay<0?'Terlalu cepat':'Ikan terlepas')
 }
 function cancelCast(){
  angling=false
  $('cast').textContent='Pancing'
  $('cast').classList.remove('ready')
 }
 $('go').addEventListener('click',cancelCast)
 $('wallet').addEventListener('click',cancelCast)
 function tick(x,dt,stage){
  $('cast').hidden=stage!==3
  if(angling&&performance.now()>bite+2400){cancelCast();flash('Ikan terlepas')}
  $('route').hidden=!state.job
  if(!state.job)return
  if(!stage||!aim)aim=(Math.floor(x/12)+2)*12
  $('route').textContent='Peti → '+Math.max(0,Math.ceil(aim-x))+' m'
  if(stage===3&&x>=aim){
   state.sent++;state.coins+=18;state.job=0;aim=0
   commit('Peti tiba! +18 koin')
  }
 }
 async function cloud(write){
  $('backup').disabled=$('restore').disabled=true
  const status=$('cloudStatus')
  try{
   const response=await fetch('/api/save',{cache:'no-store'})
   if(!response.ok)throw Error()
   const previous=await response.json()
   if(!write&&!previous.data){status.textContent='Belum ada simpanan cloud.';return}
   if((!write||previous.data)&&!confirm((write?'Timpa simpanan cloud':'Ganti progres perangkat dengan simpanan cloud')+' ('+previous.data.coins+' koin, dermaga '+previous.data.dock+')?'))return
   if(write){
    settle()
    const result=await fetch('/api/save',{method:'PUT',headers:{'Content-Type':'application/json','If-Match':previous.version},body:JSON.stringify(state)})
    if(!result.ok)throw Error()
    status.textContent='Progres disimpan ke akun ChatGPT.'
   }else{
    for(const k in state)state[k]=previous.data[k]??0
    aim=0;sync(false)
    status.textContent='Progres cloud dimuat.'
   }
  }catch{status.textContent='Cloud tidak tersedia atau data berubah. Coba lagi di situs online.'}
  finally{$('backup').disabled=$('restore').disabled=false}
 }
 $('backup').onclick=()=>cloud(true)
 $('restore').onclick=()=>cloud(false)

 function render(){
  $("species").textContent="Seluang "+(state.fish-state.rare-state.epic)+" · Baung "+state.rare+" · Arwana "+state.epic
  for(const k of ["paintId","styleId","shapeId"])$(k).value=state[k]
  $('daily').disabled=state.day>=today()
  $('daily').textContent=$('daily').disabled?'Sudah diambil':'Ambil 20 koin'
  $('sell').textContent='Jual · '+ fishValue()+' koin'
  $('sell').disabled=!state.fish
  $('catch').textContent=state.fish+' ikan di keranjang'
  $('cargo').disabled=!!state.job||!state.dock
  $('cargo').textContent=state.job?'Di perjalanan':'Ambil peti'
  $('badges').textContent=badges.map(([k,label])=>(state[k]?'★ ':'☆ ')+label).join('   ·   ')

  $('balance').textContent=state.coins+' koin'
  $('income').textContent=state.dock?'+'+rate()+' / menit':'Lewati Jembatan Sabbok'
  $('summary').textContent=state.dock?state.coins+' koin · +'+rate()+' per menit':'Lewati Jembatan Sabbok untuk membuka dermaga dan mendapat 25 koin.'
  for(const [k,name,max,cost,desc] of items){
   const button=$(k)
   button.disabled=!state.dock||state[k]>=max||state.coins<cost()
   button.textContent=state[k]>=max?'Maks.':cost()+' koin'
   $(k+'Name').textContent=name+' · '+state[k]+'/'+max
   $(k+'Info').textContent=desc
  }
 }
 for(const [k,,max,cost] of items)$(k).onclick=()=>{
  settle()
  if(state.dock&&state[k]<max&&state.coins>=cost()){
   state.coins-=cost()
   state[k]++
   save()
  }
  render()
 }
 let timer
 function flash(message){
  $('notice').textContent=message
  $('notice').hidden=false
  clearTimeout(timer)
  timer=setTimeout(()=>$('notice').hidden=true,4500)
 }
 function sync(welcome){
  const earned=settle()
  if(welcome&&earned)flash('Selamat kembali! +'+earned+' koin')
  save()
  render()
 }
 $('wallet').onclick=()=>{sync(false);$('shop').showModal()}
 $('closeShop').onclick=()=>$('shop').close()
 sync(true)
 setInterval(()=>{if(!document.hidden&&settle()){save();render()}},1000)
 document.addEventListener('visibilitychange',()=>sync(!document.hidden))
 window.addEventListener('pagehide',()=>sync(false))
 let crossed=false
 return {
  state,tick,fishing:()=>angling,
  efficiency:()=>1-state.wick*.1,
  auto:()=>state.auto===1,
  visit(x,running){
   if(!running){crossed=false;return}
   if(x<0)crossed=true
   if(crossed&&x>1.18&&!state.dock){
    state.coins+=25
    state.dock=1
    state.time=Date.now()
    save()
    render()
    flash('Jembatan Sabbok · +25 koin! Dermaga aktif')
   }
  }
 }
}
