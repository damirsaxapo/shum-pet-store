'use strict';
const products = [
  {
    "id": "lead",
    "name": "Поводок «Виток»",
    "pet": "Собакам",
    "activity": "walk",
    "group": "Прогулка",
    "colors": [
      "Кобальт",
      "Мандарин"
    ],
    "description": "Плетёный нейлоновый поводок с металлическим карабином и мягкой петлёй для руки.",
    "sizes": [
      {
        "label": "1,8 м",
        "price": 2490,
        "detail": "Длина 1,8 м для городских прогулок."
      },
      {
        "label": "3 м",
        "price": 2890,
        "detail": "Длина 3 м для прогулок с большим запасом свободы."
      }
    ]
  },
  {
    "id": "toy",
    "name": "Игрушка «Узел»",
    "pet": "Собакам",
    "activity": "play",
    "group": "Игра",
    "colors": [
      "Лайм",
      "Фиолет"
    ],
    "description": "Две петли для перетягивания и плотный центральный узел. Материал — плетёный хлопок.",
    "sizes": [
      {
        "label": "24 см",
        "price": 890,
        "detail": "Длина от петли до петли — 24 см."
      },
      {
        "label": "32 см",
        "price": 1090,
        "detail": "Длина от петли до петли — 32 см."
      }
    ]
  },
  {
    "id": "bed",
    "name": "Лежанка «Облако»",
    "pet": "Собакам и кошкам",
    "activity": "rest",
    "group": "Сон",
    "colors": [
      "Сирень",
      "Шалфей"
    ],
    "description": "Круглая вельветовая лежанка с мягким высоким бортиком. Сравните внутреннее место с тем, сколько занимает спящий питомец.",
    "sizes": [
      {
        "label": "Ø 55 см",
        "price": 3890,
        "detail": "Внешний диаметр 55 см, спальное место внутри бортика — 35 см."
      },
      {
        "label": "Ø 70 см",
        "price": 4890,
        "detail": "Внешний диаметр 70 см, спальное место внутри бортика — 50 см."
      }
    ]
  },
  {
    "id": "bowl",
    "name": "Миска «Волна»",
    "pet": "Собакам и кошкам",
    "activity": "eat",
    "group": "Кормление",
    "colors": [
      "Ультрамарин",
      "Коралл"
    ],
    "description": "Глазурованная керамика с рельефным краем. Подойдёт для воды или корма.",
    "sizes": [
      {
        "label": "500 мл",
        "price": 1590,
        "detail": "Вместимость 500 мл, внешний диаметр 15 см."
      },
      {
        "label": "800 мл",
        "price": 1990,
        "detail": "Вместимость 800 мл, внешний диаметр 18 см."
      }
    ]
  },
  {
    "id": "bag",
    "name": "Сумка «Маршрут»",
    "pet": "Собакам",
    "activity": "walk",
    "group": "Прогулка",
    "colors": [
      "Мандарин"
    ],
    "description": "Поясная сумка для ключей, пакетиков и мелочей. Основное отделение закрывается на молнию, длина ремня регулируется.",
    "sizes": [
      {
        "label": "1 л",
        "price": 1890,
        "detail": "Основное отделение 20 × 12 см, глубина 5 см. Ремень регулируется от 65 до 115 см."
      }
    ]
  },
  {
    "id": "mouse",
    "name": "Мышка «Шорох»",
    "pet": "Кошкам",
    "activity": "play",
    "group": "Игра",
    "colors": [
      "Сирень"
    ],
    "description": "Лёгкая фетровая мышка с плетёным хвостом. Её удобно катнуть по полу или спрятать за угол коробки для игры в засаду.",
    "sizes": [
      {
        "label": "8 см",
        "price": 490,
        "detail": "Длина корпуса 8 см, хвост 9 см. Уши из мягкого фетра."
      }
    ]
  },
  {
    "id": "blanket",
    "name": "Плед «Привал»",
    "pet": "Собакам и кошкам",
    "activity": "rest",
    "group": "Сон",
    "colors": [
      "Шалфей"
    ],
    "description": "Мягкий флисовый плед с окантовкой. Постелите его на диван, на сиденье в машине или на пол в гостях.",
    "sizes": [
      {
        "label": "80 × 60 см",
        "price": 2190,
        "detail": "В развороте 80 × 60 см. Подходит для небольшой лежанки или кресла."
      }
    ]
  },
  {
    "id": "mat",
    "name": "Коврик «Берег»",
    "pet": "Собакам и кошкам",
    "activity": "eat",
    "group": "Кормление",
    "colors": [
      "Абрикос"
    ],
    "description": "Гибкий силиконовый коврик с невысоким бортиком. На него помещаются миски для корма и воды.",
    "sizes": [
      {
        "label": "45 × 30 см",
        "price": 990,
        "detail": "Основание 45 × 30 см, бортик 1 см. Разместите миски внутри приподнятого края."
      }
    ]
  }
];
const kits={walk:[0,1],home:[2,3]};
const $=selector=>document.querySelector(selector);
const format=new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0});
const key='shum-pet-store:cart:v1';
const cartModal=$('#cart-modal'),cartContent=$('#cart-content'),toast=$('#toast');
let stage='bag',courier=false,toastTimer;
let activeKit=new URLSearchParams(location.search).get('kit')==='home'?'home':'walk';
let lastOptions=[];
try {lastOptions=JSON.parse(sessionStorage.getItem('shum:options'))||[];} catch {}
const choices=products.map((product,i)=>{
  const value=lastOptions[i]||{};
  return {color:product.colors[value.color] && Number.isInteger(value.color)?value.color:0,
    size:product.sizes[value.size] && Number.isInteger(value.size)?value.size:0};
});
const skus=new Map();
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
  if (!card) return;
  const image=card.querySelector('img'); image.src=item.image;image.alt=item.name+', '+item.color;
  card.querySelector('.meta').textContent=item.color+' · '+item.size;
  card.querySelector('.buy strong').textContent=format.format(item.price);
}

const kitPage=$('#kits'),productPage=$('[data-product]');
function updateProduct() {
  const index=Number(productPage.dataset.product),item=selected(index);
  $('#pdp-photo').src=item.image;
  $('#pdp-photo').alt=item.name+' · '+item.color;
  $('#pdp-fit').textContent=item.detail;
  $('#pdp-price').textContent=format.format(item.price);
}
function changeOption(event) {
  const select=event.target.closest('select[data-choice]');
  if(!select)return;
  const index=Number(select.dataset.index);
  choices[index][select.dataset.choice]=Number(select.value);
  try{sessionStorage.setItem('shum:options',JSON.stringify(choices));}catch{}
  if(productPage) updateProduct();
  if(kitPage){
    const id=select.id;
    renderKit();
    document.getElementById(id)?.focus({preventScroll:true});
  }
}
if(productPage) {
  const index=Number(productPage.dataset.product);
  $('#pdp-options').innerHTML=selectors(index,'detail');
  productPage.addEventListener('change',changeOption);
  $('#pdp-add').addEventListener('click',()=>{if(addItems([selected(index)])){showBag();cartModal.showModal();}else notify('В корзине уже 99 штук этого варианта');});
  updateProduct();
}
if(kitPage) {
  kitPage.addEventListener('change',changeOption);
  document.querySelectorAll('[data-kit]').forEach(button=>button.addEventListener('click',()=>{activeKit=button.dataset.kit;renderKit();}));
  $('#add-kit').addEventListener('click',()=>{
    if(!addItems(kits[activeKit].map(selected))){$('#kit-error').textContent='В корзине уже 99 штук одного из вариантов.';return;}
    showBag();cartModal.showModal();
  });
  renderKit();
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-add]');
  if(button)addOne(selected(Number(button.dataset.add)));
});
products.forEach((_,i)=>syncCatalog(i));
if($('#catalog')){
function applyFilters(){
  const pet=$('[data-filter][aria-pressed=true]').dataset.filter;
  const activity=$('[data-activity][aria-pressed=true]').dataset.activity;
  let visible=0;
  document.querySelectorAll('.product').forEach(card=>{
    const index=Number(card.dataset.index);
    const p=products[index], name=p.pet.toLowerCase();
    const matchesPet=pet==='0' || name.includes(pet==='1'?'собакам':'кошкам');
    card.hidden=!(matchesPet && (activity==='all' || activity===p.activity));if(!card.hidden) visible++;
  });
  $('#no-products').hidden=visible!==0;$('#filter-status').textContent='Товаров в подборке: '+visible;
}
function press(selector,active){document.querySelectorAll(selector).forEach(button=>button.setAttribute('aria-pressed',button===active));}
for(const selector of ['[data-filter]','[data-activity]']){
  document.querySelectorAll(selector).forEach(button=>button.addEventListener('click',()=>{press(selector,button);applyFilters();
    }));
}
$('#reset-filters').addEventListener('click',()=>{
  press('[data-filter]',$('[data-filter="0"]'));press('[data-activity]',$('[data-activity="all"]'));applyFilters();
  $('[data-activity="all"]').focus();
});

  applyFilters();
}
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
    case 'catalog': cartModal.close(); location.href='catalog.html'; break;
    case 'checkout': showCheckout(); break;
    case 'bag': showBag(); cartContent.querySelector('button')?.focus(); break;
    case 'finish': finish(); break;
  }
});
document.querySelector('#cart-open').addEventListener('click', () => { showBag(); cartModal.showModal(); });
for (const modal of [cartModal]) {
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

window.addEventListener('pageshow',()=>{
  cart=readCart();
  $('#counter').textContent=count();
  if(cartModal.open) showBag();
});
