'use strict';
document.documentElement.classList.add('js');
const menu=document.querySelector('.menu'), nav=document.querySelector('.nav');
if(menu&&nav){
  const setMenu=open=>{menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);};
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
}
const filters=document.querySelector('.filters'), light=document.querySelector('.lightbox');
const galleryCards=[...document.querySelectorAll('.gallery [data-cat]')];
if(filters){
  filters.hidden=false;
  const count=document.querySelector('.gallery-count');
  const buttons=[...filters.querySelectorAll('[data-filter]')];
  function select(button){
    for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
    for(const card of galleryCards)card.hidden=button.dataset.filter!=='all'&&card.dataset.cat!==button.dataset.filter;
    if(count){count.hidden=false;const n=galleryCards.filter(card=>!card.hidden).length;count.textContent=n+' '+(n===1?'image':'images');}
  }
  filters.addEventListener('click',ev=>{const button=ev.target.closest('[data-filter]');if(button)select(button);});
  const scene=new URLSearchParams(location.search).get('scene');
  select(buttons.find(button=>button.dataset.filter===scene)||buttons[0]);
}
if(light&&typeof light.showModal==='function'){
  const img=light.querySelector('img'), caption=light.querySelector('p'), close=light.querySelector('.close');
  const controls=[...light.querySelectorAll('[data-step]')];
  let opener, active=0, links=[];
  function show(){
    const link=links[active]; img.src=link.href; img.alt=link.querySelector('img').alt;
    caption.textContent=(active+1)+' / '+links.length+' · '+link.nextElementSibling.textContent;
    controls.forEach(button=>button.disabled=links.length<2);
  }
  function step(delta){active=(active+delta+links.length)%links.length;show();}
  for(const link of document.querySelectorAll('.photo-button'))link.addEventListener('click',ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
    ev.preventDefault();opener=link;
    links=galleryCards.filter(card=>!card.hidden).map(card=>card.querySelector('.photo-button'));
    active=links.indexOf(link); if(active<0)return;
    show();light.showModal();close.focus();
  });
  controls.forEach(button=>button.addEventListener('click',()=>step(Number(button.dataset.step))));
  light.addEventListener('keydown',ev=>{
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();step(ev.key==='ArrowLeft'?-1:1);}
  });
  close.addEventListener('click',()=>light.close());
  light.addEventListener('click',ev=>{if(ev.target===light)light.close();});
  light.addEventListener('close',()=>opener?.focus());
}
const form=document.getElementById('enquiry-form');
if(form){
  form.hidden=false;
  const query=new URLSearchParams(location.search), type=query.get('type'), pg=query.get('programme');
  if([...form.elements.type.options].some(o=>o.value===type))form.elements.type.value=type;
  if(pg&&pg.length<=100)form.elements.subject.value='Programme enquiry: '+pg;
  form.addEventListener('submit',ev=>{
    ev.preventDefault();const d=new FormData(form);
    const fields=[['Full name','name'],['Organisation','organisation'],['Email','email'],['Contact number','phone'],['Enquiry type','type']];
    const body=fields.map(([label,key])=>label+': '+d.get(key)).join('\n')+'\n\n'+d.get('message');
    document.getElementById('form-status').textContent='Review the draft in your email app and send it when ready.';
    location.href='mailto:cntntdesigners@gmail.com?subject='+encodeURIComponent(d.get('subject'))+'&body='+encodeURIComponent(body);
  });
}
