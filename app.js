import {VERSION,INFECTIONS,PRODUCTS,PRODUCT_OPTIONS,SCREEN,CHRONIC,CHRONIC_STATE,safetyReview,STATUS,SOURCES,localDate,days,months,age,max,fmt,emptyState,validDate,calculate} from './rules.js';
const $=s=>document.querySelector(s), root=$('#maincard'), dialog=$('#modal');
let state=emptyState(),step=0,highest=0,error='',view='visits',filter='all',search='',openIds=new Set(),spec=[];
const names=[['Общие сведения','Возраст и безопасность'],['Прививочный анамнез','Предыдущие прививки'],['Ваш календарь','Даты и рекомендации']];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=x=>esc(x);
const btn=(t,action,cl='secondary',args='')=>`<button type="button" class="${cl}" data-action="${action}" ${args}>${esc(t)}</button>`;
const radio=(path,values,selected)=>`<div class="choice-row">${values.map(([k,label])=>`<label class="choice"><input type="radio" name="${path}" data-path="${path}" value="${k}" ${selected===k?'checked':''}>${esc(label)}</label>`).join('')}</div>`;
const yn=[['yes','Да'],['no','Нет'],['unknown','Не знаю']];
const select=(path,value,opts)=>`<select data-path="${path}" aria-label="${esc(path)}">${opts.map(([k,t])=>`<option value="${esc(k)}" ${value===k?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
const input=(path,value,type='text',extra='')=>`<input data-path="${path}" type="${type}" value="${esc(value)}" ${extra}>`;
const field=(label,content,hint='',cl='')=>`<div class="field ${cl}"><label>${esc(label)}</label>${content}${hint?`<small>${esc(hint)}</small>`:''}</div>`;
const checks=(path,list,vals)=>`<div class="checkbox-grid">${list.map(([k,t])=>`<label class="check"><input type="checkbox" data-array="${path}" value="${esc(k)}" ${vals.includes(k)?'checked':''}>${esc(t)}</label>`).join('')}</div>`;
function get(path){return path.split('.').reduce((o,k)=>o[k],state)}
function set(path,v){let a=path.split('.'),key=a.pop();a.reduce((o,k)=>o[k],state)[key]=v;}
const banner=(html,type='')=>`<div class="banner ${type}">${html}</div>`;
const pill=(status,t)=>`<span class="pill ${esc(status)}">${esc(t||STATUS[status])}</span>`;
const head=(title,desc)=>`<div class="panelhead"><div><div class="step-caption">ШАГ ${step+1} ИЗ 3</div><h2>${title}</h2><p>${desc}</p></div><div class="progress">${Math.round((step+1)/3*100)}%<div class="progress-track"><div class="progress-fill" style="width:${(step+1)/3*100}%"></div></div></div></div>`;
function saveOpen(){if(step===1)openIds=new Set([...root.querySelectorAll('details[open]')].map(e=>e.dataset.id))}
function scrollTop(){window.scrollTo({top:window.innerWidth<850?Math.max(0,$('.workspace').offsetTop-60):0,behavior:'smooth'})}
function go(k){step=k;highest=Math.max(highest,k);error='';render();scrollTop()}
function footer(next='Продолжить'){return `<div class="panel-footer"><div>${step>0?btn('Назад','back') : btn('Сбросить','restart','text-btn')}</div><div>${step<2?btn(next,'next','primary'):btn('Распечатать / PDF','print','primary')}</div></div>`}
function context(){
 $('#steps').innerHTML=names.map(([n,d],i)=>`<li><button class="stepbtn ${step===i?'active':i<step?'complete':''}" data-action="step" data-k="${i}" ${i>highest?'disabled':''}><span class="stepn">${i<step?'✓':i+1}</span><span><span class="stepname">${n}</span><span class="stepdesc">${d}</span></span></button></li>`).join('');
 $('#demoStrip').innerHTML=state.demo?'<span><strong>Демонстрационные данные</strong> · вымышленный пациент. Сезон и даты заданы для проверки.</span>'+btn('Очистить пример','restart','secondary compact'):'<span><strong>Попробуйте на примере.</strong> Заполним анкету вымышленного пациента.</span>'+btn('Открыть пример','demo','secondary compact');
}
function render(){
 context();
 if(step===0)renderGeneral();
 if(step===1)renderHistory();
 if(step===2)renderResult();
 if(error){const e=$('#error');if(e)e.textContent=error}
}
function chronicQuestions(){
 if(state.screen.chronic!=='yes')return '';
 return `<div class="chronic-panel">
 <h4>Какие хронические заболевания есть?</h4>
 <p class="hint">Можно выбрать несколько групп. Стабильное хроническое заболевание само по себе не исключает вакцинацию.</p>
 ${checks('chronicTypes',CHRONIC,state.chronicTypes)}
 <div class="chronic-followup"><div class="prompt">Каково состояние сейчас?</div>${radio('chronicStatus',CHRONIC_STATE,state.chronicStatus)}</div>
 <div class="chronic-followup"><div class="prompt">Есть ли особые состояния: диализ, отсутствие или нарушение функции селезёнки, тяжёлая органная недостаточность либо назначенная врачом особая схема вакцинации?</div>${radio('chronicSpecial',yn,state.chronicSpecial)}</div>
 ${state.chronicTypes.length&&state.chronicStatus==='stable'&&state.chronicSpecial==='no'?banner('<strong>Само хроническое заболевание не исключает предварительный расчёт.</strong> Учтём группы заболеваний. Отдельные прививки могут потребовать уточнения показаний или сроков.',''):''}</div>`;
}
function renderGeneral(){
 const urgent=state.urgent==='yes'||state.urgent==='unsure';
 const global=safetyReview(state,true);
 root.innerHTML=`<div class="panel-body">${head('Общие сведения','Плановая вакцинация здоровых взрослых от 18 лет.')}
 <div class="section"><h3 class="section-title">Повод для обращения</h3><div class="prompt">Нужна ли срочная профилактика после укуса, травмы или контакта с инфекцией?</div>${radio('urgent',[['no','Нет'],['yes','Да'],['unsure','Не уверен']],state.urgent)}
 ${urgent?banner('<strong>Не откладывайте обращение за помощью.</strong>Обратитесь за медицинской помощью как можно скорее. Калькулятор плановой вакцинации не заменяет экстренную профилактику.','danger'):''}</div>
 ${urgent?'':`<div class="section"><h3 class="section-title">Основные данные</h3><div class="field-grid">${field('Дата рождения',input('birth',state.birth,'date',`max="${state.C}"`),state.birth?'Возраст: '+age(state.birth,state.C)+' лет':'Расчёт доступен с 18 лет')}${field('Дата начала вакцинации',input('T',state.T,'date',`min="${state.C}"`),'Можно выбрать сегодняшнюю или будущую дату')}${field('Пол',select('sex',state.sex,[['','Не указано'],['female','Женский'],['male','Мужской']]),'Учитывается для отдельных календарных показаний')}</div></div>
 <div class="section"><h3 class="section-title">Проверка безопасности</h3><p class="hint">Эти сведения влияют на применимость стандартного графика.</p><div class="question-list">${SCREEN.map(([k,t])=>`<div class="question"><span class="prompt">${t}</span>${radio('screen.'+k,yn,state.screen[k])}</div>${k==='chronic'?chronicQuestions():''}`).join('')}</div>
 ${state.screen.allergy&&state.screen.allergy!=='no'?'<h4>К какой прививке относится реакция?</h4>'+checks('allergyTargets',INFECTIONS.map(x=>[x.id,x.name]),state.allergyTargets):''}
 ${state.screen.blood&&state.screen.blood!=='no'?banner('Для живых вакцин сроки после препаратов крови могут изменяться. Сайт направит соответствующие позиции на уточнение.','warn'):''}
 ${global.length?banner('<strong>Для автоматического расчёта необходимо уточнение.</strong>'+global.map(x=>'<div>'+esc(x)+'</div>').join(''),'warn'):''}</div>`}
 <div id="error" class="err" role="alert"></div></div>${footer(urgent||global.length?'Показать результат':'Продолжить')}`;
}
const hs={unset:'Не заполнено',none:'Не прививался',unknown:'Нет документов',records:'Есть сведения',complete:'Курс завершён'};
const infectionDisease=['hb','measles','rubella','mumps','varicella','covid'];
function historyLine(item){
 let h=state.hist[item.id],id=item.id;
 let status=h.status==='complete'?'DONE':h.status==='unknown'?'REVIEW':'';
 return `<details class="history-item" data-id="${id}" ${openIds.has(id)?'open':''}><summary><div class="history-name"><strong>${item.name}</strong><small>${item.sub}</small></div>${pill(status,hs[h.status]+(h.records.length?' · '+h.records.length:''))}<span class="chev">⌄</span></summary><div class="history-body">
 ${field('Что известно о предыдущих прививках?',select('hist.'+id+'.status',h.status,Object.entries(hs)))}
 ${id==='measles'&&age(state.birth,state.T)>=35&&age(state.birth,state.T)<=55?`<div class="measles-risk"><div class="prompt">Относитесь ли вы к календарной группе риска по кори?</div><p class="hint">Медицина, образование, торговля, транспорт, коммунальная и социальная сфера, вахтовая работа или государственный контроль в пунктах пропуска. Ответ нужен для календарного показания в возрасте 36–55 лет.</p>${radio('measlesRisk',yn,state.measlesRisk)}</div>`:''}
 ${h.status==='complete'?banner('Отметьте завершённый курс только при документальном подтверждении.'):''}
 ${id==='dt'&&h.status==='complete'?field('Дата последней ревакцинации',input('hist.dt.booster',h.booster,'date',`max="${state.C}"`),'Если дата неизвестна, оставьте поле пустым.'):''}
 ${(h.status==='records'||h.status==='complete')?`<div>${h.records.map((r,i)=>recordHTML(id,r,i)).join('')}${btn('Добавить прививку','record','secondary compact',`data-id="${id}"`)}</div>`:''}
 ${infectionDisease.includes(id)?`<div style="margin-top:14px">${field('Перенесённая инфекция',select('hist.'+id+'.disease',h.disease,[['unknown','Не знаю'],['no','Не болел(а)'],['yes','Подтверждена врачом']]))}</div>`:''}
 ${['measles','rubella','mumps','varicella'].includes(id)?`<div style="margin-top:11px"><label class="check"><input type="checkbox" data-bool="hist.${id}.immune" ${h.immune?'checked':''}>Иммунитет подтверждён медицинским специалистом</label></div>`:''}
 </div></details>`;
}
function recordHTML(id,r,i){
 const path='hist.'+id+'.records.'+i;
 let products=PRODUCT_OPTIONS(id);
 return `<div class="record"><div class="record-head"><strong>Прививка ${i+1}</strong>${btn('Удалить','deleteRecord','small-action remove',`data-id="${id}" data-i="${i}"`)}</div><div class="field-grid">
 ${field('Препарат',select(path+'.product',r.product,[['','Название неизвестно'],...products.map(p=>[p,p])]),'','field-span')}
 ${field('Точность даты',select(path+'.precision',r.precision,[['day','День, месяц, год'],['month','Месяц и год'],['year','Только год'],['unknown','Дата неизвестна']]))}
 ${r.precision==='unknown'?'':field('Дата введения',input(path+'.date',r.date,r.precision==='day'?'date':r.precision==='month'?'month':'number',r.precision==='year'?'min="1900" max="'+state.C.slice(0,4)+'"':`max="${r.precision==='month'?state.C.slice(0,7):state.C}"`))}
 ${field('Подтверждение',select(path+'.proof',r.proof,[['yes','Есть документ'],['oral','Со слов'],['unknown','Неизвестно']]))}
 ${field('Действительность',select(path+'.quality',r.quality,[['ok','Нет известных нарушений'],['uncertain','Требует проверки'],['incomplete','Введена не полностью'],['error','Ошибка введения']]))}
 </div></div>`;
}
function renderHistory(){
 const filled=Object.values(state.hist).filter(h=>h.status!=='unset').length;
 const shown=INFECTIONS.filter(x=>(x.name+' '+x.sub).toLowerCase().includes(search.toLowerCase()));
 root.innerHTML=`<div class="panel-body">${head('Прививочный анамнез','Укажите прививки из сертификата или медицинских документов. Неизвестные даты можно оставить без выдуманного числа.')}
 <div class="history-tools"><input class="control" type="search" id="search" placeholder="Найти инфекцию" value="${esc(search)}"><div class="history-count">Заполнено ${filled} из ${INFECTIONS.length}</div></div>
 <div class="result-tools" style="margin-bottom:13px">${btn('Нет документов по всем','allUnknown','secondary compact')}${btn('Свернуть все','collapse','secondary compact')}</div>
 <div id="historyList" class="history-list">${shown.length?shown.map(historyLine).join(''):'<div class="empty">Ничего не найдено</div>'}</div>
 <div id="error" class="err" role="alert"></div></div>${footer('Составить график')}`;
}
function resultRows(result){
 const list=result.rows.filter(r=>filter==='all'||filter==='plan'&&r.events.length||filter==='review'&&r.status==='REVIEW'||filter==='done'&&r.status==='DONE');
 return `<div class="result-row result-head"><span>Инфекция / учтено</span><span>Статус</span><span style="text-align:right">Дата</span></div>${list.map(r=>`<div class="result-row"><div><strong>${esc(r.name)}</strong><small>${r.rule} · ${state.hist[r.id]?.status==='complete'&&!r.n?'Курс подтверждён, число не указано':'учтено '+r.n}${r.remaining===null?'':', осталось '+r.remaining}</small></div>${pill(r.status)}<div class="date">${fmt(r.events[0]?.date)}</div><div class="reason">${esc(r.reason)} ${r.origin?'<strong> · '+esc(r.origin)+'</strong>':''}</div></div>`).join('')||'<div class="empty">Нет позиций в этой категории.</div>'}`;
}
function resultVisits(result){
 return result.visits.length?`<div class="visitlist">${result.visits.map(v=>{let d=new Date(v.date+'T12:00:00');return `<article class="visit"><div class="visitdate"><strong>${d.getDate()}</strong><span>${d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'}).replace(/^\d+\s*/, '')}<br>${d.getFullYear()}</span></div><div class="visitcontent">${v.events.map(e=>`<div><div class="event-name">${esc(e.name)}</div><div class="event-sub">${esc(e.label)} · ${esc(e.product||'Тип уточняется')}<br>Не ранее ${fmt(e.earliest)}${e.target!==e.date?' · исходный срок '+fmt(e.target):''}</div><div class="event-actions">${btn('Перенести','move','small-action',`data-key="${e.key}"`)}${btn('Отметить выполненной','done','small-action',`data-key="${e.key}"`)}</div></div>`).join('')}</div></article>`}).join('')}</div>`:'<div class="empty"><h3>Нет дат для автоматического графика</h3><p>Откройте список по инфекциям, чтобы увидеть причину для каждой позиции.</p></div>';
}
function renderResult(){
 let result=calculate(state);
 const draft=banner('<strong>Предварительный график, тестовая медицинская версия.</strong> Схемы предназначены для проверки на вымышленных данных. Не используйте даты как самостоятельное назначение. Перед введением врач проверяет препарат, показания и противопоказания.','warn');
 if(result.blocked){root.innerHTML=`<div class="panel-body">${head(result.urgent?'Необходима срочная оценка':'Нужна медицинская оценка','Автоматический календарь не сформирован.')}
 ${banner('<strong>'+ (result.urgent?'Обратитесь за медицинской помощью как можно скорее.':'Обсудите указанные сведения с врачом.')+'</strong>'+result.warnings.map(x=>'<div>'+esc(x)+'</div>').join(''),result.urgent?'danger':'warn')}<p>После медицинской оценки можно вернуться к анкете и уточнить факты.</p></div><div class="panel-footer">${btn('Вернуться к анкете','editGeneral')}${btn('Начать заново','restart','primary')}</div>`;return}
 let review=result.rows.filter(r=>r.status==='REVIEW'),done=result.rows.filter(r=>r.status==='DONE');
 root.innerHTML=`<div class="panel-body">${head('Ваш календарь','Предварительный график с учётом введённого анамнеза и указанных факторов.')}
 <div class="show-print"><h1>Предварительный график вакцинации взрослых</h1><p>Расчёт ${fmt(state.C)} · начало ${fmt(state.T)} · возраст ${age(state.birth,state.C)} · версия ${VERSION}</p></div>
 ${draft}
 <div class="result-grid"><div class="stat"><div class="value">${result.visits.length}</div><small>Плановых визитов</small></div><div class="stat"><div class="value">${result.events.length}</div><small>Плановых введений</small></div><div class="stat"><div class="value">${review.length}</div><small>Требуют уточнения</small></div></div>
 <div class="result-tools no-print">${btn('Изменить анамнез','editHistory','secondary compact')}${btn('Распечатать / PDF','print','secondary compact')}${btn('Пересчитать','recalculate','secondary compact')}</div>
 ${result.warnings.length?banner(result.warnings.map(esc).join('<br>'),'warn'):''}
 <div class="tabs"><button class="tab ${view==='visits'?'active':''}" data-action="view" data-view="visits">Календарь визитов</button><button class="tab ${view==='rows'?'active':''}" data-action="view" data-view="rows">По инфекциям</button></div>
 <div class="${view==='visits'?'':'hide-screen'} print-all" style="${view==='visits'?'':'display:none'}"><h3 class="section-title">Календарь визитов</h3>${resultVisits(result)}</div>
 <div class="print-all" style="${view==='rows'?'':'display:none'}"><div class="history-tools"><h3 class="section-title">Прививочный статус</h3><select class="control no-print" id="resultFilter" style="width:auto"><option value="all" ${filter==='all'?'selected':''}>Все инфекции</option><option value="plan" ${filter==='plan'?'selected':''}>Запланированные</option><option value="review" ${filter==='review'?'selected':''}>Требуют уточнения</option><option value="done" ${filter==='done'?'selected':''}>Завершённые</option></select></div>${resultRows(result)}</div>
 ${view==='visits'&&review.length?`<div class="section" style="margin-top:24px;padding-top:16px;border-top:1px solid var(--line)"><h3 class="section-title">Требуют уточнения</h3><p class="hint">Для этих инфекций дата не сформирована.</p>${review.slice(0,4).map(r=>`<div class="question"><span class="prompt">${esc(r.name)}</span>${pill('REVIEW')}</div>`).join('')}${btn('Посмотреть все ('+review.length+')','review','text-btn')}</div>`:''}
 <p class="hint">Версия правил ${VERSION}. Расчёт на ${fmt(state.C)}.</p></div>${footer()}`;
}
function validate(){
 if(step===0){
  if(!state.urgent)return 'Ответьте на вопрос о недавнем опасном контакте.';
  if(state.urgent!=='no')return '';
  if(!validDate(state.birth)||state.birth>state.C||age(state.birth,state.C)<18)return 'Укажите дату рождения взрослого человека (18+).';
  if(!validDate(state.T)||state.T<state.C)return 'Укажите дату начала не раньше сегодняшней.';
  if(SCREEN.some(([k])=>!state.screen[k]))return 'Ответьте на все вопросы проверки безопасности.';
  if(state.screen.chronic==='yes'){
    if(!state.chronicTypes.length)return 'Выберите хотя бы одну группу хронических заболеваний.';
    if(!state.chronicStatus)return 'Укажите текущее состояние хронического заболевания.';
    if(!state.chronicSpecial)return 'Ответьте на вопрос об особых клинических состояниях.';
  }
 }
 if(step===1){
   for(const [id,h] of Object.entries(state.hist)){
     if(h.status==='records'&&!h.records.length)return 'Добавьте запись или отметьте неизвестный анамнез: '+INFECTIONS.find(x=>x.id===id).name;
     for(const r of h.records){
       if(r.precision==='day'&&(!validDate(r.date)||r.date<state.birth||r.date>state.C))return 'Проверьте фактическую дату: '+INFECTIONS.find(x=>x.id===id).name;
       if(r.precision==='month'&&(!/^\d{4}-\d{2}$/.test(r.date)||r.date>state.C.slice(0,7)||r.date<state.birth.slice(0,7)))return 'Проверьте месяц введения.';
       if(r.precision==='year'&&(!/^\d{4}$/.test(r.date)||+r.date>+state.C.slice(0,4)||+r.date<+state.birth.slice(0,4)))return 'Проверьте год введения.';
     }
   }
 }
 return '';
}
function modal(title,body){$('#modalContent').innerHTML=`<div class="modal-header"><h2>${esc(title)}</h2><button class="close" data-action="close" aria-label="Закрыть">×</button></div><div class="modal-body">${body}</div>`;if(!dialog.open)dialog.showModal()}
async function showRules(){
 if(!spec.length){try{spec=await fetch('./specification.json').then(x=>x.json())}catch{modal('Правила расчёта','<p>Не удалось загрузить таблицы. Попробуйте ещё раз.</p>');return}}
 modal('Правила расчёта',`<p>${spec.length} разделов правил · редакция 29.12.2026. Справочные ветви, для которых требуется медицинское утверждение, не создают автоматическую дату.</p>${spec.map(r=>`<details><summary>${esc(r.id+' · '+r.name)}</summary><p>${esc(r.description)}</p>${r.decisions.map(d=>`<div class="decision"><strong>${esc(d.condition)}</strong><p>${esc(d.action)}</p></div>`).join('')}${SOURCES[r.id]?`<p><a target="_blank" rel="noopener noreferrer" href="${esc(SOURCES[r.id][1])}">${esc(SOURCES[r.id][0])}</a></p>`:''}</details>`).join('')}`);
}
function showHelp(){modal('Как пользоваться',`<ol style="line-height:1.75;padding-left:22px"><li>Укажите возраст, дату начала и ответы на вопросы безопасности.</li><li>Внесите фактические прививки. Если документов нет, выберите соответствующий ответ. Не вводите предполагаемые даты.</li><li>Проверьте календарь визитов и список прививок, которые требуют уточнения. Распечатайте результат или сохраните PDF.</li></ol>${banner('График предварительный и требует врачебной оценки. Ответы не сохраняются после закрытия или обновления вкладки.','warn')}`)}
function demo(){
 let c=localDate();state=emptyState(c);state.demo=true;state.birth=months(c,-32*12);state.sex='male';state.urgent='no';for(const [id] of SCREEN)state.screen[id]='no';
 state.season={start:c.slice(0,4)+'-09-01',end:(+c.slice(0,4)+1)+'-03-31'};if(c.slice(5)<'04-01')state.season={start:(+c.slice(0,4)-1)+'-09-01',end:c.slice(0,4)+'-03-31'};
 for(const h of Object.values(state.hist))h.status='unknown';
 state.hist.hb.status='none';state.hist.hb.disease='no';
 state.hist.dt.status='complete';state.hist.dt.booster=months(c,-132);
 state.hist.measles.status='records';state.hist.measles.disease='no';state.hist.measles.records=[{product:'Моновакцина кори',date:months(c,-1),precision:'day',proof:'yes',quality:'ok'}];
 state.hist.flu.status='none';state.hist.varicella.disease='yes';state.hist.varicella.status='complete';state.hist.polio.status='complete';highest=2;view='visits';filter='all';go(2);
}
function restart(){modal('Начать новый расчёт','<p>Введённые ответы и текущий график будут очищены в этой вкладке.</p><div class="dialog-foot">'+btn('Отмена','close')+btn('Очистить данные','confirmRestart','primary')+'</div>')}
function eventDialog(type,key){
 let result=calculate(state),e=result.events.find(x=>x.key===key);if(!e)return;
 let move=type==='move';modal(move?'Перенести визит':'Подтвердить выполненную прививку',`<p><strong>${esc(e.name)} — ${esc(e.label)}</strong></p><p>${move?'Предложенная дата будет проверена, последующие этапы пересчитаны.':'Указывайте только фактически выполненную прививку с подтверждённой датой.'}</p><div class="field"><label>${move?'Новая дата':'Фактическая дата'}</label><input id="eventDate" type="date" value="${move?e.date:state.C}" ${move?'min="'+max(state.C,e.target,e.earliest)+'"':'max="'+state.C+'" min="'+state.birth+'"'}></div>${move?'':`<label class="check" style="margin-top:10px"><input id="eventProof" type="checkbox">Подтверждаю дату, препарат и фактическое выполнение</label>`}<p id="modalError" class="err"></p><div class="dialog-foot">${btn('Отмена','close')}${btn(move?'Пересчитать':'Сохранить факт',move?'confirmMove':'confirmDone','primary',`data-key="${esc(key)}"`)}</div>`);
}
document.addEventListener('change',ev=>{
 const el=ev.target,path=el.dataset.path;
 if(el.id==='resultFilter'){filter=el.value;renderResult();return}
 if(path){
   saveOpen();const before=get(path);
   if(path.endsWith('.status')&&['none','unknown'].includes(el.value)){
     const id=path.split('.')[1];if(state.hist[id].records.length&&!window.confirm('Очистить ранее введённые записи по этой инфекции?')){el.value=before;return}
     state.hist[id].records=[];
   }
   set(path,el.value);
   if(path==='screen.chronic'&&el.value!=='yes'){state.chronicTypes=[];state.chronicStatus='';state.chronicSpecial='';}
   if(path.endsWith('.precision')){const a=path.split('.');a.pop();let r=get(a.join('.'));r.date='';}
   if(path==='urgent'||path.startsWith('screen.')||path.startsWith('chronic')||path==='measlesRisk'||path.endsWith('.status')||path.endsWith('.precision'))render();
   error='';
   state.moves={};highest=Math.min(highest,step);context();
 }else if(el.dataset.array){const a=get(el.dataset.array);if(el.checked){if(!a.includes(el.value))a.push(el.value)}else if(a.includes(el.value))a.splice(a.indexOf(el.value),1);state.moves={};highest=Math.min(highest,step);error='';if(el.dataset.array==='chronicTypes'||el.dataset.array==='allergyTargets')render();}
 else if(el.dataset.bool){set(el.dataset.bool,el.checked);state.moves={};highest=Math.min(highest,step);context();}
});
document.addEventListener('input',ev=>{let el=ev.target;if(el.id==='search'){saveOpen();search=el.value;let list=INFECTIONS.filter(x=>(x.name+' '+x.sub).toLowerCase().includes(search.toLowerCase()));$('#historyList').innerHTML=list.map(historyLine).join('')||'<div class="empty">Ничего не найдено</div>'}else if(el.dataset.path&&['text','number','date','month'].includes(el.type)){set(el.dataset.path,el.value);state.moves={};highest=Math.min(highest,step);context()}});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;ev.preventDefault();
 switch(a){
 case 'step':if(Number(b.dataset.k)<=highest){if(Number(b.dataset.k)>step){error=validate();if(error){$('#error').textContent=error;break}}go(+b.dataset.k)}break;
 case 'back':if(step>0)go(step-1);break;
 case 'next':{
  error=validate();if(error){$('#error').textContent=error;$('#error').scrollIntoView({block:'center',behavior:'smooth'});break;}
  if(step===0&&(state.urgent!=='no'||safetyReview(state).length)){go(2);break}
  if(step===1){for(const h of Object.values(state.hist))if(h.status==='unset')h.status='unknown';view='visits';filter='all'}
  go(Math.min(2,step+1));break;
 }
 case 'demo':demo();break;
 case 'restart':restart();break;
 case 'close':dialog.close();break;
 case 'confirmRestart':dialog.close();state=emptyState();highest=0;search='';openIds.clear();go(0);break;
 case 'allUnknown':saveOpen();for(const h of Object.values(state.hist))if(h.status==='unset')h.status='unknown';renderHistory();break;
 case 'collapse':openIds.clear();renderHistory();break;
 case 'record':saveOpen();openIds.add(b.dataset.id);state.hist[b.dataset.id].records.push({product:'',date:'',precision:'day',proof:'yes',quality:'ok'});renderHistory();break;
 case 'deleteRecord':saveOpen();state.hist[b.dataset.id].records.splice(+b.dataset.i,1);renderHistory();break;
 case 'editGeneral':go(0);break;
 case 'editHistory':go(1);break;
 case 'view':view=b.dataset.view;renderResult();break;
 case 'review':view='rows';filter='review';renderResult();break;
 case 'recalculate':renderResult();break;
 case 'print':{let old=filter;filter='all';renderResult();setTimeout(()=>{window.print();filter=old;renderResult()},70);break}
 case 'move':case 'done':eventDialog(a,b.dataset.key);break;
 case 'confirmMove':case 'confirmDone':{
   let e=calculate(state).events.find(x=>x.key===b.dataset.key),date=$('#eventDate').value;const fail=t=>$('#modalError').textContent=t;
   if(!e||!validDate(date)){fail('Укажите корректную дату.');break}
   if(a==='confirmMove'){if(date<max(state.C,e.target,e.earliest)){fail('Дата не может быть раньше допустимого срока.');break}state.moves[e.key]=date;}
   else{if(date>state.C||date<state.birth||!$('#eventProof').checked){fail('Проверьте дату и подтвердите выполненное введение.');break}if(date<e.earliest){fail('Введение отмечено раньше допустимого интервала. Внесите запись в анамнез как требующую проверки.');break}
    const h=state.hist[e.id];if(e.id==='dt'&&(e.label.includes('ревакцинация')||e.label.includes('Ревакцинация'))){h.status='complete';h.booster=date;}else h.status='records';h.records.push({product:e.product,date,precision:'day',proof:'yes',quality:'ok'});
   }
   dialog.close();renderResult();break;}
 }
});
$('#helpNav').onclick=showHelp;$('#rulesNav').onclick=showRules;$('#home').onclick=e=>{e.preventDefault();go(0)};$('#restart').onclick=restart;
render();
