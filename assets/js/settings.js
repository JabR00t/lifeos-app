/* Sauvegarde versionnée et restauration locale des seuls espaces LifeOS. */
(function(){
  var THEME='lifeos-theme',TIP='lifeos-health-tip';
  var PILLARS=[
    {key:'lifeos-data-v1',name:'Développement personnel',fresh:function(){return {nid:1,goals:[],habits:[['book','Lire'],['run','Sport'],['mind','Méditation'],['drop','Hydratation'],['cap','Étude'],['sun','Gratitude'],['moon','Sommeil']].map(function(h){return {icon:h[0],name:h[1],days:[0,0,0,0,0,0,0]}})}}},
    {key:'lifeos-reading-v1',name:'Lecture & Loisirs',fresh:function(){return {nid:1,yg:12,pg:20,pages:{},books:[],notes:[]}}},
    {key:'lifeos-spiritual-v1',name:'Spiritualité',fresh:function(){return {nid:1,days:{},goals:[]}}},
    {key:'lifeos-health-v1',name:'Santé & Bien-être',fresh:function(){return {nid:1,days:{},waterGoal:8,sports:[]}}},
    {key:'lifeos-prod-v1',name:'Productivité & Études',fresh:function(){return {nid:1,tasks:[],events:[],sessions:{},timer:{mode:'focus',remaining:1500,end:0}}}}
  ];
  var KEYS=PILLARS.map(function(p){return p.key}).concat([TIP,THEME]);
  function obj(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
  function str(x){return typeof x==='string'}
  function int(x,lo,hi){return Number.isSafeInteger(x)&&x>=lo&&x<=(hi===undefined?Number.MAX_SAFE_INTEGER:hi)}
  function one(x,a){return a.indexOf(x)!==-1}
  function date(x){if(!str(x)||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;var d=new Date(x+'T00:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===x}
  function map(x,fn){return obj(x)&&Object.keys(x).every(function(k){return date(k)&&fn(x[k])})}
  function arr(x,fn){return Array.isArray(x)&&x.every(fn)}
  function row(x){return obj(x)&&int(x.id,1)}
  function ids(d,items){var seen={};return int(d.nid,1)&&items.every(function(x){if(x.id>=d.nid||seen[x.id])return false;seen[x.id]=true;return true})}
  var icons=['book','run','mind','drop','cap','sun','moon','sprout','code','plane','house','dollar','heart','read'];
  function valid(k,d){
    if(k===THEME)return one(d,['auto','light','dark']);
    if(k===TIP)return obj(d)&&date(d.date)&&int(d.index,0,11);
    if(!obj(d))return false;
    if(k===PILLARS[0].key)return arr(d.goals,function(g){return row(g)&&str(g.title)&&str(g.start)&&one(g.term,['court','long'])&&one(g.icon,icons)&&int(g.p,0,100)})&&arr(d.habits,function(h){return obj(h)&&str(h.name)&&one(h.icon,icons)&&arr(h.days,function(v){return one(v,[0,1])})&&h.days.length===7})&&ids(d,d.goals);
    if(k===PILLARS[1].key)return int(d.yg,1,200)&&int(d.pg,5,500)&&map(d.pages,function(v){return int(v,0)})&&arr(d.books,function(b){return row(b)&&str(b.t)&&str(b.a)&&int(b.n,0)&&int(b.c,0)&&one(b.s,['doing','todo','done'])&&(b.f===undefined||date(b.f))&&(b.isbn===undefined||str(b.isbn))})&&arr(d.notes,function(n){return row(n)&&one(n.k,['j','c'])&&str(n.t)&&str(n.s)&&date(n.d)})&&ids(d,d.books.concat(d.notes));
    if(k===PILLARS[2].key)return map(d.days,function(v){return obj(v)&&int(v.pages,0)&&obj(v.prayers)&&Object.keys(v.prayers).every(function(p){return one(p,['fajr','dhuhr','asr','maghrib','isha'])&&typeof v.prayers[p]==='boolean'})})&&arr(d.goals,function(g){return row(g)&&str(g.text)&&typeof g.done==='boolean'})&&ids(d,d.goals);
    if(k===PILLARS[3].key)return int(d.waterGoal,1,20)&&map(d.days,function(v){return obj(v)&&int(v.water,0,99)&&(v.sleep===null||int(v.sleep,0,1440))&&one(v.quality,['','poor','fair','good','great'])})&&arr(d.sports,function(s){return row(s)&&str(s.name)&&int(s.minutes,1,1440)&&date(s.date)})&&ids(d,d.sports);
    if(k===PILLARS[4].key)return map(d.sessions,function(v){return int(v,0)})&&obj(d.timer)&&one(d.timer.mode,['focus','break'])&&int(d.timer.remaining,0,d.timer.mode==='focus'?1500:300)&&int(d.timer.end,0,253402300799999)&&arr(d.tasks,function(t){return row(t)&&str(t.name)&&one(t.priority,['high','normal','low'])&&typeof t.done==='boolean'})&&arr(d.events,function(e){return row(e)&&str(e.name)&&date(e.date)&&one(e.type,['event','deadline'])&&typeof e.done==='boolean'})&&ids(d,d.tasks.concat(d.events));
    return false;
  }
  function status(msg,error){$('backupStatus').textContent=msg;$('backupStatus').classList.toggle('error',!!error)}
  function snapshot(){var data={};KEYS.forEach(function(k){var raw=localStorage.getItem(k);data[k]=raw===null?null:k===THEME?raw:JSON.parse(raw);if(data[k]!==null&&!valid(k,data[k]))throw Error('Données invalides : '+k)});return {format:'LifeOS',version:1,exportedAt:new Date().toISOString(),data:data}}
  function parse(text){var x=JSON.parse(text);if(!obj(x)||x.format!=='LifeOS'||x.version!==1||!obj(x.data)||Object.keys(x.data).length!==KEYS.length||!KEYS.every(function(k){return Object.prototype.hasOwnProperty.call(x.data,k)&&(x.data[k]===null||valid(k,x.data[k]))}))throw Error('Format ou données incompatibles.');return x.data}
  /* La validation précède toute écriture. En cas d'échec, restauration des valeurs précédentes. */
  function apply(data){var keys=Object.keys(data),old={};keys.forEach(function(k){if(KEYS.indexOf(k)===-1)throw Error('Clé inconnue');old[k]=localStorage.getItem(k)});
    function put(k,v){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}
    try{keys.forEach(function(k){put(k,data[k]===null?null:k===THEME?data[k]:JSON.stringify(data[k]))})}catch(e){var failed=false;keys.forEach(function(k){try{put(k,old[k])}catch(err){failed=true}});throw Error(failed?'Échec de restauration : vérifie tes données et ta sauvegarde.':'Écriture impossible. Les anciennes valeurs ont été restaurées.')}
  }
  function syncTheme(){var value=LifeTheme.get();document.querySelectorAll('#themeOptions input').forEach(function(r){r.checked=r.value===value})}
  $('themeOptions').onchange=function(e){if(e.target.name==='appearance')LifeTheme.set(e.target.value)};
  document.addEventListener('lifeos:theme',syncTheme);syncTheme();
  $('exportBtn').onclick=function(){try{var text=JSON.stringify(snapshot(),null,2),url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='lifeos-'+dk()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000);status('Fichier de sauvegarde préparé.')}catch(e){status('Export impossible : '+e.message,true)}};
  var action=null,dlg=$('confirmDialog');
  function confirm(title,message,fn){action=fn;$('confirmTitle').textContent=title;$('confirmText').textContent=message;dlg.showModal()}
  $('confirmCancel').onclick=function(){action=null;dlg.close()};
  dlg.addEventListener('close',function(){action=null});
  $('confirmApply').onclick=function(){var fn=action;action=null;dlg.close();if(fn)try{fn()}catch(e){status(e.message,true)}};
  $('importBtn').onclick=function(){$('importFile').click()};
  $('importFile').onchange=function(){var f=this.files[0];this.value='';if(!f)return;if(f.size>10*1024*1024){status('Fichier trop volumineux (10 Mo maximum).',true);return}f.text().then(function(text){var data=parse(text);confirm('Restaurer la sauvegarde ?','Toutes les données LifeOS actuelles seront remplacées par celles du fichier. Cette opération est irréversible sans sauvegarde.',function(){apply(data);LifeTheme.set(data[THEME]||'auto');status('Sauvegarde restaurée. Ouvre un pilier pour consulter tes données.')})}).catch(function(e){status('Import refusé : '+e.message,true)})};
  $('resetRows').innerHTML=PILLARS.map(function(p,i){return '<div class="settings-row"><div><strong>'+esc(p.name)+'</strong></div><button type="button" class="ghost danger" data-reset="'+i+'">Réinitialiser</button></div>'}).join('');
  $('resetRows').onclick=function(e){var b=e.target.closest('[data-reset]');if(!b)return;var p=PILLARS[+b.dataset.reset];if(!p)return;confirm('Réinitialiser ce pilier ?',p.name+' : tes données seront effacées et les réglages du pilier remis à zéro.',function(){var data={};data[p.key]=p.fresh();if(p.key==='lifeos-health-v1')data[TIP]=null;apply(data);status(p.name+' : réinitialisation effectuée.')})};
})();
