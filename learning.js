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
 fetch("knowledge/learning-index.json?v=lesson1-chapter1",{cache:"no-store"}),
 fetch("knowledge/learning-public.json?v=all-free-lessons-focused-20261228",{cache:"no-store"})
 ]);
 if(!a.ok||!b.ok)throw Error("Course catalogue unavailable");
 const index=await a.json(),free=await b.json();
 courses=index.map(c=>({...c,lessons:free.find(f=>f.id===c.id)?.lessons||[]}));
}catch{$("catalogue-count").textContent="Course catalogue unavailable. Please refresh.";return}
try{const r=await fetch("academy/km-video-curriculum.json?v=90",{cache:"no-store"});if(r.ok){const data=await r.json();kmVideoPlans=Array.isArray(data.courses)?data.courses:[]}}catch{}
const client=window.supabase?.createClient?.(apiUrl,publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let passed={},freeFinals={},memberFinals=new Map(),ci=0,li=0,authUser=null,memberStatus=null,memberPassed=new Set(),pendingCourse=null,memberLoaded=new Set(),loadingCourse=false;
try{
 const saved=JSON.parse(localStorage.getItem(localKey)||localStorage.getItem("eirametis-learning-v1")||"{}");
 passed=saved.passed||{};
  freeFinals=saved.freeFinals||{};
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
 const finalPassed=c=>c.preview?freeFinals[c.id]?.passed===true:Boolean(memberFinals.get(c.id)?.passed_at);
 const courseComplete=i=>totalFor(i)>0&&count(i)===totalFor(i)&&finalPassed(courses[i]);
 const courseProgress=i=>({total:totalFor(i)+1,done:count(i)+(courseComplete(i)?1:0)});
const ready=c=>!c.preview&&c.contentStatus==="written_v1";
function courseFilters(){
 return {query:$("course-search").value.trim().toLocaleLowerCase(),discipline:$("discipline").value,level:$("level").value};
}
function matchesCourse(c,{query,discipline,level}){
 return (!discipline||c.discipline===discipline)
  &&(!level||c.level===level)
  &&(!query||[c.title,c.description,c.discipline,c.level].filter(Boolean).join(" ").toLocaleLowerCase().includes(query));
}

const nextLesson=i=>{const n=Array.from({length:totalFor(i)},(_,k)=>k).find(k=>!isPassed(i,k));return n===undefined?Math.max(0,totalFor(i)-1):n};
const freeTotal=()=>courses.filter(c=>c.preview).reduce((n,c)=>n+c.lessons.length,0);
const displayDiscipline=s=>s.replace(/\b[a-z]/g,ch=>ch.toUpperCase());
const disciplineColours={
"Knowledge management":"knowledge","Knowledge governance":"governance","Service management":"service","Change management":"change","Learning and development":"learning","Technical Content":"content","Artificial intelligence":"ai","Human capability":"people","Key user training":"training","Information architecture":"architecture","Knowledge technology":"technology","Knowledge Reports":"reporting","Search Engine Optimization":"seo","Project management":"project","Future-proofing":"future","Development & integration":"development","Support teams":"service"};
const courseColour=c=>disciplineColours[c.discipline]||"other";
 // Editorial key-term primers: concise definitions, chosen for each lesson by title and objective.
 const academyGlossary={"Knowledge management":[["Knowledge","Understanding informed by evidence, context and experience that supports judgement and action."],["Knowledge management","The coordinated practices used to create, capture, find, share, maintain and apply organisational knowledge."],["Tacit knowledge","Know-how and judgement developed through experience that may be difficult to express fully in a document."],["Explicit knowledge","Knowledge that can be articulated and shared through guidance, records, models or procedures."],["Knowledge transfer","An intentional exchange of understanding or skill so another person can apply it in practice."],["Knowledge lifecycle","The stages through which knowledge is identified, developed, validated, shared, used, reviewed and retired."],["Knowledge audit","A structured review of where important knowledge exists, how it is used and where gaps or risks remain."],["Knowledge base","A maintained collection of guidance and answers organised to support specific user tasks."]],"Knowledge governance":[["Governance","Decision rights, responsibilities and controls used to direct and assure an organisational activity."],["Stewardship","Ongoing responsibility for keeping information accurate, appropriate, accessible and maintained."],["Knowledge owner","The person or role accountable for the accuracy and authorised use of particular knowledge."],["Quality assurance","Checks that content meets agreed standards for accuracy, clarity, completeness and usability."],["Information classification","Assigning handling or access requirements according to information sensitivity and risk."],["Retention","The period for which information is kept before review, archiving or authorised disposal."],["Audit trail","A traceable record showing what changed, who approved it and what evidence informed the decision."],["Review cycle","A planned interval and trigger for checking whether knowledge remains current and valid."]],"Service management":[["Service","A means of enabling outcomes that users or customers need without requiring them to manage every underlying activity."],["Service level agreement","An agreed description of expected service performance, including measurable targets and responsibilities."],["Incident","An unplanned interruption or reduction in the quality of a service."],["Service request","A request for an agreed, routine service action such as access, information or fulfilment."],["Problem","An underlying or potential cause of one or more incidents."],["Escalation","Routing an issue to a role with the expertise, authority or capacity needed to resolve it."],["Service transition","The coordinated transfer of a new or changed service into supported operation."],["Continual improvement","An ongoing cycle of observing performance, identifying changes, testing them and measuring outcomes."]],"Change management":[["Organisational change","A change to the way people, processes, technology or responsibilities operate."],["Adoption","The extent to which people use a new way of working correctly and consistently in real tasks."],["Stakeholder","A person or group affected by, contributing to or able to influence a change."],["Readiness","Evidence that people and supporting conditions are prepared to begin a changed way of working."],["Change impact","How a change alters tasks, responsibilities, skills, systems or working conditions."],["Resistance","Concerns or behaviours indicating that a proposed change is not yet understood, accepted or workable."],["Reinforcement","Ongoing support and feedback that help a new practice become sustained behaviour."],["Benefits realisation","Checking whether a change produced the operational or business outcomes it was intended to achieve."]],"Learning and development":[["Learning objective","A statement of what a learner should be able to demonstrate after learning."],["Instructional design","The process of organising content, practice and assessment around observable learning outcomes."],["Training needs analysis","A comparison of required performance with current capability to identify what learning should address."],["Adult learning","Learning shaped by existing experience, relevance, motivation and opportunities to apply knowledge."],["Formative assessment","A learning check that provides feedback during the learning process."],["Learning transfer","Applying new knowledge or skill in actual workplace tasks."],["Job aid","A concise reference or prompt that helps someone perform a task at the moment of need."],["Learning evaluation","Gathering evidence of whether learning activities improved understanding and performance."]],"Technical Content":[["Technical writing","Writing instructions and explanations that help people understand or carry out tasks accurately."],["Audience","The intended readers, including their goals, prior knowledge, responsibilities and access needs."],["Task","A specific action or outcome a reader needs to achieve using the content."],["Plain language","Writing that lets its intended audience find, understand and use information with reasonable effort."],["Procedure","A sequenced set of authorised steps, prerequisites, decisions and expected outcomes."],["Microcontent","Short interface or supporting text that guides a specific action or decision."],["Content model","A defined structure for the fields and relationships used in a type of content."],["Editorial review","A deliberate check of content accuracy, clarity, consistency and suitability before publication."],["Accessibility","Designing information so people with different needs and assistive technologies can use it."]],"Artificial intelligence":[["Artificial intelligence","Computer-based methods that perform tasks involving prediction, pattern recognition or generation."],["Generative AI","AI systems that produce text, images or other outputs from learned patterns and supplied inputs."],["Prompt","Instructions and context provided to an AI system to shape its response."],["Grounding","Connecting an AI response to relevant, checkable evidence or source material."],["Model evaluation","Testing whether an AI system performs reliably against defined tasks, quality criteria and risks."],["Retrieval-augmented generation","A method that supplies retrieved source material to a generative model when producing an answer."],["AI agent","A system that can select or carry out steps toward a goal using available tools within defined boundaries."],["Human oversight","Review, intervention or approval by people where an AI system's actions carry meaningful consequences."]],"Human capability":[["Capability","The demonstrated ability to use knowledge and skills to perform work effectively."],["Competence","Evidence that a person can meet an agreed performance standard in context."],["Proficiency","The degree of independence, complexity and consistency shown when performing a skill."],["Coaching","Structured feedback and support that help someone improve performance through practice."],["Mentoring","Knowledge and experience sharing through an ongoing developmental relationship."],["Peer learning","Learning through exchanging experiences, questions and feedback with colleagues."],["Community of practice","People who improve their shared professional practice through regular interaction."],["Performance support","Guidance, tools and feedback provided close to the moment a task is performed."]],"Key user training":[["Key user","A business-side specialist who helps validate processes, test systems and support colleagues."],["User acceptance testing","Checking that a system supports agreed real-world business scenarios and acceptance criteria."],["Fit-gap analysis","Comparing business requirements with system capabilities to identify matches and differences."],["Master data","Shared core records, such as products, suppliers or customers, used across business processes."],["Work instruction","Practical guidance describing how an authorised user completes a specific task."],["Go-live","The transition point when a solution begins operating for its intended users."],["Support escalation","Passing an unresolved issue to someone with the necessary expertise or authority."],["Change request","A documented proposal to alter an approved system, configuration or process."]],"Information architecture":[["Information architecture","The organisation, labels and relationships that help people find and understand information."],["Taxonomy","An agreed system of categories used to classify and browse information."],["Metadata","Descriptive information about content, such as topic, owner, audience or review date."],["Ontology","A formal model of concepts and the relationships between them."],["Navigation","The structure and controls that help people move between information or tasks."],["Findability","How easily a person can locate a useful, relevant answer through browsing or search."],["Content model","A specification of content types, required fields and relationships."],["Controlled vocabulary","A maintained set of preferred terms and approved variants used consistently."]],"Knowledge technology":[["Knowledge platform","Software used to create, manage, retrieve and maintain knowledge resources."],["Content management system","A platform for authoring, structuring, approving and publishing digital content."],["Search index","A structured representation of content that enables efficient retrieval."],["Connector","An integration that transfers content or metadata between a source and another system."],["Indexing","Processing source content into a form that a search service can retrieve."],["Retrieval","Locating and returning information relevant to a user's query or task."],["Access control","Rules that determine who can view, edit or manage information."],["Synchronisation","Keeping records consistent between systems as source information changes."]],"Knowledge Reports":[["Report","An organised presentation of evidence or performance information for a defined audience and purpose."],["KPI","A key performance indicator: a measure used to track progress against a specific objective."],["Metric","A defined quantitative measure calculated from agreed data and rules."],["Data quality","The fitness of data for a purpose, including accuracy, completeness, consistency and timeliness."],["Dashboard","A visual display of selected measures used to monitor status and detect patterns."],["Baseline","A recorded reference point used to compare subsequent performance."],["Forecast","An estimate of a future outcome based on data, stated assumptions and uncertainty."],["Reporting governance","Ownership, definitions, controls and approvals that make reporting dependable."]],"Search Engine Optimization":[["SEO","Search engine optimization: improving a site's discoverability and usefulness in organic search."],["Search intent","The underlying task or information need motivating a search query."],["Keyword","A word or phrase people use when searching for information."],["Crawling","The process by which search systems discover and request web pages."],["Indexing","The process of processing and storing content for possible inclusion in search results."],["Canonical URL","The preferred URL selected to represent duplicate or substantially similar content."],["Structured data","Machine-readable markup that describes entities or content using an agreed vocabulary."],["Backlink","A link from one website to a page on another website."],["Search visibility","How readily a page or organisation can be discovered for relevant searches."]],"Project management":[["Project","A temporary initiative undertaken to produce a defined change, deliverable or outcome."],["Scope","The work and deliverables agreed to be included or excluded from a project."],["Milestone","A significant point in a project that indicates a decision or deliverable has been reached."],["Dependency","A relationship where one activity or deliverable relies on another."],["Risk","An uncertain event that could affect project objectives."],["Issue","A problem or event that is already affecting the project."],["Stakeholder","A person or group that affects or is affected by the project."],["Handover","The controlled transfer of a deliverable and its operating responsibilities to its recipient."]],"Future-proofing":[["Future-proofing","Designing practices and systems so they can adapt when needs, technologies or conditions change."],["Interoperability","The ability of systems or processes to exchange and use information together."],["Portability","The ability to transfer data or content between environments with limited loss or rework."],["Modularity","Designing components that can be reused or changed independently."],["Resilience","The ability to maintain or recover essential work during disruption."],["Scenario planning","Exploring plausible futures to test choices rather than assuming a single forecast."],["Vendor lock-in","Dependence on one supplier that makes changing platforms difficult or costly."],["Lifecycle","The stages through which a system, content item or capability is created, maintained and retired."]],"Development & integration":[["API","Application programming interface: an agreed way for systems to exchange requests and data."],["REST","A style of web API design using resources and standard HTTP methods."],["JSON","JavaScript Object Notation: a structured, text-based format used to exchange data."],["HTTP","The request-response protocol used by web clients and services."],["Webhook","An event-triggered HTTP message sent from one system to another."],["Authentication","Checking the identity of a user, service or application."],["Authorisation","Determining which actions an identified user or service is allowed to perform."],["Idempotency","A property where repeating the same operation does not create additional unintended effects."],["Integration","Connecting systems so information or work can move across agreed boundaries."]]};
 function buildLessonPrimer(course,lesson){
  const sections=Array.isArray(lesson.sections)?lesson.sections:[];
  const title=String(lesson.title||"").trim();
  const objective=String(lesson.objective||"").trim();
  const paragraphs=String(lesson.body||"").split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  const firstSentence=value=>{
   const clean=String(value||"").replace(/\s+/g," ").trim();
   return clean.match(/^.{20,320}?[.!?](?=\s|$)/)?.[0]||clean.slice(0,280);
  };
  const templatedIntro=v=>/is studied here as part of|is taught here within|not as an isolated definition|the important question is what a person must decide or do differently/i.test(String(v||""));
  const introductoryText=firstSentence(paragraphs.find(x=>x.length>35&&!templatedIntro(x))||sections.find(x=>x.text&&!templatedIntro(x.text))?.text||objective);
  const terms=[];
  const add=(term,definition)=>{
   const name=String(term||"").trim();
   // Terminology must describe a single concept, never a lesson title or sentence.
   if(!/^[A-Za-z][A-Za-z-]*$/.test(name)||name.length<3||!definition||terms.some(x=>x[0].toLowerCase()===name.toLowerCase()))return;
   terms.push([name,firstSentence(definition)]);
  };
  const explicit=Array.isArray(lesson.keyTerms)?lesson.keyTerms.filter(x=>x&&x.term&&x.definition):[];
  for(const item of explicit)add(item.term,item.definition);
  if(course.id==="knowledge-basics"&&title.toLowerCase()==="meaning of knowledge"){
   terms.length=0;
   add("Knowledge","Knowledge is understanding developed through learning or experience that enables someone to interpret a situation.");
   add("Understanding","Understanding is the ability to grasp the meaning of information and explain what it means.");
   add("Judgement","Judgement is the ability to evaluate what is known and decide how to respond.");
  }
  const text=(title+" "+objective+" "+paragraphs.join(" ")+" "+sections.map(s=>s.text||"").join(" ")).toLowerCase();
  const glossary=[...Object.values(academyGlossary).flat()];
  const ranked=[];
  const prior=course.lessons.slice(0,Math.max(0,course.lessons.indexOf(lesson)));
  for(const [term,definition] of glossary){
   if(!/^[A-Za-z][A-Za-z-]*$/.test(term))continue;
   const key=term.toLowerCase();
   const rx=new RegExp("(^|[^a-z0-9])"+key.replace(/[^\w]/g,"\$&")+"(?=$|[^a-z0-9])","i");
   if(!rx.test(text))continue;
   if(prior.some(previous=>rx.test((String(previous.title||"")+" "+String(previous.objective||"")+" "+String(previous.body||"")).toLowerCase())))continue;
   const score=(title.toLowerCase().includes(key)?30:0)+(objective.toLowerCase().includes(key)?12:0);
   ranked.push({term,definition,score});
  }
  ranked.sort((a,b)=>b.score-a.score||a.term.length-b.term.length);
  for(const item of ranked){if(terms.length>=3)break;add(item.term,item.definition)}
  // Where no vocabulary entry exists, choose a short, relevant single-word concept.
  if(!terms.length){
   const words=title.match(/[A-Za-z][A-Za-z-]{3,}/g)||[];
   const stop=new Set(["what","with","from","into","your","company","using","about","through","building","understand","understanding","practice","practical","meaning","creating","learning"]);
   const word=words.find(w=>!stop.has(w.toLowerCase()))||words[0];
   if(word)add(word,objective||introductoryText);
  }
  return {intro:introductoryText,terms:terms.slice(0,3)};
 }

function save(){
 saveMemberPosition();
 try{localStorage.setItem(localKey,JSON.stringify({passed,freeFinals,ci:courses[ci]?.preview?ci:0,li:courses[ci]?.preview?li:0}))}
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
  title.textContent=memberStatus==="approved"?"Academy account · Access active":memberStatus==="pending"?"Awaiting administrator approval":"Academy membership status";
  msg.textContent=(authUser.email||"Signed-in learner")+" · "+(memberStatus==="approved"?"Member courses unlocked. Continue learning or browse the catalogue.":memberStatus==="pending"?"Your account is awaiting manual approval. Free courses remain available.":memberStatus==="suspended"?"Your member access is suspended.":"Member course access is not available.");
 }else{
  $("academy-member-gate").classList.remove("is-approved");
  title.textContent="Sign in to unlock your approved courses";
  msg.textContent="Five introductory courses are free. Sign in to access your approved member courses.";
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
  memberPassed.clear();memberLoaded.clear();memberFinals.clear();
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
     const finals=await client.from("academy_course_assessment_results").select("course_id,best_score,last_score,question_count,passed_at").eq("user_id",user.id).limit(1000);
     if(finals.error)throw finals.error;
     memberFinals=new Map((finals.data||[]).map(row=>[row.course_id,row]));
    const resume=await client.from("academy_learner_resume").select("course_id,lesson_index").eq("user_id",user.id).maybeSingle();
    if(!resume.error)lastViewed=resume.data;
   }else{
    memberPassed.clear();memberLoaded.clear();memberFinals.clear();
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
 // The header measures progress across the entire Academy catalogue.
 // Member records are counted when the signed-in learner's data is available.
 const totals=courses.reduce((acc,c,i)=>{
  const lessons=totalFor(i);
  acc.lessonsTotal+=lessons;
  acc.lessonsPassed+=count(i);
  if(finalPassed(c))acc.finalsPassed++;
  if(courseComplete(i))acc.coursesCompleted++;
  return acc;
 },{lessonsTotal:0,lessonsPassed:0,finalsPassed:0,coursesCompleted:0});
 const checkpoints=totals.lessonsTotal+courses.length;
 $("course-count").textContent=totals.coursesCompleted+"/"+courses.length;
 $("lesson-count").textContent=totals.lessonsPassed+"/"+totals.lessonsTotal;
 $("percent").textContent=checkpoints?Math.round((totals.lessonsPassed+totals.finalsPassed)/checkpoints*100)+"%":"0%";
}
function picker(){
 const select=$("academy-course-select"),current=courses[ci];
 const available=courses.filter(c=>c.preview||(memberStatus==="approved"&&c.contentStatus==="written_v1"));
 available.sort((a,b)=>a.catalogueNumber-b.catalogueNumber);
 select.replaceChildren();
 let currentGroup=null,groupNode=null;
 for(const c of available){
  if(c.discipline!==currentGroup){
   currentGroup=c.discipline;groupNode=document.createElement("optgroup");
   groupNode.label=displayDiscipline(c.discipline);select.append(groupNode);
  }
  const access=c.preview?" · Free":"";
  const option=el("option",String(c.catalogueNumber).padStart(3,"0")+" · "+c.title+access);
  option.value=c.id;groupNode.append(option);
 }
 if(current&&!current.preview&&current.contentStatus!=="written_v1"){
  const pending=document.createElement("optgroup");pending.label="COURSE IN DEVELOPMENT";
  const option=el("option",current.title+" · Syllabus only");option.value=current.id;
  pending.append(option);select.prepend(pending);
 }
 select.value=current?.id||available[0]?.id||"";
}
// Six accessible, consistent illustrated placeholders for the entire course catalogue.
// A future course-specific thumbnail URL may override the illustration without changing the card.
function courseThumbnail(c){
 const topic=(c.discipline||"").toLowerCase();
 if(topic.includes("artificial intelligence")||topic.includes("ai "))return "ai";
 if(topic.includes("information architecture")||topic.includes("technical content"))return "architecture";
 if(topic.includes("human capability")||topic.includes("key user")||topic.includes("learning")||topic.includes("support team"))return "people";
 if(topic.includes("reporting"))return "delivery";
 if(topic.includes("search engine optimization"))return "architecture";
 if(topic.includes("governance")||topic.includes("future-proofing"))return "governance";
 if(topic.includes("project")||topic.includes("development")||topic.includes("technology"))return "delivery";
 return "knowledge";
}
function courseThumbnailNode(c){
 const visual=el("div");visual.className="academy-card-visual";
 const kind=courseThumbnail(c),placeholder="assets/course-thumbnails/"+kind+".svg";
 const img=document.createElement("img");img.className="academy-card-image";
 img.src=typeof c.thumbnail==="string"&&c.thumbnail.trim()?c.thumbnail:placeholder;
 img.alt="";img.loading="lazy";img.decoding="async";img.width=640;img.height=360;
 img.addEventListener("error",()=>{if(!img.src.endsWith(placeholder))img.src=placeholder});
 const badge=el("span",c.preview?"FREE COURSE":"MEMBER COURSE");badge.className="academy-card-access-badge";
 visual.append(img,badge);
 return visual;
}
function catalogue(){
 const filters=courseFilters(),d=filters.discipline,items=[];
 courses.forEach((c,i)=>{
  if(!matchesCourse(c,filters))return;
  const card=el("article",""),heading=el("h3",""),link=el("a",c.title);
  link.href="learning-hub.html?course="+encodeURIComponent(c.id);
  link.className="academy-course-title-link";
  link.addEventListener("click",e=>{if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();open(i,0)}});
  heading.append(link);
  card.classList.add("academy-catalogue-card");
   card.dataset.courseGroup=courseColour(c);
  card.append(courseThumbnailNode(c));
  const content=el("div");content.className="academy-card-content";
  const metadata=el("div");metadata.className="academy-card-meta";
   metadata.append(el("small","Course "+String(c.catalogueNumber).padStart(3,"0")+" · "+c.level));
   const tag=el("span",displayDiscipline(c.discipline));tag.className="academy-discipline-tag";metadata.append(tag);
   content.append(metadata,heading,el("p",c.description));
  card.append(content);
  const available=!c.preview&&c.contentStatus==="written_v1";
  const lessonsFinished=count(i)===totalFor(i)&&totalFor(i)>0;
   const courseStatus=courseComplete(i)?"✓ Course completed · Final passed":lessonsFinished?"Lessons complete · Final assessment required":c.preview?count(i)+"/"+c.lessons.length+" lessons passed":c.lessonCount+" lessons · "+(available?(memberStatus==="approved"?"Available to study":"Approved members"):"Member syllabus · Lessons in development");
   card.append(el("p",courseStatus));
  const bar=document.createElement("progress");const progress=courseProgress(i);bar.max=progress.total||1;bar.value=c.preview||memberStatus==="approved"?progress.done:0;bar.hidden=!c.preview&&!(available&&memberStatus==="approved");bar.setAttribute("aria-label",c.title+" study progress");card.append(bar);
  const title=lessonsFinished&&!courseComplete(i)?"Take final assessment":courseComplete(i)?"Review completed course":c.preview?(count(i)?"Continue course":"Start learning"):!available?"View course status":memberStatus==="approved"?(count(i)?"Continue course":"Start learning"):memberStatus==="pending"?"Awaiting approval":"Sign in to study";
  card.append(button(title,()=>open(i,(c.preview||available&&memberStatus==="approved")?nextLesson(i):0)));
  if(c.discipline==="Key user training"){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/key-user-training-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  if(c.discipline==="Technical Content"){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/content-creation-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  if(c.discipline==="Knowledge management"){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/knowledge-management-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  const other={"Artificial intelligence":"artificial-intelligence","Human capability":"human-capability","Information architecture":"information-architecture","Governance":"governance","Knowledge technology":"knowledge-technology","Development & integration":"development-integration","Project management":"project-management","Future-proofing":"future-proofing"};
  if(other[c.discipline]){const a=el("a","View lesson curriculum ↗");a.className="academy-course-pathway-link";a.href="academy/"+other[c.discipline]+"-pathway.html#"+encodeURIComponent(c.id);card.append(a)}
  items.push({card,discipline:c.discipline,order:c.catalogueNumber||999,title:c.title});
 });
 items.sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title));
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
 "support-knowledge:Where support knowledge breaks down":{
  title:"Six places where support knowledge can break down",kind:"cards",
  labels:["Availability","Findability","Clarity","Trust & currency","Applicability","Process fit"],
  caption:"Use these lenses to investigate a real support task. More than one failure point may be present."
 },
 "support-knowledge:Turn resolved tickets into trusted knowledge":{title:"From a resolved case to trusted guidance",kind:"flow",labels:["Select case","Verify facts","Structure steps","Owner validates","Agent tests","Publish & review"],caption:"A ticket becomes reusable knowledge only after the resolution and its boundaries have been checked."},
 "support-knowledge:Make knowledge findable during a live interaction":{title:"The support agent's retrieval journey",kind:"flow",labels:["Real request","Search language","Relevant result","Check scope","Apply or escalate"],caption:"Findability includes recognising that the result is approved and relevant—not just locating a page."},
 "support-knowledge:Handle exceptions and escalate safely":{title:"A safe support decision has clear boundaries",kind:"cards",labels:["Standard case","Missing evidence","Failed verification","Unclear authority","Security concern"],caption:"The right route depends on evidence, permissions and risk. Exceptions need an explicit stop or escalation path."},
 "support-knowledge:Coach agents and create a feedback loop":{title:"Close the knowledge feedback loop",kind:"flow",labels:["Agent flags issue","Owner triages","Expert verifies","Content updated","Agent tests","Team informed"],caption:"Feedback creates improvement only when the decision and outcome are communicated back to the team."},
 "support-knowledge:Measure improvement and present your team plan":{title:"Measure the outcome, not just the activity",kind:"cards",labels:["Findability","Resolution quality","Repeat contact","Escalation quality","Agent confidence","Safety"],caption:"Use balanced measures so speed does not come at the expense of correct and safe support."},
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

// Curated concept diagrams are added only where the visual relationship helps understanding.
Object.assign(lessonFigures,{
 "knowledge-basics:Meaning of knowledge":{
  title:"How observations become usable knowledge",kind:"flow",
  labels:["Data","Information","Knowledge","Judgement","Action"],
  descriptions:[
   "Individual facts or observations.",
   "Facts organised with relevant context.",
   "Interpreting evidence using understanding and experience.",
   "Deciding what the evidence supports and what remains uncertain.",
   "Taking an appropriate, authorised next step."
  ],
  examples:["Failed login recorded","Which account, system and time?","What explanations fit the evidence?","Verify identity and check relevant controls","Resolve safely or escalate"],
  caption:"A conceptual model, not an automatic conversion. Context, evidence and judgement determine whether an action is warranted."
 },
 "knowledge-basics:Data, Information, Knowledge and Judgement":{
  title:"Data → Information → Knowledge → Judgement",kind:"flow",
  labels:["Data","Information","Knowledge","Judgement"],
  descriptions:["Raw recorded facts.","Facts organised to answer a question.","Understanding what evidence means in context.","A reasoned choice that considers uncertainty and authority."],
  examples:["A log reports an unsuccessful sign-in","The event occurred after account lockout","The failure may reflect a policy control, not a wrong password","Check authorised recovery conditions before acting"],
  caption:"Different stages can overlap. A record by itself does not establish a diagnosis or authorise action."
 },
 "knowledge-basics:Context and validity":{
  title:"When can this knowledge be trusted?",kind:"cards",
  labels:["Source","Context","Currency","Scope","Authority"],
  descriptions:["Where did the claim originate?","Which conditions affect its meaning?","Is it still current?","To which task or situation does it apply?","Who may approve or use the guidance?"],
  caption:"Trust depends on evidence and suitability for the actual decision, not simply on whether information is available."
 },
 "knowledge-basics:Individual and collective knowledge":{
  title:"From individual expertise to shared capability",kind:"flow",
  labels:["Experience","Explain","Validate","Share","Apply"],
  descriptions:["Recognise useful know-how.","Describe decisions, context and exceptions.","Test accuracy with another specialist.","Use guidance, coaching and peer exchange.","Observe whether others can perform the task."],
  caption:"Collective capability requires more than storing an expert's notes: others must be able to apply and question them."
 },
 "knowledge-basics:Creating, Learning and Sharing Knowledge":{
  title:"Learning and knowledge reinforcement loop",kind:"flow",
  labels:["Observe","Explain","Practice","Feedback","Refine"],
  descriptions:["Identify a real learning need.","Make principles and evidence understandable.","Try a relevant task or scenario.","Check the result and reasoning.","Update the guidance or skill."],
  caption:"Learning improves when people practise and use feedback to correct their understanding."
 },
 "km:Knowledge as capability":{
  title:"What turns knowledge into capability?",kind:"flow",
  labels:["Find","Understand","Decide","Apply","Verify"],
  descriptions:["Locate a trusted source.","Check meaning and context.","Choose an authorised response.","Perform the task.","Confirm the outcome and capture feedback."],
  caption:"A repository is an input. Capability is demonstrated by reliable performance in real work."
 },
 "km:Knowledge lifecycle":{
  title:"The seven-stage knowledge lifecycle",kind:"flow",
  labels:["Discover","Strategise","Architect","Develop","Activate","Govern","Optimise"],
  descriptions:["Understand user needs and gaps.","Prioritise outcomes and resources.","Define structures and relationships.","Create and validate content.","Make knowledge available in work.","Maintain ownership and controls.","Improve using evidence and feedback."],
  caption:"The stages are connected and iterative. Governance applies throughout, not only after publication."
 },
 "km-practice:People, process and technology":{
  title:"Three connected conditions for effective KM",kind:"cards",
  labels:["People","Processes","Technology"],
  descriptions:["Contribute expertise, exercise judgement and provide feedback.","Define ownership, quality checks, review and authorised actions.","Support capture, findability, access and reuse."],
  caption:"Each element supports the others. Better software cannot make unvalidated guidance reliable."
 },
 "km-practice:Explicit and tacit knowledge":{
  title:"Complementary ways knowledge is shared",kind:"cards",
  labels:["Explicit knowledge","Tacit knowledge"],
  descriptions:["Documented steps, policies, diagrams and decision records.","Experience, pattern recognition, practical skill and judgement."],
  examples:["Transfer through reviewed guidance.","Transfer through practice, observation and feedback."],
  caption:"Some work needs both an instruction and the ability to recognise exceptions."
 },
 "content-writing-fundamentals:Start with the reader and the task":{
  title:"Five questions before drafting guidance",kind:"flow",
  labels:["Reader","Task","Moment","Authority","Outcome"],
  descriptions:["Who needs the content?","What must they do?","When and where will they need it?","Which actions and rules are approved?","What does successful completion look like?"],
  caption:"A useful instruction is designed around the reader's work, not around an available template."
 },
 "content-writing-fundamentals:Plain text versus screenshots":{
  title:"Choose the right form of instruction",kind:"cards",
  labels:["Text-first steps","Annotated screenshots","Both together"],
  descriptions:["Best for searchable, accessible, maintainable sequences and decisions.","Useful when location or visual recognition is essential.","Use concise text for the action and an image only where it resolves ambiguity."],
  caption:"Screenshots supplement—not replace—accessible instructions and descriptive text."
 },
 "content-writing-fundamentals:Write step-by-step system instructions":{
  title:"An instruction that supports safe task completion",kind:"flow",
  labels:["Before","Action","Decision","Exception","Check"],
  descriptions:["Prerequisites and permissions.","Clear steps in task order.","What to do when conditions differ.","Where to stop or escalate.","How to confirm success."],
  caption:"Well-written procedures communicate boundaries and results, not just clicks."
 },
 "support-knowledge:Where support knowledge breaks down":{
  title:"Six points of failure in support knowledge",kind:"cards",
  labels:["Availability","Findability","Clarity","Trust & currency","Applicability","Process fit"],
  descriptions:["Guidance is absent or inaccessible.","Search language fails to surface it.","Instructions are confusing or incomplete.","Ownership or validity is uncertain.","The advice does not match the situation.","Access, approval or workflow prevents completion."],
  caption:"Diagnose the actual failure before adding articles or changing a tool."
 },
 "support-knowledge:Turn resolved tickets into trusted knowledge":{
  title:"From a resolved case to reusable guidance",kind:"flow",
  labels:["Select case","Verify facts","Structure steps","Validate","Test","Publish"],
  descriptions:["Choose a repeatable, useful scenario.","Separate observation from assumption.","Include applicability, actions and exceptions.","Check with the accountable expert.","Ask someone new to try it.","Assign ownership and a review trigger."],
  caption:"A successful action in one ticket is not automatically safe guidance for every future case."
 }
});

Object.assign(lessonFigures,{
 "content-writing-fundamentals:Plain language and clear structure":{
  title:"Choose a structure that matches the reader's task",kind:"cards",
  labels:["Numbered steps","Bulleted options","Comparison table"],
  descriptions:["Use when actions must be completed in a particular sequence.","Use for independent items or conditions that do not require a fixed order.","Use when readers must compare distinct alternatives by the same criteria."],
  examples:["Submit, then verify the request.","Prerequisites for an account.","Text guidance versus a screenshot."],
  caption:"Structure should clarify relationships. It cannot replace an explicit approval condition or an accessible instruction."
 },
 "content-writing-fundamentals:Make content findable in systems and search":{
  title:"The path from a real query to a trustworthy answer",kind:"flow",
  labels:["User language","Search signals","Authoritative result","Scope check","Task outcome"],
  descriptions:["Capture the words users actually type.","Use titles, synonyms and relevant metadata.","Return the approved source rather than competing copies.","Verify version, audience and permissions.","Check whether the user resolved the intended task."],
  caption:"A high ranking is only useful when the result is authoritative, applicable and usable."
 },
 "content-writing-fundamentals:Accessibility and inclusive content design":{
  title:"Accessible instructions work through more than one route",kind:"cards",
  labels:["Semantic headings","Text-first actions","Meaningful alternatives","Keyboard pathway"],
  descriptions:["Express the reading order and hierarchy of the task.","Name the action and result without relying on colour or position.","Describe information conveyed by images and diagrams.","Ensure controls, links and steps can be reached without a mouse."],
  caption:"Accessibility is tested through task completion—not just by including alternative text."
 },
 "content-writing-fundamentals:Quality, ownership and maintenance":{
  title:"A maintained knowledge article has an operating cycle",kind:"flow",
  labels:["Author","Validate","Publish","Monitor","Revise"],
  descriptions:["Write against the real user task.","Confirm process accuracy and usability.","Release an approved, traceable version.","Watch for changes, failed searches and user feedback.","Update the text and dependent visuals, then retest."],
  caption:"Ownership and change triggers keep guidance reliable after the initial publication."
 },
 "content-writing-fundamentals:Build and review a complete knowledge article":{
  title:"The publication-readiness checklist",kind:"flow",
  labels:["Task scope","Safe steps","Exceptions","Findability","Validation"],
  descriptions:["Confirm reader, prerequisites and intended result.","Use observable actions and verifiable outcomes.","Describe stop conditions and escalation.","Include search language, metadata and access rules.","Run routine and exception tests with owner approval."],
  caption:"An article is ready when a representative user can complete the authorised task, including handling exceptions."
 },
 "knowledge-basics:Meaning of knowledge":{
  title:"From a recorded event to a responsible action",kind:"flow",
  labels:["Observation","Context","Interpretation","Decision","Verification"],
  descriptions:["A log records an unsuccessful sign-in.","Check which account, system and policy apply.","Consider multiple plausible explanations.","Select an authorised next step or escalate.","Confirm the outcome and record evidence."],
  caption:"Information becomes useful when it supports justified, contextual decisions rather than immediate assumptions."
 },
 "km-practice:Value and measurement":{
  title:"Measure the work outcome—not just use of the portal",kind:"flow",
  labels:["Baseline","Activity","Application","Outcome","Decision"],
  descriptions:["Record the current task result.","Observe article use and search.","Check how guidance is applied.","Compare correctness, effort and risk.","Improve, expand or stop based on the evidence."],
  caption:"A rise in content traffic is not proof of improved task performance."
 },
 "support-knowledge:Make knowledge findable during a live interaction":{
  title:"From a support query to an actionable result",kind:"flow",
  labels:["Request","Search terms","Relevant guidance","Scope","Decision"],
  descriptions:["Understand the customer's real task.","Use the words agents or customers recognise.","Identify the current approved answer.","Check case type, authority and conditions.","Act within scope or escalate safely."],
  caption:"Retrieval quality includes choosing the correct source and knowing when not to use it."
 }
});
function makeTextbookFigure(courseId,lessonTitle){
 const spec=lessonFigures[courseId+":"+lessonTitle];if(!spec)return null;
 const figure=document.createElement("figure");figure.className="academy-textbook-figure academy-figure-"+spec.kind;
 figure.setAttribute("aria-label",spec.title);
 const head=el("div","FIGURE · "+spec.title);head.className="academy-figure-heading";figure.append(head);
 const diagram=document.createElement("ol");diagram.className="academy-figure-diagram";
 for(let i=0;i<spec.labels.length;i++){
  const item=document.createElement("li");item.className="academy-figure-item";
  const top=document.createElement("div");top.className="academy-figure-item-top";
  const number=el("span",String(i+1).padStart(2,"0"));number.className="academy-figure-number";
  const name=el("strong",spec.labels[i]);name.className="academy-figure-name";
  top.append(number,name);item.append(top);
  if(spec.descriptions?.[i]){const desc=el("p",spec.descriptions[i]);desc.className="academy-figure-description";item.append(desc)}
  if(spec.examples?.[i]){const example=el("small",spec.examples[i]);example.className="academy-figure-example";item.append(example)}
  diagram.append(item);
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
function renderCourseResources(c){
 const panel=$("academy-course-resources");
 if(!panel)return;
 panel.replaceChildren();
 const guideUrls={
  "km":"academy/guides/knowledge-management-foundations.html",
  "km-practice":"academy/guides/what-is-knowledge-management.html",
  "knowledge-basics":"academy/guides/what-is-knowledge.html"
 };
 const links=[];
 // These shared resource pages currently contain content for the named courses only.
 if(["knowledge-basics","km-practice","km","support-knowledge"].includes(c.id)){
  links.push(["Workbook and exercises","academy/km-practice-workbooks.html?course="+encodeURIComponent(c.id)]);
 }
 if(["knowledge-basics","km-practice","km"].includes(c.id)){
  links.push(["Course practice assessment","academy/km-practice-assessments.html?course="+encodeURIComponent(c.id)]);
 }
 if(guideUrls[c.id])links.push(["Printable course study guide",guideUrls[c.id]]);
 if(c.id==="support-knowledge")links.push(["Knowledge Hub practice articles","knowledge-hub.html"]);
 if(!links.length){panel.hidden=true;return}
 const heading=el("h3","Course resources");heading.id="academy-course-resources-title";
 panel.setAttribute("aria-labelledby",heading.id);
 const description=el("p","Resources for the complete course, not separate lesson pages.");
 const list=document.createElement("ul");list.className="academy-course-resources-list";
 for(const [label,href] of links){
  const item=document.createElement("li"),a=el("a",label+" ↗");
  a.href=href;a.className="academy-course-resource-link";
  if(href.startsWith("academy/guides/")){a.target="_blank";a.rel="noopener noreferrer"}
  item.append(a);list.append(item);
 }
 panel.append(heading,description,list);panel.hidden=false;
}
function render(){
 const c=courses[ci];if(!c)return;
 renderStats();catalogue();picker();
 const completed=count(ci),total=c.lessons.length,progress=courseProgress(ci),courseDone=courseComplete(ci);
 $("course-progress-percent").textContent=(progress.total?Math.round(progress.done/progress.total*100):0)+"%";
 $("course-progress-bar").max=progress.total||1;$("course-progress-bar").value=progress.done;
 $("course-progress-count").textContent=completed+" of "+total+" lessons · Final assessment "+(courseDone?"passed":completed===total?"required":"pending");
 renderCourseResources(c);
 const nav=$("lesson-nav");
 nav.replaceChildren(...c.lessons.map((x,i)=>{const b=button((isPassed(ci,i)?"✓ ":"")+(i+1)+". "+x.title,()=>{li=i;save();render()});b.setAttribute("aria-pressed",String(li===i));return b}));
 if(total){const finalNav=button(courseDone?"✓ Final assessment passed":"Final assessment · 80% to pass",()=>{
  li=total-1;save();render();$("academy-course-final")?.scrollIntoView({block:"start",behavior:"smooth"});
 });finalNav.id="academy-course-final-nav";finalNav.className="academy-final-nav";finalNav.disabled=completed!==total;
 finalNav.title=completed===total?"Open final course assessment":"Complete all lessons to unlock the final assessment";nav.append(finalNav);}
 $("reset-learning").hidden=!c.preview;
 const video=$("academy-video"),lesson=$("lesson"),quiz=$("quiz"),feedback=$("feedback");
 video.replaceChildren();lesson.replaceChildren();quiz.replaceChildren();feedback.textContent="";
 $("academy-course-final")?.remove();
 $("previous").disabled=li===0||total===0;$("next").disabled=total===0||li===total-1;
 $("course-completion").textContent=courseDone?"Course completed ✓ · Final assessment passed at 80% or higher.":completed===total&&total>0?"All lessons complete. Pass the final assessment at 80% or higher to complete this course.":"Course completion requires all lessons and a passing final assessment.";
 $("related").href=c.related||"knowledge-hub.html";
 if(!total){
  lesson.append(el("h2",c.title),el("p",c.contentStatus==="written_v1"?"This course is temporarily unavailable. Please refresh to try again.":"The course syllabus is available, but its full member lessons have not been released yet."));
  const a=el("a","View course syllabus ↗");
  const slugs={"Knowledge management":"knowledge-management","Key user training":"key-user-training","Technical Content":"content-creation","Artificial intelligence":"artificial-intelligence","Human capability":"human-capability","Information architecture":"information-architecture","Governance":"governance","Knowledge technology":"knowledge-technology","Development & integration":"development-integration","Project management":"project-management","Future-proofing":"future-proofing"};
  a.href="academy/"+(slugs[c.discipline]||"knowledge-management")+"-pathway.html#"+encodeURIComponent(c.id);lesson.append(a);return;
 }
 const current=c.lessons[li],parts=[el("p","CHAPTER "+String(li+1).padStart(2,"0")+" / "+total+" · "+c.title),el("h2",current.title)];
 if(current.estimatedMinutes){const p=el("p","Suggested study time: "+current.estimatedMinutes+" minutes");p.className="academy-lesson-time";parts.push(p)}
 // The first chapter now teaches key terminology instead of listing prerequisites.
 // Learning objectives are presented once, in the highlighted panel above the main reading.
 const detailedObjectives=current.learningObjectives||(current.sections||[]).find(s=>/^learning objectives?$/i.test(s.heading||""))?.text;
 const objectiveText=String(detailedObjectives||current.objective||"").trim();
 const primer=buildLessonPrimer(c,current);
 parts.push(el("h3","Key concepts and terminology"));
 // Section 1 is exclusively the glossary: no opening prose or duplicate subheading.
 const glossaryList=document.createElement("dl");glossaryList.className="academy-primer-terms";
 for(const [term,definition] of primer.terms){
  const item=document.createElement("div");item.className="academy-primer-term";
  item.append(el("dt",term),el("dd",definition));glossaryList.append(item);
 }
 parts.push(glossaryList);


 // Introduce context within section 2, rather than beneath the terminology.
 // Preserve authored body paragraphs without duplicating text already in the first teaching section.
 const bodyParts=String(current.body||"").split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 // Avoid showing duplicated broad template sections in member lessons.
 const repeatedMemberSection=s=>!c.preview&&(current.sections||[]).length>=7&&/^(why the concept matters|why it matters in practice|apply this at your company)$/i.test(String(s.heading||"").trim());
 const teachingSections=Array.isArray(current.sections)?current.sections.filter(s=>
  (s.text||s.bullets?.length||s.steps?.length)&&s.text!==current.body
  &&!repeatedMemberSection(s)
  &&!/^learning objectives?$/i.test(s.heading||"")
  &&!(/^(put it into practice|practical exercise|check your work|apply the idea|practical workbook|self-check and reflection|reflect and apply)$/i.test(String(s.heading||"").trim()))
 ):[];
 const appendLessonContext=(firstSection)=>{
  const existing=String(firstSection?.text||"").replace(/\s+/g," ").trim().toLowerCase();
  const heading=String(current.title||"").trim().toLowerCase();
  const candidates=[];
  if(primer.intro&&!existing.includes(String(primer.intro).replace(/\s+/g," ").trim().toLowerCase())){
   candidates.push(primer.intro);
  }
  for(const body of bodyParts){
   if(body.toLowerCase()===heading||/is studied here as part of|is taught here within|not as an isolated definition|the important question is what a person must decide or do differently/i.test(body))continue;
   // Do not show the same sentence twice when an intro already extracts it.
   let extra=body.startsWith(primer.intro)?body.slice(primer.intro.length).trim():body;
   if(!extra||existing.includes(extra.replace(/\s+/g," ").trim().toLowerCase()))continue;
   if(candidates.some(t=>t.includes(extra)))continue;
   candidates.push(extra);
  }
  for(const text of candidates){
   const paragraph=el("p",text);
   paragraph.className="academy-chapter-opening";
   parts.push(paragraph);
  }
 };
 if(!teachingSections.length){
  parts.push(el("h3","Lesson context"));
  appendLessonContext(null);
 }

 const activityPattern=/^(put it into practice|practical exercise|check your work|apply the idea|practical workbook|self-check and reflection|reflect and apply)$/i;
 const activitySections=Array.isArray(current.sections)?current.sections.filter(s=>activityPattern.test(String(s.heading||"").trim())&&(s.text||s.bullets?.length||s.steps?.length)):[];
 if(Array.isArray(current.sections))for(const s of current.sections)if((s.text||s.bullets?.length||s.steps?.length)&&s.text!==current.body&&!repeatedMemberSection(s)&&!/^learning objectives?$/i.test(s.heading||"")&&!activityPattern.test(String(s.heading||"").trim())){
  parts.push(el("h3",s.heading||"Topic"));
  if(s===teachingSections[0])appendLessonContext(s);
  // Preserve inline emphasis in authored learning material without injecting HTML.
  const appendTeachingInline=(node,value)=>{
   const bits=String(value).split(/(\*\*[^*]+\*\*)/g);
   for(const bit of bits){
    if(bit.startsWith("**")&&bit.endsWith("**")&&bit.length>4)node.append(el("strong",bit.slice(2,-2)));
    else if(bit)node.append(document.createTextNode(bit));
   }
  };
  // Keep explanatory prose as paragraphs; only render actual list items as lists.
  const appendTextBlocks=(value)=>{
   for(const block of String(value).split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean)){
    let paragraphLines=[],listItems=[],listType=null;
    const flushParagraph=()=>{if(paragraphLines.length){const p=document.createElement("p");appendTeachingInline(p,paragraphLines.join(" "));parts.push(p);paragraphLines=[]}};
    const flushList=()=>{if(listItems.length){const list=document.createElement(listType==="ordered"?"ol":"ul");list.className=listType==="ordered"?"academy-section-steps":"academy-section-bullets";for(const item of listItems)list.append(el("li",item));parts.push(list);listItems=[];listType=null}};
    for(const rawLine of block.split(/\r?\n/)){
     const line=rawLine.trim();
     if(!line){flushParagraph();flushList();continue}
     const bullet=line.match(/^[-*•▪◦]\s+(.+)$/);
     const numbered=line.match(/^\d+[.)]\s+(.+)$/);
     const nextType=bullet?"unordered":numbered?"ordered":null;
     if(nextType){
      flushParagraph();
      if(listType&&listType!==nextType)flushList();
      listType=nextType;listItems.push((bullet||numbered)[1].trim());
     }else{
      flushList();paragraphLines.push(line);
     }
    }
    flushParagraph();flushList();
   }
  };
  if(s.text)appendTextBlocks(s.text);
  if(Array.isArray(s.bullets)&&s.bullets.length){
   const list=document.createElement("ul");list.className="academy-section-bullets";
   for(const item of s.bullets){
    const li=document.createElement("li");
    if(typeof item==="string")li.textContent=item;
    else li.append(el("strong",item.label||""),document.createTextNode(item.label?" — "+(item.text||""):(item.text||"")));
    list.append(li);
   }
   parts.push(list);
  }
  if(Array.isArray(s.steps)&&s.steps.length){
   const list=document.createElement("ol");list.className="academy-section-steps";
   for(const item of s.steps)list.append(el("li",item));
   parts.push(list);
  }
  if(s.closing)appendTextBlocks(s.closing);
  if(s.decisionGuide&&["situation","check","action","evidence"].every(key=>typeof s.decisionGuide[key]==="string"&&s.decisionGuide[key].trim())){
   const guide=document.createElement("aside");guide.className="academy-decision-guide";
   guide.setAttribute("aria-label","Applying this concept: evidence to action");
   guide.append(el("h4","From situation to decision"));
   const list=document.createElement("dl");list.className="academy-decision-guide-grid";
   const labels=[["situation","01 · Situation"],["check","02 · Check the evidence"],["action","03 · Reasoned action"],["evidence","04 · What good looks like"]];
   for(const [key,label] of labels){
    const item=document.createElement("div");item.className="academy-decision-guide-step";
    item.append(el("dt",label),el("dd",s.decisionGuide[key]));list.append(item);
   }
   guide.append(list);parts.push(guide);
  }
 }
 // Reflection appears within the shared course activity below.
 const takeaways=current.keyTakeaways||current.takeaways;
 if(Array.isArray(takeaways)&&takeaways.length){const ul=document.createElement("ul");ul.className="academy-takeaways";for(const t of takeaways)ul.append(el("li",t));parts.push(el("h3","Key takeaways"),ul)}
 // Preserve the original lesson wording while giving each topic a readable section.
 const lessonHead=document.createElement("header");lessonHead.className="academy-reading-header";
 if(!c.preview){const note=el("p","Member lesson · Draft content pending editorial review");note.className="academy-lesson-draft-note";parts.splice(1,0,note)}
 const lessonBody=document.createElement("div");lessonBody.className="academy-reading-body";
 let activeSection=null,sectionNumber=0;
 for(const node of parts){
  if(node.tagName==="H2"||node.classList.contains("academy-lesson-time")||node.classList.contains("academy-lesson-draft-note")||node===parts[0]){
   if(node===parts[0])node.className="academy-lesson-label";
   lessonHead.append(node);
  }else if(node.tagName==="H3"){
   activeSection=document.createElement("section");activeSection.className="academy-reading-section";
   const heading=node.textContent.replace(/^\d+[.)]\s*/,"").trim();node.textContent=heading;
   const key=heading.toLowerCase();
   if(key==="learning objective"||key==="learning objectives")activeSection.classList.add("academy-reading-objective");
   if(key==="key takeaways")activeSection.classList.add("academy-reading-takeaways");
   const isActivity=key==="put it into practice"||key==="reflect and apply"||key==="practical exercise"||key==="check your work"||key==="apply the idea"||key==="practical workbook"||key==="self-check and reflection";
   if(isActivity)activeSection.classList.add("academy-reading-activity");
   else if(!activeSection.classList.contains("academy-reading-objective")&&!activeSection.classList.contains("academy-reading-takeaways")){
    sectionNumber++;
    node.textContent=sectionNumber+". "+heading;
    activeSection.dataset.section=String(sectionNumber);
   }
   activeSection.append(node);lessonBody.append(activeSection);
  }else{
   if(!activeSection){activeSection=document.createElement("section");activeSection.className="academy-reading-section academy-reading-intro";lessonBody.append(activeSection)}
   activeSection.append(node);
  }
 }
 if(objectiveText){
  const objectiveBox=document.createElement("section");objectiveBox.className="academy-reading-section academy-reading-objective";
  objectiveBox.setAttribute("aria-label","Learning objectives");
  objectiveBox.append(el("h3","Learning objectives"));
  const objectives=objectiveText.split(/;\s*/).map(s=>s.trim()).filter(Boolean);
  if(objectives.length>1){
   const list=document.createElement("ul");list.className="academy-objective-list";
   for(const item of objectives)list.append(el("li",item.charAt(0).toUpperCase()+item.slice(1)));
   objectiveBox.append(list);
  }else objectiveBox.append(el("p",objectiveText));
  lessonBody.prepend(objectiveBox);
 }
 // Compact application: practice and reflection together, with the original content preserved.
 const practiceParts=activitySections.filter(s=>!/^(self-check and reflection|check your work|reflect and apply)$/i.test(String(s.heading||"").trim()));
 const checkParts=activitySections.filter(s=>/^(self-check and reflection|check your work|reflect and apply)$/i.test(String(s.heading||"").trim()));
 const makeApplyDetail=(label,sections,extra)=>{
  if(!sections.length&&!extra)return null;
  const details=document.createElement("details");details.className="academy-apply-detail";
  details.append(el("summary",label));
  const body=document.createElement("div");body.className="academy-apply-detail-body";
  for(const s of sections){
   if(s.text)for(const text of String(s.text).split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean))body.append(el("p",text));
   if(Array.isArray(s.bullets)&&s.bullets.length){const list=document.createElement("ul");for(const item of s.bullets)list.append(el("li",typeof item==="string"?item:(item.label?item.label+" — ":"")+(item.text||"")));body.append(list)}
   if(Array.isArray(s.steps)&&s.steps.length){const list=document.createElement("ol");for(const step of s.steps)list.append(el("li",step));body.append(list)}
   if(s.closing)body.append(el("p",s.closing));
  }
  if(extra&&!sections.some(s=>String(s.text||"").includes(extra)))body.append(el("p",extra));
  details.append(body);return details;
 };
 const practice=makeApplyDetail("01 · Practice",practiceParts,practiceParts.length?"":String(current.exercise||"").trim());
 const reflect=makeApplyDetail("02 · Reflect and check",checkParts,checkParts.length?"":String(current.reflectionPrompt||"").trim());
 if(practice||reflect){
  const area=document.createElement("section");area.className="academy-apply-panel";area.setAttribute("aria-label","Apply your learning");
  const heading=document.createElement("div");heading.className="academy-apply-panel-heading";
  heading.append(el("h3","Apply your learning"));
  area.append(heading);
  const disclosures=document.createElement("div");disclosures.className="academy-apply-items";
  if(practice)disclosures.append(practice);
  if(reflect)disclosures.append(reflect);
  area.append(disclosures);
  const takeaways=lessonBody.querySelector(".academy-reading-takeaways");
  if(takeaways)lessonBody.insertBefore(area,takeaways);else lessonBody.append(area);
 }
 // Place teaching figures after the introduction and objectives, before the main teaching sections.
 const figure=makeTextbookFigure(c.id,current.title);
 if(figure){
  const concept=lessonBody.querySelector(".academy-reading-section.academy-core-concept");
  const teaching=lessonBody.querySelector('.academy-reading-section[data-section="2"]');
  const target=concept||teaching;
  if(target)target.append(figure);
  else{
   const firstChapter=lessonBody.querySelector(".academy-reading-section:not(.academy-reading-intro):not(.academy-reading-objective)");
   if(firstChapter)lessonBody.insertBefore(figure,firstChapter);
   else lessonBody.append(figure);
  }
 }
 // Sections 4–8 share the established lesson card treatment, using headings to
 // distinguish explanation, examples, practical methods and cautions without rewriting text.
 for(let sectionNumber=4;sectionNumber<=8;sectionNumber++){
  const section=lessonBody.querySelector('.academy-reading-section[data-section="'+sectionNumber+'"]');
  if(!section)continue;
  const heading=section.querySelector(":scope > h3");
  if(!heading)continue;
  const subject=heading.textContent.replace(/^\d+[.)]\s*/,"").trim().toLowerCase();
  const isExample=/example|case study|scenario|illustrat|at your company|your company|in practice/.test(subject);
  const isCaution=/mistake|pitfall|limitation|risk|safeguard|avoid|exception|watch for/.test(subject);
  const isMethod=/method|how to|step.by.step|process|practice|apply|build|design|create|implement|test|evaluate|measure|improve|validate|use evidence/.test(subject);
  const kind=isExample?"example":isCaution?"caution":isMethod?"method":"insight";
  const label={example:"WORKED EXAMPLE",caution:"IMPORTANT CONSIDERATION",method:"PRACTICAL METHOD",insight:"DEEPER INSIGHT"}[kind];
  section.classList.add("academy-enriched-section","academy-enriched-"+kind);
  const eyebrow=el("span",label);
  eyebrow.className="academy-section-eyebrow";
  section.insertBefore(eyebrow,heading);
  const lead=section.querySelector(":scope > p");
  if(lead)lead.classList.add("academy-enriched-lead");
 }
 // Compact learning steps: one visible part at a time, keeping all lesson content and assessments.
 // Editorial treatment for teaching sections 2 and 3: lead concept, then application.
 // Retain original authored paragraphs and lists; add the existing worked example only once.
 const coreSection=lessonBody.querySelector('.academy-reading-section[data-section="2"]');
 const contextSection=lessonBody.querySelector('.academy-reading-section[data-section="3"]');
 if(coreSection){
  coreSection.classList.add("academy-core-concept");
  const heading=coreSection.querySelector("h3");
  if(heading){
   const label=el("span","CORE CONCEPT");
   label.className="academy-section-eyebrow";
   coreSection.insertBefore(label,heading);
  }
  const opening=coreSection.querySelector("p");
  if(opening)opening.classList.add("academy-core-lead");
 }
 if(contextSection){
  contextSection.classList.add("academy-context-lesson");
  const heading=contextSection.querySelector("h3");
  if(heading){
   const label=el("span","IN CONTEXT");
   label.className="academy-section-eyebrow";
   contextSection.insertBefore(label,heading);
  }
  const opening=contextSection.querySelector("p");
  if(opening)opening.classList.add("academy-context-lead");
  const example=String(current.workedExample||"").trim();
  const alreadyShown=example&&contextSection.textContent.includes(example.slice(0,Math.min(90,example.length)));
  if(example.length>35&&!alreadyShown){
   const detail=document.createElement("details");detail.className="academy-context-example";
   detail.append(el("summary","Explore a worked example"));
   const content=document.createElement("div");content.className="academy-context-example-body";
   for(const paragraph of example.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean))content.append(el("p",paragraph));
   detail.append(content);contextSection.append(detail);
  }
 }
 const narrativeSections=[...lessonBody.querySelectorAll(".academy-reading-section[data-section]")];
 const groupSize=Math.max(2,Math.ceil(narrativeSections.length/3));
 const groupLabels=["Understand","Explore","Apply"];
 const groupIntros=[
  "Build a clear foundation in the concepts.",
  "See the ideas in context and explore the decisions.",
  "Apply what you have learned to workplace situations."
 ];
 const groups=[];
 for(let start=0;start<narrativeSections.length;start+=groupSize){
  const groupIndex=groups.length,members=narrativeSections.slice(start,start+groupSize);
  const group=document.createElement("section");group.className="academy-learning-part";
  group.id="academy-learning-part-"+groupIndex;
  group.setAttribute("role","tabpanel");
  group.setAttribute("aria-labelledby","academy-learning-tab-"+groupIndex);
  group.setAttribute("tabindex","-1");
  group.hidden=groupIndex!==0;
  const groupHeader=document.createElement("header");groupHeader.className="academy-learning-part-heading";
  const groupIndexLabel=el("span","0"+(groupIndex+1));groupIndexLabel.className="academy-learning-part-number";
  const groupCopy=document.createElement("div");groupCopy.className="academy-learning-part-copy";
  groupCopy.append(el("h3",["Understand the concept","See how it works","Put knowledge to work"][Math.min(groupIndex,2)]),el("p",groupIntros[Math.min(groupIndex,2)]));
  groupHeader.append(groupIndexLabel,groupCopy);group.append(groupHeader);
  const groupContent=document.createElement("div");groupContent.className="academy-learning-part-content";
  lessonBody.insertBefore(group,members[0]);
  for(const section of members){
   const heading=section.querySelector("h3");
   const label=(heading?.textContent||"").replace(/^\d+[.)]\s*/,"").toLowerCase();
   if(/worked example|example|scenario|case study|illustrative/.test(label)){section.classList.add("academy-learning-example");section.dataset.feature="EXAMPLE"}
   else if(/practice|exercise|workbook|application|step.by.step|practical method|build|construct/.test(label)){section.classList.add("academy-learning-method");section.dataset.feature="TRY THIS"}
   else if(/mistakes|pitfalls|risk|safeguard|limitations/.test(label)){section.classList.add("academy-learning-caution");section.dataset.feature="WATCH FOR"}
   groupContent.append(section);
  }
  group.append(groupContent);
  groups.push(group);
 }
 if(groups.length>1){
  const tabs=document.createElement("div");tabs.className="academy-learning-tabs";tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Lesson reading steps");
  const controls=[];
  const setPart=(index,focusTab=false)=>{
   const next=Math.max(0,Math.min(index,groups.length-1));
   for(let k=0;k<groups.length;k++){
    const active=k===next;
    groups[k].hidden=!active;
    controls[k].setAttribute("aria-selected",String(active));
    controls[k].tabIndex=active?0:-1;
    controls[k].classList.toggle("is-active",active);
   }
   if(focusTab)controls[next].focus();
  };
  groups.forEach((group,i)=>{
   const tab=document.createElement("button");tab.type="button";
   tab.textContent="";
   tab.className="academy-learning-tab";tab.id="academy-learning-tab-"+i;
   tab.setAttribute("role","tab");tab.setAttribute("aria-controls",group.id);
   tab.append(el("span","0"+(i+1)),el("strong",groupLabels[Math.min(i,2)]));
   tab.addEventListener("click",()=>setPart(i));
   tab.addEventListener("keydown",event=>{
    let next;
    if(event.key==="ArrowRight")next=(i+1)%groups.length;
    else if(event.key==="ArrowLeft")next=(i+groups.length-1)%groups.length;
    else if(event.key==="Home")next=0;
    else if(event.key==="End")next=groups.length-1;
    else return;
    event.preventDefault();setPart(next,true);
   });
   tabs.append(tab);controls.push(tab);
   const actions=document.createElement("div");actions.className="academy-learning-step-actions";
   if(i>0){const prev=button("← Previous part",()=>setPart(i-1,true));prev.className="academy-learning-back";actions.append(prev)}
   const nextLabel=i===groups.length-1?"Continue to reflection and knowledge check":"Next: "+groupLabels[Math.min(i+1,2)]+" →";
   const next=button(nextLabel,()=>{
    if(i<groups.length-1){setPart(i+1,true);tabs.scrollIntoView({block:"start",behavior:"auto"})}
    else{
     const target=lessonBody.querySelector(".academy-reading-activity:not(.academy-learning-part .academy-reading-activity), .academy-reading-takeaways");
     if(target){target.setAttribute("tabindex","-1");target.focus({preventScroll:true});target.scrollIntoView({block:"start",behavior:"auto"})}
     else{const quizArea=$("quiz");quizArea.setAttribute("tabindex","-1");quizArea.focus({preventScroll:true});quizArea.scrollIntoView({block:"start",behavior:"auto"})}
    }
   });
   next.className="academy-learning-forward";actions.append(next);group.append(actions);
  });
  const firstPart=groups[0];lessonBody.insertBefore(tabs,firstPart);
  setPart(0);
 }
 lesson.append(lessonHead,lessonBody);
 const frame=document.createElement("div");frame.className="academy-player-frame";const header=document.createElement("div");header.className="academy-player-heading";header.append(el("small","EIRAMETIS ACADEMY · LESSON "+(li+1)+" / "+total),el("h2",current.title));frame.append(header);
 let embedded=false;
 if(current.videoUrl){try{const u=new URL(current.videoUrl,location.href);if((u.protocol==="https:"||u.origin===location.origin)&&/\.(mp4|webm)$/i.test(u.pathname)){const v=document.createElement("video");v.src=u.href;v.controls=true;v.preload="metadata";v.playsInline=true;v.setAttribute("aria-label",current.title+" video");if(current.captionsUrl){const t=document.createElement("track");t.kind="captions";t.srclang="en";t.label="English";t.src=current.captionsUrl;v.append(t)}frame.append(v);embedded=true}}catch{}}
 if(embedded)video.append(frame);
 const below=document.createElement("div");below.className="academy-player-meta";if(embedded)below.append(el("span","Video lesson · Press play"));
 if(li===0&&c.preview){const preview={"km":"https://invideo.io/@becky-212522/eirametis-academy-free-course-videos/notebook/seq-6.1","km-practice":"https://invideo.io/@becky-212522/eirametis-academy-free-course-videos/notebook/seq-5.1"}[c.id];if(preview){const a=el("a","View course motion draft ↗");a.href=preview;a.target="_blank";a.rel="noopener noreferrer";a.title="Silent video storyboard, may require sign-in";below.append(a)}}
 if(below.childNodes.length)video.append(below);
 // Video curriculum topic lists are intentionally hidden from individual lessons.
 // Course-wide workbook, assessment and study guide links are shown once in the course sidebar.
 if(current.transcript){const d=document.createElement("details");d.append(el("summary","Video transcript"),el("p",current.transcript));lesson.append(d)}

 const quizQuestions=Array.isArray(current.quizQuestions)?current.quizQuestions:(current.question&&Array.isArray(current.options)?[{question:current.question,options:current.options,correct:current.correct,feedback:current.feedback}]:[]);
 if(quizQuestions.length){
  const heading=el("h3","Lesson knowledge check"),summary=el("p",quizQuestions.length+" questions · Answer every question correctly to complete this lesson.");
  summary.className="academy-assessment-description";
  quiz.append(heading,summary);
  const assessment=document.createElement("form");assessment.className="academy-assessment-form";
  const blocks=[];
  quizQuestions.forEach((q,qi)=>{
   const block=document.createElement("fieldset");block.className="academy-quiz-question";
   const legend=el("legend",String(qi+1).padStart(2,"0")+" / "+quizQuestions.length+" · "+q.question);block.append(legend);
   const options=document.createElement("div");options.className="academy-quiz-options";
   q.options.forEach((answer,oi)=>{
    const label=document.createElement("label");label.className="academy-quiz-choice";
    const radio=document.createElement("input");radio.type="radio";radio.name="academy-lesson-q-"+qi;radio.value=String(oi);radio.required=true;
    label.append(radio,el("span",answer));options.append(label);
   });
   const explanation=el("p","");explanation.className="academy-quiz-feedback";explanation.hidden=true;
   block.append(options,explanation);assessment.append(block);blocks.push({block,explanation,q});
  });
  const result=el("p","");result.className="academy-assessment-result";result.setAttribute("role","status");result.hidden=true;
  const actions=document.createElement("div");actions.className="academy-assessment-actions";
  const submit=el("button",isPassed(ci,li)?"Review my answers":"Check my answers");submit.type="submit";actions.append(submit);
  assessment.append(actions,result);quiz.append(assessment);
  let saving=false;
  assessment.addEventListener("submit",async event=>{
   event.preventDefault();if(saving)return;
   const answers=blocks.map(({block},qi)=>block.querySelector('input[name="academy-lesson-q-'+qi+'"]:checked'));
   if(answers.some(value=>!value)){result.hidden=false;result.textContent="Choose an answer for each question before submitting.";return}
   let correctCount=0;
   blocks.forEach(({block,explanation,q},qi)=>{
    const selected=Number(answers[qi].value),good=selected===q.correct;
    if(good)correctCount++;
    block.classList.toggle("is-correct",good);
    block.classList.toggle("is-incorrect",!good);
    explanation.hidden=false;explanation.textContent=(good?"Correct. ":"Review this answer. ")+(q.feedback||"Review the lesson and try again.");
   });
   result.hidden=false;result.textContent=correctCount+" of "+quizQuestions.length+" correct"+(correctCount===quizQuestions.length?". Lesson check passed.":". Review the explanations and try again.");
   if(correctCount!==quizQuestions.length){submit.textContent="Try again";return}
   if(isPassed(ci,li)){submit.textContent="Check again";return}
   saving=true;submit.disabled=true;
   if(c.preview){
    passed[c.id+"-"+li]=true;save();render();feedback.textContent="Lesson knowledge check passed.";return;
   }
   if(!client||!authUser||memberStatus!=="approved"){result.textContent="Correct answers, but your member session could not be verified. Sign in again to save progress.";saving=false;submit.disabled=false;return}
   const chosen=c.lessons.indexOf(current),userId=authUser.id;
   if(chosen<0){saving=false;submit.disabled=false;return}
   const saved=await client.from("academy_learner_progress").insert({user_id:userId,course_id:c.id,lesson_index:chosen});
   if(saved.error&&saved.error.code!=="23505"){result.textContent="Answers are correct, but progress could not be saved. Check your connection and resubmit.";saving=false;submit.disabled=false;return}
   if(authUser?.id!==userId||memberStatus!=="approved")return;
   memberPassed.add(memberKey(c.id,chosen));render();
   if(courses[ci]===c&&c.lessons[li]===current)feedback.textContent="Lesson knowledge check passed. Progress saved.";
  });
 }else if(!c.preview){
  quiz.append(button(isPassed(ci,li)?"Studied ✓":"Mark lesson as studied",async()=>{
   const chosen=c.lessons.indexOf(current),userId=authUser?.id;
   if(!userId||memberStatus!=="approved"||chosen<0||memberPassed.has(memberKey(c.id,chosen)))return;
   const result=await client.from("academy_learner_progress").insert({user_id:userId,course_id:c.id,lesson_index:chosen});
   if(result.error&&result.error.code!=="23505"){feedback.textContent="Could not save your progress.";return}
   if(authUser?.id!==userId||memberStatus!=="approved")return;
   memberPassed.add(memberKey(c.id,chosen));render();
  }));
 }
 feedback.textContent=isPassed(ci,li)?"Lesson completed.":"";
 // A final assessment is a distinct, scored practice test, never a certified qualification.
 if(li===total-1){
  const fallback=c.lessons.flatMap(l=>{
   if(l.question&&Array.isArray(l.options)&&l.options.length>=3)return [{question:l.question,options:l.options,correct:Number(l.correct),feedback:l.feedback||""}];
   return Array.isArray(l.quizQuestions)?l.quizQuestions.filter(q=>q.question&&Array.isArray(q.options)&&q.options.length>=3).map(q=>({question:q.question,options:q.options,correct:Number(q.correct),feedback:q.feedback||""})):[];
  });
  const curated=current.courseAssessment;
  const spec=curated&&Array.isArray(curated.questions)&&curated.questions.length>=3?curated:{title:c.title+" — Final Assessment",description:"Apply learning from the complete course. An assessment score of at least 80% is required.",passPercent:80,questions:fallback,assessmentVersion:"2026-12-28-v1"};
  const panel=document.createElement("section");panel.className="academy-final-assessment";panel.id="academy-course-final";
  const header=document.createElement("header");header.className="academy-final-heading";
  header.append(el("small","REQUIRED · END-OF-COURSE ASSESSMENT"),el("h3",spec.title||"Final course assessment"));
  header.append(el("p",spec.description||"Apply your learning to the course as a whole."));panel.append(header);
  const readyForTest=completed===total;
  if(!readyForTest){
   const remaining=total-completed;
   const notice=el("p","Complete "+remaining+" remaining lesson"+(remaining===1?"":"s")+" to unlock this required assessment. Course completion requires at least 80%.");notice.className="academy-final-locked";panel.append(notice);
  }else if(Array.isArray(spec.questions)&&spec.questions.length>=3){
   const passAt=Math.ceil(spec.questions.length*.8);
   const meta=el("p",spec.questions.length+" questions · "+passAt+" correct to pass (80% minimum) · Retakes allowed.");
   meta.className="academy-final-meta";panel.append(meta);
   const previous=c.preview?freeFinals[c.id]:memberFinals.get(c.id);
   if(previous&&Number.isInteger(previous.best_score??previous.correct)){
    const prior=el("p","Best recorded score: "+(previous.best_score??previous.correct)+"/"+spec.questions.length+" · "+(finalPassed(c)?"Passed":"Not yet passed")+".");
    prior.className="academy-final-previous";panel.append(prior);
   }
   const form=document.createElement("form");form.className="academy-final-form";
   const entries=[];
   spec.questions.forEach((q,qi)=>{
    const field=document.createElement("fieldset");field.className="academy-final-question";
    field.append(el("legend",String(qi+1).padStart(2,"0")+" · "+q.question));
    const choices=document.createElement("div");choices.className="academy-final-choices";
    q.options.forEach((answer,oi)=>{
     const label=document.createElement("label");label.className="academy-final-choice";
     const input=document.createElement("input");input.type="radio";input.name="academy-final-q-"+qi;input.value=String(oi);input.required=true;
     label.append(input,el("span",answer));choices.append(label);
    });
    const detail=el("p","");detail.className="academy-final-explanation";detail.hidden=true;
    field.append(choices,detail);form.append(field);entries.push({field,detail,q});
   });
   const actions=document.createElement("div");actions.className="academy-final-actions";
   const submit=el("button","Submit final assessment");submit.type="submit";actions.append(submit);
   const retry=button("Start a new attempt",()=>{form.reset();entries.forEach(({field,detail})=>{field.classList.remove("is-correct","is-incorrect");detail.hidden=true;detail.textContent=""});outcome.hidden=true;submit.textContent="Submit final assessment";submit.disabled=false;form.querySelector("input")?.focus()});
   retry.className="academy-final-retry";retry.hidden=true;actions.append(retry);form.append(actions);
   const outcome=el("p","");outcome.className="academy-final-result";outcome.setAttribute("role","status");outcome.hidden=true;form.append(outcome);
   let submitting=false;
   form.addEventListener("submit",async event=>{
    event.preventDefault();if(submitting)return;
    const selections=entries.map(({field},i)=>field.querySelector('input[name="academy-final-q-'+i+'"]:checked'));
    if(selections.some(x=>!x)){outcome.hidden=false;outcome.textContent="Answer every question before submitting.";return}
    const answers=selections.map(x=>Number(x.value));
    submitting=true;submit.disabled=true;
    let score=0,passedTest=false;
    if(c.preview){
     score=entries.reduce((n,{q},i)=>n+(answers[i]===Number(q.correct)?1:0),0);
     passedTest=score>=passAt;
     const best=Math.max(score,freeFinals[c.id]?.correct||0);
     freeFinals[c.id]={correct:best,total:entries.length,passed:best>=passAt,date:new Date().toISOString()};
     save();
    }else{
     const userId=authUser?.id;
     if(!client||!userId||memberStatus!=="approved"){outcome.hidden=false;outcome.textContent="Approved member access is required.";submitting=false;submit.disabled=false;return}
     const response=await client.rpc("submit_academy_final_assessment",{p_course_id:c.id,p_answers:answers});
     if(response.error||authUser?.id!==userId){
      outcome.hidden=false;outcome.textContent="Your assessment was not saved: "+(response.error?.message||"Your session changed.")+" Please retry.";
      submitting=false;submit.disabled=false;return;
     }
     score=Number(response.data?.score)||0;passedTest=response.data?.passed===true;
     const prior=memberFinals.get(c.id);
     memberFinals.set(c.id,{course_id:c.id,best_score:Math.max(score,prior?.best_score||0),last_score:score,question_count:entries.length,passed_at:response.data?.courseComplete?(prior?.passed_at||new Date().toISOString()):null});
    }
    entries.forEach(({field,detail,q},i)=>{
     const correct=answers[i]===Number(q.correct);
     field.classList.toggle("is-correct",correct);field.classList.toggle("is-incorrect",!correct);
     detail.hidden=false;detail.textContent=(correct?"Correct. ":"Review: ")+(q.feedback||"Review this topic before your next attempt.");
    });
    outcome.hidden=false;outcome.textContent="Score: "+score+"/"+entries.length+" ("+Math.round(score/entries.length*100)+"%). "+(passedTest?"Passed. ":"Below 80%. ")+(courseComplete(ci)?"Course complete ✓":"A passing final assessment is still required.");
    submit.textContent="Assessment submitted";retry.hidden=false;submitting=false;
    const state=courseProgress(ci),complete=courseComplete(ci);
    $("course-progress-percent").textContent=Math.round(state.done/state.total*100)+"%";
    $("course-progress-bar").value=state.done;
    $("course-progress-count").textContent=completed+" of "+total+" lessons · Final assessment "+(complete?"passed":"required");
    $("course-completion").textContent=complete?"Course completed ✓ · Final assessment passed at 80% or higher.":"All lessons complete. Pass the final assessment at 80% or higher to complete this course.";
    const finalNav=$("academy-course-final-nav");if(finalNav&&complete)finalNav.textContent="✓ Final assessment passed";
    renderStats();catalogue();
   });
   panel.append(form);
   const note=el("p",c.preview?"Free-course results are stored in this browser. You need a passing final result to complete this course.":"Member assessment scores are saved to your Academy account. Assessments are educational and not accredited qualifications.");
   note.className="academy-final-note";panel.append(note);
  }
  quiz.after(panel);
 }
}

function resume(){
 let i=courses.findIndex(c=>c.preview&&!courseComplete(courses.indexOf(c)));
 if(i<0)i=courses.findIndex(c=>c.preview);
 open(i,nextLesson(i));
}
for(const d of [...new Set(courses.map(c=>c.discipline))].sort()){const o=el("option",displayDiscipline(d));o.value=d;$("discipline").append(o)}
$("academy-member-toggle").addEventListener("click",showSignIn);
$("academy-member-signout").addEventListener("click",async()=>{if(client)await client.auth.signOut();authUser=null;memberStatus=null;lastViewed=null;memberPassed.clear();memberLoaded.clear();memberFinals.clear();for(const c of courses)if(!c.preview)c.lessons=[];pendingCourse=null;const form=$("academy-inline-signin");form.hidden=true;gateMessage("Signed out. Free courses remain available.");memberGate();catalogue();const fallback=courses.findIndex(c=>c.preview);if(!$("classroom").hidden)await open(fallback,0)});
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
$("resume").addEventListener("click",()=>{const c=courses[ci];if(c&&!c.preview){open(ci,nextLesson(ci))}else resume()});
$("resume-top").addEventListener("click",resume);
$("previous").addEventListener("click",()=>{if(li>0){li--;save();render()}});
$("next").addEventListener("click",()=>{if(li+1<courses[ci].lessons.length){li++;save();render();$("lesson").scrollIntoView({block:"start",behavior:"auto"})}});
$("reset-learning").addEventListener("click",()=>{if(confirm("Reset free-course progress on this browser? Member account progress will remain unchanged.")){passed={};freeFinals={};save();render()}});
["course-search","discipline","level"].forEach(x=>$(x).addEventListener(x==="course-search"?"input":"change",catalogue));
memberGate();picker();renderStats();catalogue();
const params=new URLSearchParams(location.search),requested=params.get("discipline");
if(requested&&[...$("discipline").options].some(o=>o.value===requested)){$("discipline").value=requested;catalogue()}
await refreshAuth();
const requestedCourse=params.get("course");
if(requestedCourse){const index=courses.findIndex(c=>c.id===requestedCourse);if(index>=0)await open(index,0)}
})();
