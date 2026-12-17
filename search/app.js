const el = selector => document.querySelector(selector);
const term = el('#term'), results=el('#results'), more=el('#more');
const normalize = s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
const params = new URLSearchParams(location.search);
term.value = params.get('q') || '';
let type = 'All', matches = [], catalog = [];
function append() {
  const start = results.childElementCount;
  for (const item of matches.slice(start,start+30)) {
    const {title,href,date,image}=item;
    const a=document.createElement('a');
    a.href=date ? '../experiments/image-gen-2-benchmark/?'+new URLSearchParams({date,q:title}) : new URL(href,new URL('../',location.href));
    if (image) {
      const img=document.createElement('img');
      img.loading='lazy';
      img.src='../'+image;
      img.alt='';
      a.append(img);
    }
    const label=document.createElement('small');
    label.textContent=[item.type,date,item.type==='Music'||item.type==='Videos'?item.tags:'',item.tags?.includes('unfinished')?'In development':''].filter(Boolean).join(' · ');
    const name=document.createElement('strong');
    name.textContent=title;
    a.append(label,name);
    results.append(a);
  }
  more.hidden=results.childElementCount>=matches.length;
}
function filter() {
  const words=normalize(term.value.trim()).split(/\s+/);
  const found=catalog.filter(item=>words.every(w=>item.key.includes(w)));
  for (const button of el('.choices').children) {
    const t=button.dataset.type;
    button.textContent=t+' '+(t==='All'?found.length:found.filter(item=>item.type===t).length);
    button.setAttribute('aria-pressed',String(t===type));
  }
  matches=found.filter(item=>type==='All'||item.type===type);
  matches.sort((a,b)=>Number(b.name.includes(words.join(' ')))-Number(a.name.includes(words.join(' '))));
  results.replaceChildren();
  el('[role=status]').textContent=matches.length ? matches.length+' result'+(matches.length===1?'':'s') : 'No matches. Try fewer words or choose All.';
  append();
  const p=new URLSearchParams();
  if (term.value) p.set('q',term.value);
  if (type!=='All') p.set('type',type);
  history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));
}
el('#find').onsubmit=e=>{e.preventDefault(); if(catalog.length) filter()};
more.onclick=append;
fetch('../assets/site-index.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
  catalog=data.map(d=>({...d,name:normalize(d.title),key:normalize([d.title,d.type,d.tags,d.date].join(' '))}));
  for (const t of ['All','Games','Demos','Plants','Images','Music','Videos']) {
    const button=document.createElement('button');
    button.dataset.type=t;
    button.onclick=()=>{type=t;filter()};
    el('.choices').append(button);
    if(t===params.get('type')) type=t;
  }
  term.oninput=filter;
  filter();
}).catch(()=>{el('[role=status]').textContent='The catalog couldn’t load. Please refresh to try again.'});
