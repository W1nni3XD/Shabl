const KEY='shabl.v2';let mem=null;
const H=(t)=>`<h3>ВВЕДЕНИЕ</h3><p>Актуальность темы определяется тем, что цифровые каналы продвижения стали основным источником новых клиентов для малого бизнеса.</p><p>Цель работы — разработать маркетинговую стратегию для кофейни в формате «возьми с собой». Для этого решаются три задачи: анализ рынка, описание целевой аудитории и расчёт бюджета.</p>`;
function seed(){const n=Date.now(),D=864e5,mk=(i,title,type,ago,st,html,chat)=>({id:i,title,type,updated:n-ago,ok:st,html:html||`<h3>${title.toUpperCase()}</h3><p>Текст документа.</p>`,font:'Times New Roman',size:14,lh:1.15,ai:true,chat:chat||[]});
return{user:{name:'Анна Смирнова',email:'anna@mail.ru',phone:'+7 900 000-00-00'},trash:[],docs:[
mk('d1','Курсовая — Маркетинг','Курсовая',36e5,0,H(),[['u','Добавь раздел про анализ конкурентов'],['a','Готово: добавил раздел 1.3 на две страницы. Могу также оформить список литературы по ГОСТ.']]),
mk('d2','Договор с ИП Петров','Договор',D,1),mk('d3','Реферат по истории','Реферат',3*D,1),mk('d4','Отчёт по практике','Отчёт',12*D,1),
mk('d5','Заявление на академ','Заявление',27*D,1),mk('d6','Резюме','Резюме',38*D,1),mk('d7','Бизнес-план кофейни','Бизнес-план',46*D,1)]}}
function rd(){try{const s=localStorage.getItem(KEY);if(s)return JSON.parse(s)}catch(e){}return mem||seed()}
const DB=rd();
function wr(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){mem=DB}}
wr();
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function when(t){const day=x=>new Date(x).setHours(0,0,0,0),df=Math.round((day(Date.now())-day(t))/864e5),d=new Date(t);
 if(df<=0)return 'Сегодня, '+d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});if(df==1)return 'Вчера';if(df<7)return df+' дн. назад';return d.toLocaleDateString('ru',{day:'numeric',month:'long'})}
function toast(m,act,fn){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.append(t)}
 t.textContent=m;if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{fn();t.hidden=true};t.append(b)}t.hidden=false;clearTimeout(t._t);t._t=setTimeout(()=>t.hidden=true,5000)}
function refreshUser(){const u=DB.user;document.querySelectorAll('[data-user]').forEach(e=>e.textContent=u.name);document.querySelectorAll('[data-first]').forEach(e=>e.textContent=u.name.split(' ')[0]);document.querySelectorAll('[data-email]').forEach(e=>e.textContent=u.email);document.querySelectorAll('[data-av]').forEach(e=>e.textContent=u.name[0]||'?')}
const sorted=()=>[...DB.docs].sort((a,b)=>b.updated-a.updated);
const link=d=>`<a href="editor.html?id=${d.id}">${esc(d.title)}</a>`;
function download(d,html){const b=new Blob([`<html><head><meta charset="utf-8"></head><body style="font-family:'${d.font}';font-size:${d.size}pt;line-height:${d.lh}">${html}</body></html>`],{type:'application/msword'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=d.title+'.doc';a.click();URL.revokeObjectURL(a.href)}
refreshUser();
/* регистрация */
const rf=$('rf');if(rf)rf.addEventListener('submit',()=>{const f=new FormData(rf);DB.user.name=f.get('name')||DB.user.name;DB.user.email=f.get('email')||DB.user.email;wr()});
const sent=$('sent');if(sent&&location.search)sent.hidden=false;
/* главная */
const rec=$('recent');if(rec)rec.innerHTML=sorted().slice(0,3).map(d=>`<tr><td>${link(d)}</td><td style="text-align:right">${when(d.updated)}</td></tr>`).join('')||'<tr><td>Документов пока нет</td></tr>';
/* шаблоны */
if(!$('rows'))document.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.f;b.parentElement.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('[data-cat]').forEach(i=>i.hidden=!(v==='Все'||i.dataset.cat===v))}));
/* мои документы */
function docsPage(){let f='Все',q=new URLSearchParams(location.search).get('q')||'';const s=document.querySelector('input[name=q]');s.value=q;
 const menu=(btn,d)=>{closeMenu();const m=document.createElement('div');m.className='menu';m.setAttribute('role','menu');
  const it=[['Открыть',()=>location.href='editor.html?id='+d.id],['Переименовать',()=>ren(d.id)],['Дублировать',()=>{DB.docs.push({...d,id:'d'+Date.now(),title:d.title+' (копия)',updated:Date.now()});wr();draw();toast('Копия создана')}],['Скачать .doc',()=>download(d,d.html)],['Удалить',()=>del(d),'del']];
  it.forEach(([t,fn,c])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('role','menuitem');if(c)b.className=c;b.onclick=()=>{closeMenu();fn()};m.append(b)});
  document.body.append(m);const r=btn.getBoundingClientRect();m.style.top=r.bottom+scrollY+4+'px';m.style.left=Math.max(8,r.right+scrollX-m.offsetWidth)+'px';m.querySelector('button').focus()};
 const closeMenu=()=>document.querySelectorAll('.menu').forEach(m=>m.remove());
 function ren(id){const d=DB.docs.find(x=>x.id==id),td=$('rows').querySelector(`tr[data-id="${id}"] td`);td.innerHTML='<input class="in" style="height:36px" aria-label="Новое название">';const i=td.firstChild;i.value=d.title;i.focus();i.select();
  let done=0;const end=ok=>{if(done)return;done=1;if(ok&&i.value.trim()){d.title=i.value.trim();d.updated=Date.now();wr()}draw()};i.onblur=()=>end(1);i.onkeydown=e=>{if(e.key=='Enter')end(1);if(e.key=='Escape')end(0)}}
 function del(d){DB.docs=DB.docs.filter(x=>x.id!=d.id);DB.trash.push({...d,deleted:Date.now()});wr();draw();toast('Перемещено в корзину','Отменить',()=>{DB.trash=DB.trash.filter(x=>x.id!=d.id);DB.docs.push(d);wr();draw()})}
 function draw(){const r=sorted().filter(d=>(f=='Все'||d.type==f)&&d.title.toLowerCase().includes(q.toLowerCase()));
  $('rows').innerHTML=r.map(d=>`<tr data-id="${d.id}"><td>${link(d)}</td><td>${esc(d.type)}</td><td>${when(d.updated)}</td><td><span class="st${d.ok?' ok':''}">${d.ok?'Готов':'Черновик'}</span></td><td style="text-align:right"><button class="dots" data-menu="${d.id}" aria-label="Действия: ${esc(d.title)}" aria-haspopup="menu">⋯</button></td></tr>`).join('');
  $('empty').hidden=r.length>0}
 s.addEventListener('input',()=>{q=s.value;draw()});
 document.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',()=>{f=b.dataset.f;document.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));draw()}));
 $('rows').addEventListener('click',e=>{const b=e.target.closest('[data-menu]');if(b){e.stopPropagation();menu(b,DB.docs.find(x=>x.id==b.dataset.menu))}});
 document.addEventListener('click',closeMenu);document.addEventListener('keydown',e=>{if(e.key=='Escape')closeMenu()});s.form.addEventListener('submit',e=>e.preventDefault());draw()}
if($('rows'))docsPage();
/* корзина */
function trashPage(){const draw=()=>{const L=$('trash');L.innerHTML=DB.trash.map(d=>`<div class="row-t"><div><strong>${esc(d.title)}</strong><div class="sub" style="font-size:13px">Удалён: ${when(d.deleted)}</div></div><div class="acts"><button class="btn o" data-r="${d.id}">Восстановить</button><button class="btn o danger" data-x="${d.id}">Удалить навсегда</button></div></div>`).join('');
  $('tempty').hidden=DB.trash.length>0;$('clear').hidden=!DB.trash.length};
 $('trash').addEventListener('click',e=>{const r=e.target.dataset.r,x=e.target.dataset.x;
  if(r){const d=DB.trash.find(t=>t.id==r);DB.trash=DB.trash.filter(t=>t.id!=r);DB.docs.push(d);wr();draw();toast('Документ восстановлен')}
  if(x&&confirm('Удалить навсегда? Это нельзя отменить.')){DB.trash=DB.trash.filter(t=>t.id!=x);wr();draw()}});
 $('clear').onclick=()=>{if(confirm('Очистить корзину? Документы удалятся навсегда.')){DB.trash=[];wr();draw()}};draw()}
if($('trash'))trashPage();
/* профиль */
function profilePage(){const f=$('pf');f.uname.value=DB.user.name;f.email.value=DB.user.email;f.phone.value=DB.user.phone;
 f.addEventListener('submit',e=>{e.preventDefault();DB.user={name:f.uname.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim()};wr();refreshUser();toast('Изменения сохранены')});
 const n=DB.docs.length;$('cnt').textContent=n;$('bar').style.width=Math.min(100,n*10)+'%'}
if($('pf'))profilePage();
/* новый документ */
const TYPE={'Курсовая работа (ГОСТ)':'Курсовая','Реферат':'Реферат','Договор оказания услуг':'Договор','Отчёт по практике':'Отчёт'};
function gen(o){const t=esc(o.topic||o.tpl),n=Math.max(1,Math.min(4,Math.round(o.vol/10)));let h='';
 if(o.titul)h+=`<p style="text-align:center;text-indent:0">[Название учебного заведения]</p><p style="text-align:center;text-indent:0;margin-top:90px"><b>${esc(o.tpl.toUpperCase())}</b></p><p style="text-align:center;text-indent:0">на тему: «${t}»</p><p style="text-align:right;text-indent:0;margin-top:90px">Выполнил: ${esc(DB.user.name)}</p><p style="text-align:center;text-indent:0;margin-top:60px">2026</p><hr>`;
 h+=`<h3>ВВЕДЕНИЕ</h3><p>Тема «${t}» важна, потому что от неё зависят практические решения в выбранной области. Цель работы — раскрыть тему и сделать выводы.</p>`;
 for(let i=1;i<=n;i++)h+=`<h3>ГЛАВА ${i}. [Название главы]</h3><p>[Здесь будет текст главы ${i} по теме «${t}».]</p>`;
 h+='<h3>ЗАКЛЮЧЕНИЕ</h3><p>[Выводы по работе.]</p>';
 if(o.lit)h+='<h3>СПИСОК ЛИТЕРАТУРЫ</h3><p>1. [Автор]. [Название]. — [Город]: [Издательство], [год].</p>';return h}
function newPage(){const f=$('nf'),h=decodeURIComponent(location.hash.slice(1)),P=new URLSearchParams(location.search);
 if(h&&h!='blank')[...f.tpl.options].forEach(o=>{if(o.value==h)o.selected=true});if(P.get('topic'))f.topic.value=P.get('topic');
 const mode=()=>{const b=f.mode.value=='blank';$('m-ai').hidden=b;$('m-ai').disabled=b;$('m-blank').hidden=!b;$('m-blank').disabled=!b;f.go.textContent=b?'Создать пустой документ':'Создать с ИИ'};
 if(h=='blank')f.mode.value='blank';f.querySelectorAll('[name=mode]').forEach(r=>r.addEventListener('change',mode));mode();
 f.addEventListener('submit',e=>{e.preventDefault();const id='d'+Date.now(),base={id,updated:Date.now(),ok:0,font:'Times New Roman',size:14,lh:1.15,chat:[]};let d;
  if(f.mode.value=='blank')d={...base,title:f.docname.value.trim()||'Без названия',type:'Документ',html:'<p><br></p>',ai:f.ai.checked};
  else{const o={tpl:f.tpl.value.replace(' (ГОСТ)',''),topic:f.topic.value.trim(),vol:+f.vol.value,titul:f.titul.checked,lit:f.lit.checked},w=f.wish.value.trim();
   d={...base,title:o.tpl+(o.topic?' — '+o.topic:''),type:TYPE[f.tpl.value]||o.tpl,html:gen(o),ai:true};
   d.chat=[...(w?[['u',w]]:[]),['a','Создал черновик по шаблону «'+o.tpl+'». Это демо: в рабочей версии текст глав напишет ИИ. Могу проверить оформление по ГОСТ.']]}
  DB.docs.push(d);wr();location.href='editor.html?id='+id})}
if($('nf'))newPage();
/* редактор */
function editor(){const id=new URLSearchParams(location.search).get('id'),d=DB.docs.find(x=>x.id==id)||sorted()[0],pg=$('pg'),ttl=$('ttl'),st=$('st'),ed=$('ed'),msgs=$('msgs');
 if(!d){pg.textContent='Документов пока нет.';pg.contentEditable=false;return}
 ttl.value=d.title;pg.innerHTML=d.html;
 const fmt=()=>{pg.style.fontFamily=`'${d.font}',serif`;pg.style.fontSize=d.size+'pt';pg.style.lineHeight=d.lh;$('fn').value=d.font;$('fs').value=d.size;$('lh').value=d.lh};fmt();
 let tm;const persist=()=>{d.html=pg.innerHTML;d.title=ttl.value.trim()||'Без названия';d.updated=Date.now();wr();st.textContent='Сохранено'},dirty=()=>{st.textContent='Сохранение…';clearTimeout(tm);tm=setTimeout(persist,400)};
 pg.addEventListener('input',dirty);ttl.addEventListener('input',dirty);
 ['fn','fs','lh'].forEach(k=>$(k).addEventListener('change',()=>{d.font=$('fn').value;d.size=+$('fs').value;d.lh=+$('lh').value;fmt();dirty()}));
 document.querySelectorAll('[data-cmd]').forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('click',()=>{if(document.activeElement!==pg)pg.focus();document.execCommand(b.dataset.cmd,false,b.dataset.arg||null);dirty()})});
 const ai=$('aiSw');ai.checked=d.ai;ed.classList.toggle('noai',!d.ai);ai.addEventListener('change',()=>{d.ai=ai.checked;ed.classList.toggle('noai',!d.ai);wr();toast(d.ai?'ИИ-ассистент включён':'ИИ-ассистент выключен')});
 $('dl').onclick=()=>download(d,pg.innerHTML);
 const bub=(c,t)=>{const m=document.createElement('div');m.className='m '+c;m.textContent=t;msgs.append(m);msgs.scrollTop=msgs.scrollHeight;return m},log=(c,t)=>{d.chat.push([c,t]);wr()},ans=t=>{bub('a',t);log('a',t)};
 d.chat.forEach(([c,t])=>bub(c,t));if(!d.chat.length)bub('a','Чем помочь? Могу проверить оформление по ГОСТ или внести правку в текст.');
 const fix=()=>{d.font='Times New Roman';d.size=14;d.lh=1.5;fmt();dirty()};
 function gost(){const tx=pg.innerText,w=tx.trim().split(/\s+/).filter(Boolean).length,
  C=[[d.font=='Times New Roman'&&d.size==14,'Шрифт Times New Roman, 14 pt'],[d.lh==1.5,'Межстрочный интервал 1,5'],[/ВВЕДЕНИЕ/i.test(tx),'Есть введение'],[/ЗАКЛЮЧЕНИЕ/i.test(tx),'Есть заключение'],[/СПИСОК (ЛИТЕРАТУРЫ|ИСТОЧНИКОВ)/i.test(tx),'Есть список литературы']];
  const m=bub('a','Упрощённая проверка по ГОСТ:');const ul=document.createElement('ul');ul.className='chk-l';
  C.forEach(([ok,t])=>{const li=document.createElement('li');li.className=ok?'good':'warn';li.innerHTML=`<b aria-hidden="true">${ok?'✓':'!'}</b>`;li.append(t+(ok?'':' — нужно поправить'));ul.append(li)});
  const li=document.createElement('li');li.textContent='Объём: примерно '+Math.max(1,Math.round(w/300))+' стр.';ul.append(li);m.append(ul);
  if(!C[0][0]||!C[1][0]){const b=document.createElement('button');b.className='btn';b.textContent='Исправить оформление';b.onclick=()=>{fix();b.remove();ans('Исправил: Times New Roman, 14 pt, интервал 1,5.')};m.append(b)}
  log('a','Проверка по ГОСТ выполнена.')}
 function say(t){bub('u',t);log('u',t);if(/гост/i.test(t)&&/провер/i.test(t))gost();else if(/оформ/i.test(t)&&/гост/i.test(t)){fix();ans('Применил оформление по ГОСТ: Times New Roman, 14 pt, интервал 1,5.')}else ans('Принято. Это демо-прототип: в рабочей версии ИИ внесёт правку в документ.')}
 document.querySelectorAll('[data-say]').forEach(b=>b.addEventListener('click',()=>say(b.dataset.say)));
 const sf=document.querySelector('form.send');sf.addEventListener('submit',e=>{e.preventDefault();const i=sf.querySelector('input');say(i.value);i.value=''})}
if($('pg'))editor();
