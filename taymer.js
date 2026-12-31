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
            let card = btn.closest('div');
            if (!card) return;

            let titleEl = card.querySelector('h3, h4, b, strong') || card;
            let itemKey = titleEl.innerText.split('\n')[0].trim();
            if (!itemKey) return;

            if (txt.includes('band qilish') && !btn.dataset.upgraded) {
                btn.dataset.upgraded = "1";
                btn.innerText = "Berdim (Taymerni yoqish)";
                btn.style.background = "#16a34a";
                btn.style.color = "#fff";

                btn.addEventListener('click', function() {
                    let mijoz = prompt("Mijoz ismi yoki telefoni:", "Mijoz");
                    timers[itemKey] = {
                        start: Date.now(),
                        client: mijoz || "Mijoz"
                    };
                    saveTimers();
                }, true);
            }

            if ((txt.includes("bo'shatish") || txt.includes("boshatish")) && !btn.dataset.upgraded) {
                btn.dataset.upgraded = "1";
                btn.innerText = "Qabul qildim (Hisoblash)";
                btn.style.background = "#dc2626";
                btn.style.color = "#fff";

                btn.addEventListener('click', function() {
                    if (timers[itemKey]) {
                        let otganVaqt = formatTime(Date.now() - timers[itemKey].start);
                        alert("Mijoz: " + timers[itemKey].client + "\nIshlagan vaqti: " + otganVaqt);
                        delete timers[itemKey];
                        saveTimers();
                    }
                }, true);
            }

            if (timers[itemKey] && !card.querySelector('.live-timer-box')) {
                let box = document.createElement('div');
                box.className = 'live-timer-box';
                box.dataset.key = itemKey;
                box.style.cssText = "background:#fffbeb;border:1px solid #f59e0b;padding:6px;margin:6px 0;border-radius:6px;text-align:center;font-weight:bold;color:#b45309;font-family:monospace;font-size:15px;";
                btn.parentNode.insertBefore(box, btn);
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

