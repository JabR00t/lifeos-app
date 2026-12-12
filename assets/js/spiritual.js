/* Spiritualité : les données personnelles restent dans le navigateur. */
(function(){
  var KEY='lifeos-spiritual-v1';
  var CITY='Casablanca', TIMES_DATE='2026-12-12';
  /* Horaires indicatifs datés, pas un calendrier dynamique.
     Source : https://www.bladi.net/spip.php?id_priere_ville=10853&jour=2026-12-12&page=bladi_priere_ville&pays=maroc&ville=casablanca */
  var TIMES=[['fajr','Fajr','05:51'],['dhuhr','Dhuhr','12:29'],['asr','Asr','15:05'],['maghrib','Maghrib','17:28'],['isha','Isha','18:47']];
  var API='https://api.alquran.cloud/v1/ayah/';
  function seed(){return {days:{},goals:[],nid:1}}
  function load(){
    var d=Store.getJSON(KEY);
    return d&&d.days&&typeof d.days==='object'&&Array.isArray(d.goals)&&typeof d.nid==='number'?d:seed();
  }
  var S=load(),editing=null,delArmed=false;
  function save(){Store.setJSON(KEY,S)}
  function day(){
    var k=dk();
    if(!S.days[k])S.days[k]={prayers:{},pages:0};
    return S.days[k];
  }
  function prayerCount(){var p=day().prayers;return TIMES.filter(function(t){return !!p[t[0]]}).length}
  function refresh(){
    var count=prayerCount(),n=day().pages;
    $('prCount').textContent=count+'/5';
    $('prBar').style.width=(count*20)+'%';
    $('qrCount').textContent=n;
    $('qrTotal').textContent=n;
    $('qrMinus').disabled=n===0;
    $('qrAll').textContent=Object.keys(S.days).reduce(function(sum,k){return sum+(Number(S.days[k].pages)||0)},0);
    $('goCount').textContent=S.goals.filter(function(g){return g.done}).length+'/'+S.goals.length;
  }
  function renderPrayers(){
    var d=day(),today=dk();
    $('prCity').textContent=CITY;
    $('prDate').textContent='Suivi du '+today.split('-').reverse().join('/');
    $('prInfo').textContent='Horaires indicatifs du '+TIMES_DATE.split('-').reverse().join('/')+' — vérifie les horaires officiels du jour.';
    $('prList').innerHTML=TIMES.map(function(t){
      return '<div class="prayer-row"><label><input type="checkbox" data-pr="'+t[0]+'"'+(d.prayers[t[0]]?' checked':'')+'><span>'+t[1]+'</span></label><time datetime="'+t[2]+'">'+t[2]+'</time></div>';
    }).join('');
    refresh();
  }
  $('prList').onchange=function(e){
    var k=e.target.dataset.pr;
    if(!TIMES.some(function(t){return t[0]===k}))return;
    day().prayers[k]=e.target.checked;
    save();renderPrayers();
  };
  function changePages(delta){day().pages=Math.max(0,day().pages+delta);save();refresh()}
  $('qrMinus').onclick=function(){changePages(-1)};
  $('qrPlus').onclick=function(){changePages(1)};
  function findGoal(id){return S.goals.filter(function(g){return g.id===id})[0]}
  function renderGoals(){
    $('goList').innerHTML=S.goals.length?S.goals.map(function(g){
      return '<div class="sp-goal"><label><input type="checkbox" data-check="'+g.id+'"'+(g.done?' checked':'')+'><span>'+esc(g.text)+'</span></label><button type="button" class="mini" data-edit="'+g.id+'" aria-label="Modifier '+esc(g.text)+'">✎</button></div>';
    }).join(''):'<p class="empty">Aucun objectif pour le moment.</p>';
    refresh();
  }
  var dlg=$('goalDialog');
  function openGoal(id){
    var g=findGoal(id);editing=g?g.id:null;delArmed=false;
    $('goalTitle').textContent=g?'Modifier l’objectif':'Nouvel objectif';
    $('goalText').value=g?g.text:'';
    $('goalDelete').hidden=!g;
    $('goalDelete').textContent='Supprimer';
    dlg.showModal();
  }
  $('addGoal').onclick=function(){openGoal(null)};
  $('goalCancel').onclick=function(){dlg.close()};
  $('goList').onclick=function(e){
    var b=e.target.closest('[data-edit]');
    if(b)openGoal(+b.dataset.edit);
  };
  $('goList').onchange=function(e){
    var g=findGoal(+e.target.dataset.check);
    if(!g)return;
    g.done=e.target.checked;save();renderGoals();
  };
  $('goalForm').onsubmit=function(e){
    e.preventDefault();
    var t=$('goalText').value.trim();
    if(!t)return;
    var g=findGoal(editing);
    if(g)g.text=t;else S.goals.push({id:S.nid++,text:t,done:false});
    save();dlg.close();renderGoals();
  };
  $('goalDelete').onclick=function(){
    if(editing===null)return;
    if(!delArmed){delArmed=true;this.textContent='Confirmer ?';return}
    S.goals=S.goals.filter(function(g){return g.id!==editing});
    save();dlg.close();renderGoals();
  };
  function fetchAyah(n,edition){
    return fetch(API+n+'/'+edition).then(function(r){
      if(!r.ok)throw new Error('HTTP '+r.status);
      return r.json();
    }).then(function(r){
      if(r.code!==200||!r.data||r.data.number!==n||typeof r.data.text!=='string'||!r.data.surah)throw new Error('Verset indisponible');
      return r.data;
    });
  }
  function loadVerse(){
    var n=1+Math.floor(Math.random()*6236);
    return fetchAyah(n,'quran-uthmani').then(function(ar){
      $('verseAr').textContent=ar.text;
      $('verseRef').textContent='Coran — '+ar.surah.englishName+' '+ar.surah.number+':'+ar.numberInSurah;
      $('verseStatus').textContent='Chargement de la traduction…';
      return fetchAyah(n,'fr.hamidullah').then(function(fr){
        $('verseFr').textContent=fr.text;
        $('verseStatus').textContent='Traduction du sens : Muhammad Hamidullah.';
      }).catch(function(){
        $('verseStatus').textContent='Traduction française momentanément indisponible.';
      });
    }).catch(function(){
      $('verseStatus').textContent='Verset indisponible. Vérifie ta connexion et recharge la page.';
    });
  }
  $('prIcon').innerHTML=ic('mosque');
  $('qrIcon').innerHTML=ic('book');
  $('goIcon').innerHTML=ic('sprout');
  renderPrayers();renderGoals();loadVerse();
})();
