(()=>{"use strict";
const byId=id=>document.getElementById(id);
const panel=byId("hub-chat-panel"),toggle=byId("hub-chat-toggle"),close=byId("hub-chat-close"),messages=byId("hub-chat-messages"),form=byId("hub-chat-form"),input=byId("hub-chat-input");
if(!panel||!toggle||!form)return;
const normalize=s=>(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const stop=new Set(["how","do","i","can","my","the","a","an","to","for","of","is","what","does","are","we","it","with","and","in","on","get","please","help","me"]);
const synonyms=[["password","reset","login","credentials"],["vpn","remote","connection"],["leave","holiday","vacation","time off"],["expense","claim","receipt","reimbursement"],["uat","acceptance","testing"],["personal","details","employee records","contact information"],["support","coverage","agreement"],["invoice","purchase order","discrepancy"],["onboarding","new employee","induction"],["phishing","suspicious email"],["access","permissions","role"]];
let articlesPromise;
function open(){panel.hidden=false;toggle.setAttribute("aria-expanded","true");input.focus();}
function shut(){panel.hidden=true;toggle.setAttribute("aria-expanded","false");toggle.focus();}
toggle.addEventListener("click",()=>panel.hidden?open():shut());
close.addEventListener("click",shut);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)shut()});
function bubble(role,content){const item=document.createElement("div");item.className="hub-chat-message hub-chat-"+role;if(typeof content==="string")item.textContent=content;else item.append(content);messages.append(item);messages.scrollTop=messages.scrollHeight;return item;}
async function loadArticles(){
 if(!articlesPromise)articlesPromise=fetch("demo-knowledge-articles.html?v=internal-steps1",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("Articles unavailable");return r.text()}).then(html=>{
  const doc=new DOMParser().parseFromString(html,"text/html");
  return [...doc.querySelectorAll("article[id]")].map(article=>{
   const title=article.querySelector("h2")?.textContent?.trim()||"Article";
   const id=article.id;
   const content=[...article.querySelectorAll("p,li")].filter(el=>!el.classList.contains("eyebrow")&&!el.textContent.includes("Illustrative owner:")&&!el.textContent.includes("Back to knowledge base")&&!el.closest(".hub-internal,.hub-related")).map(el=>el.textContent.trim()).filter(Boolean);
   const steps=[...article.querySelectorAll("ol>li")].filter(li=>!li.closest(".hub-internal,.hub-related")).map(li=>li.textContent.trim());
   const internalSection=article.querySelector(".hub-internal");
   const internal=internalSection?{team:internalSection.dataset.team||"Customer Service",steps:[...internalSection.querySelectorAll("ol>li")].map(li=>li.textContent.trim())}:null;
   const card=[...document.querySelectorAll("#hub-library article")].find(el=>el.querySelector("a")?.getAttribute("href")?.endsWith("#"+id));
   return {id,title,content,steps,internal,type:card?.dataset.type||"",topics:card?.dataset.contentTopics||"",department:card?.dataset.topic||"",url:"knowledge-hub.html#"+encodeURIComponent(id),search:normalize([title,content.join(" "),card?.textContent||"",card?.dataset.contentTopics||""].join(" "))};
  });
 }).catch(error=>{articlesPromise=null;throw error});
 return articlesPromise;
}
function relevance(article,q){
 const tokens=normalize(q).split(" ").filter(t=>t.length>1&&!stop.has(t));if(!tokens.length)return 0;
 const name=normalize(article.title);let hits=0,score=0;
 for(const token of tokens){const variants=[token,...synonyms.filter(group=>group.includes(token)).flat()];
   let best=0;for(const term of variants){if(name.includes(term))best=Math.max(best,term===token?8:4);else if(article.search.includes(term))best=Math.max(best,term===token?3:1);}
   if(best){hits++;score+=best;}
 }
 if(hits===0)return 0;
 score+=(hits/tokens.length)*5;
 if(name.includes(normalize(q)))score+=10;
 return score;
}
async function answer(question){
 bubble("user",question);
 const loading=bubble("assistant","Searching the demo knowledge articles…");
 try{
 const articles=await loadArticles();
 const ranked=articles.map(article=>({...article,relevance:relevance(article,question)})).filter(item=>item.relevance>=4).sort((a,b)=>b.relevance-a.relevance);
 loading.remove();
 if(!ranked.length){bubble("assistant","I couldn't find a reliable match in the demo knowledge base. Try different wording, or use the article search above.");return;}
 const top=ranked[0];
 const box=document.createElement("div");
 const lead=document.createElement("strong");lead.textContent=top.title;box.append(lead);
 if(top.steps.length){
   const label=document.createElement("p");label.textContent="Steps:";box.append(label);
   const list=document.createElement("ol");top.steps.forEach(step=>{const li=document.createElement("li");li.textContent=step;list.append(li)});box.append(list);
 }else{
   const detail=document.createElement("p");detail.textContent=top.content.filter(c=>!c.includes("Illustrative owner")).slice(0,2).join(" ").slice(0,650);box.append(detail);
 }
 if(top.internal?.steps?.length){
   const section=document.createElement("section");section.className="hub-chat-internal";
   section.setAttribute("aria-label","Internal - "+top.internal.team);
   const heading=document.createElement("h3");heading.textContent="Internal - "+top.internal.team;section.append(heading);
   const note=document.createElement("p");note.className="hub-chat-internal-note";note.textContent="Illustrative employee workflow · Visible to everyone in this demo";section.append(note);
   const list=document.createElement("ol");top.internal.steps.forEach(step=>{const li=document.createElement("li");li.textContent=step;list.append(li)});section.append(list);
   box.append(section);
 }
 const link=document.createElement("a");link.href=top.url;link.textContent="Read the full article";box.append(link);
 if(ranked.length>1&&ranked[1].relevance>=top.relevance*0.75&&ranked[1].id!==top.id){const secondary=document.createElement("a");secondary.href=ranked[1].url;secondary.textContent="Related: "+ranked[1].title;box.append(secondary)}
 bubble("assistant",box);
 }catch{loading.remove();bubble("assistant","I couldn't load the demo articles right now. Please use the knowledge search above or try again later.");}
}
form.addEventListener("submit",e=>{e.preventDefault();const question=input.value.trim();if(!question)return;input.value="";answer(question)});
document.querySelectorAll("[data-chat-question]").forEach(button=>button.addEventListener("click",()=>{const q=button.dataset.chatQuestion;if(panel.hidden)open();answer(q)}));
})();