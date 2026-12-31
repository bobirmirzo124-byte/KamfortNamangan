function berdim(id) {
  let it = db.items.find(x => x.id === id);
  if (!it) return;
  let cl = prompt("Mijoz ismi va telefoni:", "");
  if (cl === null) return;
  it.status = 'band'; it.start = Date.now(); it.client = cl || "Mijoz";
  save(); render();
}

function qabulQildim(id) {
  let it = db.items.find(x => x.id === id);
  if (!it) return;
  let ms = Date.now() - it.start;
  let div = it.unit === 'soat' ? 3600000 : 86400000;
  let count = Math.max(1, Math.ceil(ms / div));
  let total = count * it.price;
  if (confirm(`Mijoz: ${it.client}\nVaqt: ${fmt(ms)}\nHisob: ${count} ${it.unit} = ${total.toLocaleString()} so'm\n\nBo'shatasizmi?`)) {
    it.status = 'bosh'; it.start = null; it.client = '';
    save(); render();
  }
}

function delItem(id) {
  if (confirm("O'chirilsinmi?")) { db.items = db.items.filter(x => x.id !== id); save(); render(); }
}

function openOrder(id) {
  selectedItem = db.items.find(x => x.id === id);
  if (!selectedItem) return;
  document.getElementById('ordTitle').innerText = "Buyurtma: " + selectedItem.name;
  document.getElementById('ordModal').style.display = 'flex';
}

function closeModal() { document.getElementById('ordModal').style.display = 'none'; }

function submitOrder() {
  let name = document.getElementById('cName').value.trim();
  let phone = document.getElementById('cPhone').value.trim();
  let qty = document.getElementById('cQty').value.trim();
  let addr = document.getElementById('cAddr').value.trim();
  if (!name || !phone) return alert("Ism va telefon raqamingizni yozing!");
  db.orders.unshift({ id: Date.now(), item: selectedItem.name, type: selectedItem.type === 'ijara' ? 'Ijara' : 'Savdo', name, phone, qty, addr, time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) });
  save(); closeModal(); alert("Buyurtmangiz qabul qilindi!");
}

function renderOrders() {
  let box = document.getElementById('admOrders');
  if (!db.orders.length) { box.innerHTML = "Buyurtmalar yo'q."; return; }
  box.innerHTML = db.orders.map(o => `<div class="order-card"><b>[${o.type}] ${o.item}</b> (${o.time})<br>👤 ${o.name} | 📞 <a href="tel:${o.phone}">${o.phone}</a><br>📦 ${o.qty || '-'} | 📍 ${o.addr || '-'}<br><button class="btn btn-green" style="margin-top:6px;padding:6px" onclick="doneOrder(${o.id})">Yetkazildi</button></div>`).join('');
}

function doneOrder(id) { db.orders = db.orders.filter(x => x.id !== id); save(); renderOrders(); }

function fmt(ms) {
  if (!ms || ms < 0) return "00:00:00";
  let s = Math.floor(ms / 1000);
  return [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(v => v<10?"0"+v:v).join(":");
}

function render() {
  let q = document.getElementById('searchInp').value.toLowerCase();
  let list = db.items.filter(x => (tab === 'all' || x.type === tab) && x.name.toLowerCase().includes(q));
  let grid = document.getElementById('grid');
  if (!list.length) { grid.innerHTML = "Hozircha ma'lumot yo'q."; return; }
  grid.innerHTML = list.map(it => {
    let busy = it.status === 'band';
    let el = busy && it.start ? Date.now() - it.start : 0;
    return `<div class="card">${it.img ? `<img src="${it.img}">` : `<div class="no-img">Kamfort</div>`}<div class="card-body">${it.type === 'ijara' ? `<span class="badge ${busy ? 'b-busy' : 'b-free'}">${busy ? '🔴 BAND' : '🟢 BO‘SH'}</span>` : `<span class="badge b-free">🛒 SOTUVDA</span>`}<div class="title">${it.name}</div><div class="price">${it.price.toLocaleString()} so'm / ${it.unit}</div>${it.type === 'ijara' && busy ? `<div class="timer-box"><div style="font-size:12px">${isAdmin ? it.client : 'Ijarada'}</div><div class="timer-val" id="tm-${it.id}">${fmt(el)}</div></div>` : ''}<div class="actions"><button class="btn btn-primary" onclick="openOrder(${it.id})">Buyurtma berish</button>${isAdmin && it.type === 'ijara' ? (!busy ? `<button class="btn btn-green" onclick="berdim(${it.id})">Berdim (Taymer)</button>` : `<button class="btn btn-red" onclick="qabulQildim(${it.id})">Qabul qildim</button>`) : ''}${isAdmin ? `<button class="btn btn-gray" onclick="delItem(${it.id})">O'chirish</button>` : ''}</div></div></div>`;
  }).join('');
}

setInterval(() => { db.items.forEach(it => { if (it.type === 'ijara' && it.status === 'band' && it.start) { let el = document.getElementById('tm-' + it.id); if (el) el.innerText = fmt(Date.now() - it.start); } }); }, 1000);

function exportDB() { let a = document.createElement('a'); a.href = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db)); a.download = "kamfort-baza.json"; a.click(); }
function importDB(e) { let r = new FileReader(); r.onload = ev => { try { let d = JSON.parse(ev.target.result); if (d.items) { db = d; save(); render(); alert("Tiklandi!"); } } catch { alert("Xato fayl!"); } }; r.readAsText(e.target.files[0]); }

save(); render();
