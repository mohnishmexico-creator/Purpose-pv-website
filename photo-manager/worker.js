import { dashboard } from "./dashboard.js";
const headers={"X-Content-Type-Options":"nosniff","Cache-Control":"no-store"};
const json=(x,status=200)=>Response.json(x,{status,headers});
const sections=["before-gallery","gallery","menu"];
async function authorized(req,env){
 if(!env.PHOTO_ADMIN_TOKEN||env.PHOTO_ADMIN_TOKEN.length<32)return false;
 const a=new TextEncoder().encode(req.headers.get("Authorization")||"");
 const b=new TextEncoder().encode("Bearer "+env.PHOTO_ADMIN_TOKEN);
 const [x,y]=await Promise.all([crypto.subtle.digest("SHA-256",a),crypto.subtle.digest("SHA-256",b)]);
 return crypto.subtle.timingSafeEqual(x,y);
}
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname;
 if(p==="/")return new Response(dashboard,{headers:{...headers,"Content-Type":"text/html;charset=utf-8","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'","Referrer-Policy":"no-referrer"}});
 if(p==="/internal/publish-three"&&req.method==="POST"){
 if(!env.PHOTO_MIGRATION_TOKEN||req.headers.get("Authorization")!=="Bearer "+env.PHOTO_MIGRATION_TOKEN)return json({error:"Unauthorized"},401);
 const l=await env.PHOTOS.list({prefix:"photo/",include:["customMetadata"],limit:1000});
 const drafts=l.objects.filter(o=>o.customMetadata?.published==="no").sort((a,b)=>Number(a.customMetadata.order)-Number(b.customMetadata.order));
 if(l.truncated)return json({error:"Too many objects"},409);
 const lastPublished=Math.max(0,...l.objects.filter(o=>o.customMetadata?.published==="yes").map(o=>Number(o.customMetadata.order)||0));
 const recent=drafts.filter(o=>Number(o.customMetadata.order)>lastPublished);
 drafts.splice(0,drafts.length,...recent);
 for(let i=0;i<drafts.length;i++){const o=await env.PHOTOS.get(drafts[i].key);await env.PHOTOS.put(o.key,o.body,{httpMetadata:{contentType:"image/webp"},customMetadata:{...o.customMetadata,published:"yes",section:"gallery",alt:"Purpose PV"}});}
 const videos=await env.PHOTOS.list({prefix:"video/",include:["customMetadata"],limit:1000});
 const pending=videos.objects.filter(o=>o.customMetadata?.published==="no").sort((a,b)=>Number(b.customMetadata.order)-Number(a.customMetadata.order)).slice(0,2);
 for(const v of pending){const o=await env.PHOTOS.get(v.key);await env.PHOTOS.put(o.key,o.body,{httpMetadata:{contentType:"video/mp4"},customMetadata:{...o.customMetadata,published:"yes"}});}
 return json({published:drafts.length,videos:pending.length});
 }
 if(p==="/chef-portrait"&&req.method==="GET"){const o=await env.PHOTOS.get("chef/portrait");if(!o)return json({error:"Not found"},404);return new Response(o.body,{headers:{...headers,"Content-Type":"image/webp"}});}
 if(p==="/admin/chef-upload"&&req.method==="POST"){if(req.headers.get("Origin")!==u.origin)return json({error:"Origin rejected"},403);if(Number(req.headers.get("Content-Length"))>3000000)return json({error:"Too large"},413);const b=await req.arrayBuffer(),v=new Uint8Array(b);if(b.byteLength>3000000||b.byteLength<16||String.fromCharCode(...v.slice(0,4))!=="RIFF"||String.fromCharCode(...v.slice(8,12))!=="WEBP")return json({error:"WebP required"},400);await env.PHOTOS.put("chef/portrait",b,{httpMetadata:{contentType:"image/webp"}});return json({ok:true});}
 if(p==="/health")return json({ok:true,configured:!!env.PHOTO_ADMIN_TOKEN});
 if(p==="/photos"&&req.method==="GET"){
 const list=await env.PHOTOS.list({prefix:"photo/",include:["customMetadata"],limit:1000});
 return Response.json(list.objects.map(o=>({id:o.key.slice(6),...o.customMetadata})).filter(o=>o.published==="yes").sort((a,b)=>Number(a.order)-Number(b.order)),{headers:{...headers,"Access-Control-Allow-Origin":"*"}});
 }
 if(/^\/image\/[a-f0-9-]+$/.test(p)&&req.method==="GET"){
 const o=await env.PHOTOS.get("photo/"+p.slice(7));
 if(!o||o.customMetadata?.published!=="yes")return json({error:"Not found"},404);
 return new Response(o.body,{headers:{...headers,"Content-Type":"image/webp"}});
 }
 if(p==="/catering-videos"&&req.method==="GET"){
 const l=await env.PHOTOS.list({prefix:"video/",include:["customMetadata"],limit:1000});
 return Response.json(l.objects.filter(o=>o.customMetadata?.published==="yes").sort((a,b)=>Number(b.customMetadata.order)-Number(a.customMetadata.order)).slice(0,2).reverse().map(o=>({id:o.key.slice(6)})),{headers:{...headers,"Access-Control-Allow-Origin":"*"}});
 }
 if(/^\/video\/[a-f0-9-]+$/.test(p)&&["GET","HEAD"].includes(req.method)){
 const key="video/"+p.slice(7),meta=await env.PHOTOS.head(key);if(!meta||meta.customMetadata?.published!=="yes")return json({error:"Not found"},404);
 const h={...headers,"Content-Type":"video/mp4","Accept-Ranges":"bytes","Content-Length":String(meta.size)};
 if(req.method==="HEAD")return new Response(null,{headers:h});
 const range=req.headers.get("Range");if(range){const m=range.match(/^bytes=(\d+)-(\d*)$/);if(!m)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+meta.size}});const start=Number(m[1]),end=Math.min(meta.size-1,m[2]?Number(m[2]):meta.size-1);if(start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+meta.size}});const o=await env.PHOTOS.get(key,{range:{offset:start,length:end-start+1}});return new Response(o.body,{status:206,headers:{...h,"Content-Length":String(end-start+1),"Content-Range":"bytes "+start+"-"+end+"/"+meta.size}});}
 const o=await env.PHOTOS.get(key);return new Response(o.body,{headers:h});
 }
 if(p==="/admin/video-upload"&&req.method==="POST"){
 if(req.headers.get("Origin")!==u.origin)return json({error:"Origin rejected"},403);
 const n=Number(req.headers.get("Content-Length"));if(n>50000000)return json({error:"Maximum 50 MB"},413);
 const b=await req.arrayBuffer(),v=new Uint8Array(b);if(b.byteLength>50000000||b.byteLength<16||String.fromCharCode(...v.slice(4,8))!=="ftyp")return json({error:"MP4 required, maximum 50 MB"},400);
 const id=crypto.randomUUID();await env.PHOTOS.put("video/"+id,b,{httpMetadata:{contentType:"video/mp4"},customMetadata:{published:"no",order:String(Date.now())}});return json({id});
 }
 if(!p.startsWith("/admin/"))return json({error:"Not found"},404);
 if(!(p==="/admin/upload"&&req.method==="POST")&&!await authorized(req,env))return json({error:"Unauthorized"},401);
 if(req.headers.get("Origin")&&req.headers.get("Origin")!==u.origin)return json({error:"Origin rejected"},403);
 if(p==="/admin/list"&&req.method==="GET"){const l=await env.PHOTOS.list({prefix:"photo/",include:["customMetadata"],limit:1000});return json(l.objects.map(o=>({id:o.key.slice(6),...o.customMetadata})));}
 if(p==="/admin/upload"&&req.method==="POST"){
 const length=Number(req.headers.get("Content-Length"));if(length>3000000)return json({error:"Too large"},413);
 const b=await req.arrayBuffer(),v=new Uint8Array(b);
 if(b.byteLength>3000000||b.byteLength<16||String.fromCharCode(...v.slice(0,4))!=="RIFF"||String.fromCharCode(...v.slice(8,12))!=="WEBP")return json({error:"WebP required, max 3 MB"},400);
 const id=crypto.randomUUID(),section=u.searchParams.get("section");if(!sections.includes(section))return json({error:"Invalid section"},400);
 await env.PHOTOS.put("photo/"+id,b,{httpMetadata:{contentType:"image/webp"},customMetadata:{section,order:String(Date.now()),published:"no",alt:(u.searchParams.get("alt")||"Purpose PV").slice(0,200)}});return json({id});
 }
 const m=p.match(/^\/admin\/photo\/([a-f0-9-]+)$/);
 if(m){const key="photo/"+m[1];if(req.method==="DELETE"){await env.PHOTOS.delete(key);return json({ok:true});}
 if(req.method==="PATCH"){const o=await env.PHOTOS.get(key);if(!o)return json({error:"Not found"},404);const d=await req.json();if(!sections.includes(d.section)||!Number.isFinite(Number(d.order)))return json({error:"Invalid metadata"},400);await env.PHOTOS.put(key,o.body,{httpMetadata:{contentType:"image/webp"},customMetadata:{section:d.section,order:String(Number(d.order)),published:d.published?"yes":"no",alt:String(d.alt||"Purpose PV").slice(0,200)}});return json({ok:true});}}
 return json({error:"Not found"},404);
}};