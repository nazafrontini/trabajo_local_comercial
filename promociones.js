// Datos de productos (id, marca, línea, nombre, precio)
const DATA = [
  {id:101,brand:"Nike",  line:"Mercurial", name:"Mercurial Vapor 15 Elite FG",   price:499999},
  {id:102,brand:"Nike",  line:"Mercurial", name:"Mercurial Superfly 9 Pro FG",   price:369999},
  {id:111,brand:"Nike",  line:"Tiempo",    name:"Tiempo Legend 10 Pro FG",       price:329999},
  {id:121,brand:"Nike",  line:"Hypervenom",name:"Hypervenom Phantom III DF FG",  price:299999},
  {id:131,brand:"Nike",  line:"Phantom",   name:"Phantom GX II Elite FG",        price:459999},

  {id:201,brand:"Adidas",line:"F50",       name:"F50 Elite FG",                  price:489999},
  {id:202,brand:"Adidas",line:"F50",       name:"F50 League TF",                 price:219999},
  {id:211,brand:"Adidas",line:"Predator",  name:"Predator Elite FG",             price:469999},
  {id:212,brand:"Adidas",line:"Predator",  name:"Predator Accuracy.3 TF",        price:179999},
  {id:221,brand:"Adidas",line:"Copa",      name:"Copa Pure II Elite FG",         price:439999},
];


// Para la promo 3x2: sólo aplican estos IDs
const ELIGIBLE_3X2 = new Set([101,201,211]);

// Referencias a elementos del DOM
const $rows = document.getElementById("rows");
const $subtotal = document.getElementById("subtotal");
const $descuento = document.getElementById("descuento");
const $total = document.getElementById("total");

// Formato de moneda ARS
const fmt = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });


function renderRows(){
  $rows.innerHTML = "";
  DATA.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="name-cell">
        <strong>${p.brand} · ${p.name}</strong>
        <span class="line-cell">${p.line}</span>
      </td>
      <td><span class="price-badge">${fmt.format(p.price)}</span></td>
      <td><input class="qty" type="number" min="0" step="1" value="0" data-id="${p.id}"></td>
    `;
    $rows.appendChild(tr);
  });
}

// Lee cantidades ingresadas
function getCart(){
  return [...document.querySelectorAll(".qty")].map(i => ({
    id: Number(i.dataset.id),
    qty: Math.max(0, parseInt(i.value || "0", 10))
  }));
}

// Subtotal sin descuentos
function calcSubtotal(cart){
  let s = 0;
  cart.forEach(it => {
    const p = DATA.find(d => d.id === it.id);
    if (p) s += p.price * it.qty;
  });
  return s;
}

/*
  DESCUENTOS (versión simple, por producto)

  - 2x50: por cada pareja en el MISMO producto, 50% en el segundo.
           desc = floor(qty/2) * (precio * 0.5)

  - 3x2:  sólo si el producto está en ELIGIBLE_3X2
           por cada trío, uno sale gratis (gratis = 1 * precio)
           desc = floor(qty/3) * precio

  - 10%:  si subtotal >= 30000, desc = subtotal * 0.1
*/

// 2x50 por producto
function discount_2x50(cart){
  let d = 0;
  cart.forEach(it => {
    const p = DATA.find(d => d.id === it.id);
    if (!p) return;
    const parejas = Math.floor(it.qty / 2);
    d += parejas * (p.price * 0.5);
  });
  return d;
}

// 3x2 por producto (sólo elegibles)
function discount_3x2(cart){
  let d = 0;
  cart.forEach(it => {
    if (!ELIGIBLE_3X2.has(it.id)) return;
    const p = DATA.find(d => d.id === it.id);
    if (!p) return;
    const trios = Math.floor(it.qty / 3);
    d += trios * p.price; // uno gratis por cada trío
  });
  return d;
}

function discount_10off(subtotal){
  return subtotal >= 30000 ? subtotal * 0.1 : 0;
}

// Recalcula y pinta resultados
function recalc(){
  const cart = getCart();
  const subtotal = calcSubtotal(cart);
  const selected = document.querySelector('input[name="promo"]:checked')?.value || "2x50";

  let desc = 0;
  if (selected === "2x50") desc = discount_2x50(cart);
  if (selected === "3x2")  desc = discount_3x2(cart);
  if (selected === "10off") desc = discount_10off(subtotal);

  const total = Math.max(0, subtotal - desc);

  $subtotal.textContent = fmt.format(subtotal);
  $descuento.textContent = fmt.format(desc);
  $total.textContent = fmt.format(total);
}

function bind(){
  document.addEventListener("input", e => {
    if (e.target.matches(".qty")) recalc();
  });
  document.addEventListener("change", e => {
    if (e.target.matches('input[name="promo"]')) recalc();
  });
}

// Inicializa
renderRows();
bind();
recalc();
