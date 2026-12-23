'use strict';
(() => {
  const steps=['direction','listen','mix','catalog'];
  const tabs=[...document.querySelectorAll('[data-step]')];
  const advanced=[...document.querySelectorAll('details.advanced')];
  let active='direction',pro=false;
  function show(step,scroll=true){
    if(!steps.includes(step))return;
    active=step;
    tabs.forEach(b=>{if(b.dataset.step===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    steps.forEach(id=>$(id).hidden=!pro&&id!==step);
    document.querySelector('.middle').hidden=!pro&&!['listen','mix'].includes(step);
    if(scroll)document.querySelector('.stepnav').scrollIntoView({block:'start',behavior:'smooth'});
  }
  tabs.forEach(b=>b.onclick=()=>show(b.dataset.step));
  document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>show(b.dataset.goto));
  $('modeToggle').onclick=()=>{
    pro=!pro;
    document.body.classList.toggle('pro',pro);
    $('modeToggle').textContent=pro?'Easy mode':'Pro mode';
    $('modeToggle').setAttribute('aria-pressed',String(pro));
    advanced.forEach(d=>d.open=pro);
    show(active,false);
  };
  const presets={
    clean:{low:0,mid:0,high:0,comp:20,gain:-3,fade:40},
    bass:{low:5,mid:-1,high:-2,comp:22,gain:-5,fade:40},
    warm:{low:2,mid:-1,high:-5,comp:18,gain:-4,fade:60},
    punch:{low:3,mid:2,high:0,comp:40,gain:-5,fade:40}
  };
  const choices=[...document.querySelectorAll('[data-preset]')];
  function selectPreset(key){
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===key)));
    mix={...presets[key]};buildControls();
    if(original)setAB();
    else if(chain)chain.apply(mix,false);
    $('mixStatus').textContent='Sound selected. Press Play current beat to hear it, or download the finished beat.';
  }
  choices.forEach(b=>b.onclick=()=>selectPreset(b.dataset.preset));
  $('resetMix').addEventListener('click',()=>{choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset==='clean')));$('mixStatus').textContent='Sound reset to clean.'});
  $('controls').addEventListener('input',()=>choices.forEach(b=>b.setAttribute('aria-pressed','false')));
  $('mixListen').onclick=async()=>{if(!buffer||loading){$('mixStatus').textContent='Wait for your beat to load, then try again.';return}if(original)setAB();await play();$('mixListen').textContent=playing?'Pause current beat':'Play current beat'};
  new MutationObserver(()=>{$('mixListen').textContent=$('play').textContent==='Pause'?'Pause current beat':'Play current beat';$('mixListen').disabled=$('play').disabled}).observe($('play'),{childList:true,attributes:true,attributeFilter:['disabled']});
  show(active,false);
})();
