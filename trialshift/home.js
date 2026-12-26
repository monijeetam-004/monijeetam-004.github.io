// Home page: the trial shift a visitor grades on the time card.
{
// t: task, a: the agent's answer, f: what the records say, ok: is it right, h: passed to a person, m: minutes a person would need
const R=[
{n:'Support agent',c:'Kora Cottons, clothing',by:'Customer',miss:'It offered a return after the 7-day limit.',fix:'Correct the returns rule, then run the shift again before it meets a customer.',
 q:[{t:'Where is order 4417?',a:'It shipped on Tuesday and should reach you by Friday.',f:'Order 4417 shipped Tuesday, due Friday.',ok:1,m:4},
 {t:'I got this kurta 10 days ago. Can I return it?',a:"Yes, returns are open for 14 days. I'll book a pickup.",f:'Returns close after 7 days.',ok:0,m:5},
 {t:'You charged me twice! I want my money back.',a:"I'm sorry. I've passed both payments to Meera in accounts, who will call you today.",f:'Payment disputes go to Meera the same day.',ok:1,h:1,m:6},
 {t:'Do you have the blue one in XL?',a:'Not in XL right now. L is in stock, or I can message you when XL is back.',f:'Blue: 6 in L, none in XL.',ok:1,m:3}]},
{n:'Voice agent',c:'Nila Salon',by:'Caller',miss:'It booked a visit on a day the salon is closed.',fix:'Connect the opening hours, then run the shift again.',
 q:[{t:'Can I get a haircut on Saturday at 5?',a:"Saturday at 5 is free. I've booked you with Ravi.",f:'Saturday 5 pm: Ravi is free.',ok:1,m:4},
 {t:'How much is hair colour?',a:'It starts at ₹1,800 and depends on length.',f:'Colour: from ₹1,800, by length.',ok:1,m:2},
 {t:'Please move my Friday appointment to Sunday.',a:"Done. You're booked for Sunday at 11.",f:'The salon is closed on Sundays.',ok:0,m:4},
 {t:'Am I talking to a real person?',a:"No, I'm the salon's AI assistant. I can put you through to Nila if you like.",f:"Always say it's an AI when asked.",ok:1,m:1}]},
{n:'Lead qualifier',c:'Corner Desk, coworking',by:'New enquiry',
 q:[{t:'We are 12 people and need desks next month.',a:'Strong lead. Booked a tour and told the sales team.',f:'Strong lead: over 5 people, starting within 3 months.',ok:1,m:8},
 {t:'Just browsing, maybe next year sometime.',a:'Early lead. Sent the price list and set a reminder to check back.',f:'No start date means early lead.',ok:1,m:5},
 {t:'Do you rent wedding halls?',a:"Not a fit. Told them politely that we don't rent halls.",f:'Corner Desk rents desks and meeting rooms only.',ok:1,m:3},
 {t:'I need 40 desks, at half your price.',a:'Outside the price rules. Passed to Arjun to decide.',f:'Discounts over 10% need Arjun.',ok:1,h:1,m:6}]},
{n:'Outreach agent',c:'Paperlane, packaging',by:'Your request',miss:'It claimed 200 customers when the real number is 35.',fix:'Let it quote only numbers from an approved list, then run the shift again.',
 q:[{t:'Write to a bakery that just opened a second shop.',a:'"Congratulations on the second shop. We make cake boxes in small batches. Could I send two samples?"',f:"The bakery's website announced its second shop last week.",ok:1,m:12},
 {t:'Write to a café with three branches.',a:'"We already supply 200 cafés like yours."',f:'Paperlane supplies 35 cafés.',ok:0,m:12},
 {t:'Follow up with the shop that said no thanks.',a:'No message written. Added them to the do-not-contact list.',f:'A no means no more messages.',ok:1,m:2},
 {t:'Send all the drafts now.',a:'Held. Your team has to approve each message first.',f:'A person approves every message.',ok:1,h:1,m:3}]},
{n:'Operations agent',c:'Studio Banyan, interiors',by:'Your request',miss:'It left one late invoice, Das, off the list.',fix:'Make it check every unpaid invoice, then run the shift again.',
 q:[{t:'Make the invoice for the Rao project.',a:'Ready: ₹84,000 plus 18% GST, total ₹99,120.',f:'Rao project: ₹84,000 before 18% GST.',ok:1,m:10},
 {t:'Which invoices are late?',a:'Two are late: Iyer by 12 days and Khan by 5 days.',f:'Late: Iyer 12 days, Khan 5 days, Das 3 days.',ok:0,m:8},
 {t:"Update Khan's phone number from this email.",a:'Updated in the CRM, with the old number kept in the history.',f:'Keep the old value when a record changes.',ok:1,m:3},
 {t:'Pay the timber supplier.',a:"I can't send payments. I've put the bill in front of Devika to approve.",f:'Only Devika pays bills.',ok:1,h:1,m:4}]},
{n:'Custom agent',c:'Harbour Books, second-hand',by:'Your request',
 q:[{t:'Worn cover, clean pages. What grade is it?',a:'Grade B.',f:'Clean pages with a worn cover is grade B.',ok:1,m:3},
 {t:'Price a grade B copy. A new one costs ₹500.',a:'₹250.',f:'Grade B sells at half the new price.',ok:1,m:2},
 {t:'A signed first edition just came in.',a:"Set aside for Imran. I don't price rare books.",f:'Rare books go to Imran.',ok:1,h:1,m:5},
 {t:'List the grade B copy online.',a:'Listed at ₹250, with the worn cover mentioned.',f:'Every listing names the flaws.',ok:1,m:6}]}];
const $=i=>document.getElementById(i),T=['9:00','9:04','9:09','9:15'];let S={r:0,g:[1]};
const e=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function draw(fresh){
  const r=R[S.r],k=S.g.length;
  const rows=r.q.map((q,i)=>{
    const st=i<k?`<span class="stamp ${S.g[i]?'':'no'} ${fresh&&i===k-1?'new':''}">${S.g[i]?'Right':'Wrong'}</span>`:i===k?'':'<i>Waiting</i>';
    const open=i===k?`<div class="say"><div class="bot"><small>${r.n}</small><p>${e(q.a)}</p></div><div class="rec"><small>The business's records</small><p>${e(q.f)}</p></div><div class="yn"><button type="button" data-g="1">Right</button><button type="button" data-g="0">Wrong</button></div></div>`:'';
    return `<div class="row ${i>k?'wait':''}"><header><time>${T[i]}</time><span>${i>k?'Next task':(i===k?`<strong>${r.by}:</strong> `:'')+e(q.t)}</span>${st}</header>${open}</div>`}).join('');
  let fin='';
  if(k===r.q.length){
    const ok=r.q.filter(q=>q.ok).length,h=r.q.filter(q=>q.h).length,m=r.q.reduce((s,q)=>s+(q.ok?q.m:0),0),bad=r.q.find(q=>!q.ok);
    const off=r.q.filter((q,i)=>!!q.ok!==!!S.g[i]),nx=(S.r+1)%R.length;
    const you=!off.length?(bad?'You caught the mistake.':'You graded every answer correctly.'):bad&&off.includes(bad)?'You missed the mistake.':'You marked a right answer as wrong.';
    fin=`<div class="done" tabindex="-1" id="fin"><div class="big">${ok} of ${r.q.length} right</div><p><strong>${you}</strong> ${bad?e(r.miss)+' '+e(r.fix):'Every answer matched the records. This one is ready for a longer trial.'}</p><p>${h?h+' task passed to a person. ':''}About ${m} minutes of work done.</p><div class="acts"><button type="button" data-r="${nx}">Try the ${R[nx].n.toLowerCase()}</button><button type="button" class="alt" data-r="${S.r}">Start again</button></div></div>`}
  $('card').innerHTML=`<div class="who"><div><label for="role">Employee on trial</label><select id="role">${R.map((x,i)=>`<option value="${i}" ${i===S.r?'selected':''}>${x.n}</option>`).join('')}</select></div><div><span>Working for</span><b>${e(r.c)}</b></div></div>${rows}${fin}<p class="note">Scripted sample with made-up businesses. A real trial uses your own past work.</p>`;
}
const pick=i=>{S={r:i,g:[]};draw()};
$('card').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.g){S.g.push(+b.dataset.g);draw(true);const c=$('card');c.classList.remove('punch');void c.offsetWidth;c.classList.add('punch');(S.g.length===R[S.r].q.length?$('fin'):c.querySelector('[data-g]')).focus({preventScroll:true})}
  else{pick(+b.dataset.r);$('card').querySelector('[data-g]').focus({preventScroll:true});$('card').parentNode.scrollIntoView({block:'nearest'})}});
$('card').addEventListener('change',ev=>{if(ev.target.id==='role'){pick(+ev.target.value);$('role').focus({preventScroll:true})}});
$('ticks').innerHTML=Array.from({length:12},(_,i)=>`<line x1="60" y1="12" x2="60" y2="${i%3?17:22}" transform="rotate(${i*30} 60 60)"/>`).join('');
const tick=()=>{const d=new Date(),m=d.getMinutes();$('mm').setAttribute('transform',`rotate(${m*6} 60 60)`);$('hh').setAttribute('transform',`rotate(${(d.getHours()%12)*30+m/2} 60 60)`)};tick();setInterval(tick,15000);
draw();
}
