(function(){
'use strict';
const home=document.getElementById('dashboard'),shell=home?.querySelector('.dashboard-shell');if(!shell)return;
const top=document.createElement('div');top.id='cred';
const more=document.createElement('details');more.id='more-insights';more.innerHTML='<summary>Charts, deals and follow-ups</summary>';
[...shell.children].forEach(c=>more.appendChild(c));shell.append(top,more);
const row=(go,t,s,n)=>'<button type="button" class="r" data-cred="'+go+'"><span>'+t+'<small>'+s+'</small></span><em>'+n+'</em></button>';
let last='';
function render(){
  if(!window.ddInsights||document.hidden)return;
  let d={};try{d=JSON.parse(localStorage.getItem('dealDhamakaAgentV2')||'{}');}catch(_){}
  const pay=(d.activity||[]).filter(a=>a&&a.type==='dd_payment'&&a.payment&&a.payment.status==='Pending').map(a=>a.payment);
  const i=window.ddInsights({products:d.products||[],shares:d.shares||[]},Date.now());
  const sum=Math.round(pay.reduce((t,x)=>t+(Number(x.amount)||0),0));
  const html='<div class="big">Pending product amount<b>₹'+sum.toLocaleString('en-IN')+'</b>'+pay.length+' payment lines</div><button type="button" class="cta" data-cred="payments">Review payments</button>'+
    row('follow','Follow-ups','Orders pending 2+ days',i.pending.length)+row('products','Deals ending','Within 3 days or overdue',i.ending.length)+row('products','Low stock','2 units or fewer',i.low.length);
  if(html!==last){last=html;top.innerHTML=html;}
}
top.addEventListener('click',e=>{const b=e.target.closest('[data-cred]');if(!b)return;
  if(b.dataset.cred==='follow'){more.open=true;document.getElementById('actionCenter')?.scrollIntoView();}else window.showPage(b.dataset.cred);});
render();setInterval(render,1500);
})();
