import React, {useEffect, useState} from 'react';
import {CalendarDays, ChartNoAxesCombined, CheckCircle2, Clock3, GraduationCap, Plus, Upload, Trash2, Download, LayoutDashboard, ClipboardList, BookOpen, Sparkles, Menu, X} from 'lucide-react';

const SUBJECTS = {
  Foundation: ['Accounting','Business Laws','Quantitative Aptitude','Business Economics'],
  Intermediate: ['Advanced Accounting','Corporate and Other Laws','Taxation','Cost and Management Accounting','Auditing','Financial Management and Strategic Management']
};
const todayISO = () => new Date().toISOString().slice(0,10);
const initial = {course:'Foundation', examDate:'', dailyHours:6, weakSubject:'Accounting', tests:[], tasks:[], syllabus:{}, generated:false};
function readState(){try{return {...initial,...JSON.parse(localStorage.getItem('caph-state')||'{}')}}catch{return initial}}
function addDays(date,n){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function App(){
 const [data,setData]=useState(readState),[tab,setTab]=useState('Overview'),[showForm,setShowForm]=useState(false),[mobile,setMobile]=useState(false);
 const [form,setForm]=useState({title:'',subject:'Accounting',date:addDays(todayISO(),3),time:'10:00',type:'Coaching test',chapters:'',marks:100});
 const [imageImport,setImageImport]=useState({status:'',tests:[],text:''});
 const [resultTestId,setResultTestId]=useState(null),[resultForm,setResultForm]=useState({score:'',weakChapters:'',notes:''});
 const subjects=SUBJECTS[data.course];
 useEffect(()=>{localStorage.setItem('caph-state',JSON.stringify(data))},[data]);
 useEffect(()=>{if(!subjects.includes(data.weakSubject))setData(d=>({...d,weakSubject:subjects[0]}));if(!subjects.includes(form.subject))setForm(f=>({...f,subject:subjects[0]}))},[data.course]);
 const update=patch=>setData(d=>({...d,...patch}));
 const upcoming=[...data.tests].filter(t=>t.date>=todayISO()).sort((a,b)=>a.date.localeCompare(b.date));
 const done=data.tasks.filter(t=>t.done).length,pct=data.tasks.length?Math.round(done/data.tasks.length*100):0;
 function generate(){
  const target=data.examDate||addDays(todayISO(),60);
  const days=Math.max(1,Math.min(120,Math.ceil((new Date(target+'T12:00:00')-new Date(todayISO()+'T12:00:00'))/86400000)));
  const planDays=Math.min(days,30),tasks=[];
  const sessionTitles=['Concept learning','Question practice','Revision','MCQ practice'];
  const makeSessions=(date,subject,titleList,hours,kind)=>{
   const count=Math.min(titleList.length,Math.max(1,Math.ceil(hours/3)));
   const base=Math.floor(hours/count),extra=hours%count;
   for(let j=0;j<count;j++)tasks.push({id:crypto.randomUUID(),date,subject,title:titleList[j],duration:base+(j<extra?1:0),kind,done:false});
  };
  for(let i=0;i<planDays;i++){
   const date=addDays(todayISO(),i),dayTests=data.tests.filter(t=>t.date===date);
   const tomorrow=addDays(date,1),tomorrowTests=data.tests.filter(t=>t.date===tomorrow);
   const dayOfWeek=new Date(date+'T12:00:00').getDay();
   if(dayTests.length){
    dayTests.forEach(test=>tasks.push({id:crypto.randomUUID(),date,subject:test.subject,title:'Test: '+test.title,duration:Math.min(3,Math.max(1,Math.round(data.dailyHours/dayTests.length))),kind:'Scheduled test',done:false}));
    tasks.push({id:crypto.randomUUID(),date,subject:dayTests[0].subject,title:'Quick post-test notes',duration:1,kind:'Test reflection',done:false});
    continue;
   }
   if(tomorrowTests.length){
    const test=tomorrowTests[0];
    tasks.push({id:crypto.randomUUID(),date,subject:test.subject,title:'Prepare for tomorrow: '+test.title,duration:Math.min(2,Math.max(1,Math.ceil(data.dailyHours/3))),kind:'Test preparation buffer',done:false});
    const remaining=Math.max(1,data.dailyHours-Math.min(2,Math.max(1,Math.ceil(data.dailyHours/3))));
    makeSessions(date,data.weakSubject,['Revise key concepts','Solve selected questions','Review formulas and notes'],remaining,'Study');
    continue;
   }
   if(dayOfWeek===0){
    makeSessions(date,data.weakSubject,['Weekly revision: revisit difficult topics','Weekly review: check progress and plan the next week'],data.dailyHours,'Weekly revision');
    continue;
   }
   const order=[data.weakSubject,...subjects.filter(s=>s!==data.weakSubject)];
   const count=Math.min(4,Math.max(2,Math.ceil(data.dailyHours/3)));
   const base=Math.floor(data.dailyHours/count),extra=data.dailyHours%count;
   for(let j=0;j<count;j++){
    const title=sessionTitles[j];
    const subject=order[(i+j)%order.length];
    tasks.push({id:crypto.randomUUID(),date,subject,title,duration:base+(j<extra?1:0),kind:'Study',done:false});
   }
  }
  update({tasks,generated:true});setTab('My Timetable');
 }
 function saveTest(e){e.preventDefault();if(!form.title||!form.date)return;update({tests:[...data.tests,{...form,id:crypto.randomUUID(),marks:Number(form.marks)||100}]});setShowForm(false);setForm(f=>({...f,title:'',chapters:''}))}
 function deleteTest(id){const old=data.tests.find(x=>x.id===id);update({tests:data.tests.filter(t=>t.id!==id),tasks:data.tasks.filter(t=>!(t.title.startsWith('Test:')&&t.date===old?.date))})}
 function saveResult(e){e.preventDefault();const test=data.tests.find(t=>t.id===resultTestId);if(!test)return;const score=Number(resultForm.score);if(!Number.isFinite(score)||score<0||score>Number(test.marks))return;update({tests:data.tests.map(t=>t.id===resultTestId?{...t,score,weakChapters:resultForm.weakChapters,notes:resultForm.notes,completed:true}:t)});setResultTestId(null);setResultForm({score:'',weakChapters:'',notes:''})}
 function toggleTask(id){update({tasks:data.tasks.map(t=>t.id===id?{...t,done:!t.done}:t)})}
 function addChapter(subject,title){const clean=title.trim();if(!clean)return;const chapters=data.syllabus?.[subject]||[];update({syllabus:{...(data.syllabus||{}),[subject]:[...chapters,{id:crypto.randomUUID(),title:clean,done:false}]}})}
 function toggleChapter(subject,id){const chapters=data.syllabus?.[subject]||[];update({syllabus:{...(data.syllabus||{}),[subject]:chapters.map(ch=>ch.id===id?{...ch,done:!ch.done}:ch)}})}
 function deleteChapter(subject,id){const chapters=data.syllabus?.[subject]||[];update({syllabus:{...(data.syllabus||{}),[subject]:chapters.filter(ch=>ch.id!==id)}})}
 function importCSV(e){const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{const lines=String(reader.result).split(/\r?\n/).filter(Boolean);const rows=lines.slice(1).map(line=>{const [title,subject,date,time,type,chapters,marks]=line.split(',').map(x=>x.trim());return{id:crypto.randomUUID(),title,subject,date,time:time||'10:00',type:type||'Coaching test',chapters:chapters||'',marks:Number(marks)||100}}).filter(t=>t.title&&t.date&&subjects.includes(t.subject));update({tests:[...data.tests,...rows]});e.target.value='';alert(`Imported ${rows.length} test(s). Check dates and subjects.`)};reader.readAsText(file)}
 function parseScheduleImageText(text){
  const rows=String(text||'').split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean),found=[];
  for(const line of rows){
   const match=line.match(/(\\d{1,2}[\\/-]\\d{1,2}(?:[\\/-]\\d{2,4})?|\\d{4}-\\d{2}-\\d{2})/);
   if(!match)continue;
   let date='';
   if(/^\\d{4}-/.test(match[0]))date=match[0];
   else{const parts=match[0].split(/[\\/-]/),day=Number(parts[0]),month=Number(parts[1]),year=parts[2]?Number(parts[2].length===2?'20'+parts[2]:parts[2]):new Date().getFullYear();if(day<1||day>31||month<1||month>12)continue;date=year+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0')}
   const subject=subjects.find(x=>line.toLowerCase().includes(x.toLowerCase()))||subjects[0];
   const timeMatch=line.match(/\\b(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)\\b/i);
   let time='10:00';if(timeMatch){let h=Number(timeMatch[1]),m=timeMatch[2]||'00';if(timeMatch[3].toLowerCase()==='pm'&&h<12)h+=12;if(timeMatch[3].toLowerCase()==='am'&&h===12)h=0;time=String(h).padStart(2,'0')+':'+m}
   const title=line.replace(match[0],'').replace(timeMatch?.[0]||'','').replace(new RegExp(subject.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\ function exportCSV(){'),'i'),'').replace(/[|,;–—-]+/g,' ').replace(/\\s+/g,' ').trim()||subject+' test';
   found.push({id:crypto.randomUUID(),title,subject,date,time,type:'Coaching test',chapters:'',marks:100});
  }
  return found;
 }
 async function importScheduleImage(e){
  const file=e.target.files?.[0];if(!file)return;
  if(!file.type.startsWith('image/')){setImageImport({status:'Please choose an image file.',tests:[],text:''});return}
  setImageImport({status:'Reading image…',tests:[],text:''});
  try{
   const {createWorker}=await import('tesseract.js');const worker=await createWorker('eng');
   const result=await worker.recognize(file);await worker.terminate();
   const text=result.data.text||'',tests=parseScheduleImageText(text);
   setImageImport({status:tests.length?tests.length+' possible test(s) found. Review before importing.':'Text extracted, but no dated test rows were detected. You can still use the text below to enter tests manually.',tests,text});
  }catch(err){setImageImport({status:'Could not read this image. Try a clearer photo or CSV import.',tests:[],text:''})}
  e.target.value='';
 }
 function importRecognizedTests(){if(!imageImport.tests.length)return;update({tests:[...data.tests,...imageImport.tests]});setImageImport({status:imageImport.tests.length+' test(s) added to your schedule.',tests:[],text:''})}
 function exportCSV(){const rows=[['title','subject','date','time','type','chapters','marks'],...data.tests.map(t=>[t.title,t.subject,t.date,t.time,t.type,t.chapters,t.marks])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='ca-prep-hub-tests.csv';a.click();URL.revokeObjectURL(a.href)}
 const nav=[['Overview',LayoutDashboard],['My Timetable',CalendarDays],['Syllabus Tracker',BookOpen],['Test Schedule',ClipboardList],['My Progress',ChartNoAxesCombined]];
 const dateLabel=s=>new Date(s+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
 const todayTasks=data.tasks.filter(t=>t.date===todayISO());
 return <div className="app">
  <aside className={`sidebar ${mobile?'open':''}`}><div className="brand"><div className="brand-icon"><GraduationCap size={22}/></div><div><b>CA Prep Hub</b><small>STUDY SMARTER</small></div><button className="mobile-close" onClick={()=>setMobile(false)}><X/></button></div>
   <div className="side-label">WORKSPACE</div>{nav.map(([name,Icon])=><button key={name} className={`nav-item ${tab===name?'active':''}`} onClick={()=>{setTab(name);setMobile(false)}}><Icon size={18}/>{name}</button>)}
   <div className="side-bottom"><div className="mini-avatar">CA</div><div><b>My study space</b><small>Saved on this device</small></div></div>
  </aside>
  <main className="main"><header><button className="menu-btn" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">CA Prep Hub <span>/</span> {tab}</div><div className="header-right"><span className="local-pill"><span/> Saved locally</span></div></header>
   <div className="content">
    {tab==='Overview'&&<><div className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL STUDY COMPANION</div><h1>Make every study session count.</h1><p>Plan your CA preparation, manage tests and stay on track — one day at a time.</p></div><div className="welcome-art"><GraduationCap size={66}/></div></div>
     <div className="stats"><Stat icon={CalendarDays} label="Planned study tasks" value={data.tasks.length}/><Stat icon={CheckCircle2} label="Tasks completed" value={done}/><Stat icon={ClipboardList} label="Upcoming tests" value={upcoming.length}/><Stat icon={ChartNoAxesCombined} label="Overall progress" value={`${pct}%`}/></div>
     <div className="two-col"><section className="panel"><div className="panel-head"><div><h2>Quick setup</h2><p>Personalise your study plan.</p></div><span className="step-tag">PROFILE</span></div>
      <div className="form-grid"><Field label="Course"><select value={data.course} onChange={e=>update({course:e.target.value,weakSubject:SUBJECTS[e.target.value][0],tasks:[],generated:false})}><option>Foundation</option><option>Intermediate</option></select></Field>
       <Field label="Target exam date"><input type="date" value={data.examDate} onChange={e=>update({examDate:e.target.value})}/></Field>
       <Field label={`Daily study hours · ${data.dailyHours}h`}><input type="range" min="2" max="14" value={data.dailyHours} onChange={e=>update({dailyHours:+e.target.value})}/></Field>
       <Field label="Subject needing most attention"><select value={data.weakSubject} onChange={e=>update({weakSubject:e.target.value})}>{subjects.map(s=><option key={s}>{s}</option>)}</select></Field></div>
       <button className="primary" onClick={generate}><Sparkles size={17}/> Generate my timetable</button>
     </section>
     <section className="panel"><div className="panel-head"><div><h2>Upcoming tests</h2><p>Your next scheduled assessments.</p></div><button className="text-btn" onClick={()=>setTab('Test Schedule')}>View all →</button></div>
      {upcoming.slice(0,4).length?upcoming.slice(0,4).map(t=><div className="test-row" key={t.id}><div className="date-box"><b>{new Date(t.date+'T12:00:00').getDate()}</b><small>{new Date(t.date+'T12:00:00').toLocaleDateString('en-IN',{month:'short'})}</small></div><div className="grow"><b>{t.title}</b><small>{t.subject} · {t.type}</small></div><span className="status">Upcoming</span></div>):<Empty text="No tests added yet. Add your coaching or mock test schedule."/>}
      <button className="secondary full" onClick={()=>{setTab('Test Schedule');setShowForm(true)}}><Plus size={16}/> Add a test</button>
     </section></div>
     <section className="panel"><div className="panel-head"><div><h2>Today's focus</h2><p>{dateLabel(todayISO())} · Your planned sessions</p></div><button className="text-btn" onClick={()=>setTab('My Timetable')}>Open timetable →</button></div>
      {todayTasks.length?todayTasks.map(t=><Task key={t.id} task={t} toggle={toggleTask}/>):<Empty text="Your day is open. Generate a timetable to see your study sessions here."/>}
     </section></>}
    {tab==='My Timetable'&&<><PageTitle title="My timetable" desc="Your daily study plan, generated around your available hours and test dates." action={<button className="primary" onClick={generate}><Sparkles size={16}/> Regenerate plan</button>}/>{!data.generated?<Empty text="Your timetable hasn't been generated yet. Set up your profile on Overview and generate your plan."/>:<>{[...new Set(data.tasks.map(t=>t.date))].slice(0,30).map(day=><section className="panel day-panel" key={day}><div className="day-heading"><div><b>{new Date(day+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long'})}</b><small>{dateLabel(day)}</small></div><span>{data.tasks.filter(t=>t.date===day&&t.done).length}/{data.tasks.filter(t=>t.date===day).length} done</span></div>{data.tasks.filter(t=>t.date===day).map(t=><Task key={t.id} task={t} toggle={toggleTask}/>)}</section>)}</>}</>}
    {tab==='Syllabus Tracker'&&<><PageTitle title="Syllabus tracker" desc="Add chapters from your applicable ICAI syllabus and track your completion subject by subject."/><div className="syllabus-note">Use chapter names from the ICAI syllabus applicable to your course and exam attempt. Your tracker is saved in this browser.</div><div className="syllabus-grid">{subjects.map(subject=>{const chapters=data.syllabus?.[subject]||[],completed=chapters.filter(ch=>ch.done).length,progress=chapters.length?Math.round(completed/chapters.length*100):0;return <section className="panel syllabus-panel" key={subject}><div className="syllabus-head"><div><h2>{subject}</h2><small>{completed} of {chapters.length} chapters completed</small></div><b>{progress}%</b></div><div className="progress-track"><div style={{width:progress+'%'}}/></div>{chapters.map(ch=><div className="chapter-row" key={ch.id}><button className={'check '+(ch.done?'checked':'')} onClick={()=>toggleChapter(subject,ch.id)}><CheckCircle2 size={18}/></button><span className={ch.done?'chapter-done':''}>{ch.title}</span><button className="icon-btn danger" title="Delete chapter" onClick={()=>deleteChapter(subject,ch.id)}><Trash2 size={15}/></button></div>)}{!chapters.length&&<p className="muted">No chapters added yet.</p>}<form className="chapter-add" onSubmit={e=>{e.preventDefault();const input=e.currentTarget.elements.chapter;addChapter(subject,input.value);input.value=''}}><input name="chapter" placeholder="Add chapter or topic..." aria-label={'Add chapter for '+subject}/><button className="secondary" type="submit"><Plus size={15}/> Add</button></form></section>})}</div></>}
    {tab==='Test Schedule'&&<><PageTitle title="Test schedule" desc="Bring coaching tests, self-assessments and mock exams into one calendar." action={<button className="primary" onClick={()=>setShowForm(true)}><Plus size={17}/> Add test</button>}/>
      <div className="import-bar"><div><b>Import a test series</b><small>Upload a CSV with title, subject, date, time, type, chapters, marks columns.</small></div><label className="secondary upload"><Upload size={16}/> Import CSV<input type="file" accept=".csv,text/csv" onChange={importCSV} hidden/></label><button className="secondary" onClick={exportCSV}><Download size={16}/> Export</button></div>
      <div className="image-import"><div><b>Import from a timetable image</b><small>Upload a photo or screenshot. We'll read the text and detect dated test rows.</small></div><label className="secondary upload"><BookOpen size={16}/> Choose image<input type="file" accept="image/*" capture="environment" onChange={importScheduleImage} hidden/></label></div>
      {imageImport.status&&<section className="panel image-review"><div className="panel-head"><div><h2>Image import</h2><p>{imageImport.status}</p></div>{imageImport.tests.length>0&&<button className="primary" onClick={importRecognizedTests}>Add {imageImport.tests.length} tests</button>}</div>{imageImport.tests.map(t=><div className="test-row" key={t.id}><div className="grow"><b>{t.title}</b><small>{t.subject} · {dateLabel(t.date)} · {t.time}</small></div></div>)}{!imageImport.tests.length&&imageImport.text&&<details><summary>View extracted text</summary><pre>{imageImport.text}</pre></details>}</section>}
      <section className="panel"><div className="panel-head"><div><h2>All tests</h2><p>{data.tests.length} test(s) in your schedule</p></div></div>{[...data.tests].sort((a,b)=>a.date.localeCompare(b.date)).map(t=><div className="test-row" key={t.id}><div className="date-box"><b>{new Date(t.date+'T12:00:00').getDate()}</b><small>{new Date(t.date+'T12:00:00').toLocaleDateString('en-IN',{month:'short'})}</small></div><div className="grow"><b>{t.title}</b><small>{t.subject} · {t.type} · {t.time}</small>{t.chapters&&<small>Coverage: {t.chapters}</small>}</div>{t.score!==undefined&&t.score!==null?<span className="score-chip">{t.score}/{t.marks}</span>:<button className="secondary result-btn" onClick={()=>{setResultTestId(t.id);setResultForm({score:'',weakChapters:t.chapters||'',notes:''})}}>Record result</button>}<button className="icon-btn danger" title="Delete test" onClick={()=>deleteTest(t.id)}><Trash2 size={17}/></button></div>)}{!data.tests.length&&<Empty text="No tests yet. Add one manually or import your coaching institute's CSV schedule."/>}</section>

      {resultTestId&&<div className="modal-backdrop" onClick={()=>setResultTestId(null)}><form className="modal" onSubmit={saveResult} onClick={e=>e.stopPropagation()}><div className="panel-head"><div><h2>Record test result</h2><p>{data.tests.find(t=>t.id===resultTestId)?.title}</p></div><button type="button" className="icon-btn" onClick={()=>setResultTestId(null)}><X/></button></div><div className="form-grid"><Field label={'Score · out of '+data.tests.find(t=>t.id===resultTestId)?.marks}><input required type="number" min="0" max={data.tests.find(t=>t.id===resultTestId)?.marks} value={resultForm.score} onChange={e=>setResultForm({...resultForm,score:e.target.value})} placeholder="Your marks"/></Field><Field label="Weak chapters / topics" wide><input value={resultForm.weakChapters} onChange={e=>setResultForm({...resultForm,weakChapters:e.target.value})} placeholder="Topics to revise next"/></Field><Field label="Reflection / next action" wide><input value={resultForm.notes} onChange={e=>setResultForm({...resultForm,notes:e.target.value})} placeholder="What will you improve before the next test?"/></Field></div><div className="modal-actions"><button type="button" className="secondary" onClick={()=>setResultTestId(null)}>Cancel</button><button className="primary" type="submit">Save result</button></div></form></div>}
      {showForm&&<div className="modal-backdrop" onClick={()=>setShowForm(false)}><form className="modal" onSubmit={saveTest} onClick={e=>e.stopPropagation()}><div className="panel-head"><div><h2>Add a test</h2><p>Enter the details of your assessment.</p></div><button type="button" className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div><div className="form-grid"><Field label="Test name"><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Chapter 1–4 test"/></Field><Field label="Subject"><select value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}>{subjects.map(s=><option key={s}>{s}</option>)}</select></Field><Field label="Test date"><input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></Field><Field label="Test time"><input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></Field><Field label="Test type"><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{['Coaching test','Self-study test','ICAI mock test','Full mock examination','Other'].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Maximum marks"><input type="number" min="1" value={form.marks} onChange={e=>setForm({...form,marks:e.target.value})}/></Field><Field label="Chapters / syllabus covered" wide><input value={form.chapters} onChange={e=>setForm({...form,chapters:e.target.value})} placeholder="e.g. Chapters 1, 2 and 3"/></Field></div><div className="modal-actions"><button type="button" className="secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary" type="submit">Save test</button></div></form></div>}
     </>}
    {tab==='My Progress'&&<><PageTitle title="My progress" desc="A simple snapshot of your preparation and consistency."/><div className="stats"><Stat icon={CheckCircle2} label="Completed tasks" value={done}/><Stat icon={Clock3} label="Remaining tasks" value={data.tasks.length-done}/><Stat icon={ClipboardList} label="Tests scheduled" value={data.tests.length}/><Stat icon={ChartNoAxesCombined} label="Completion" value={`${pct}%`}/></div><section className="panel"><h2>Study completion</h2><div className="progress-track"><div style={{width:pct+'%'}}/></div><p className="muted">{pct}% of generated study sessions completed.</p><h2 className="subhead">Test performance</h2>{data.tests.some(t=>t.score!==undefined&&t.score!==null)?<><div className="result-summary"><b>{data.tests.filter(t=>t.score!==undefined&&t.score!==null).length} results recorded</b><span>Average: {Math.round(data.tests.filter(t=>t.score!==undefined&&t.score!==null).reduce((sum,t)=>sum+(t.score/Number(t.marks||100))*100,0)/data.tests.filter(t=>t.score!==undefined&&t.score!==null).length)}%</span></div>{data.tests.filter(t=>t.score!==undefined&&t.score!==null).map(t=><div className="test-row" key={t.id}><div className="grow"><b>{t.title}</b><small>{t.subject} · {t.weakChapters||'No weak topics noted'}</small></div><span className="score-chip">{t.score}/{t.marks} ({Math.round(t.score/Number(t.marks||100)*100)}%)</span></div>)}</>:<p className="muted">Record your test scores to see your performance and revision priorities here.</p>}<h2 className="subhead">Your test schedule</h2>{data.tests.length?data.tests.map(t=><div className="test-row" key={t.id}><div className="grow"><b>{t.subject}</b><small>{t.title} · {dateLabel(t.date)}</small></div><span className="status">{t.type}</span></div>):<Empty text="Add tests to start building your assessment history."/>}</section></>}
   </div>
   <footer>CA Prep Hub <span>·</span> Your preparation data stays in this browser for now.</footer>
  </main>
 </div>
}
function Stat({icon:Icon,label,value}){return <div className="stat"><div className="stat-icon"><Icon size={19}/></div><div><small>{label}</small><b>{value}</b></div></div>}
function Field({label,children,wide}){return <label className={`field ${wide?'wide':''}`}><span>{label}</span>{children}</label>}
function PageTitle({title,desc,action}){return <div className="page-title"><div><div className="eyebrow">YOUR WORKSPACE</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Empty({text}){return <div className="empty"><CalendarDays size={25}/><p>{text}</p></div>}
function Task({task,toggle}){return <div className={`task-row ${task.done?'completed':''}`}><button className={`check ${task.done?'checked':''}`} onClick={()=>toggle(task.id)}><CheckCircle2 size={18}/></button><div className="grow"><b>{task.title}</b><small>{task.subject} · {task.kind}</small></div><span className="duration">{task.duration}h</span></div>}

export default App;
