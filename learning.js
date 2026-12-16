/* Eirametis Academy — unified free and approved-member classroom, v90. */
(async()=>{
"use strict";
const $=id=>document.getElementById(id);
const localKey="eirametis-learning-v2";
const apiUrl="https://hatyfpzhxrwvjfiqfyun.supabase.co";
const publishableKey="sb_publishable_TisXwTz8pDeyH3xtaCqUWg_wu0Ijlx3";
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=String(text);return n};
const button=(text,handler)=>{const b=el("button",text);b.type="button";b.addEventListener("click",handler);return b};
let courses=[],kmVideoPlans=[];
try{
 const [a,b]=await Promise.all([
 fetch("knowledge/learning-index.json?v=member-library1",{cache:"no-store"}),
 fetch("knowledge/learning-public.json?v=90",{cache:"no-store"})
 ]);
 if(!a.ok||!b.ok)throw Error("Course catalogue unavailable");
 const index=await a.json(),free=await b.json();
 courses=index.map(c=>({...c,lessons:free.find(f=>f.id===c.id)?.lessons||[]}));
}catch{$("catalogue-count").textContent="Course catalogue unavailable. Please refresh.";return}
try{const r=await fetch("academy/km-video-curriculum.json?v=90",{cache:"no-store"});if(r.ok){const data=await r.json();kmVideoPlans=Array.isArray(data.courses)?data.courses:[]}}catch{}
const client=window.supabase?.createClient?.(apiUrl,publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let passed={},ci=0,li=0,authUser=null,memberStatus=null,memberPassed=new Set(),pendingCourse=null,memberLoaded=new Set(),loadingCourse=false;
try{
 const saved=JSON.parse(localStorage.getItem(localKey)||localStorage.getItem("eirametis-learning-v1")||"{}");
 passed=saved.passed||{};
 ci=courses[saved.ci]?.preview?saved.ci:0;
 li=courses[ci]?.lessons[saved.li]?saved.li:0;
}catch{}
let lastViewed=null,resumeQueue=Promise.resolve();
function saveMemberPosition(){
 const c=courses[ci],userId=authUser?.id;
 if(!userId||memberStatus!=="approved"||!c||c.preview||!c.lessons[li])return;
 const position={user_id:userId,course_id:c.id,lesson_index:c.lessons[li].index??li};
 lastViewed=position;
 resumeQueue=resumeQueue.catch(()=>{}).then(async()=>{
  if(authUser?.id!==userId||memberStatus!=="approved")return;
  const r=await client.from("academy_learner_resume").upsert(position,{onConflict:"user_id"});
  if(r.error)gateMessage("Lesson position could not sync. Your completion records are separate.","error");
 }).catch(()=>gateMessage("Lesson position could not sync.","error"));
}
const memberKey=(id,n)=>id+"|"+n;
const isPassed=(c,n)=>courses[c].preview?passed[courses[c].id+"-"+n]===true:memberPassed.has(memberKey(courses[c].id,n));
const totalFor=c=>courses[c].preview?courses[c].lessons.length:(memberLoaded.has(courses[c].id)?courses[c].lessons.length:Number(courses[c].lessonCount)||0);
const count=c=>Array.from({length:totalFor(c)},(_,i)=>isPassed(c,i)?1:0).reduce((a,b)=>a+b,0);
const ready=c=>!c.preview&&c.contentStatus==="written_v1";
function courseFilters(){
 return {query:$("course-search").value.trim().toLocaleLowerCase(),discipline:$("discipline").value,level:$("level").value};
}
function matchesCourse(c,{query,discipline,level}){
 return (!discipline||c.discipline===discipline)
  &&(!level||c.level===level)
  &&(!query||[c.title,c.description,c.discipline,c.level].filter(Boolean).join(" ").toLocaleLowerCase().includes(query));
}

const nextLesson=i=>Math.max(0,Array.from({length:totalFor(i)},(_,n)=>n).find(n=>!isPassed(i,n))??0);
function renderAcademy(){
 const panel=$("my-academy");
 if(!panel)return;
 panel.hidden=!(authUser&&memberStatus==="approved");
 panel.replaceChildren();
 if(panel.hidden)return;
 const released=courses.map((c,i)=>({c,i})).filter(x=>ready(x.c));
 const activeFilters=courseFilters(),matchedReleased=released.filter(x=>matchesCourse(x.c,activeFilters));
 const isFiltering=Boolean(activeFilters.query||activeFilters.discipline||activeFilters.level);

 const total=released.reduce((n,x)=>n+totalFor(x.i),0),done=released.reduce((n,x)=>n+count(x.i),0);
 const complete=x=>totalFor(x.i)>0&&count(x.i)===totalFor(x.i);
 panel.append(el("h2","My Academy"),el("p","Your member learning journey across all disciplines. Free-course progress is tracked separately."));
 const stats=el("div");stats.className="learning-stats";
 for(const [value,label] of [[released.filter(complete).length+"/"+released.length,"Member courses completed"],[done+"/"+total,"Released member lessons studied"],[(total?Math.round(done/total*100):0)+"%","Released member progress"]]){
  const item=el("article");item.append(el("strong",value),document.createTextNode(label));stats.append(item);
 }
 panel.append(stats);
 const recent=released.find(x=>x.c.id===lastViewed?.course_id);
 if(recent)panel.append(button("Resume last viewed lesson",async()=>{if(await loadMemberCourse(recent.i)){const n=courses[recent.i].lessons.findIndex((l,i)=>(l.index??i)===lastViewed?.lesson_index);await open(recent.i,Math.max(0,n))}}));
 const target=released.find(x=>count(x.i)>0&&!complete(x))||released.find(x=>!complete(x));
 if(target)panel.append(button("Continue my learning",()=>open(target.i,nextLesson(target.i))));
 panel.append(el("h3",isFiltering?"My matching courses ("+matchedReleased.length+")":"My available courses"));
 const list=el("div");list.className="academy-grid";
 if(!matchedReleased.length)panel.append(el("p","No member courses match these filters. Try another keyword, discipline or level."));
 for(const x of matchedReleased){
  const n=count(x.i),t=totalFor(x.i),card=el("article");
  card.append(el("small",displayDiscipline(x.c.discipline)),el("h3",x.c.title),el("p",(complete(x)?"Completed":n?"In progress":"Ready to study")+" · "+n+"/"+t+" lessons"));
  const bar=el("progress");bar.max=t||1;bar.value=n;bar.setAttribute("aria-label",x.c.title+" progress");card.append(bar,button(complete(x)?"Review course":n?"Continue course":"Start course",()=>open(x.i,nextLesson(x.i))));list.append(card);
 }
 panel.append(list);
 if(isFiltering)return;
 panel.append(el("h3","Explore all learning pathways"));
 const pathways=el("div");pathways.className="academy-grid";
 for(const d of [...new Set(courses.map(c=>c.discipline))].sort()){
  const all=courses.filter(c=>c.discipline===d),available=all.filter(ready).length,free=all.filter(c=>c.preview).length;
  const card=el("article");card.append(el("h3",displayDiscipline(d)),el("p",available+" released member · "+free+" free · "+(all.length-available-free)+" in development"));
  const link=el("a","Explore courses ↗");link.href="learning-hub.html?discipline="+encodeURIComponent(d)+"#catalogue";card.append(link);pathways.append(card);
 }
 panel.append(pathways);
}
const freeTotal=()=>courses.filter(c=>c.preview).reduce((n,c)=>n+c.lessons.length,0);
const displayDiscipline=s=>s.replace(/\b[a-z]/g,ch=>ch.toUpperCase());
function save(){
 saveMemberPosition();
 try{localStorage.setItem(localKey,JSON.stringify({passed,ci:courses[ci]?.preview?ci:0,li:courses[ci]?.preview?li:0}))}
 catch{const note=$("storage-note");if(note)note.textContent="Free-course progress lasts only for this session."}
}
function gateMessage(text,state="info"){
 const n=$("academy-inline-status");n.textContent=text;n.dataset.state=state;n.hidden=false;
}
function memberGate(){
 const title=$("academy-member-gate-title"),msg=$("academy-member-gate-message"),toggle=$("academy-member-toggle"),signout=$("academy-member-signout"),form=$("academy-inline-signin");
 if(authUser){
  $("academy-member-gate").classList.toggle("is-approved",memberStatus==="approved");
  form.hidden=true;toggle.hidden=true;signout.hidden=false;
  title.textContent=memberStatus==="approved"?"Member access active":memberStatus==="pending"?"Awaiting administrator approval":"Academy membership status";
  msg.textContent=(authUser.email||"Signed-in learner")+" · "+(memberStatus==="approved"?"Select your member courses or free lessons directly from the classroom below.":memberStatus==="pending"?"Your account is awaiting manual approval. Free courses remain available.":memberStatus==="suspended"?"Your member access is suspended.":"Member course access is not available.");
 }else{
  $("academy-member-gate").classList.remove("is-approved");
  title.textContent="Sign in to unlock your approved courses";
  msg.textContent="The three introductory Knowledge Management courses are free. Approved members can study released courses here without leaving the catalogue.";
  toggle.hidden=false;toggle.textContent="Member sign in";signout.hidden=true;
 }
}
function showSignIn(){
 const form=$("academy-inline-signin");
 form.hidden=!form.hidden;
 $("academy-member-gate").scrollIntoView({block:"start",behavior:"smooth"});
 if(!form.hidden)$("academy-inline-email").focus();
 if(!client)gateMessage("Secure sign-in could not load. Refresh the page to retry.","error");
}
async function refreshAuth(){
 if(!client){memberGate();gateMessage("Member sign-in is temporarily unavailable. Free lessons remain accessible.","error");return}
 let user=null;
 try{
  const session=await client.auth.getSession();
  if(session.error)throw session.error;
  if(session.data?.session){const r=await client.auth.getUser();if(r.error)throw r.error;user=r.data.user}
 }catch{gateMessage("Could not verify the member session. Please try signing in again.","error")}
 const oldId=authUser?.id;
 if(!user||oldId&&oldId!==user.id){
  memberPassed.clear();memberLoaded.clear();
  for(const c of courses)if(!c.preview)c.lessons=[];
 }
 authUser=user;memberStatus=null;lastViewed=null;
 if(user){
  try{
   const r=await client.from("academy_memberships").select("status").eq("user_id",user.id).maybeSingle();
   if(r.error)throw r.error;
   memberStatus=r.data?.status||"pending";
   if(memberStatus==="approved"){
    const p=await client.from("academy_learner_progress").select("course_id,lesson_index").eq("user_id",user.id).limit(2000);
    if(p.error)throw p.error;
    memberPassed=new Set((p.data||[]).map(x=>memberKey(x.course_id,x.lesson_index)));
    const resume=await client.from("academy_learner_resume").select("course_id,lesson_index").eq("user_id",user.id).maybeSingle();
    if(!resume.error)lastViewed=resume.data;
   }else{
    memberPassed.clear();memberLoaded.clear();
    for(const c of courses)if(!c.preview)c.lessons=[];
   }
  }catch{memberStatus="unavailable";gateMessage("We could not confirm approval status. Please retry.","error")}
 }
 memberGate();catalogue();renderStats();
 if(memberStatus!=="approved"&&courses[ci]&&!courses[ci].preview){$("classroom").hidden=true;ci=courses.findIndex(c=>c.preview);li=0}
 if(authUser&&memberStatus==="approved"&&pendingCourse!==null){
  const wanted=pendingCourse;pendingCourse=null;await open(wanted,0);return;
 }
 if(!$("classroom").hidden&&courses[ci]?.preview)render();
}
function renderStats(){
 const freeCourses=courses.filter(c=>c.preview);
 const completed=freeCourses.filter(c=>c.lessons.every((_,i)=>passed[c.id+"-"+i]===true)).length;
 const freeLessons=freeCourses.reduce((s,c)=>s+c.lessons.reduce((n,_,i)=>n+(passed[c.id+"-"+i]===true?1:0),0),0);
 $("course-count").textContent=completed+"/"+freeCourses.length+" free";
 $("lesson-count").textContent=freeLessons+"/"+freeTotal();
 $("percent").textContent=(freeTotal()?Math.round(freeLessons/freeTotal()*100):0)+"%";
}
function picker(){
 const select=$("academy-course-select"),current=courses[ci],memberReady=courses.filter(c=>!c.preview&&c.contentStatus==="written_v1").sort((a,b)=>a.discipline.localeCompare(b.discipline)||a.courseOrder-b.courseOrder);
 const free=courses.filter(c=>c.preview).sort((a,b)=>a.courseOrder-b.courseOrder);
 select.replaceChildren();
 function group(label,items){
  if(!items.length)return;
  const node=document.createElement("optgroup");node.label=label;
  for(const c of items){
   const o=el("option",String(c.courseOrder||"").padStart(2,"0")+" · "+c.title);
   o.value=c.id;node.append(o)
  }
  select.append(node)
 }
 if(memberStatus==="approved")group("MEMBER COURSES · READY TO STUDY",memberReady);
 // Keep the three free courses together at the bottom, as in the original course selector.
 group("FREE KNOWLEDGE MANAGEMENT COURSES",free);
 // A catalogue course without published lessons may still be selected from its catalogue card.
 if(current&&!current.preview&&current.contentStatus!=="written_v1"){
  const pending=document.createElement("optgroup");pending.label="COURSE IN DEVELOPMENT";
  const option=el("option",current.title+" · Syllabus only");option.value=current.id;
  pending.append(option);select.prepend(pending)
 }
 select.value=current?.id||free[0]?.id||"";
}
function catalogue(){
 renderAcademy();
 const filters=courseFilters(),d=filters.discipline,items=[];
 courses.forEach((c,i)=>{
  if(!matchesCourse(c,filters))return;
  const card=el("article",""),heading=el("h3",""),link=el("a",c.title);
  link.href="learning-hub.html?course="+encodeURIComponent(c.id);
  link.className="academy-course-title-link";
  link.addEventListener("click",e=>{if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();open(i,0)}});
  heading.append(link);
  card.append(el("small","Course "+String(c.courseOrder||i+1).padStart(2,"0")+" · "+displayDiscipline(c.discipline)+" · "+c.level),heading,el("p",c.description));
  const available=!c.preview&&c.contentStatus==="written_v1";
  card.append(el("p",c.preview?count(i)+"/"+c.lessons.length+" lessons passed":c.lessonCount+" lessons · "+(available?(memberStatus==="approved"?"Available to study":"Approved members"):"Member syllabus · Lessons in development")));
  const bar=document.createElement("progress");bar.max=c.lessonCount||1;bar.value=c.preview||memberStatus==="approved"?count(i):0;bar.hidden=!c.preview&&!(available&&memberStatus==="approved");bar.setAttribute("aria-label",c.title+" study progress");card.append(bar);
  const title=c.preview?(count(i)?"Continue course":"Start learning"):!available?"View course status":memberStatus==="approved"?(count(i)?"Continue course":"Start learning"):memberStatus==="pending"?"Awaiting approval":"Sign in to study";
  card.append(button(title,()=>open(i,available&&memberStatus==="approved"?nextLesson(i):0)));
  if(c.discipline==="Key user training"){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/key-user-training-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  if(c.discipline==="Content creation"){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/content-creation-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  if(c.discipline==="Knowledge management"){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/knowledge-management-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  const other={"Artificial intelligence":"artificial-intelligence","Human capability":"human-capability","Information architecture":"information-architecture","Governance":"governance","Knowledge technology":"knowledge-technology","Development & integration":"development-integration","Project management":"project-management","Future-proofing":"future-proofing"};
  if(other[c.discipline]){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/"+other[c.discipline]+"-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  items.push({card,discipline:c.discipline,order:c.courseOrder||999,title:c.title});
 });
 items.sort((a,b)=>d?a.order-b.order||a.title.localeCompare(b.title):a.discipline.localeCompare(b.discipline)||a.order-b.order||a.title.localeCompare(b.title));
 $("course-list").replaceChildren(...items.map(x=>x.card));
 if(!items.length)$("course-list").append(el("p","No courses match your search. Try another keyword or clear the discipline and level filters."));
 $("catalogue-count").textContent=items.length+" of "+courses.length+" courses";
}
async function loadMemberCourse(i){
 const c=courses[i];
 if(!authUser||memberStatus!=="approved")return false;
 if(memberLoaded.has(c.id))return true;
 if(loadingCourse){gateMessage("Another course is loading. Try selecting this course again.","info");return false;}
 const requestingUser=authUser.id;
 loadingCourse=true;
 $("classroom").hidden=false;
 $("academy-video").replaceChildren();
 $("lesson").replaceChildren(el("h2","Loading secure course…"),el("p","Checking your approved access and retrieving written lessons."));
 $("quiz").replaceChildren();
 $("lesson-nav").replaceChildren();
 $("course-completion").textContent="";
 try{
  const r=await client.from("academy_member_lessons").select("lesson_index,content").eq("course_id",c.id).order("lesson_index",{ascending:true}).limit(150);
  if(r.error)throw r.error;
  if(authUser?.id!==requestingUser||memberStatus!=="approved")return false;
  c.lessons=(r.data||[]).map(x=>({...x.content,index:x.lesson_index}));
  memberLoaded.add(c.id);
  return true;
 }catch{
  c.lessons=[];gateMessage("Could not load protected lessons for this course. Please refresh your approval status and retry.","error");return false
 }finally{loadingCourse=false}
}

/* Textbook figures are built from the existing lesson concepts; no media download required. */
const lessonFigures={
 "km:Knowledge lifecycle":{
  title:"The seven-stage knowledge lifecycle",kind:"flow",
  labels:["Discover","Strategise","Architect","Develop","Activate","Govern","Optimise"],
  caption:"A continuous improvement cycle: feedback and governance can send a team back to earlier stages."
 },
 "km:Knowledge ownership":{
  title:"Shared responsibilities, clear accountability",kind:"cards",
  labels:["Accountable owner","Subject expert","Content writer","Reviewer"],
  caption:"The owner remains accountable, while specialists contribute expertise, clarity and validation."
 },
 "km-practice:People, process and technology":{
  title:"The foundations of effective knowledge management",kind:"cards",
  labels:["People","Processes","Technology"],
  caption:"Strategy and governance connect all three; a tool on its own does not create capability."
 },
 "km-practice:Knowledge flow":{
  title:"How knowledge moves through work",kind:"flow",
  labels:["Create","Capture","Validate","Discover","Apply","Feedback"],
  caption:"Each hand-off can help knowledge reach people—or become a bottleneck."
 },
 "knowledge-basics:Explicit and tacit knowledge":{
  title:"Two complementary forms of knowledge",kind:"cards",
  labels:["Explicit: documented guidance","Tacit: experience and judgement"],
  caption:"Written instructions can be shared widely; experience also needs practice, conversation and context."
 },
 "knowledge-basics:Data, Information, Knowledge and Judgement":{
  title:"From observation to informed action",kind:"flow",
  labels:["Observation","Context","Understanding","Judgement"],
  caption:"An illustration of increasing interpretation, not a rigid hierarchy that applies to every situation."
 }
};
function makeTextbookFigure(courseId,lessonTitle){
 const spec=lessonFigures[courseId+":"+lessonTitle];if(!spec)return null;
 const figure=document.createElement("figure");figure.className="academy-textbook-figure academy-figure-"+spec.kind;
 figure.setAttribute("aria-label",spec.title);
 const head=el("div","FIGURE · "+spec.title);head.className="academy-figure-heading";figure.append(head);
 const diagram=document.createElement("div");diagram.className="academy-figure-diagram";
 for(let i=0;i<spec.labels.length;i++){
  const item=document.createElement("div");item.className="academy-figure-item";
  const number=el("span",String(i+1).padStart(2,"0"));number.className="academy-figure-number";
  item.append(number,el("span",spec.labels[i]));diagram.append(item);
 }
 figure.append(diagram);
 const caption=el("figcaption",spec.caption);figure.append(caption);
 return figure;
}

async function open(i,l=0){
 const c=courses[i];if(!c)return;
 if(!c.preview&&c.contentStatus==="written_v1"&&(memberStatus!=="approved"||!authUser)){
  pendingCourse=i;
  $("academy-inline-signin").hidden=Boolean(authUser);
  gateMessage(authUser?"Your membership is not yet approved for member lessons.":"Sign in with an approved Academy account to study member lessons on this page.",authUser?"info":"info");
  $("academy-member-gate").scrollIntoView({block:"start",behavior:"smooth"});return;
 }
 if(!c.preview&&c.contentStatus==="written_v1"){const okay=await loadMemberCourse(i);if(!okay)return}
 ci=i;li=Math.min(Math.max(0,l),Math.max(0,c.lessons.length-1));
 $("classroom").hidden=false;save();render();$("classroom").scrollIntoView({block:"start"});
}
function render(){
 const c=courses[ci];if(!c)return;
 renderStats();catalogue();picker();
 const completed=count(ci),total=c.lessons.length,pct=total?Math.round(completed/total*100):0;
 $("course-progress-percent").textContent=pct+"%";
 $("course-progress-bar").max=total||1;$("course-progress-bar").value=completed;
 $("course-progress-count").textContent=completed+" of "+total+" lessons completed";
 const nav=$("lesson-nav");
 nav.replaceChildren(...c.lessons.map((x,i)=>{const b=button((isPassed(ci,i)?"✓ ":"")+(i+1)+". "+x.title,()=>{li=i;save();render()});b.setAttribute("aria-pressed",String(li===i));return b}));
 $("reset-learning").hidden=!c.preview;
 const video=$("academy-video"),lesson=$("lesson"),quiz=$("quiz"),feedback=$("feedback");
 video.replaceChildren();lesson.replaceChildren();quiz.replaceChildren();feedback.textContent="";
 $("previous").disabled=li===0||total===0;$("next").disabled=total===0||li===total-1;
 $("course-completion").textContent=total&&completed===total?"All written lessons studied — this is not a verified qualification.":"";
 $("related").href=c.related||"knowledge-hub.html";
 if(!total){
  lesson.append(el("h2",c.title),el("p",c.contentStatus==="written_v1"?"This course is temporarily unavailable. Please refresh to try again.":"The course syllabus is available, but its full member lessons have not been released yet."));
  const a=el("a","View course syllabus ↗");
  const slugs={"Knowledge management":"knowledge-management","Key user training":"key-user-training","Content creation":"content-creation","Artificial intelligence":"artificial-intelligence","Human capability":"human-capability","Information architecture":"information-architecture","Governance":"governance","Knowledge technology":"knowledge-technology","Development & integration":"development-integration","Project management":"project-management","Future-proofing":"future-proofing"};
  a.href="academy/"+(slugs[c.discipline]||"knowledge-management")+"-pathway.html#"+encodeURIComponent(c.id);lesson.append(a);return;
 }
 const current=c.lessons[li],parts=[el("p","CHAPTER "+String(li+1).padStart(2,"0")+" / "+total+" · "+c.title),el("h2",current.title)];
 if(current.estimatedMinutes){const p=el("p","Suggested study time: "+current.estimatedMinutes+" minutes");p.className="academy-lesson-time";parts.push(p)}
 if(current.prerequisites)parts.push(el("h3","Before you begin"),el("p",current.prerequisites));
 if(current.objective)parts.push(el("h3","Learning objective"),el("p",current.objective));
 if(current.body){
 const bodyParts=String(current.body).split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 for(const paragraph of bodyParts){const p=el("p",paragraph);p.className="academy-chapter-opening";parts.push(p)}
}
 if(Array.isArray(current.sections))for(const s of current.sections)if(s.text&&s.text!==current.body)parts.push(el("h3",s.heading||"Topic"),el("p",s.text));
 if(current.workedExample)parts.push(el("h3","Worked Noventra scenario"),el("p",current.workedExample));
 if(current.reflectionPrompt)parts.push(el("h3","Reflect and apply"),el("p",current.reflectionPrompt));
 if(current.exercise)parts.push(el("h3","Practical exercise"),el("p",current.exercise));
 if(current.successCriteria){const p=el("p",current.successCriteria);p.className="academy-success-criteria";parts.push(el("h3","Check your work"),p)}
 const takeaways=current.keyTakeaways||current.takeaways;
 if(Array.isArray(takeaways)&&takeaways.length){const ul=document.createElement("ul");ul.className="academy-takeaways";for(const t of takeaways)ul.append(el("li",t));parts.push(el("h3","Key takeaways"),ul)}
 // Preserve the original lesson wording while giving each topic a readable section.
 const lessonHead=document.createElement("header");lessonHead.className="academy-reading-header";
 if(!c.preview){const note=el("p","Member lesson · Draft content pending editorial review");note.className="academy-lesson-draft-note";parts.splice(1,0,note)}
 const lessonBody=document.createElement("div");lessonBody.className="academy-reading-body";
 let activeSection=null;
 for(const node of parts){
  if(node.tagName==="H2"||node.classList.contains("academy-lesson-time")||node.classList.contains("academy-lesson-draft-note")||node===parts[0]){
   if(node===parts[0])node.className="academy-lesson-label";
   lessonHead.append(node);
  }else if(node.tagName==="H3"){
   activeSection=document.createElement("section");activeSection.className="academy-reading-section";
   activeSection.dataset.section=String(lessonBody.querySelectorAll(".academy-reading-section").length+1).padStart(2,"0");
   const key=node.textContent.toLowerCase();
   if(key==="learning objective")activeSection.classList.add("academy-reading-objective");
   if(key==="key takeaways")activeSection.classList.add("academy-reading-takeaways");
   if(key==="reflect and apply"||key==="practical exercise"||key==="check your work"||key==="apply the idea"||key==="practical workbook"||key==="self-check and reflection")activeSection.classList.add("academy-reading-activity");
   activeSection.append(node);lessonBody.append(activeSection);
  }else{
   if(!activeSection){activeSection=document.createElement("section");activeSection.className="academy-reading-section academy-reading-intro";lessonBody.append(activeSection)}
   activeSection.append(node);
  }
 }
 // A figure follows the opening exposition and learning objective, before the detailed chapter sections.
 const figure=makeTextbookFigure(c.id,current.title);
 if(figure){
  const firstChapter=lessonBody.querySelector(".academy-reading-section:not(.academy-reading-intro):not(.academy-reading-objective)");
  if(firstChapter)lessonBody.insertBefore(figure,firstChapter);
  else lessonBody.append(figure);
 }
 lesson.append(lessonHead,lessonBody);
 const frame=document.createElement("div");frame.className="academy-player-frame";const header=document.createElement("div");header.className="academy-player-heading";header.append(el("small","EIRAMETIS ACADEMY · LESSON "+(li+1)+" / "+total),el("h2",current.title));frame.append(header);
 let embedded=false;
 if(current.videoUrl){try{const u=new URL(current.videoUrl,location.href);if((u.protocol==="https:"||u.origin===location.origin)&&/\.(mp4|webm)$/i.test(u.pathname)){const v=document.createElement("video");v.src=u.href;v.controls=true;v.preload="metadata";v.playsInline=true;v.setAttribute("aria-label",current.title+" video");if(current.captionsUrl){const t=document.createElement("track");t.kind="captions";t.srclang="en";t.label="English";t.src=current.captionsUrl;v.append(t)}frame.append(v);embedded=true}}catch{}}
 if(!embedded){const empty=document.createElement("div");empty.className="academy-player-empty";const icon=el("span","▶");icon.className="academy-play-icon";icon.setAttribute("aria-hidden","true");empty.append(icon,el("strong","Video lesson in production"),el("p","You can study the complete written lesson and knowledge check below."));frame.append(empty)}
 video.append(frame);
 const below=document.createElement("div");below.className="academy-player-meta";below.append(el("span",embedded?"Video lesson · Press play":"Written lesson available · Video not yet published"));
 if(li===0&&c.preview){const preview={"km":"https://invideo.io/@becky-212522/eirametis-academy-free-course-videos/notebook/seq-6.1","km-practice":"https://invideo.io/@becky-212522/eirametis-academy-free-course-videos/notebook/seq-5.1"}[c.id];if(preview){const a=el("a","View course motion draft ↗");a.href=preview;a.target="_blank";a.rel="noopener noreferrer";a.title="Silent video storyboard, may require sign-in";below.append(a)}}
 video.append(below);
 const plan=kmVideoPlans.find(x=>x.id===c.id);
 if(plan){const relevant=plan.videos.filter(v=>v.lessonIndex===li);if(relevant.length){const d=document.createElement("details");d.className="academy-video-syllabus";d.append(el("summary",relevant.length===1?"Video curriculum topic for this lesson":"Video curriculum topics for this lesson"));const ol=document.createElement("ol");for(const v of relevant)ol.append(el("li",v.title+" · target "+v.targetMinutes+" min"));d.append(ol);const a=el("a","View complete Knowledge Management learning pathway ↗");a.href="academy/knowledge-management-pathway.html";d.append(a);video.append(d)}}
 if(c.preview){
  const mat=document.createElement("section");mat.className="academy-materials";mat.append(el("h3","Practice and study resources"));
  for(const [text,href] of [["Open workbook and exercise sheet ↗","academy/km-practice-workbooks.html?course="+encodeURIComponent(c.id)],["Take course practice assessment ↗","academy/km-practice-assessments.html?course="+encodeURIComponent(c.id)],["Study guide · Print or save as PDF ↗",({"km":"academy/guides/knowledge-management-foundations.html","km-practice":"academy/guides/what-is-knowledge-management.html","knowledge-basics":"academy/guides/what-is-knowledge.html"})[c.id]]]){const a=el("a",text);a.className="academy-resource";a.href=href;if(text.startsWith("Study guide")){a.target="_blank";a.rel="noopener noreferrer"}mat.append(a)}
  lesson.append(mat)
 }
 if(current.transcript){const d=document.createElement("details");d.append(el("summary","Video transcript"),el("p",current.transcript));lesson.append(d)}
 if(current.question&&Array.isArray(current.options)){
  quiz.append(el("h3","Knowledge check"),el("p",current.question));
  for(let n=0;n<current.options.length;n++)quiz.append(button(current.options[n],async()=>{
   if(n!==current.correct){feedback.textContent="Review the lesson and try again.";return}
   if(c.preview){passed[c.id+"-"+li]=true;save();render();feedback.textContent="Correct. "+(current.feedback||"Well done.");return}
   if(!client||!authUser||memberStatus!=="approved"){feedback.textContent="Your member session needs to be verified before saving progress.";return}
   const chosen=c.lessons.indexOf(current),userId=authUser.id;if(chosen<0)return;const result=await client.from("academy_learner_progress").insert({user_id:authUser.id,course_id:c.id,lesson_index:chosen});
   if(result.error&&result.error.code!=="23505"){feedback.textContent="Correct, but your progress could not be saved. Please try again.";return}
   if(authUser?.id!==userId||memberStatus!=="approved")return;
   memberPassed.add(memberKey(c.id,chosen));render();if(courses[ci]!==c||c.lessons[li]!==current)return;feedback.textContent="Correct. Your account progress has been saved. "+(current.feedback||"");
  }))
 }else if(!c.preview){quiz.append(button(isPassed(ci,li)?"Studied ✓":"Mark lesson as studied",async()=>{
  const chosen=c.lessons.indexOf(current),userId=authUser?.id;
  if(!userId||memberStatus!=="approved"||chosen<0||memberPassed.has(memberKey(c.id,chosen)))return;
  const result=await client.from("academy_learner_progress").insert({user_id:userId,course_id:c.id,lesson_index:chosen});
  if(result.error&&result.error.code!=="23505"){feedback.textContent="Could not save your progress.";return}
  if(authUser?.id!==userId||memberStatus!=="approved")return;
  memberPassed.add(memberKey(c.id,chosen));render()
 }))}
 feedback.textContent=isPassed(ci,li)?"Lesson studied.":"";
}
function resume(){let c=courses.findIndex(x=>x.preview&&x.lessons.some((_,i)=>passed[x.id+"-"+i]!==true));if(c<0)c=courses.findIndex(x=>x.preview);const l=courses[c].lessons.findIndex((_,i)=>passed[courses[c].id+"-"+i]!==true);open(c,Math.max(0,l))}
for(const d of [...new Set(courses.map(c=>c.discipline))].sort()){const o=el("option",displayDiscipline(d));o.value=d;$("discipline").append(o)}
$("academy-member-toggle").addEventListener("click",showSignIn);
$("academy-member-signout").addEventListener("click",async()=>{if(client)await client.auth.signOut();authUser=null;memberStatus=null;lastViewed=null;memberPassed.clear();memberLoaded.clear();for(const c of courses)if(!c.preview)c.lessons=[];pendingCourse=null;const form=$("academy-inline-signin");form.hidden=true;gateMessage("Signed out. Free courses remain available.");memberGate();catalogue();const fallback=courses.findIndex(c=>c.preview);if(!$("classroom").hidden)await open(fallback,0)});
$("academy-inline-signin").addEventListener("submit",async e=>{
 e.preventDefault();if(!client){gateMessage("Secure sign-in unavailable. Please refresh.","error");return}
 const submit=$("academy-inline-submit");submit.disabled=true;gateMessage("Checking account…");
 try{
  const result=await client.auth.signInWithPassword({email:$("academy-inline-email").value.trim(),password:$("academy-inline-password").value});
  $("academy-inline-password").value="";
  if(result.error){gateMessage(result.error.message||"Unable to sign in.","error");return}
  await refreshAuth();
  gateMessage(memberStatus==="approved"?"Approved access is active. Select any released member course below.":"Signed in. Member access still requires administrator approval.",memberStatus==="approved"?"success":"info");
 }catch{gateMessage("Could not reach the sign-in service.","error")}finally{submit.disabled=false}
});
$("academy-course-select").addEventListener("change",e=>{const i=courses.findIndex(c=>c.id===e.target.value);if(i>=0)open(i,0)});
$("resume").addEventListener("click",()=>{const c=courses[ci];if(c&&!c.preview){const next=c.lessons.findIndex((_,i)=>!isPassed(ci,i));open(ci,Math.max(0,next))}else resume()});
$("resume-top").addEventListener("click",resume);
$("previous").addEventListener("click",()=>{if(li>0){li--;save();render()}});
$("next").addEventListener("click",()=>{if(li+1<courses[ci].lessons.length){li++;save();render()}});
$("reset-learning").addEventListener("click",()=>{if(confirm("Reset free-course progress on this browser? Member account progress will remain unchanged.")){passed={};save();render()}});
["course-search","discipline","level"].forEach(x=>$(x).addEventListener(x==="course-search"?"input":"change",catalogue));
memberGate();picker();renderStats();catalogue();
const params=new URLSearchParams(location.search),requested=params.get("discipline");
if(requested&&[...$("discipline").options].some(o=>o.value===requested)){$("discipline").value=requested;catalogue()}
await refreshAuth();
const requestedCourse=params.get("course");
if(requestedCourse){const index=courses.findIndex(c=>c.id===requestedCourse);if(index>=0)await open(index,0)}
})();
