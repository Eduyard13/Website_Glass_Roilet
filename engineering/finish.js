const reduced=matchMedia('(prefers-reduced-motion: reduce)');
for(const root of document.querySelectorAll('[data-finish-studio]')){
 const find=s=>root.querySelector(s), face=find('.fsFacade'), zoom=find('.fsZoom');
 const label=find('.fsSample strong'), buttons=[...root.querySelectorAll('[data-finish]')];
 const suffix=face.firstElementChild.alt.split(' · ')[1];
 let revision=0;
 function swap(parent,img){
  parent.querySelectorAll('.fsFade').forEach(el=>el.remove());
  const old=parent.querySelector('img');
  old.replaceWith(img);
  if(!reduced.matches){
   const fade=old.cloneNode();
   fade.alt='';fade.className='fsFade';parent.append(fade);
   const transition=fade.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'});
   transition.onfinish=()=>fade.remove();
  }
 }
 for(const button of buttons){
  button.onclick=async()=>{
   const request=++revision;
   const name=button.textContent,index=button.dataset.finish;
   if(button.getAttribute('aria-pressed')==='true')return;
   const img=new Image(),sample=new Image();
   img.alt=name+' · '+suffix;sample.alt='';
   img.src='engineering/finish/'+root.dataset.finishStudio+index+'.webp';
   sample.src=button.querySelector('img').src;
   try{await Promise.all([img.decode(),sample.decode()])}
   catch{if(request===revision)find('.fsNote').textContent='Не удалось загрузить образец. Повторите выбор. На экране оттенок может отличаться от реального образца.';return}
   if(request!==revision)return;
   for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
   label.textContent=name;swap(face,img);swap(zoom,sample);
  };
 }
 const dialog=document.createElement('dialog');
 dialog.className='fsModal';dialog.setAttribute('aria-label','Покрытие алюминия');
 dialog.innerHTML='<form method="dialog"><strong></strong><button aria-label="Закрыть">×</button></form><img alt="">';
 document.body.append(dialog);
 zoom.onclick=()=>{
  dialog.querySelector('strong').textContent=label.textContent+' · Отделка алюминия';
  dialog.querySelector('img').src=zoom.querySelector('img').src;
  dialog.showModal();
 };
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 new IntersectionObserver(([entry],observer)=>{
  if(entry.isIntersecting){
   if(!reduced.matches)root.animate([{opacity:.4,filter:'brightness(.94)'},{opacity:1,filter:'brightness(1)'}],{duration:480});
   observer.disconnect();
  }
 }).observe(root);
}
