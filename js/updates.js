/* Upload forms under each service, plus the shipping address on rental orders. */
document.querySelectorAll(".svc-body").forEach((box,i)=>{
 const quote=box.hasAttribute("data-quote"),title=box.parentElement.querySelector("summary").textContent;
 const f=document.createElement("form");
 f.innerHTML=`<label>Your name<input name="Name" required></label><label>Email<input name="email" type="email" required></label>
 <label>${quote?"Your vision: colors, fabrics and details":"Notes (optional)"}<textarea name="Notes" rows="3" ${quote?"required":""}></textarea></label>
 <label>Upload pictures<input name="pictures" type="file" accept="image/*" multiple></label>
 <button class="btn" type="submit">${quote?"Request a Quote":"Send my pictures"}</button>${quote?'<p class="note">Requesting a quote is free.</p>':""}`;
 box.appendChild(f);
 f.onsubmit=async e=>{e.preventDefault();
  const data=new FormData(f),subject=(quote?"Quote request: ":"Pictures for: ")+title;data.append("subject",subject);
  if(CONFIG.formEndpoint){
   try{const r=await fetch(CONFIG.formEndpoint,{method:"POST",headers:{Accept:"application/json"},body:data});
    if(r.ok){f.reset();return toast("Sent! I will be in touch by email.")}}catch(x){}
   return toast("Could not send. Please message me your pictures on Instagram or TikTok.")}
  if(f.elements.pictures.files.length)return toast("Picture uploads are not connected yet. Please send them on Instagram or TikTok.");
  send(subject,{Name:data.get("Name"),Email:data.get("email"),Notes:data.get("Notes")})};
});
$("#f-rental").onsubmit=async e=>{e.preventDefault();
 const l=rLines(),extra=$("#r-extra").value.trim();
 if(!l.length&&!extra)return toast("Please choose at least one outfit.");
 if(!rDate)return toast("Please choose your event date.");
 const ok=await send("Outfit rental order",{Order:l.map(r=>qty[r.id]+" x "+r.label+" ($"+r.price+" each)").join("; ")||"(none)",Total:"$"+rTotal()+" plus shipping","Extra outfits requested":extra||"none","Event date":rDate,Name:$("#r-name").value,Email:$("#r-email").value,Phone:$("#r-phone").value,"Shipping address":$("#r-address").value,Notes:$("#r-notes").value});
 if(ok&&CONFIG.formEndpoint)toast("Order received. I will email you once it is approved, with your payment link.")};
const share=document.createElement("div");
share.className="sharebox";
share.innerHTML=`<h3 class="rgh">Rocking an Ethereal piece?</h3>
<p class="lead">Let the world see your Ethereal moment! Upload how you styled your Ethereal piece!</p>
<form id="f-share">
<label>Your name<input name="Name" required></label>
<label>Email<input name="email" type="email" required></label>
<label>Your photo or video<input name="upload" type="file" accept="image/*,video/*" multiple required></label>
<label><input type="checkbox" required> Ethereal Designs may share this on its website and social media</label>
<button class="btn" type="submit">Share my moment</button></form>`;
$("#reviews").before(share);
$("#f-share").onsubmit=async e=>{e.preventDefault();
 const f=e.target,fail="Uploads are not available right now. Please send your photo or video to us on Instagram or TikTok.";
 if(!CONFIG.formEndpoint)return toast(fail);
 const data=new FormData(f);data.append("subject","Client photo or video");
 try{const r=await fetch(CONFIG.formEndpoint,{method:"POST",headers:{Accept:"application/json"},body:data});
  if(r.ok){f.reset();return toast("Thank you! We received your Ethereal moment.")}}catch(x){}
 toast(fail)};
