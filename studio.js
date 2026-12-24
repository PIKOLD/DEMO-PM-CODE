// Публичные настройки. Секреты и ID получателей здесь не нужны.
window.PM_CONFIG = {
  endpoint: '',
  eventEndpoint: 'https://bba7pgopg335sp3ou38i.containers.yandexcloud.net/api/events',
  // Только для показа макета. Настроенный адрес приёма всегда имеет приоритет.
  previewOffer: true,
  events: true,
  phone: '+79124262066',
  telegram: '',
  whatsapp: 'https://wa.me/79119941205',
  vk: 'https://vk.me/pmcodespb',
  about: 'https://n727890.yclients.com/company/686324/about',
  address: 'Санкт-Петербург, Парфёновская ул., 14 к1, 2 этаж',
  route: 'https://yandex.ru/maps/?rtext=~59.9006364%2C30.31271819&rtt=auto',
  walk: 'https://yandex.ru/maps/?rtext=~59.9006364%2C30.31271819&rtt=pd'
};

// Отдельная проверка получателя. Только фиксированный пример, код выдаётся в личном чате.
if (!window.PM_CONFIG.endpoint && new URLSearchParams(location.search).get('check') === 'telegram') {
  window.PM_CONFIG.testDelivery = true;
  window.PM_CONFIG.events = false;
  window.PM_CONFIG.endpoint = 'https://bba7pgopg335sp3ou38i.containers.yandexcloud.net/trial/leads';
}
