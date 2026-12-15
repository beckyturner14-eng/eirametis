(()=>{"use strict";
const byId=id=>document.getElementById(id);
const view=byId("hub-article-view"),content=byId("hub-article-content"),results=document.querySelector(".hub-results");
const back=byId("hub-article-back"),toggle=byId("hub-feedback-toggle"),panel=byId("hub-feedback-panel"),form=byId("hub-feedback-form"),status=byId("hub-feedback-status");
if(!view||!content||!results||!form)return;
let articleId=null,articleTitle="",cachedArticles=null,returnScroll=0,requestId=0;
const validId=id=>/^[A-Z]{2,3}-\d{3}$/.test(id);
function loadArticles(){
 if(!cachedArticles)cachedArticles=fetch("demo-knowledge-articles.html?v=internal-note-removed1",{credentials:"same-origin"}).then(response=>{if(!response.ok)throw Error("Unable to load articles");return response.text()}).then(markup=>new DOMParser().parseFromString(markup,"text/html")).catch(error=>{cachedArticles=null;throw error});
 return cachedArticles;
}
function resetFeedback(){form.reset();panel.hidden=true;toggle.setAttribute("aria-expanded","false");status.textContent="";}
function readFeedback(){return {articleId,articleTitle,reason:byId("hub-feedback-reason").value,priority:byId("hub-feedback-priority").value,comments:byId("hub-feedback-comments").value.trim(),createdAt:new Date().toISOString()};}
function formatFeedback(f){return ["Knowledge Hub article feedback","Article: "+f.articleId+" — "+f.articleTitle,"Reason: "+f.reason,"Priority: "+f.priority,"Comments: "+f.comments].join("\n");}
async function showArticle(id,updateHistory=true){
 if(!validId(id))return;
 const request=++requestId;
 if(view.hidden)returnScroll=window.scrollY;
 view.hidden=false;results.classList.add("hub-view-open");content.textContent="Loading article…";resetFeedback();
 if(updateHistory)history.pushState({hubArticle:id},"","#"+id);
 try{
 const doc=await loadArticles();if(request!==requestId)return;
 const source=doc.getElementById(id);
 if(!source||source.tagName!=="ARTICLE")throw Error("Article not found");
 const clone=source.cloneNode(true);
 clone.removeAttribute("id");clone.removeAttribute("style");
 clone.querySelectorAll('a[href="knowledge-hub.html"]').forEach(el=>el.remove());
 content.replaceChildren(clone);
 articleId=id;articleTitle=clone.querySelector("h2")?.textContent?.trim()||id;
 }catch{if(request!==requestId)return;articleId=null;content.textContent="This article could not be loaded. Please try again.";}
 view.scrollIntoView({block:"start",behavior:"instant"});
 back.focus({preventScroll:true});
}
function hideArticle(updateHistory=true){requestId++;articleId=null;view.hidden=true;results.classList.remove("hub-view-open");content.replaceChildren();resetFeedback();if(updateHistory&&validId(location.hash.slice(1)))history.pushState({hubArticle:null},"",location.pathname+location.search);window.scrollTo({top:returnScroll,behavior:"instant"});}
back.addEventListener("click",()=>hideArticle());
toggle.addEventListener("click",()=>{panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)byId("hub-feedback-reason").focus();});
document.addEventListener("click",event=>{
 const link=event.target.closest?.("a[href]");if(!link)return;
 let url;try{url=new URL(link.href,location.href)}catch{return}
 if(url.origin!==location.origin)return;
 const isArticlePath=url.pathname.endsWith("/demo-knowledge-articles.html");
 const isHubPath=url.pathname===location.pathname;
 const id=decodeURIComponent(url.hash.slice(1));
 if(validId(id)&&(isArticlePath||isHubPath)){event.preventDefault();showArticle(id);}
});
window.addEventListener("popstate",()=>{const id=decodeURIComponent(location.hash.slice(1));if(validId(id))showArticle(id,false);else if(!view.hidden)hideArticle(false)});
form.addEventListener("submit",event=>{event.preventDefault();if(!articleId){status.textContent="Open an article before saving feedback.";return}if(!form.reportValidity())return;
 const item=readFeedback();try{const key="eirametis-article-feedback-demo-v1";const saved=JSON.parse(localStorage.getItem(key)||"[]");if(!Array.isArray(saved))throw Error("Invalid storage");saved.push(item);localStorage.setItem(key,JSON.stringify(saved));status.textContent="Feedback saved in this browser only (demo). It has not been sent to a team.";}catch{status.textContent="Browser storage unavailable. Use Copy feedback to keep a copy.";}
});
byId("hub-feedback-copy").addEventListener("click",async()=>{if(!articleId||!form.reportValidity())return;try{await navigator.clipboard.writeText(formatFeedback(readFeedback()));status.textContent="Feedback copied. It has not been sent.";}catch{status.textContent="Copy unavailable in this browser. You can select and copy your comments manually.";}});
const initial=decodeURIComponent(location.hash.slice(1));if(validId(initial))showArticle(initial,false);
})();