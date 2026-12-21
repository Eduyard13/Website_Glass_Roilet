for (const trigger of document.querySelectorAll('button.grCut,button.grPart')) {
 const target=trigger.closest('[data-company-tech], [data-passport-profile]')||trigger;
 target.addEventListener('click',event=>{
  const active=event.target.closest('button')||trigger;
  const modal=trigger.nextElementSibling.content.firstElementChild.cloneNode(true);
  const image=trigger.querySelector('img').cloneNode();
  image.loading='eager';
  if(trigger.dataset.large)image.src=trigger.dataset.large;
  modal.querySelector('.grScene').prepend(image);
  modal.querySelector('button').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target!==modal)return; const r=modal.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()};
  modal.addEventListener('close',()=>{modal.remove();active.focus({preventScroll:true})},{once:true});
  document.body.append(modal);
  modal.showModal();
 });
}