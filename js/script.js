/* ========== EDIT THIS SECTION ========== */
const CONFIG = {
  email: "hello@yourdomain.com",          //  business email
  formEndpoint: "",                         // Formspree URL (e.g. https://formspree.io/f/xxxx). Blank = opens an email instead
  consultPayLink: "",                       // Stripe/Square payment link for the $50 consultation
  consultSlots: ["10:00 AM","12:00 PM","2:00 PM","4:00 PM"],
  consultDays: [1,2,3,4,5,6],               // 0=Sun ... 6=Sat
  consultBlocked: [],                       // dates you are unavailable: "2026-12-24"
  rentalBlocked: [],                        // dates already rented out: "2026-12-12"
  prices: {Rwandan:{g:65,b:70}, Burundian:{g:75,b:80}}
};
/* Products. inStock:false shows "Out of stock". image: "images/dress1.jpg". payLink: Stripe/Square payment link (can collect shipping) */
const PRODUCTS = [
  {name:"Sample item one", price:120, inStock:true,  image:"", payLink:""},
  {name:"Sample item two", price:95,  inStock:true,  image:"", payLink:""},
  {name:"Sample item three", price:150, inStock:false, image:"", payLink:""}
];
/* ====================================== */

const $=(s,r=document)=>r.querySelector(s);
const toast=m=>{const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",5000)};
$("#mailbtn").href="mailto:"+CONFIG.email;

// Shop
$("#products").innerHTML=PRODUCTS.map((p,i)=>`<article class="card prod">
 <div class="img" style="${p.image?`background-image:url('${p.image}')`:''}">${p.image?'':'Photo coming soon'}</div>
 <div class="body"><h3>${p.name}</h3><span class="price">$${p.price}</span>
 ${p.inStock?'':'<span class="tag">Out of stock</span>'}
 <button class="btn" data-i="${i}" ${p.inStock?'':'disabled'}>${p.inStock?'Buy now':'Sold out'}</button></div></article>`).join("");
$("#products").addEventListener("click",e=>{
 const b=e.target.closest("button[data-i]");if(!b)return;
 const p=PRODUCTS[b.dataset.i];
 if(p.payLink)location.href=p.payLink;else toast("Checkout is not connected yet. Add a payment link in CONFIG.");
});

// Tabs
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{
 document.querySelectorAll(".tab").forEach(x=>x.setAttribute("aria-selected",x===t));
 $("#p-consult").hidden=t.dataset.t!=="consult";$("#p-rental").hidden=t.dataset.t!=="rental";
});

// Calendar
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function calendar(el,{blocked,days,onPick}){
 let view=new Date();view.setDate(1);let sel=null;const today=new Date();today.setHours(0,0,0,0);
 function draw(){
  const y=view.getFullYear(),m=view.getMonth(),first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate();
  let h=`<div class="cal-h"><button type="button" aria-label="Previous month" data-n="-1">‹</button><span>${view.toLocaleString("en",{month:"long",year:"numeric"})}</span><button type="button" aria-label="Next month" data-n="1">›</button></div><div class="days">`;
  "SMTWTFS".split("").forEach(d=>h+=`<b>${d}</b>`);
  for(let i=0;i<first;i++)h+="<span></span>";
  for(let d=1;d<=n;d++){const dt=new Date(y,m,d),k=iso(dt);
   const off=dt<=today||blocked.includes(k)||!days.includes(dt.getDay());
   h+=`<button type="button" class="d${k===sel?' sel':''}" data-k="${k}" ${off?'disabled':''}>${d}</button>`}
  el.innerHTML=h+"</div>";
 }
 el.onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.n){view.setMonth(view.getMonth()+ +b.dataset.n);draw()}
  else if(b.dataset.k){sel=b.dataset.k;draw();onPick(sel)}};
 draw();
}
const fmt=k=>new Date(k+"T12:00").toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric",year:"numeric"});

// Send request (Formspree or email fallback)
async function send(subject,data){
 const body=Object.entries(data).map(([k,v])=>k+": "+v).join("\n");
 if(CONFIG.formEndpoint){
  try{const r=await fetch(CONFIG.formEndpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({subject,...data})});
   if(r.ok)return true}catch(e){}
  toast("Could not send. Please email me directly.");return false}
 location.href="mailto:"+CONFIG.email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);return true;
}

// Consultation
let cDate=null,cSlot=null;
$("#slots-consult").innerHTML=CONFIG.consultSlots.map(s=>`<button type="button" class="slot" aria-pressed="false">${s}</button>`).join("");
const cSum=()=>$("#s-consult").textContent=cDate&&cSlot?`${fmt(cDate)} at ${cSlot}. Fee: $50.`:cDate?"Now pick a time.":"Pick a date and time to continue.";
calendar($("#cal-consult"),{blocked:CONFIG.consultBlocked,days:CONFIG.consultDays,onPick:k=>{cDate=k;cSum()}});
$("#slots-consult").onclick=e=>{const b=e.target.closest(".slot");if(!b)return;
 document.querySelectorAll(".slot").forEach(x=>x.setAttribute("aria-pressed",x===b));cSlot=b.textContent;cSum()};
$("#f-consult").onsubmit=async e=>{e.preventDefault();
 if(!cDate||!cSlot)return toast("Please choose a date and a time.");
 const ok=await send("Consultation request",{Type:$("#c-type").value,Name:$("#c-name").value,Email:$("#c-email").value,Date:cDate,Time:cSlot,Notes:$("#c-notes").value});
 if(ok&&CONFIG.consultPayLink)setTimeout(()=>location.href=CONFIG.consultPayLink,800);
 else if(ok)toast("Request sent. I will send your $50 invoice by email.")};

// Rental
let rDate=null;
const rSum=()=>{const s=$("#r-style").value,r=$("#r-role").value,q=Math.max(1,+$("#r-qty").value||1),p=CONFIG.prices[s][r];
 $("#s-rental").textContent=rDate?`${fmt(rDate)}. ${q} × $${p} = $${p*q} total.`:"Pick your event date to continue."};
calendar($("#cal-rental"),{blocked:CONFIG.rentalBlocked,days:[0,1,2,3,4,5,6],onPick:k=>{rDate=k;rSum()}});
["r-style","r-role","r-qty"].forEach(i=>$("#"+i).oninput=rSum);
$("#f-rental").onsubmit=async e=>{e.preventDefault();
 if(!rDate)return toast("Please choose your event date.");
 const ok=await send("Outfit rental request",{Style:$("#r-style").value,For:$("#r-role").selectedOptions[0].text,Quantity:$("#r-qty").value,Name:$("#r-name").value,Email:$("#r-email").value,"Event date":rDate,Total:$("#s-rental").textContent});
 if(ok&&CONFIG.formEndpoint)toast("Request sent. I will confirm and invoice you by email.")};

// ===== Polish layer =====
(()=>{
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
// headline: words rise in one by one
const h1=$(".hero h1");let n=0;
h1.innerHTML=h1.textContent.trim().split(" ").map(w=>`<span class="w" style="--i:${n++}">${w}</span>`).join(" ");
// scroll progress bar + header state
const hd=$("header"),bar=document.createElement("div");bar.id="bar";document.body.prepend(bar);
const onS=()=>{const m=document.documentElement.scrollHeight-innerHeight;hd.classList.toggle("s",scrollY>20);bar.style.transform=`scaleX(${m>0?scrollY/m:0})`};
addEventListener("scroll",onS,{passive:true});onS();
// hero pattern tilts toward the cursor
const pt=$(".pattern"),hero=$(".hero");
if(!rm&&matchMedia("(hover:hover)").matches){
 hero.addEventListener("mousemove",e=>{const r=pt.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;pt.style.setProperty("--ry",(x*14).toFixed(1)+"deg");pt.style.setProperty("--rx",(-y*14).toFixed(1)+"deg")});
 hero.addEventListener("mouseleave",()=>{pt.style.setProperty("--ry","0deg");pt.style.setProperty("--rx","0deg")});
}
// content eases in as you scroll
if(!rm&&"IntersectionObserver" in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);t.classList.add("in");setTimeout(()=>{t.classList.remove("rv","in");t.style.transitionDelay=""},1600)}),{threshold:.12});
 document.querySelectorAll("section h2,section .lead,.card,.cal,table,#contact .btn").forEach(el=>{
  el.style.transitionDelay=Math.min([...el.parentElement.children].indexOf(el),5)*90+"ms";el.classList.add("rv");io.observe(el)});
}
})();