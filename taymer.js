(function() {
    let timers = JSON.parse(localStorage.getItem('kamfort_timers')) || {};

    function saveTimers() {
        localStorage.setItem('kamfort_timers', JSON.stringify(timers));
    }

    function formatTime(ms) {
        if (!ms || ms < 0) return "00:00:00";
        let s = Math.floor(ms / 1000);
        let h = Math.floor(s / 3600);
        let m = Math.floor((s % 3600) / 60);
        let sec = s % 60;
        return [h, m, sec].map(v => v < 10 ? "0" + v : v).join(":");
    }

    function enhanceCards() {
        document.querySelectorAll('button').forEach(btn => {
            let txt = btn.innerText.trim().toLowerCase();
            // Kartochkani topish (kamida narx va nom bor blok)
            let card = btn.parentElement;
            while (card && card.parentElement && !card.innerText.includes("so'm") && !card.innerText.includes("so‘m")) {
                card = card.parentElement;
            }
            if (!card || card === document.body) return;

            // Tovar nomi va narxini olish
            let lines = card.innerText.split('\n').map(l => l.trim()).filter(Boolean);
            let priceLine = lines.find(l => l.includes("so'm") || l.includes("so‘m")) || "";
            let dailyPrice = Number(priceLine.replace(/[^\d]/g, '')) || 0;
            let titleLine = lines.find(l => !l.includes("BO‘SH") && !l.includes("BAND") && !l.includes("so'm") && !l.includes("so‘m") && l !== "Kamfort") || "Uskuna";
            let itemKey = titleLine + "_" + dailyPrice;

            // 1. Sariq "Band" tugmasini "Berdim" ga aylantirish
            if (txt === 'band' && !btn.dataset.upgraded) {
                btn.dataset.upgraded = "1";
                btn.innerText = "Berdim (Taymer)";
                btn.style.background = "#16a34a";
                btn.style.color = "#fff";

                btn.addEventListener('click', function() {
                    let mijoz = prompt("Mijoz ismi yoki telefoni:", "Mijoz");
                    timers[itemKey] = {
                        start: Date.now(),
                        client: mijoz || "Mijoz",
                        price: dailyPrice
                    };
                    saveTimers();
                }, true);
            }

            // 2. Band bo'lgandan keyingi "Bo'sh" / "Bo'shatish" tugmasini "Qabul qildim" ga aylantirish
            if ((txt === "bo'sh" || txt === "bo‘sh" || txt.includes("bo'shatish") || txt.includes("bo‘shatish")) && !btn.dataset.upgraded) {
                btn.dataset.upgraded = "1";
                btn.innerText = "Qabul qildim";
                btn.style.background = "#2563eb";
                btn.style.color = "#fff";

                btn.addEventListener('click', function() {
                    if (timers[itemKey]) {
                        let elapsed = Date.now() - timers[itemKey].start;
                        let days = Math.max(1, Math.ceil(elapsed / (1000 * 60 * 60 * 24)));
                        let total = days * (timers[itemKey].price || dailyPrice);
                        alert(
                            "Mijoz: " + timers[itemKey].client +
                            "\nIshlagan vaqti: " + formatTime(elapsed) +
                            "\nHisoblangan kun: " + days + " kun" +
                            "\nJami summa: " + total.toLocaleString() + " so'm"
                        );
                        delete timers[itemKey];
                        saveTimers();
                    }
                }, true);
            }

            // 3. Jonli taymer qutisini chiqarish
            if (timers[itemKey] && !card.querySelector('.live-timer-box')) {
                let box = document.createElement('div');
                box.className = 'live-timer-box';
                box.dataset.key = itemKey;
                box.style.cssText = "background:#fffbeb;border:1px solid #f59e0b;padding:8px;margin:8px 0;border-radius:6px;text-align:center;font-weight:bold;color:#b45309;font-family:monospace;font-size:15px;";
                card.insertBefore(box, btn.parentElement);
            }
        });
    }

    setInterval(() => {
        enhanceCards();
        document.querySelectorAll('.live-timer-box').forEach(box => {
            let key = box.dataset.key;
            if (timers[key]) {
                let elapsed = Date.now() - timers[key].start;
                box.innerHTML = `⏳ ${timers[key].client}: <span>${formatTime(elapsed)}</span>`;
            } else {
                box.remove();
            }
        });
    }, 1000);
})();
<script src="taymer.js"></script> 
