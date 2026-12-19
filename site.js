'use strict';
document.documentElement.classList.add('js');
const menu=document.querySelector('.menu'), nav=document.querySelector('.nav');
if(menu&&nav){
  const setMenu=open=>{menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);};
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
}
const filters=document.querySelector('.filters'), light=document.querySelector('.lightbox');
if(filters){
  filters.hidden=false;
  filters.addEventListener('click',ev=>{
    const button=ev.target.closest('[data-filter]');if(!button)return;
    for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    for(const photo of document.querySelectorAll('[data-cat]')) photo.hidden=button.dataset.filter!=='all'&&photo.dataset.cat!==button.dataset.filter;
  });
}
if(light&&typeof light.showModal==='function'){
  const img=light.querySelector('img'), caption=light.querySelector('p'), close=light.querySelector('button');let opener;
  for(const link of document.querySelectorAll('.photo-button')) link.addEventListener('click',ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
    ev.preventDefault();opener=link;
    img.src=link.href;img.alt=link.querySelector('img').alt;caption.textContent=link.nextElementSibling.textContent;
    light.showModal();close.focus();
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
