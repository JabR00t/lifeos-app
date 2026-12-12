/* Fonctions communes : DOM, dates locales et échappement HTML. */
function $(id){return document.getElementById(id)}
function dk(offset){
  var d=new Date();
  d.setDate(d.getDate()+(offset||0));
  function pad(n){return n<10?'0'+n:String(n)}
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
})}
