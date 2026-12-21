// The same indexes are used for stills, clips and points in the assembly.
const components=[
 ['Защитный короб','Съёмная крышка закрывает вал, привод и свёрнутое полотно. Здесь крышка отведена в сторону, чтобы показать механизм.',27,23],
 ['Вал','При подъёме вал вращается. Прозрачные полосы поворачиваются в соединениях, и полотно наматывается на вал.',48,25],
 ['Электропривод','Трубчатый привод находится внутри вала. В рабочем положении его корпус закреплён на опоре, а приводное колесо вращает вал. Здесь привод частично извлечён.',65,29],
 ['Прозрачное полотно','Полосы монолитного поликарбоната соединены алюминиевыми профилями. Через прозрачные секции виден проём за рольставней.',49,56],
 ['Направляющая шина','Края полотна движутся в боковых пазах. Щёточные уплотнители смягчают контакт с шиной и уменьшают шум.',80,59],
 ['Концевой профиль','В нижней планке установлен утяжелитель. Он помогает полотну опускаться, а уплотнение смягчает контакт с основанием.',59,83]
];
export const diagram=`<article><section id="scene" class="mechanism">
 <div class="amAssembly" data-anatomy>
  <div class="amHeading"><div><small>GLASS ROLLET　/　STRUCTURAL INTELLIGENCE</small><h2>Как устроена система</h2></div>
  <button type="button" class="amExpand" aria-label="Развернуть на весь экран"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg><span>На весь экран</span></button></div>
  <div class="amLayout">
   <div class="amDisplay">
    <div class="amStage">
     <img class="amPoster" src="engineering/anatomy/cover.webp" loading="lazy" decoding="async" width="1280" height="720" alt="Разрез прозрачной рольставни с валом и трубчатым приводом в верхнем коробе">
     <div class="amMarks">${components.map(([title,,x,y],j)=>`<button type="button" style="left:${x}%;top:${y}%" data-am="${j+1}" aria-label="${j+1}. ${title}">${j+1}</button>`).join('')}</div>
     <div class="amProgress" hidden>Загрузка…</div>
     <div class="amRail" hidden><span aria-hidden="true">↑</span><input type="range" min="0" max="120" value="0" aria-label="Высота подъёма полотна" aria-orientation="vertical"><span aria-hidden="true">↓</span></div>
    </div>
    <div class="amControls">
     <button type="button" data-action="up">↑　Поднять</button>
     <button type="button" data-action="down">↓　Опустить</button>
     <button type="button" data-action="home">Общий вид</button>
    </div>
   </div>
   <div class="amIndex" aria-label="Узлы конструкции">
    ${components.map(([title,copy],j)=>`<button type="button" data-am="${j+1}" aria-pressed="false"><span>0${j+1}</span>${title}<span aria-hidden="true">+</span></button><template>${copy}</template>`).join('')}
   </div>
  </div>
  <div id="am-info" aria-live="polite" aria-atomic="true"><strong>Система в сборе</strong><span>Выберите номер на модели или название детали. Передвигайте ползунок справа или нажмите «Поднять».</span></div>
  <div class="amNote">Показан принцип работы. Разрезы и разборка условны. Комплектация зависит от проекта.</div>
 </div>
</section></article>`;
