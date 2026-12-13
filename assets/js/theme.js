/* Thème appliqué avant l'affichage ; API commune pour les préférences. */
(function(){
  var root=document.documentElement,KEY='lifeos-theme',media=window.matchMedia('(prefers-color-scheme:dark)');
  var saved=Store.read(KEY),mode=saved==='light'||saved==='dark'?saved:'auto';
  function isDark(){return mode==='auto'?media.matches:mode==='dark'}
  function paint(){var tb=document.getElementById('theme');if(!tb)return;var d=isDark();tb.innerHTML=ic(d?'sun':'moon');tb.setAttribute('aria-label',d?'Passer en mode clair':'Passer en mode sombre')}
  function apply(){if(mode==='auto')root.removeAttribute('data-theme');else root.setAttribute('data-theme',mode)}
  function notify(){paint();document.dispatchEvent(new Event('lifeos:theme'))}
  function set(value){if(['auto','light','dark'].indexOf(value)===-1)return false;mode=value;Store.write(KEY,mode);apply();notify();return true}
  function reload(){var saved=Store.read(KEY);mode=saved==='light'||saved==='dark'?saved:'auto';apply();notify()}
  window.LifeTheme={get:function(){return mode},set:set,isDark:isDark,reload:reload};
  apply();
  document.addEventListener('DOMContentLoaded',function(){var tb=document.getElementById('theme');if(tb)tb.onclick=function(){set(isDark()?'light':'dark')};paint()});
  function systemChange(){if(mode==='auto')notify()}
  if(media.addEventListener)media.addEventListener('change',systemChange);else if(media.addListener)media.addListener(systemChange);
  window.addEventListener('storage',function(e){if(e.key===KEY||e.key===null)reload()});
})();
