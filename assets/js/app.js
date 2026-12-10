(() => {
  const STORAGE_KEY = "meogeobosige_store_v2";

  const DEFAULT_STATE = {
    settings: {
      adminPin: "4176",
      bankAccount: "입금 계좌 등록 전 (관리자 콘솔 → 설정에서 입력)",
      shippingFee: 4000,
      freeShippingOver: 120000,
      cutoffHour: 14,
      tossClientKey: "",
      supabaseUrl: "",
      supabaseAnonKey: ""
    },
    products: [
      {
        id: "red",
        name: "동해안 홍게",
        origin: "강원 동해 · 당일 직송",
        tag: "가성비 · 단맛 최고",
        desc: "달큰한 육즙과 진한 게딱지 내장이 일품인 동해안 프리미엄 홍게입니다.",
        img: "assets/img/crab-red.jpg",
        pricePerKg: 29000,
        costPerKg: 19000,
        steamFeePerKg: 2000,
        trimFee: 3000,
        weights: [2, 3, 4, 5],
        soldOut: false
      },
      {
        id: "snow",
        name: "러시아 대게",
        origin: "마가단 · 프리모리 직수입",
        tag: "베스트 · 수율 70%+ 보장",
        desc: "대형 해수 수조에서 선별한 꽉 찬 다리 살. 70% 미만 시 100% 전액 환불.",
        img: "assets/img/crab-snow.jpg",
        pricePerKg: 59000,
        costPerKg: 43000,
        steamFeePerKg: 2000,
        trimFee: 3000,
        weights: [1, 2, 3, 4],
        soldOut: false
      },
      {
        id: "king",
        name: "레드 킹크랩",
        origin: "러시아 직수입 · 특대 선별",
        tag: "프리미엄 · 선물용",
        desc: "압도적인 크기와 탱글한 식감. 중요한 날 식탁과 선물용으로 가장 많이 찾습니다.",
        img: "assets/img/crab-king.jpg",
        pricePerKg: 89000,
        costPerKg: 68000,
        steamFeePerKg: 2000,
        trimFee: 4000,
        weights: [2, 2.5, 3, 4],
        soldOut: false
      }
    ],
    orders: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        products: Array.isArray(parsed.products) && parsed.products.length ? parsed.products : structuredClone(DEFAULT_STATE.products),
        orders: Array.isArray(parsed.orders) ? parsed.orders : []
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = loadState();
  let cart = [];
  let adminUnlocked = false;
  let adminTab = "orders";

  const selectedOpts = {};
  state.products.forEach((p) => {
    selectedOpts[p.id] = { weight: p.weights[0], cook: "생물 활게", trim: "원물 그대로" };
  });

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  const fmt = (n) => Number(n || 0).toLocaleString("ko-KR") + "원";

  // URL ref parameter (?ref=yoon / ?ref=bonbu)
  const params = new URLSearchParams(location.search);
  const refParam = params.get("ref");
  if (refParam === "bonbu") {
    const sel = document.getElementById("sellerRefSelect");
    if (sel) sel.value = "본부장님";
  }

  // Dispatch Countdown
  function updateDispatchTimer() {
    const now = new Date();
    const cutoff = state.settings.cutoffHour || 14;
    const target = new Date(now);
    const day = now.getDay();
    if (day === 0 || day === 6 || now.getHours() >= cutoff) {
      target.setDate(now.getDate() + (day === 5 ? 3 : day === 6 ? 2 : 1));
    }
    target.setHours(cutoff, 0, 0, 0);
    const diff = Math.max(0, target - now);
    const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
    const timerEl = document.getElementById("dispatchTimer");
    const textEl = document.getElementById("dispatchText");
    if (timerEl) timerEl.textContent = `${h}:${m}:${s}`;
    if (textEl && (day === 0 || day === 6 || now.getHours() >= cutoff)) {
      textEl.innerHTML = `다음 출고 마감(평일 ${cutoff}시)까지 남은 시간 <strong id="dispatchTimer">${h}:${m}:${s}</strong>`;
    }
  }
  setInterval(updateDispatchTimer, 1000);
  updateDispatchTimer();

  // Mobile Menu
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => { mobileMenu.hidden = true; });
    });
  }

  // Calc item price & cost
  function calcUnit(prod, opt) {
    const basePrice = Math.round(prod.pricePerKg * opt.weight);
    const baseCost = Math.round(prod.costPerKg * opt.weight);
    const steamExtra = opt.cook === "당일 자숙 찜" ? Math.round((prod.steamFeePerKg || 0) * opt.weight) : 0;
    const trimExtra = opt.trim === "먹기좋게 손질" ? (prod.trimFee || 0) : 0;
    return {
      price: basePrice + steamExtra + trimExtra,
      cost: baseCost + Math.round(steamExtra * 0.7)
    };
  }

  // Render Products
  function renderProducts() {
    const grid = document.getElementById("productGrid");
    if (!grid) return;
    grid.innerHTML = state.products.map((p) => {
      const opt = selectedOpts[p.id] || { weight: p.weights[0], cook: "생물 활게", trim: "원물 그대로" };
      const { price } = calcUnit(p, opt);
      return `
        <article class="product-card">
          <div class="product-thumb">
            <img src="${p.img}" alt="${p.name}" loading="lazy">
            <span class="prod-tag">${p.tag}</span>
            ${p.soldOut ? '<div class="soldout-overlay">오늘 물량 품절</div>' : ""}
          </div>
          <div class="product-body">
            <div class="prod-head">
              <h3>${p.name}</h3>
              <span class="prod-origin">${p.origin}</span>
            </div>
            <p class="prod-desc">${p.desc}</p>

            <div class="opt-group">
              <span class="opt-label">중량 선택 (1kg당 ${fmt(p.pricePerKg)})</span>
              <div class="pill-row">
                ${p.weights.map((w) => `<button type="button" class="pill-btn ${opt.weight === w ? "active" : ""}" data-pid="${p.id}" data-kind="weight" data-val="${w}">${w}kg</button>`).join("")}
              </div>
            </div>

            <div class="opt-group">
              <span class="opt-label">생물 · 자숙(찜)</span>
              <div class="pill-row">
                ${["생물 활게", "당일 자숙 찜"].map((c) => `<button type="button" class="pill-btn ${opt.cook === c ? "active" : ""}" data-pid="${p.id}" data-kind="cook" data-val="${c}">${c}</button>`).join("")}
              </div>
            </div>

            <div class="opt-group">
              <span class="opt-label">손질 옵션</span>
              <div class="pill-row">
                ${["원물 그대로", "먹기좋게 손질"].map((t) => `<button type="button" class="pill-btn ${opt.trim === t ? "active" : ""}" data-pid="${p.id}" data-kind="trim" data-val="${t}">${t}</button>`).join("")}
              </div>
            </div>

            <div class="price-row">
              <span class="price-unit">${opt.weight}kg · ${opt.cook}</span>
              <strong class="price-val">${fmt(price)}</strong>
            </div>

            <div class="prod-btns">
              <button type="button" class="btn-sub" data-action="add" data-pid="${p.id}" ${p.soldOut ? "disabled" : ""}>장바구니 담기</button>
              <button type="button" class="btn-buy" data-action="buy" data-pid="${p.id}" ${p.soldOut ? "disabled" : ""}>바로 주문</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const { pid, kind, val } = btn.dataset;
        selectedOpts[pid][kind] = kind === "weight" ? Number(val) : val;
        renderProducts();
      });
    });

    grid.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.dataset.pid;
        const prod = state.products.find((x) => x.id === pid);
        const opt = selectedOpts[pid];
        addToCart(prod, opt);
        if (btn.dataset.action === "buy") {
          openCheckout();
        } else {
          openCart();
        }
      });
    });
  }

  function addToCart(prod, opt) {
    const { price, cost } = calcUnit(prod, opt);
    const key = `${prod.id}|${opt.weight}|${opt.cook}|${opt.trim}`;
    const existing = cart.find((c) => c.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        key,
        productId: prod.id,
        name: prod.name,
        weight: opt.weight,
        cook: opt.cook,
        trim: opt.trim,
        unitPrice: price,
        unitCost: cost,
        qty: 1
      });
    }
    renderCart();
  }

  function getCartTotals() {
    const subtotal = cart.reduce((acc, i) => acc + i.unitPrice * i.qty, 0);
    const costTotal = cart.reduce((acc, i) => acc + i.unitCost * i.qty, 0);
    const shipping = subtotal === 0 || subtotal >= state.settings.freeShippingOver ? 0 : state.settings.shippingFee;
    return { subtotal, costTotal, shipping, total: subtotal + shipping };
  }

  function renderCart() {
    const badge = document.getElementById("cartBadge");
    const totalQty = cart.reduce((a, b) => a + b.qty, 0);
    if (badge) badge.textContent = String(totalQty);

    const wrap = document.getElementById("cartItemsWrap");
    if (wrap) {
      if (!cart.length) {
        wrap.innerHTML = `<p style="color:#686056;text-align:center;margin-top:40px;">장바구니가 비어 있습니다.<br>원하시는 게 품목을 담아주세요.</p>`;
      } else {
        wrap.innerHTML = cart.map((item, idx) => `
          <div class="cart-item">
            <div>
              <div class="cart-item-title">${item.name} (${item.weight}kg)</div>
              <div class="cart-item-meta">${item.cook} · ${item.trim}</div>
              <div class="qty-ctrl">
                <button type="button" data-cidx="${idx}" data-delta="-1">-</button>
                <span>${item.qty}</span>
                <button type="button" data-cidx="${idx}" data-delta="1">+</button>
                <button type="button" class="remove-btn" data-remove="${idx}">삭제</button>
              </div>
            </div>
            <strong>${fmt(item.unitPrice * item.qty)}</strong>
          </div>
        `).join("");

        wrap.querySelectorAll("[data-delta]").forEach((b) => {
          b.addEventListener("click", () => {
            const i = Number(b.dataset.cidx);
            cart[i].qty += Number(b.dataset.delta);
            if (cart[i].qty <= 0) cart.splice(i, 1);
            renderCart();
          });
        });
        wrap.querySelectorAll("[data-remove]").forEach((b) => {
          b.addEventListener("click", () => {
            cart.splice(Number(b.dataset.remove), 1);
            renderCart();
          });
        });
      }
    }

    const { subtotal, shipping, total } = getCartTotals();
    const sEl = document.getElementById("cartSubtotal");
    const shEl = document.getElementById("cartShipping");
    const tEl = document.getElementById("cartTotal");
    if (sEl) sEl.textContent = fmt(subtotal);
    if (shEl) shEl.textContent = shipping === 0 && subtotal > 0 ? "무료배송" : fmt(shipping);
    if (tEl) tEl.textContent = fmt(total);
  }

  function openCart() {
    document.getElementById("cartBackdrop").hidden = false;
    document.getElementById("cartDrawer").hidden = false;
  }
  function closeCart() {
    document.getElementById("cartBackdrop").hidden = true;
    document.getElementById("cartDrawer").hidden = true;
  }
  document.getElementById("openCartBtn")?.addEventListener("click", openCart);
  document.getElementById("closeCartBtn")?.addEventListener("click", closeCart);
  document.getElementById("cartBackdrop")?.addEventListener("click", closeCart);

  function openModal(id) {
    document.getElementById(id).hidden = false;
  }
  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }
  document.querySelectorAll("[data-close]").forEach((b) => {
    b.addEventListener("click", () => closeModal(b.dataset.close));
  });

  function openCheckout() {
    if (!cart.length) {
      alert("장바구니에 상품을 먼저 담아주세요.");
      return;
    }
    closeCart();
    const { subtotal, shipping, total } = getCartTotals();
    document.getElementById("checkoutPreview").innerHTML = cart.map((i) =>
      `<div>• ${i.name} ${i.weight}kg (${i.cook} / ${i.trim}) × ${i.qty} = <strong>${fmt(i.unitPrice * i.qty)}</strong></div>`
    ).join("") + `<div style="margin-top:6px;color:#686056;">택배비: ${shipping === 0 ? "무료" : fmt(shipping)} (상품합계 ${fmt(subtotal)})</div>`;
    document.getElementById("checkoutTotalAmount").textContent = fmt(total);
    document.getElementById("displayBankAccount").textContent = state.settings.bankAccount;
    openModal("checkoutModal");
  }
  document.getElementById("goCheckoutBtn")?.addEventListener("click", openCheckout);

  document.querySelectorAll('input[name="payMethod"]').forEach((r) => {
    r.addEventListener("change", () => {
      document.getElementById("bankGuideBox").style.display = r.value === "bank" && r.checked ? "block" : "none";
    });
  });

  function generateOrderNo() {
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `MB-${ymd}-${rand}`;
  }

  document.getElementById("checkoutForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payMethod = fd.get("payMethod");
    const { subtotal, costTotal, shipping, total } = getCartTotals();

    if (payMethod === "card" && !state.settings.tossClientKey) {
      alert("카드·간편결제(PG)는 사업자 심사 완료 후 연동됩니다. 현재는 '무통장입금(즉시 주문번호 발급)'으로 진행해 주세요!");
      return;
    }

    const order = {
      orderNo: generateOrderNo(),
      createdAt: new Date().toISOString(),
      buyerName: String(fd.get("buyerName")).trim(),
      buyerPhone: String(fd.get("buyerPhone")).trim(),
      address: String(fd.get("address")).trim(),
      memo: String(fd.get("memo") || "").trim(),
      sellerRef: String(fd.get("sellerRef")),
      payMethod,
      items: structuredClone(cart),
      subtotal,
      costTotal,
      shipping,
      total,
      margin: total - costTotal - shipping,
      status: payMethod === "bank" ? "입금대기" : "결제완료",
      trackingNo: ""
    };

    state.orders.unshift(order);
    saveState();
    cart = [];
    renderCart();
    closeModal("checkoutModal");
    showReceipt(order);
  });

  function showReceipt(order) {
    const summaryText = [
      `[먹어보시게 주문접수]`,
      `주문번호: ${order.orderNo}`,
      `주문자: ${order.buyerName} (${order.buyerPhone})`,
      `배송지: ${order.address}`,
      ...order.items.map((i) => `- ${i.name} ${i.weight}kg (${i.cook}/${i.trim}) x${i.qty}`),
      `총 금액: ${fmt(order.total)}`,
      `요청사항: ${order.memo || "없음"}`
    ].join("\n");

    document.getElementById("receiptBody").innerHTML = `
      <div class="receipt-card">
        <span>주문번호 (배송조회 시 필요)</span>
        <div class="receipt-no">${order.orderNo}</div>
        <div><strong>상태:</strong> ${order.status}</div>
        <div><strong>받는 분:</strong> ${order.buyerName} (${order.buyerPhone})</div>
        <div><strong>배송지:</strong> ${order.address}</div>
        <div><strong>결제금액:</strong> ${fmt(order.total)}</div>
        <div><strong>입금안내:</strong> ${state.settings.bankAccount}</div>
      </div>
      <button type="button" class="btn-sub full" id="copyReceiptBtn">주문내역 카톡·문자 복사용 복사하기</button>
      <a class="btn-gold full" href="tel:010-4176-3638">010-4176-3638 입금확인 · 빠른 문의</a>
    `;
    document.getElementById("copyReceiptBtn").addEventListener("click", async () => {
      await navigator.clipboard.writeText(summaryText);
      alert("주문내역이 복사되었습니다!");
    });
    openModal("receiptModal");
  }

  // Order Lookup
  function openLookup() {
    document.getElementById("lookupResult").innerHTML = "";
    openModal("lookupModal");
  }
  document.getElementById("openLookupBtn")?.addEventListener("click", openLookup);
  document.getElementById("mobileLookupBtn")?.addEventListener("click", openLookup);
  document.getElementById("footLookupBtn")?.addEventListener("click", openLookup);

  document.getElementById("lookupForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const no = document.getElementById("lookupOrderNo").value.trim().toUpperCase();
    const phone = document.getElementById("lookupPhone").value.replace(/\D/g, "");
    const found = state.orders.find((o) =>
      o.orderNo.toUpperCase() === no && o.buyerPhone.replace(/\D/g, "").endsWith(phone.slice(-4))
    );
    const out = document.getElementById("lookupResult");
    if (!found) {
      out.innerHTML = `<p style="color:#c0392b;">일치하는 주문을 찾지 못했습니다. 주문번호와 연락처를 다시 확인해 주세요.</p>`;
      return;
    }
    out.innerHTML = `
      <div class="receipt-card">
        <div class="receipt-no">${found.orderNo}</div>
        <div><strong>진행상태:</strong> ${found.status}</div>
        <div><strong>송장번호:</strong> ${found.trackingNo || "출고 준비 중"}</div>
        <div><strong>상품:</strong> ${found.items.map((i) => `${i.name} ${i.weight}kg(${i.cook})×${i.qty}`).join(", ")}</div>
        <div><strong>결제금액:</strong> ${fmt(found.total)}</div>
      </div>
    `;
  });

  // Admin Console
  document.getElementById("openAdminBtn")?.addEventListener("click", () => {
    renderAdmin();
    openModal("adminModal");
  });

  function renderAdmin() {
    const body = document.getElementById("adminBody");
    if (!adminUnlocked) {
      body.innerHTML = `
        <form id="adminPinForm" style="max-width:340px;margin:20px auto;display:flex;flex-direction:column;gap:12px;">
          <p style="margin:0;font-size:14px;color:#686056;">위탁 판매·정산 관리자 PIN을 입력해 주세요. (기본: 4176)</p>
          <input type="password" id="adminPinInput" placeholder="PIN 입력" required style="padding:12px;border:1px solid #d5cebf;border-radius:10px;">
          <button type="submit" class="btn-gold">관리자 콘솔 열기</button>
        </form>
      `;
      document.getElementById("adminPinForm").addEventListener("submit", (e) => {
        e.preventDefault();
        if (document.getElementById("adminPinInput").value === state.settings.adminPin) {
          adminUnlocked = true;
          renderAdmin();
        } else {
          alert("PIN이 일치하지 않습니다.");
        }
      });
      return;
    }

    const tabsHtml = `
      <div class="admin-tabs">
        <button type="button" class="admin-tab ${adminTab === "orders" ? "active" : ""}" data-atab="orders">주문 · 발주 관리 (${state.orders.length})</button>
        <button type="button" class="admin-tab ${adminTab === "settlement" ? "active" : ""}" data-atab="settlement">위탁 정산 · 실적</button>
        <button type="button" class="admin-tab ${adminTab === "pricing" ? "active" : ""}" data-atab="pricing">시세 · 원가 · 품절</button>
        <button type="button" class="admin-tab ${adminTab === "settings" ? "active" : ""}" data-atab="settings">계좌 · PG · DB 설정</button>
      </div>
    `;

    let contentHtml = "";
    if (adminTab === "orders") {
      const orderRows = state.orders.length
        ? state.orders.map((o, idx) => `
          <div class="admin-order-row">
            <div class="admin-order-top">
              <strong>${o.orderNo} · ${o.buyerName} (${o.buyerPhone})</strong>
              <span>담당: <b>${o.sellerRef}</b> · ${fmt(o.total)} (예상마진 ${fmt(o.margin)})</span>
            </div>
            <div>배송지: ${o.address} ${o.memo ? `· 메모: ${o.memo}` : ""}</div>
            <div>품목: ${o.items.map((i) => `${i.name} ${i.weight}kg [${i.cook}/${i.trim}] × ${i.qty}`).join(" / ")}</div>
            <div class="admin-controls">
              <select data-ostatus="${idx}">
                ${["입금대기", "입금확인", "매장발주완료", "출고완료", "취소"].map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
              <input type="text" placeholder="송장번호 입력" value="${o.trackingNo || ""}" data-otrack="${idx}">
              <button type="button" class="btn-mini primary" data-osave="${idx}">저장</button>
            </div>
          </div>
        `).join("")
        : `<p style="color:#686056;">아직 접수된 주문이 없습니다.</p>`;

      contentHtml = `
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn-mini primary" id="copyStoreDispatchBtn">구미 매장 발주서 카톡 복붙용 복사</button>
          <button type="button" class="btn-mini" id="exportCsvBtn">주문내역 엑셀(CSV) 다운로드</button>
        </div>
        ${orderRows}
      `;
    } else if (adminTab === "settlement") {
      const valid = state.orders.filter((o) => o.status !== "취소");
      const sumRev = valid.reduce((a, b) => a + b.total, 0);
      const sumCost = valid.reduce((a, b) => a + (b.costTotal || 0), 0);
      const sumShip = valid.reduce((a, b) => a + (b.shipping || 0), 0);
      const sumMargin = valid.reduce((a, b) => a + (b.margin || 0), 0);
      const bySeller = {};
      valid.forEach((o) => {
        if (!bySeller[o.sellerRef]) bySeller[o.sellerRef] = { count: 0, rev: 0, margin: 0 };
        bySeller[o.sellerRef].count += 1;
        bySeller[o.sellerRef].rev += o.total;
        bySeller[o.sellerRef].margin += (o.margin || 0);
      });

      contentHtml = `
        <div class="kpi-grid">
          <div class="kpi-card"><span>유효 주문수</span><strong>${valid.length}건</strong></div>
          <div class="kpi-card"><span>총 판매액</span><strong>${fmt(sumRev)}</strong></div>
          <div class="kpi-card"><span>매장 원가+택배</span><strong>${fmt(sumCost + sumShip)}</strong></div>
          <div class="kpi-card"><span>위탁 순마진 합계</span><strong style="color:#1f7a4c;">${fmt(sumMargin)}</strong></div>
        </div>
        <h4 style="margin:6px 0;">담당자별 위탁 실적</h4>
        ${Object.entries(bySeller).map(([k, v]) =>
          `<div class="admin-order-row"><strong>${k}</strong> · ${v.count}건 · 매출 ${fmt(v.rev)} · 마진 <b style="color:#1f7a4c;">${fmt(v.margin)}</b></div>`
        ).join("") || "<p>실적 데이터가 없습니다.</p>"}
      `;
    } else if (adminTab === "pricing") {
      contentHtml = state.products.map((p, idx) => `
        <div class="admin-order-row">
          <strong>${p.name} (${p.origin})</strong>
          <div class="admin-controls">
            <label>1kg 판매가 <input type="number" data-pprice="${idx}" value="${p.pricePerKg}"></label>
            <label>1kg 공급원가 <input type="number" data-pcost="${idx}" value="${p.costPerKg}"></label>
            <label><input type="checkbox" data-psold="${idx}" ${p.soldOut ? "checked" : ""}> 품절 처리</label>
            <button type="button" class="btn-mini primary" data-psave="${idx}">반영</button>
          </div>
        </div>
      `).join("");
    } else if (adminTab === "settings") {
      contentHtml = `
        <form id="adminSettingsForm" class="form-grid">
          <label class="field full"><span>입금 계좌 안내 문구</span><input name="bankAccount" value="${state.settings.bankAccount}"></label>
          <label class="field"><span>기본 택배비(원)</span><input type="number" name="shippingFee" value="${state.settings.shippingFee}"></label>
          <label class="field"><span>무료배송 기준(원)</span><input type="number" name="freeShippingOver" value="${state.settings.freeShippingOver}"></label>
          <label class="field"><span>당일 출고 마감시각(시)</span><input type="number" name="cutoffHour" value="${state.settings.cutoffHour}"></label>
          <label class="field"><span>관리자 PIN</span><input name="adminPin" value="${state.settings.adminPin}"></label>
          <label class="field full"><span>토스페이먼츠 Client Key (PG 심사 후 입력)</span><input name="tossClientKey" value="${state.settings.tossClientKey}" placeholder="live_ck_..."></label>
          <label class="field full"><span>Supabase URL (실시간 DB 연동 시 입력)</span><input name="supabaseUrl" value="${state.settings.supabaseUrl}" placeholder="https://xxx.supabase.co"></label>
          <button type="submit" class="btn-gold full">설정 저장</button>
        </form>
      `;
    }

    body.innerHTML = tabsHtml + contentHtml;

    body.querySelectorAll("[data-atab]").forEach((t) => {
      t.addEventListener("click", () => { adminTab = t.dataset.atab; renderAdmin(); });
    });

    body.querySelectorAll("[data-osave]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.osave);
        state.orders[i].status = body.querySelector(`[data-ostatus="${i}"]`).value;
        state.orders[i].trackingNo = body.querySelector(`[data-otrack="${i}"]`).value.trim();
        saveState();
        alert("저장되었습니다.");
        renderAdmin();
      });
    });

    body.querySelectorAll("[data-psave]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.psave);
        state.products[i].pricePerKg = Number(body.querySelector(`[data-pprice="${i}"]`).value);
        state.products[i].costPerKg = Number(body.querySelector(`[data-pcost="${i}"]`).value);
        state.products[i].soldOut = body.querySelector(`[data-psold="${i}"]`).checked;
        saveState();
        renderProducts();
        alert("시세/품절 상태가 즉시 반영되었습니다.");
      });
    });

    document.getElementById("copyStoreDispatchBtn")?.addEventListener("click", async () => {
      const targets = state.orders.filter((o) => o.status === "입금확인" || o.status === "입금대기");
      if (!targets.length) { alert("발주할 주문이 없습니다."); return; }
      const text = "[먹어보시게 구미 매장 발주 요청]\n" + targets.map((o, n) =>
        `${n + 1}. ${o.buyerName} (${o.buyerPhone}) / ${o.address}\n   ${o.items.map((i) => `${i.name} ${i.weight}kg (${i.cook}, ${i.trim}) x${i.qty}`).join(", ")} ${o.memo ? `[${o.memo}]` : ""}`
      ).join("\n");
      await navigator.clipboard.writeText(text);
      alert("구미 매장 발주용 카톡 문안이 복사되었습니다!");
    });

    document.getElementById("exportCsvBtn")?.addEventListener("click", () => {
      const rows = [["주문번호", "일시", "담당자", "주문자", "연락처", "배송지", "품목", "총액", "원가", "마진", "상태", "송장"]];
      state.orders.forEach((o) => {
        rows.push([
          o.orderNo, o.createdAt, o.sellerRef, o.buyerName, o.buyerPhone, o.address,
          o.items.map((i) => `${i.name} ${i.weight}kg(${i.cook})x${i.qty}`).join(" / "),
          o.total, o.costTotal, o.margin, o.status, o.trackingNo
        ]);
      });
      const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      a.download = `meogeobosige_orders_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    });

    document.getElementById("adminSettingsForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.settings.bankAccount = String(fd.get("bankAccount")).trim();
      state.settings.shippingFee = Number(fd.get("shippingFee"));
      state.settings.freeShippingOver = Number(fd.get("freeShippingOver"));
      state.settings.cutoffHour = Number(fd.get("cutoffHour"));
      state.settings.adminPin = String(fd.get("adminPin")).trim() || "4176";
      state.settings.tossClientKey = String(fd.get("tossClientKey")).trim();
      state.settings.supabaseUrl = String(fd.get("supabaseUrl")).trim();
      saveState();
      alert("설정이 저장되었습니다.");
    });
  }

  renderProducts();
  renderCart();
})();
