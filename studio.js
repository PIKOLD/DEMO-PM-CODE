// Публичные настройки. Секреты и ID получателей здесь не нужны.
window.PM_CONFIG = {
  endpoint: '',
  // До подтверждения рабочего чата контакты посетителей не принимаются.
  previewOffer: true,
  events: true,
  phone: '+79124262066',
  telegram: 'https://t.me/+79124262066',
  whatsapp: 'https://wa.me/79119941205',
  vk: 'https://vk.me/pmcodespb',
  about: 'https://n727890.yclients.com/company/686324/about',
  address: 'Санкт-Петербург, Парфёновская ул., 14 к1, 2 этаж',
  route: 'https://yandex.ru/maps/?rtext=~59.9006364%2C30.31271819&rtt=auto',
  walk: 'https://yandex.ru/maps/?rtext=~59.9006364%2C30.31271819&rtt=pd'
};

// Отдельная проверка получателя. Только фиксированный пример, код выдаётся в личном чате.
const pmApi = 'https://bba7pgopg335sp3ou38i.containers.yandexcloud.net/';
if (new URLSearchParams(location.search).get('check') === 'telegram') {
  window.PM_CONFIG.testDelivery = true;
  window.PM_CONFIG.events = false;
  window.PM_CONFIG.endpoint = pmApi + 'trial/leads';
} else if (location.origin === 'https://pikold.github.io' && location.pathname.startsWith('/DEMO-PM-CODE/')) {
  window.PM_CONFIG.endpoint = pmApi + 'api/leads';
  window.PM_CONFIG.checkRecipient = true;
}
