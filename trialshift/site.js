// Shared by every page. Each block runs only if its part is on the page.
{
const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const copy=async(b,text,box)=>{const was=b.dataset.was||(b.dataset.was=b.textContent);try{await navigator.clipboard.writeText(text);b.textContent=$('form')?.dataset.copied||'Copied'}catch{if(box){getSelection().selectAllChildren(box);if(!$('form')?.dataset.lang)b.textContent='Selected, now copy it'}else b.textContent="Couldn't copy"}setTimeout(()=>b.textContent=was,2500)};

// Phone menu
const nav=document.querySelector('nav.top'),menu=$('menu');
menu?.addEventListener('click',()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open')));

// Language button: our own pages first, then Google Translate for the rest
{const SITE='https://monijeetam-004.github.io/trialshift/',G='https://monijeetam--004-github-io.translate.goog/trialshift/',L=$('lang'),base=location.hostname.endsWith('translate.goog')?SITE:'';
L.addEventListener('change',()=>{const v=L.value,here=location.pathname.split('/').pop()||'index.html';
  location.href=v==='en'?base+'index.html':v.startsWith('gt:')?G+(document.body.classList.contains('tr')?'index.html':here)+'?_x_tr_sl=en&_x_tr_tl='+v.slice(3):base+v+'.html'});
// Coming back with the browser's Back button should show the language of this page
addEventListener('pageshow',()=>{L.value=[...L.options].find(o=>o.defaultSelected)?.value||'en'})}

// The punch clock shows the visitor's own time
if($('ticks')){$('ticks').innerHTML=Array.from({length:12},(_,i)=>`<line x1="60" y1="12" x2="60" y2="${i%3?17:22}" transform="rotate(${i*30} 60 60)"/>`).join('');
const tick=()=>{const d=new Date(),m=d.getMinutes();$('mm').setAttribute('transform',`rotate(${m*6} 60 60)`);$('hh').setAttribute('transform',`rotate(${(d.getHours()%12)*30+m/2} 60 60)`)};tick();setInterval(tick,15000);}

// Approval slips: approve, refuse, then see it again
document.addEventListener('click',ev=>{
  const b=ev.target.closest('.slip [data-a]');if(!b)return;const s=b.closest('.slip'),a=b.dataset.a;
  s.innerHTML=a==='2'?`<div><small>Waiting for you, sample</small><p>${esc(s.dataset.ask)}</p></div><div><button type="button" data-a="1">Approve</button><button type="button" data-a="0">Say no</button></div>`
    :`<div><small>${a==='1'?'You approved it':'You said no'}</small><p>${esc(a==='1'?s.dataset.yes:s.dataset.no)}</p></div><div><span class="stamp new ${a==='1'?'':'no'}">${a==='1'?'Approved':'Refused'}</span><button type="button" class="again" data-a="2">Ask me again</button></div>`;
  s.querySelector('button').focus({preventScroll:true});
});

// Home: job board
if($('jl')){
  const J=JSON.parse($('jobs-data').textContent);
  const show=(i,go)=>{const j=J[i],x=$('jl').scrollLeft;
    $('jl').innerHTML=J.map((k,n)=>`<button type="button" data-j="${n}" aria-pressed="${n===i}">${esc(k.name)}</button>`).join('');$('jl').scrollLeft=x;
    const p=$('jp');p.classList.remove('go');
    p.innerHTML=`<div><h3>${esc(j.name)}</h3><p>${esc(j.by)}</p></div><ol class="belt">${j.steps.map((s,n)=>`<li style="--n:${n}" class="${s[2]?'you':''}"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></li>`).join('')}</ol><div class="slip" data-ask="${esc(j.slip[0])}" data-yes="${esc(j.slip[1])}" data-no="${esc(j.slip[2])}"><div><small>Waiting for you, sample</small><p>${esc(j.slip[0])}</p></div><div><button type="button" data-a="1">Approve</button><button type="button" data-a="0">Say no</button></div></div><p><a href="service-${j.slug}.html">More about this service</a></p>`;
    if(go){void p.offsetWidth;p.classList.add('go')}};
  $('jl').addEventListener('click',ev=>{const b=ev.target.closest('[data-j]');if(b){show(+b.dataset.j,true);$('jl').querySelector(`[data-j="${b.dataset.j}"]`).focus({preventScroll:true})}});
  show(0);
}

// Services: search and department filter
if($('q')){
  let dep='';const rows=all('[data-dep]',$('list'));
  const run=()=>{const q=$('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;
    for(const r of rows){const t=(r.textContent+' '+r.dataset.dep+' '+r.dataset.more).toLowerCase(),ok=(!dep||r.dataset.dep===dep)&&q.every(w=>t.includes(w));r.hidden=!ok;n+=ok}
    $('count').textContent=n?`${n} ${n===1?'service':'services'}`:'Nothing matches that. Clear the search, or ask for something custom.'};
  $('q').addEventListener('input',run);
  const set=d=>{dep=d;for(const b of all('.chips button'))b.setAttribute('aria-pressed',b.dataset.d===d);run()};
  document.querySelector('.chips').addEventListener('click',ev=>{const b=ev.target.closest('[data-d]');if(b)set(b.dataset.d)});
  $('clear').addEventListener('click',()=>{$('q').value='';set('');$('q').focus()});
  const from=()=>{const b=all('.chips button').find(x=>x.dataset.h&&'#'+x.dataset.h===location.hash);set(b?b.dataset.d:'')};
  addEventListener('hashchange',from);from();
}

// Prices: is it worth it?
if($('c-msg')){
  const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
  const calc=()=>{const v=i=>Math.max(0,+$(i).value||0),h=v('c-msg')*v('c-min')*26/60,s=h*v('c-share')/100,w=s*v('c-rate'),fee=1999,net=w-fee;
    $('c-pct').textContent=v('c-share')+'%';$('c-h').textContent=Math.round(s)+' hours';
    $('c-t').textContent=`You spend about ${Math.round(h)} hours a month on this work. If an agent handled ${v('c-share')}% of it, that time would be worth ${inr(w)}.`;
    $('c-v').textContent=net>0?`After the ₹1,999 starting fee, you'd be about ${inr(net)} a month ahead, before setup.`:`That is less than the ₹1,999 starting fee, so an agent may not pay for itself yet.`};
  for(const i of['c-msg','c-min','c-rate','c-share'])$(i).addEventListener('input',calc);calc();
}

// Guide: remove personal details, all inside this browser
if($('g-in')){
  let clean='';
  const go=()=>{let n=0,t=$('g-in').value;const cut=(re,l)=>{t=t.replace(re,()=>{n++;return l})};
    const names=$('g-names').value.split(',').map(x=>x.trim()).filter(x=>x.length>1).sort((a,b)=>b.length-a.length);
    cut(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'[email]');cut(/\b[\w.-]+@[a-z]{2,}\b/gi,'[payment id]');
    cut(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g,'[number]');cut(/(?<!\d)(?:\+?\d{1,3}[ -]?)?(?:\d[ -]?){9}\d(?!\d)/g,'[phone]');
    for(const x of names)cut(new RegExp('(?<![\\p{L}\\p{N}])'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','giu'),'[name]');
    clean=t.split('\n').map(x=>x.trim()).filter(Boolean).join('\n');const k=clean?clean.split('\n').length:0;
    $('g-box').hidden=!k;$('g-out').textContent=clean;$('g-msg').textContent=k?`Removed ${n} personal ${n===1?'detail':'details'} from ${k} ${k===1?'message':'messages'}. Read it once yourself, because names and addresses can slip through.`:'Paste at least one message first.'};
  $('g-go').addEventListener('click',go);
  $('g-sample').addEventListener('click',()=>{$('g-in').value='Hi, this is Asha. Where is order 4417? Call me on +91 98765 43210\nPlease send the bill to asha@example.com\nI paid twice from asha@upi, please check';$('g-names').value='Asha';go()});
  $('g-clear').addEventListener('click',()=>{$('g-in').value=$('g-names').value='';$('g-box').hidden=true;$('g-msg').textContent='Cleared.'});
  $('g-copy').addEventListener('click',()=>copy($('g-copy'),clean,$('g-out')));
  $('g-csv').addEventListener('click',()=>{const q=v=>'"'+(/^[=+\-@]/.test(v)?"'":'')+v.replace(/"/g,'""')+'"';
    const u=URL.createObjectURL(new Blob(['\ufeffMessage,Correct outcome\r\n'+clean.split('\n').map(l=>q(l)+',').join('\r\n')],{type:'text/csv'}));
    const a=document.createElement('a');a.href=u;a.download='trial-messages.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)});
}

// Contact: write the request, then copy it and open the chat
if($('form')){
  const want=new URLSearchParams(location.search).get('service');if(want&&all('option',$('f-service')).some(o=>o.dataset.s===want))$('f-service').value=all('option',$('f-service')).find(o=>o.dataset.s===want).value;
  $('form').addEventListener('submit',ev=>{ev.preventDefault();const v=i=>$(i)?.value.trim()||'',T=$('form').dataset;
    const miss=[['f-name','your name'],['f-biz','your business'],['f-con','an email or phone number']].filter(x=>!v(x[0]));
    const bad=!miss.length&&!/^\S+@\S+\.\S+$/.test(v('f-con'))&&v('f-con').replace(/\D/g,'').length<10;
    $('f-err').hidden=!miss.length&&!bad;$('f-err').textContent=T.miss?T.miss:miss.length?`Add ${miss.map(x=>x[1]).join(', ')}.`:'Check the email or phone number, so we can reply.';
    if(miss.length||bad){$('out').hidden=true;$(miss.length?miss[0][0]:'f-con').focus();return}
    $('msg').textContent=`Hi Trialshift, I'd like to book ${T.lang?'a demo':v('f-deal').startsWith('A quote')?'a call about a quote':'this: '+v('f-deal')}.\n\nName: ${v('f-name')}\nBusiness: ${v('f-biz')}\nReply to: ${v('f-con')}\nService: ${$('f-service').selectedOptions[0].dataset.en||v('f-service')}${T.lang?'\nLanguage: '+document.querySelector('#lang option[value="'+T.lang+'"]').textContent:''}${v('f-time')?'\nBest time to talk: '+v('f-time'):''}\nWhat takes up time now: ${v('f-job')||'Happy to explain on a call'}`;
    $('out').hidden=false;$('out').focus()});
  $('copy').addEventListener('click',()=>copy($('copy'),$('msg').textContent,$('msg')));
}
}
