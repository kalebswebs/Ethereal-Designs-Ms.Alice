fetch("data/products.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{
 if(!d||!Array.isArray(d.portfolio))return;
 $("#gal").innerHTML=d.portfolio.map(fig).join("");
}).catch(e=>console.error(e));

const openCollection=cats.onclick;
cats.onclick=e=>{
 const b=e.target.closest(".cat");if(!b)return;
 openCollection(e);
 const list=live().filter(p=>p.cat===b.dataset.c);
 document.querySelectorAll("#products .prod").forEach((card,i)=>{
  const p=list[i];
  if(p.video){const v=document.createElement("video");
   v.className="img";v.controls=true;v.playsInline=true;v.src=p.video+"#t=0.1";
   v.style.cssText="width:100%;object-fit:cover";card.querySelector(".img").replaceWith(v)}
  if(p.price===""||p.price===undefined)card.querySelectorAll(".price,.left,.tag,button").forEach(x=>x.remove());
 });
};
