/* Медицинские правила отделены от UI. Прототип для проверки на синтетических данных. */
export const VERSION='2026.12.29 · прототип 3';
export const INFECTIONS=[
 ['hb','Гепатит B','Вирусный гепатит B','R01'],
 ['dt','Дифтерия и столбняк','Ревакцинация и первичный курс','R02'],
 ['pert','Коклюш','Дополнительная оценка','R02'],
 ['flu','Грипп','Сезонная профилактика','R03'],
 ['measles','Корь','Национальный календарь','R04'],
 ['rubella','Краснуха','Национальный календарь','R04'],
 ['mumps','Эпидемический паротит','Учёт комбинированных прививок','R04'],
 ['pneumo','Пневмококковая инфекция','Возрастная оценка','R05'],
 ['zoster','Опоясывающий герпес','Возрастная оценка','R07'],
 ['varicella','Ветряная оспа','История заболевания и вакцинации','R10'],
 ['polio','Полиомиелит','Учёт детского курса','R11'],
 ['hpv','Вирус папилломы человека','Возраст, препарат и анамнез','R12'],
 ['covid','COVID-19','Эпидемические показания','R14'],
].map(([id,name,sub,rule])=>({id,name,sub,rule}));
export const PRODUCTS={
 'Регевак В':['hb'],'Энджерикс B':['hb'],'Эувакс B':['hb'],'Вакцина Комбиотех':['hb'],
 'АДС-М':['dt'],'АД-М':['diph'],'АС':['tet'],'Адасель (Tdap)':['dt','pert'],
 'Бубо-М':['hb','dt'],'Бубо-Кок':['hb','dt','pert'],'Инфанрикс Гекса':['hb','dt','pert','polio','hib'],
 'Инактивированная вакцина против гриппа':['flu'],
 'КПК (корь, краснуха, паротит)':['measles','rubella','mumps'],
 'Вактривир':['measles','rubella','mumps'],'Тривэйд':['measles','rubella','mumps'],'Приорикс':['measles','rubella','mumps'],'M-M-R II':['measles','rubella','mumps'],
 'Корь + паротит':['measles','mumps'],'Моновакцина кори':['measles'],'Моновакцина краснухи':['rubella'],'Моновакцина паротита':['mumps'],
 'ПКВ13':['pneumo'],'ПКВ20':['pneumo'],'ППВ23':['pneumo'],
 'Менактра':['men'],'МенКвадфи':['men'],'Нименрикс':['men'],'Менвэйд':['men'],'Менвео':['men'],'Бексеро':['menb'],'Труменба':['menb'],
 'Шингрикс':['zoster'],'Зоставакс':['zoster'],'Альгавак М':['ha'],'Хаврикс':['ha'],
 'Hib (монопрепарат)':['hib'],'Варилрикс':['varicella'],'Окавакс':['varicella'],'ИПВ':['polio'],'ОПВ':['polio'],
 'Гардасил 4':['hpv'],'Церварикс':['hpv'],'Гардасил 9':['hpv'],
 'Клещ-Э-Вак':['tbe'],'ЭнцеВир':['tbe'],'Другая вакцина против клещевого энцефалита':['tbe'],
 'Вакцина против COVID-19':['covid'],'Вакцина против РСВ':['rsv']
};
export const PRODUCT_OPTIONS=id=>Object.entries(PRODUCTS).filter(([n,a])=>a.includes(id)||(id==='dt'&&a.some(v=>['diph','tet'].includes(v)))).map(([n])=>n);
export const SCREEN=[
 ['pregnancy','Беременность или грудное вскармливание'],
 ['chronic','Есть ли хронические заболевания?'],
 ['immune','Иммунодефицит, в том числе ВИЧ, онкология или трансплантация'],
 ['therapy','Иммуносупрессивная терапия'],
 ['acute','Острое заболевание или лихорадка'],
 ['allergy','Тяжёлая реакция на прививку или аллергия на компонент'],
 ['blood','Недавнее введение иммуноглобулина или препаратов крови']
];
// Медицинские группы используются для уточнения показаний, а не для запрета прививок.
export const CHRONIC=[
 ['cardio','Сердечно-сосудистые (гипертония, ИБС и др.)'],
 ['pulm','Дыхательные (бронхиальная астма, ХОБЛ и др.)'],
 ['diabetes','Сахарный диабет'],
 ['obesity','Ожирение'],
 ['endocrine','Другие эндокринные (например, гипотиреоз)'],
 ['renal','Хронические заболевания почек'],
 ['liver','Хронические заболевания печени'],
 ['neuro','Неврологические заболевания'],
 ['autoimmune','Аутоиммунные / ревматологические заболевания'],
 ['other','Другое известное хроническое заболевание']
];
export const CHRONIC_STATE=[['stable','Стабильное течение / ремиссия'],['flare','Обострение / декомпенсация'],['unknown','Не знаю']];
export function safetyReview(s,answeredOnly=false){
 const blocked=SCREEN.filter(([k])=>['pregnancy','immune','therapy','acute'].includes(k)&&s.screen[k]!=='no'&&(!answeredOnly||s.screen[k])).map(([,v])=>v+' — требуется медицинская оценка.');
 if(s.screen.chronic==='unknown')blocked.push('Не уточнено наличие хронического заболевания.');
 if(s.screen.chronic==='yes'){
   if(!s.chronicTypes.length&&!answeredOnly)blocked.push('Не указана группа хронических заболеваний.');
   if(s.chronicStatus==='flare')blocked.push('Обострение или декомпенсация хронического заболевания — плановые сроки уточняются после стабилизации.');
   else if(s.chronicStatus!=='stable'&&(!answeredOnly||s.chronicStatus))blocked.push('Не уточнено, стабильно ли хроническое заболевание.');
   if(s.chronicSpecial!=='no'&&(!answeredOnly||s.chronicSpecial))blocked.push('Особые клинические состояния требуют индивидуальной схемы; автоматический расчёт в этой версии не предусмотрен.');
 }
 if(!s.screen.chronic&&!answeredOnly)blocked.push('Не дан ответ о хронических заболеваниях.');
 if(s.screen.allergy!=='no'&&!s.allergyTargets.length&&(!answeredOnly||s.screen.allergy))blocked.push('Аллергия или реакция на прививку: не определён препарат.');
 if(!s.screen.blood&&!answeredOnly)blocked.push('Не уточнено введение препаратов крови.');
 return blocked;
}
const chronicRisk=(s,...ids)=>s.screen.chronic==='yes'&&ids.some(id=>s.chronicTypes.includes(id));
export const STATUS={URGENT:'Срочное обращение',REVIEW:'Требуется уточнение',DONE:'Курс завершён',NONE:'Нет стандартного показания',WAIT:'Ожидается сезон',EARLY:'Рано',LATE:'Просрочено',DUE:'Пора',PLANNED:'Запланировано'};
export const SOURCES={
 R01:['Инструкция «Регевак В»','https://www.binnopharmgroup.ru/catalog/regevak-v-vaktsina-protiv-gepatita-v-rekombinantnaya-drozhzhevaya-zhidkaya/'],
 R02:['Инструкция АДС-М','https://microgen.ru/catalog/anatoksiny-toksiny/anatoksin-difteriyno-stolbnyachnyy-ochishchennyy-adsorbirovannyy-s-umenshennym-soderzhaniem-antigeno/'],
 R03:['Национальный календарь, приказ № 1122н','https://publication.pravo.gov.ru/Document/View/0001202112200070'],
 R04:['Национальный календарь, приказ № 1122н','https://publication.pravo.gov.ru/Document/View/0001202112200070'],
 R05:['Методические рекомендации по вакцинации против пневмококковой инфекции, 2023','https://www.mediasphera.ru/issues/profilakticheskaya-meditsina/2023/9-2/1230549482023092003'],
 R14:['Календарь по эпидемическим показаниям, приказ № 1122н','https://base.garant.ru/403258640/f7ee959fd36b5699076b35abf4f52c5c/'],
 R21:['Роспотребнадзор: противопоказания к вакцинации','https://06.rospotrebnadzor.ru/node/10978'],
 R10:['Листок-вкладыш Варилрикс','https://assets.gskinternet.com/pharma/GSKpro/Russia/Varilix/varilrix_pil_complete_gds_V015_2021_01_12.pdf']
};
/* Даты без UTC-сдвигов. */
export function localDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function asDate(s){return new Date(s+'T12:00:00Z')}
function iso(d){return d.toISOString().slice(0,10)}
export function days(s,n){let d=asDate(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)}
export function months(s,n){let d=asDate(s),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);let last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return iso(d)}
export function age(b,d){if(!b||!d)return null;return +d.slice(0,4)- +b.slice(0,4)-(d.slice(5)<b.slice(5)?1:0)}
export const max=(...v)=>v.filter(Boolean).sort().at(-1);
export const min=(...v)=>v.filter(Boolean).sort()[0];
export function fmt(s){return s&&/^\d{4}-\d{2}-\d{2}$/.test(s)?s.split('-').reverse().join('.'):s||'—'}
export function emptyState(C=localDate()){return {C,T:C,birth:'',sex:'',urgent:'',screen:Object.fromEntries(SCREEN.map(([id])=>[id,''])),chronicTypes:[],chronicStatus:'',chronicSpecial:'',allergyTargets:[],bloodTargets:[],measlesRisk:'unknown',hist:Object.fromEntries(INFECTIONS.map(x=>[x.id,{status:'unset',records:[],disease:'unknown',immune:false,booster:'',plannedProduct:''}])),moves:{},notice:'',demo:false,season:null,completed:false}}
const LIVE=['measles','rubella','mumps','varicella'];
function components(owner,r){return PRODUCTS[r.product]||[owner]}
function records(s,id){
 const all=[];let uncertain=false,partial=false;
 for(const [owner,h] of Object.entries(s.hist)){
  for(const r of h.records){
   let c=components(owner,r);
   if(id==='dt'&&!c.includes('dt')&&c.some(x=>x==='diph'||x==='tet')){partial=true;continue}
   if(!c.includes(id))continue;
   if(r.proof!=='yes'||r.quality!=='ok'||r.precision!=='day'||!validDate(r.date)||r.date>s.C||r.date<s.birth){uncertain=true;continue}
   // Не допускаем двойного зачёта одного антигена в один день.
   if(!all.some(x=>x.date===r.date))all.push(r);
  }
 }
 return {all:all.sort((a,b)=>a.date.localeCompare(b.date)),uncertain,partial};
}
export function validDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(asDate(s))&&iso(asDate(s))===s}
const priorityMMR=s=>s.measlesRisk==='yes';
function calendarStatus(C,earliest,target,end){if(earliest&&C<earliest)return 'EARLY';if(end&&C>end)return 'LATE';if(C<target)return 'PLANNED';return 'DUE'}
/* Все даты, построенные ниже, предварительные и подлежат проверке врача. */
export function calculate(s){
 const A=age(s.birth,s.C),T=max(s.C,s.T),rows=[],events=[],warnings=[];
 if(s.urgent==='yes'||s.urgent==='unsure')return {urgent:true,blocked:true,rows:[],events:[],visits:[],warnings:['Обратитесь за медицинской помощью как можно скорее. Плановый график не заменяет экстренную профилактику.']};
 if(!validDate(s.birth)||!validDate(T)||A<18)return {blocked:true,rows:[],events:[],visits:[],warnings:['Расчёт доступен с 18 лет. Проверьте дату рождения.']};
 const blocked=safetyReview(s);
 if(blocked.length)return {blocked:true,rows:[],events:[],visits:[],warnings:blocked};
 const chronic=s.screen.chronic==='yes';
 const pneumoRisk=chronicRisk(s,'cardio','pulm','diabetes','renal','liver');
 if(chronic)warnings.push('Указано стабильное хроническое заболевание. Основной график предварительный: врач проверяет диагноз, лечение и показания к отдельным вакцинам. При изменении состояния сроки необходимо уточнить.');
 if(chronicRisk(s,'other'))warnings.push('Для заболевания из категории «Другое» специфические показания не определяются автоматически. Уточните их у врача.');
 for(const item of INFECTIONS){
  const id=item.id,h=s.hist[id],rec=records(s,id),n=rec.all.length,D=rec.all.map(x=>x.date),prod=rec.all.at(-1)?.product||h.plannedProduct||'',a=age(s.birth,T);
  let row={...item,n,remaining:null,status:'NONE',reason:'В указанных условиях стандартное основание не выявлено.',events:[],origin:'',disease:h.disease,prior:D, product:prod};
  rows.push(row);
  const review=r=>{row.status='REVIEW';row.reason=r;row.remaining=null;row.events=[]};
  const done=(r='Подтверждён завершённый курс.')=>{row.status='DONE';row.reason=r;row.remaining=0};
  const none=(r)=>{if(r)row.reason=r};
  const known0=h.status==='none';
  const unavailable=h.status==='unknown'||h.status==='unset';
  const complete=h.status==='complete';
  const immune=h.immune===true||h.disease==='yes';
  const event=(idx,target,earliest=target,end=target,label='Введение '+idx,kind=LIVE.includes(id)?'live':'inactive',product=h.plannedProduct||'')=>{
   if(!target)return;
   const key=id+'-'+idx,move=s.moves[key],when=max(T,target,move);
   row.events.push({key,id,ids:[id],name:item.name,label,target,earliest,latest:end,date:when,kind,product,rule:item.rule});
   row.remaining=row.events.length;row.status=calendarStatus(s.C,row.events[0].earliest,row.events[0].target,row.events[0].latest);
  };
  const last=D.at(-1);
  const first=(count,interval,opts={})=>{
   const begin=n?D[0]:T;
   if(!n)event(1,T,T,T,'Первая прививка',opts.kind,opts.product);
   if(n<2){const target=months(begin,interval);event(2,target,target,opts.end?months(begin,opts.end):target,'Вторая прививка',opts.kind,opts.product)}
  };
  function standardCheck(reason='Сведения о предыдущих прививках неполные. Уточните даты и действительность введений.'){
   if(rec.uncertain||(h.status==='records'&&!n)){review(reason);return false}
   if(!n&&!known0&&!complete){review(reason);return false}
   return true
  }
  if(chronicRisk(s,'autoimmune')&&LIVE.includes(id)){review('При аутоиммунном заболевании врач должен проверить активность процесса и терапию перед живой вакциной.');continue}
  if(s.screen.allergy!=='no'&&s.allergyTargets.includes(id)){review('Требуется оценка реакции или аллергии на компонент.');continue}
  if(s.screen.blood!=='no'&&LIVE.includes(id)&&(s.bloodTargets.length===0||s.bloodTargets.includes(id))){review('После препаратов крови или при неизвестном анамнезе необходимо уточнить допустимый срок живой вакцины.');continue}
  if(rec.uncertain&&(n||h.status==='records')){review('Есть непроверенная запись. Нужна точная дата, подтверждение и проверка действительности.');continue}
  switch(id){
   case 'hb': {
    if(h.disease==='yes'){review('Уточнить перенесённую или текущую инфекцию и лабораторный статус.');break}
    if(complete||n>=3){if(n>=3&&!complete&&(D[1]<months(D[0],1)||D[2]<(D[1]>=months(D[0],5)&&rec.all[1].product==='Регевак В'?months(D[1],1):months(D[0],6))))review('Проверьте интервалы ранее выполненного курса.');else done();break}
    if(a>55){none('Возраст вне стандартной группы 18–55 лет.');break}
    row.origin='Национальный календарь · 18–55 лет';
    if(!standardCheck())break;
    if(n===2&&D[1]<months(D[0],1)){review('Вторая прививка введена раньше расчётного интервала.');break}
    row.reason='Трёхэтапная схема 0–1–6 месяцев. Длительный перерыв не обнуляет действительные введения.';
    let d1=D[0];if(!n){event(1,T,T,T,'Первая прививка','inactive','Регевак В');d1=row.events[0].date}
    let d2=D[1];if(n<2){let target=months(d1,1);event(2,target,target,target,'Вторая прививка','inactive',h.plannedProduct||'Регевак В');d2=row.events.at(-1).date}
    if(d2>=months(d1,5)){
      if((n>=2?rec.all[1].product:h.plannedProduct||prod||'Регевак В')!=='Регевак В'){review('Задержка второй прививки на 5 месяцев и более: правило третьей зависит от препарата.');break}
      row.reason='Для Регевак В при интервале от первой до второй не менее 5 месяцев третья рассчитывается через месяц после второй.';
      event(3,months(d2,1),months(d2,1),months(d2,1),'Третья прививка','inactive','Регевак В');
    }else event(3,months(d1,6),months(d1,6),months(d1,6),'Третья прививка','inactive',h.plannedProduct||'Регевак В');
    break;
   }
   case 'dt':{
    row.origin='Национальный календарь · с 18 лет';
    if(rec.partial){review('В истории отдельно введён дифтерийный или столбнячный компонент. Требуется раздельная оценка.');break}
    if(complete||h.booster){const b=h.booster||last;if(!validDate(b)||b>s.C||b<s.birth){review('Укажите подтверждённую дату последней ревакцинации.');break}done('Первичный курс завершён. Ревакцинация каждые 10 лет от фактической даты.');event('R',months(b,120),months(b,120),months(b,120),'Ревакцинация АДС-М','inactive','АДС-М');break}
    if(!standardCheck('При неизвестном анамнезе дифтерии и столбняка необходима оценка иммунитета или подтверждение первичного курса.'))break;
    if(n>=3){review('Уточните, какая запись соответствует завершённому курсу и последней ревакцинации.');break}
    if(n===2&&D[1]<days(D[0],30)){review('Интервал второй прививки требует проверки.');break}
    row.reason='При подтверждённом отсутствии вакцинации: два введения с интервалом 30 дней и первая ревакцинация через 6–9 месяцев.';
    let d1=D[0];if(!n){event(1,T,T,T,'Первая прививка','inactive','АДС-М');d1=row.events.at(-1).date}
    let d2=D[1];if(n<2){event(2,days(d1,30),days(d1,30),days(d1,45),'Вторая прививка','inactive','АДС-М');d2=row.events.at(-1).date}
    event('R1',months(d2,6),months(d2,6),months(d2,9),'Первая ревакцинация','inactive','АДС-М');
    break;
   }
   case 'pert':none('Отдельной плановой ревакцинации взрослых против коклюша в национальном календаре нет. Возможность Tdap обсуждают с врачом при очередной ревакцинации против дифтерии и столбняка.');break;
   case 'flu':{
    row.origin=chronic?'Национальный календарь · хроническое заболевание, группа риска':'Сезонная рекомендация';
    const sea=s.season;
    if(!sea||s.C>sea.end||T>sea.end){row.status='WAIT';row.reason=(chronic?'Хроническое заболевание — показание к ежегодной вакцинации против гриппа. ':'')+'Даты текущей или следующей региональной кампании не утверждены в этой версии.';break}
    if(D.some(d=>d>=sea.start&&d<=sea.end)||complete){done('Есть подтверждение прививки текущего сезона.');break}
    if(!known0&&!standardCheck())break;
    row.reason=(chronic?'При хроническом заболевании вакцинация особенно важна. ':'')+'Одна прививка в сезон; прошлые сезоны не суммируются.';
    event(1,max(T,sea.start),sea.start,sea.end,'Сезонная прививка','inactive','Инактивированная вакцина против гриппа');
    break;
   }
   case 'measles':case 'rubella':{
    if(immune||complete){done(immune?'Подтверждён иммунитет или перенесённая инфекция.':undefined);break}
    if(id==='rubella'&&!s.sex){review('Уточните пол для определения возрастного показания.');break}
    let eligible=id==='measles'?(a<=35||(a<=55&&priorityMMR(s))):s.sex==='female'&&a<=25;
    if(!eligible){if(id==='measles'&&a>=36&&a<=55&&s.measlesRisk==='unknown')review('Уточните принадлежность к календарной группе риска по кори в возрасте 36–55 лет.');break}
    row.origin='Национальный календарь';
    if(n>=2){if(D[1]<months(D[0],3)){review('Исторический интервал требует проверки.');break}done();break}
    if(rec.uncertain){review('Непроверенные записи требуют уточнения.');break}
    row.reason='Два действительных введения с интервалом не менее трёх календарных месяцев.';
    let d1=D[0];let product=id==='measles'?'Моновакцина кори':'Моновакцина краснухи';
    if(!n){event(1,T,T,T,'Первая прививка','live',product);d1=row.events.at(-1).date}
    event(2,months(d1,3),months(d1,3),months(d1,3),'Вторая прививка','live',product);
    break;
   }
   case 'mumps':if(complete||immune||n>=2)done(immune?'Подтверждён иммунитет или перенесённая инфекция.':undefined);else none('Отдельный стандартный возрастной курс для взрослых не предусмотрен.');break;
   case 'pneumo':
    if(pneumoRisk){row.origin='Медицинская группа риска · методические рекомендации';if(complete||rec.all.some(r=>r.product==='ПКВ20'))review('Группа риска: врач проверяет завершённость предыдущей схемы и необходимость дальнейшей вакцинации.');else review('Хроническое заболевание может повышать риск пневмококковой инфекции. Уточнить конкретный диагноз, препарат и схему с учётом предыдущих прививок.');}
    else if(complete||rec.all.some(r=>r.product==='ПКВ20'))done();else if(a>=60)review('Требуется утверждение применимого варианта ПКВ13, ПКВ20 или ППВ23 и последовательности с учётом прошлых введений.');break;
   case 'zoster':if(complete||rec.all.filter(r=>r.product==='Шингрикс').length>=2)done();else if(a>=50)review('Дополнительная возрастная рекомендация с 50 лет; схема и доступность Шингрикс требуют подтверждения.');break;
   case 'varicella':{
    if(immune||complete){done(immune?'Подтверждён иммунитет или заболевание.':undefined);break}
    if(n>=2){if(D[1]<days(D[0],42))review('Интервал между историческими введениями менее 6 недель требует проверки.');else done();break}
    if(h.disease!=='no'||!standardCheck()){review('Уточните перенесённую ветряную оспу, иммунитет и предыдущие прививки.');break}
    if(n&&prod!=='Варилрикс'){review('Требуется проверка взаимозаменяемости препарата.');break}
    row.origin='Дополнительная рекомендация при отсутствии иммунитета';
    row.reason='В рамках схемы Варилрикс вторая прививка планируется через 42 дня после первой.';
    let d1=D[0];if(!n){event(1,T,T,T,'Первая прививка','live','Варилрикс');d1=row.events.at(-1).date}
    event(2,days(d1,42),days(d1,42),days(d1,42),'Вторая прививка','live','Варилрикс');break;
   }
   case 'polio':if(complete)done();else review('Уточнить завершённость детского курса и применимость схемы для взрослого. Зафиксированные ИПВ/ОПВ сохранены.');break;
   case 'hpv':if(complete)done();else if(a>=18)review(a<=26?'В возрасте 18–26 лет требуется подтвердить препарат, валентность и возрастные ограничения схемы.':'С 27 лет — индивидуальная оценка показания.');break;
   case 'covid':if(chronic||a>=60||!n||h.disease==='no'){if(chronic)row.origin='Календарь по эпидемическим показаниям · хроническое заболевание';review((chronic?'Хроническое заболевание — основание для оценки вакцинации по эпидемическим показаниям. ':'')+'Требуется актуальная утверждённая схема.'+(last?' Справочная нижняя граница повторной вакцинации: '+fmt(months(last,12))+'.':''));}break;
  }
  // Возрастное окно на дату фактического планируемого введения.
  if(row.events.length&&row.events.some(e=>(id==='rubella'&&age(s.birth,e.date)>25)||(id==='hb'&&age(s.birth,e.date)>55)||(id==='measles'&&(age(s.birth,e.date)>55||age(s.birth,e.date)>35&&!priorityMMR(s))))){review('Возрастная граница будет достигнута до завершения курса. Уточните продолжение у врача.')}
 }
 for(const r of rows)events.push(...r.events);
 // Разные живые вакцины: по допущенной матрице для кори/краснухи и ветряной оспы.
 // Если состав/исторический интервал неясен, оставляем отдельное уточнение.
 const hLive=LIVE.flatMap(k=>records(s,k).all.map(r=>({date:r.date,id:k})));
 const sorted=events.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 // Resolve live events in chronological order, propagating each shifted stage to its successors.
 const fixed=[];const pending=sorted.filter(x=>x.kind==='live');
 while(pending.length){
   pending.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
   const e=pending.shift();let defer=e.date;
   for(let pass=0;pass<40;pass++){
     let next=defer;
     for(const h of hLive){if(h.id!==e.id&&h.date!==defer&&defer>h.date&&defer<months(h.date,1))next=max(next,months(h.date,1))}
     for(const p of fixed){
       if(p.id===e.id)continue;
       // The supplied pair rule permits a same-day visit for varicella and MMR components.
       if(p.date===defer&&(p.id==='varicella'||e.id==='varicella'))continue;
       if(defer>=p.date&&defer<months(p.date,1))next=max(next,months(p.date,1));
     }
     if(next===defer)break;defer=next;
   }
   if(defer!==e.date){
     e.date=defer;e.earliest=max(e.earliest,defer);
     const r=rows.find(x=>x.id===e.id);
     for(const q of pending.filter(q=>q.id===e.id&&q.key!==e.key)){
       const next=e.id==='varicella'?days(defer,42):months(defer,3);
       q.target=max(q.target,next);q.earliest=max(q.earliest,next);q.latest=max(q.latest,next);q.date=max(q.date,next);
     }
     // Reorder delayed event against any earlier pending visit.
     if(pending.some(q=>q.date<e.date)){pending.push(e);continue;}
   }
   fixed.push(e);
 }
 for(const r of rows){if(r.events.some(e=>r.id==='rubella'&&age(s.birth,e.date)>25||r.id==='measles'&&(age(s.birth,e.date)>55||age(s.birth,e.date)>35&&!priorityMMR(s)))){r.events=[];r.status='REVIEW';r.remaining=null;r.reason='После проверки совместимости курс выходит за возрастное окно. Требуется оценка.'}}
 const finalEvents=rows.flatMap(r=>r.events).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 for(const r of rows){if(r.events.length){r.events.sort((a,b)=>a.date.localeCompare(b.date));const e=r.events[0];r.status=calendarStatus(s.C,e.earliest,e.target,e.latest);if(e.date!==e.target)r.reason+=' Визит сдвинут с учётом ограничений или выбранной даты.'}}
 let visits=[];for(const e of finalEvents){let v=visits.find(v=>v.date===e.date);if(!v){v={date:e.date,events:[]};visits.push(v)}v.events.push(e)}
 return {rows,events:finalEvents,visits,warnings,blocked:false,urgent:false};
}
