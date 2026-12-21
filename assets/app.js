'use strict';
const STORAGE_KEY='blablabear-possession-v1';
const TOTAL=38;
const familyAnswers={
 'family-1':["Ann's"],
 'family-2':["Ann and Frank's","Frank and Ann's","Ann's","Frank's"],
 'family-3':["Lucy's"],
 'family-4':["Ann's"],
 'family-5':["children's"],
 'family-6':["cats'"]
};
const repairs=[
 {id:1,before:'I live eight kilometres from ',hot:"the Paris’s centre",after:'.',correct:'the centre of Paris',choices:['the centre of Paris','the Paris centre','the centre from Paris'],fix:0},
 {id:2,before:'My mother’s name is Alice.',correctSentence:true},
 {id:3,before:'I like watching ',hot:"womens’",after:' sports events on TV.',correct:"women’s",choices:["women’s","womens’s","womens"],fix:0},
 {id:4,before:'We sometimes have lunch at Carol’s.',correctSentence:true},
 {id:5,before:'What is ',hot:"the computer’s size",after:'?',correct:'the size of the computer',choices:['the computer size','the size of the computer',"the size’s computer"],fix:1},
 {id:6,before:'Do you know ',hot:'the age of Diana',after:'?',correct:'Diana’s age',choices:["Dianas’ age",'Diana’s age',"age’s Diana"],fix:1},
 {id:7,before:'Where is ',hot:'the bowl of your cat',after:'?',correct:'your cat’s bowl',choices:["your cats bowl",'the cat of your bowl','your cat’s bowl'],fix:2}
];
const readingChoices=[
 {id:1,options:["main building’s end",'end of the main building'],correct:1},
 {id:2,options:["box’s glass front",'glass front of the box'],correct:1},
 {id:3,options:["Bentham’s ideas",'The ideas of Bentham'],correct:0},
 {id:4,options:["Jeremy’s body",'the body of Jeremy'],correct:0},
 {id:5,options:["college’s centre",'centre of the college'],correct:1}
];
const quiz=[
 ['This is my ___ car. My brother bought it last year.', ['brother','brothers',"brother’s","brothers’"],2],
 ['You have only one cat. What is your ___ name?', ["cat’s",'cats',"cats’",'cat'],0],
 ['The two ___ room is upstairs. The boys share one bedroom.', ["boy’s",'boys',"boys’s","boys’"],3],
 ['These are the ___ toys. The children are playing with them.', ['childrens',"children’s","childrens’",'children'],1],
 ['We are having dinner at ___ tonight. Sally invited us to her home.', ['Sally','Sallys',"Sally’s","Sallys’"],2],
 ['I need to go to the ___ because I feel ill.', ['doctor',"doctor’s",'doctors',"doctors’"],1],
 ['The ___ house is very old. My parents have lived there for twenty years.', ['parents',"parent’s","parents’","parents’s"],2],
 ['What happens at ___ of the film?', ["the film’s end",'the end of the film','the films end',"the films’ end"],1],
 ['We visited ___ during our trip to Spain.', ["Madrid’s centre",'Madrid centre','the centre of Madrid',"the Madrid’s centre"],2],
 ['The ___ clothes are in this room. The clothes belong to several men.', ['men',"mens’",'mens',"men’s"],3],
 ['I borrowed ___ laptop yesterday. The laptop belongs to Anna.', ["Anna’s",'Annas',"Annas’",'Anna'],0],
 ['The ___ names are on the list. We are talking about all the people in the group.', ['peoples',"people’s","peoples’",'people'],1],
 ['Look at ___ of this table. It is two metres long.', ["the table’s length",'the tables length','the length of the table',"the tables’ length"],2],
 ['That is our ___ dog. Our neighbours have one dog.', ['neighbours',"neighbour’s","neighbours’s","neighbours’"],3],
 ['I love ___ cooking. My mother makes amazing food.', ["my mother’s",'my mothers',"my mothers’",'the cooking of my mother'],0],
 ['The teacher is checking the ___ homework. There are twelve students in the class.', ["student’s","students’","students’s",'students'],1],
 ['What is ___ of your TV screen?', ["your TV screen’s size",'the size your TV screen','the size of your TV screen',"your TVs’ screen size"],2],
 ['Is this ___ phone? Amanda says it belongs to her.', ['Amanda','Amandas',"Amandas’","Amanda’s"],3],
 ['The ___ eggs are in the nest. The eggs belong to several birds.', ["birds’","bird’s","birds’s",'birds'],0],
 ['What is ___ of Mount Everest?', ["Mount Everest’s height",'the height of Mount Everest','Mount Everests height',"the Mount Everest’s height"],1]
];
const activityGroups=[
 ['Family sentences',Array.from({length:6},(_,i)=>'family-'+(i+1))],
 ['Find and repair',Array.from({length:7},(_,i)=>'repair-'+(i+1))],
 ['The oldest student',Array.from({length:5},(_,i)=>'reading-'+(i+1))],
 ['Grammar challenge',Array.from({length:20},(_,i)=>'quiz-'+(i+1))]
];
let state={answers:{},inputs:{},name:''};
try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(saved&&typeof saved==='object'){state={...state,...saved};state.answers=saved.answers||{};state.inputs=saved.inputs||{}}}catch(e){}
const $=id=>document.getElementById(id);
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalized=s=>String(s).trim().replace(/[’‘`´]/g,"'").replace(/\s+/g,' ').toLowerCase();
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(e){}}
function setAnswer(id,choice,correct){state.answers[id]={choice,correct:Boolean(correct)};save();updateResults();}
function hasAnswer(id){return Object.prototype.hasOwnProperty.call(state.answers,id)}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('visible');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('visible'),2600)}
function restoreFamily(){
 for(let i=1;i<=6;i++){
  const id='family-'+i,el=$(id),feedback=$('feedback-'+id);
  el.value=state.inputs[id]??'';
  if(hasAnswer(id)){
   const correct=state.answers[id].correct;el.classList.toggle('correct',correct);el.classList.toggle('wrong',!correct);
   feedback.textContent=correct?'✓ Great job!':'✕ Try again';feedback.className='feedback '+(correct?'ok':'notok');
  }
  el.addEventListener('input',()=>{state.inputs[id]=el.value;save();});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();checkFamily(id)}});
 }
 document.querySelectorAll('[data-check]').forEach(btn=>btn.addEventListener('click',()=>checkFamily(btn.dataset.check)));
}
function checkFamily(id){const el=$(id),feedback=$('feedback-'+id),v=el.value.trim();if(!v){toast('Write an answer first.');el.focus();return}const correct=familyAnswers[id].some(a=>normalized(a)===normalized(v));el.classList.toggle('correct',correct);el.classList.toggle('wrong',!correct);feedback.textContent=correct?'✓ Great job!':'✕ Try again';feedback.className='feedback '+(correct?'ok':'notok');state.inputs[id]=el.value;setAnswer(id,v,correct)}
function wordSpans(text,i,hot){return String(text||'').split(/(\s+)/).map(tok=>/^\s+$/.test(tok)?tok:`<span class="phrase" tabindex="0" data-click-repair="${i}" data-hot="${hot?1:0}">${escapeHtml(tok)}</span>`).join('')}
function renderRepairs(){const host=$('repair-list');host.innerHTML='';
 repairs.forEach(item=>{
  const key='repair-'+item.id,record=state.answers[key],solved=record?.correct;
  const card=document.createElement('article');card.className='repair-card';card.id='repair-card-'+item.id;
  const sentence=item.correctSentence?wordSpans(item.before,item.id,false):
   wordSpans(item.before,item.id,false)+(solved?`<span class="phrase verified">${escapeHtml(item.correct)}</span>`:`<span data-hot-group="${item.id}">${wordSpans(item.hot,item.id,true)}</span>`)+wordSpans(item.after,item.id,false);
  card.innerHTML=`<div class="repair-top"><span class="item-number">${item.id}</span><p class="repair-sentence">${sentence}</p></div><div class="repair-actions"><button class="text-button" type="button" data-correct-sentence="${item.id}">✓ Correct as written</button><span class="repair-feedback ${solved?'ok':record?'notok':''}" id="repair-feedback-${item.id}">${solved?'✓ '+(item.correctSentence?'Correct sentence!':'Well corrected!'):record?.choice==='tick'?'✕ Try finding the mistake instead.':''}</span></div><div class="repair-choices" id="repair-choices-${item.id}" hidden></div>`;
  host.appendChild(card);
 });
 host.querySelectorAll('[data-click-repair]').forEach(span=>{
  span.addEventListener('click',()=>clickRepair(+span.dataset.clickRepair,span.dataset.hot==='1'));
  span.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();clickRepair(+span.dataset.clickRepair,span.dataset.hot==='1')}});
 });
 host.querySelectorAll('[data-correct-sentence]').forEach(btn=>btn.addEventListener('click',()=>markCorrectSentence(+btn.dataset.correctSentence)));
}
function clickRepair(i,hot){const item=repairs.find(x=>x.id===i),key='repair-'+i;
 if(state.answers[key]?.correct){toast('Already correct. Great job!');return}
 if(item.correctSentence){toast('If this sentence is correct, tick “Correct as written”.');return}
 if(!hot){toast('Try a different part of the sentence.');return}
 const area=$('repair-choices-'+i);area.hidden=false;area.innerHTML=`<b style="width:100%;display:block">Choose the best correction:</b>`+item.choices.map((t,k)=>`<button class="choice-mini" type="button" data-repair-option="${i}" data-choice="${k}">${String.fromCharCode(65+k)}) ${escapeHtml(t)}</button>`).join('');
 area.querySelectorAll('[data-repair-option]').forEach(btn=>btn.addEventListener('click',()=>chooseRepair(i,+btn.dataset.choice,btn)));
}
function chooseRepair(i,choice,btn){const item=repairs.find(x=>x.id===i),correct=choice===item.fix,key='repair-'+i;setAnswer(key,choice,correct);const f=$('repair-feedback-'+i);f.textContent=correct?'✓ Well corrected!':'✕ Not quite — choose again.';f.className='repair-feedback '+(correct?'ok':'notok');btn.classList.add(correct?'is-right':'is-wrong');
 if(correct){const group=$('repair-card-'+i).querySelector('[data-hot-group]');if(group){const repaired=document.createElement('span');repaired.className='phrase verified';repaired.textContent=item.correct;group.replaceWith(repaired)}$('repair-choices-'+i).hidden=true}
}
function markCorrectSentence(i){const item=repairs.find(x=>x.id===i),correct=!!item.correctSentence,key='repair-'+i;setAnswer(key,'tick',correct);const f=$('repair-feedback-'+i);f.textContent=correct?'✓ Yes — no changes needed!':'✕ This one has a mistake. Try clicking on the words.';f.className='repair-feedback '+(correct?'ok':'notok');}
function readingPair(i){const obj=readingChoices.find(x=>x.id===i),record=state.answers['reading-'+i];return `<span class="select-word ${record?.correct?'solved':''}" data-reading="${i}">${obj.options.map((o,k)=>`<button type="button" class="${record?.choice===k?(record.correct?'good':'bad'):''}" data-reading-choice="${i}" data-choice="${k}">${escapeHtml(o)}</button>`).join(' <span style="color:#9a7859">/</span> ')}</span>`}
function renderReading(){const r=$('bentham-story');r.innerHTML=`<p><b>IF YOU VISIT</b> (0) <span class="example-fixed">the University of London</span>, you’ll have a surprise. This university has a student who is 250 years old! The student’s name is Jeremy Bentham. He sits in a box at the (1) ${readingPair(1)}. He can watch the other students and listen to the lectures through the (2) ${readingPair(2)}. Of course, he isn’t a real student because he died in 1832.</p><p>Jeremy Bentham was a famous writer who believed in free education for everybody. (3) ${readingPair(3)} encouraged people to start new universities. After he died, they put (4) ${readingPair(4)} in a glass box in the (5) ${readingPair(5)}, so he can be a student forever.</p>`;
 r.querySelectorAll('[data-reading-choice]').forEach(btn=>btn.addEventListener('click',()=>chooseReading(+btn.dataset.readingChoice,+btn.dataset.choice)));
}
function chooseReading(i,choice){const item=readingChoices.find(x=>x.id===i),correct=item.correct===choice;setAnswer('reading-'+i,choice,correct);const target=document.querySelector(`[data-reading="${i}"]`);target.classList.toggle('solved',correct);target.querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('good',k===choice&&correct);b.classList.toggle('bad',k===choice&&!correct);});}
function renderQuiz(){const list=$('quiz-list');list.innerHTML=quiz.map((q,i)=>{const id='quiz-'+(i+1),current=state.answers[id];return `<article class="question"><p class="question-title"><span class="qno">${String(i+1).padStart(2,'0')}</span><span>${escapeHtml(q[0])}</span></p><div class="answer-grid">${q[1].map((opt,k)=>`<button class="answer ${current?.choice===k?(current.correct?'selected-correct':'selected-wrong'):''}" type="button" data-quiz="${i+1}" data-choice="${k}" aria-pressed="${current?.choice===k?'true':'false'}"><span>${String.fromCharCode(65+k)}</span>${escapeHtml(opt)}</button>`).join('')}</div><p id="quiz-feedback-${i+1}" class="q-feedback ${current?(current.correct?'ok':'notok'):''}" aria-live="polite">${current?(current.correct?'✓ Correct!':'✕ Try another answer.'):''}</p></article>`;}).join('');
 list.querySelectorAll('[data-quiz]').forEach(btn=>btn.addEventListener('click',()=>chooseQuiz(+btn.dataset.quiz,+btn.dataset.choice)));
}
function chooseQuiz(i,choice){const correct=quiz[i-1][2]===choice;setAnswer('quiz-'+i,choice,correct);const buttons=[...document.querySelectorAll(`[data-quiz="${i}"]`)];buttons.forEach(b=>{const c=+b.dataset.choice;b.classList.toggle('selected-correct',c===choice&&correct);b.classList.toggle('selected-wrong',c===choice&&!correct);b.setAttribute('aria-pressed',c===choice?'true':'false')});const f=$('quiz-feedback-'+i);f.textContent=correct?'✓ Correct!':'✕ Try another answer.';f.className='q-feedback '+(correct?'ok':'notok');}
function updateResults(){const all=activityGroups.flatMap(x=>x[1]);const answered=all.filter(hasAnswer).length;const correct=all.filter(id=>state.answers[id]?.correct).length;const acc=answered?Math.round(100*correct/answered):0;
 $('sidebar-score').textContent=`${answered} / ${TOTAL} answered · ${correct} correct`;$('progress-fill').style.width=`${Math.round(100*answered/TOTAL)}%`;
 $('result-correct').textContent=`${correct} / ${TOTAL}`;$('result-answered').textContent=`${answered} / ${TOTAL}`;$('result-accuracy').textContent=`${acc}%`;
 $('encouragement').textContent=answered===TOTAL&&correct===TOTAL?'Perfect score — you’ve mastered this! ✨':correct>=Math.ceil(TOTAL*.8)?'Wonderful work! Keep that confidence growing ✨':answered?'Every little step is progress. Keep going! ✨':'Your next great adventure starts here ✨';
 $('breakdown-list').innerHTML=activityGroups.map(([label,ids])=>`<div class="breakdown-row"><span>${escapeHtml(label)}</span><strong>${ids.filter(id=>state.answers[id]?.correct).length} / ${ids.length} correct · ${ids.filter(hasAnswer).length} answered</strong></div>`).join('');
 renderPrintDetails();
}
function renderPrintDetails(){let rows=[];
 for(let i=1;i<=6;i++){const id='family-'+i,st=state.answers[id];rows.push(`<tr><td>Family ${i}</td><td>${escapeHtml(st?.choice??'—')}</td><td>${st?(st.correct?'Correct':'Incorrect'):'Not answered'}</td></tr>`)}
 repairs.forEach(x=>{const st=state.answers['repair-'+x.id];rows.push(`<tr><td>Repair ${x.id}</td><td>${escapeHtml(st?.choice==='tick'?'Correct as written':typeof st?.choice==='number'?x.choices[st.choice]:'—')}</td><td>${st?(st.correct?'Correct':'Incorrect'):'Not answered'}</td></tr>`)});
 readingChoices.forEach(x=>{const st=state.answers['reading-'+x.id];rows.push(`<tr><td>Story ${x.id}</td><td>${escapeHtml(st?x.options[st.choice]:'—')}</td><td>${st?(st.correct?'Correct':'Incorrect'):'Not answered'}</td></tr>`)});
 quiz.forEach((q,i)=>{const st=state.answers['quiz-'+(i+1)];rows.push(`<tr><td>Question ${i+1}</td><td>${st?String.fromCharCode(65+st.choice):'—'}</td><td>${st?(st.correct?'Correct':'Incorrect'):'Not answered'}</td></tr>`)});
 $('print-details').innerHTML=`<h2 style="font-family:Georgia,serif">BlablaBear School — Possessive Forms of Nouns</h2><p><b>Student: </b><span id="print-student">${escapeHtml(state.name||'Not provided')}</span></p><p><b>Completed:</b> ${new Date().toLocaleDateString('en-GB')}</p><h3>Answers</h3><table style="border-collapse:collapse;width:100%;font-size:11pt"><thead><tr><th style="text-align:left">Activity</th><th style="text-align:left">Student answer</th><th style="text-align:left">Result</th></tr></thead><tbody>${rows.map(x=>x.replace(/<td>/g,'<td style="border-bottom:1px solid #ddd;padding:5px">')).join('')}</tbody></table>`;
}
function buildExportCard(){const answered=activityGroups.flatMap(x=>x[1]).filter(hasAnswer).length;const correct=activityGroups.flatMap(x=>x[1]).filter(id=>state.answers[id]?.correct).length;
 const div=document.createElement('div');div.style.cssText='font-family:Arial,sans-serif;color:#4b3122;background:#fffdf8;padding:28px;width:760px;';
 const answers=$('print-details').innerHTML;div.innerHTML=`<div style="border-bottom:4px solid #ba925f;padding-bottom:13px;margin-bottom:17px"><h1 style="font-family:Georgia,serif;margin:0">BLABLABEAR SCHOOL</h1><p style="margin:5px 0 0">Possessive Forms of Nouns · Homework report</p></div><p><b>Student:</b> ${escapeHtml(state.name||'Not provided')}</p><p><b>Correct:</b> ${correct} / ${TOTAL} &nbsp; <b>Answered:</b> ${answered} / ${TOTAL} &nbsp; <b>Accuracy:</b> ${answered?Math.round(100*correct/answered):0}%</p><div>${answers.replace(/<h2[^>]*>.*?<\/h2>/,'').replace(/<p><b>Student:.*?<\/p>/,'')}</div>`;
 return div;
}
function loadHtml2Pdf(){if(window.html2pdf)return Promise.resolve(window.html2pdf);return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';s.onload=()=>window.html2pdf?resolve(window.html2pdf):reject(new Error('PDF library unavailable'));s.onerror=()=>reject(new Error('PDF library failed to load'));document.head.appendChild(s)});}
async function downloadPdf(){const button=$('download-pdf');button.disabled=true;button.textContent='Preparing your PDF…';try{const library=await loadHtml2Pdf();const report=buildExportCard();const safeName=(state.name||'student').normalize('NFKD').replace(/[^a-zA-Z0-9\- ]/g,'').trim().replace(/\s+/g,'-')||'student';await library().set({margin:10,filename:`BlablaBear-Possessive-Nouns-${safeName}.pdf`,image:{type:'jpeg',quality:.96},html2canvas:{scale:1.4,scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy']}}).from(report).save();}catch(err){toast('PDF download is unavailable here. Use Print / save as PDF.');setTimeout(()=>window.print(),450)}finally{button.disabled=false;button.textContent='Download results (PDF) ↓';}}
function prepare(){restoreFamily();renderRepairs();renderReading();renderQuiz();$('student-name').value=state.name||'';$('student-name').addEventListener('input',e=>{state.name=e.target.value;save();updateResults()});$('download-pdf').addEventListener('click',downloadPdf);$('print-pdf').addEventListener('click',()=>window.print());$('reset-all').addEventListener('click',()=>{state={answers:{},inputs:{},name:''};save();location.reload()});
 updateResults();const anchors=[...document.querySelectorAll('.menu a')];if('IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){anchors.forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id))}}},{rootMargin:'-20% 0px -55% 0px'});anchors.forEach(a=>{const s=$(a.hash.slice(1));if(s)obs.observe(s)})}
}
prepare();
