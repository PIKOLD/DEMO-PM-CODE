// Прайс PM CODE. Суммы в рублях, длительность одного визита по данным записи.
// null вместо цены означает, что студия её не указала. Без onlineId запись через студию.
(() => {
  'use strict';
  const booking = 'https://n727890.yclients.com/';
  const personal = booking + 'company/686324/personal/';
  const contact = 'https://vk.me/pmcodespb';
  const staff = { yana: 1983509, anna: 4614975 };
  const masters = [
    { id: 'yana', name: 'Яна Тихомирова', role: 'Руководитель студии, топ-мастер и тренер' },
    { id: 'anna', name: 'Анна Чурбанова', role: 'Бровист' },
    { id: 'studio', name: 'Через студию', role: 'Мастера подберёт администратор' }
  ].map(master => ({
    ...master,
    online: Boolean(staff[master.id]),
    booking: staff[master.id] ? personal + 'select-services?o=m' + staff[master.id] : contact
  }));

  const groups = [
    { id: 'pm', title: 'Перманент' },
    { id: 'correction', title: 'Коррекция и обновление' },
    { id: 'removal', title: 'Удаление' },
    { id: 'brow', title: 'Брови и ресницы' },
    { id: 'combo', title: 'Комплексы' },
    { id: 'other', title: 'Другие услуги' }
  ];

  const services = [
    { id: 'powder', group: 'pm', title: 'Брови · пудровое напыление',
      prices: { yana: 15000 }, duration: '2 ч', onlineId: 9771244 },
    { id: 'hair', group: 'pm', title: 'Брови · волосковая техника',
      prices: { studio: 15000 }, duration: '3 ч', note: 'Мастер прорисовывает отдельные волоски.' },
    { id: 'lips', group: 'pm', title: 'Перманент губ',
      prices: { yana: 15000 }, duration: '2 ч 30 мин', onlineId: 9771256 },
    { id: 'eyes', group: 'pm', title: 'Межресничка',
      prices: { yana: 12000 }, duration: '2 ч', onlineId: 9771259 },
    { id: 'consult', group: 'pm', title: 'Консультация',
      prices: { yana: null }, duration: '1 ч', onlineId: 12501217 },

    { id: 'fix-brows', group: 'correction', title: 'Коррекция перманента бровей',
      prices: { yana: 8000 }, duration: '2 ч', onlineId: 9844784, note: 'Через 1–3 месяца после первого визита.' },
    { id: 'fix-eyes', group: 'correction', title: 'Коррекция межреснички',
      prices: { yana: 8000 }, duration: '2 ч', onlineId: 9844797 },
    { id: 'fix-lips', group: 'correction', title: 'Коррекция перманента губ',
      prices: { yana: 8000 }, duration: '2 ч', onlineId: 9844793 },
    { id: 'refresh', group: 'correction', title: 'Обновление перманента',
      prices: { yana: 12000 }, duration: '2 ч', onlineId: 15954184, note: 'Через 12–16 месяцев, если перманент делали в PM CODE.' },
    { id: 'repair', group: 'correction', title: 'Исправление работы другого мастера',
      prices: { yana: 15000 }, duration: '2 ч', onlineId: 15954197 },

    { id: 'laser', group: 'removal', title: 'Удаление перманента лазером',
      prices: { yana: 3500 }, duration: '30 мин', onlineId: 9730270 },
    { id: 'remover', group: 'removal', title: 'Удаление перманента ремувером',
      prices: { yana: 4500 }, duration: '1 ч', onlineId: 9730279 },

    { id: 'brow-tint', group: 'brow', title: 'Коррекция и окрашивание бровей',
      prices: { anna: 1500 }, duration: '1 ч 30 мин', onlineId: 9771330, note: 'Хной или краской.' },
    { id: 'brow-lift', group: 'brow', title: 'Ламинирование бровей',
      prices: { anna: 1500 }, duration: '1 ч', onlineId: 26417936 },
    { id: 'lash-lift', group: 'brow', title: 'Ламинирование ресниц',
      prices: { anna: 3000 }, duration: '1 ч 30 мин', onlineId: 9771317 },
    { id: 'lash-tint', group: 'brow', title: 'Окрашивание ресниц',
      prices: { studio: 800 }, duration: '30 мин' },

    // Эти же строки используются в разделе спецпредложений.
    { id: 'combo3', group: 'combo', title: 'Брови, веки и губы',
      prices: { yana: 33600 }, duration: '6 ч', note: 'Пудровые брови, межресничка и губы у Яны Тихомировой. Для волосковой техники уточните условия в студии.' },
    { id: 'combo-lash', group: 'combo', title: 'Брови и ламинирование ресниц',
      prices: { studio: null }, duration: '2 ч 30 мин', note: 'Коррекция и окрашивание бровей хной или краской, ламинирование ресниц. Стоимость комплекса на выбранную дату подскажет администратор.' },

    { id: 'peel', group: 'other', title: 'Карбоновый пилинг',
      prices: { yana: 2500, anna: 2500 }, duration: '30 мин', onlineId: 9730226 },
    { id: 'peel-course', group: 'other', title: 'Карбоновый пилинг · 5 процедур',
      prices: { yana: 10000, anna: 10000 }, duration: '', onlineId: 24636252, note: 'Абонемент.' },
    { id: 'tattoo', group: 'other', title: 'Мини-тату',
      prices: { studio: null }, duration: '2 ч', note: 'Стоимость зависит от размера и сложности рисунка. Покажите эскиз администратору.' }
  ].map(service => {
    const ids = Object.keys(service.prices);
    const online = Boolean(service.onlineId);
    const links = Object.fromEntries(ids.map(id => [
      id, online ? personal + 'short?o=m' + staff[id] + 's' + service.onlineId : contact
    ]));
    const link = ids.length === 1 ? links[ids[0]] : personal + 'short?o=s' + service.onlineId;
    return { note: '', ...service, online, links, booking: online ? link : contact };
  });

  window.PM_CATALOG = { booking, masters, groups, services };
})();
