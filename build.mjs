// Turns stickers/*.json and site/ into dist/. Run: node build.mjs   Check only: node build.mjs --check
import fs from 'node:fs';
const cfg=JSON.parse(fs.readFileSync('config.json','utf8')),bad=[],all=[];
const KEYS=['id','added','title','year','event','for','evs','location','place','path','creator','ck','mailed','credit','bg','extra','alt','w','h'];
for(const f of fs.readdirSync('stickers').filter(f=>f.endsWith('.json'))){
 let s;try{s=JSON.parse(fs.readFileSync('stickers/'+f,'utf8'))}catch(e){bad.push(f+': not valid JSON');continue}
 const e=m=>bad.push(f+': '+m);
 if(s.id+'.json'!==f)e('id must match the file name');
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id||''))e('id may only use a-z, 0-9 and single dashes');
 for(const k of ['title','alt','added'])if(!s[k])e(k+' is missing');
 if(isNaN(Date.parse(s.added)))e('added must be a date');
 if(!(s.w>0&&s.h>0))e('w and h must be the picture size');
 if(s.year&&!/^(19|20)\d\d$/.test(s.year))e('year must be four digits');
 if(s.for&&!(s.evs||[]).flat(2).includes(s.for))e('for must be one of the names in evs');
 if(s.place&&!s.path)e('place needs a path, such as United States/Oregon/Portland');
 for(const k in s)if(!KEYS.includes(k))e('unknown field '+k);
 all.push(s)}
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
all.sort((a,b)=>b.added.localeCompare(a.added)||a.id.localeCompare(b.id));
console.log(all.length+' stickers OK');
if(process.argv.includes('--check'))process.exit(0);
if(cfg.images.includes('REPLACE-ME')){console.error('Set images in config.json first');process.exit(1)}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/s',{recursive:true});
fs.copyFileSync('site/lib.js','dist/lib.js');
fs.writeFileSync('dist/archive.js','const BASE='+JSON.stringify(cfg.base)+',IMAGES='+JSON.stringify(cfg.images)+';\nconst A='+JSON.stringify(all)+';\n');
const page=fs.readFileSync('site/index.html','utf8');
const make=(title,desc,path,img,body='')=>page.replace('<!--HEAD-->',()=>`<title>${esc(title)}</title><base href="${cfg.base}">
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${cfg.url}/${path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${cfg.url}/${path}"><meta property="og:type" content="website">${img?`<meta property="og:image" content="${img.u}"><meta property="og:image:alt" content="${esc(img.alt)}"><meta name="twitter:card" content="summary_large_image">`:''}`).replace('<!--BODY-->',()=>body);
const home=make('stickerlife.org','A web archive of stickers in and around #infosec.','');
fs.writeFileSync('dist/index.html',home);fs.writeFileSync('dist/404.html',home);
for(const s of all){const u=cfg.images+'/web/'+s.id+'.jpg',d=[s.year,s.event,s.location].filter(Boolean).join(', ')||s.alt;
 fs.mkdirSync('dist/s/'+s.id);
 fs.writeFileSync('dist/s/'+s.id+'/index.html',make(s.title+' | stickerlife.org',d,'s/'+s.id+'/',{u,alt:s.alt},`<noscript><h2>${esc(s.title)}</h2><img src="${u}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" style="max-width:100%;height:auto"><p>${esc(d)}</p><p>${esc(s.bg||'')}</p></noscript>`))}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...all.map(s=>'s/'+s.id+'/')].map(p=>`<url><loc>${cfg.url}/${p}</loc></url>`).join('')+'</urlset>');
