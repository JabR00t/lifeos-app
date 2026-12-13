/* Citation du jour : proverbes usuels et pensées originales, sans API ni stockage.
   Le numéro de jour civil local permet une rotation stable, même au changement d'heure. */
(function(){
  var quotes=[
    ['Petit à petit, l’oiseau fait son nid.','Proverbe'],
    ['Un pas attentif vaut mieux qu’une course sans direction.','Pensée LifeOS'],
    ['Après la pluie, le beau temps.','Proverbe'],
    ['Ce que tu apprends aujourd’hui éclaire tes choix de demain.','Pensée LifeOS'],
    ['Il n’est jamais trop tard pour bien faire.','Proverbe'],
    ['Laisse une place à la curiosité dans chaque journée.','Pensée LifeOS'],
    ['Qui ne risque rien n’a rien.','Proverbe'],
    ['Apprendre, c’est aussi accepter de ne pas encore savoir.','Pensée LifeOS'],
    ['Mieux vaut tard que jamais.','Proverbe'],
    ['La régularité donne de la force aux petits efforts.','Pensée LifeOS'],
    ['L’union fait la force.','Proverbe'],
    ['Une page lue peut ouvrir une nouvelle perspective.','Pensée LifeOS'],
    ['Les petits ruisseaux font les grandes rivières.','Proverbe'],
    ['Le repos fait partie du chemin.','Pensée LifeOS'],
    ['La nuit porte conseil.','Proverbe'],
    ['Ne mesure pas tout ce que tu fais à sa vitesse.','Pensée LifeOS'],
    ['C’est en forgeant qu’on devient forgeron.','Proverbe'],
    ['Une question sincère est déjà un début de découverte.','Pensée LifeOS'],
    ['Tout vient à point à qui sait attendre.','Proverbe'],
    ['Revenir sur ses erreurs, c’est leur donner une utilité.','Pensée LifeOS'],
    ['L’habit ne fait pas le moine.','Proverbe'],
    ['Un objectif clair laisse de la place aux imprévus.','Pensée LifeOS'],
    ['Qui veut voyager loin ménage sa monture.','Proverbe'],
    ['Fais de la place à ce qui compte, avant de remplir ton agenda.','Pensée LifeOS'],
    ['Il faut battre le fer pendant qu’il est chaud.','Proverbe'],
    ['Chaque lecture est une invitation à regarder autrement.','Pensée LifeOS'],
    ['L’appétit vient en mangeant.','Proverbe'],
    ['Il y a des progrès que seul le temps rend visibles.','Pensée LifeOS'],
    ['On ne fait pas d’omelette sans casser des œufs.','Proverbe'],
    ['Prends le temps de comprendre avant de chercher à répondre.','Pensée LifeOS'],
    ['Une journée imparfaite peut tout de même être une journée utile.','Pensée LifeOS']
  ];
  function indexFor(day){var p=day.split('-'),n=Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000);return ((n%quotes.length)+quotes.length)%quotes.length}
  var last='';
  function render(){var day=dk();if(day===last)return;last=day;var q=quotes[indexFor(day)];$('dailyQuoteText').textContent=q[0];$('dailyQuoteSource').textContent=q[1];$('dailyQuoteDate').dateTime=day;$('dailyQuoteDate').textContent=day.slice(8)+'/'+day.slice(5,7)+'/'+day.slice(0,4)}
  render();
  document.addEventListener('visibilitychange',function(){if(!document.hidden)render()});
  setInterval(render,60000);
})();
