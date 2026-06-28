import { PRODUCTS } from "./data.js";

const el = (id) => document.getElementById(id);

// === מסכים ===
const screenBasket    = el("screen-basket");
const screenPrefs     = el("screen-prefs");
const screenResults   = el("screen-results");
const screenAbout     = el("screen-about");
const screenTips      = el("screen-tips");
const screenSaved     = el("screen-saved");
const screenAuth      = el("screen-auth");
const screenAuthLogin = el("screen-auth-login");

// === ניווט ===
const navLinks      = Array.from(document.querySelectorAll(".navlink"));
const navCartCount  = el("navCartCount");
const basketCounter = el("basketCounter");

// === בחירת מוצרים וסל ===
const productSelect = el("productSelect");
const qtyInput      = el("qtyInput");
const addBtn        = el("addBtn");
const productSearch = el("productSearch");
const categorySelect= el("categorySelect");

const basketTable   = el("basketTable");
const basketTbody   = basketTable.querySelector("tbody");
const basketEmpty   = el("basketEmpty");
const toPrefsBtn    = el("toPrefsBtn");

// === AI helper ===
const aiInput       = el("aiInput");
const aiBtn         = el("aiBtn");
const aiClearBtn    = el("aiClearBtn");
const aiSuggestions = el("aiSuggestions");

// === ניווט בין מסכים ===
const backToBasketBtn  = el("backToBasketBtn");
const calcBtn          = el("calcBtn");
const backToPrefsBtn   = el("backToPrefsBtn");
const backToBasketBtn2 = el("backToBasketBtn2");
const aboutBackBtn     = el("aboutBackBtn");
const tipsBackBtn      = el("tipsBackBtn");

// === תוצאות ===
const resultsTable     = el("resultsTable");
const resultsTbody     = resultsTable.querySelector("tbody");
const resultsSummary   = el("resultsSummary");
const storeCards       = el("storeCards");
const storeDetailPanel = el("storeDetailPanel");
const criticalWarning  = el("criticalWarning");

// === סלים שמורים ===
const saveBasketBtn  = el("saveBasketBtn");
const loadBasketBtn  = el("loadBasketBtn");
const clearSavedBtn  = el("clearSavedBtn");
const savedBackBtn   = el("savedBackBtn");
const savedStatus    = el("savedStatus");

// === הרשמה/התחברות ===
const authEmail     = el("authEmail");
const authPhone     = el("authPhone");
const authName      = el("authName");
const authCity      = el("authCity");
const authPassword  = el("authPassword");
const authSaveBtn   = el("authSaveBtn");
const authLogoutBtn = el("authLogoutBtn");
const authBackBtn   = el("authBackBtn");
const authStatus    = el("authStatus");
const authTitle     = el("authTitle");

const loginEmail        = el("loginEmail");
const loginPassword     = el("loginPassword");
const rememberMe        = el("rememberMe");
const loginBtn          = el("loginBtn");
const goToRegisterBtn   = el("goToRegisterBtn");
const loginStatus       = el("loginStatus");

// סל בזיכרון: [{ productId, qty, critical }]
let basket = [];
// תוצאות אחרונות לשימוש בלחיצה על כרטיס חנות
let lastResults = [];

// =================================================
// ניווט בין מסכים + מונה סל בתפריט
// =================================================
function getBasketCount() {
  return basket.length;
}

function updateNavCartCount() {
  const n = getBasketCount();
  if (navCartCount)  navCartCount.textContent = String(n);
  if (basketCounter) basketCounter.textContent = `${n} פריטים`;
}

navLinks.forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.screen;
    if (key === "basket")  return showScreen(screenBasket);
    if (key === "results") return showScreen(screenResults);
    if (key === "about")   return showScreen(screenAbout);
    if (key === "tips")    return showScreen(screenTips);
    if (key === "saved")   return showScreen(screenSaved);
    if (key === "auth")    return showScreen(screenAuth);
    if (key === "auth-login") {
      const user = getUser();
      return showScreen(user ? screenAuth : screenAuthLogin);
    }
  });
});

document.querySelectorAll('.cartbtn[data-screen="basket"]').forEach(btn => {
  btn.addEventListener("click", () => showScreen(screenBasket));
});

function showScreen(which) {
  const screens = [screenBasket, screenPrefs, screenResults, screenAbout, screenTips, screenSaved, screenAuth, screenAuthLogin];
  for (const s of screens) s.classList.add("hidden");
  which.classList.remove("hidden");

  const map = new Map([
    [screenBasket,    "basket"],
    [screenResults,   "results"],
    [screenAbout,     "about"],
    [screenTips,      "tips"],
    [screenSaved,     "saved"],
    [screenAuth,      "auth"],
    [screenPrefs,     null],
    [screenAuthLogin, "auth-login"],
  ]);
  const activeKey = map.get(which);
  navLinks.forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.screen === activeKey);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// =================================================
// בחירת מוצר + סינון
// =================================================
function findProduct(pid) {
  return PRODUCTS.find(p => p.id === pid);
}

function getFilteredProducts() {
  const searchText = (productSearch?.value || "").trim().toLowerCase();
  const selectedCategory = categorySelect?.value || "הכל";
  return PRODUCTS.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchText);
    const matchesCategory = selectedCategory === "הכל" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
}

function renderProductOptions(preserveValue = true) {
  const previousValue = productSelect.value;
  const filteredProducts = getFilteredProducts();

  if (filteredProducts.length === 0) {
    productSelect.innerHTML = `<option value="">לא נמצאו מוצרים</option>`;
    productSelect.disabled = true;
    addBtn.disabled = true;
    return;
  }
  productSelect.disabled = false;
  addBtn.disabled = false;
  productSelect.innerHTML = filteredProducts
    .map(p => `<option value="${p.id}">${p.name} (${p.unit})</option>`)
    .join("");

  // שמירת בחירה קודמת אם היא עדיין ברשימה המסוננת
  if (preserveValue && previousValue && filteredProducts.some(p => p.id === previousValue)) {
    productSelect.value = previousValue;
  }
}

productSelect.addEventListener("change", () => {
  const product = PRODUCTS.find(p => p.id === productSelect.value);
  if (!product) return;
  if (product.unit === "יח'") {
    qtyInput.step = 1;  qtyInput.min = 1;   qtyInput.value = 1;
  } else {
    qtyInput.step = 0.1; qtyInput.min = 0.1; qtyInput.value = 1;
  }
});

// =================================================
// סל: רינדור, הוספה, שינוי כמות, הסרה, קריטי
// =================================================
function renderBasket() {
  basketTbody.innerHTML = "";

  if (basket.length === 0) {
    basketEmpty.classList.remove("hidden");
    basketTable.classList.add("hidden");
    toPrefsBtn.disabled = true;
    updateNavCartCount();
    return;
  }

  basketEmpty.classList.add("hidden");
  basketTable.classList.remove("hidden");
  toPrefsBtn.disabled = false;

  for (const item of basket) {
    const p = findProduct(item.productId);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><b>${p?.name ?? item.productId}</b></td>
      <td>${item.qty}</td>
      <td>${p?.unit ?? ""}</td>
      <td style="text-align:center;">
        <input type="checkbox" data-action="critical" data-id="${item.productId}" ${item.critical ? "checked" : ""}
               title="חובה שיהיה בחנות" style="width:18px;height:18px;cursor:pointer;accent-color:var(--green-600);" />
      </td>
      <td>
        <button class="btn btn--sm" data-action="dec" data-id="${item.productId}">−</button>
        <button class="btn btn--sm" data-action="inc" data-id="${item.productId}">+</button>
        <button class="btn btn--sm danger" data-action="remove" data-id="${item.productId}">הסר</button>
      </td>
    `;
    basketTbody.appendChild(tr);
  }
  updateNavCartCount();
}

function addToBasket(productId, qty) {
  const existing = basket.find(x => x.productId === productId);
  if (existing) {
    existing.qty = Math.max(0.1, Math.round((existing.qty + qty) * 10) / 10);
  } else {
    basket.push({ productId, qty, critical: false });
  }
  renderBasket();
}

function adjustItem(productId, delta) {
  const item = basket.find(x => x.productId === productId);
  if (!item) return;
  const product = PRODUCTS.find(p => p.id === productId);
  const step = product?.unit === "יח'" ? 1 : 0.5;
  item.qty = Math.max(step, Math.round((item.qty + (delta * step)) * 10) / 10);
  renderBasket();
}

function removeItem(productId) {
  basket = basket.filter(x => x.productId !== productId);
  renderBasket();
}

function toggleCritical(productId, value) {
  const item = basket.find(x => x.productId === productId);
  if (item) item.critical = value;
}

basketTbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const action = btn.dataset.action;
  const productId = btn.dataset.id;
  if (action === "remove") removeItem(productId);
  if (action === "inc")    adjustItem(productId,  1);
  if (action === "dec")    adjustItem(productId, -1);
});

basketTbody.addEventListener("change", (e) => {
  const chk = e.target.closest('input[type="checkbox"][data-action="critical"]');
  if (!chk) return;
  toggleCritical(chk.dataset.id, chk.checked);
});

productSearch?.addEventListener("input",  () => renderProductOptions());
categorySelect?.addEventListener("change", () => { renderProductOptions(); productSearch?.focus(); });

addBtn.addEventListener("click", () => {
  const productId = productSelect.value;
  const qty = Number(qtyInput.value);
  if (!productId || !Number.isFinite(qty) || qty <= 0) return;
  addToBasket(productId, qty);
  // לא מאפסים את החיפוש/קטגוריה/מוצר הנבחר — כך המוצר נשאר נבחר עד שהמשתמש משנה
  qtyInput.value = 1;
});

// =================================================
// AI helper (rule-based)
// =================================================
const AI_RULES = [
  { keys: ["סלט","ירקות","ירק"], ids: ["tomato","cucumber","onion","lettuce","pepper","yellow_pepper","parsley"] },
  { keys: ["פירות","ילדים","ילד"], ids: ["banana","apple","strawberry","peach","avocado"] },
  { keys: ["זול","חסכון","חסכוני"], ids: ["tomato","cucumber","onion","potato","banana","apple","lettuce"] },
  { keys: ["חורף","מרק","חמין"], ids: ["potato","sweet_potato","carrot","pumpkin","butternut","onion"] },
  { keys: ["שייק","סמודי","בריא"], ids: ["banana","strawberry","apple","avocado"] },
  { keys: ["חומוס","חמוץ","טחינה"], ids: ["lemon","garlic","parsley","cilantro"] },
];

function aiSuggest(text) {
  const t = text.trim().toLowerCase();
  if (!t) return [];
  const matches = new Set();
  for (const rule of AI_RULES) {
    if (rule.keys.some(k => t.includes(k))) {
      rule.ids.forEach(id => matches.add(id));
    }
  }
  // נפילה: חיפוש לפי שם
  if (matches.size === 0) {
    PRODUCTS.forEach(p => { if (t.includes(p.name)) matches.add(p.id); });
  }
  return Array.from(matches).map(id => findProduct(id)).filter(Boolean);
}

function renderAiSuggestions(list) {
  aiSuggestions.innerHTML = "";
  if (!list.length) {
    aiSuggestions.innerHTML = `<span class="muted" style="font-size:13px;">לא נמצאו הצעות מתאימות. נסה: "סלט", "פירות לילדים", "סל זול".</span>`;
    return;
  }
  for (const p of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ai-chip";
    btn.textContent = p.name;
    btn.addEventListener("click", () => {
      addToBasket(p.id, p.unit === "יח'" ? 1 : 1);
    });
    aiSuggestions.appendChild(btn);
  }
}

aiBtn?.addEventListener("click", () => renderAiSuggestions(aiSuggest(aiInput.value)));
aiInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") aiBtn.click(); });
aiClearBtn?.addEventListener("click", () => { aiInput.value = ""; aiSuggestions.innerHTML = ""; });

// =================================================
// ניווט בין שלבים + חישוב תוצאות
// =================================================
toPrefsBtn.addEventListener("click",      () => showScreen(screenPrefs));
backToBasketBtn.addEventListener("click", () => showScreen(screenBasket));
backToBasketBtn2.addEventListener("click",() => showScreen(screenBasket));
backToPrefsBtn.addEventListener("click",  () => showScreen(screenPrefs));
aboutBackBtn?.addEventListener("click",   () => showScreen(screenBasket));
tipsBackBtn?.addEventListener("click",    () => showScreen(screenBasket));

calcBtn.addEventListener("click", async () => {
  const mode = document.querySelector('input[name="mode"]:checked')?.value ?? "cheapest";
  const cityInput = document.getElementById("cityInput");
  const user = getUser();
  const city = user?.city?.trim() || cityInput?.value.trim() || "";

  try {
    const response = await fetch("http://localhost:3000/api/compare", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        basket: basket.map(item => ({
          id: item.productId,
          quantity: item.qty,
          critical: item.critical
        })),
        mode,
        city
      })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || "שגיאה בחישוב");
      return;
    }

    lastResults = data.results;

    renderResults(
      data.results,
      data.recommendation,
      mode
    );

    showScreen(screenResults);

  } catch (err) {
    console.error(err);
    alert("לא ניתן להתחבר לשרת.");
  }
});
// =================================================
// תוצאות
// =================================================
function qualityBadge(q) {
  if (q === "פרימיום") return `<span class="badge ok">פרימיום</span>`;
  if (q === "מובחר")   return `<span class="badge warn">מובחר</span>`;
  return `<span class="badge bad">מוזל</span>`;
}

function getStoreMeta(storeId) {
  const result = lastResults.find(r => r.storeId === storeId);

  if (!result) return null;

  return {
    id: result.storeId,
    name: result.storeName,
    city: result.city,
    areas: result.city ? [result.city] : [],
    website: result.website || ""
  };
}
function renderResults(results, rec, mode) {
  const modeLabel = mode === "cheapest" ? "הכי זול" : "הכי משתלם";
  const basketCount = basket.length;

  // ----- כרטיס סיכום עליון -----
  resultsSummary.className = "summary-card";
  if (rec.type === "none" || results.length === 0) {
    resultsSummary.classList.add("summary-card--empty");
    resultsSummary.innerHTML = `
      <div class="summary-card__left">
        <span class="summary-card__label">המלצה לפי "${modeLabel}"</span>
        <span class="summary-card__title">לא נמצאה חנות מתאימה</span>
        <span style="font-size:13px; opacity:.85; margin-top:4px;">
          ${rec.reason ?? "נסה לשנות עיר, להוריד פריטים קריטיים או להוסיף מוצרים."}
        </span>
      </div>
    `;
  } else {
    const recStore = results.find(r => r.storeId === rec.storeId);
    const recPrice = recStore?.totalWithDelivery ?? recStore?.subtotal;
    resultsSummary.innerHTML = `
      <div class="summary-card__left">
        <span class="summary-card__label">המלצה לפי "${modeLabel}"</span>
        <span class="summary-card__title">החנות המומלצת עבורך</span>
        <span class="summary-card__store">${recStore?.storeName ?? ""}</span>
      </div>
      <div class="summary-card__price">${recPrice ?? "—"} ₪</div>
    `;
  }

  // ----- כרטיסי חנות -----
  storeCards.innerHTML = "";
  if (results.length === 0) {
    storeCards.innerHTML = `<div class="empty"><div class="empty__icon">🏪</div><p>אין חנויות מתאימות. נסה לשנות עיר או להסיר פריטים קריטיים.</p></div>`;
  } else {
    for (const r of results) {
      const isRec = rec.type === "store" && rec.storeId === r.storeId;
      const meta = getStoreMeta(r.storeId);
      const totalLabel = r.meetsMinOrder ? "סה״כ כולל משלוח" : "לא זמין";
      const totalValue = r.meetsMinOrder ? `${r.totalWithDelivery} ₪`: `חסר ${r.missingToMin} ₪ למינימום`;
      const totalCls   = r.meetsMinOrder ? "" : "store-card__total--missing";
      const statusBadge = r.meetsMinOrder
        ? `<span class="badge ok">עומד במינימום</span>`
        : `<span class="badge bad">לא עומד במינימום</span>`;

      const websiteLink = meta?.website
        ? `<a class="btn btn--sm" href="${meta.website}" target="_blank" rel="noopener noreferrer" data-stop="1">🔗 לאתר החנות</a>`
        : "";

      const card = document.createElement("div");
      card.className = "store-card" + (isRec ? " store-card--recommended" : "");
      card.dataset.storeId = r.storeId;
      card.innerHTML = `
        ${isRec ? `<span class="store-card__rec-badge">★ מומלץ</span>` : ""}
        <div class="store-card__head">
          <h3 class="store-card__name">${r.storeName}</h3>
          ${qualityBadge(r.quality)}
        </div>

        <div class="store-card__metrics">
          <div class="metric"><span class="metric__label">כיסוי סל</span><span class="metric__value">${r.coverageFound}/${r.coverageTotal || basketCount}</span></div>
          <div class="metric"><span class="metric__label">מחיר פריטים</span><span class="metric__value">${r.subtotal} ₪</span></div>
          <div class="metric"><span class="metric__label">ממוצע לפריט</span><span class="metric__value">${r.avgItemPrice} ₪</span></div>
          <div class="metric"><span class="metric__label">משלוח</span><span class="metric__value">${r.deliveryFee} ₪</span></div>
          <div class="metric"><span class="metric__label">מינימום הזמנה</span><span class="metric__value">${r.minOrder} ₪</span></div>
        </div>

        <div class="store-card__total ${totalCls}">
          <span class="store-card__total-label">${totalLabel}</span>
          <span class="store-card__total-value">${totalValue}</span>
        </div>

        <div class="store-card__footer">
          ${statusBadge}
          <div class="store-card__actions">
            <button class="btn btn--sm" data-action="details" data-id="${r.storeId}">פרטים נוספים</button>
            ${websiteLink}
          </div>
        </div>
      `;
      storeCards.appendChild(card);
    }
  }

  // ----- טבלה מפורטת -----
  resultsTbody.innerHTML = "";
  for (const r of results) {
    const isRec = rec.type === "store" && rec.storeId === r.storeId;
    const tr = document.createElement("tr");
    if (isRec) tr.style.background = "rgba(59,178,98,.06)";
    const total = r.meetsMinOrder ? `${r.totalWithDelivery} ₪` : "—";
    const status = r.meetsMinOrder
      ? `<span class="badge ok">עומד</span>`
      : `<span class="badge bad">לא עומד</span>`;
    tr.innerHTML = `
      <td><b>${r.storeName}</b>${isRec ? ' <span class="chip">מומלץ</span>' : ""}</td>
      <td>${qualityBadge(r.quality)}</td>
      <td>${r.coverageFound}/${r.coverageTotal || basketCount}</td>
      <td>${r.subtotal} ₪</td>
      <td>${r.avgItemPrice} ₪</td>
      <td>${r.deliveryFee} ₪</td>
      <td>${r.minOrder} ₪</td>
      <td>${total}</td>
      <td>${status}</td>
    `;
    resultsTbody.appendChild(tr);
  }
}

// ===== פאנל פרטי חנות =====
storeCards.addEventListener("click", (e) => {
  // קישור לאתר — לא לתפוס
  if (e.target.closest('[data-stop="1"]')) return;

  const detailsBtn = e.target.closest('button[data-action="details"]');
  const card = e.target.closest(".store-card");
  if (!card) return;
  const storeId = (detailsBtn?.dataset.id) || card.dataset.storeId;
  showStoreDetail(storeId);

  // הדגשה ויזואלית
  storeCards.querySelectorAll(".store-card").forEach(c => c.classList.remove("store-card--active"));
  card.classList.add("store-card--active");
});

function showStoreDetail(storeId) {
  const r = lastResults.find(x => x.storeId === storeId);
  const meta = getStoreMeta(storeId);
  if (!r || !meta) return;

  const missingNames = r.missing.map(id => findProduct(id)?.name ?? id);
  const missingHTML = missingNames.length
    ? `<div class="store-detail__list">${missingNames.map(n => `<span class="chip">${n}</span>`).join("")}</div>`
    : `<div class="store-detail__list"><span class="chip ok">✓ כל פריטי הסל קיימים בחנות</span></div>`;

  const meetsBadge = r.meetsMinOrder
    ? `<span class="badge ok">עומד במינימום</span>`
    : `<span class="badge bad">לא עומד במינימום (חסר ${r.missingToMin} ₪)</span>`;

  const areasHTML = meta.areas?.length
    ? `<div class="store-detail__list">${meta.areas.map(a => `<span class="chip ok">${a}</span>`).join("")}</div>`
    : `<span class="muted">לא צוינו אזורים.</span>`;

  storeDetailPanel.classList.remove("hidden");
  storeDetailPanel.innerHTML = `
    <div class="store-detail__head">
      <h3 class="store-detail__title">פרטים על ${r.storeName}</h3>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${qualityBadge(r.quality)}
        ${meetsBadge}
        ${meta.website ? `<a class="btn btn--sm" href="${meta.website}" target="_blank" rel="noopener noreferrer">🔗 לאתר החנות</a>` : ""}
      </div>
    </div>

    <div class="store-detail__grid">
      <div class="metric"><span class="metric__label">איכות</span><span class="metric__value">${r.quality}</span></div>
      <div class="metric"><span class="metric__label">משלוח</span><span class="metric__value">${r.deliveryFee} ₪</span></div>
      <div class="metric"><span class="metric__label">מינימום הזמנה</span><span class="metric__value">${r.minOrder} ₪</span></div>
      <div class="metric"><span class="metric__label">כיסוי סל</span><span class="metric__value">${r.coverageFound}/${r.coverageTotal}</span></div>
      <div class="metric"><span class="metric__label">מחיר פריטים</span><span class="metric__value">${r.subtotal} ₪</span></div>
      <div class="metric"><span class="metric__label">סה״כ עם משלוח</span><span class="metric__value">${r.meetsMinOrder ? r.totalWithDelivery + " ₪" : "—"}</span></div>
    </div>

    <div>
      <b>מוצרים חסרים בחנות:</b>
      ${missingHTML}
    </div>

    <div style="margin-top:10px;">
      <b>אזורי משלוח:</b>
      ${areasHTML}
    </div>
  `;

  storeDetailPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// =================================================
// משתמש: localStorage
// =================================================
const STORAGE_KEY = "basket_v1";
const USER_KEY    = "user_v1";

function saveUser(user) { localStorage.setItem(USER_KEY, JSON.stringify(user)); }
function getUser()      { return JSON.parse(localStorage.getItem(USER_KEY)); }
function clearUser()    { localStorage.removeItem(USER_KEY); }

function renderAuthStatus() {
  const user = getUser();
  const authNavBtn = document.querySelector('.navlink[data-screen="auth-login"]');

  if (!user) {
    if (authNavBtn) authNavBtn.textContent = "התחברות";
    if (authTitle)  authTitle.textContent  = "הרשמה";
    if (authStatus) authStatus.textContent = "לא מחובר כרגע.";
    authEmail.value = ""; authPhone.value = ""; authName.value = ""; authCity.value = "";
    if (authPassword) authPassword.value = "";
    authSaveBtn.textContent = "שמור והירשם";
    authLogoutBtn.classList.add("hidden");
    return;
  }

  const firstName = user.name?.trim().split(" ")[0] || "משתמש";
  if (authNavBtn) authNavBtn.textContent = firstName;
  if (authTitle)  authTitle.textContent  = `אזור אישי · ${firstName}`;
  authEmail.value = user.email || "";
  authPhone.value = user.phone || "";
  authName.value  = user.name  || "";
  authCity.value  = user.city  || "";
  if (authPassword) authPassword.value = user.password || "";
  authSaveBtn.textContent = "שמור שינויים";
  authLogoutBtn.classList.remove("hidden");
  if (authStatus) authStatus.textContent = `מחובר בתור: ${user.name}`;
}

goToRegisterBtn?.addEventListener("click", () => showScreen(screenAuth));

loginBtn?.addEventListener("click", () => {
  const email = loginEmail.value.trim();
  const password = loginPassword.value.trim();
  if (!email || !password) {
    loginStatus.textContent = "יש להזין אימייל וסיסמה."; return;
  }
  const existingUser = getUser();
  if (!existingUser || existingUser.email !== email || existingUser.password !== password) {
    loginStatus.textContent = "המשתמש לא נמצא. ניתן לעבור להרשמה."; return;
  }
  loginStatus.textContent = rememberMe?.checked
    ? "✅ התחברת והמשתמש ייזכר בדפדפן זה."
    : "✅ התחברת בהצלחה.";
  renderAuthStatus();
  showScreen(screenBasket);
});

authSaveBtn?.addEventListener("click", () => {
  const email = authEmail.value.trim();
  const phone = authPhone.value.trim();
  const name  = authName.value.trim();
  const city  = authCity.value.trim();
  const password = authPassword.value.trim();
  if (!email || !phone || !name || !city || !password) {
    authStatus.textContent = "יש למלא את כל השדות."; return;
  }
  saveUser({ email, phone, name, city, password });
  renderAuthStatus();
  authStatus.textContent = "✅ הפרטים נשמרו.";
  showScreen(screenBasket);
});

authLogoutBtn?.addEventListener("click", () => {
  clearUser();
  renderAuthStatus();
  loginStatus.textContent = "";
  authStatus.textContent  = "התבצעה התנתקות.";
  showScreen(screenBasket);
});

authBackBtn?.addEventListener("click", () => showScreen(screenBasket));

// =================================================
// סלים שמורים
// =================================================
function saveBasketToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(basket));
  if (savedStatus) savedStatus.textContent = "✅ הסל נשמר בהצלחה.";
}
function loadBasketFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) { if (savedStatus) savedStatus.textContent = "אין סל שמור עדיין."; return; }
  try {
    const parsed = JSON.parse(raw) || [];
    // התאמה לאחור: אם אין critical, נוסיף false
    basket = parsed.map(it => ({ critical: false, ...it }));
    renderBasket();
    updateNavCartCount();
    if (savedStatus) savedStatus.textContent = "✅ סל נטען בהצלחה.";
  } catch {
    if (savedStatus) savedStatus.textContent = "שגיאה בטעינת סל שמור.";
  }
}
function clearBasketFromStorage() {
  localStorage.removeItem(STORAGE_KEY);
  if (savedStatus) savedStatus.textContent = "🗑️ סל שמור נמחק.";
}

savedBackBtn?.addEventListener("click", () => showScreen(screenBasket));
saveBasketBtn?.addEventListener("click", saveBasketToStorage);
loadBasketBtn?.addEventListener("click", loadBasketFromStorage);
clearSavedBtn?.addEventListener("click", clearBasketFromStorage);

// =================================================
// אתחול
// =================================================
function init() {
  renderProductOptions(false);
  renderBasket();
  updateNavCartCount();
  renderAuthStatus();
  showScreen(screenBasket);
}
init();
