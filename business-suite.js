(() => {
"use strict";
const KEY="dealDhamakaAgentV2";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const id=()=>`bs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,9)}`;
const account=()=>document.getElementById("activeAccountSelect")?.value==="sd"?"sd":"ta";
const label=a=>a==="sd"?"SD":"TA";
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(_){return{};}};
const write=d=>{localStorage.setItem(KEY,JSON.stringify(d));window.dispatchEvent(new CustomEvent("deal-dhamaka-data-updated"));};
const rows=(d,type)=>Array.isArray(d.activity)?d.activity.filter(x=>x&&x.type===type):[];
const money=n=>"₹"+(Number(n)||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const today=()=>new Date().toISOString().slice(0,10);
const records=(d,type,a=account())=>rows(d,type).filter(x=>(x.accountId||"ta")===a&&!x.deletedAt);
function addActivity(type,data){
 const d=read(); d.activity=Array.isArray(d.activity)?d.activity:[];
 d.activity.push({id:id(),type,accountId:account(),time:Date.now(),createdAt:new Date().toISOString(),...data});
 write(d); render();
}
function updateActivity(recordId,patch){
 const d=read(); d.activity=(d.activity||[]).map(x=>x.id===recordId?{...x,...patch,updatedAt:new Date().toISOString()}:x);write(d);render();
}
function activeProducts(d){return (d.products||[]).filter(p=>p.dealStatus!=="deleted");}
function inventory(p,a){const q=p.accountQuantities||{};return Math.max(0,Number(q[a]??(a==="ta"?p.allottedQty:0))||0);}
function fmtDate(v){if(!v)return "—";try{return new Date(v).toLocaleDateString("en-IN");}catch(_){return v;}}
function render(){
 const host=$("businessSuiteApp");if(!host)return;
 const d=read(),a=account(),all=(d.activity||[]).filter(x=>!x.deletedAt),orders=records(d,"dd_order",a),followups=records(d,"dd_followup",a),transfers=records(d,"dd_stock_transfer",a),prices=records(d,"dd_price_history",a),contacts=(d.contacts||[]).filter(c=>(c.accountId||"ta")===a),products=activeProducts(d);
 const due=followups.filter(f=>f.status!=="Done"&&f.dueDate&&f.dueDate<=today()).length;
 const paid=orders.filter(o=>o.paymentStatus==="Paid").reduce((s,o)=>s+Number(o.amount||0),0);
 const pending=orders.filter(o=>o.paymentStatus!=="Paid"&&o.status!=="Cancelled").reduce((s,o)=>s+Number(o.amount||0),0);
 const combinedOrders=(d.activity||[]).filter(x=>x.type==="dd_order"&&!x.deletedAt);
 const combinedPaid=combinedOrders.filter(o=>o.paymentStatus==="Paid").reduce((s,o)=>s+Number(o.amount||0),0);
 const combinedPending=combinedOrders.filter(o=>o.paymentStatus!=="Paid"&&o.status!=="Cancelled").reduce((s,o)=>s+Number(o.amount||0),0);
 const combinedStock=products.reduce((s,p)=>s+inventory(p,"ta")+inventory(p,"sd"),0);
 const tab=host.dataset.tab||"overview";
 host.innerHTML=`
 <div class="bs-account-note">Working account: <b>${label(a)}</b> · Orders, follow-ups and movements are account-specific. Product catalogue is shared.</div>
 <div class="bs-tabs">
 ${[["overview","Overview"],["orders","Orders"],["customers","Customer intelligence"],["followups","Follow-ups"],["inventory","Inventory & transfers"],["insights","Combined insights"]].map(([k,v])=>`<button type="button" data-bs-tab="${k}" class="${tab===k?"active":""}">${v}</button>`).join("")}
 </div>
 <div class="bs-kpis">
 ${[[orders.length,"Orders"],[money(paid),"Paid value"],[money(pending),"Pending value"],[due,"Follow-ups due"]].map(([v,l])=>`<div class="bs-kpi"><strong>${esc(v)}</strong><small>${l}</small></div>`).join("")}
 </div>
 <div class="bs-panel">
 ${tab==="overview"?overview(d,a,orders,followups,transfers,combinedOrders,combinedPaid,combinedPending,combinedStock):
 tab==="orders"?ordersView(d,a,orders,contacts,products):
 tab==="customers"?customersView(d,a,contacts,orders):
 tab==="followups"?followupsView(followups,contacts):
 tab==="inventory"?inventoryView(d,a,products,transfers):
 insightsView(d,combinedOrders,combinedPaid,combinedPending,combinedStock)}
 </div>`;
 host.querySelectorAll("[data-bs-tab]").forEach(b=>b.onclick=()=>{host.dataset.tab=b.dataset.bsTab;render();});
 host.querySelector("#bsAddOrder")?.addEventListener("click",()=>addOrderForm(contacts,products));
 host.querySelector("#bsAddFollowup")?.addEventListener("click",()=>addFollowupForm(contacts));
 host.querySelector("#bsTransfer")?.addEventListener("click",()=>transferForm(products));
 host.querySelectorAll("[data-bs-status]").forEach(b=>b.onclick=()=>updateActivity(b.dataset.id,{status:b.dataset.bsStatus}));
 host.querySelectorAll("[data-bs-pay]").forEach(b=>b.onclick=()=>updateActivity(b.dataset.id,{paymentStatus:b.dataset.bsPay,paymentUpdatedAt:new Date().toISOString()}));
 host.querySelectorAll("[data-bs-done]").forEach(b=>b.onclick=()=>updateActivity(b.dataset.id,{status:"Done",completedAt:new Date().toISOString()}));
 host.querySelectorAll("[data-bs-price]").forEach(b=>b.onclick=()=>priceForm(b.dataset.product));
}
function overview(d,a,orders,followups,transfers,combinedOrders,combinedPaid,combinedPending,combinedStock){
 const open=orders.filter(o=>!["Paid","Cancelled"].includes(o.paymentStatus));
 const recent=orders.slice().sort((x,y)=>(y.time||0)-(x.time||0)).slice(0,5);
 return `<div class="bs-section-head"><h3>Account performance</h3><button class="primary" id="bsAddOrder">＋ Add order</button></div>
 <div class="bs-summary-grid"><div><small>Open orders</small><b>${open.length}</b></div><div><small>Follow-ups pending</small><b>${followups.filter(f=>f.status!=="Done").length}</b></div><div><small>Stock transfers</small><b>${transfers.length}</b></div></div>
 <h3>Recent orders</h3>${recent.length?recent.map(orderCard).join(""):`<p class="bs-empty">No orders recorded for ${label(a)} yet.</p>`}
 <h3>Combined business snapshot</h3><div class="bs-summary-grid"><div><small>TA + SD orders</small><b>${combinedOrders.length}</b></div><div><small>Combined paid</small><b>${money(combinedPaid)}</b></div><div><small>Combined pending</small><b>${money(combinedPending)}</b></div><div><small>Combined allocated stock</small><b>${combinedStock}</b></div></div>`;
}
function orderCard(o){
 return `<article class="bs-record"><div><b>${esc(o.contactName||"Customer")}</b><small>${esc(o.productName||"Product")} · ${fmtDate(o.orderDate)}</small></div><div class="bs-record-right"><b>${money(o.amount)}</b><small>${esc(o.status||"Ordered")} · ${esc(o.paymentStatus||"Pending")}</small></div>
 <div class="bs-actions"><button data-id="${esc(o.id)}" data-bs-status="Interested">Interested</button><button data-id="${esc(o.id)}" data-bs-status="Delivered">Mark delivered</button><button data-id="${esc(o.id)}" data-bs-status="Refunded">Refunded</button><button data-id="${esc(o.id)}" data-bs-pay="Paid">Mark paid</button><button data-id="${esc(o.id)}" data-bs-pay="Pending">Set pending</button><button data-id="${esc(o.id)}" data-bs-status="Cancelled">Cancel</button></div></article>`;
}
function ordersView(d,a,orders,contacts,products){
 return `<div class="bs-section-head"><h3>Order management</h3><button class="primary" id="bsAddOrder">＋ Add order</button></div>
 <p class="hint">Order status and payment status are separate. Shares do not become orders automatically.</p>
 ${orders.slice().sort((x,y)=>(y.time||0)-(x.time||0)).map(orderCard).join("")||`<p class="bs-empty">No ${label(a)} orders yet.</p>`}`;
}
function addOrderForm(contacts,products){
 const options=arr=>arr.map(x=>`<option value="${esc(x.id)}">${esc(x.name||x.brand||"")}</option>`).join("");
 const html=`<form id="bsOrderForm" class="bs-form"><label>Customer<select name="contactId" required><option value="">Select customer</option>${options(contacts)}</select></label>
 <label>Product<select name="productId" required><option value="">Select product</option>${options(products)}</select></label>
 <label>Quantity<input name="quantity" type="number" min="0.01" step="0.01" value="1" required></label>
 <label>Order amount (₹)<input name="amount" type="number" min="0" step="0.01" required></label>
 <label>Order date<input name="orderDate" type="date" value="${today()}" required></label>
 <label>Status<select name="status"><option>Ordered</option><option>Delivered</option><option>Cancelled</option><option>Refunded</option></select></label>
 <label>Payment status<select name="paymentStatus"><option>Pending</option><option>Paid</option></select></label></form>`;
 modal("Add order",html,fd=>{
 const c=contacts.find(x=>String(x.id)===fd.get("contactId")),p=products.find(x=>String(x.id)===fd.get("productId"));
 if(!c||!p)throw new Error("Select a valid customer and product.");
 addActivity("dd_order",{contactId:c.id,contactName:c.name,productId:p.id,productName:p.name||p.brand,quantity:Number(fd.get("quantity")),amount:Number(fd.get("amount")),orderDate:fd.get("orderDate"),status:fd.get("status"),paymentStatus:fd.get("paymentStatus")});
 });
}
function customersView(d,a,contacts,orders){
 return `<h3>Customer intelligence · ${label(a)}</h3><p class="hint">Customer metrics are derived from confirmed order records.</p>
 ${contacts.map(c=>{const os=orders.filter(o=>String(o.contactId)===String(c.id));const val=os.reduce((s,o)=>s+Number(o.amount||0),0);const outstanding=os.filter(o=>o.paymentStatus!=="Paid"&&o.status!=="Cancelled").reduce((s,o)=>s+Number(o.amount||0),0);
 return `<article class="bs-record"><div><b>${esc(c.name)}</b><small>${esc(c.phone||"")} · ${os.length} orders</small></div><div class="bs-record-right"><b>${money(val)}</b><small>${money(outstanding)} outstanding</small></div></article>`;}).join("")||`<p class="bs-empty">No contacts in this workspace.</p>`}`;
}
function followupsView(followups,contacts){
 return `<div class="bs-section-head"><h3>Follow-up command centre</h3><button class="primary" id="bsAddFollowup">＋ Add follow-up</button></div>
 ${followups.slice().sort((a,b)=>String(a.dueDate).localeCompare(String(b.dueDate))).map(f=>`<article class="bs-record"><div><b>${esc(f.contactName||"Customer")}</b><small>${esc(f.note||"Follow up")} · Due ${fmtDate(f.dueDate)}</small></div><div class="bs-record-right"><small>${esc(f.status||"Pending")}</small><button data-id="${esc(f.id)}" data-bs-done>Mark done</button></div></article>`).join("")||`<p class="bs-empty">No follow-ups yet.</p>`}`;
}
function addFollowupForm(contacts){
 const html=`<form class="bs-form"><label>Customer<select name="contactId" required><option value="">Select customer</option>${contacts.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</select></label><label>Follow-up date<input name="dueDate" type="date" value="${today()}" required></label><label>Reason / note<input name="note" required placeholder="Check order status, payment, interest..."></label></form>`;
 modal("Add follow-up",html,fd=>{const c=contacts.find(x=>String(x.id)===fd.get("contactId"));if(!c)throw new Error("Select a customer.");addActivity("dd_followup",{contactId:c.id,contactName:c.name,dueDate:fd.get("dueDate"),note:fd.get("note"),status:"Pending"});});
}
function inventoryView(d,a,products,transfers){
 return `<div class="bs-section-head"><h3>Inventory intelligence</h3><button class="primary" id="bsTransfer">⇄ Transfer stock</button></div>
 ${products.map(p=>{const q=p.accountQuantities||{},ta=inventory(p,"ta"),sd=inventory(p,"sd"),mine=inventory(p,a);return `<article class="bs-record"><div><b>${esc(p.brand||p.name)}</b><small>${esc(p.name||p.productType||"Product")} · ${money(p.price)}</small></div><div class="bs-record-right"><b>${mine} available allocation</b><small>TA ${ta} · SD ${sd} · Total ${ta+sd}</small><button data-bs-price data-product="${esc(p.id)}">Update price</button></div></article>`;}).join("")}
 <h3>Recent stock transfers</h3>${transfers.slice(-10).reverse().map(t=>`<article class="bs-record"><div><b>${esc(t.productName)}</b><small>${label(t.fromAccount)} → ${label(t.toAccount)}</small></div><div class="bs-record-right"><b>${esc(t.quantity)}</b><small>${fmtDate(t.time)}</small></div></article>`).join("")||`<p class="bs-empty">No transfers recorded.</p>`}
 <h3>Recent price changes</h3>${prices.slice(-10).reverse().map(x=>`<article class="bs-record"><div><b>${esc(x.productName)}</b><small>${money(x.oldPrice)} → ${money(x.newPrice)}</small></div><div class="bs-record-right"><small>${fmtDate(x.time)}</small></div></article>`).join("")||`<p class="bs-empty">No price changes recorded.</p>`}`;
}
function transferForm(products){
 const html=`<form class="bs-form"><label>Product<select name="productId" required><option value="">Select product</option>${products.map(p=>`<option value="${esc(p.id)}">${esc(p.brand||p.name)}</option>`).join("")}</select></label><label>From account<select name="fromAccount"><option value="ta">TA</option><option value="sd">SD</option></select></label><label>To account<select name="toAccount"><option value="sd">SD</option><option value="ta">TA</option></select></label><label>Quantity<input name="quantity" type="number" min="0.01" step="0.01" required></label><label>Note<input name="note" placeholder="Optional transfer note"></label></form>`;
 modal("Transfer stock between accounts",html,fd=>{
 const d=read(),p=(d.products||[]).find(x=>String(x.id)===fd.get("productId")),from=fd.get("fromAccount"),to=fd.get("toAccount"),qty=Number(fd.get("quantity"));
 if(!p||from===to||!Number.isFinite(qty)||qty<=0)throw new Error("Check product, accounts and quantity.");
 p.accountQuantities=p.accountQuantities||{ta:Number(p.allottedQty)||0,sd:0};
 if(inventory(p,from)<qty)throw new Error("Insufficient allocated quantity in source account.");
 p.accountQuantities[from]=inventory(p,from)-qty;p.accountQuantities[to]=inventory(p,to)+qty;p.allottedQty=p.accountQuantities.ta;
 d.activity=d.activity||[];d.activity.push({id:id(),type:"dd_stock_transfer",accountId:account(),fromAccount:from,toAccount:to,productId:p.id,productName:p.brand||p.name,quantity:qty,note:fd.get("note"),time:Date.now()});
 write(d);
 });
}
function priceForm(productId){
 const d=read(),p=(d.products||[]).find(x=>String(x.id)===String(productId));if(!p)return;
 const html=`<form class="bs-form"><label>New price (₹)<input name="price" type="number" min="0" step="0.01" value="${esc(p.price||"")}" required></label><label>Reason<input name="note" placeholder="Optional"></label></form>`;
 modal("Update product price",html,fd=>{const old=Number(p.price)||0,next=Number(fd.get("price"));if(next<0)throw new Error("Price cannot be negative.");addActivity("dd_price_history",{productId:p.id,productName:p.brand||p.name,oldPrice:old,newPrice:next,note:fd.get("note")});p.price=next;const latest=read();latest.products=(latest.products||[]).map(x=>String(x.id)===String(p.id)?{...x,price:next}:x);write(latest);});
}
function insightsView(d,orders,paid,pending,stock){
 const accounts=["ta","sd"].map(a=>{const os=orders.filter(o=>(o.accountId||"ta")===a);return {a,orders:os.length,paid:os.filter(o=>o.paymentStatus==="Paid").reduce((s,o)=>s+Number(o.amount||0),0),pending:os.filter(o=>o.paymentStatus!=="Paid"&&o.status!=="Cancelled").reduce((s,o)=>s+Number(o.amount||0),0)};});
 const brands={};(d.products||[]).forEach(p=>{const b=p.brand||p.name||"Unbranded";brands[b]=(brands[b]||0)+inventory(p,"ta")+inventory(p,"sd");});
 return `<h3>Combined TA + SD intelligence</h3><div class="bs-summary-grid"><div><small>Combined orders</small><b>${orders.length}</b></div><div><small>Paid</small><b>${money(paid)}</b></div><div><small>Outstanding</small><b>${money(pending)}</b></div><div><small>Allocated stock</small><b>${stock}</b></div></div>
 <h3>Account comparison</h3>${accounts.map(x=>`<article class="bs-record"><div><b>${label(x.a)}</b><small>${x.orders} orders</small></div><div class="bs-record-right"><b>${money(x.paid)} paid</b><small>${money(x.pending)} pending</small></div></article>`).join("")}
 <h3>Brand inventory</h3>${Object.entries(brands).sort((a,b)=>b[1]-a[1]).map(([b,q])=>`<article class="bs-record"><b>${esc(b)}</b><strong>${q} allocated</strong></article>`).join("")||`<p class="bs-empty">No product catalogue records.</p>`}
 <p class="hint">Combined figures are calculated from TA and SD records; they do not merge or modify account data.</p>`;
}
function modal(title,formHtml,submit){
 const host=document.createElement("div");host.className="bs-modal-backdrop";host.innerHTML=`<div class="bs-modal"><div class="bs-section-head"><h3>${esc(title)}</h3><button type="button" data-close>✕</button></div>${formHtml}<div class="bs-actions"><button type="button" data-close>Cancel</button><button type="button" class="primary" data-save>Save</button></div></div>`;
 document.body.appendChild(host);host.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>host.remove());
 host.querySelector("[data-save]").onclick=()=>{try{const fd=new FormData(host.querySelector("form"));submit(fd);host.remove();render();}catch(e){alert(e.message||"Unable to save.");}};
}
window.renderBusinessSuite=render;
document.addEventListener("DOMContentLoaded",()=>{
 const host=$("businessSuiteApp");if(host)host.dataset.tab="overview";
 document.querySelectorAll('[data-page="business-suite"]').forEach(b=>b.addEventListener("click",()=>setTimeout(render,0)));
 document.getElementById("activeAccountSelect")?.addEventListener("change",()=>setTimeout(render,0));
 window.addEventListener("deal-dhamaka-account-changed",render);
 window.addEventListener("deal-dhamaka-data-updated",()=>{if(document.getElementById("business-suite")?.classList.contains("active"))render();});
 render();
});
})();