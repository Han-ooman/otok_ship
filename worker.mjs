// Hosting supplies the authenticated user ID. Never trust identity from the body.
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname
  if(path!='/api/save'){
   const file=assets[path==='/'?'/index.html':path]
   if(typeof file!=='string')return new Response('Not found',{status:404})
   const type=path.endsWith('.js')?'text/javascript':path.endsWith('.txt')?'text/plain':'text/html'
   return new Response(file,{headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache'}})
  }
  const id=request.headers.get('oai-authenticated-user-id')
  if(!id)return new Response(null,{status:401})
  const key='saves/'+encodeURIComponent(id)+'.json'
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
  if(request.method==='GET'){
   const obj=await env.BUCKET.get(key)
   return reply(obj?{data:await obj.json(),version:obj.etag}:{data:null,version:'new'})
  }
  if(request.method!=='PUT')return reply({},405)
  if(request.headers.get('Content-Type')!=='application/json'||Number(request.headers.get('Content-Length'))>2048)return reply({},400)
  const version=request.headers.get('If-Match')
  if(!version)return reply({},428)
  const body=await request.json().catch(()=>null)
  const save={}
  for(const k of ['coins','dock','time','wick','auto','fleet','day','caught','fish','rare','epic','paintId','styleId','shapeId','sent','job']){
   if(!Number.isSafeInteger(body?.[k])||body[k]<0)return reply({},400)
   save[k]=body[k]
  }
  if(save.paintId>3||save.styleId>2||save.shapeId>2||save.rare+save.epic>save.fish||save.dock>10||save.auto>1||save.wick>5||save.fleet>4||save.job>1)return reply({},400)
  const result=await env.BUCKET.put(key,JSON.stringify(save),{onlyIf:version==='new'?{etagDoesNotMatch:'*'}:{etagMatches:version}})
  return reply({},result?200:409)
 }
}
