'use strict';
const products = [
  {
    "id": "lead",
    "group": "Прогулка",
    "name": "Поводок «Виток»",
    "color": "Кобальт",
    "price": 2490,
    "pet": "Собакам",
    "description": "Плетёный поводок с округлым карабином и мягкой петлёй для ладони.",
    "spec": "Длина 1,8 м · нейлон, металл"
  },
  {
    "id": "toy",
    "group": "Игра",
    "name": "Игрушка «Узел»",
    "color": "Лайм",
    "price": 890,
    "pet": "Собакам",
    "description": "Фактурный хлопковый канат для совместных игр в перетяжки.",
    "spec": "Длина 24 см · плетёный хлопок"
  },
  {
    "id": "bed",
    "group": "Сон",
    "name": "Лежанка «Облако»",
    "color": "Сирень",
    "price": 3890,
    "pet": "Собакам и кошкам",
    "description": "Круглая лежанка с бархатистым бортиком для любителей спать клубком.",
    "spec": "Диаметр 55 см · вельвет, наполнитель"
  },
  {
    "id": "bowl",
    "group": "Кормление",
    "name": "Миска «Волна»",
    "color": "Ультрамарин",
    "price": 1590,
    "pet": "Собакам и кошкам",
    "description": "Устойчивая глазурованная миска для воды и корма с рельефным краем.",
    "spec": "Объём 500 мл · глазурованная керамика"
  }
];
const format = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const key = 'shum-pet-store:cart:v1';
const cartModal = document.querySelector('#cart-modal');
const productModal = document.querySelector('#product-modal');
const cartContent = document.querySelector('#cart-content');
const toast = document.querySelector('#toast');
let toastTimer;
let stage = 'bag';
let courier = false;
function readCart() {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  return products.map(product => {
    const n = stored[product.id];
    return Number.isInteger(n) && n > 0 ? Math.min(n, 99) : 0;
  });
}
let cart = readCart();
function count() { return cart.reduce((total, n) => total + n, 0); }
function total() { return cart.reduce((sum, n, index) => sum + n * products[index].price, 0); }
function persist() {
  try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(products.map((p, index) => [p.id, cart[index]])))); } catch {}
  document.querySelector('#counter').textContent = count();
}
function notify(text) {
  clearTimeout(toastTimer);
  toast.textContent = text;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
function add(index) {
  if (cart[index] >= 99) { notify('Максимум 99 штук одного товара'); return; }
  cart[index]++;
  persist();
  notify(products[index].name + ' — в корзине');
}
function productDetail(index) {
  const product = products[index];
  document.querySelector('#product-content').innerHTML = `<div class="product-layout"><img src="assets/${product.id}.webp" alt="${product.name}, ${product.color}"><div class="product-info"><div class="overline">${product.group}</div><h2 id="product-name">${product.name}</h2><p>${product.description}</p><p class="meta">${product.spec}<br>Цвет — ${product.color}. ${product.pet}.</p><strong>${format.format(product.price)}</strong><button class="cta" data-product-add="${index}">В корзину</button></div></div>`;
  productModal.showModal();
}
function showBag() {
  stage = 'bag';
  if (!count()) {
    cartContent.innerHTML = '<div class="empty"><h3>Здесь пока пусто</h3><p class="cart-note">Добавьте вещи из каталога, чтобы собрать свой набор.</p><button class="cta" data-action="catalog">В каталог</button></div>';
    return;
  }
  const lines = products.map((p, index) => {
    if (!cart[index]) return '';
    return `<div class="line-item"><img src="assets/${p.id}.webp" alt=""><div class="line-info"><strong>${p.name}</strong><div class="quantity"><button aria-label="Уменьшить количество, ${p.name}" data-change="-1" data-index="${index}">−</button><span>${cart[index]}</span><button aria-label="Увеличить количество, ${p.name}" data-change="1" data-index="${index}" ${cart[index] === 99 ? 'disabled' : ''}>+</button></div></div><b>${format.format(cart[index] * p.price)}</b></div>`;
  }).join('');
  cartContent.innerHTML = `<div class="cart-body">${lines}<div class="sum"><span>Товары</span><strong>${format.format(total())}</strong></div><p class="cart-note">Способ доставки можно выбрать на следующем шаге.</p><button class="cta" data-action="checkout">К оформлению</button></div>`;
}
function showCheckout() {
  stage = 'checkout';
  cartContent.innerHTML = `<div class="cart-body"><h3>Оформление</h3><p class="cart-note">Пробный заказ без оплаты и отправки. Личные данные не нужны.</p><label>Получение<select id="shipping"><option value="pickup">Самовывоз · бесплатно</option><option value="courier">Курьером · 350 ₽</option></select></label><div class="sum"><span>Итого</span><strong id="grand-total"></strong></div><div class="cart-actions"><button class="text-link" data-action="bag">Назад</button><button class="cta" data-action="finish">Оформить демозаказ</button></div></div>`;
  const shipping = document.querySelector('#shipping');
  shipping.value = courier ? 'courier' : 'pickup';
  const update = () => {
    courier = shipping.value === 'courier';
    document.querySelector('#grand-total').textContent = format.format(total() + (courier ? 350 : 0));
  };
  shipping.addEventListener('change', update);
  update();
  shipping.focus();
}
function finish() {
  const amount = format.format(total() + (courier ? 350 : 0));
  const quantity = count();
  cart.fill(0);
  persist();
  stage = 'done';
  cartContent.innerHTML = `<div class="cart-body"><h3>Демозаказ собран!</h3><p class="cart-note">Товаров — ${quantity} шт. Получение — ${courier ? 'курьером' : 'самовывоз'}. Итоговая сумма — ${amount}. Это пример оформления.</p><button class="cta" data-action="catalog">Вернуться в каталог</button></div>`;
  cartContent.querySelector('button').focus();
}
document.querySelector('.products').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-detail')) productDetail(Number(button.dataset.detail));
  if (button.hasAttribute('data-add')) add(Number(button.dataset.add));
});
productModal.addEventListener('click', event => {
  const button = event.target.closest('[data-product-add]');
  if (button) { productModal.close(); add(Number(button.dataset.productAdd)); }
});
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', item === button));
  const filter = Number(button.dataset.filter);
  document.querySelectorAll('.product').forEach((element, index) => {
    const pet = products[index].pet.toLowerCase();
    element.hidden = filter === 1 ? !pet.includes('собакам') : filter === 2 ? !pet.includes('кошкам') : false;
  });
}));
cartContent.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-change')) {
    const index = Number(button.dataset.index);
    cart[index] = Math.max(0, Math.min(99, cart[index] + Number(button.dataset.change)));
    persist();
    showBag();
    const next = cartContent.querySelector('[data-index="' + index + '"][data-change="' + button.dataset.change + '"]:not(:disabled)') || cartContent.querySelector('button');
    if (next) next.focus();
    return;
  }
  switch (button.dataset.action) {
    case 'catalog': cartModal.close(); location.hash = 'catalog'; document.querySelector('[data-filter]').focus({ preventScroll: true }); break;
    case 'checkout': showCheckout(); break;
    case 'bag': showBag(); cartContent.querySelector('button')?.focus(); break;
    case 'finish': finish(); break;
  }
});
document.querySelector('#cart-open').addEventListener('click', () => { showBag(); cartModal.showModal(); });
for (const modal of [cartModal, productModal]) {
  modal.querySelector('.close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    const rect = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
  });
}
window.addEventListener('storage', event => {
  if (event.key !== key) return;
  cart = readCart();
  document.querySelector('#counter').textContent = count();
  if (cartModal.open && stage !== 'done') {
    if (stage === 'checkout' && count()) showCheckout(); else showBag();
  }
});
document.querySelector('#counter').textContent = count();

