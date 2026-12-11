/* Eirametis Academy member access — publishable client only; no service credentials. */
(async()=>{
"use strict";
const apiUrl="https://hatyfpzhxrwvjfiqfyun.supabase.co";
const publishableKey="sb_publishable_TisXwTz8pDeyH3xtaCqUWg_wu0Ijlx3";
const $=id=>document.getElementById(id);
const status=$("academy-auth-status"),form=$("academy-signin-form"),signed=$("academy-signed-in"),signin=$("academy-signin"),access=$("academy-access-level"),courseList=$("member-lessons"),progress=$("academy-server-progress");
const setStatus=(message,type="info")=>{status.hidden=false;status.textContent=message;status.dataset.state=type};
const make=(tag,label)=>{const e=document.createElement(tag);if(label!=null)e.textContent=String(label);return e};
if(!window.supabase?.createClient){setStatus("Secure sign-in could not load. Check your connection and refresh.","error");return}
const client=window.supabase.createClient(apiUrl,publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
async function refresh(){
let user=null;
try{const session=await client.auth.getSession();if(session.error)throw session.error;if(session.data?.session){const result=await client.auth.getUser();if(result.error)throw result.error;user=result.data.user}}
catch{signin.hidden=false;signed.hidden=true;setStatus("Could not verify the session. Please sign in again.","error");return}
if(!user){signin.hidden=false;signed.hidden=true;access.textContent="";courseList.replaceChildren();progress.replaceChildren();return}
signin.hidden=true;signed.hidden=false;
$("academy-member-email").textContent=user.email||"Signed-in learner";
setStatus("Signed in successfully.","success");
const membership=await client.from("academy_memberships").select("status,created_at,reviewed_at").eq("user_id",user.id).maybeSingle();
if(membership.error){access.textContent="Unable to confirm membership status. Please retry later.";return}
const m=membership.data;
if(!m){access.textContent="Membership status is being prepared. Approval has not been granted.";return}
const statusText={pending:"Awaiting administrator approval",approved:"Approved Academy member",rejected:"Membership application not approved",suspended:"Membership access suspended"};
access.textContent=statusText[m.status]||"Membership status unavailable";
if(m.status!=="approved"){courseList.replaceChildren(make("p","Member lessons are available only after manual approval."));progress.replaceChildren();return}
courseList.replaceChildren(make("p","Loading member lesson library…"));
const res=await client.from("academy_member_lessons").select("course_id,lesson_index,content").order("course_id",{ascending:true}).order("lesson_index",{ascending:true}).limit(150);
if(res.error){courseList.replaceChildren(make("p","Could not load protected lessons."));return}
if(!res.data.length){courseList.replaceChildren(make("p","Your membership is approved. The protected teaching modules have not been released yet. The public course outlines remain available in the Academy."));}
else{
courseList.replaceChildren();const groups=new Map();
for(const lesson of res.data){if(!groups.has(lesson.course_id))groups.set(lesson.course_id,[]);groups.get(lesson.course_id).push(lesson)}
for(const [id,lessons] of groups){const section=make("section"),title=make("h3",id);section.className="academy-member-course";section.append(title);for(const l of lessons){const details=make("details"),summary=make("summary",(l.lesson_index+1)+". "+(l.content?.title||"Lesson "+(l.lesson_index+1)));details.append(summary);if(l.content?.objective)details.append(make("p",l.content.objective));if(l.content?.body)details.append(make("p",l.content.body));if(Array.isArray(l.content?.sections))for(const s of l.content.sections){details.append(make("h4",s.heading||"Topic"),make("p",s.text||""))}if(l.content?.exercise){details.append(make("h4","Practical activity"),make("p",l.content.exercise))}const mark=make("button","Mark as studied");mark.type="button";mark.className="academy-member-mark";mark.addEventListener("click",async()=>{mark.disabled=true;const x=await client.from("academy_learner_progress").insert({user_id:user.id,course_id:id,lesson_index:l.lesson_index});if(x.error&&x.error.code!=="23505"){mark.disabled=false;setStatus("Could not save your study progress.","error")}else{mark.textContent="Studied ✓";await loadProgress(user.id)}});details.append(mark);section.append(details)}courseList.append(section)}}
await loadProgress(user.id);
}
async function loadProgress(uid){const p=await client.from("academy_learner_progress").select("course_id,lesson_index").eq("user_id",uid);if(p.error){progress.textContent="Progress is temporarily unavailable.";return}progress.textContent=p.data.length+" authenticated study records saved in your account. These are self-reported, not graded or certified."}
form.addEventListener("submit",async event=>{event.preventDefault();const submit=$("academy-signin-submit");submit.disabled=true;setStatus("Checking credentials…");try{const email=$("academy-email").value.trim(),password=$("academy-password").value;const {error}=await client.auth.signInWithPassword({email,password});$("academy-password").value="";if(error){setStatus(error.message||"Unable to sign in.","error");return}await refresh()}catch{setStatus("Could not reach the sign-in service.","error")}finally{submit.disabled=false}});
$("academy-signout").addEventListener("click",async()=>{await client.auth.signOut();setStatus("You have signed out.");await refresh()});
$("academy-refresh-status").addEventListener("click",refresh);
await refresh();
})();