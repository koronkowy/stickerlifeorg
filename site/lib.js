const h=(t,...c)=>{const e=document.createElement(t);for(const x of c)if(x&&x.constructor===Object)for(const k in x)k==='on'?e.addEventListener('click',x[k]):e.setAttribute(k,x[k]);else if(x!=null&&x!==false)e.append(x);return e};
const short=u=>u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'');
// [text, path] for each part of a place: 'Portland, OR' gives Portland and its state. A short name like OR means the level above the part before it.
const parts=s=>{const P=s.path.split('/');let i=P.length;return s.place.split(', ').map(t=>{const j=i?P.lastIndexOf(t,i-1):-1;i=j<0?Math.max(0,i-1):j;return[t,P.slice(0,i+1).join('/')]})};
// Web addresses inside a caption become links, and so do the names in SITES. Everything else stays text.
const SITES={'@koronkowy':'https://koronkowy.com','@BiaSciLab':'https://www.biascilab.com',DCSTICKERSWAP:'https://bsky.app/profile/dcstickerswap.bsky.social'};
const names=t=>t.split(/(@\w+|DCSTICKERSWAP)/).map(p=>Object.hasOwn(SITES,p)?h('a',{href:SITES[p],target:'_blank',rel:'noopener'},p):p);
const rich=t=>t.split(/(https?:\/\/[^\s,)]+)/).map((p,i)=>i%2?h('a',{href:p.replace(/[.;]$/,''),target:'_blank',rel:'noopener'},short(p.replace(/[.;]$/,''))):names(p)).flat();
const rows=s=>[['Title',s.title],['Year',s.year],['Event',s.event],['Location',s.location],['Creator',s.creator],['Mailed in by',s.mailed],['Scan / description credit',s.credit],['Background',s.bg],...(s.extra||[])].filter(r=>r[1]);
const venues=s=>{let l=s.location||'';if(!l||l.includes('http'))return[];if(s.place&&l.endsWith(s.place))l=l.slice(0,-s.place.length);return l.split(', ').map(x=>x.trim()).filter(Boolean)};
// On the wall, stories (background and extras) over LONG characters stop near SHORT and end in Keep reading.
const LONG=400,SHORT=280;
const trim=s=>{const R=rows(s),n=s.bg?1:0,i=R.length-n-(s.extra||[]).length,T=R.slice(i);if(T.reduce((a,r)=>a+r[1].length,0)<=LONG)return[R,false];
 const out=R.slice(0,i);let left=SHORT;
 for(const [k,v] of T){if(v.length<=left){out.push([k,v]);left-=v.length;continue}
  if(left>=100)out.push([k,v.slice(0,v.lastIndexOf(' ',left)).replace(/[\s,;:.(]+$/,'')+'\u2026']);break}
 return[out,true]};
// A sticker found at one con can be for another. When its background names that other con, the name opens that con's stickers.
const cons=(s,v,f)=>{const N=(s.event?s.evs||[]:[]).flatMap(([a,E])=>E.length?E.filter(e=>e!==s.event).map(v=>({t:'ed',v})):[{t:'fam',v:a}]);
 return rich(v).flatMap(p=>{const q=typeof p==='string'&&N.find(q=>p.includes(q.v));if(!q)return[p];const i=p.indexOf(q.v);return[p.slice(0,i),f(q,q.v),p.slice(i+q.v.length)]})};
// go(filter) opens the stickers that share a year, event, venue or city. more() opens the sticker's own page.
const cap=(s,go,more)=>{const [R,cut]=more?trim(s):[rows(s),false];return h('dl',...R.map(([k,v])=>{const f=(q,t,full=t)=>h('button',{class:'f',type:'button',title:'See all: '+full,on:()=>go(q)},t);let d;
 if(go&&k==='Year')d=[f({t:'years',a:+v,b:+v},v)];
 else if(go&&k==='Event')d=[f({t:'by',k:'event',v},v)];
 else if(go&&k==='Location'&&!v.includes('http')){const V=venues(s);d=V.flatMap((x,i)=>[i?', ':'',f({t:'venue',v:x,...(s.path&&x!=='Virtual'?{p:s.path}:{})},x)]);if(s.place&&v.endsWith(s.place))d.push(...parts(s).flatMap(([t,p],i)=>[i||V.length?', ':'',f({t:'loc',v:p},t,p.split('/').reverse().join(', '))]))}
 else if(go&&k==='Background')d=cons(s,v,f);
 else d=rich(v);return h('div',k==='Background'?{class:'bg'}:null,h('dt',k+':'),h('dd',...d))}),cut&&h('div',{class:'kr'},h('button',{class:'f',type:'button','aria-label':'Keep reading about '+s.title,on:more},'Keep reading')))};
// Pictures: thumb for the wall, web for a sticker's page and the magnifier.
const photo=(s,alt)=>h('img',{alt,width:s.w,height:s.h,loading:'lazy',decoding:'async',src:IMAGES+'/thumb/'+s.id+'.jpg'});
const sharp=(s,f)=>{const u=IMAGES+'/web/'+s.id+'.jpg',i=new Image;i.onload=()=>f(u);i.src=u};
