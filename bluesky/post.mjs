// Posts the next due sticker to Bluesky. `--check` only checks the queue files.
import fs from 'node:fs';
const cfg=JSON.parse(fs.readFileSync('config.json','utf8')),DIR='bluesky/queue/',bad=[],Q=[];
const len=t=>[...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(t)].length;
for(const f of fs.readdirSync(DIR).filter(f=>f.endsWith('.json'))){const id=f.slice(0,-5),e=m=>bad.push(DIR+f+': '+m);
 let q;try{q=JSON.parse(fs.readFileSync(DIR+f,'utf8'))}catch{e('not valid JSON');continue}
 if(!fs.existsSync('stickers/'+f)){e('no sticker has this id');continue}
 const at=Date.parse(q.at);if(!/Z$/.test(q.at||'')||isNaN(at))e('at must be a UTC time such as 2027-01-05T20:00:00Z');
 const link=cfg.url+'/s/'+id+'/',show=link.replace('https://',''),short=show.length>40?show.slice(0,37)+'...':show,text=(q.text||'').trim()+'\n\n'+short;
 if(!q.text?.trim())e('text is missing');if(len(text)>300)e('text is '+(len(text)-300)+' characters too long');
 Q.push({id,at,link,short,text,s:JSON.parse(fs.readFileSync('stickers/'+f,'utf8'))})}
Q.sort((a,b)=>a.at-b.at);
for(let i=1;i<Q.length;i++)if(Q[i].at-Q[i-1].at<72e5)bad.push(DIR+Q[i].id+'.json: less than 2 hours after '+Q[i-1].id);
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
console.log(Q.length+' posts in the queue OK');
if(process.argv.includes('--check'))process.exit(0);
const pw=process.env.BLUESKY_APP_PASSWORD,API=process.env.BLUESKY_API||'https://bsky.social';
if(!pw){console.log('No Bluesky app password is saved, so nothing is posted.');process.exit(0)}
if(!cfg.url.startsWith('https://stickerlife.org')){console.log('The site is still at its test address, so nothing is posted.');process.exit(0)}
const now=Date.now(),due=Q.filter(q=>q.at<=now&&now-q.at<3*864e5);
if(!due.length){console.log('Nothing is due.');process.exit(0)}
const call=async(m,opt={})=>{const r=await fetch(API+'/xrpc/'+m,opt);if(!r.ok)throw Error(m+' '+r.status+' '+(await r.text()).slice(0,300));return r.json()};
const post=(m,b,h={})=>call(m,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(b)});
const me=await post('com.atproto.server.createSession',{identifier:'stickerlife.org',password:pw}),auth={authorization:'Bearer '+me.accessJwt};
// What already went out is read back from the account itself, so nothing is posted twice.
const seen=JSON.stringify((await call('com.atproto.repo.listRecords?collection=app.bsky.feed.post&limit=100&repo='+me.did,{headers:auth})).records);
const q=due.find(q=>!seen.includes('"'+q.link+'"'));
if(!q){console.log('Everything due has been posted.');process.exit(0)}
const im=await fetch(cfg.images+'/web/'+q.id+'.jpg');if(!im.ok)throw Error('picture '+im.status);
const {blob}=await call('com.atproto.repo.uploadBlob',{method:'POST',headers:{'content-type':'image/jpeg',...auth},body:Buffer.from(await im.arrayBuffer())});
const B=t=>Buffer.byteLength(t),start=B(q.text)-B(q.short);
const tags=[...q.text.matchAll(/(?<=^|\s)#([\p{L}\p{N}_]*\p{L}[\p{L}\p{N}_]*)/gu)].map(m=>{const i=B(q.text.slice(0,m.index));return{index:{byteStart:i,byteEnd:i+B(m[0])},features:[{$type:'app.bsky.richtext.facet#tag',tag:m[1]}]}});
// A full handle such as @0xda.de becomes a real tag that notifies them. One that Bluesky doesn't know stays plain text.
const ats=[];for(const m of q.text.matchAll(/(?<=^|[\s(])@((?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*)/gi)){const r=await call('com.atproto.identity.resolveHandle?handle='+m[1].toLowerCase()).catch(()=>null),i=B(q.text.slice(0,m.index));
 if(r)ats.push({index:{byteStart:i,byteEnd:i+B(m[0])},features:[{$type:'app.bsky.richtext.facet#mention',did:r.did}]})}
await post('com.atproto.repo.createRecord',{repo:me.did,collection:'app.bsky.feed.post',record:{$type:'app.bsky.feed.post',text:q.text,langs:['en'],createdAt:new Date().toISOString(),
 facets:[...tags,...ats,{index:{byteStart:start,byteEnd:start+B(q.short)},features:[{$type:'app.bsky.richtext.facet#link',uri:q.link}]}],
 embed:{$type:'app.bsky.embed.images',images:[{alt:q.s.alt,image:blob,aspectRatio:{width:q.s.w,height:q.s.h}}]}}},auth);
console.log('Posted '+q.id);
