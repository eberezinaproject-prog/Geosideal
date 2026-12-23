/* Identical pointer animation for static and dynamically created CTA buttons. */
(function(){
  var canMove=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function reset(b){if(!b)return;b.style.setProperty('--tx','0px');b.style.setProperty('--ty','0px');b.style.setProperty('--mx','50%');b.style.setProperty('--my','50%');}
  document.addEventListener('pointermove',function(e){if(!canMove.matches||reduce.matches||e.pointerType==='touch')return;var b=e.target.closest('.btn');if(!b||b.disabled)return;var r=b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;b.style.setProperty('--mx',x+'px');b.style.setProperty('--my',y+'px');b.style.setProperty('--tx',((x-r.width/2)*.22)+'px');b.style.setProperty('--ty',((y-r.height/2)*.22)+'px');});
  document.addEventListener('pointerout',function(e){var b=e.target.closest('.btn');if(b&&(!e.relatedTarget||!b.contains(e.relatedTarget)))reset(b);});
  document.addEventListener('focusout',function(e){reset(e.target.closest('.btn'));});
})();
