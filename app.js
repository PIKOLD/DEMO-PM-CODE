(() => {
  'use strict';
  const cfg = window.PM_CONFIG;
  const { services, masters, groups, booking } = window.PM_CATALOG;
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const byId = id => services.find(s => s.id === id);
  const person = id => masters.find(m => m.id === id);
  const named = masters.filter(m => m.online);
  const html = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = (id='arr',cls='') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const money = n => n == null ? 'По запросу' : n.toLocaleString('ru-RU') + ' ₽';
  const ext = (href,label,cls='btn rose') => `<a class="${cls}" href="${html(href)}" target="_blank" rel="noopener noreferrer">${html(label)} ${icon('up')}</a>`;
  const option = (attr,label,sub='',symbol='arr') =>
    `<button class="option" ${attr}><span>${html(label)}${sub ? `<span class="sub">${html(sub)}</span>` : ''}</span>${icon(symbol,'row-arrow')}</button>`;
  const link = (attr,label) => `<button class="link" ${attr}>${html(label)} ${icon()}</button>`;
  const panel = $('#panel'), menu = $('#menu'), viewer = $('#viewer');
  const panelBody = $('#panel-body'), offer = $('#pm-offer');
  const unit = id => Object.values(byId(id).prices)[0];
  const duration = s => s.duration.replaceAll(' ', '\u00a0');
  const firstMaster = s => Object.keys(s.prices)[0];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const dialogs = [menu,panel,viewer,offer].filter(Boolean);
  const openDialog = () => dialogs.find(d => d.open);
  const top = $('#header');
  let motionOff=false, welcomeDone=false, welcomeTimer;
  function skipWelcome(){
    welcomeDone=true;
    clearTimeout(welcomeTimer);
  }
  try {
    motionOff = localStorage.getItem('pmcode:motion')==='off';
  } catch {}

  // Часы работы студии по Москве, независимо от часового пояса посетителя.
  function hours(){
    const h=Number(new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',hourCycle:'h23',hour:'2-digit'}).format(new Date()));
    const open=h>=10 && h<20;
    $('#status').classList.toggle('closed',!open);
    $('#status span').textContent=open?'Открыто сейчас · до 20:00':'Сейчас закрыто · откроемся в 10:00';
  }
  hours();
  setInterval(hours,60000);
  const hero = $('#heroImg');
  const mbar = $('#mbar');
  let tick=false;
  function scrollEffects(){
    const y=Math.max(0,scrollY);
    top.classList.toggle('scrolled',y>8);
    mbar.classList.toggle('show',y>240);
    mbar.inert=y<=240;
    top.classList.toggle('has-bar',y>240);
    hero.style.transform=motionOff||reduce.matches?'none':'translateY('+(-.06*Math.min(y,700))+'px)';
    tick=false;
  }
  addEventListener('scroll',()=>{
    if(!tick){tick=true;requestAnimationFrame(scrollEffects);}
  },{passive:true});
  function motion(){
    const toggle=$('.motion-key');
    root.classList.toggle('still',motionOff);
    toggle.setAttribute('aria-label',motionOff?'Включить анимацию':'Приостановить анимацию');
    toggle.setAttribute('aria-pressed',String(motionOff));
    scrollEffects();
  }
  motion();
  $('.motion-key').onclick=()=>{
    motionOff=!motionOff;
    try { localStorage.setItem('pmcode:motion',motionOff?'off':'on'); }catch{}
    motion();
  };
  reduce.addEventListener?.('change',motion);
  let reveal;
  if('IntersectionObserver' in window){
    reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if (entry.isIntersecting) {entry.target.classList.add('in');reveal.unobserve(entry.target);}
    }),{threshold:0,rootMargin:'0px 0px -20px 0px'});
    $$('section:not(.hero) :is(h2,figure,.cases,.fix-story,.nt-quote,.pr-card,.beauty-card,.fx-list li,.svc-photo,.map)').forEach(el=>reveal.observe(el));
    root.classList.add('animate');
  }

  // Один шаг кнопки «Назад» закрывает окно, сохраняя список и позицию.
  const stack=[];
  let currentScreen={};
  let switching=false, pendingBack=false;
  const inOverlay=()=>history.state?.pmDialog===true;
  function openScreen(dialog){
    if(dialog===panel||dialog===offer)skipWelcome();
    switching=true;
    for (const other of dialogs) if(other!==dialog && other.open) other.close();
    if(!dialog.open){
      if(!inOverlay() && !pendingBack) history.pushState({pmDialog:true},'',location.href);
      if(dialog!==offer) dialog.showModal();
    }
    switching=false;
  }
  function dismiss(){
    for(const d of dialogs) if(d.open)d.close();
  }
  function clearOverlayState(){
    if(inOverlay())history.replaceState(null,'',location.href);
  }
  if(panel.dataset.waiting&&panel.open)panel.close();
  clearOverlayState();
  if(openDialog())history.pushState({pmDialog:true},'',location.href);
  addEventListener('popstate',()=>{
    pendingBack=false;
    if(!inOverlay())dismiss();
  });
  for(const d of dialogs){
    d.addEventListener('close',()=>{
      if(d===panel && !panel.open) stack.length=0;
      if(d===menu) $('.burger').setAttribute('aria-expanded','false');
      if(!switching && !openDialog() && inOverlay() && !pendingBack){
        pendingBack=true; history.back();
      }
    });
    if(d===offer)continue;
    let outside=false;
    d.addEventListener('pointerdown',e=>{
      const r=d.getBoundingClientRect();
      outside=e.target===d && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom);
    });
    d.addEventListener('click',e=>{if(outside && e.target===d)d.close();outside=false;});
  }
  $('.burger').onclick=()=>{
    openScreen(menu); menu.scrollTop=0;
    $('.burger').setAttribute('aria-expanded','true');
  };
  matchMedia('(min-width:960px)').addEventListener?.('change',e=>{ if(e.matches && menu.open)menu.close(); });
  function jump(id,replace=false){
    const target=document.getElementById(id);
    if(!target)return;
    const modal=inOverlay();
    dismiss();
    if(location.hash!=='#'+id || modal)history[replace||modal?'replaceState':'pushState'](null,'','#'+id);
    if(target!==document.body){
      if(!target.matches('button,a[href],input,select,textarea'))target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    }else scrollTo(0,0);
  }
  function show(title,content,replace=false){
    if(!panel.open)stack.length=0;
    else if(!replace) stack.push({context:currentScreen,nodes:[...panelBody.childNodes],focus:document.activeElement,scroll:panel.scrollTop});
    currentScreen={selection:selected,area};
    panelBody.innerHTML='<h2 id="dialog-title" tabindex="-1">'+html(title)+'</h2>'+content;
    $('[data-back]').hidden=!stack.length;
    openScreen(panel);
    panel.scrollTop=0;
    $('#dialog-title').focus({preventScroll:true});
  }
  $('[data-back]').onclick=()=>{
    const last=stack.pop(); if(!last)return;
    currentScreen=last.context;
    selected=last.context.selection;
    area=last.context.area;
    panelBody.replaceChildren(...last.nodes);
    $('[data-back]').hidden=!stack.length;
    panel.scrollTop=last.scroll;last.focus?.focus({preventScroll:true});
  };
  let selected=null, group='', master='', previousGroup='pm';
  function remember(s,m,source) {
    selected = { service:s?.title || '', master:m && m!=='studio' ? person(m).name : '', source,
      example:s&&['pm','brow','other'].includes(s.group)?s.prices[m]:null };
  }
  function masterOptions(ids) {
    return ids.map(id=>`<option value="${id}">${html(person(id).name)}</option>`).join('');
  }
  const roles={yana:'Топ‑мастер',anna:'Бровист',studio:'Подбор мастера'};
  const pricePhotos={
    pm:['portrait','all'],correction:['brows-7','brows'],removal:['rm-5','rm'],
    brow:['lam-2','lam'],combo:['brows-8','brows'],other:['minitattoo','tattoo']
  };
  const onFile = (s,id) => !id || Object.hasOwn(s.prices,id);
  const availableName = id=>id==='studio'?'Через студию':person(id).name;
  function swapPhoto(key,cat){
    const frame=$('.svc-photo');
    const current=frame.querySelector('img.on');
    const btn=frame.querySelector('button');
    frame.dataset.wanted=key;
    if(current.dataset.k===key){btn.dataset.works=cat;return;}
    let img=frame.querySelector('img[data-k="'+key+'"]');
    if(!img){
      img=new Image();
      img.alt=''; img.dataset.k=key; img.decoding='async'; img.loading='lazy';
      frame.prepend(img);
    }
    const display=()=>{
      if(frame.dataset.wanted!==key)return;
      frame.querySelector('img.on')?.classList.remove('on');
      img.classList.add('on');
      btn.dataset.works=cat;
    };
    if(img.complete && img.naturalWidth) display();
    else {img.onload=display;img.src='img/'+key+'.jpg';}
  }
  const btnFilter=(type,id,active,label)=>'<button class="tab" data-'+type+'="'+id+'" aria-pressed="'+(id===active)+'">'+html(label)+'</button>';
  const chapterPhotos={
    pm:['brows','lips','liner'], correction:['brows','lips','liner'],
    removal:['rm'], brow:['tint','lam'], combo:['brows','liner','lips','tint','lam'], other:['tattoo']
  };
  const descriptionsByGroup={
    pm:'Брови, губы и межресничка',
    correction:'Форма и цвет',
    removal:'Лазер и ремувер',
    brow:'Окрашивание, ламинирование',
    combo:'Брови, веки и губы у Яны',
    other:'Пилинг за визит или курс'
  };
  const chapterTitle=(id,title)=>({
    pm:'Перманентный макияж',removal:'Удаление перманента',
    other:master?'Карбоновый пилинг':'Пилинг и мини-тату'
  }[id]||title);
  function priceRange(items){
    const sums=items.flatMap(s=>Object.keys(s.prices).filter(id=>!master||id===master)
      .map(id=>s.prices[id])).filter(n=>Number.isFinite(n));
    if(!sums.length)return 'По запросу';
    if(items[0].group==='combo')return money(unit('combo3'));
    return (new Set(sums).size>1?'от ':'')+money(Math.min(...sums));
  }

  function chapterCaption(id,items){
    if(id==='all')return new Intl.NumberFormat('ru-RU').format(items.length)+' '+({one:'услуга',few:'услуги',many:'услуг'}[new Intl.PluralRules('ru').select(items.length)]||'услуг');
    return descriptionsByGroup[id];
  }
  function examplePhotos(key){
    if(key==='other'&&master)return [];
    const cats=key==='combo'&&master?chapterPhotos.pm:chapterPhotos[key]||[];
    const ordered=[];
    for(const cat of cats) {
      const first=allShots.find(s=>s.cat===cat);
      if(first)ordered.push(first);
    }
    return ordered.concat(allShots.filter(s=>cats.includes(s.cat)&&!ordered.includes(s)));
  }
  function chapterActions(key) {
    const examples=examplePhotos(key);
    const labels={combo:'Работы по зонам',correction:'Результаты перманента',other:'Примеры мини-тату',removal:'Примеры удаления'};
    const photos=examples.length?'<button type="button" class="chapter-gallery" data-examples="'+key+'"><span class="chapter-samples" aria-hidden="true">'+
      examples.slice(0,3).map(o=>'<img src="'+miniature(o.src)+'" width="44" height="44" alt="" loading="lazy">').join('')+
      '</span><span>'+html(labels[key]||'Смотреть работы')+'</span>'+icon()+'</button>':'';
    let action='';
    if(key==='correction'||key==='removal')action=link('data-go="photo"','Оценка по фото');
    else if(key==='combo')action=link('data-go="calc"','Посчитать зоны');
    else if(key==='other'&&!photos)action=link('data-go="ask"','Спросить о пилинге');
    return photos||action?'<div class="chapter-links">'+photos+action+'</div>':'';
  }
  const findBlock=$('#price-finder'), term=$('#search-term'), searchButton=$('#search-prices');
  const searchAliases={
    powder:'пудра растушевка напыление пм перманентный макияж татуаж бровей',
    hair:'волоски волосковый техника пм перманентный макияж татуаж бровей',
    lips:'контур помада акварель губы пм татуаж перманентный макияж',
    eyes:'перманентный макияж глаз век веки межресничный контур пм татуаж ресницы',
    'fix-brows':'пм брови повторный визит', 'fix-lips':'пм губы повторный визит',
    'fix-eyes':'пм веки межресничка повторный визит',
    refresh:'рефреш обновить цвет повторный визит брови губы веки',
    repair:'чужая работа исправить старый татуаж пм перекрытие',
    laser:'лазер вывести татуаж старый пм',remover:'ремувер вывести татуаж старый пм',
    'brow-tint':'брови хна краска покрасить оформление форма',
    'brow-lift':'брови укладка лами', 'lash-lift':'ресницы лами изгиб', 'lash-tint':'ресницы покрасить',
    combo3:'комплекс три зоны межресничка перманент пудровые брови губы',
    'combo-lash':'комплекс оформление окрашивание ресницы',tattoo:'татуировка мини тату',
    peel:'пилинг карбоновый лицо','peel-course':'пилинг карбоновый лицо абонемент курс',consult:'консультация подбор мастер'
  };
  const cleanSearch=value=>value.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
  function priceMatch(){
    const text=cleanSearch(term.value).replace(/(\d)\s+(?=\d{3}\b)/g,'$1');
    const amount=text.match(/(?:^|\s)(?:до\s*)?(\d{3,6})(?=\s|$)/);
    const words=text.replace(amount?.[0]||'', ' ').split(' ').filter(w=>w&&!['до','за','руб','рублей','рубля','и','на','у'].includes(w));
    const stem=w=>w.match(/^(бров|ресниц|межреснич|волоск|рефреш|ламин|пудр|удален|напылени|губ|коррекц)/)?.[0]||w;
    return ({s,id})=>{
      const cost=s.prices[id];
      if(amount&&(cost==null||cost>Number(amount[1])))return false;
      const tags=cleanSearch([s.title,searchAliases[s.id],id==='studio'?'':person(id).name].join(' ')).split(' ');
      return words.every(w=>tags.some(t=>t.startsWith(stem(w))||w.length>=5&&t.startsWith(w.slice(0,-1))));
    };
  }
  function updateSearch(value,focus=false) {
    term.value=value;
    renderPrices();
    if(focus)term.focus({preventScroll:true});
  }
  function setSearch(open,focus=true){
    searchButton.setAttribute('aria-expanded',String(open));
    findBlock.hidden=!open;
    if(open){
      skipWelcome();
      track('search');
      term.focus({preventScroll:true});
      findBlock.scrollIntoView({block:'nearest',behavior:'instant'});
    }else{
      term.value='';
      if(focus){renderPrices();searchButton.focus({preventScroll:true});}
    }
  }
  searchButton.hidden=false;
  searchButton.onclick=()=>setSearch(findBlock.hidden);
  $('#search-leave').onclick=()=>term.value?updateSearch('',true):setSearch(false);
  term.addEventListener('input',()=>renderPrices());
  term.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault();
      if(term.value)updateSearch('',true);else setSearch(false);
    }
    if(e.key==='Enter'){
      e.preventDefault();term.blur();
      ($('#price-found .row .n')||$('#search-count')).scrollIntoView({block:'nearest'});
    }
  });
  $$('#search-examples button').forEach(b=>b.onclick=()=>updateSearch(b.dataset.suggest));
  function renderPrices(){
    const searching=!findBlock.hidden&&!!term.value.trim();
    const relevant=services.filter(s=>onFile(s,master));
    const options=groups.filter(g=>relevant.some(s=>s.group===g.id));
    if(group&&!options.some(g=>g.id===group)&&group!=='all')group=master?'all':'';
    const filters=master?[{id:'all',title:'Все услуги мастера'},...options]:options;
    $('#by-master').innerHTML=btnFilter('specialist','',''+master,'Все мастера')+named.map(m=>
      '<button class="tab" data-specialist="'+m.id+'" aria-pressed="'+(master===m.id)+'">'+html(m.name)+'<small>'+html(roles[m.id]||m.role)+'</small></button>').join('');
    const list=$('#price-list');
    const book=$('#groups');
    book.innerHTML=filters.map(g=>{
      const items=g.id==='all'?relevant:relevant.filter(s=>s.group===g.id);
      const active=g.id===group;
      const caption=chapterCaption(g.id,items);
      const cost=g.id==='all'?'':priceRange(items);
      const title=chapterTitle(g.id,g.title);
      return '<div class="chapter"><h3><button type="button" class="chapter-title" id="chapter-'+g.id+'" data-group="'+g.id+'" aria-expanded="'+active+'" aria-controls="chapter-body-'+g.id+'">'+
        '<span class="chapter-name">'+html(title)+'</span><span class="chapter-info"><span>'+html(caption)+'</span>'+
        (cost?'<span class="chapter-range">'+cost+'</span>':'')+'</span><i aria-hidden="true"></i></button></h3>'+
        '<div id="chapter-body-'+g.id+'" aria-labelledby="chapter-'+g.id+'" role="region"'+(active?'':' hidden')+'></div></div>';
    }).join('');
    const results=$('#price-found');
    book.hidden=searching;
    results.hidden=!searching;
    $('#search-examples').hidden=searching;
    $('#search-count').hidden=!searching;
    const slot=searching?results:$('#chapter-body-'+(group||filters[0].id));
    slot.append(list);
    const match=searching?priceMatch():null;
    const allRows=services.flatMap(s=>Object.keys(s.prices).map(id=>({s,id})));
    const rows=allRows.filter(item=>(!master||master===item.id)&&
      (searching?match(item):group==='all'||item.s.group===group));
    const other=searching&&!rows.length&&master&&allRows.some(match);
    $('#search-leave').setAttribute('aria-label',searching?'Очистить запрос':'Закрыть поиск');
    $('.price-tail').hidden=searching&&!rows.length;
    $('#search-count').textContent=searching?(rows.length?'Вариантов в прайсе — '+rows.length:other?
      'У выбранного мастера нет этой услуги. У других есть подходящие варианты.':
      'Совпадений нет. Попробуйте указать зону или спросите у мастера.'):'';
    const empty=searching&&!rows.length?(other?link('data-specialist=""','Показать у всех мастеров'):link('data-go="ask"','Спросить в студии')):'';
    let prev,prevService;
    list.innerHTML=empty+(!searching&&group&&group!=='all'?chapterActions(group):'')+rows.map(({s,id})=>{
      const head=!searching && group==='all' && prev!==s.group?'<h4 class="chapter-sub">'+html(chapterTitle(s.group,groups.find(g=>g.id===s.group).title))+'</h4>'+chapterActions(s.group):'';
      prev=s.group;
      const shared=!master&&Object.keys(s.prices).length>1;
      const title=shared?availableName(id):s.title;
      const stem=shared&&prevService!==s.id?'<div class="shared-title">'+html(s.title)+'</div>':'';
      const label=[shared?'':availableName(id).replace(' ','\u00a0'),!master&&id!=='studio'?roles[id]:'',duration(s)].filter(Boolean).join(' ·\u00a0');
      prevService=s.id;
      const price=money(s.prices[id]);
      const data='data-service="'+s.id+'" data-person="'+id+'" data-source="price"';
      const action=s.online?'<a href="'+html(s.links[id])+'" target="_blank" rel="noopener noreferrer" aria-label="Записаться · '+html(s.title)+' · '+html(availableName(id))+'">Записаться '+icon('up')+'</a>':
        '<button '+data+' aria-label="Уточнить · '+html(s.title)+'">Уточнить '+icon()+'</button>';
      return head+stem+'<div class="row'+(shared?' shared':'')+'"><button class="n" '+data+' aria-label="'+html(s.title)+' · '+html(availableName(id))+'"><b>'+html(title)+'</b><small>'+html(label)+'</small></button>'+
        '<div class="row-end"><button class="p" '+data+' aria-label="'+html(s.title)+' · '+price+' · '+html(availableName(id))+'">'+price+'</button>'+action+'</div></div>';
    }).join('');
    if(!searching&&group&&!motionOff&&!reduce.matches)list.animate?.(
      [{opacity:.4,transform:'translateY(-6px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
    const bookingLink=$('#master-book');
    bookingLink.href=master?person(master).booking:booking;
    bookingLink.textContent=master?'Записаться к мастеру':'Записаться онлайн';
    const section=searching?rows[0]?.s.group:group;
    const visual=section&&section!=='all'?section:master==='anna'?'brow':'pm';
    const key=visual==='other'&&master?(master==='anna'?'lam-2':'portrait'):pricePhotos[visual][0];
    const cat=visual==='other'&&master?(master==='anna'?'lam':'all'):pricePhotos[visual][1];
    swapPhoto(key,cat);
    const action=$('.svc-photo button');
    if(section&&section!=='all'&&examplePhotos(section).length)action.dataset.examples=section;
    else delete action.dataset.examples;
  }
  function prices(g,m='',scroll=true,keepSearch=false){
    if(!keepSearch&&!findBlock.hidden)setSearch(false,false);
    master=m;
    group=g==='all'&&!m?previousGroup:g;
    if(group)track('price');
    if(group&&group!=='all')previousGroup=group;
    remember(null,m,'price');
    renderPrices();
    if(scroll){
      jump(group&&group!=='all'?'chapter-'+group:'services');
    }
  }
  function toggleChapter(id){
    skipWelcome();
    const expanded=group!==id;
    prices(expanded?id:'',master,false);
    const button=$('#chapter-'+id);
    button.focus({preventScroll:true});
    const pos=button.getBoundingClientRect();
    if(pos.top<top.offsetHeight||pos.top>innerHeight*.34)
      button.scrollIntoView({block:'start',behavior:motionOff||reduce.matches?'instant':'smooth'});
  }
  const forWorks={
    powder:'brows',hair:'brows',lips:'lips',eyes:'liner',laser:'rm',remover:'rm',repair:'rm',
    'fix-brows':'brows','fix-eyes':'liner','fix-lips':'lips','brow-tint':'tint',
    'lash-lift':'lam','combo-lash':'lam',tattoo:'tattoo'
  };
  const descriptions={
    powder:'Мягкая растушёвка пигмента создаёт эффект подкрашенных бровей.',
    lips:'С мастером можно выбрать оттенок и обсудить, насколько заметным хотите видеть цвет.',
    eyes:'Мастер заполняет пигментом линию между ресницами.',
    consult:'Обсудите форму, оттенок и подходящую технику. Стоимость уточните у студии.',
    laser:'Если не уверены, подходит ли вам лазер, сначала покажите старый перманент мастеру.',
    remover:'Перед выбором способа удаления можно отправить фото мастеру.'
  };
  const areaFix={powder:'fix-brows',hair:'fix-brows',lips:'fix-lips',eyes:'fix-eyes'};
  function service(id,who='',source='price',replace=false) {
    const s=byId(id);
    if(!s)return;
    const ids=Object.keys(s.prices);
    const m=ids.includes(who)?who:ids[0];
    remember(s,m,source);
    if(!replace) track('service');
    const note=s.note||descriptions[id];
    const next=byId(areaFix[id]);
    const old=s.group==='removal'||id==='repair';
    const cat=forWorks[id];
    const works=shots.filter(x=>x.cat===cat).slice(0,3);
    let content=note?`<p>${html(note)}</p>`:'';
    if(ids.length>1) content+=`<label class="choose-master">Мастер<select id="detail-master">${masterOptions(ids)}</select></label>`;
    const specialist=m==='studio'?'Мастера подберёт администратор':person(m).name;
    content+=`<div class="mini-price"><span>${html(ids.length>1?s.duration||'Абонемент':specialist)}
      <span class="sub">${html(ids.length>1?roles[m]:[m!=='studio'&&roles[m],duration(s)].filter(Boolean).join(' · '))}</span></span>
      <strong class="amount">${money(s.prices[m])}</strong></div>`;
    if(next && m==='yana') content+=`<p class="hint">Если понадобится коррекция, она оплачивается отдельно — ${money(next.prices.yana)}.</p>`;
    if(id==='combo3' && saving()>0) content+=`<p class="hint">По отдельности у Яны — ${money(separate())}. Разница — ${money(saving())}.</p>`;
    content+=s.online?ext(s.links[m],'Выбрать время в YCLIENTS','btn book rose'):
      `<p class="hint">Дату и время согласуем в переписке.</p><button class="btn rose book" data-go="enquire">Связаться со студией ${icon()}</button>`;
    if(old)content+=link('data-go="photo"','Показать старый перманент');
    if(works.length)content+=`<button class="related-works" data-works="${cat}" data-origin="${id}" data-who="${m}">
      <span>${works.map(x=>`<img src="${miniature(x.src)}" width="50" height="50" alt="">`).join('')}</span>
      ${cat==='liner'?'Работы на веках':'Примеры работ'} ${icon()}</button>`;
    if(['pm','brow','other'].includes(s.group))content+=`<button class="deposit-link" data-offer="${html(source)}"><img src="img/preview/beauty-mini.webp" alt="" width="54" height="32">
      <span>BEAUTY депозит 5&nbsp;000&nbsp;₽<span class="sub">Для новых клиентов · до 50% стоимости</span></span>${icon()}</button>`;
    if(next||id==='combo3')content+=link('data-estimate="'+id+'"',id==='combo3'?'Сравнить с ценами по зонам':'Рассчитать вместе с другими зонами');
    if(s.online) content+=link('data-go="enquire"','Задать вопрос об услуге');
    show(s.title,content,replace);
    if(ids.length>1){
      const choice=$('#detail-master');
      choice.value=m;
      choice.onchange=()=>{service(id,choice.value,source,true);$('#detail-master').focus({preventScroll:true});};
    }
  }

  function team(){
    const bios={
      yana:'Перманент бровей, губ и век. Исправление старого перманента и удаление.',
      anna:'Оформление, окрашивание и ламинирование бровей. Ламинирование ресниц.'
    };
    $('#people').innerHTML=named.map((m,i)=>`<article class="mcard rv d${i+1}">
      <div class="mph" aria-hidden="true"><span>${html(m.name.split(' ').map(w=>w[0]).join(''))}</span></div>
      <div class="mtx"><small>${html(m.id==='yana'?'Топ-мастер · тренер':m.role)}</small>
        <h3>${html(m.name)}</h3><p>${html(bios[m.id]||m.role)}</p>
        <div class="ctas"><button class="btn sm ghost" data-master-list="${m.id}">Прайс мастера</button>${ext(m.booking,'Записаться','link')}</div>
      </div></article>`).join('');
    $$('#people .rv').forEach(el=>reveal?.observe(el));
  }
  const separate=()=>['powder','lips','eyes'].reduce((sum,id)=>sum+unit(id),0);
  const saving=()=>separate()-unit('combo3');
  // Предел по условиям карты. Пример не означает, что студия подтвердила списание.
  function depositMath(el,amount) {
    const actual=Number.isFinite(amount)&&amount>0;
    const sample=actual?[amount]:[unit('lash-lift'),unit('powder')].filter(v=>Number.isFinite(v)&&v>0);
    el.open=false;
    el.hidden=!sample.length;
    el.innerHTML='<summary>'+(actual?'Расчёт для '+money(amount):'Сколько можно оплатить картой?')+'</summary>'+
      '<div class="math-inside"><table aria-label="Пример расчёта при максимальном списании"><thead><tr><th>Цена</th><th>С карты</th><th>К оплате</th></tr></thead><tbody>'+
      sample.map(price=>{
        const max=Math.min(5000,Math.floor(price/2));
        return '<tr><th scope="row">'+money(price)+'</th><td>до&nbsp;'+money(max)+'</td><td>от&nbsp;'+money(price-max)+'</td></tr>';
      }).join('')+
      '</tbody></table><p>Пример при полном остатке карты. Студия подтвердит, можно ли применить депозит к вашей услуге и какую сумму списать.</p></div>';
  }
  $$('.deposit-math').forEach(el=>{
    depositMath(el,null);
    el.addEventListener('toggle',()=>{if(el.open)track('deposit_example');});
  });
  function specials(){
    const list=services.filter(s=>s.group==='combo');
    $('#bundles').hidden=!list.length;
    $('#combo-list').innerHTML=list.map(s=>{
      const who=firstMaster(s);
      const extra=s.id==='combo3'&&saving()>0 ? `<small class="difference">Вместо ${money(separate())} · экономия ${money(saving())}</small>`:'';
      return `<button class="row" data-service="${s.id}" data-source="combo">
      <span class="n"><b>${html(s.title)}</b><small>${html([availableName(who),duration(s)].filter(Boolean).join(' · '))}</small>${extra}</span>
      <span class="p">${money(s.prices[who])}</span>${icon()}</button>`;
    }).join('');
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
    const active=(window.PM_SPECIALS||[]).filter(p=>p.active&&(!p.start||p.start<=today)&&(!p.end||p.end>=today));
    $('#special-list').innerHTML=active.map((p,i)=>`<article><h3>${html(p.title)}</h3><p>${html(p.text)}</p>${link(p.action==='contact'?'data-special="'+i+'"':groups.some(g=>g.id===p.group)?'data-group="'+p.group+'"':'data-go="ask"',p.button||'Уточнить условия')}</article>`).join('');
    $$('[data-special]').forEach(b=>b.onclick=()=>{
      const p=active[Number(b.dataset.special)];
      selected={service:p.title,master:'',source:'specials'};
      contact(false,true);
    });
    const gift=active.find(p=>p.group==='removal');
    if(gift){
      $('#removal-gift b').textContent=gift.title;
      $('#removal-gift div span').textContent=gift.text;
    }
    $('#removal-gift').hidden=!gift;
  }

  // Расчёт использует ту же цену, что и строка мастера. Акции не складываются.
  let technique='powder', calcChoice;
  function estimateFrom(id){
    const all=id==='combo3';
    const brows=['hair','powder'].includes(id);
    technique=id==='hair'?'hair':'powder';
    for(const input of $$('.zone input'))input.checked=all||input.value===(brows?'brows':id);
    for(const button of $$('[data-tech]'))button.setAttribute('aria-pressed',String(technique===button.dataset.tech));
    calculator();
    track('estimate');
    jump('calc');
  }
  function visitLength(ids,bundle){
    if(!ids.length)return '';
    if(bundle)return 'Длительность · '+duration(byId('combo3'));
    if(ids.length===1)return 'Длительность · '+duration(byId(ids[0]));
    const values=ids.map(id=>{
      const t=byId(id).duration;
      return 60*Number(t.match(/(\d+)\s*ч/)?.[1]||0)+Number(t.match(/(\d+)\s*мин/)?.[1]||0);
    });
    if(values.some(n=>!n))return '';
    const mins=values.reduce((a,b)=>a+b,0);
    return 'По отдельности · '+[mins>=60?Math.floor(mins/60)+' ч':'',mins%60?mins%60+' мин':''].filter(Boolean).join(' ');
  }
  function calculator(){
    const ids=$$('.zone input:checked').map(b=>b.value==='brows'?technique:b.value);
    const sum=ids.reduce((total,id)=>total+unit(id),0);
    const allThree=ids.length===3 && ids.includes('powder') && saving()>0;
    const target=allThree?'combo3':ids[0];
    const title={powder:'Пудровые брови',hair:'Волосковая техника',lips:'Губы',eyes:'Межресничка'};
    $('#browTech').textContent=technique==='hair'?'Волосковая техника':'Пудровое напыление';
    $('.zone .pr').textContent=money(unit(technique));
    $('.sum .lbl').textContent=allThree?'Комплекс у Яны':ids.length?'Первый визит':'Выберите зоны';
    const length=visitLength(ids,allThree);
    $('#calc-duration').textContent=length;
    $('#calc-duration').hidden=!length;
    const total=$('#total');
    const was=total.textContent;
    total.textContent=money(allThree?unit('combo3'):sum);
    if(was&&was!==total.textContent&&!reduce.matches&&!motionOff)total.animate?.(
      [{transform:'translateY(6px)',opacity:.65},{transform:'none',opacity:1}],
      {duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
    $('#lines').innerHTML=ids.map(id=>`<li><span>${title[id]}</span><span>${money(unit(id))}</span></li>`).join('');
    if(allThree&&!$('#combo').classList.contains('on'))track('bundle');
    $('#combo').classList.toggle('on',allThree);
    $('#combo').innerHTML=allThree?`Брови, веки и губы<b>Экономия ${money(saving())}</b><span class="save">По отдельности — ${money(sum)}</span>`:'';
    const corrections=ids.map(id=>unit(areaFix[id]));
    $('#extra').innerHTML=ids.includes('hair')?'Волосковая техника рассчитывается отдельно. Возможность объединить процедуры уточним у мастера.':
      ids.length?`<span>Коррекция при необходимости — ${money(corrections.reduce((a,b)=>a+b,0))}${ids.length>1?' за '+ids.length+' зоны':''}.</span><span>${ids.length===1?'Обновление через 12–16 мес. — '+money(unit('refresh'))+'.':'Стоимость обновления нескольких зон уточните у мастера.'}</span>`:'Укажите, какие процедуры вас интересуют.';
    const action=$('#calc-book');
    if(!ids.length){action.innerHTML='';calcChoice=null;return;}
    const s=byId(target);
    calcChoice={service:allThree?s.title:ids.length===1?s.title:ids.map(id=>title[id]).join(', '),master:ids.includes('hair')?'':person('yana').name,source:'calculator',example:ids.length===1?sum:null};
    action.innerHTML=ids.length===1&&s.online?ext(s.booking,'Выбрать время','btn rose'):
      `<button class="btn rose" data-go="calcAsk">${allThree?'Запросить комплекс':'Обсудить со студией'} ${icon()}</button>`;
    if(!allThree) action.innerHTML+=link('data-offer="calculator"','Условия BEAUTY депозита');
  }
  $('.zones').onchange=calculator;
  $$('[data-tech]').forEach(b=>b.onclick=()=>{
    technique=b.dataset.tech;
    $$('[data-tech]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    $('.zone input').checked=true;
    calculator();
  });

  const areas={brows:['Брови','бровей','brows-5'],lips:['Губы','губ','lips-9'],eyes:['Веки и ресницы','век','lam-2']};
  let area='';
  function progress(n){
    const names=['Зона','Задача','Выбор'];
    const stages=names.map((name,i)=>'<span'+(n===i?' aria-current="step"':'')+'>'+html(name)+'</span>').join('<i aria-hidden="true"></i>');
    panelBody.insertAdjacentHTML('afterbegin','<div class="pick-road">'+stages+'</div>');
  }
  function pickResult(id,title,note,source='quiz'){
    const s=byId(id),m=firstMaster(s);
    return '<button class="option pick-result" data-service="'+id+'" data-source="'+source+'"><span><b>'+html(title)+'</b><small class="sub">'+
      html(note)+'</small></span><span class="pick-cost">'+money(s.prices[m])+'<small class="sub">'+html(duration(s))+'</small></span>'+icon('arr','row-arrow')+'</button>';
  }
  function quiz(step='start'){
    const start=link('data-go="quiz"','Начать заново');
    if(step==='start'){
      area='';
      track('quiz');
      const pick=(id,note)=>'<button class="option pick-area" data-choice="'+id+'">'+
        '<img src="'+miniature(areas[id][2])+'" width="70" height="56" alt=""><span>'+areas[id][0]+'<span class="sub">'+note+'</span></span>'+icon('arr','row-arrow')+'</button>';
      show('Что хотите подчеркнуть?',pick('brows','Форма, объём или цвет')+pick('lips','Оттенок и контур')+pick('eyes','Линия ресниц, изгиб или цвет')+
        option('data-go="calc"','Сразу несколько зон','Сравнить цены по отдельности и вместе')+
        link('data-go="firstVisit"','Как проходит первый визит'));
      progress(0);
    }else if(Object.hasOwn(areas,step)){
      area=step;
      const without=area==='lips'?'':option('data-choice="styling"',area==='brows'?'Только оформление бровей':'Только ресницы','Без перманента');
      show('Что вас интересует?',option('data-choice="new"','Первый перманент '+areas[area][1],area==='eyes'?'Межресничка или стрелка':'Подобрать естественный эффект')+
        without+option('data-go="repeat" data-zone="'+area+'"','Коррекция или обновление','Уже делали перманент в PM CODE')+
        option('data-go="photo" data-zone="'+area+'"','Исправить старый перманент','Показать работу мастеру по фото')+start);
      progress(1);
    }else if(step==='new'||step==='styling'){
      if(area==='lips'){service('lips','','quiz');return;}
      const styling=step==='styling';
      const brow=area==='brows';
      const browStyling=pickResult('brow-tint','Окрашивание','Форма и цвет, хна или краска')+
        pickResult('brow-lift','Ламинирование','Уложить свои волоски');
      const lashes=pickResult('lash-lift','Ламинирование','Придать ресницам изгиб')+
        pickResult('lash-tint','Окрашивание','Сделать ресницы темнее');
      const choices=brow?(styling?browStyling:pickResult('powder','Пудровые брови','Мягкая растушёвка')+
        pickResult('hair','Волосковая техника','Отдельные тонкие штрихи')+
        '<h3 class="pick-alt">Без перманента</h3>'+browStyling):
        styling?lashes:pickResult('eyes','Межресничка','Подчеркнуть линию ресниц')+
        option('data-go="arrow"','Стрелка','Форму и цену уточнит мастер')+'<h3 class="pick-alt">Без перманента</h3>'+lashes;
      show(styling?(brow?'Оформление бровей':'Уход за ресницами'):'Какой эффект ближе?',choices+start);
      progress(2);
    }
  }
  function repeat(zone){
    track('repeat');
    const fix=areas[zone]?'fix-'+zone:'';
    const prompt=fix?pickResult(fix,byId(fix).title,'У Яны Тихомировой','repeat'):
      option('data-group="correction"','Коррекция перманента','Выбрать зону и время');
    show('Повторный визит',prompt+
      option('data-service="refresh" data-source="repeat"','Обновление цвета','Через 12–16 месяцев после визита в PM CODE')+
      option('data-group="brow"','Брови и ресницы')+
      `<a class="option" href="./care/">Уход после процедуры ${icon('arr','row-arrow')}</a>`+
      ext(booking,'Записаться онлайн','btn book rose'));
  }
  function firstVisit(){
    track('visit');
    show('Первый визит в PM CODE',
      '<ol class="visit-steps"><li><b>До записи</b><p>Выберите зону и посмотрите работы. Если остался старый перманент, сначала покажите его мастеру.</p>'+link('data-go="photo"','Получить оценку по фото')+'</li>'+
      '<li><b>В студии</b><p>Обсудите форму и оттенок. Покажите понравившийся пример и уточните, что можно повторить в вашем случае.</p>'+link('data-go="route"','Как добраться')+'</li>'+
      '<li><b>После процедуры</b><p>Выберите зону и дату визита, чтобы открыть свою памятку по уходу. Если понадобится коррекция, её стоимость указана отдельно.</p><a class="link" href="./care/">Открыть памятку '+icon()+'</a></li></ol>'+
      '<button class="btn rose" data-go="quiz">Подобрать услугу '+icon()+'</button>'+link('data-service="consult" data-source="quiz"','Обсудить с мастером'));
  }
  function contact(photo=false,context=false,zone='') {
    const areaName=areas[zone]?.[1]||'';
    if(photo) track('photo');
    const topic=context ? [selected?.service,selected?.master].filter(Boolean).join(' · ') : '';
    const msg=context&&selected?.source==='specials'?'Здравствуйте! Подскажите, пожалуйста, действует ли предложение «'+selected.service+'» и какие у него условия?':photo?'Здравствуйте! Хочу показать старый перманент'+(areaName?' '+areaName:'')+' и узнать, как его можно исправить. Прикреплю фото.':
      topic?'Здравствуйте! Интересует услуга в PM CODE. '+topic+'. Подскажите, пожалуйста, детали и свободное время.':'Здравствуйте! У меня вопрос о процедурах в PM CODE.';
    const draft=url=>url+'?text='+encodeURIComponent(msg);
    const note=photo?'Сфотографируйте '+({brows:'брови',eyes:'веки',lips:'губы'}[zone]||'зону')+' прямо, при дневном свете, без макияжа и фильтров. Прикрепите фото в чате со студией и напишите, что хотите изменить.':
      topic||'Выберите, как вам удобнее связаться со студией.';
    show(photo?'Оценка по фото':'Связаться со студией',`<p>${html(note)}</p>`+
      (cfg.whatsapp?ext(draft(cfg.whatsapp),'Написать в WhatsApp'):'')+
      (cfg.telegram?ext(draft(cfg.telegram),'Написать в Telegram','link'):'')+
      ext(cfg.vk,'Написать ВКонтакте','link')+
      (photo ? link('data-service="consult"','Записаться на консультацию') : phoneLink()));
  }
  const phoneLink=()=>cfg.phone?`<a class="link" href="tel:${cfg.phone}">Позвонить в студию</a>`:ext(cfg.about,'Телефон студии в YCLIENTS','link');
  function route(){
    track('route');
    const fragment=$('#visit').content.cloneNode(true);
    fragment.querySelector('strong').textContent=cfg.address.replace(', ',',\n').replace('2 этаж','2\u00a0этаж');
    fragment.querySelector('[data-route]').href=cfg.route;
    fragment.querySelector('[data-walk]').href=cfg.walk;
    fragment.querySelector('[data-phone]').outerHTML=phoneLink();
    const host=document.createElement('div');
    host.append(fragment);
    show('Как добраться',host.innerHTML);
  }
  function taxi(){
    if(!panel.open)track('route');
    show('На такси в студию',
      '<p class="visit-address"><strong>'+html(cfg.address)+'</strong></p>'+
      '<p>Скопируйте адрес и вставьте его в поле «Куда» в приложении такси.</p>'+
      '<button class="option" data-copy>Скопировать адрес '+icon('copy','row-arrow')+'</button>'+
      ext('https://taxi.yandex.ru/order/','Открыть Яндекс Go')+
      ext(cfg.route,'Посмотреть маршрут','link'));
  }
  async function copyAddress(b) {
    try {
      await navigator.clipboard.writeText(cfg.address);
      if(panel.open) b.textContent='Адрес скопирован';
      else { $('#feedback').textContent='Адрес скопирован'; setTimeout(()=>$('#feedback').textContent='',2600); }
    } catch {
      window.prompt('Скопируйте адрес студии',cfg.address);
    }
  }
  // Gallery categories follow the original studio materials. Each album links back to its own prices.
  const miniature=src=>'img/thumb/'+src+'.webp';
  const thumbnail=src=>'img/preview/'+src+'.webp';
  // У сетки две колонки на телефоне и четыре на компьютере.
  const tileSizes='(min-width:1212px) 285px, (min-width:760px) calc(25vw - 18.5px), calc(50vw - 21px)';
  const albums=[
    ['brows','Брови','brows',[5,8,1,7,10,3,6,2,4,9],'pm'],
    ['lips','Губы','lips',[6,2,5,8,4,9,7,3],'pm'],
    ['liner','Веки','liner',[4,2,1,5,6,3],'pm'],
    ['lam','Ламинирование ресниц','lam',[2,1,3],'brow'],
    ['tint','Окрашивание бровей','lam',[4,5,6],'brow'],
    ['rm','Удаление','rm',[5,1,2,4,3],'removal'],
    ['tattoo','Мини-тату','minitattoo',[0,2],'other']
  ];
  const shots=albums.flatMap(([cat,title,prefix,nums,price])=>nums.map((n,i)=>({
    cat,title,price,src:prefix+(n?'-'+n:''),alt:title+' · работа PM CODE '+(i+1)
  })));
  const albumService={lips:'lips',lam:'lash-lift',tint:'brow-tint',tattoo:'tattoo'};
  let galleryOrigin=null;
  function priceAction(button,cat,group){
    for(const key of ['service','group','person','source','go'])delete button.dataset[key];
    const origin=galleryOrigin&&galleryOrigin.album===cat?galleryOrigin:null;
    const serviceId=origin?.id||albumService[cat];
    if(serviceId){
      button.dataset.service=serviceId;
      if(origin?.master)button.dataset.person=origin.master;
      button.dataset.source='works';
      button.firstChild.textContent=origin?'К выбранной услуге ':'Стоимость и запись ';
    }else if(cat==='liner'){
      button.dataset.go='lidPrices';
      button.firstChild.textContent='Варианты для век ';
    }else if(cat==='brows'){
      button.dataset.go='browPrices';
      button.firstChild.textContent='Цены на брови ';
    }else{
      button.dataset.group=group;
      button.firstChild.textContent=cat==='rm'?'Цены на удаление ':'Посмотреть цены ';
    }
  }
  function lidPrices(){
    const entry=id=>option('data-service="'+id+'" data-source="works"',byId(id).title,money(unit(id))+' · Яна Тихомирова');
    show('Перманент век','<p>В галерее есть примеры стрелок. Межресничка подчёркивает саму линию роста ресниц. Если хотите стрелку, обсудите форму и цену с мастером.</p>'+
      entry('eyes')+entry('fix-eyes')+link('data-go="arrow"','Спросить о стрелке'));
  }
  function browPrices(){
    const entries=['powder','hair','brow-tint','fix-brows'];
    show('Брови',entries.map(id=>{
      const s=byId(id);
      return option('data-service="'+id+'" data-source="works"',s.title,money(unit(id))+' · '+availableName(firstMaster(s)));
    }).join('')+link('data-go="photo" data-zone="brows"','Исправить старый перманент'));
  }
  const first=['brows-7','lips-9','lam-2','rm-5','brows-10','lips-8','lam-6','liner-4','brows-8','minitattoo-2'];
  const allShots=[...first.map(src=>shots.find(s=>s.src===src)),...shots.filter(s=>!first.includes(s.src))];
  const wide=['brows-7','liner-4','lips-6','brows-1','liner-2','lips-2','brows-3'];
  let current='all',album=[],light=[],index=0;
  function displayWorks(key,full=false,origin=null){
    if(!full)galleryOrigin=origin;
    current=key;
    const items=[{id:'all',title:'Все'},...albums.map(([id,title])=>({id,title}))];
    const filters=$('.filters');
    if(!filters.children.length) filters.innerHTML=items.map(item=>btnFilter('album',item.id,current,item.title)).join('');
    $$('[data-album]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.album===current)));
    const all=key==='all';
    album=all?allShots:shots.filter(s=>s.cat===key);
    const grid=$('#grid');
    grid.classList.toggle('filtered',!all);
    const from=full&&all?first.length:0;
    if(!from){
      grid.querySelectorAll('.gi:not(.in)').forEach(el=>reveal?.unobserve(el));
      grid.replaceChildren();
    }
    const limit=all&&!full?first.length:album.length;
    const labels={lam:'Ресницы',tint:'Окрашивание',rm:'Удаление'};
    grid.insertAdjacentHTML('beforeend',album.slice(from,limit).map((s,n)=>{
      const i=from+n;
      const large=all&&wide.includes(s.src);
      const pixels=s.src==='rm-5'?480:360;
      const sources=large?
        thumbnail(s.src)+' '+pixels+'w, img/'+s.src+'.jpg '+(/^(brows|liner)-[1-3]$/.test(s.src)?1024:s.src==='lips-6'?1000:800)+'w':
        miniature(s.src)+' 192w, '+thumbnail(s.src)+' '+pixels+'w';
      return `<button class="gi rv d${i%3}${large?' wide':''}" data-frame="${i}" data-key="${s.src}" aria-label="Увеличить фото · ${s.alt}">
        <img src="${thumbnail(s.src)}" srcset="${sources}" sizes="${large?'(max-width:759px) 94vw, (max-width:1211px) 48vw, 590px':tileSizes}" width="360" height="360" alt="${s.alt}" decoding="async" loading="lazy">
        <span>${labels[s.cat]||s.title}</span></button>`;
    }).join(''));
    $$('#grid .rv:not(.in)').forEach(el=>reveal?.observe(el));
    $('#more').hidden=!all||full;
    $('#more').textContent='Все работы · '+shots.length;
    priceAction($('#album-price'),current,all?'pm':album[0].price);
    if(full)$('[data-frame="'+from+'"]')?.focus({preventScroll:true});
  }
  $('#more').onclick=()=>displayWorks('all',true);
  const removalShots=shots.filter(s=>s.cat==='rm');
  let caseNo=0;
  function changeCase(step){
    caseNo=(caseNo+step+removalShots.length)%removalShots.length;
    const s=removalShots[caseNo], img=$('.case-image img');
    $('.case-image').dataset.photo=s.src;
    img.alt=s.alt;
    img.src='img/'+s.src+'.jpg';
    if(!motionOff&&!reduce.matches)img.animate?.([{opacity:.5},{opacity:1}],{duration:410});
    $('#case-index').textContent='0'+(caseNo+1)+' / 0'+removalShots.length;
  }
  let copyTimeout;
  const exampleLink=shot=>{
    const base=location.protocol==='https:'?new URL('./',location.href).href:'https://pikold.github.io/DEMO-PM-CODE/';
    return base+'#work-'+shot.src;
  };
  function clearCopy(){
    clearTimeout(copyTimeout);
    $('#work-notice').hidden=true;
    $('#work-link').hidden=true;
  }
  $('#work-copy').onclick=async()=>{
    const shot=light[index];
    if(!shot)return;
    const value=exampleLink(shot);
    clearCopy();
    let ok=false;
    try{await navigator.clipboard.writeText(value);ok=true;}catch{}
    if(!viewer.open||shot!==light[index])return;
    const notice=$('#work-notice');
    notice.textContent=ok?'Ссылка на работу скопирована':'Скопируйте ссылку на работу';
    notice.hidden=false;
    if(ok){
      track('work_copy');
      copyTimeout=setTimeout(clearCopy,2450);
    }else{
      const input=$('#work-link');
      input.value=value;input.hidden=false;
      input.focus({preventScroll:true});input.select();
    }
  };
  $('#work-link').onclick=e=>e.currentTarget.select();
  viewer.addEventListener('close',clearCopy);
  function linkWork(s){
    clearCopy();
    const chat=$('#work-ask');
    if(!cfg.whatsapp)return;
    const start=s.cat==='rm'?'Хочу уточнить, подойдёт ли мне удаление. Вот пример из вашей галереи':
      'Мне понравилась эта работа PM CODE. Можно обсудить похожий результат?';
    chat.href=cfg.whatsapp+'?text='+encodeURIComponent('Здравствуйте! '+start+'\n'+exampleLink(s));
    chat.hidden=false;
  }
  function showPhoto(n) {
    index=(n+light.length)%light.length;
    const s=light[index];
    linkWork(s);
    $('#large').src='img/'+s.src+'.jpg';
    $('#large').dataset.key=s.src;
    $('#large').alt=s.alt;
    $('.viewer-nav span').textContent=s.title+(light.length>1?' · '+(index+1)+' / '+light.length:'');
    $$('[data-step]').forEach(b=>b.hidden=light.length<2);
    const priceButton=$('#viewer-price');
    if(light!==album&&light!==removalShots){
      const previous=galleryOrigin;
      galleryOrigin=null;
      if(group==='correction'&&['brows','lips','liner'].includes(s.cat)){
        galleryOrigin={album:s.cat,id:s.cat==='liner'?'fix-eyes':'fix-'+s.cat,master:'yana'};
      }else if(group==='combo'){
        galleryOrigin={album:s.cat,id:['lam','tint'].includes(s.cat)?'combo-lash':'combo3',master:['lam','tint'].includes(s.cat)?'studio':'yana'};
      }
      priceAction(priceButton,s.cat,s.price);
      galleryOrigin=previous;
    }else priceAction(priceButton,s.cat,s.price);
    if(light===removalShots){
      const button=$('#viewer-price');
      delete button.dataset.service;delete button.dataset.person;
      button.dataset.group='removal';button.firstChild.textContent='Цены на удаление ';
    }
    openScreen(viewer);
  }
  viewer.onkeydown=e=>{
    if(e.target.id==='work-link')return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') showPhoto(index+(e.key==='ArrowLeft'?-1:1));
  };
  function swipe(node,step) {
    let start;
    node.addEventListener('touchstart',e=>{
      start=e.touches.length===1 ? e.touches[0] : null;
    },{passive:true});
    node.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    node.addEventListener('touchend',e=>{
      const first=start;
      start=null;
      if(!first||e.touches.length||!e.changedTouches[0])return;
      const end=e.changedTouches[0], dx=end.clientX-first.clientX, dy=end.clientY-first.clientY;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.6){
        if(e.cancelable)e.preventDefault();
        step(dx>0?-1:1);
      }
    },{passive:false});
  }
  swipe(viewer,step=>showPhoto(index+step));
  swipe($('.case-image'),changeCase);
  $('.case-image').addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      changeCase(e.key==='ArrowRight'?1:-1);
    }
  });

  // Только счётчики, когда их включила студия. Сайт не передаёт в них URL,
  // произвольные метки, контакты, фото или идентификаторы посетителя.
  function track(event){
    const target=cfg.endpoint || cfg.eventEndpoint;
    if(cfg.events!==true || !target || !navigator.onLine || cfg.testDelivery)return;
    if(!cfg.endpoint && location.origin!=='https://pikold.github.io')return;
    try {
      const url=new URL('events',new URL(target,location.href));
      if(url.protocol!=='https:' && !(url.hostname==='127.0.0.1'&&location.hostname===url.hostname))return;
      const raw=new URLSearchParams(location.search).get('utm_source')?.trim().toLowerCase();
      const source=!raw?'direct':['maps','qr','profile','reels','vk','site'].includes(raw)?raw:'other';
      fetch(url,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',
        keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({event,source})}).catch(()=>{});
    }catch{}
  }
  offer?.addEventListener('close',()=>{
    if(offer.querySelector('#po-received')?.hidden)top.classList.add('seen-card');
    else top.classList.remove('seen-card');
  });
  function deposit(source){
    if(!window.pmOffer)return jump('offers');
    skipWelcome();
    track(source==='welcome'?'offer_show':'offer_open');
    // С карты можно вернуться в ту же услугу, включая предыдущие ответы подбора.
    const previous=panel.open&&panel.querySelector('.mini-price') ?
      {stack:stack.slice(),focused:document.activeElement,scroll:panel.scrollTop}:null;
    const later=offer.querySelector('.po-later');
    const pickFirst=offer.querySelector('.po-pick');
    if(pickFirst){
      pickFirst.hidden=!!previous||source==='calculator';
      pickFirst.onclick=()=>{track('card_quiz');quiz();};
    }
    later.textContent=previous?'Вернуться к услуге':'Позже';
    later.onclick=previous ? ()=>{
      openScreen(panel);
      stack.splice(0,stack.length,...previous.stack);
      panel.scrollTop=previous.scroll;
      previous.focused?.focus({preventScroll:true});
      later.onclick=null;
    }:null;
    openScreen(offer);
    const ctx=source==='calculator'?calcChoice:selected?.source==='specials'?null:selected;
    depositMath($('#po-math'),ctx?.example);
    window.pmOffer.open({service:ctx?.service,master:ctx?.master,source});
  }
  const actions={
    route,taxi,quiz,repeat,browPrices,lidPrices,firstVisit,
    arrow:()=>{selected={service:'Перманент век · стрелка',master:'',source:'works'};contact(false,true);},
    photo:zone=>contact(true,false,zone),ask:()=>contact(),enquire:()=>contact(false,true),
    calc:()=>jump('calc'),calcAsk:()=>{selected=calcChoice;contact(false,true);}
  };
  function map(){
    skipWelcome();
    const holder=$('.studio-map'),toggle=$('[data-map-toggle]');
    const live=holder.classList.toggle('is-live');
    toggle.setAttribute('aria-pressed',String(live));
    toggle.querySelector('span').textContent=live?'Вернуть схему':'Открыть карту';
    if(!live){
      holder.querySelector('iframe')?.remove();
      return;
    }
    const el=document.createElement('iframe');
    el.title='PM CODE на Яндекс Картах';
    el.referrerPolicy='no-referrer';
    el.allowFullscreen=true;
    el.src='https://yandex.ru/map-widget/v1/?ll=30.31271819%2C59.9006364&z=17&pt=30.31271819%2C59.9006364%2Cpm2rdm';
    holder.append(el);
    el.focus({preventScroll:true});
  }
  offer?.querySelector('form')?.addEventListener('input',()=>track('form_start'),{once:true});
  document.addEventListener('click',event=>{
    if(event.target.matches?.('.studio-map:not(.is-live) > img'))return map();
    const b=event.target.closest('a,button');
    if(!b)return;
    const d=b.dataset;
    if(b.matches('[data-copy],[data-map],[data-map-toggle],[data-tech],[data-specialist],[data-master-list],[data-group="correction"],[data-go="calc"]') ||
       (b.tagName==='A' && (!b.getAttribute('href')?.startsWith('#') || b.hash==='#calc')))skipWelcome();
    if(b.tagName==='A'){
      const host=b.hostname;
      if(b.protocol==='tel:')track('phone');
      if(/\.yclients\.com$/.test(host) && b.href!==cfg.about)track('booking');
      if(b.id==='work-ask')track('work_ask');
      if(host==='wa.me'||host==='vk.me'||host==='t.me'){
        if(b.id==='po-telegram'||b.id==='po-whatsapp')track(b.id.slice(3));
        else if(host!=='t.me'||cfg.telegram)track('message');
      }
      if((b.href===cfg.walk||b.href===cfg.route)&&!panel.open)track('route');
    }
    if(b.closest('#pm-offer'))return;
    if(d.close!==undefined)return dismiss();
    if(d.copy!==undefined)return copyAddress(b);
    if(d.map!==undefined||d.mapToggle!==undefined)return map();
    if(d.go){event.preventDefault();return actions[d.go]?.(d.zone);}
    if(d.offer){event.preventDefault();return deposit(d.offer);}
    if(d.specialist!==undefined){
      const m=d.specialist;
      const g=m?(group&&group!=='all'&&services.some(s=>s.group===group&&onFile(s,m))?group:'all'):group==='all'?'':group;
      prices(g,m,false,true);
      $('#by-master [aria-pressed="true"]').focus({preventScroll:true});
      return;
    }
    if(d.group){
      if(b.closest('#groups'))return toggleChapter(d.group);
      return prices(d.group);
    }
    if(d.examples){
      const examples=examplePhotos(d.examples);
      if(examples.length){
        track('examples');
        light=examples;
        return showPhoto(0);
      }
    }
    if(d.estimate)return estimateFrom(d.estimate);
    if(d.service)return service(d.service,d.person,d.source);
    if(d.choice)return quiz(d.choice);
    if(d.masterList)return prices('all',d.masterList);
    if(d.works){
      const from=d.origin&&byId(d.origin)?{id:d.origin,master:d.who,album:d.works}:null;
      displayWorks(d.works,false,from);
      return jump('works');
    }
    if(d.album)return displayWorks(d.album);
    if(d.frame!==undefined){light=album;return showPhoto(Number(d.frame));}
    if(d.case)return changeCase(Number(d.case));
    if(d.photo){
      light=removalShots;
      return showPhoto(light.findIndex(s=>s.src===d.photo));
    }
    if(d.step)return showPhoto(index+Number(d.step));
    if(b.tagName==='A'&&b.getAttribute('href')?.startsWith('#')&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey){
      const id=b.hash.slice(1);
      if(document.getElementById(id)){
        event.preventDefault();return jump(id);
      }
    }
  });

  const campaignHash={'p-pm':'pm','p-rm':'removal','p-ot':'other','p-bl':'brow',correction:'correction',complex:'combo'};
  function incoming(){
    const hash=location.hash.slice(1);
    if(hash.startsWith('work-')){
      const shot=shots.find(s=>s.src===hash.slice(5));
      if(shot){
        skipWelcome();
        displayWorks(shot.cat);
        jump('works',true);
        light=album;
        return showPhoto(album.indexOf(shot));
      }
    }
    if(hash==='visit')return firstVisit();
    if(hash==='find'){
      prices('','',false);
      jump('services',true);
      return setSearch(true);
    }
    if(['repeat','route','quiz','photo'].includes(hash))return actions[hash]();
    if(hash.startsWith('chapter-')&&groups.some(g=>g.id===hash.slice(8))){
      prices(hash.slice(8),'',false);
      return jump(hash,true);
    }
    if(['offer','beauty','deposit','first','privilege'].includes(hash))return deposit('direct');
    if(hash==='price'||hash==='prices')return jump('services',true);
    if(Object.hasOwn(campaignHash,hash)){
      const id=campaignHash[hash];
      prices(id,'',false);
      return jump('chapter-'+id,true);
    }
    if(hash.startsWith('service-') && byId(hash.slice(8)))return service(hash.slice(8),'','direct');
    if(hash.startsWith('master-') && named.some(m=>m.id===hash.slice(7))){
      prices('all',hash.slice(7),false);return jump('services',true);
    }
    if(hash.startsWith('works-')&&albums.some(a=>a[0]===hash.slice(6))){
      displayWorks(hash.slice(6));return jump('works',true);
    }
  }
  if(cfg.phone)$$('[data-phone]').forEach(a=>{a.href='tel:'+cfg.phone;a.removeAttribute('target');a.textContent='Позвонить в студию';});
  $$('[data-route]').forEach(a=>a.href=cfg.route);
  $$('[data-walk]').forEach(a=>a.href=cfg.walk);
  $$('[data-amount]').forEach(el=>el.textContent=money(unit(el.dataset.amount)));
  $('#consult-book').href=byId('consult').booking;
  track('view');
  renderPrices();specials();team();calculator();displayWorks('all');
  window.addEventListener('hashchange',incoming);
  root.setAttribute('data-ready','');
  window.dispatchEvent(new Event('pm-ready'));
  if(panel.open&&panel.querySelector('[data-copy]'))track('route');
  else incoming();

  // Один автоматический показ за открытие страницы. Прокрутка, чтение и
  // обычные якоря не отменяют его. Начатое действие никогда не перекрываем.
  const campaign=new URLSearchParams(location.search).get('utm_campaign');
  const inTask=()=>/^#(route|repeat|correction|chapter-correction|calc|quiz|photo|service-.+)$/.test(location.hash)
    || ['route','repeat','correction'].includes(campaign);
  if(inTask()||panel.open)skipWelcome();
  const viewTime=window.pmViewTime||(()=>performance.now());
  let touching=false;
  function schedule(grace=0){
    clearTimeout(welcomeTimer);
    if(welcomeDone||!offer||document.hidden||!navigator.onLine)return;
    if(inTask())return skipWelcome();
    // Кнопку или ссылку, на которую уже нажимают, нельзя заменить окном.
    const left=5000-viewTime();
    if(left>0||grace>0){
      welcomeTimer=setTimeout(schedule,Math.ceil(Math.max(left,grace)));
      return;
    }
    if(touching||$('dialog[open]')||pendingBack||document.activeElement?.matches('input,textarea,select,[contenteditable="true"],iframe'))return;
    deposit('welcome');
  }
  for(const ev of ['visibilitychange','focusout'])document.addEventListener(ev,()=>schedule(),{passive:true});
  for(const ev of ['pageshow','online','popstate'])window.addEventListener(ev,()=>schedule());
  for(const el of [menu,viewer])el.addEventListener('close',()=>schedule(900));
  for(const ev of ['touchstart','pointerdown'])document.addEventListener(ev,()=>{touching=true;},{capture:true,passive:true});
  function release(e){
    touching=!!e.touches?.length;
    if(!touching&&!welcomeDone)schedule(130);
  }
  for(const ev of ['touchend','touchcancel','pointercancel','pointerup'])window.addEventListener(ev,release,{capture:true,passive:true});
  window.addEventListener('blur',()=>{touching=false;});
  $('.zones').addEventListener('change',skipWelcome);
  schedule();
})();
