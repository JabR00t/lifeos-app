/* Productivité & Études : minuteur, tâches et calendrier locaux. */
(function(){
  var KEY='lifeos-prod-v1',DURATION={focus:1500,break:300};
  var PRIORITY={high:'Haute',normal:'Normale',low:'Basse'},ORDER={high:0,normal:1,low:2};
  var MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  function seed(){return {nid:1,tasks:[],events:[],sessions:{},timer:{mode:'focus',remaining:1500,end:0}}}
  function load(){var d=Store.getJSON(KEY);return d&&Array.isArray(d.tasks)&&Array.isArray(d.events)&&d.sessions&&d.timer&&DURATION[d.timer.mode]&&typeof d.timer.remaining==='number'&&typeof d.timer.end==='number'&&typeof d.nid==='number'?d:seed()}
  var S=load(),filter='all',taskEditing=null,eventEditing=null,taskArmed=false,eventArmed=false;
  var selected=dk(),month=new Date();month=new Date(month.getFullYear(),month.getMonth(),1);
  function save(){Store.setJSON(KEY,S)}
  function pad(n){return n<10?'0'+n:String(n)}
  function dateKey(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function validDate(k){if(!/^\d{4}-\d{2}-\d{2}$/.test(k))return false;var p=k.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);return dateKey(d)===k}
  function dateLabel(k){return k.slice(8)+' '+MONTHS[+k.slice(5,7)-1]+' '+k.slice(0,4)}
  function remaining(){return S.timer.end?Math.max(0,Math.ceil((S.timer.end-Date.now())/1000)):S.timer.remaining}
  function settle(){
    if(!S.timer.end||Date.now()<S.timer.end)return;
    var t=S.timer,mode=t.mode;
    if(mode==='focus'){var k=dateKey(new Date(t.end));S.sessions[k]=(S.sessions[k]||0)+1}
    mode=mode==='focus'?'break':'focus';S.timer={mode:mode,remaining:DURATION[mode],end:0};save();
  }
  function paintTimer(){
    settle();var t=S.timer,n=remaining(),total=DURATION[t.mode];
    $('timerText').textContent=pad(Math.floor(n/60))+':'+pad(n%60);
    $('timerLabel').textContent=t.end?(t.mode==='focus'?'Concentration en cours':'Pause en cours'):(n===total?'Prêt à commencer':'En pause');
    $('timerToggle').textContent=t.end?'Pause':n===total?'Démarrer':'Reprendre';
    $('timerBar').style.width=Math.max(0,Math.min(100,(total-n)/total*100))+'%';
    document.querySelectorAll('#timerModes [data-mode]').forEach(function(b){var on=b.dataset.mode===t.mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
    $('sessionStat').textContent=S.sessions[dk()]||0;
  }
  $('timerToggle').onclick=function(){settle();var t=S.timer;if(t.end){t.remaining=remaining();t.end=0}else t.end=Date.now()+t.remaining*1000;save();paintTimer()};
  $('timerReset').onclick=function(){settle();S.timer={mode:S.timer.mode,remaining:DURATION[S.timer.mode],end:0};save();paintTimer()};
  $('timerModes').onclick=function(e){var b=e.target.closest('[data-mode]');if(!b)return;settle();var m=b.dataset.mode;if(!DURATION[m]||m===S.timer.mode)return;S.timer={mode:m,remaining:DURATION[m],end:0};save();paintTimer()};
  function find(list,id){return list.filter(function(x){return x.id===id})[0]}
  function paintTasks(){
    var done=S.tasks.filter(function(t){return t.done}).length;
    $('taskStat').textContent=done+'/'+S.tasks.length;
    var list=S.tasks.filter(function(t){return filter==='all'||(filter==='done'?t.done:!t.done)}).sort(function(a,b){return Number(a.done)-Number(b.done)||ORDER[a.priority]-ORDER[b.priority]||b.id-a.id});
    $('taskList').innerHTML=list.length?list.map(function(t){return '<div class="task-row"><label><input type="checkbox" data-task="'+t.id+'"'+(t.done?' checked':'')+'><span class="task-text"><b>'+esc(t.name)+'</b><small class="'+t.priority+'">Priorité '+PRIORITY[t.priority].toLowerCase()+'</small></span></label><button type="button" class="mini" data-edit-task="'+t.id+'" aria-label="Modifier '+esc(t.name)+'">✎</button></div>'}).join(''):'<p class="empty">Aucune tâche ici.</p>';
    document.querySelectorAll('#taskFilters [data-filter]').forEach(function(b){var on=b.dataset.filter===filter;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  }
  $('taskFilters').onclick=function(e){var b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;paintTasks()}};
  var taskDialog=$('taskDialog');
  function openTask(id){var t=find(S.tasks,id);taskEditing=t?t.id:null;taskArmed=false;$('taskTitle').textContent=t?'Modifier la tâche':'Nouvelle tâche';$('taskName').value=t?t.name:'';$('taskPriority').value=t?t.priority:'normal';$('taskDelete').hidden=!t;$('taskDelete').textContent='Supprimer';taskDialog.showModal()}
  $('addTask').onclick=function(){openTask(null)};$('taskCancel').onclick=function(){taskDialog.close()};
  $('taskList').onclick=function(e){var b=e.target.closest('[data-edit-task]');if(b)openTask(+b.dataset.editTask)};
  $('taskList').onchange=function(e){var t=find(S.tasks,+e.target.dataset.task);if(t){t.done=e.target.checked;save();paintTasks()}};
  $('taskForm').onsubmit=function(e){e.preventDefault();var name=$('taskName').value.trim(),priority=$('taskPriority').value;if(!name||!PRIORITY[priority])return;var t=find(S.tasks,taskEditing);if(t){t.name=name;t.priority=priority}else S.tasks.push({id:S.nid++,name:name,priority:priority,done:false});save();taskDialog.close();paintTasks()};
  $('taskDelete').onclick=function(){if(taskEditing===null)return;if(!taskArmed){taskArmed=true;this.textContent='Confirmer ?';return}S.tasks=S.tasks.filter(function(t){return t.id!==taskEditing});save();taskDialog.close();paintTasks()};
  function eventRow(e,withDate){
    var overdue=e.type==='deadline'&&!e.done&&e.date<dk();
    var label=(withDate?dateLabel(e.date)+' · ':'')+(e.type==='deadline'?(e.done?'Terminée':overdue?'En retard':'Échéance'):'Événement');
    return '<div class="event-row'+(e.done?' done':'')+'">'+(e.type==='deadline'?'<input type="checkbox" class="event-check" data-done="'+e.id+'" aria-label="Marquer comme terminée : '+esc(e.name)+'"'+(e.done?' checked':'')+'>':'')+'<span class="event-info"><b>'+esc(e.name)+'</b><small'+(overdue?' class="overdue"':'')+'>'+label+'</small></span><button type="button" class="mini" data-edit-event="'+e.id+'" aria-label="Modifier '+esc(e.name)+'">✎</button></div>';
  }
  function paintCalendar(){
    var y=month.getFullYear(),m=month.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),today=dk(),out='',i,k,list,classes;
    $('monthLabel').textContent=MONTHS[m]+' '+y;
    for(i=0;i<first;i++)out+='<span aria-hidden="true"></span>';
    for(i=1;i<=n;i++){k=dateKey(new Date(y,m,i));list=S.events.filter(function(e){return e.date===k});classes='cal-day'+(k===today?' today':'')+(k===selected?' selected':'')+(list.length?' has-event':'')+(list.some(function(e){return e.type==='deadline'&&!e.done})?' has-deadline':'');out+='<button type="button" class="'+classes+'" data-date="'+k+'" aria-pressed="'+(k===selected)+'"'+(k===today?' aria-current="date"':'')+' aria-label="'+dateLabel(k)+', '+list.length+' événement(s)">'+i+'</button>'}
    $('calendarDays').innerHTML=out;$('selectedLabel').textContent=dateLabel(selected);
    list=S.events.filter(function(e){return e.date===selected});$('eventList').innerHTML=list.length?list.map(function(e){return eventRow(e,false)}).join(''):'<p class="empty">Aucun événement ce jour.</p>';
    var deadlines=S.events.filter(function(e){return e.type==='deadline'}).sort(function(a,b){return Number(a.done)-Number(b.done)||a.date.localeCompare(b.date)||a.id-b.id});
    $('deadlineStat').textContent=deadlines.filter(function(e){return !e.done}).length;
    $('deadlineList').innerHTML=deadlines.length?deadlines.map(function(e){return eventRow(e,true)}).join(''):'<p class="empty">Aucune échéance enregistrée.</p>';
  }
  function selectDate(k){selected=k;var p=k.split('-');month=new Date(+p[0],+p[1]-1,1);paintCalendar()}
  function moveMonth(n){var y=month.getFullYear(),m=month.getMonth()+n;var next=new Date(y,m,1);selectDate(dateKey(next))}
  $('prevMonth').onclick=function(){moveMonth(-1)};$('nextMonth').onclick=function(){moveMonth(1)};$('todayBtn').onclick=function(){selectDate(dk())};
  $('calendarDays').onclick=function(e){var b=e.target.closest('[data-date]');if(b&&validDate(b.dataset.date))selectDate(b.dataset.date)};
  var eventDialog=$('eventDialog');
  function openEvent(id,type){var e=find(S.events,id);eventEditing=e?e.id:null;eventArmed=false;$('eventTitle').textContent=e?'Modifier':type==='deadline'?'Nouvelle échéance':'Nouvel événement';$('eventName').value=e?e.name:'';$('eventDate').value=e?e.date:selected;$('eventType').value=e?e.type:type;$('eventDelete').hidden=!e;$('eventDelete').textContent='Supprimer';eventDialog.showModal()}
  $('addEvent').onclick=function(){openEvent(null,'event')};$('addDeadline').onclick=function(){openEvent(null,'deadline')};$('eventCancel').onclick=function(){eventDialog.close()};
  function editEvent(e){var b=e.target.closest('[data-edit-event]');if(b)openEvent(+b.dataset.editEvent,'event')}
  function doneEvent(e){var x=find(S.events,+e.target.dataset.done);if(x&&x.type==='deadline'){x.done=e.target.checked;save();paintCalendar()}}
  $('eventList').onclick=editEvent;$('deadlineList').onclick=editEvent;$('eventList').onchange=doneEvent;$('deadlineList').onchange=doneEvent;
  $('eventForm').onsubmit=function(e){e.preventDefault();var name=$('eventName').value.trim(),date=$('eventDate').value,type=$('eventType').value;if(!name||!validDate(date)||['event','deadline'].indexOf(type)===-1)return;var x=find(S.events,eventEditing);if(x){if(x.type!==type)x.done=false;x.name=name;x.date=date;x.type=type}else S.events.push({id:S.nid++,name:name,date:date,type:type,done:false});save();eventDialog.close();selectDate(date)};
  $('eventDelete').onclick=function(){if(eventEditing===null)return;if(!eventArmed){eventArmed=true;this.textContent='Confirmer ?';return}S.events=S.events.filter(function(e){return e.id!==eventEditing});save();eventDialog.close();paintCalendar()};
  $('focusIcon').innerHTML=ic('mind');$('taskIcon').innerHTML=ic('book');$('dateIcon').innerHTML=ic('cap');
  paintTimer();paintTasks();paintCalendar();setInterval(paintTimer,250);
  document.addEventListener('visibilitychange',function(){if(!document.hidden){paintTimer();paintCalendar()}});
})();
