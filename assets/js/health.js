/* Santé & Bien-être : suivi manuel, données locales, conseils quotidiens. */
(function(){
  var KEY='lifeos-health-v1',TIP_KEY='lifeos-health-tip';
  var DOW=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
  function seed(){return {days:{},waterGoal:8,sports:[],nid:1}}
  function load(){var d=Store.getJSON(KEY);return d&&d.days&&Array.isArray(d.sports)&&Number.isInteger(d.waterGoal)&&d.waterGoal>=1&&d.waterGoal<=20&&Number.isInteger(d.nid)?d:seed()}
  var S=load(),editing=null,delArmed=false;
  function save(){Store.setJSON(KEY,S)}
  function day(){var k=dk();if(!S.days[k])S.days[k]={water:0,sleep:null,quality:''};return S.days[k]}
  function dateLabel(k){return k.slice(8)+'/'+k.slice(5,7)}
  function weekday(k){var p=k.split('-');return DOW[new Date(+p[0],+p[1]-1,+p[2]).getDay()]}
  function recent(){var a=[],i;for(i=-6;i<=0;i++)a.push(dk(i));return a}
  function hours(n){return n===null||n===undefined?'—':Math.floor(n/60)+' h'+(n%60?' '+String(n%60):'')}
  function renderWater(){
    var n=day().water,g=S.waterGoal,i,html='';
    $('waterStat').textContent=n+'/'+g;$('waterCount').textContent=n;$('waterTarget').textContent=g;$('targetValue').textContent=g;
    $('waterBar').style.width=Math.min(100,n/g*100)+'%';
    $('waterMinus').disabled=n===0;$('waterPlus').disabled=n>=99;
    $('targetMinus').disabled=g===1;$('targetPlus').disabled=g===20;
    for(i=1;i<=g;i++)html+='<button type="button" class="glass'+(i<=n?' on':'')+'" data-glass="'+i+'" aria-pressed="'+(i<=n)+'" aria-label="Enregistrer '+i+' verre(s)"><svg viewBox="0 0 32 42" aria-hidden="true"><path class="water-fill" d="M7 18H25L22 36H10Z"/><path d="M4 5H28L24 39H8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>'+i+'</span></button>';
    $('glasses').innerHTML=html;
  }
  function water(delta){day().water=Math.max(0,Math.min(99,day().water+delta));save();renderWater()}
  function target(delta){S.waterGoal=Math.max(1,Math.min(20,S.waterGoal+delta));save();renderWater()}
  $('waterMinus').onclick=function(){water(-1)};$('waterPlus').onclick=function(){water(1)};
  $('targetMinus').onclick=function(){target(-1)};$('targetPlus').onclick=function(){target(1)};
  $('glasses').onclick=function(e){var b=e.target.closest('[data-glass]');if(!b)return;var n=+b.dataset.glass;if(n<1||n>S.waterGoal)return;day().water=day().water===n?n-1:n;save();renderWater()};
  function renderSleep(){
    var d=day(),keys=recent(),values=keys.map(function(k){return S.days[k]?S.days[k].sleep:null}),known=values.filter(function(v){return typeof v==='number'}),max=Math.max.apply(null,[480].concat(known));
    $('sleepStat').textContent=hours(d.sleep);$('sleepHours').textContent=hours(d.sleep);$('sleepQuality').value=d.quality;
    $('sleepMinus').disabled=d.sleep===null||d.sleep===0;$('sleepPlus').disabled=d.sleep===1440;$('sleepClear').disabled=d.sleep===null&&!d.quality;
    $('sleepAverage').textContent=known.length?'Moy. '+hours(Math.round(known.reduce(function(a,b){return a+b},0)/known.length)):'Aucune donnée';
    $('sleepChart').innerHTML=keys.map(function(k,i){var v=values[i];return '<div class="sleep-day" aria-label="'+dateLabel(k)+' : '+(v===null?'non renseigné':hours(v))+'"><b>'+hours(v)+'</b><div class="sleep-track"><i style="height:'+(v===null?0:Math.round(v/max*100))+'%"></i></div><span>'+weekday(k)+'</span><span>'+dateLabel(k)+'</span></div>'}).join('');
  }
  function sleep(delta){var d=day();d.sleep=Math.min(1440,Math.max(0,(d.sleep===null?0:d.sleep)+delta));save();renderSleep()}
  $('sleepPlus').onclick=function(){sleep(30)};$('sleepMinus').onclick=function(){sleep(-30)};
  $('sleepClear').onclick=function(){day().sleep=null;day().quality='';save();renderSleep()};
  $('sleepQuality').onchange=function(){if(['','poor','fair','good','great'].indexOf(this.value)===-1)return;day().quality=this.value;save();renderSleep()};
  function find(id){return S.sports.filter(function(s){return s.id===id})[0]}
  function renderSports(){
    var keys=recent(),list=S.sports.filter(function(s){return keys.indexOf(s.date)!==-1}),active=keys.filter(function(k){return list.some(function(s){return s.date===k})}),mins=list.reduce(function(n,s){return n+s.minutes},0);
    $('sportStat').textContent=mins;$('sportSummary').textContent=list.length+' séance(s) · '+active.length+'/7 jours actifs';
    $('sportWeek').innerHTML=keys.map(function(k){var on=active.indexOf(k)!==-1;return '<div class="sport-day" aria-label="'+dateLabel(k)+(on?' : actif':' : aucune séance')+'"><span>'+weekday(k)+'</span><span class="sport-dot'+(on?' on':'')+'">'+(on?'✓':'·')+'</span><span>'+dateLabel(k)+'</span></div>'}).join('');
    $('sportList').innerHTML=S.sports.length?S.sports.slice().sort(function(a,b){return b.date.localeCompare(a.date)||b.id-a.id}).map(function(s){return '<div class="sport-row"><div class="sport-info"><b>'+esc(s.name)+'</b><small>'+esc(dateLabel(s.date))+' · '+s.minutes+' min</small></div><button type="button" class="mini" data-edit="'+s.id+'" aria-label="Modifier '+esc(s.name)+'">✎</button></div>'}).join(''):'<p class="empty">Aucune séance enregistrée.</p>';
  }
  var dlg=$('sportDialog');
  function openSport(id){
    var s=find(id);editing=s?s.id:null;delArmed=false;
    $('sportTitle').textContent=s?'Modifier la séance':'Nouvelle séance';
    $('sportName').value=s?s.name:'';$('sportDuration').value=s?s.minutes:'';$('sportDate').max=dk();$('sportDate').value=s?s.date:dk();
    $('sportDelete').hidden=!s;$('sportDelete').textContent='Supprimer';dlg.showModal();
  }
  $('addSport').onclick=function(){openSport(null)};$('sportCancel').onclick=function(){dlg.close()};
  $('sportList').onclick=function(e){var b=e.target.closest('[data-edit]');if(b)openSport(+b.dataset.edit)};
  $('sportForm').onsubmit=function(e){
    e.preventDefault();var name=$('sportName').value.trim(),minutes=Number($('sportDuration').value),date=$('sportDate').value;
    if(!name||!Number.isInteger(minutes)||minutes<1||minutes>1440||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>dk())return;
    var s=find(editing);if(s){s.name=name;s.minutes=minutes;s.date=date}else S.sports.push({id:S.nid++,name:name,minutes:minutes,date:date});
    save();dlg.close();renderSports();
  };
  $('sportDelete').onclick=function(){
    if(editing===null)return;if(!delArmed){delArmed=true;this.textContent='Confirmer ?';return}
    S.sports=S.sports.filter(function(s){return s.id!==editing});save();dlg.close();renderSports();
  };
  function renderTip(){
    var previous=Store.getJSON(TIP_KEY),today=dk(),n=HEALTH_TIPS.length,index;
    if(previous&&previous.date===today&&Number.isInteger(previous.index)&&previous.index>=0&&previous.index<n)index=previous.index;
    else{var last=previous&&Number.isInteger(previous.index)?previous.index:-1;var available=HEALTH_TIPS.map(function(t,i){return i}).filter(function(i){return i!==last});index=available[Math.floor(Math.random()*available.length)];Store.setJSON(TIP_KEY,{date:today,index:index})}
    $('tipText').textContent=HEALTH_TIPS[index];
  }
  $('waterIcon').innerHTML=ic('drop');$('sleepIcon').innerHTML=ic('moon');$('sportIcon').innerHTML=ic('run');
  renderWater();renderSleep();renderSports();renderTip();
})();
