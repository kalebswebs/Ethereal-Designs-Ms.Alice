/* ========== EDIT THIS SECTION ========== */
const CONFIG = {
  email: "TBD",                             // business email, e.g. hello@yourdomain.com (leave "TBD" until ready)
  instagram: "ethereal._designs_",
  tiktok: "ethereal._designs_",
  video: "",                                // your own video: "videos/intro.mp4" (blank = no video section)
  videoPoster: "",                          // optional cover image for the video
  youtubeId: "",                            // OR a YouTube video ID (use this for big videos)
  founderPhoto: "",                         // optional: "images/alice.jpg" (blank = shows the logo)
  formEndpoint: "",                         // Formspree URL (https://formspree.io/f/xxxx). Blank = opens an email instead. Rental orders and reviews arrive here.
  consultPayLink: "",                       // Stripe/Square payment link for the $50 consultation
  reviewLink: "",                           // optional: your Google reviews link (shows a "Review us on Google" button)
  consultSlots: ["10:00 AM","12:00 PM","2:00 PM","4:00 PM"],
  consultDays: [1,2,3,4,5,6],               // 0=Sun ... 6=Sat
  consultBlocked: [],                       // dates you are unavailable: "2026-12-24"
  rentalBlocked: [],                        // dates already rented out: "2026-12-12"
  // Rental outfits. group "g" = groomsmen, "b" = groom / best man. image: optional photo, e.g. "images/rent/rw-groomsmen.jpg"
  rentals: [
    {id:"rw-g", group:"g", name:"Rwandan groomsmen outfit", price:65, image:""},
    {id:"bu-g", group:"g", name:"Burundian groomsmen outfit", price:75, image:""},
    {id:"rw-b", group:"b", name:"Rwandan groom / best man outfit", price:70, image:""},
    {id:"bu-b", group:"b", name:"Burundian groom / best man outfit", price:80, image:""}
  ]
};
/* Shop collections. image = optional cover photo (blank = uses the first product photo). */
const CATS = [
  {id:"bridal", name:"Bridal Collection", image:""},
  {id:"guest",  name:"Bridesmaids / Guest", image:""},
  {id:"men",    name:"Men's Traditional Wear", image:""},
  {id:"acc",    name:"Accessories", image:""}
];
/* Products. cat = one of the ids above. details = the bullet list shown under "Details" (fabric, what is included, sizing, care...).
   inStock:false shows "Out of stock". pos = which part of the photo to keep, e.g. "center top". payLink = Stripe/Square payment link (can collect shipping). */
const PRODUCTS = [
  {cat:"bridal", name:"Sample bridal set", price:350, inStock:true, pos:"center top", image:"images/shop/champagne-gold-set.jpg", details:["Fabric: add here","Includes: add here","Sizing: add here"], payLink:""},
  {cat:"guest", name:"Sample guest set", price:120, inStock:true, pos:"center", image:"images/shop/royal-blue-set.jpg", details:["Fabric: add here","Includes: add here","Sizing: add here"], payLink:""},
  {cat:"men", name:"Sample men's set", price:150, inStock:true, pos:"center top", image:"images/shop/white-gold-set.jpg", details:["Fabric: add here","Includes: add here","Sizing: add here"], payLink:""}
];
/* Reviews you have approved. Add one per line: {name:"Name", stars:5, text:"Their words"} */
const REVIEWS = [];
/* ====================================== */

const $=(s,r=document)=>r.querySelector(s);
const toast=m=>{const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",5000)};
const hasEmail=CONFIG.email&&CONFIG.email!=="TBD";
const mail=$("#mailbtn");
if(mail){mail.href=hasEmail?"mailto:"+CONFIG.email:"#";
 if(!hasEmail)mail.onclick=e=>{e.preventDefault();toast("Email is coming soon. Please message me on Instagram or TikTok.")}}
const igUrl="https://www.instagram.com/"+CONFIG.instagram, ttUrl="https://www.tiktok.com/@"+CONFIG.tiktok;
["#igbtn","#ig2"].forEach(s=>{const e=$(s);if(e)e.href=igUrl});["#ttbtn","#tt2"].forEach(s=>{const e=$(s);if(e)e.href=ttUrl});
const fi=$("#founder-img");
if(CONFIG.founderPhoto&&fi){fi.src=CONFIG.founderPhoto;fi.alt="Alice Innocent, founder of Ethereal Designs"}

// Video (shows on Home only when a video is set)
if((CONFIG.video||CONFIG.youtubeId)&&$("#frame")&&$("#film")){
 $("#frame").innerHTML=CONFIG.video
  ?`<video controls playsinline preload="metadata"${CONFIG.videoPoster?` poster="${CONFIG.videoPoster}"`:""} src="${CONFIG.video}"></video>`
  :`<iframe src="https://www.youtube-nocookie.com/embed/${CONFIG.youtubeId}" title="Ethereal Designs video" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
 $("#film").hidden=false;
}
// Floating logo tilts toward the cursor
(()=>{const hero=$(".hero"),img=$(".hero-logo img");
 if(!hero||!img||matchMedia("(prefers-reduced-motion:reduce)").matches||!matchMedia("(hover:hover)").matches)return;
 hero.addEventListener("mousemove",e=>{const r=img.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  img.style.setProperty("--ry",(x*16).toFixed(1)+"deg");img.style.setProperty("--rx",(-y*16).toFixed(1)+"deg")});
 hero.addEventListener("mouseleave",()=>{img.style.setProperty("--ry","0deg");img.style.setProperty("--rx","0deg")});
})();

// ===== Tabs: clicking a tab shows only that page =====
const PAGES=["home","shop","services","rent","reviews","book","contact"];
function showPage(){
 let id=location.hash.slice(1);if(!PAGES.includes(id))id="home";
 PAGES.forEach(p=>$("#"+p).classList.toggle("on",p===id));
 document.querySelectorAll("#tabs a").forEach(a=>a.toggleAttribute("aria-current",a.getAttribute("href")==="#"+id));
 document.querySelectorAll("#tabs a[aria-current]").forEach(a=>a.setAttribute("aria-current","page"));
 document.title=(id==="home"?"":$("#"+id+" h2").textContent+" | ")+"Ethereal Designs";
 scrollTo({top:0,behavior:"instant"});
}
addEventListener("hashchange",showPage);showPage();

// ===== Shop: collections, then products with details =====
const cats=$("#cats"),cv=$("#catview");
const catImg=c=>c.image||(PRODUCTS.find(p=>p.cat===c.id&&p.image)||{}).image||"";
cats.innerHTML=CATS.map(c=>{const im=catImg(c);return `<button type="button" class="cat" data-c="${c.id}"><span class="img"${im?` style="background-image:url('${im}')"`:""}></span>${c.name}</button>`}).join("");
const prodHtml=p=>`<article class="card prod">
 <div class="img" role="img" aria-label="${p.name}" style="${p.image?`background-image:url('${p.image}');background-position:${p.pos||'center'}`:''}">${p.image?'':'Photo coming soon'}</div>
 <div class="body"><h3>${p.name}</h3><span class="price">$${p.price}</span>
 ${p.details&&p.details.length?`<details><summary>Details</summary><ul>${p.details.map(d=>`<li>${d}</li>`).join("")}</ul></details>`:""}
 ${p.inStock?'':'<span class="tag">Out of stock</span>'}
 <button class="btn" data-i="${PRODUCTS.indexOf(p)}" ${p.inStock?'':'disabled'}>${p.inStock?'Buy now':'Sold out'}</button></div></article>`;
cats.onclick=e=>{const b=e.target.closest(".cat");if(!b)return;
 const c=CATS.find(x=>x.id===b.dataset.c),list=PRODUCTS.filter(p=>p.cat===c.id);
 $("#cattitle").textContent=c.name;
 $("#products").innerHTML=list.length?list.map(prodHtml).join(""):'<p class="lead">This collection is coming soon.</p>';
 cats.hidden=true;cv.hidden=false;scrollTo({top:0,behavior:"instant"})};
$("#catback").onclick=()=>{cv.hidden=true;cats.hidden=false};
$("#products").addEventListener("click",e=>{
 const b=e.target.closest("button[data-i]");if(!b)return;
 const p=PRODUCTS[b.dataset.i];
 if(p.payLink)location.href=p.payLink;else toast("Checkout is not connected yet. Add a payment link in CONFIG.");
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

// Send a request (Formspree or email fallback)
async function send(subject,data){
 const body=Object.entries(data).map(([k,v])=>k+": "+v).join("\n");
 if(CONFIG.formEndpoint){
  try{const r=await fetch(CONFIG.formEndpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({subject,...data})});
   if(r.ok)return true}catch(e){}
  toast("Could not send. Please message me on Instagram or TikTok.");return false}
 if(!hasEmail){toast("Orders and messages are not connected yet. Please message me on Instagram or TikTok.");return false}
 location.href="mailto:"+CONFIG.email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);return true;
}

// ===== Consultation =====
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

// ===== Rental: one order with groomsmen + groom / best man outfits =====
const qty={},GROUPS={g:"Groomsmen outfits",b:"Groom / best man outfit"};let rDate=null;
CONFIG.rentals.forEach(r=>qty[r.id]=0);
$("#rental-items").innerHTML=["g","b"].map(g=>`<h3 class="rgh">${GROUPS[g]}</h3>`+CONFIG.rentals.filter(r=>r.group===g).map(r=>
 `<div class="rrow"><div class="rimg"${r.image?` style="background-image:url('${r.image}')"`:""}></div>
  <div class="rname"><b>${r.name}</b><span>$${r.price} each</span></div>
  <div class="step"><button type="button" aria-label="Fewer: ${r.name}" data-r="${r.id}" data-d="-1">−</button><output id="q-${r.id}">0</output><button type="button" aria-label="More: ${r.name}" data-r="${r.id}" data-d="1">+</button></div></div>`).join("")).join("");
const rLines=()=>CONFIG.rentals.filter(r=>qty[r.id]>0);
const rTotal=()=>rLines().reduce((s,r)=>s+r.price*qty[r.id],0);
function rSum(){const l=rLines();
 $("#s-rental").innerHTML=l.length?l.map(r=>`${qty[r.id]} × ${r.name}: $${r.price*qty[r.id]}`).join("<br>")+`<br><b>Total if approved: $${rTotal()}</b><br>`+(rDate?`Event date: ${fmt(rDate)}`:"Now pick your event date."):"Choose your outfits and amounts to begin."}
$("#rental-items").onclick=e=>{const b=e.target.closest("button[data-r]");if(!b)return;
 const id=b.dataset.r;qty[id]=Math.max(0,Math.min(50,qty[id]+ +b.dataset.d));$("#q-"+id).textContent=qty[id];rSum()};
calendar($("#cal-rental"),{blocked:CONFIG.rentalBlocked,days:[0,1,2,3,4,5,6],onPick:k=>{rDate=k;rSum()}});
$("#f-rental").onsubmit=async e=>{e.preventDefault();
 const l=rLines();
 if(!l.length)return toast("Please choose at least one outfit.");
 if(!rDate)return toast("Please choose your event date.");
 const ok=await send("Outfit rental order",{Order:l.map(r=>qty[r.id]+" x "+r.name+" ($"+r.price+" each)").join("; "),Total:"$"+rTotal(),"Event date":rDate,Name:$("#r-name").value,Email:$("#r-email").value,Phone:$("#r-phone").value,Notes:$("#r-notes").value});
 if(ok&&CONFIG.formEndpoint)toast("Order received. I will email you once it is approved, with your payment link.")};

// ===== Reviews =====
$("#revlist").innerHTML=REVIEWS.length?REVIEWS.map(r=>`<figure class="card rev"><div class="stars" role="img" aria-label="${r.stars} out of 5 stars">${"★".repeat(r.stars)}${"☆".repeat(5-r.stars)}</div><blockquote>${r.text}</blockquote><figcaption>${r.name}</figcaption></figure>`).join(""):'<p class="lead">Reviews will appear here soon.</p>';
if(CONFIG.reviewLink){const a=$("#revlink");a.href=CONFIG.reviewLink;a.hidden=false}
$("#f-review").onsubmit=async e=>{e.preventDefault();
 const ok=await send("New review",{Name:$("#v-name").value,Rating:$("#v-stars").value+" stars",Review:$("#v-text").value});
 if(ok&&CONFIG.formEndpoint){toast("Thank you! Your review will appear after I read it.");e.target.reset()}};