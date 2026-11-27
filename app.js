'use strict';
const products = [
  {id:'lead', name:'Поводок «Виток»', pet:'Собакам', activity:'walk', group:'Прогулка', colors:['Кобальт','Мандарин'],
    description:'Плетёный нейлоновый поводок с металлическим карабином и мягкой петлёй для руки.',
    sizes:[{label:'1,8 м',price:2490,detail:'Длина 1,8 м для городских прогулок.'},{label:'3 м',price:2890,detail:'Длина 3 м для прогулок с большим запасом свободы.'}]},
  {id:'toy', name:'Игрушка «Узел»', pet:'Собакам', activity:'play', group:'Игра', colors:['Лайм','Фиолет'],
    description:'Две петли для перетягивания и плотный центральный узел. Материал — плетёный хлопок.',
    sizes:[{label:'24 см',price:890,detail:'Длина от петли до петли — 24 см.'},{label:'32 см',price:1090,detail:'Длина от петли до петли — 32 см.'}]},
  {id:'bed', name:'Лежанка «Облако»', pet:'Собакам и кошкам', activity:'rest', group:'Сон', colors:['Сирень','Шалфей'],
    description:'Круглая вельветовая лежанка с мягким высоким бортиком. Сравните внутреннее место с тем, сколько занимает спящий питомец.',
    sizes:[{label:'Ø 55 см',price:3890,detail:'Внешний диаметр 55 см, спальное место внутри бортика — 35 см.'},{label:'Ø 70 см',price:4890,detail:'Внешний диаметр 70 см, спальное место внутри бортика — 50 см.'}]},
  {id:'bowl', name:'Миска «Волна»', pet:'Собакам и кошкам', activity:'eat', group:'Кормление', colors:['Ультрамарин','Коралл'],
    description:'Глазурованная керамика с рельефным краем. Подойдёт для воды или корма.',
    sizes:[{label:'500 мл',price:1590,detail:'Вместимость 500 мл, внешний диаметр 15 см.'},{label:'800 мл',price:1990,detail:'Вместимость 800 мл, внешний диаметр 18 см.'}]}
];
const kits = {walk:[0,1], home:[2,3]};
const format = new Intl.NumberFormat('ru-RU', {style:'currency',currency:'RUB',maximumFractionDigits:0});
const key = 'shum-pet-store:cart:v1';
const cartModal = document.querySelector('#cart-modal'), productModal = document.querySelector('#product-modal');
const cartContent = document.querySelector('#cart-content'), toast = document.querySelector('#toast');
const $ = selector => document.querySelector(selector);
let stage = 'bag', courier = false, toastTimer;
let activeKit = 'walk', openedProduct = 0;
const choices = products.map(()=>({color:0,size:0}));
const skus = new Map();
function variant(index, color, size) {
  const product = products[index], option = product.sizes[size];
  return {sku:color || size ? product.id+'-'+color+'-'+size : product.id, name:product.name,
    color:product.colors[color], size:option.label, price:option.price, detail:option.detail,
    image:'assets/'+product.id+(color ? '-alt' : '')+'.webp'};
}
products.forEach((p,i)=>p.colors.forEach((_,c)=>p.sizes.forEach((_,s)=>{
  const item = variant(i,c,s); skus.set(item.sku,item);
})));
function selected(index) {const {color,size}=choices[index];return variant(index,color,size);}
function readCart() {
  const safe = {};
  try {
    const stored = JSON.parse(localStorage.getItem(key)) || {};
    for (const [sku,quantity] of Object.entries(stored)) {
      if (skus.has(sku) && Number.isInteger(quantity) && quantity>0) safe[sku] = Math.min(99,quantity);
    }
  } catch {}
  return safe;
}
let cart = readCart();
function count(){return Object.values(cart).reduce((sum,quantity)=>sum+quantity,0);}
function total(){return Object.entries(cart).reduce((sum,[sku,n])=>sum+n*skus.get(sku).price,0);}
function persist(){
  try {localStorage.setItem(key,JSON.stringify(cart));} catch {}
  $('#counter').textContent=count();
}
function notify(text){
  clearTimeout(toastTimer); toast.textContent=text; toast.classList.add('show');
  toastTimer=setTimeout(()=>toast.classList.remove('show'),2200);
}
function addItems(items){
  if (items.some(item=>(cart[item.sku]||0)>=99)) return false;
  for (const item of items) cart[item.sku]=(cart[item.sku]||0)+1;
  persist(); return true;
}
function addOne(item){notify(addItems([item]) ? item.name+' · '+item.color+' — в корзине' : 'В корзине уже 99 штук этого варианта');}
function selectors(index,prefix) {
  const product=products[index], choice=choices[index];
  return '<div class="variant-fields">' + [['color','Цвет',product.colors],['size','Размер',product.sizes.map(s=>s.label)]]
    .map(([field,label,options])=>`<label>${label}<select id="${prefix}-${index}-${field}" data-index="${index}" data-choice="${field}" aria-label="${label}, ${product.name}">${options.map((v,j)=>`<option value="${j}" ${choice[field]===j?'selected':''}>${v}</option>`).join('')}</select></label>`).join('') + '</div>';
}
function productDetail(index) {
  openedProduct=index;
  const item=selected(index),p=products[index];
  $('#product-content').innerHTML=`<div class="product-layout"><img src="${item.image}" alt="${p.name}, ${item.color}"><div class="product-info"><div class="overline">${p.group}</div><h2 id="product-name">${p.name}</h2><p>${p.description}</p>${selectors(index,'detail')}<div class="spec-note">${item.detail}</div><strong>${format.format(item.price)}</strong><button class="cta" data-product-add>В корзину</button></div></div>`;
  if (!productModal.open) productModal.showModal();
}
function renderKit() {
  const indices=kits[activeKit];
  document.querySelectorAll('[data-kit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kit===activeKit));
  $('#kit-scene').innerHTML=indices.map(index=>{
    const item=selected(index);return `<figure><img loading="lazy" src="${item.image}" alt="${item.name}, ${item.color}"><figcaption>${item.color}</figcaption></figure>`;
  }).join('');
  $('#kit-parts').innerHTML=indices.map(index=>{
    const item=selected(index);return `<div class="kit-part"><div class="part-title"><h3>${item.name}</h3><strong>${format.format(item.price)}</strong></div>${selectors(index,'kit')}<small>${item.detail}</small></div>`;
  }).join('');
  $('#kit-total').textContent=format.format(indices.reduce((sum,index)=>sum+selected(index).price,0));
  $('#kit-error').textContent='';
}
function syncCatalog(index) {
  const item=selected(index),card=document.querySelector('.product[data-index="'+index+'"]');
  const image=card.querySelector('img'); image.src=item.image;image.alt=item.name+', '+item.color;
  card.querySelector('.meta').textContent=item.color+' · '+item.size;
  card.querySelector('.buy strong').textContent=format.format(item.price);
}
function changeVariant(event) {
  const select=event.target.closest('[data-choice]');
  if (!select) return;
  const id=select.id,index=Number(select.dataset.index);
  choices[index][select.dataset.choice]=Number(select.value);
  syncCatalog(index);renderKit();if(productModal.open) productDetail(index);
  document.getElementById(id)?.focus({preventScroll:true});
}
$('#kits').addEventListener('change',changeVariant);
productModal.addEventListener('change',changeVariant);
document.querySelectorAll('[data-kit]').forEach(button=>button.addEventListener('click',()=>{activeKit=button.dataset.kit;renderKit();}));
$('#add-kit').addEventListener('click',()=>{
  const items=kits[activeKit].map(selected);
  if(!addItems(items)) {$('#kit-error').textContent='Один из вариантов достиг лимита 99 штук. Измените количество в корзине.';return;}
  showBag();cartModal.showModal();
});
document.querySelector('.products').addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button) return;
  if(button.hasAttribute('data-detail')) productDetail(Number(button.dataset.detail));
  if(button.hasAttribute('data-add')) addOne(selected(Number(button.dataset.add)));
});
productModal.addEventListener('click',event=>{
  if(event.target.closest('[data-product-add]')) {productModal.close();addOne(selected(openedProduct));}
});
function applyFilters(){
  const pet=$('[data-filter][aria-pressed=true]').dataset.filter;
  const activity=$('[data-activity][aria-pressed=true]').dataset.activity;
  let visible=0;
  document.querySelectorAll('.product').forEach((card,index)=>{
    const p=products[index], name=p.pet.toLowerCase();
    const matchesPet=pet==='0' || name.includes(pet==='1'?'собакам':'кошкам');
    card.hidden=!(matchesPet && (activity==='all' || activity===p.activity));if(!card.hidden) visible++;
  });
  $('#no-products').hidden=visible!==0;$('#filter-status').textContent='Товаров в подборке: '+visible;
}
function press(selector,active){document.querySelectorAll(selector).forEach(button=>button.setAttribute('aria-pressed',button===active));}
for(const selector of ['[data-filter]','[data-activity]']){
  document.querySelectorAll(selector).forEach(button=>button.addEventListener('click',()=>{press(selector,button);applyFilters();
    if (button.dataset.activity === "walk" || button.dataset.activity === "play") activeKit = "walk";
    if (button.dataset.activity === "rest" || button.dataset.activity === "eat" || button.dataset.filter === "2") activeKit = "home";
    renderKit();}));
}
$('#reset-filters').addEventListener('click',()=>{
  press('[data-filter]',$('[data-filter="0"]'));press('[data-activity]',$('[data-activity="all"]'));applyFilters();
  $('[data-activity="all"]').focus();
});
function showBag() {
  stage='bag';
  if(!count()) {
    cartContent.innerHTML='<div class="empty"><h3>Здесь пока пусто</h3><p class="cart-note">Добавьте вещи из каталога или соберите набор.</p><button class="cta" data-action="catalog">В каталог</button></div>';return;
  }
  const lines=Object.entries(cart).map(([sku,quantity])=>{
    const p=skus.get(sku);
    return `<div class="line-item"><img src="${p.image}" alt=""><div class="line-info"><strong>${p.name}</strong><small>${p.color} · ${p.size}</small><div class="quantity"><button aria-label="Уменьшить количество, ${p.name}, ${p.color}, ${p.size}" data-change="-1" data-sku="${sku}">−</button><span>${quantity}</span><button aria-label="Увеличить количество, ${p.name}, ${p.color}, ${p.size}" data-change="1" data-sku="${sku}" ${quantity===99?'disabled':''}>+</button></div></div><b>${format.format(p.price*quantity)}</b></div>`;
  }).join('');
  cartContent.innerHTML=`<div class="cart-body">${lines}<div class="sum"><span>Товары</span><strong>${format.format(total())}</strong></div><p class="cart-note">Способ доставки можно выбрать на следующем шаге.</p><button class="cta" data-action="checkout">К оформлению</button></div>`;
}
function showCheckout() {
  stage = 'checkout';
  const review = Object.entries(cart).map(([sku,qty]) => {
    const item = skus.get(sku);
    return `<li><b>${item.name}</b> · ${item.color}, ${item.size} · ${qty} шт.</li>`;
  }).join('');
  cartContent.innerHTML = `<div class="cart-body"><h3>Оформление</h3><ul class="review-items">${review}</ul><p class="cart-note">Пробный заказ без оплаты и отправки. Личные данные не нужны.</p><label>Получение<select id="shipping"><option value="pickup">Самовывоз · бесплатно</option><option value="courier">Курьером · 350 ₽</option></select></label><div class="sum"><span>Итого</span><strong id="grand-total"></strong></div><div class="cart-actions"><button class="text-link" data-action="bag">Назад</button><button class="cta" data-action="finish">Оформить демозаказ</button></div></div>`;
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
  cart = {};
  persist();
  stage = 'done';
  cartContent.innerHTML = `<div class="cart-body"><h3>Демозаказ собран!</h3><p class="cart-note">Товаров — ${quantity} шт. Получение — ${courier ? 'курьером' : 'самовывоз'}. Итоговая сумма — ${amount}. Это пример оформления.</p><button class="cta" data-action="catalog">Вернуться в каталог</button></div>`;
  cartContent.querySelector('button').focus();
}
cartContent.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-change')) {
    const sku = button.dataset.sku;
    cart[sku] = Math.max(0,Math.min(99,cart[sku]+Number(button.dataset.change)));
    if (!cart[sku]) delete cart[sku];
    persist();
    showBag();
    const next = cartContent.querySelector('[data-sku="' + sku + '"][data-change="' + button.dataset.change + '"]:not(:disabled)') || cartContent.querySelector('button');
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
products.forEach((_,index)=>syncCatalog(index));
renderKit();
applyFilters();