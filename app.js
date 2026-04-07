const amountInput = document.getElementById("amount");
const contentInput = document.getElementById("content");
const autoCategoryLabel = document.getElementById("autoCategory");
const saveBtn = document.getElementById("save");
const listEl = document.getElementById("list");
const inputPage = document.getElementById("inputPage");
const summaryPage = document.getElementById("summaryPage");

/* メニュー */
const menuBtn = document.getElementById("menuBtn");
const menu = document.getElementById("menu");
const overlay = document.getElementById("menuOverlay");

menuBtn.onclick = () => {
    menu.style.transform = "translateX(0)";
    overlay.classList.remove("hidden");
};

overlay.onclick = () => {
    menu.style.transform = "translateX(-100%)";
    overlay.classList.add("hidden");
};

document.querySelectorAll(".menu li").forEach(li => {
    li.onclick = () => {
        showPage(li.dataset.page);
        menu.style.transform = "translateX(-100%)";
        overlay.classList.add("hidden");
    };
});

/* ページ切替 */
function showPage(page) {
    inputPage.classList.remove("page-active");
    summaryPage.classList.remove("page-active");

    if (page === "input") inputPage.classList.add("page-active");
    if (page === "summary") {
        summaryPage.classList.add("page-active");
        renderSummary();
    }
}

/* カテゴリAI */
const CATEGORY_RULES = {
    家賃: ["家賃"],
    食費: ["ご飯", "昼", "夜", "コンビニ", "ランチ"],
    ガソリン代: ["ガソリン", "給油", "eneos"],
    日用品: ["日用品", "洗剤", "ティッシュ"],
    買い物: ["amazon", "楽天", "買い物"],
    サブスク: ["netflix", "spotify", "月額"],
    旅行: ["旅行", "ホテル", "飛行機"]
};

function autoCategorize(text) {
    const t = text.toLowerCase();
    for (const [c, keys] of Object.entries(CATEGORY_RULES)) {
        if (keys.some(k => t.includes(k))) return c;
    }
    return "その他";
}

/* 保存 */
saveBtn.onclick = () => {
    const amount = Number(amountInput.value);
    const content = contentInput.value.trim();
    if (!amount || !content) return;

    const category = autoCategorize(content);
    const data = JSON.parse(localStorage.getItem("expenses") || "[]");
    data.push({ date: new Date(), amount, content, category });
    localStorage.setItem("expenses", JSON.stringify(data));

    amountInput.value = "";
    contentInput.value = "";
    autoCategoryLabel.textContent = "自動分類：―";

    renderList();
};

contentInput.oninput = () => {
    autoCategoryLabel.textContent = `自動分類：${autoCategorize(contentInput.value)}`;
};

function renderList() {
    const data = JSON.parse(localStorage.getItem("expenses") || "[]");
    listEl.innerHTML = "";
    data.slice().reverse().forEach(e => {
        const div = document.createElement("div");
        div.className = "item";
        div.innerHTML = `<span>${e.content} (${e.category})</span><span>¥${e.amount}</span>`;
        listEl.appendChild(div);
    });
}

/* 集計＋円グラフ */
function renderSummary() {
    const data = JSON.parse(localStorage.getItem("expenses") || "[]");
    const totals = {};
    data.forEach(e => totals[e.category] = (totals[e.category] || 0) + e.amount);

    const ctx = document.getElementById("chart").getContext("2d");
    ctx.clearRect(0, 0, 300, 300);

    const sum = Object.values(totals).reduce((a, b) => a + b, 0);
    let start = 0;

    Object.entries(totals).forEach(([cat, val]) => {
        const angle = (val / sum) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(150, 150);
        ctx.arc(150, 150, 120, start, start + angle);
        ctx.fillStyle = randomColor(cat);
        ctx.fill();
        start += angle;
    });
}

/* 色生成 */
function randomColor(key) {
    const colors = {
        家賃: "#ff9999", 食費: "#ffd966", ガソリン代: "#b4d7ff",
        日用品: "#c6e0b4", 買い物: "#e4b7ff", サブスク: "#f4cccc", 旅行: "#c9daf8"
    };
    return colors[key] || "#ddd";
}

renderList();
