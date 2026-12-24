(() => {
  'use strict';

  const studio = window.PM_CONFIG?.about || 'https://n727890.yclients.com/company/686324/about';
  const dialog = document.createElement('dialog');
  dialog.id = 'pm-offer';
  dialog.setAttribute('aria-labelledby', 'pm-offer-title');
  dialog.setAttribute('aria-describedby', 'pm-offer-terms');
  dialog.innerHTML = `
    <div class="po-panel">
      <div class="po-bar">
        <span>Первый визит в PM CODE</span>
        <button class="po-close" type="button" aria-label="Закрыть" autofocus>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
            <path d="M5 5 19 19 M19 5 5 19" stroke="currentColor" stroke-width="1.5"/>
          </svg>
        </button>
      </div>
      <div class="po-body">
        <div class="po-visual">
          <h2 id="pm-offer-title"><img src="img/preview/beauty.webp" srcset="img/preview/beauty.webp 884w, img/beauty.webp 1625w" sizes="(min-width:760px) 370px, (min-width:540px) 438px, 90vw" alt="BEAUTY депозит 5 000 ₽" width="1625" height="968"></h2>
          <p id="pm-offer-terms">Для новых клиентов. Депозитом можно оплатить до 50% стоимости услуги.</p>
          <p id="po-context" hidden></p>
          <details class="deposit-math" id="po-math" hidden></details>
        </div>
        <div class="po-right">
          <p role="status" id="po-check" hidden>Проверяем доступность формы…</p>
          <div id="po-unavailable" hidden>
            <h3>Впервые в&nbsp;<em>PM&nbsp;CODE?</em></h3>
            <p>Чтобы получить карту, отправьте готовое сообщение в&nbsp;чат студии.</p>
            <a class="po-action" id="po-manual-tg" target="_blank" rel="noopener noreferrer" hidden>Запросить карту в Telegram <svg class="ico" aria-hidden="true"><use href="#up"/></svg></a>
            <a class="po-action" id="po-manual" target="_blank" rel="noopener noreferrer" hidden>Запросить карту в WhatsApp <svg class="ico" aria-hidden="true"><use href="#up"/></svg></a>
            <div class="po-backup">
              <a href="https://vk.me/pmcodespb" target="_blank" rel="noopener noreferrer">Написать ВКонтакте</a>
              <button type="button" id="po-manual-copy">Скопировать текст</button>
            </div>
            <p id="po-saved" role="status"></p>
            <a class="po-action po-phone" hidden>Позвонить в студию</a>
            <a class="po-action po-studio" target="_blank" rel="noopener noreferrer" hidden>Контакты в YCLIENTS</a>
            <button id="po-retry" type="button" hidden>Проверить подключение</button>
          </div>
          <form method="dialog" novalidate hidden>
            <h3>Получите <em>карту</em></h3>
            <p class="po-intro">Сначала отправьте заявку в студию. Затем выберите Telegram или WhatsApp, чтобы забрать карту.</p>
            <div class="po-demo-note" hidden><span>Демо без отправки</span><button type="button" id="po-example">Заполнить пример</button></div>
            <label class="po-field"><span>Ваше имя</span>
              <input type="text" name="name" placeholder="Ваше имя" autocomplete="given-name" maxlength="80" required
                aria-describedby="po-name-error" enterkeyhint="next">
              <span class="po-error" id="po-name-error"></span>
            </label>
            <label class="po-field"><span>Телефон</span>
              <input type="tel" name="phone" autocomplete="tel" maxlength="32" required
                aria-describedby="po-phone-error" enterkeyhint="next" placeholder="+7 (___) ___-__-__">
              <span class="po-error" id="po-phone-error"></span>
            </label>
            <label class="po-field"><span>Электронная почта</span>
              <input type="email" name="email" placeholder="Электронная почта" autocomplete="email" maxlength="254" required
                aria-describedby="po-email-error" enterkeyhint="done" autocapitalize="none" spellcheck="false">
              <span class="po-error" id="po-email-error"></span>
            </label>
            <input name="website" type="text" autocomplete="off" tabindex="-1" hidden>
            <div class="po-consent">
              <input type="checkbox" id="po-agree" name="consent" required aria-describedby="po-consent-error">
              <div><label for="po-agree">Даю согласие на обработку персональных данных.</label> <button id="po-show-terms" type="button" aria-controls="po-privacy" aria-expanded="false">Условия</button></div>
            </div>
            <span class="po-error" id="po-consent-error"></span>
            <div id="po-privacy" hidden>
              <p id="po-demo-terms" hidden>Это демонстрация. Используйте пример. Сайт проверит поля в браузере, не отправит контакты и очистит их при закрытии окна. Сообщение в чат вы отправляете самостоятельно.</p>
              <div class="po-live-terms">
              <p>Я разрешаю Яне Николаевне Тихомировой, студия PM CODE, получить и использовать моё имя, телефон и электронную почту для ответа на заявку о депозите. Заявка поступит в закрытый чат студии через Telegram. Сообщение в мессенджере я отправляю самостоятельно.</p>
              <p>Вместе с заявкой передаются выбранные услуга и мастер, источник перехода и рекламные метки, если они есть. Для отчётов и защиты от повторных заявок сервер хранит технические данные и контекст заявки до 90 дней.</p>
              <p>Чтобы отозвать согласие или попросить удалить данные, <a class="po-studio" target="_blank" rel="noopener noreferrer">свяжитесь со студией</a><span class="po-revoke" hidden> по телефону <a class="po-phone"></a></span>.</p>
              </div>
            </div>
            <p class="po-notice" role="alert"></p>
            <a class="po-studio po-support" target="_blank" rel="noopener noreferrer" hidden>Связаться со студией</a>
            <button type="submit" class="po-action">Получить карту <svg class="ico" aria-hidden="true"><use href="#arr"/></svg></button>
          </form>
          <div id="po-handoff" hidden>
            <div id="po-received" hidden>
              <h3 tabindex="-1">Заявка доставлена</h3>
              <p id="po-next">Выберите мессенджер и отправьте готовое сообщение в чат студии.</p>
            </div>
            <div id="po-demo-next" hidden>
              <h3 tabindex="-1">Куда прислать <em>карту?</em></h3>
              <p>Демо · заявка не отправлена. Чтобы получить карту, отправьте сообщение в&nbsp;чат студии.</p>
            </div>
            <div class="po-channels" aria-label="Где получить карту">
              <a class="po-action" id="po-whatsapp" target="_blank" rel="noopener noreferrer"><svg class="po-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4.5 17a9 9 0 1 1 3.3 3L3 21z"/><path fill="currentColor" stroke="none" d="M8 7c-.8.3-1.2 1.5-1 2.5.5 3 4.3 7.2 8 7.2 1.3 0 2.1-1.3 2.1-2.1 0-.4-2.2-1.6-2.7-1.5-.4 0-.9 1.1-1.3 1.1-.8 0-3.5-2.1-3.6-3.3 0-.6 1.2-1.1 1-1.6L9.4 7z"/></svg>WhatsApp</a>
              <a class="po-action" id="po-telegram" target="_blank" rel="noopener noreferrer"><svg class="po-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 11.1 20.4 4c1-.4 1.9 0 1.5 1.7L19 19.1c-.2 1.1-.9 1.4-1.8.8l-6-4.5c-.6-.4-.5-1 .1-1.5l6.2-5.6c.4-.5 0-.7-.6-.3l-8.3 5.3c-.7.5-1.2.5-1.9.3L2 12.2c-.6-.2-.6-.8 0-1.1Z"/></svg>Telegram</a>
              <a class="po-action po-studio" target="_blank" rel="noopener noreferrer" hidden>Контакты студии</a>
            </div>
            <p id="po-help" hidden>В Telegram выберите чат студии вручную. В WhatsApp откроется диалог с PM CODE.</p>
            <p id="po-draft"></p>
            <button type="button" id="po-copy">Скопировать текст</button>
            <p id="po-copied" role="status"></p>
            <a id="po-book" target="_blank" rel="noopener noreferrer" hidden>Посмотреть свободное время</a>
            <button type="button" id="po-edit" hidden>Вернуться к форме</button>
          </div>
          <div class="po-next-step">
            <button class="po-later" type="button">Позже</button>
            <button type="button" class="po-pick" hidden>Сначала выбрать услугу <svg class="ico" aria-hidden="true"><use href="#arr"/></svg></button>
          </div>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);
  for (const link of dialog.querySelectorAll('.po-studio')) link.href = studio;

  const find = selector => dialog.querySelector(selector);
  const form = find('form');
  const fields = form.elements;
  const submit = find('[type=submit]');
  const notice = find('.po-notice');
  const support = find('.po-support');
  const received = find('#po-received');
  const unavailable = find('#po-unavailable');
  const checking = find('#po-check');
  const retry = find('#po-retry');
  const draft = find('#po-draft');
  const handoff = find('#po-handoff');
  const demoNext = find('#po-demo-next');
  const testDelivery = window.PM_CONFIG?.testDelivery === true;
  const checkRecipient = window.PM_CONFIG?.checkRecipient === true && !testDelivery;
  let preview = window.PM_CONFIG?.previewOffer === true && (!window.PM_CONFIG?.endpoint || checkRecipient);
  let originalButtonText = testDelivery ? 'Отправить пример' : preview ? 'Выбрать мессенджер' : 'Получить карту';
  const terms = find('#po-privacy');
  const termsToggle = find('#po-show-terms');
  function explain(show) {
    terms.hidden = !show;
    termsToggle.setAttribute('aria-expanded', String(show));
    termsToggle.textContent = show ? 'Скрыть' : 'Условия';
  }
  termsToggle.onclick = () => explain(terms.hidden);
  if (testDelivery) {
    const test = {name:'Тест Тестов',phone:'+1 202 555 0130',email:'tester@example.invalid'};
    form.autocomplete='off';
    for (const [key,value] of Object.entries(test)) {
      fields[key].defaultValue=value;
      fields[key].value=value;
      fields[key].readOnly=true;
      fields[key].autocomplete='off';
    }
    find('form h3').textContent='Проверка бота';
    find('.po-intro').textContent='Пример с вымышленными данными получит только владелец тестового чата PM CODE.';
    find('.po-consent').insertAdjacentHTML('beforebegin',`
      <label class="po-field"><span>Код из бота</span>
        <input name="testCode" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="8 цифр из команды /test" required>
      </label>`);
    find('label[for="po-agree"]').textContent='Подтверждаю отправку тестового примера.';
    find('.po-live-terms').hidden=true;
    find('#po-demo-terms').hidden=false;
    find('#po-demo-terms').textContent='Код выдаёт бот PM CODE командой /test на 10 минут. Изменить контакты в этом режиме нельзя. Пример не попадёт в рабочие отчёты студии.';
    submit.textContent=originalButtonText;
    dialog.addEventListener('close',()=>{if(!sending)fields.testCode.value='';});
  }
  function switchPreview(next) {
    if (preview === next) return;
    preview=next;
    // Никогда не отправляем сведения, набранные в режиме предварительного просмотра.
    form.reset();
    attempt=null;
    notice.textContent='';
    support.hidden=true;
    fields.consent.checked=false;
    explain(false);
    for (const [key,autofill] of Object.entries({name:'given-name',phone:'tel',email:'email'})) {
      fields[key].autocomplete=preview?'off':autofill;
      fieldError(key,'');
    }
    fieldError('consent','');
    form.autocomplete=preview?'off':'on';
    find('.po-intro').hidden=preview;
    find('.po-demo-note').hidden=!preview;
    find('#po-demo-terms').hidden=!preview;
    find('.po-live-terms').hidden=preview;
    originalButtonText=preview?'Выбрать мессенджер':'Отправить заявку';
    submit.textContent=originalButtonText;
  }
  if (preview) {
    form.autocomplete='off';
    for (const key of ['name','phone','email'])fields[key].autocomplete='off';
    find('.po-intro').hidden = true;
    find('.po-demo-note').hidden = false;
    find('#po-demo-terms').hidden = false;
    find('.po-live-terms').hidden = true;
    find('#po-example').onclick = () => {
      fields.name.value = 'Анна';
      fields.phone.value = '+7 (000) 000-00-00';
      fields.email.value = 'anna@example.com';
      for (const key of ['name','phone','email'])fieldError(key,'');
      fields.consent.checked = false;
      fields.consent.focus({preventScroll:true});
      notice.textContent = '';
    };
    function clearPreview() {
      if (!preview) return;
      form.reset();
      notice.textContent = '';
      for(const key of ['name','phone','email','consent']) fieldError(key,'');
      explain(false);
      handoff.hidden = true;
      demoNext.hidden = true;
      form.hidden = false;
      submit.textContent = originalButtonText;
    }
    dialog.addEventListener('close', () => { if (!dialog.open) clearPreview(); });
    addEventListener('pagehide', clearPreview);
    find('#po-edit').onclick = () => {
      handoff.hidden = true;
      demoNext.hidden = true;
      form.hidden = false;
      dialog.scrollTop = 0;
      fields.name.focus({preventScroll:true});
    };
  }
  let context = {};
  let sending = false;
  let attempt = null;

  // Accept only campaign labels, never a full query string, referral URL or contact.
  function label(value, limit) {
    if (typeof value !== 'string') return '';
    const text = value.trim();
    if (text.length > limit || /[\p{C}\u2028\u2029@<>%?&=]|:\/\/|www\.|(?:\d[\s()+.-]*){9}/iu.test(text)) return '';
    return text;
  }

  const params = new URLSearchParams(location.search);
  const utm = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
    const value = label(params.get(key), 120);
    if (value) utm[key] = value;
  }

  function endpoint() {
    const value = window.PM_CONFIG?.endpoint;
    if (!value) return '';
    try {
      const url = new URL(value, location.href);
      const local = host => ['localhost', '127.0.0.1', '[::1]'].includes(host);
      const dev = url.protocol === 'http:' && local(url.hostname) && local(location.hostname);
      if (url.username || url.password || url.search || url.hash) return '';
      return dev || url.protocol === 'https:' ? url.href : '';
    } catch {
      return '';
    }
  }

  let readiness;

  const manual = find('#po-manual');
  const directTelegram = find('#po-manual-tg');
  let manualText = '';
  function manualRequest(service, master) {
    const topic = [service, master].filter(Boolean).join(' · ');
    // Только публичные названия из прайса, без пользовательского ввода.
    const catalog = window.PM_CATALOG;
    const zones = ['Пудровые брови','Волосковая техника','Губы','Межресничка'];
    const calc = service.split(', ');
    const combinations = calc.length <= 3 && calc.every(part => zones.includes(part));
    const approved = (catalog?.services.some(s => s.title === service) || combinations)
      && (!master || catalog?.masters.some(m => m.name === master));
    manualText = 'Здравствуйте! Я впервые в PM CODE. Хочу получить карту «BEAUTY депозит 5 000 ₽».'
      + (topic && approved ? ' Меня интересует ' + topic + '.' : '');
    const address = window.PM_CONFIG?.telegram || '';
    directTelegram.removeAttribute('href');
    if (/^https:\/\/t\.me\/(?:\+\d{10,15}|[a-z][\w]{3,31})\/?$/i.test(address))
      directTelegram.href = address + '?text=' + encodeURIComponent(manualText);
    const target = window.PM_CONFIG?.whatsapp || '';
    manual.removeAttribute('href');
    manual.hidden = !/^https:\/\/wa\.me\/\d{10,15}\/?$/.test(target);
    if (!manual.hidden) manual.href = target + '?text=' + encodeURIComponent(manualText);
    find('#po-saved').textContent = '';
  }
  find('#po-manual-copy').addEventListener('click',async () => {
    const status = find('#po-saved');
    try { await navigator.clipboard.writeText(manualText); status.textContent = 'Текст скопирован'; }
    catch { status.textContent = manualText; }
  });
  find('.po-later').addEventListener('click', () => dialog.close());
  async function checkAvailability() {
    readiness?.abort();
    if (preview && !checkRecipient) {
      checking.hidden = unavailable.hidden = handoff.hidden = true;
      form.hidden = false;
      return;
    }
    const url = endpoint();
    const controller = readiness = new AbortController();
    form.hidden = true;
    unavailable.hidden = true;
    checking.hidden = false;
    const timeout = setTimeout(() => controller.abort(), testDelivery ? 14000 : 7000);
    let ready = false, demo = false;

    try {
      if (url && navigator.onLine && window.crypto?.randomUUID) {
        const response = await fetch(new URL('status', url), {
          signal: controller.signal, cache: 'no-store', redirect: 'error',
          credentials: 'omit', referrerPolicy: 'no-referrer'
        });
        const data = response.status === 200 && await response.json();
        ready = data?.ready === true;
        demo = checkRecipient && data?.ready === false && data?.preview === true;

      }
    } catch {
      // No contacts are requested until the private recipient has been linked.
    } finally {
      clearTimeout(timeout);
    }
    if (controller !== readiness) return;
    if (checkRecipient && (ready || demo)) switchPreview(demo);
    checking.hidden = true;
    form.hidden = !(ready || demo);
    unavailable.hidden = ready || demo;
    const offline = !navigator.onLine;
    const back = find('.po-backup');
    back.hidden = offline;
    manual.hidden = offline || !manual.hasAttribute('href');
    directTelegram.hidden=offline || !directTelegram.hasAttribute('href');
    find('#po-unavailable .po-studio').hidden = offline || !manual.hidden;
    retry.hidden = !url && !offline;
    find('#po-unavailable p').textContent = offline
      ? 'Нет интернета. Как только связь появится, попробуйте ещё раз.'
      : !url
      ? manual.hidden ? 'Скопируйте запрос и отправьте его в чат студии.'
        : 'Чтобы получить карту, отправьте готовое сообщение в чат студии.'
      : 'Форма сейчас недоступна. Вы можете запросить карту напрямую в чате студии.';
  }

  retry.addEventListener('click', checkAvailability);

  function open(options = {}) {
    if (dialog.open) return;
    const service = label(options.service, 120);
    const master = label(options.master, 80);
    const changed = service !== context.service || master !== context.master;
    if (!sending && !received.hidden && changed && (service || master)) {
      received.hidden = true;
      find('#po-copied').textContent = '';
      find('#po-help').hidden = true;
      draft.textContent = '';
      handoff.hidden = true;
      find('#po-next').textContent = 'Выберите мессенджер и отправьте готовое сообщение в чат студии.';
      for (const link of dialog.querySelectorAll('#po-telegram,#po-whatsapp'))link.removeAttribute('href');
      form.reset();
    }
    if (!sending && received.hidden) {
      const phone = String(window.PM_CONFIG?.phone || '').replace(/^tel:/, '').trim();
      if (/^\+?[\d\s()-]{10,24}$/.test(phone)) {
        for (const link of dialog.querySelectorAll('.po-phone')) {
          link.href = 'tel:' + phone.replace(/[^\d+]/g, '');
          if (!link.textContent) link.textContent = phone;
          link.hidden = false;
        }
        find('.po-revoke').hidden = false;
        find('#po-unavailable .po-studio').hidden = true;
      }
      if(changed && context.source)fields.consent.checked = false;
      manualRequest(service, master);
      checkAvailability();
      // A retry after losing the response must keep its original source and id.
      if (!attempt || context.service !== service || context.master !== master) {
        attempt = null;
        notice.textContent = '';
        support.hidden = true;
        submit.textContent = originalButtonText;
        context = { service, master, source: label(options.source, 80) || 'site', utm };
      }
      const summary = find('#po-context');
      summary.textContent = [service, master].filter(Boolean).join(' · ');
      summary.hidden = !summary.textContent;
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  find('.po-close').addEventListener('click', () => dialog.close());
  let backdrop = false;
  dialog.addEventListener('pointerdown', event => { backdrop = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (backdrop && event.target === dialog) dialog.close();
    backdrop = false;
  });

  const messages = {
    name: 'Укажите имя, используя не менее двух букв.',
    phone: 'Проверьте номер. Нужно от 10 до 15 цифр.',
    email: 'Укажите адрес почты с символом @ и доменом.',
    consent: 'Подтвердите согласие, чтобы продолжить.'
  };

  function fieldError(key, message) {
    find('#po-' + key + '-error').textContent = message;
    if (message) fields[key].setAttribute('aria-invalid', 'true');
    else fields[key].removeAttribute('aria-invalid');
  }

  function validate(data) {
    const invalid = {
      name: !/^[\p{L} .’'‑–-]+$/u.test(data.name) || (data.name.match(/\p{L}/gu) || []).length < 2,
      phone: !/^\+?[\d ()-]+$/.test(data.phone) || !/^\d{10,15}$/.test(data.phone.replace(/\D/g, '')),
      email: !fields.email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email),
      consent: !data.consent
    };
    for (const key of Object.keys(invalid)) fieldError(key, invalid[key] ? messages[key] : '');
    const first = Object.keys(invalid).find(key => invalid[key]);
    if (first) fields[first].focus();
    return !first;
  }

  form.addEventListener('input', event => {
    if (event.target.name in messages) fieldError(event.target.name, '');
    notice.textContent = '';
    support.hidden = true;
    submit.textContent = originalButtonText;
  });

  function busy(state) {
    sending = state;
    form.setAttribute('aria-busy', String(state));
    for (const field of fields) field.disabled = state;
    submit.textContent = state ? 'Отправляем…' : originalButtonText;
  }

  function failure(code) {
    submit.textContent = 'Попробовать снова';
    const key = /^invalid_(name|phone|email|consent)$/.exec(code)?.[1];
    if (key) {
      fieldError(key, messages[key]);
      fields[key].focus();
      return;
    }
    if (code === 'conflict') attempt = null;
    if (testDelivery && (code === 'test_code' || code === 'test_used')) {
      notice.textContent = 'Нужен новый код. В личном чате бота отправьте /test и введите восемь цифр.';
      fields.testCode.focus();
      return;
    }
    if (code === 'offline') notice.textContent = 'Нет интернета. Проверьте соединение и повторите отправку.';
    else if (code === 'rate_limit') notice.textContent = 'Слишком много попыток. Попробуйте через 15 минут.';
    else if (code === 'uncertain' || code === 'pending') {
      notice.textContent = 'Получение пока не подтверждено. При повторной отправке студия проверит, дошла ли заявка. Если доставка не удалась, контакты будут отправлены ещё раз.';
      submit.textContent = 'Повторить отправку';
    }
    else if (code === 'unavailable' || code === 'delivery_failed') {
      notice.textContent = 'Сейчас не получается передать заявку студии. Попробуйте позже.';
    } else {
      notice.textContent = 'Доставка пока не подтверждена. Повторите отправку с теми же данными.';
    }
    support.hidden = code === 'offline';
    if (dialog.open) submit.scrollIntoView({ block: 'nearest' });
  }

  function success(id, duplicate) {
    attempt = null;
    form.reset();
    showChannels(id, duplicate);
  }

  // В демо здесь нет отправки, номера заявки или сообщения о получении.
  // На рабочем сайте этот шаг открывается только после подтверждения сервера.
  function showChannels(id, duplicate) {
    form.hidden = true;
    handoff.hidden = false;
    received.hidden = preview;
    demoNext.hidden = !preview;
    find('#po-edit').hidden = !preview;
    find('#po-help').hidden = true;
    find('#po-copied').textContent='';
    const heading = find(preview?'#po-demo-next h3':'#po-received h3');
    const service = window.PM_CATALOG?.services.find(s=>s.title===context.service);
    const person = window.PM_CATALOG?.masters.find(m=>m.name===context.master);
    const schedule = service?.online ? (service.links[person?.id] || service.booking) : (!context.service ? person?.booking || window.PM_CATALOG?.booking : '');
    find('#po-book').hidden = !schedule;
    if (schedule) find('#po-book').href = schedule;
    if (!preview) {
      heading.textContent = duplicate ? 'Заявка уже у студии' : 'Заявка у студии';
      find('#po-next').textContent='Как удобнее получить карту? Откройте чат и нажмите «Отправить». Мы уже подготовили сообщение.';
    }
    draft.textContent = manualText + (preview ? '' : ' Заявка №' + id + '.');
    for (const medium of ['telegram', 'whatsapp']) {
      const link = find('#po-' + medium);
      const target = window.PM_CONFIG?.[medium];
      link.hidden = true;
      link.removeAttribute('href');
      link.removeAttribute('aria-label');
      if (!target) continue;
      try {
        const url = new URL(target);
        if (url.protocol !== 'https:' || url.username || url.password) continue;
        const valid = medium === 'telegram'
          ? url.hostname === 't.me' && /^\/(?:[a-z][\w]{3,31}|\+\d{10,15})\/?$/i.test(url.pathname)
          : url.hostname === 'wa.me' && /^\/\d{10,15}\/?$/.test(url.pathname);
        if (!valid) continue;
        url.hash = '';
        url.search = '?text=' + encodeURIComponent(draft.textContent);
        link.href = url.href;
        link.hidden = false;
      } catch { /* The draft can still be copied if the app is unavailable. */ }
    }
    const telegram = find('#po-telegram');
    telegram.parentElement.prepend(telegram);
    if (telegram.hidden || find('#po-whatsapp').hidden) {
      find('#po-next').textContent = 'Чтобы получить предложение, свяжитесь со студией и отправьте готовое сообщение.';
    }
    if (telegram.hidden) {
      telegram.href = 'https://t.me/share/url?url=' + encodeURIComponent(studio) +
        '&text=' + encodeURIComponent(draft.textContent);
      telegram.setAttribute('aria-label','Выбрать чат в Telegram');
      telegram.hidden = false;
      find('#po-help').hidden = false;
    }
    find('#po-handoff .po-studio').hidden = !find('#po-whatsapp').hidden;
    if (testDelivery) {
      heading.textContent=duplicate?'Пример уже в Telegram':'Пример доставлен в Telegram';
      find('#po-next').textContent='Пример уже в боте PM CODE. Клиент увидит эти кнопки и отправит готовый текст сам. Для проверки писать студии не нужно.';
    }
    if (dialog.open) {
      dialog.scrollTop = 0;
      heading.focus({ preventScroll: true });
    }
  }

  find('#po-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.textContent);
      find('#po-copied').textContent = 'Текст скопирован';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(draft);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      find('#po-copied').textContent = 'Скопируйте выделенный текст вручную.';
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.hidden) return;
    notice.textContent = '';
    support.hidden = true;
    const data = {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim().replace(/\s+/g, ' '),
      email: fields.email.value.trim(),
      consent: fields.consent.checked,
      consentVersion: 'deposit-v1',
      website: fields.website.value,
      ...context
    };
    if (!validate(data)) return;
    if (testDelivery) {
      data.testCode=fields.testCode.value.trim();
      if (!/^[0-9]{8}$/.test(data.testCode)) return failure('test_code');
    }
    if (!navigator.onLine) return failure('offline');
    if (preview) {
      // Даже технически тестовые данные не доходят до запроса к серверу.
      if (!data.website) showChannels();
      return;
    }
    const url = endpoint();
    if (!url || !window.crypto?.randomUUID) return failure('unavailable');

    // Keep the exact request in memory only. No contact data in storage or links.
    const serialized = JSON.stringify(data);
    if (attempt?.serialized !== serialized) {
      attempt = { serialized, requestId: crypto.randomUUID() };
    }
    busy(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let status, result;
    try {
      const response = await fetch(url, {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'origin',
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, requestId: attempt.requestId })
      });
      status = response.status;
      result = await response.json();
    } catch {
      // A timeout or malformed response does not tell us whether Telegram received it.
    } finally {
      clearTimeout(timeout);
      busy(false);
    }
    if ((status === 200 || status === 201) && result?.ok === true && result.delivered === true &&
        typeof result.id === 'string' && /^[0-9A-F]{10}$/.test(result.id)) {
      success(result.id, result.duplicate === true);
    } else {
      failure(status === 429 ? 'rate_limit' : result?.error);
    }
  });

  window.pmOffer = { open, close: () => dialog.close() };
})();
