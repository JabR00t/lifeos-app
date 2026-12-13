/* Barre latérale : la page courante est lue dans <body data-page="...">.
   Remplace '#' par le fichier de la page quand elle existe (ex. 'productivity.html'). */
var NAV=[
  ['home','Accueil','../index.html','home'],
  ['book','Productivité & Études','productivity.html','productivity'],
  ['heart','Santé & Bien-être','health.html','health'],
  ['read','Lecture & Loisirs','reading.html','reading'],
  ['mosque','Spiritualité','spiritual.html','spiritual'],
  ['sprout','Développement personnel','personal-growth.html','growth']
];
document.getElementById('nav').innerHTML=NAV.map(function(n){
  var on=n[3]===document.body.dataset.page;
  return '<a href="'+n[2]+'" class="'+(on?'on':'')+'"'+(on?' aria-current="page"':'')+'>'+ic(n[0])+n[1]+'</a>';
}).join('');

/* Lien des préférences dans le pied de navigation. */
var settingsLabel=document.querySelector('aside .foot .set');
if(settingsLabel){var settingsLink=document.createElement('a');settingsLink.className='set';settingsLink.href='settings.html';settingsLink.innerHTML=settingsLabel.innerHTML;if(document.body.dataset.page==='settings')settingsLink.setAttribute('aria-current','page');settingsLabel.replaceWith(settingsLink)}
