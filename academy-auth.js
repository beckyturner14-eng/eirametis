/* Eirametis Academy member classroom — publishable client only; RLS is authoritative. */
(async()=>{
"use strict";
const apiUrl="https://hatyfpzhxrwvjfiqfyun.supabase.co",publishableKey="sb_publishable_TisXwTz8pDeyH3xtaCqUWg_wu0Ijlx3";
const $=id=>document.getElementById(id);
const status=$("academy-auth-status"),form=$("academy-signin-form"),signed=$("academy-signed-in"),signin=$("academy-signin"),access=$("academy-access-level"),courseList=$("member-lessons"),progress=$("academy-server-progress");
const make=(tag,value,className)=>{const n=document.createElement(tag);if(value!==null&&value!==undefined)n.textContent=String(value);if(className)n.className=className;return n};
const setStatus=(message,type="info")=>{status.hidden=false;status.textContent=message;status.dataset.state=type};
if(!window.supabase?.createClient){setStatus("Secure member sign-in could not load. Check your connection and refresh.","error");return}
const client=window.supabase.createClient(apiUrl,publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let sessionUser=null,completed=new Set(),published=[],catalogue=[];
const progressKey=(course,i)=>course+"|"+i;
const capstones={
"km-audit":{title:"Your team’s knowledge audit findings pack",brief:"Your organisation may be experiencing repeated access-support escalations. Produce a focused knowledge audit with a justified intervention.",deliverables:["A written audit scope, audience and evidence plan","Inventory of authoritative knowledge assets and key experts","Current knowledge flow and handoff map","Priority knowledge risks and supporting evidence","Recommended actions, owners, success measures and follow-up date"]},
"key-role":{title:"Your team’s key user readiness portfolio",brief:"Show that a business key user can participate responsibly in an application rollout without exceeding role boundaries.",deliverables:["Key user responsibilities, limits and RACI","Business process map including exceptions","Support triage and escalation examples","Training, availability and stakeholder communication plan","Clear project-to-operations handover checklist"]},
"content-types":{title:"Your organisation’s content format recommendation pack",brief:"Improve the information experience for employees requesting and troubleshooting business-system access.",deliverables:["Audience and task needs for at least five scenarios","Justified choice of instruction, reference, explanation or transactional content","Sample task procedure and short contextual help message","Format, accessibility and maintenance decision matrix","Plan to test content comprehension and task success"]}
};
async function loadProgress(){if(!sessionUser)return;const response=await client.from("academy_learner_progress").select("course_id,lesson_index").eq("user_id",sessionUser.id).limit(2000);if(response.error){progress.textContent="Account progress is temporarily unavailable.";return}completed=new Set(response.data.map(x=>progressKey(x.course_id,x.lesson_index)));updateProgress()}
function updateProgress(){const visible=published.filter(x=>completed.has(progressKey(x.course_id,x.lesson_index))).length;progress.textContent=visible+" of "+published.length+" published lessons marked studied. This is self-reported progress, not a certificate or assessed result.";const holder=$("academy-course-content"),selector=$("academy-course-picker");if(holder&&selector){const subset=published.filter(x=>x.course_id===selector.value);const done=subset.filter(x=>completed.has(progressKey(x.course_id,x.lesson_index))).length;const bar=holder.querySelector(".academy-course-progress");const label=holder.querySelector(".academy-course-progress-label");if(bar){bar.max=subset.length||1;bar.value=done}if(label)label.textContent=done+" of "+subset.length+" lessons studied"+(done===subset.length&&subset.length?" — course reading complete":"")}}
const nameOf=id=>catalogue.find(c=>c.id===id)?.title||id;
function lessonPanel(lesson){
 const {course_id:id,lesson_index:i,content:c}=lesson;
 const d=make("details",null,"academy-member-lesson"),summary=make("summary"),header=make("span",(i+1)+". "+(c.title||"Lesson "+(i+1))),flag=make("span",completed.has(progressKey(id,i))?"Studied ✓":"Not yet studied","academy-lesson-state");
 summary.append(header,flag);d.append(summary);
 const pane=make("div",null,"academy-member-lesson-content");
 if(c.estimatedMinutes)pane.append(make("p","Suggested study time: "+c.estimatedMinutes+" minutes","academy-member-time"));
 if(c.objective)pane.append(make("h4","Learning objective"),make("p",c.objective));
 if(c.body)pane.append(make("p",c.body,"academy-member-lead"));
 if(Array.isArray(c.sections))for(const section of c.sections){if(section.text===c.body)continue;pane.append(make("h4",section.heading||"Key concept"),make("p",section.text||""))}
 if(c.reflectionPrompt)pane.append(make("h4","Reflect and apply"),make("p",c.reflectionPrompt));
 if(c.exercise)pane.append(make("h4","Practical exercise"),make("p",c.exercise));
 if(c.successCriteria)pane.append(make("h4","Check your work"),make("p",c.successCriteria,"academy-member-criteria"));
 if(Array.isArray(c.takeaways)&&c.takeaways.length){const ul=make("ul");for(const item of c.takeaways)ul.append(make("li",item));pane.append(make("h4","Key takeaways"),ul)}
 const marked=make("p",completed.has(progressKey(id,i))?"This lesson is marked as studied.":"Complete the knowledge check to mark this lesson as studied.","academy-member-lesson-status");pane.append(marked);
 async function mark(){const key=progressKey(id,i);if(completed.has(key))return true;const result=await client.from("academy_learner_progress").insert({user_id:sessionUser.id,course_id:id,lesson_index:i});if(result.error&&result.error.code!=="23505"){setStatus("Could not save your study progress. Please retry.","error");return false}completed.add(key);flag.textContent="Studied ✓";marked.textContent="This lesson is marked as studied.";updateProgress();return true}
 if(c.question&&Array.isArray(c.options)&&c.options.length>1&&Number.isInteger(c.correct)){
  const quiz=make("section",null,"academy-member-quiz");
  quiz.append(make("h4","Knowledge check"),make("p",c.question));
  const options=make("div",null,"academy-member-options"),feedback=make("p",null,"academy-member-feedback");feedback.setAttribute("role","status");
  c.options.forEach((choice,n)=>{const b=make("button",choice,"academy-answer");b.type="button";b.addEventListener("click",async()=>{if(n!==c.correct){feedback.textContent="Not quite. Review the explanation and try another answer.";return}b.disabled=true;const ok=await mark();if(ok){feedback.textContent="Correct. "+(c.feedback||"You have applied the lesson successfully.");for(const child of options.children)child.disabled=true}else b.disabled=false});options.append(b)});
  quiz.append(options,feedback);pane.append(quiz)
 }else{const b=make("button",completed.has(progressKey(id,i))?"Studied ✓":"Mark as studied","academy-member-mark");b.type="button";b.disabled=completed.has(progressKey(id,i));b.addEventListener("click",async()=>{b.disabled=true;if(await mark())b.textContent="Studied ✓";else b.disabled=false});pane.append(b)}
 d.append(pane);return d
}
function showCourse(id){
 const related=published.filter(x=>x.course_id===id).sort((a,b)=>a.lesson_index-b.lesson_index);
 const host=$("academy-course-content");host.replaceChildren();
 const h=make("h3",nameOf(id));host.append(h,make("p",related.length+" written lessons · workplace examples, exercises and knowledge checks. Narrated videos and formal grading are not yet available.","academy-course-note"));
 const pLabel=make("p",null,"academy-course-progress-label"),bar=make("progress",null,"academy-course-progress");bar.setAttribute("aria-label",nameOf(id)+" study progress");bar.max=related.length||1;const done=related.filter(x=>completed.has(progressKey(id,x.lesson_index))).length;bar.value=done;pLabel.textContent=done+" of "+related.length+" lessons studied";host.append(pLabel,bar);
 for(const lesson of related)host.append(lessonPanel(lesson));
 if(capstones[id]){const project=capstones[id],end=make("section",null,"academy-member-capstone");end.append(make("h3","Final practical assignment: "+project.title),make("p",project.brief),make("h4","Portfolio evidence to prepare"));const ul=make("ul");for(const item of project.deliverables)ul.append(make("li",item));end.append(ul,make("p","Use the lesson checklists to review your own work. Submissions and instructor assessment are not yet available.","academy-course-note"));host.append(end)}

}
function renderLibrary(){
 courseList.replaceChildren();
 if(!published.length){courseList.append(make("p","Your membership is approved. The protected teaching modules have not been released yet. Browse the public course outlines in the Academy."));return}
 const listIds=[...new Set(published.map(x=>x.course_id))].sort((a,b)=>{const ca=catalogue.find(c=>c.id===a),cb=catalogue.find(c=>c.id===b);return (ca?.discipline||"").localeCompare(cb?.discipline||"")||(ca?.courseOrder||0)-(cb?.courseOrder||0)});
 const info=make("p",published.length+" written lessons across "+listIds.length+" member courses. Choose a course to study.","academy-library-intro"),label=make("label","Choose a member course","academy-member-course-picker"),select=make("select");select.id="academy-course-picker";
 for(const id of listIds){const count=published.filter(x=>x.course_id===id).length;const option=make("option",nameOf(id)+" · "+count+" lessons");option.value=id;select.append(option)}
 label.append(select);courseList.append(info,label);
 const content=make("div",null,"academy-course-content");content.id="academy-course-content";courseList.append(content);
 select.addEventListener("change",()=>showCourse(select.value));
 const request=new URLSearchParams(location.search).get("course");if(request&&listIds.includes(request))select.value=request;
 showCourse(select.value)
}
async function fetchProtectedLibrary(){
 const rows=[],pageSize=400;
 for(let start=0;start<20000;start+=pageSize){
  const res=await client.from("academy_member_lessons")
   .select("course_id,lesson_index,content")
   .order("course_id").order("lesson_index")
   .range(start,start+pageSize-1);
  if(res.error)return {data:[],error:res.error};
  rows.push(...(res.data||[]));
  if(!res.data||res.data.length<pageSize)break;
 }
 return {data:rows,error:null};
}
async function refresh(){
 let user=null;
 try{const session=await client.auth.getSession();if(session.error)throw session.error;if(session.data?.session){const r=await client.auth.getUser();if(r.error)throw r.error;user=r.data.user}}
 catch{signin.hidden=false;signed.hidden=true;setStatus("Could not verify the session. Please sign in again.","error");return}
 sessionUser=user;
 if(!user){signin.hidden=false;signed.hidden=true;access.textContent="";courseList.replaceChildren();progress.replaceChildren();return}
 signin.hidden=true;signed.hidden=false;
 $("academy-member-email").textContent=user.email||"Signed-in learner";
 setStatus("Signed in successfully.","success");
 const membership=await client.from("academy_memberships").select("status,reviewed_at").eq("user_id",user.id).maybeSingle();
 if(membership.error){access.textContent="Could not confirm membership status.";return}
 const state=membership.data?.status;
 access.textContent=({pending:"Awaiting administrator approval",approved:"Approved Academy member",rejected:"Membership application not approved",suspended:"Membership access suspended"})[state]||"Membership status unavailable";
 if(state!=="approved"){courseList.replaceChildren(make("p","Member lessons are available only after manual approval."));progress.replaceChildren();return}
 courseList.replaceChildren(make("p","Loading the secure lesson library…"));
 const [library,catalogueResult]=await Promise.all([
 fetchProtectedLibrary(),
 fetch("knowledge/learning-index.json?v=member-library1",{cache:"no-store"}).then(x=>x.ok?x.json():[]).catch(()=>[])
 ]);
 if(library.error){courseList.replaceChildren(make("p","Could not load protected lessons."));return}
 catalogue=Array.isArray(catalogueResult)?catalogueResult:[];
 published=library.data||[];
 await loadProgress();
 renderLibrary();
}
form.addEventListener("submit",async e=>{e.preventDefault();const button=$("academy-signin-submit");button.disabled=true;setStatus("Checking credentials…");try{const {error}=await client.auth.signInWithPassword({email:$("academy-email").value.trim(),password:$("academy-password").value});$("academy-password").value="";if(error){setStatus(error.message||"Unable to sign in.","error");return}await refresh()}catch{setStatus("Could not reach the sign-in service.","error")}finally{button.disabled=false}});
$("academy-signout").addEventListener("click",async()=>{await client.auth.signOut();setStatus("Signed out.");published=[];completed.clear();await refresh()});
$("academy-refresh-status").addEventListener("click",refresh);
await refresh();
})();