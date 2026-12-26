/* Page Lecture & Loisirs : bibliothèque, objectifs, rythme de la semaine, journal et citations.
   Données : localStorage « lifeos-reading-v1 », au même format qu'avant (Accueil et Paramètres le lisent).
   Champs facultatifs ajoutés aux livres : r (note sur 5), ad (date d'ajout), cvid (couverture Open Library). */
(function(){
'use strict';
var KEY='lifeos-reading-v1',Y=String(new Date().getFullYear());
var ST={doing:'En cours',todo:'À lire',done:'Terminé'},ORD={doing:0,todo:1,done:2};
var motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
function calm(){return motion.matches}

var view={f:'all',q:'',sort:'status',nk:'j',allNotes:false};
var shownPct={},loadedCovers={},newBookId=null,newNoteId=null;

/* ---------- Données ---------- */
function seed(){
  var p={};[14,22,9,25,10,18,12].forEach(function(v,i){p[dk(i-6)]=v});
  return {nid:7,yg:12,pg:20,pages:p,
    books:[
      {id:1,t:'Atomic Habits',a:'James Clear',n:320,c:210,s:'doing',ad:dk(-20)},
      {id:2,t:'Le pouvoir du moment présent',a:'Eckhart Tolle',n:240,c:60,s:'doing',ad:dk(-12)},
      {id:3,t:'Dune',a:'Frank Herbert',n:700,c:0,s:'todo',ad:dk(-5)},
      {id:4,t:'Sapiens',a:'Yuval Noah Harari',n:512,c:512,s:'done',f:dk(-1),r:5,ad:dk(-60)}],
    notes:[
      {id:5,k:'j',t:'Le chapitre sur les petites habitudes m’a beaucoup inspiré.',s:'Atomic Habits',d:dk()},
      {id:6,k:'c',t:'Petit à petit, l’oiseau fait son nid.',s:'Proverbe',d:dk()}]};
}
function clampInt(v,lo,hi,def){v=parseInt(v,10);return isNaN(v)?def:Math.max(lo,Math.min(hi,v))}
function load(){
  var d=Store.getJSON(KEY);
  if(!d||typeof d!=='object'||!d.pages||typeof d.pages!=='object'||!Array.isArray(d.books)||!Array.isArray(d.notes))return null;
  d.yg=clampInt(d.yg,1,200,12);d.pg=clampInt(d.pg,5,500,20);
  var max=0;d.books.concat(d.notes).forEach(function(x){if(x&&x.id>max)max=x.id});
  if(!(d.nid>max))d.nid=max+1;
  return d;
}
function save(){Store.setJSON(KEY,S)}
var S=load()||seed();

function find(id){id=+id;for(var i=0;i<S.books.length;i++)if(S.books[i].id===id)return S.books[i];return null}
function today(){return S.pages[dk()]||0}
function logPages(n){if(n>0)S.pages[dk()]=today()+n}
function pct(b){return b.n>0?Math.round(b.c/b.n*100):0}
function plural(n,one,many){return n+' '+(n>1?many:one)}
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function hue(t){var h=0,i;for(i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%360;return h}
function doneCount(){return S.books.filter(function(b){return b.s==='done'&&b.f&&b.f.slice(0,4)===Y}).length}
function streak(){var i=today()>0?0:1,s=0;while((S.pages[dk(-i)]||0)>0){s++;i++}return s}
/* Deux images d'avance : laisse le navigateur peindre l'état de départ avant d'animer */
function later(fn){requestAnimationFrame(function(){requestAnimationFrame(fn)})}

/* Garde le statut, la page et la date de fin cohérents */
function norm(b){
  if(b.n>0)b.c=Math.min(b.c,b.n);
  if(b.s==='done'){if(b.n>0)b.c=b.n;if(!b.f)b.f=dk()}
  else{delete b.f;delete b.r;if(b.n>0&&b.c>=b.n){b.s='done';b.f=dk()}else if(b.c>0)b.s='doing'}
}

/* ---------- Couvertures ----------
   Seul l'identifiant de couverture ou l'ISBN est envoyé à Open Library, jamais les notes ni la progression. */
var SAMPLE_ISBN={'Atomic Habits|James Clear':'9780735211292','Le pouvoir du moment présent|Eckhart Tolle':'9782920987463','Dune|Frank Herbert':'9780441172719','Sapiens|Yuval Noah Harari':'9780062316097'};
function cleanISBN(v){var n=String(v||'').replace(/[\s-]/g,'').toUpperCase();return /^(?:\d{13}|\d{9}[\dX])$/.test(n)?n:''}
function bookISBN(b){return cleanISBN(Object.prototype.hasOwnProperty.call(b,'isbn')?b.isbn:SAMPLE_ISBN[b.t+'|'+b.a])}
function coverSrc(b){
  if(/^\d+$/.test(String(b.cvid||'')))return 'https://covers.openlibrary.org/b/id/'+b.cvid+'-M.jpg?default=false';
  var i=bookISBN(b);return i?'https://covers.openlibrary.org/b/isbn/'+i+'-M.jpg?default=false':'';
}
function coverMarkup(b){
  var src=coverSrc(b),ready=src&&loadedCovers[src];
  return '<div class="cv"><div class="book" style="--book:hsl('+hue(b.t)+',34%,36%)">'
    +'<span class="cover-fallback" aria-hidden="true"><span>'+esc(b.t)+'</span><small>'+esc(b.a||'')+'</small></span>'
    +(src?'<img alt="" decoding="async" referrerpolicy="no-referrer" data-cover="'+esc(src)+'"'+(ready?' class="ready" src="'+esc(src)+'"':'')+'>':'')
    +'</div></div>';
}
function loadCovers(){
  document.querySelectorAll('#bkL img[data-cover]:not(.ready)').forEach(function(img){
    var src=img.getAttribute('data-cover');
    img.onload=function(){if(img.naturalWidth>1){img.classList.add('ready');loadedCovers[src]=true}};
    img.onerror=function(){img.classList.remove('ready')};
    img.src=src;
  });
}

/* ---------- Petites animations ---------- */
function count(el,to,fmt){
  fmt=fmt||String;var from=el._v==null?0:el._v;el._v=to;cancelAnimationFrame(el._raf);
  if(calm()||from===to){el.textContent=fmt(to);return}
  var t0=null,dur=750;
  function step(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);
    el.textContent=fmt(Math.round(from+(to-from)*e));if(k<1)el._raf=requestAnimationFrame(step)}
  el._raf=requestAnimationFrame(step);
}
function pop(rect,text){
  if(calm()||!rect)return;
  var s=document.createElement('span');s.className='rd-pop';s.textContent=text;
  s.style.left=(rect.left+rect.width/2)+'px';s.style.top=(rect.top-6)+'px';
  document.body.appendChild(s);setTimeout(function(){s.remove()},950);
}
function confetti(){
  if(calm())return;
  var css=getComputedStyle(document.documentElement),cols=['--pri','--blue','--amber','--pri-soft'].map(function(v){return css.getPropertyValue(v).trim()||'#9c4935'});
  var box=document.createElement('div'),html='';box.className='rd-confetti';box.setAttribute('aria-hidden','true');
  for(var i=0;i<42;i++){
    html+='<i style="--x:'+(Math.random()*100).toFixed(1)+'vw;--dx:'+((Math.random()-.5)*160).toFixed(0)+'px;--r:'+(Math.random()*720-360).toFixed(0)+'deg;--t:'+(1.4+Math.random()*1.1).toFixed(2)+'s;--d:'+(Math.random()*.35).toFixed(2)+'s;--c:'+cols[i%cols.length]+';--w:'+(6+Math.random()*6).toFixed(0)+'px"></i>';
  }
  box.innerHTML=html;document.body.appendChild(box);setTimeout(function(){box.remove()},2900);
}
var toastT;
function toast(msg,undo){
  var t=$('toast');clearTimeout(toastT);
  t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button">Annuler</button>':'');
  if(undo)t.querySelector('button').onclick=function(){undo();hide()};
  t.classList.remove('show');void t.offsetWidth;t.classList.add('show');
  function hide(){t.classList.remove('show')}
  toastT=setTimeout(hide,undo?6000:3200);
}
function celebrateIf(wasDone,b,dayBefore){
  if(!wasDone&&b&&b.s==='done'){confetti();toast('Bravo ! Tu as terminé « '+b.t+' ».')}
  else if(dayBefore<S.pg&&today()>=S.pg){confetti();toast('Objectif du jour atteint : '+today()+' pages !')}
}

/* ---------- Bibliothèque ---------- */
var SORTS={
  status:function(a,b){return ORD[a.s]-ORD[b.s]||a.id-b.id},
  progress:function(a,b){return pct(b)-pct(a)||ORD[a.s]-ORD[b.s]||a.id-b.id},
  title:function(a,b){return a.t.localeCompare(b.t,'fr',{sensitivity:'base'})},
  recent:function(a,b){return b.id-a.id}
};
function matches(b){
  if(view.f!=='all'&&b.s!==view.f)return false;
  if(!view.q)return true;var q=fold(view.q);
  return fold(b.t).indexOf(q)>-1||fold(b.a).indexOf(q)>-1;
}
function stars(r){var s='';for(var i=1;i<=5;i++)s+='<i'+(i<=r?' class="on"':'')+'>★</i>';return '<span class="stars" role="img" aria-label="Note : '+r+' sur 5">'+s+'</span>'}
function bookCard(b,i,anim){
  var p=pct(b),bar=b.n>0&&b.s!=='todo',from=calm()?p:(shownPct[b.id]==null?0:shownPct[b.id]);
  return '<article class="bk'+(anim||b.id===newBookId?' enter':'')+'" data-s="'+b.s+'" style="--i:'+Math.min(i,12)+'" tabindex="0" role="button" data-id="'+b.id+'" aria-label="Modifier '+esc(b.t)+'">'
    +coverMarkup(b)
    +'<div class="t"><b>'+esc(b.t)+'</b><span class="a">'+esc(b.a||'Auteur inconnu')+'</span></div>'
    +(bar?'<div class="pr"><div class="bar"><i data-to="'+p+'" style="width:'+from+'%"></i></div><span class="pc">'+p+' %</span></div>':'')
    +'<div class="side"><span class="tag '+b.s+'">'+ST[b.s]+'</span>'
    +(bar&&b.s!=='done'?'<span class="pg">'+b.c+' / '+b.n+' p.</span>':'')
    +(b.s==='done'&&b.r?stars(b.r):'')
    +(b.s!=='done'?'<button type="button" class="go" data-add="10" aria-label="Ajouter 10 pages : '+esc(b.t)+'">+10 p.</button>':'')
    +'</div></article>';
}
function emptyMarkup(){
  var msg=view.q?'Aucun livre ne correspond à « '+esc(view.q)+' ».':{all:'Ta bibliothèque est vide. Ajoute ton premier livre !',doing:'Aucune lecture en cours pour le moment.',todo:'Ta liste « À lire » est vide.',done:'Aucun livre terminé pour l’instant.'}[view.f];
  return '<div class="rd-empty"><svg viewBox="0 0 64 48" fill="none" aria-hidden="true"><path d="M6 10c9-4 17-3 26 3 9-6 17-7 26-3v30c-9-4-17-3-26 2-9-5-17-6-26-2z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M32 13v29" stroke="currentColor" stroke-width="2"/></svg><p>'+msg+'</p>'
    +(view.q?'':'<button type="button" class="btn" data-new>Ajouter un livre</button>')+'</div>';
}
function renderBooks(anim){
  var counts={all:S.books.length,doing:0,todo:0,done:0};
  S.books.forEach(function(b){counts[b.s]=(counts[b.s]||0)+1});
  document.querySelectorAll('#bkF .chip').forEach(function(c){
    var on=c.dataset.f===view.f;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);
    c.querySelector('.n').textContent=counts[c.dataset.f];
  });
  var l=S.books.filter(matches).sort(SORTS[view.sort]||SORTS.status);
  $('bkL').innerHTML=l.length?l.map(function(b,i){return bookCard(b,i,anim)}).join(''):emptyMarkup();
  newBookId=null;
  loadCovers();
  later(function(){document.querySelectorAll('#bkL .bar i[data-to]').forEach(function(i){i.style.width=i.dataset.to+'%'})});
  l.forEach(function(b){shownPct[b.id]=pct(b)});
  $('bkDL').innerHTML=S.books.map(function(b){return '<option value="'+esc(b.t)+'">'}).join('');
  refreshStats();
}
$('bkF').onclick=function(e){var c=e.target.closest('.chip');if(!c||c.dataset.f===view.f)return;view.f=c.dataset.f;renderBooks(true)};
var qT;
$('bkQ').oninput=function(){var v=this.value.trim();clearTimeout(qT);qT=setTimeout(function(){if(v!==view.q){view.q=v;renderBooks(true)}},140)};
$('bkS').onchange=function(){view.sort=this.value;renderBooks(true)};
$('bkL').onclick=function(e){
  if(e.target.closest('[data-new]')){openBook(null);return}
  var row=e.target.closest('.bk');if(!row)return;
  var a=e.target.closest('[data-add]');
  if(a){addPages(+row.dataset.id,+a.dataset.add,a.getBoundingClientRect());return}
  openBook(row.dataset.id);
};
$('bkL').onkeydown=function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('bk')){e.preventDefault();openBook(e.target.dataset.id)}};
document.addEventListener('keydown',function(e){
  var tag=(document.activeElement&&document.activeElement.tagName)||'';
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(tag)&&!dlg.open){e.preventDefault();$('bkQ').focus()}
});

function addPages(id,n,rect){
  var b=find(id);if(!b||b.s==='done')return;
  var hadFocus=document.activeElement&&document.activeElement.hasAttribute('data-add');
  var before=b.c,dayBefore=today();
  b.c=b.n>0?Math.min(b.n,b.c+n):b.c+n;
  var gained=b.c-before;logPages(gained);
  if(b.s==='todo')b.s='doing';norm(b);save();
  renderBooks(false);renderGoals();renderWeek();
  if(hadFocus){var row=document.querySelector('#bkL .bk[data-id="'+id+'"]');var t=row&&(row.querySelector('[data-add]')||row);if(t)t.focus({preventScroll:true})}
  if(gained>0)pop(rect,'+'+gained+' p.');
  celebrateIf(false,b,dayBefore);
}

/* ---------- Fenêtre livre ---------- */
var dlg=$('dlgB'),editing=null,delArmed=false,olCtl=null,olDocs=[];
function syncRating(){$('fRw').hidden=$('fS').value!=='done'}
function openBook(id){
  var b=id!=null?find(id):null;editing=b?b.id:null;delArmed=false;
  $('bTt').textContent=b?'Modifier le livre':'Nouveau livre';
  $('fT').value=b?b.t:'';$('fA').value=b?(b.a||''):'';
  $('fISBN').value=b?bookISBN(b):'';$('fISBN').setCustomValidity('');$('fCv').value=b&&b.cvid?b.cvid:'';
  $('fN').value=b&&b.n?b.n:'';$('fC').value=b?b.c:0;$('fS').value=b?b.s:'todo';$('fR').value=b&&b.r?b.r:'0';syncRating();
  $('olQ').value='';$('olR').innerHTML='';$('olWrap').hidden=!!b;
  $('fDel').hidden=!b;$('fDel').textContent='Supprimer';
  dlg.showModal();(b?$('fT'):$('olQ')).focus();
}
$('addB').onclick=function(){openBook(null)};
$('fS').onchange=syncRating;
dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()});
dlg.addEventListener('close',function(){if(olCtl)olCtl.abort()});
$('fISBN').oninput=function(){this.setCustomValidity('');$('fCv').value=''};
$('fDel').onclick=function(){
  if(!delArmed){delArmed=true;this.textContent='Confirmer la suppression';return}
  var idx=-1;S.books.forEach(function(b,i){if(b.id===editing)idx=i});if(idx<0)return;
  var removed=S.books.splice(idx,1)[0];save();dlg.close();renderAll(false);
  toast('« '+removed.t+' » a été supprimé.',function(){S.books.splice(Math.min(idx,S.books.length),0,removed);save();renderAll(false)});
};
$('bf').onsubmit=function(e){
  e.preventDefault();
  var t=$('fT').value.trim();if(!t){$('fT').focus();$('fT').classList.add('rd-shake');setTimeout(function(){$('fT').classList.remove('rd-shake')},450);return}
  var raw=$('fISBN').value.trim(),isbn=cleanISBN(raw);
  if(raw&&!isbn){$('fISBN').setCustomValidity('Saisis un ISBN à 10 ou 13 caractères.');$('fISBN').reportValidity();return}
  var d={isbn:isbn,t:t,a:$('fA').value.trim(),n:clampInt($('fN').value,0,9999,0),c:clampInt($('fC').value,0,9999,0),s:$('fS').value};
  var r=clampInt($('fR').value,0,5,0),cv=$('fCv').value;
  if(d.s==='todo')d.c=0;
  var dayBefore=today(),b,wasDone;
  if(editing){
    b=find(editing);wasDone=b.s==='done';var oldC=b.c;
    Object.assign(b,d);if(cv)b.cvid=cv;else delete b.cvid;
    if(d.s==='done'&&r)b.r=r;else delete b.r;
    norm(b);if(d.c!==oldC)logPages(b.c-oldC);
    toast('Modifications enregistrées.');
  }else{
    d.id=S.nid++;d.ad=dk();if(cv)d.cvid=cv;if(d.s==='done'&&r)d.r=r;
    norm(d);S.books.push(d);b=d;wasDone=true;newBookId=d.id;
    toast('« '+t+' » a rejoint ta bibliothèque.');
  }
  save();dlg.close();renderBooks(false);renderGoals();renderWeek();
  celebrateIf(wasDone,b,dayBefore);
};

/* Recherche Open Library : seul le texte tapé est envoyé, et seulement au clic sur « Rechercher ». */
function olSearch(){
  var q=$('olQ').value.trim(),box=$('olR');
  if(q.length<2){box.innerHTML='<p class="meta">Tape au moins 2 caractères.</p>';return}
  if(olCtl)olCtl.abort();olCtl=window.AbortController?new AbortController():null;
  box.innerHTML='<p class="meta rd-loading"><span></span>Recherche sur Open Library…</p>';
  fetch('https://openlibrary.org/search.json?q='+encodeURIComponent(q)+'&limit=6&fields=title,author_name,isbn,number_of_pages_median,cover_i',olCtl?{signal:olCtl.signal}:{})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
    .then(function(data){
      olDocs=(data.docs||[]).filter(function(x){return x&&x.title});
      box.innerHTML=olDocs.length?olDocs.map(function(x,i){
        var a=(x.author_name||[]).slice(0,2).join(', ');
        return '<button type="button" data-ol="'+i+'" style="--i:'+i+'">'
          +(x.cover_i?'<img alt="" loading="lazy" referrerpolicy="no-referrer" src="https://covers.openlibrary.org/b/id/'+(+x.cover_i)+'-S.jpg">':'<span class="ph" aria-hidden="true"></span>')
          +'<span><b>'+esc(x.title)+'</b><small>'+esc(a||'Auteur inconnu')+(x.number_of_pages_median?' · '+(+x.number_of_pages_median)+' p.':'')+'</small></span></button>';
      }).join(''):'<p class="meta">Aucun résultat. Remplis les champs à la main.</p>';
    })
    .catch(function(err){if(err&&err.name==='AbortError')return;box.innerHTML='<p class="meta">Recherche impossible pour le moment. Remplis les champs à la main.</p>'});
}
function pickIsbn(list){list=list||[];var ten='';for(var i=0;i<list.length;i++){var c=cleanISBN(list[i]);if(c.length===13)return c;if(c&&!ten)ten=c}return ten}
$('olB').onclick=olSearch;
$('olQ').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();olSearch()}};
$('olR').onclick=function(e){
  var bt=e.target.closest('[data-ol]');if(!bt)return;var x=olDocs[+bt.dataset.ol];if(!x)return;
  $('fT').value=x.title.slice(0,80);$('fA').value=(x.author_name||[]).slice(0,2).join(', ').slice(0,60);
  $('fISBN').value=pickIsbn(x.isbn);$('fISBN').setCustomValidity('');$('fCv').value=x.cover_i?String(+x.cover_i):'';
  if(x.number_of_pages_median)$('fN').value=+x.number_of_pages_median;
  $('olR').innerHTML='<p class="meta rd-ok">✓ Champs remplis depuis Open Library. Vérifie, puis enregistre.</p>';
  $('fS').focus();
};

/* ---------- Objectifs de lecture ---------- */
function renderGoals(){
  var d=doneCount(),pg=today(),left=Math.max(0,S.yg-d);
  later(function(){
    $('yRing').style.setProperty('--p',Math.min(100,Math.round(d/S.yg*100)));
    $('pgBar').style.width=Math.min(100,Math.round(pg/S.pg*100))+'%';
  });
  count($('yTxt'),d,function(v){return v+'/'+S.yg});
  $('yLbl').textContent='Livres lus en '+Y;
  $('yHint').textContent=left?'Encore '+plural(left,'livre','livres')+' pour atteindre ton objectif.':'Objectif annuel atteint. Bravo !';
  $('ygV').textContent=S.yg;$('pgV').textContent=S.pg;
  $('pgTxt').textContent=pg+' / '+S.pg+' pages';
  $('pgBox').classList.toggle('hit',pg>=S.pg);$('yRing').classList.toggle('hit',d>=S.yg);
  refreshStats();
}
function step(k,d,lo,hi){S[k]=Math.max(lo,Math.min(hi,S[k]+d));save();renderGoals();renderWeek()}
$('ygM').onclick=function(){step('yg',-1,1,200)};$('ygP').onclick=function(){step('yg',1,1,200)};
$('pgM').onclick=function(){step('pg',-5,5,500)};$('pgP').onclick=function(){step('pg',5,5,500)};

/* ---------- Rythme de la semaine ---------- */
var wkKey='';
function renderWeek(){
  var days=[],max=S.pg,tot=0,i,box=$('wkC');
  for(i=6;i>=0;i--){
    var dt=new Date();dt.setDate(dt.getDate()-i);var v=S.pages[dk(-i)]||0;tot+=v;if(v>max)max=v;
    days.push({v:v,today:i===0,l:dt.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')});
  }
  if(wkKey!==dk()){
    wkKey=dk();
    box.innerHTML='<div class="rd-goal" aria-hidden="true"><span></span></div>'
      +days.map(function(d,j){return '<div class="c" style="--k:'+j+'"><span class="v"></span><span class="slot"><i></i></span><span class="d">'+esc(d.l)+'</span></div>'}).join('');
  }
  var cols=box.querySelectorAll('.c'),goal=box.querySelector('.rd-goal span');
  later(function(){
    days.forEach(function(d,j){var c=cols[j];
      c.classList.toggle('today',d.today);c.classList.toggle('on',d.v>0);c.classList.toggle('hit',d.v>=S.pg);
      c.querySelector('i').style.height=(d.v/max*100)+'%';c.querySelector('.v').textContent=d.v||'';c.title=plural(d.v,'page','pages');
    });
    goal.style.bottom=(S.pg/max*100)+'%';$('wkG').textContent='Objectif '+S.pg+' p.';
  });
  var hits=days.filter(function(d){return d.v>=S.pg}).length;
  $('wkTot').textContent=plural(tot,'page lue','pages lues')+' · '+Math.round(tot/7)+' par jour en moyenne · objectif atteint '+hits+'/7';
  box.setAttribute('aria-label','Pages lues ces 7 derniers jours : '+days.map(function(d){return d.l+' '+d.v}).join(', '));
}

/* ---------- Journal et citations ---------- */
function fmtDate(d){return d?d.slice(8)+'/'+d.slice(5,7):''}
function renderNotes(){
  var all=S.notes.filter(function(n){return n.k===view.nk}),l=view.allNotes?all:all.slice(0,5);
  var counts={j:0,c:0};S.notes.forEach(function(n){counts[n.k]=(counts[n.k]||0)+1});
  $('nL').innerHTML=l.length?l.map(function(n){
    return '<div class="rowi '+(n.k==='c'?'qt':'jr')+(n.id===newNoteId?' new':'')+'"><span class="tx">'+(n.k==='c'?'« '+esc(n.t)+' »':esc(n.t))
      +'<em>'+(n.s?esc(n.s)+' · ':'')+fmtDate(n.d)+'</em></span><button type="button" class="mini" data-id="'+n.id+'" aria-label="Supprimer cette note">×</button></div>';
  }).join(''):'<p class="empty">'+(view.nk==='c'?'Aucune citation pour le moment.':'Aucune note pour le moment.')+'</p>';
  newNoteId=null;
  var more=$('nMore');more.hidden=all.length<=5;more.textContent=view.allNotes?'Réduire':'Tout afficher ('+all.length+')';
  document.querySelectorAll('#nK .chip').forEach(function(c){var on=c.dataset.k===view.nk;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);c.querySelector('.n').textContent=counts[c.dataset.k]||0});
  $('nI').placeholder=view.nk==='c'?'Une citation qui t’a marqué…':'Ce que tu penses de ta lecture…';
}
$('nK').onclick=function(e){var c=e.target.closest('.chip');if(!c)return;view.nk=c.dataset.k;view.allNotes=false;renderNotes()};
$('nMore').onclick=function(){view.allNotes=!view.allNotes;renderNotes()};
$('nf').onsubmit=function(e){
  e.preventDefault();var t=$('nI').value.trim();if(!t)return;
  var n={id:S.nid++,k:view.nk,t:t,s:$('nS').value.trim(),d:dk()};
  S.notes.unshift(n);S.notes=S.notes.slice(0,100);newNoteId=n.id;save();
  $('nI').value='';$('nS').value='';renderNotes();toast(view.nk==='c'?'Citation ajoutée.':'Note ajoutée au journal.');
};
$('nL').onclick=function(e){
  var b=e.target.closest('.mini');if(!b)return;var id=+b.dataset.id,idx=-1;
  S.notes.forEach(function(n,i){if(n.id===id)idx=i});if(idx<0)return;
  var row=b.closest('.rowi'),removed;
  function drop(){removed=S.notes.splice(idx,1)[0];save();renderNotes();
    toast('Note supprimée.',function(){S.notes.splice(Math.min(idx,S.notes.length),0,removed);save();renderNotes()})}
  if(calm()||!row){drop();return}
  row.classList.add('out');setTimeout(drop,260);
};

/* ---------- Statistiques ---------- */
function refreshStats(){
  var s=streak();
  count($('sC'),S.books.filter(function(b){return b.s==='doing'}).length);
  count($('sF'),doneCount());
  count($('sP'),today(),function(v){return v+'/'+S.pg});
  count($('sS'),s);$('sSl').textContent=s>1?'jours d’affilée':'jour d’affilée';
}

function renderAll(anim){renderBooks(anim);renderGoals();renderWeek();renderNotes()}
/* Si les données changent dans un autre onglet (ou via Paramètres), la page se met à jour. */
window.addEventListener('storage',function(e){if(e.key===KEY||e.key===null){S=load()||seed();renderAll(false)}});
renderAll(true);
})();
