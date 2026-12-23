// Endpoints on a 1200 x 900 canvas, projected from the Blender scene.
const details={
 gate55:['Полотно с профилем PD/55mN','01 / Компактный профиль','55 × 11 мм · высота и глубина',[
 ['Алюминиевая оболочка',576,210,691,87],['Пенное заполнение',317,337,171,282],['Стык ламелей',731,316,876,392]]],
 gate77:['Полотно с профилем PD/77','02 / Крупный профиль','77 × 19 мм · высота и глубина',[
 ['Алюминиевая оболочка',576,181,691,78],['Пенное заполнение',318,322,171,274],['Стык ламелей',731,316,876,392]]],
 print:['Профиль под фотопечать','Декор','Один рисунок на всё полотно',[
 ['Печать на лицевой стороне',690,206,824,81],['Стык ламелей',530,355,414,238],['Торец профиля',324,436,178,521]]],
 spring:['Пружинно-инерционный механизм','Ручное управление','Лёгкость управления без электричества',[
 ['Торсионная пружина',504,174,562,64],['Восьмигранный вал',799,200,924,309],['Полотно',379,370,235,284],['Ручка нижней планки',531,496,397,586]]],
 motor:['Электропривод','Автоматизация','Комфорт управления одним нажатием',[
 ['Трубчатый электропривод',485,199,390,64],['Приводное колесо',762,230,830,76],['Намоточный вал',809,270,984,365],['Полотно',530,484,332,555]]],
 foam:['Пенонаполненный профиль','Комфорт','Лёгкость в каждом движении',[
 ['Алюминиевая оболочка',246,604,94,652],['Пенонаполнитель',360,413,114,311],['Зацеп ламелей',684,574,1040,737],['Защитное покрытие',716,236,1040,104]]],
 extruded:['Экструдированный профиль','Прочность','Прочность в каждой детали',[
 ['Стенка профиля',246,604,94,652],['Полость',360,395,114,311],['Ребро жёсткости',445,422,105,505],['Зацеп ламелей',684,574,1040,737]]],
 clear:['Соединительный профиль','Прочность','Прочность без потери прозрачности',[
 ['Монолитный поликарбонат',473,315,159,165],['Алюминиевый профиль',748,472,1065,615],['Узел соединения ламелей',281,534,107,661]]],
 brush:['Щёточные направляющие','Комфорт','Плавность каждого движения',[
 ['Направляющая',359,410,97,317],['Щёточный уплотнитель',475,166,765,92],['Край полотна',740,407,1080,349]]],
 bottom:['Усиленный концевой профиль','Стабильность','Уверенное опускание полотна',[
 ['Прозрачное полотно',498,367,151,226],['Концевой профиль',722,595,1050,656],['Утяжелитель',231,730,89,578]]],
 shaft:['Система намотки','Долговечность','Бережная работа с прозрачным полотном',[
 ['Защитный короб',788,288,1073,115],['Вал',377,474,100,447],['Прозрачные ламели',671,739,1075,790],['Соединительные профили',559,716,265,835]]]
};
function marker([label,x,y,a,b],i){
 const d='M'+x+' '+y+' L'+a+' '+b;
 return `<path d="${d}" stroke="#fff9ed" stroke-width="8"/><path d="${d}" stroke="#926b40" stroke-width="4"/><circle cx="${x}" cy="${y}" r="9" stroke="#fff" stroke-width="3" fill="#946537"/><circle cx="${a}" cy="${b}" r="36" fill="#103c3d"/><text x="${a}" y="${b+15}" fill="white" text-anchor="middle" font-size="44">${i+1}</text>`;
}
export function partView(key){
 const [title,,,labels]=details[key];
 if(['print','gate55','gate77'].includes(key)){
  const file='engineering/pa-'+key;
  const note=key==='print'?'Рисунок нанесён на лицевую поверхность. При подготовке макета учитывают стыки, чтобы изображение совпадало на соседних ламелях.':'Показаны номинальные размеры профиля. Разъединение ламелей и форма замка показаны условно для сравнения сечений.';
  return `<button type="button" class="grPart" data-profile-film="${file}.mp4" aria-haspopup="dialog" aria-label="Рассмотреть конструкцию — ${title}" data-large="${file}-hd.webp"><img src="${file}.webp" width="1280" height="720" loading="lazy" decoding="async" alt="${title} — ${labels.map(l=>l[0].toLowerCase()).join(', ')}"></button>
  <template><dialog class="grDetail paDialog" aria-label="${title}"><div class="grBar"><strong>${title}</strong><button type="button" aria-label="Закрыть разрез">×</button></div>
  <div class="grScene"><svg viewBox="0 0 1200 675" aria-hidden="true">${labels.map(marker).join('')}</svg></div>
  <button class="paPlay" type="button">▶　${key==='print'?'Показать смену рисунка':'Рассмотреть сечение'}</button>
  <ol>${labels.map(([label])=>`<li>${label}</li>`).join('')}</ol><p>${note}</p></dialog></template>`;
 }
 if(key==='motor'||key==='spring'){
 const manual=key==='spring';
 const alt=manual?'Пружина внутри вала и ручка на нижней планке рольставни':'Трубчатый электропривод внутри вала рольставни в разрезе';
 return `<button type="button" class="grPart" aria-haspopup="dialog" aria-label="Показать работу — ${title}" data-large="engineering/${key}-hd.webp" data-motor="engineering/${key}.mp4"><img src="engineering/${key}.webp" width="1280" height="720" loading="lazy" decoding="async" alt="${alt}"><span aria-hidden="true"></span></button>
 <template><dialog class="grDetail motorDetail${manual?' springDetail':''}" aria-label="${title}"><div class="grBar"><strong>${title}</strong><button type="button" aria-label="Закрыть разрез">×</button></div>
 <div class="grScene"><svg viewBox="0 0 1200 675" aria-hidden="true">${labels.map(marker).join('')}</svg></div>
 <button type="button" class="motorToggle">▶　Показать движение</button>
 <ol>${labels.map(([label])=>`<li>${label}</li>`).join('')}</ol>
 <p>${manual?'Разрез короба и вала показан условно. Когда вы тянете ручку вниз, пружина закручивается. При подъёме она помогает вращать вал, на который наматывается полотно.':'Часть короба и вала условно снята. Корпус привода закреплён на опоре. Приводное колесо вращает вал, и полотно наматывается на него. При обратном вращении полотно опускается.'}</p></dialog></template>`;
 }
 return `<button type="button" class="grPart" aria-haspopup="dialog" aria-label="Рассмотреть конструкцию — ${title}" data-large="engineering/${key}-hd.webp"><img src="engineering/${key}.webp" width="1200" height="900" loading="lazy" decoding="async" alt="${title} — ${labels.map(l=>l[0].toLowerCase()).join(', ')}"></button>
 <template><dialog class="grDetail" aria-label="${title}"><div class="grBar"><strong>${title}</strong><button type="button" aria-label="Закрыть разрез">×</button></div><div class="grScene"><svg viewBox="0 0 1200 900" aria-hidden="true">${labels.map(marker).join('')}</svg></div>
 <ol>${labels.map(([label])=>`<li>${label}</li>`).join('')}</ol><p>${key==='foam'||key==='extruded'?'Часть наружной стенки условно снята, чтобы показать устройство ламели. Форма профиля зависит от серии.':key==='shaft'?'При подъёме гибкие соединения поворачиваются, а прозрачные секции остаются плоскими. Форма витков показана условно.':'Показан пример устройства прозрачных рольставней. Комплектация зависит от проекта.'}</p></dialog></template>`;
}
// Shared, accessible copy and action for the engineering visual on every page.
export const hasPartView=key=>Object.hasOwn(details,key);
export function partCopy(key,title,desc,{index,usage,heading='h3'}={}){
 const [,category,benefit]=details[key];
 return `<div class="grPartCopy"><small class="grPartCategory">${index===undefined?'':`0${index+1} / `}${category.toUpperCase()}</small><${heading} class="grPartTitle">${title}</${heading}><strong class="grBenefit">${benefit}</strong><p class="grPartDescription">${desc}</p>${key==='print'?'<ul class="miPros"><li>Индивидуальный макет</li><li>Стыки ламелей остаются видимыми</li></ul>':key==='foam'||key==='extruded'?`<ul class="miPros">${(key==='foam'?['Небольшой вес полотна','Удобство при ежедневном подъёме']:['Высокая жёсткость','Стойкость к механическим нагрузкам']).map(item=>'<li>'+item+'</li>').join('')}</ul>`:''}${usage?`<div class="grPartUsage"><small>Где применяем</small><p>${usage}</p></div>`:''}<button class="grMore" type="button" aria-haspopup="dialog" aria-label="Рассмотреть конструкцию — ${title}"><span>Рассмотреть конструкцию</span><span class="grMoreArrow" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18 18 6M8 6h10v10"/></svg></span></button></div>`;
}
export function partCard([key,title,desc],i){
 return `<article data-company-tech="${key}">${partView(key)}${partCopy(key,title,desc,{index:i})}</article>`;
}
