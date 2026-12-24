/* Loads after script.js: shows the videos and photos added in the back office. */
fetch("data/products.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{
 if(!d||!Array.isArray(d.portfolio))return;
 $("#gal").innerHTML=d.portfolio.map(fig).join("");
 const photos=d.portfolio.filter(p=>!p.video),feat=photos.filter(p=>p.feature);
 $("#feat").innerHTML=(feat.length?feat:photos.slice(0,3)).map(fig).join("");
}).catch(()=>{});

const openCollection=cats.onclick;
cats.onclick=e=>{
 const b=e.target.closest(".cat");if(!b)return;
 openCollection(e);
 const list=live().filter(p=>p.cat===b.dataset.c);
 document.querySelectorAll("#products .prod").forEach((card,i)=>{
  const p=list[i];
  if(p.video){const v=document.createElement("video");
   v.className="img";v.controls=true;v.playsInline=true;v.preload="metadata";v.src=p.video+"#t=0.1";
   v.style.cssText="width:100%;object-fit:cover";card.querySelector(".img").replaceWith(v)}
  if(p.price===""||p.price===undefined)card.querySelectorAll(".price,.left,.tag,button").forEach(x=>x.remove());
 });
};