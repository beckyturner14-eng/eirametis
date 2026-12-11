(async()=>{
"use strict";
const $=id=>document.getElementById(id);
const slug=document.documentElement.dataset.discipline;
const names={
"knowledge-management":["Knowledge Management","Understand knowledge, build trusted KM practices and develop responsible knowledge services.","Knowledge management"],
"key-user-training":["Key User Training","From business process expertise to effective system testing, user enablement, go-live support and continuous improvement.","Key user training"],
"content-creation":["Content Creation","Design, write, structure, publish and improve content people can find, trust and use.","Content creation"],
"artificial-intelligence":["Artificial Intelligence",null,"Artificial intelligence"],
"human-capability":["Human Capability",null,"Human capability"],
"information-architecture":["Information Architecture",null,"Information architecture"],
"governance":["Governance",null,"Governance"],
"knowledge-technology":["Knowledge Technology",null,"Knowledge technology"],
"development-integration":["Development & Integration",null,"Development & integration"],
"project-management":["Project Management",null,"Project management"],
"future-proofing":["Future-proofing",null,"Future-proofing"]
};
const meta=names[slug];if(!meta)return;
const make=(tag,content,className)=>{const node=document.createElement(tag);if(content!=null)node.textContent=String(content);if(className)node.className=className;return node};
const fetchJson=async url=>{const r=await fetch(url+"?v=80",{cache:"no-store"});if(!r.ok)throw Error("Unable to read syllabus "+url);return r.json()};
const toCourse=(c,video)=>({
id:c.id,title:c.title,order:c.courseOrder||c.order||0,level:c.level||"Foundation",description:c.description||"",
phase:c.phase||"Core learning",free:c.access==="free"||c.preview===true,lessonCount:c.lessonCount??c.lessons?.length??0,
lessons:Array.isArray(c.lessons)?c.lessons.map(l=>({title:l.title,exercise:l.exerciseBrief||l.exercise||""})):[],
videos:Array.isArray(video?.videos)?video.videos.map(v=>({title:v.title,minutes:v.targetMinutes})):[],
scenario:c.scenario||"",deliverable:video?.deliverable||c.deliverable||""
});
async function load(){
 if(slug==="knowledge-management"){
 const [index,free,specialist,video]=await Promise.all([
 fetchJson("../knowledge/learning-index.json"),
 fetchJson("../knowledge/learning-public.json"),
 fetchJson("km-specialist-syllabuses.json"),
 fetchJson("km-video-curriculum.json")]);
 const list=index.filter(c=>c.discipline==="Knowledge management").sort((a,b)=>a.courseOrder-b.courseOrder);
 return {description:meta[1],courses:list.map(c=>{
 const detail=free.find(x=>x.id===c.id)||specialist.courses.find(x=>x.id===c.id);
 const videos=video.courses.find(x=>x.id===c.id);
 return toCourse({...c,lessons:detail?.lessons||[],phase:c.courseOrder<=5?"Foundations":c.courseOrder<=12?"Practice & implementation":"Advanced capability"},videos)
 }),capstone:"Use the fictional Noventra Technologies case to connect knowledge strategy, capture, governance, sharing, quality and improvement into a practical KM plan."};
 }
 if(slug==="key-user-training"||slug==="content-creation"){
 const base=slug==="key-user-training"?"key-user":"content-creation";
 const [syllabus,videos]=await Promise.all([fetchJson(base+"-lesson-syllabuses.json"),fetchJson(base+"-video-curriculum.json")]);
 return {description:meta[1],courses:syllabus.courses.map(c=>{
 const v=videos.courses.find(x=>x.id===c.id);
 return toCourse({...c,phase:v?.phase||c.phase||"Core learning"},v);
 }),capstone:videos.capstone?.description||"Develop a practical portfolio from the course exercises.",deliverables:videos.capstone?.deliverables};
 }
 const data=await fetchJson("remaining-discipline-syllabuses.json");
 const group=data.disciplines.find(g=>g.slug===slug);
 if(!group)throw Error("Unknown discipline "+slug);
 return {description:group.description,courses:group.courses.map(c=>toCourse(c)),capstone:"Combine the course exercises into a Noventra Technologies portfolio that shows the decisions, practical outputs, quality checks and skills developed in this pathway."};
}
const heading=$("pathway-title"),intro=$("pathway-intro"),stats=$("pathway-count"),grid=$("pathway-courses"),phases=$("pathway-phases"),notice=$("pathway-notice");
heading.textContent=meta[0]+" learning pathway";
intro.textContent=meta[1]||"Explore sequenced specialist courses and practical learning activities.";
const browse=$("pathway-browse");browse.href="../learning-hub.html?discipline="+encodeURIComponent(meta[2]);
try{
 const data=await load();
 const courses=data.courses.sort((a,b)=>a.order-b.order);
 if(!courses.length)throw Error("No courses");
 if(courses.some((c,i)=>!c.id||c.order!==i+1))throw Error("Course order mismatch");
 intro.textContent=data.description||intro.textContent;
 const lessons=courses.reduce((n,c)=>n+c.lessonCount,0);
 const videos=courses.reduce((n,c)=>n+c.videos.length||c.lessonCount,0);
 const free=courses.filter(c=>c.free).length;
 stats.textContent=courses.length+" courses  ·  "+lessons+" lessons  ·  "+videos+" video curriculum topics";
 notice.textContent=free?
 "Three introductory courses are free to study. Other courses currently require membership approval. The lesson and video outlines are for curriculum planning; narrated videos and protected member teaching materials are not yet published.":
 "These are detailed public curriculum outlines. The courses remain member-only, and membership setup is not yet complete. Narrated videos and protected teaching materials are not published here.";
 const unique=[...new Set(courses.map(c=>c.phase))];
 phases.replaceChildren(...unique.map((p,i)=>make("span",String(i+1).padStart(2,"0")+"  "+p,"phase")));
 grid.replaceChildren();
 for(const c of courses){
 const card=make("article",null,"course-card");card.id=c.id;
 card.append(make("div","COURSE "+String(c.order).padStart(2,"0")+" · "+c.phase,"meta"),make("h3",c.title));
 if(c.description)card.append(make("p",c.description,"official"));
 if(c.scenario)card.append(make("p","Scenario: "+c.scenario,"scenario"));
 if(c.deliverable){const p=make("p",null,"artifact");p.append(make("strong","Portfolio activity: "),document.createTextNode(c.deliverable));card.append(p)}
 const intro=make("p",c.lessonCount+" lessons · "+(c.videos.length||c.lessonCount)+" video curriculum topics","course-stat");
 if(c.free)intro.append(make("span"," · Free access","free-pill"));
 card.append(intro);
 const list=c.lessons.length?c.lessons:c.videos;
 if(list.length){
 const accordion=make("details");
 accordion.append(make("summary","Explore "+c.lessonCount+" lessons"));
 const ol=make("ol",null,"course-lessons");
 for(const item of list){const li=make("li");li.append(make("span",item.title));if(item.exercise)li.append(make("p","Practice: "+item.exercise,"lesson-exercise"));ol.append(li)}
 accordion.append(ol);card.append(accordion);
 }
 const route=make("a",c.free?"Open free course ↗":"Membership access ↗","course-access");
 route.href=c.free?"../learning-hub.html?course="+encodeURIComponent(c.id):"../academy-access.html?course="+encodeURIComponent(c.id);
 card.append(route);grid.append(card);
 }
 if(data.capstone){
 $("pathway-capstone").textContent=data.capstone;
 const dl=$("pathway-deliverables");
 if(Array.isArray(data.deliverables)&&data.deliverables.length){
 const ul=make("ul");for(const item of data.deliverables){ul.append(make("li",typeof item==="string"?item:item.deliverable||item.title||""))}dl.replaceChildren(ul)
 }else dl.replaceChildren();
 }
 const anchor=decodeURIComponent(location.hash.slice(1));
 if(anchor){const target=document.getElementById(anchor);if(target){target.classList.add("targeted-course");requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));}}
}catch(error){
 stats.textContent="The curriculum could not be loaded.";
 grid.replaceChildren(make("p","Please refresh this page or return to the Academy catalogue."));
}
})();