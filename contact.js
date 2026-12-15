/* Contact enquiries are intentionally local-only until a verified delivery channel is configured. */
(()=>{
"use strict";
const by=id=>document.getElementById(id);
const form=by("enquiry"),goal=by("goal"),draft=by("draft"),save=by("save"),copy=by("copy-draft"),status=by("status"),panel=by("contact-draft-section"),count=by("goal-count");
if(!form||!goal||!draft||!save||!panel)return;
function updateCount(){if(count)count.textContent=goal.value.length+" / 2000"}
goal.addEventListener("input",updateCount);updateCount();
function message(text){if(status)status.textContent=text}
form.addEventListener("submit",event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 draft.value="Eirametis consultancy enquiry\nArea: "+by("topic").value+"\nObjectives: "+goal.value.trim();
 panel.hidden=false;
 save.disabled=false;
 message("Draft prepared locally. No message has been sent.");
});
save.addEventListener("click",()=>{
 if(!draft.value)return;
 const url=URL.createObjectURL(new Blob([draft.value],{type:"text/plain;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="eirametis-enquiry.txt";document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 message("Draft downloaded. Nothing has been sent.");
});
if(copy)copy.addEventListener("click",async()=>{
 if(!draft.value)return;
 try{
  if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(draft.value);
  else{draft.focus();draft.select();if(!document.execCommand("copy"))throw Error("Copy unavailable")}
  message("Draft copied to clipboard. Nothing has been sent.");
 }catch{message("Copy was unavailable. Select the draft text above and copy it manually.")}
});
})();
