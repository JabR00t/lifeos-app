/* Vue d’ensemble en lecture seule : les piliers restent propriétaires de leurs données. */
(function(){
  function arr(x){return Array.isArray(x)?x:[]}
  function read(k){var d=Store.getJSON(k);return d&&typeof d==='object'&&!Array.isArray(d)?d:null}
  function count(x){return typeof x==='number'&&isFinite(x)&&x>=0?x:0}
  function todayRecord(s,k){return s&&s.days&&s.days[k]||null}
  function text(id,value){$(id).textContent=value}
  function render(){
    var day=dk(),now=new Date(),weekday=(now.getDay()+6)%7;
    var p=read('lifeos-prod-v1'),h=read('lifeos-health-v1'),r=read('lifeos-reading-v1'),s=read('lifeos-spiritual-v1'),g=read('lifeos-data-v1');
    var hd=todayRecord(h,day),sd=todayRecord(s,day),habits=arr(g&&g.habits),goals=arr(g&&g.goals),books=arr(r&&r.books),tasks=arr(p&&p.tasks);
    var prayers=['fajr','dhuhr','asr','maghrib','isha'].filter(function(k){return sd&&sd.prayers&&sd.prayers[k]===true}).length;
    var open=tasks.filter(function(t){return t&&!t.done}).length;
    var pending=arr(p&&p.events).filter(function(e){return e&&e.type==='deadline'&&!e.done&&typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)}).sort(function(a,b){return a.date.localeCompare(b.date)});
    $('homeDate').dateTime=day;text('homeDate',now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
    text('todayFocus',p?count(p.sessions&&p.sessions[day]):'—');
    text('todayWater',h?count(hd&&hd.water)+'/'+(count(h.waterGoal)||8):'—');
    text('todayReading',r?count(r.pages&&r.pages[day])+'/'+(count(r.pg)||20):'—');
    text('todayPrayers',s?prayers+'/5':'—');
    text('todayHabits',g?habits.filter(function(x){return x&&x.days&&x.days[weekday]}).length+'/'+habits.length:'—');
    var details={
      productivity:p?open+' tâche(s) à faire · '+pending.length+' échéance(s)':'Pomodoro, tâches et calendrier',
      health:h?arr(h.sports).length+' séance(s) enregistrée(s)':'Hydratation, sommeil et activité',
      reading:r?books.filter(function(b){return b&&b.s==='doing'}).length+' livre(s) en cours':'Bibliothèque, objectifs et journal',
      spiritual:s?prayers+'/5 prières · '+count(sd&&sd.pages)+' page(s) du Coran aujourd’hui':'Prières, Coran et objectifs spirituels',
      growth:g?goals.filter(function(x){return x&&x.p<100}).length+' objectif(s) en cours':'Objectifs, habitudes et progrès'
    };
    $('homePillars').innerHTML=NAV.filter(function(n){return n[3]!=='home'}).map(function(n){return '<a class="home-pillar" href="'+n[2]+'">'+ic(n[0])+'<span><b>'+esc(n[1])+'</b><small>'+esc(details[n[3]])+'</small></span><span class="home-arrow" aria-hidden="true">↗</span></a>'}).join('');
    $('homeDeadlines').innerHTML=pending.length?pending.slice(0,5).map(function(e){return '<div class="home-deadline"><div><b>'+esc(e.name)+'</b><small'+(e.date<day?' class="overdue"':'')+'>'+esc(e.date.split('-').reverse().join('/'))+(e.date<day?' · En retard':e.date===day?' · Aujourd’hui':'')+'</small></div></div>'}).join(''):'<p class="empty">Aucune échéance enregistrée à traiter.</p>';
  }
  render();
  document.addEventListener('visibilitychange',function(){if(!document.hidden)render()});
  window.addEventListener('storage',function(e){if(!e.key||e.key.indexOf('lifeos-')===0)render()});
})();
