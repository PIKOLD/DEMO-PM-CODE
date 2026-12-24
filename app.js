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
  const ext = (href,label,cls='btn') => `<a class="${cls}" href="${html(href)}" target="_blank" rel="noopener noreferrer">${html(label)} ${icon('up')}</a>`;
  const option = (attr,label,sub='',symbol='arr') =>
    `<button class="option" ${attr}><span>${html(label)}${sub ? `<span class="sub">${html(sub)}</span>` : ''}</span>${icon(symbol,'row-arrow')}</button>`;
  const link = (attr,label) => `<button class="link" ${attr}>${html(label)} ${icon()}</button>`;
  const filters = (items,active,key) => items.map(({id,title}) =>
    `<button data-${key}="${id}" aria-pressed="${active===id}">${html(title)}</button>`).join('');
  const menu = $('#menu'), panel = $('#panel'), viewer = $('#viewer'), teaser = $('.teaser');
  $('.hero-image').append(teaser);
  const priceSelect = $('#by-master'), panelBody = $('#panel-body');
  const hideTeaser = () => { teaser.hidden = true; };
  function closeDialogs() {
    for (const dialog of [panel, menu, viewer]) if (dialog.open) dialog.close();
  }
  function show(title,content) {
    hideTeaser();
    if (menu.open) menu.close();
    if (viewer.open) viewer.close();
    panelBody.innerHTML = `<h2 id="dialog-title" tabindex="-1">${html(title)}</h2>`+content;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    $('#dialog-title').focus({preventScroll:true});
  }
  for(const d of [panel,menu,viewer]) {
    let outside = false;
    d.addEventListener('pointerdown', e => {
      const r = d.getBoundingClientRect();
      outside = e.target===d && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom);
    });
    d.addEventListener('click', e => { if(outside && e.target===d) d.close(); outside=false; });
  }
  $('.burger').onclick = () => { hideTeaser(); menu.showModal(); menu.scrollTop=0; $('.burger').setAttribute('aria-expanded','true'); };
  menu.onclose = () => $('.burger').setAttribute('aria-expanded','false');
  function jump(id,replace=false) {
    hideTeaser();
    closeDialogs();
    if(location.hash !== '#'+id) history[replace?'replaceState':'pushState'](null,'','#'+id);
    const target = document.getElementById(id);
    target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }

  // A price row is a specific service and a specific specialist, even for shared services.
  let group='pm', lastGroup='pm', selected=null;
  const selectedMaster = () => priceSelect.value;
  function remember(s,m,source) {
    selected = { service:s?.title || '', master:m && m!=='studio' ? person(m).name : '', source };
  }
  function masterOptions(ids) {
    return ids.map(id=>`<option value="${id}">${html(person(id).name)}</option>`).join('');
  }
  priceSelect.insertAdjacentHTML('beforeend',masterOptions(named.map(m=>m.id)));
  const hasPrice = (s,id) => !id || Object.hasOwn(s.prices,id);
  function priceList() {
    const master=selectedMaster();
    const relevant = services.filter(s=>hasPrice(s,master));
    const available = groups.filter(g=>relevant.some(s=>s.group===g.id));
    if (!available.some(g=>g.id===group)) group=available[0].id;
    const choices = master ? [{id:'all',title:'Все услуги'},...available] : available;
    // Preserve a requested full list when changing specialist.
    if (master && priceSelect.dataset.all==='true') group='all';
    $('#groups').innerHTML=filters(choices,group,'group');
    const rows = relevant.filter(s=>group==='all' || s.group===group).flatMap(s =>
      Object.keys(s.prices).filter(id=>!master || master===id).map(id=>({s,id})));
    $('#price-list').innerHTML=rows.map(({s,id})=>{
      const who=person(id);
      const extra=id==='yana' ? 'Топ-мастер' : who.role;
      return `<button class="price-row" data-service="${s.id}" data-person="${id}">
        <span class="svc">${html(s.title)}<span class="sub">${html([s.duration, !s.online?'По согласованию':''].filter(Boolean).join(' · '))}</span></span>
        <span class="row-master">${id==='studio' ? html(who.role) : html(who.name)+'<span class="sub">'+html(extra)+'</span>'}</span>
        <span class="amount">${money(s.prices[id])}</span>${icon('arr','row-arrow')}</button>`;
    }).join('');
    $('#price-hint').textContent=master ? 'Выбраны услуги мастера. Для сравнения откройте «Все мастера».' :
      'Нажмите на услугу, чтобы посмотреть детали и выбрать время.';
  }
  function setPrices(id,master='',scroll=true){
    priceSelect.value=master;
    priceSelect.dataset.all=String(id==='all');
    group=id;
    if(id!=='all')lastGroup=id;
    remember(null,master,'price');
    priceList();
    if(scroll) jump('services');
  }
  priceSelect.onchange=()=>{
    const master=selectedMaster();
    const category=group==='all'?lastGroup:group;
    const match=services.some(s=>s.group===category && hasPrice(s,master));
    setPrices(match?category:'all',master,false);
  };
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
  function service(id,master='',source='price') {
    const s=byId(id);
    if(!s) return;
    const ids=Object.keys(s.prices);
    const m=ids.includes(master)?master:ids[0];
    remember(s,m,source);
    const note=s.note||descriptions[id];
    const next=byId(areaFix[id]);
    const old=s.group==='removal'||id==='repair';
    const title=person(m).name;
    let content=note?`<p>${html(note)}</p>`:'';
    if(ids.length>1) content+=`<label>Мастер<select id="detail-master">${masterOptions(ids)}</select></label>`;
    content+=`<div class="mini-price"><span>${ids.length>1?html(s.duration || 'Абонемент'):html(title)+'<span class="sub">'+html(s.duration)+'</span>'}</span><strong class="amount">${money(s.prices[m])}</strong></div>`;
    if(next) content+=`<p>Если понадобится коррекция у Яны, она оплачивается отдельно — ${money(next.prices.yana)}.</p>`;
    if(old) content+=link('data-go="photo"','Показать старый перманент');
    content+=s.online ? ext(s.links[m],'Выбрать время в YCLIENTS','btn book') :
      `<p>Время и детали этой услуги согласуем в переписке.</p><button class="btn" data-go="enquire">Связаться со студией ${icon()}</button>`;
    if(forWorks[id]) content+=link(`data-works="${forWorks[id]}"`,'Посмотреть работы');
    if(!['correction','removal'].includes(s.group)) content+=link(`data-offer="${source}"`,'BEAUTY депозит для новых клиентов');
    if(s.online) content+=link('data-go="enquire"','Задать вопрос об услуге');
    if(source==='quiz') content+=link('data-go="quiz"','Подобрать заново');
    show(s.title,content);
    if(ids.length>1){
      const choice=$('#detail-master');
      choice.value=m;
      choice.onchange=()=>service(id,choice.value,source);
    }
  }

  // The same prices feed the main list, calculator, team and special offers.
  function specials() {
    const list = services.filter(s=>s.group==='combo');
    $('#bundles').hidden=!list.length;
    $('#combo-list').innerHTML=list.map(s=>{
      const id=Object.keys(s.prices)[0];
      return `<button class="mini-row" data-service="${s.id}" data-source="combo"><span class="svc">${html(s.title)}<span class="sub">${html(person(id).name)} · ${html(s.duration)}</span></span><span class="amount">${money(s.prices[id])}</span>${icon('arr','row-arrow')}</button>`;
    }).join('');
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
    $('#special-list').innerHTML=(window.PM_SPECIALS||[])
      .filter(p=>p.active && (!p.start || p.start<=today) && (!p.end || p.end>=today))
      .map(p=>`<article><h3>${html(p.title)}</h3><p>${html(p.text)}</p>${link(groups.some(g=>g.id===p.group)?'data-group="'+p.group+'"':'data-go="ask"',p.button||'Уточнить условия')}</article>`).join('');
  }
  $('#people').innerHTML=named.map(m=>option('data-staff="'+m.id+'"',m.name,m.role)).join('');
  function staff(id){
    const m=person(id);
    remember(null,id,'team');
    show(m.name,`<p>${html(m.role)}</p>`+
      option('data-master-list="'+id+'"','Все услуги и цены мастера')+
      ext(m.booking,'Записаться к мастеру','btn book')+link('data-go="enquire"','Задать вопрос'));
  }
  function calculator() {
    const zone = (v,name,checked='')=>`<div class="calc-line"><label><input type="checkbox" value="${v}" ${checked}>${name}</label><strong>${money(Object.values(byId(v).prices)[0])}</strong></div>`;
    show('Стоимость перманента',`<div id="zones">${zone('powder','Брови','checked')}
      <label class="sub">Техника бровей<select id="tech"><option value="powder">Пудровое напыление</option><option value="hair">Волосковая техника</option></select></label>
      ${zone('eyes','Межресничка')}${zone('lips','Губы')}</div>
      <div id="sum" aria-live="polite"></div><p id="calc-note"></p><div id="calc-btn"></div>`);
    const update=()=>{
      const boxes=$$('#zones input');
      boxes[0].value=$('#tech').value;
      const value=id=>Object.values(byId(id).prices)[0];
      $('.calc-line strong').textContent=money(value(boxes[0].value));
      const ids=boxes.filter(b=>b.checked).map(b=>b.value);
      const sum=ids.reduce((a,b)=>a+value(b),0);
      const combo=ids.length===3 && ids.includes('powder');
      const special=combo && value('combo3')<sum;
      const target=special?'combo3':ids[0];
      $('#sum').textContent=ids.length ? (special?'Комплекс у Яны · ':'Итого · ')+money(special?value('combo3'):sum) : 'Выберите хотя бы одну зону';
      $('#calc-note').textContent=special?`По отдельности — ${money(sum)}. Разница — ${money(sum-value('combo3'))}. Время согласуем со студией.` :
        ids.includes('hair')?'Волосковую технику и возможность объединить процедуры уточните в студии.':'Цены за первый визит, без коррекции.';
      $('#calc-btn').innerHTML=!ids.length?'':special||ids.length===1?
        `<button class="btn" data-service="${target}" data-source="calculator">Перейти к услуге ${icon()}</button>` :
        `<button class="btn" data-go="enquire">Обсудить выбранные зоны ${icon()}</button>`;
      selected={service:ids.map(id=>byId(id).title).join(', '),master:ids.includes('hair')?'':person('yana').name,source:'calculator'};
    };
    $('#zones').onchange=e=>{ if(e.target.id==='tech') $('#zones input').checked=true; update(); };
    update();
  }
  const pick=(id,label,note)=>option(`data-choice="${id}"`,label,note);
  let area='';
  function quiz(step='start'){
    const start=link('data-go="quiz"','Начать заново');
    const result=(id,label,note)=>option(`data-service="${id}" data-source="quiz"`,label,note||money(Object.values(byId(id).prices)[0]));
    if(step==='start') {
      show('Что хотите подчеркнуть?',pick('brows','Брови','Форма, объём или цвет')+pick('lips','Губы','Оттенок и контур')+pick('eyes','Взгляд','Межресничка или ресницы')+
        option('data-go="calc"','Сразу несколько зон','Сравнить стоимость процедур'));
    } else if(['brows','lips','eyes'].includes(step)) {
      area=step;
      show('Уже делали перманент?',pick('new','Нет, выбираю впервые')+
        option('data-go="repeat"','Да, хочу обновить или сделать коррекцию')+
        option('data-go="photo"','Да, хочу изменить форму или цвет','Начнём с оценки мастера по фото')+start);
    } else if(step==='new') {
      if(area==='lips') service('lips','','quiz');
      else if(area==='brows') show('Какой эффект вам ближе?',
        result('powder','Мягкая растушёвка')+result('hair','Отдельные волоски')+
        result('brow-tint','Форма и цвет без перманента')+result('brow-lift','Уложенные брови')+start);
      else show('Что хотите изменить?',result('eyes','Подчеркнуть линию ресниц')+
        result('lash-lift','Добавить ресницам изгиб')+result('lash-tint','Сделать ресницы темнее')+start);
    }
  }
  function repeat(){
    show('Повторный визит',option('data-group="correction"','Коррекция перманента','Выбрать зону и время')+
      option('data-service="refresh" data-source="repeat"','Обновление цвета','Через 12–16 месяцев после визита в PM CODE')+
      option('data-group="brow"','Брови и ресницы')+
      `<a class="option" href="./care/">Уход после процедуры ${icon('arr','row-arrow')}</a>`+
      ext(booking,'Записаться онлайн','btn book'));
  }
  function contact(photo=false,context=false) {
    const topic=context ? [selected?.service,selected?.master].filter(Boolean).join(' · ') : '';
    const msg=photo?'Здравствуйте! Хочу показать старый перманент и узнать, как его можно исправить. Прикреплю фото.':
      topic?'Здравствуйте! Интересует услуга в PM CODE. '+topic+'. Подскажите, пожалуйста, детали и свободное время.':'Здравствуйте! У меня вопрос о процедурах в PM CODE.';
    const draft=url=>url+'?text='+encodeURIComponent(msg);
    const note=photo?'Сфотографируйте зону прямо, при дневном свете, без макияжа и фильтров. Прикрепите фото в чате со студией и напишите, что хотите изменить.':
      topic||'Выберите, как вам удобнее связаться со студией.';
    show(photo?'Оценка по фото':'Связаться со студией',`<p>${html(note)}</p>`+
      (cfg.whatsapp?ext(draft(cfg.whatsapp),'Написать в WhatsApp'):'')+
      (cfg.telegram?ext(draft(cfg.telegram),'Написать в Telegram','link'):'')+
      ext(cfg.vk,'Написать ВКонтакте','link')+
      (photo ? link('data-service="consult"','Записаться на консультацию') : phoneLink()));
  }
  const phoneLink=()=>cfg.phone?`<a class="link" href="tel:${cfg.phone}">Позвонить в студию</a>`:ext(cfg.about,'Телефон студии в YCLIENTS','link');
  function route(){
    show('Как добраться',`<p><strong>${html(cfg.address)}</strong><br>Ежедневно с 10:00 до 20:00</p>
      <button class="option" data-copy>Скопировать адрес ${icon('copy','row-arrow')}</button>
      ${ext(cfg.route,'На машине в Яндекс Картах')}${ext(cfg.walk,'Пешком в Яндекс Картах','link')}${phoneLink()}`);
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
  const albums=[
    ['brows','Брови','brows',[5,8,1,7,3,6,2,4,9],'pm'],
    ['lips','Губы','lips',[6,2,5,8,4,1,7,3],'pm'],
    ['liner','Веки','liner',[4,2,1,5,6,3],'pm'],
    ['lam','Ламинирование ресниц','lam',[2,1,3],'brow'],
    ['tint','Окрашивание бровей','lam',[4,5,6],'brow'],
    ['rm','Удаление','rm',[5,1,2,4,3],'removal'],
    ['tattoo','Мини-тату','minitattoo',[0],'other']
  ];
  const shots=albums.flatMap(([cat,title,prefix,nums,price])=>nums.map((n,i)=>({
    cat,title,price,src:prefix+(n?'-'+n:''),alt:title+' · работа PM CODE '+(i+1)
  })));
  const albumService={lips:'lips',liner:'eyes',lam:'lash-lift',tint:'brow-tint',tattoo:'tattoo'};
  function priceAction(button,cat,group) {
    delete button.dataset.group;
    delete button.dataset.service;
    if(albumService[cat]){
      button.dataset.service=albumService[cat];
      button.dataset.source='works';
      button.firstChild.textContent='Стоимость и запись ';
    }else{
      button.dataset.group=group;
      button.firstChild.textContent=cat==='rm'?'Цены на удаление ':'Посмотреть цены ';
    }
  }
  const first=['brows-5','lips-6','liner-4','lam-2','rm-5','brows-8','lam-4','lips-8'];
  const allShots=[...first.map(src=>shots.find(s=>s.src===src)),...shots.filter(s=>!first.includes(s.src))];
  let current='all', album=[], visible=8, light=[], index=0;
  function displayWorks(key,reset=true) {
    current=key;
    if(reset) visible=8;
    const items=[{id:'all',title:'Все'},...albums.map(([id,title])=>({id,title}))];
    $('#work-filters').innerHTML=filters(items,current,'album');
    album=current==='all'?allShots:shots.filter(s=>s.cat===current);
    $('#grid').innerHTML=album.slice(0,visible).map((s,i)=>{
      const large=/^(?:(?:brows|lips)-[1-4]|liner-[1-3]|minitattoo)$/.test(s.src) ? 1024 : s.src==='lips-6' ? 1000 : 800;
      const preview=s.src==='rm-5'?480:360;
      return `<button data-frame="${i}" aria-label="Увеличить фото · ${s.alt}">
        <img srcset="img/preview/${s.src}.webp ${preview}w, img/${s.src}.jpg ${large}w"
             sizes="(max-width:735px) 45vw, (max-width:1477px) 22vw, 320px"
             src="img/${s.src}.jpg" loading="lazy" decoding="async" width="800" height="800" alt="${s.alt}"></button>`;
    }).join('');
    $('#more').hidden=album.length<=visible;
    priceAction($('#gallery-price'),current,current==='all'?'pm':album[0].price);
  }
  $('#more').onclick=()=>{
    const from=visible;
    visible+=8;displayWorks(current,false);
    if($('#more').hidden) $('[data-frame="'+from+'"]')?.focus({preventScroll:true});
  };
  function showPhoto(n) {
    index=(n+light.length)%light.length;
    const s=light[index];
    $('#large').src='img/'+s.src+'.jpg';
    $('#large').alt=s.alt;
    $('.viewer-nav span').textContent=s.title+(light.length>1?' · '+(index+1)+' / '+light.length:'');
    $$('[data-step]').forEach(b=>b.hidden=light.length<2);
    priceAction($('#viewer-price'),s.cat,s.price);
    hideTeaser();
    if(!viewer.open) viewer.showModal();
  }
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') showPhoto(index+(e.key==='ArrowLeft'?-1:1));
  };
  let touch;
  viewer.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  viewer.addEventListener('touchend',e=>{
    if(!touch)return;
    const delta=e.changedTouches[0].clientX-touch.clientX;
    if(Math.abs(delta)>55 && Math.abs(e.changedTouches[0].clientY-touch.clientY)<50)showPhoto(index+(delta>0?-1:1));
  },{passive:true});

  function deposit(source) {
    closeDialogs();
    hideTeaser();
    window.pmOffer.open({...selected,source});
  }
  const actions={route,quiz,repeat,photo:()=>contact(true),ask:()=>contact(),enquire:()=>contact(false,true),calc:calculator};
  document.addEventListener('click',event=>{
    const b=event.target.closest('a,button');
    if(!b || b.closest('#pm-offer'))return;
    const d=b.dataset;
    hideTeaser();
    if(d.close!==undefined) return closeDialogs();
    if(d.dismiss!==undefined) return;
    if(d.teaseOpen!==undefined) return deposit('welcome');
    if(d.offer) return deposit(d.offer);
    if(d.copy!==undefined) return copyAddress(b);
    if(d.go) {
      event.preventDefault();
      return actions[d.go]?.();
    }
    if(d.group) {
      event.preventDefault();
      const local=b.closest('#groups');
      setPrices(d.group,local?selectedMaster():'',!local);
      if(local) $('#groups [aria-pressed="true"]').focus({preventScroll:true});
      return;
    }
    if(d.service) {
      event.preventDefault();
      return service(d.service,d.person,d.source);
    }
    if(d.choice) return quiz(d.choice);
    if(d.staff) return staff(d.staff);
    if(d.masterList) return setPrices('all',d.masterList);
    if(d.works) { displayWorks(d.works);return jump('works'); }
    if(d.album) {
      displayWorks(d.album);
      $('#work-filters [aria-pressed="true"]').focus({preventScroll:true});
      return;
    }
    if(d.frame!==undefined) { light=album;return showPhoto(Number(d.frame)); }
    if(d.image) {
      light=[shots.find(s=>s.src===d.image)||{src:'year-1',title:'Брови через год',alt:'Результат через год',price:'pm'}];
      return showPhoto(0);
    }
    if(d.step)return showPhoto(index+Number(d.step));
    if(menu.open && b.tagName==='A')menu.close();
  });
  const campaignHash={ 'p-pm':'pm','p-rm':'removal','p-ot':'other','p-bl':'brow','correction':'correction','complex':'combo','removal':'removal' };
  function incoming(){
    const hash=location.hash.slice(1);
    if(hash==='calc') { calculator(); return; }
    if(hash==='repeat'||hash==='route'||hash==='quiz'){actions[hash]();return;}
    if(hash==='price') { jump('services',true);return; }
    if(Object.hasOwn(campaignHash,hash)) {
      setPrices(campaignHash[hash],'',false);jump('services',true);return;
    }
    if(hash.startsWith('service-') && byId(hash.slice(8))) service(hash.slice(8),'','direct');
  }
  if(cfg.phone) $$('[data-phone]').forEach(a=>{a.href='tel:'+cfg.phone;a.removeAttribute('target');a.textContent='Позвонить в студию';});
  $$('[data-route]').forEach(a=>a.href=cfg.route);
  $$('[data-wa]').forEach(a=>{a.hidden=!cfg.whatsapp;if(cfg.whatsapp)a.href=cfg.whatsapp;});
  priceList();specials();displayWorks('all');
  if(!cfg.endpoint) {
    const btn=$('.beauty .btn');
    btn.firstChild.textContent='Условия депозита ';
  }
  window.addEventListener('hashchange',incoming);
  incoming();
  if('serviceWorker' in navigator && (location.pathname.startsWith('/DEMO-PM-CODE/') || location.hostname==='127.0.0.1')) {
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
    });
  }

  let interacted=Boolean(location.hash);
  for(const type of ['pointerdown','keydown','scroll','visibilitychange']) {
    document.addEventListener(type,()=>{
      interacted=true;
      if(type==='scroll'||type==='visibilitychange')hideTeaser();
    },{passive:true,once:true});
  }
  // Never interrupt booking, keyboard navigation, return visits or inbound deep links.
  let seen=false;
  try{seen=sessionStorage.getItem('pm.welcome')==='seen';}catch{}
  if(!seen) setTimeout(()=>{
    if(interacted||scrollY>30||document.hidden||$('dialog[open]'))return;
    teaser.hidden=false;
    try{ sessionStorage.setItem('pm.welcome','seen'); }catch{}
  },5000);
})();
