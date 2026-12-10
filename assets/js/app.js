(() => {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  if (window.location.hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
  window.addEventListener("load", () => {
    window.scrollTo(0, 0);
  });
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const STORAGE_KEY = "meogeobosige_hub_v1";

  const DEFAULT_STATE = {
    settings: {
      adminPin: "4176",
      cutoffHour: 14
    },
    products: [
      {
        id: "red",
        name: "동해안 홍게",
        origin: "강원 동해 · 당일 직송",
        tag: "가성비 · 단맛 최고",
        desc: "달큰한 육즙과 진한 게딱지 내장이 일품인 동해안 프리미엄 홍게. 2~5kg 구성 · 생물/자숙 선택.",
        img: "assets/img/crab-red.jpg",
        priceText: "실시간 시세 · 스토어 확인",
        soldOut: false,
        links: {
          yoon: { naver: "", coupang: "", karrot: "", tpirates: "" },
          bonbu: { naver: "", coupang: "", karrot: "", tpirates: "" }
        }
      },
      {
        id: "snow",
        name: "러시아 대게",
        origin: "마가단 · 프리모리 직수입",
        tag: "베스트 · 수율 80%+ 보장",
        desc: "대형 해수 수조에서 선별한 꽉 찬 다리 살. 80% 미만 시 100% 전액 환불. 생물/자숙 선택.",
        img: "assets/img/crab-snow.jpg",
        priceText: "실시간 시세 · 스토어 확인",
        soldOut: false,
        links: {
          yoon: { naver: "", coupang: "", karrot: "", tpirates: "" },
          bonbu: { naver: "", coupang: "", karrot: "", tpirates: "" }
        }
      },
      {
        id: "king",
        name: "레드 킹크랩",
        origin: "러시아 직수입 · 특대 선별",
        tag: "프리미엄 · 선물용",
        desc: "압도적인 크기와 탱글한 식감. 중요한 날 식탁과 선물용으로 가장 많이 찾습니다. 2~4kg 구성.",
        img: "assets/img/crab-king.jpg?v=63",
        priceText: "실시간 시세 · 스토어 확인",
        soldOut: false,
        links: {
          yoon: { naver: "", coupang: "", karrot: "", tpirates: "" },
          bonbu: { naver: "", coupang: "", karrot: "", tpirates: "" }
        }
      }
    ],
    clicks: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        products: Array.isArray(parsed.products) && parsed.products.length ? parsed.products : structuredClone(DEFAULT_STATE.products),
        clicks: Array.isArray(parsed.clicks) ? parsed.clicks : []
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = loadState();
  let adminUnlocked = false;
  let adminTab = "links";

  const params = new URLSearchParams(location.search);
  const sellerKey = params.get("ref") === "bonbu" ? "bonbu" : "yoon";
  const sellerLabel = sellerKey === "bonbu" ? "본부장님" : "윤승일 팀장";

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Pause off-screen facility videos to keep scrolling silky smooth on PC & mobile
  if ("IntersectionObserver" in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) en.target.play().catch(() => {});
        else en.target.pause();
      });
    }, { rootMargin: "120px 0px" });
    document.querySelectorAll(".video-wrap video").forEach((v) => vio.observe(v));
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
    if (textEl) {
      const isMobile = window.innerWidth <= 760;
      const isNextDay = day === 0 || day === 6 || now.getHours() >= cutoff;
      if (isMobile) {
        textEl.innerHTML = `${isNextDay ? "다음" : "오늘"} ${cutoff}시 출고 · <strong id="dispatchTimer">${h}:${m}:${s}</strong>`;
      } else {
        textEl.innerHTML = isNextDay
          ? `다음 출고 마감(평일 ${cutoff}시) · <strong id="dispatchTimer">${h}:${m}:${s}</strong>`
          : `평일 ${cutoff}시 전 오늘 출고 · <strong id="dispatchTimer">${h}:${m}:${s}</strong>`;
      }
    }
  }
  const dispatchClose = document.getElementById("dispatchClose");
  const dispatchFloat = document.getElementById("dispatchFloat");
  if (dispatchClose && dispatchFloat) {
    dispatchClose.addEventListener("click", () => { dispatchFloat.hidden = true; });
  }
  setInterval(updateDispatchTimer, 1000);
  updateDispatchTimer();

  // Header adaptive glass on scroll
  const siteHead = document.getElementById("siteHead");
  if (siteHead) {
    const syncHead = () => siteHead.classList.toggle("scrolled", window.scrollY > 30);
    window.addEventListener("scroll", syncHead, { passive: true });
    syncHead();
  }

  // Mobile Menu
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach((el) => {
      el.addEventListener("click", () => { mobileMenu.hidden = true; });
    });
  }

  function openModal(id) { document.getElementById(id).hidden = false; }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    if (id === "detailModal") {
      const body = document.getElementById("detailModalBody");
      if (body) body.scrollTop = 0;
    }
  }
  document.querySelectorAll("[data-close]").forEach((b) => {
    b.addEventListener("click", () => closeModal(b.dataset.close));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });

  const CH_LABELS = {
    naver: "스마트스토어",
    coupang: "쿠팡",
    karrot: "당근마켓",
    tpirates: "인어교주해적단"
  };

  function renderProducts() {
    const grid = document.getElementById("productGrid");
    if (!grid) return;
    grid.innerHTML = state.products.map((p) => {
      const ch = (p.links && p.links[sellerKey]) || { naver: "", coupang: "", karrot: "", tpirates: "" };
      return `
        <article class="product-card">
          <div class="product-thumb" data-detail="${p.id}" role="button" tabindex="0" aria-label="${p.name} 상세페이지 보기">
            <img src="${p.img}" alt="${p.name}" loading="lazy">
            <span class="prod-tag">${p.tag}</span>
            <span class="prod-detail-hint">상세보기 ↗</span>
            ${p.soldOut ? '<div class="soldout-overlay">오늘 물량 품절</div>' : ""}
          </div>
          <div class="product-body">
            <div class="prod-head">
              <h3>${p.name}</h3>
              <span class="prod-origin">${p.origin}</span>
            </div>
            <p class="prod-desc">${p.desc}</p>

            <div class="price-row">
              <span class="price-unit">생물 활게 · 당일 자숙 선택</span>
              <strong class="price-val">${p.priceText}</strong>
            </div>

            <button type="button" class="btn-detail-open" data-detail="${p.id}">
              <span>수율·조리법·환불 상세페이지 보기</span>
              <span aria-hidden="true">→</span>
            </button>

            <div class="channel-btns">
              <button type="button" class="btn-naver" data-go="naver" data-pid="${p.id}" ${p.soldOut ? "disabled" : ""}>
                <span class="ch-ico"><svg viewBox="0 0 24 24" fill="#03c75a"><path d="M16.27 12.85 7.45 2H2v20h5.73V11.15L16.55 22H22V2h-5.73z"/></svg></span>
                스마트스토어 ${ch.naver ? "→" : ""}
              </button>
              <button type="button" class="btn-coupang" data-go="coupang" data-pid="${p.id}" ${p.soldOut ? "disabled" : ""}>
                <span class="ch-ico"><svg viewBox="0 0 24 24" fill="none"><path d="M17.6 7.4A7.6 7.6 0 1 0 17.6 16.6" stroke="#e61c24" stroke-width="4.2" stroke-linecap="round"/></svg></span>
                쿠팡 구매 ${ch.coupang ? "→" : ""}
              </button>
              <button type="button" class="btn-karrot" data-go="karrot" data-pid="${p.id}" ${p.soldOut ? "disabled" : ""}>
                <span class="ch-ico"><svg viewBox="0 0 24 24" fill="none"><path d="M12.2 6.8c.2-2.2 2-3.9 4.3-4.1.2 2.3-1.5 4.2-4.3 4.1z" fill="#1aa858"/><path d="M11.6 6.7c-.8-1.5-2.5-2.1-3.9-1.4.4 1.5 2 2.3 3.9 1.4z" fill="#1aa858"/><path d="M12 7.2c-3.5 0-6.2 2.6-6.2 5.9 0 3.9 4.7 7.6 5.7 8.3.3.2.7.2 1 0 1-.7 5.7-4.4 5.7-8.3 0-3.3-2.7-5.9-6.2-5.9zm0 8.1a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6z" fill="#ff6f0f"/></svg></span>
                당근마켓 ${ch.karrot ? "→" : ""}
              </button>
              <button type="button" class="btn-tpirates" data-go="tpirates" data-pid="${p.id}" ${p.soldOut ? "disabled" : ""}>
                <span class="ch-ico"><svg viewBox="0 0 24 24" fill="none" stroke="#1e4b9b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5.5" r="2.1"/><path d="M12 7.8V19.5"/><path d="M5.5 13.5a6.5 6.5 0 0 0 13 0"/><path d="M8.5 10.2h7"/></svg></span>
                인어교주해적단 ${ch.tpirates ? "→" : ""}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    const DETAIL_DATA = {
      red: {
        heroImg: "assets/img/crab-red.jpg",
        title: "한 마리만 쪄도<br>상 다리 휘는 가성비.",
        lead: "강원 동해안 당일 직송 홍게. 대게·킹크랩보다 착한 가격에 달큰한 육즙과 꽉 찬 살을 온 가족이 배부르게 즐기세요.",
        origin: "강원 동해안 당일 직송",
        rec: [["2~3인", "2kg"], ["3~4인", "3kg"], ["대가족", "4~5kg"]],
        steps: [
          ["STEP 01 · 20분", "찬물에 짠기 빼기", "수돗물에 15~20분 담가두면 적당한 짠기가 빠져 훨씬 맛있어요."],
          ["STEP 02 · 배 위", "배가 하늘로 15분 찜", "그윽한 내장이 흘러내리지 않게 반드시 배가 위로 가게 쪄주세요."],
          ["STEP 03 · 5분 뜸", "뜸 들이고 바로 한 상", "불 끄고 5분 뜸 들인 뒤 드시면 육즙이 꽉 차오릅니다."]
        ]
      },
      snow: {
        heroImg: "assets/img/crab-snow.jpg",
        title: "껍데기가 아니라,<br>살을 삽니다.",
        lead: "마가단·동사할린·프리모리 제철 러시아 백대게. 달큰한 다리 살과 녹진한 게딱지 내장이 80% 이상 꽉 찬 개체만 골라 보냅니다.",
        origin: "러시아 제철 해역",
        rec: [["2인", "1~1.5kg"], ["3~4인", "2~2.5kg"], ["5~6인", "3kg+"]],
        steps: [
          ["STEP 01 · 15분", "찬물 기절시키기", "배가 위로 가게 뒤집어 수돗물에 10~15분 담가 기절시켜 주세요."],
          ["STEP 02 · 배 위", "배가 하늘로 찜", "물에 닿지 않게 찜판 위에 배가 위로 가도록 올리고 15~20분 찌세요."],
          ["STEP 03 · 5분 뜸", "뜸 들이고 바로 식사", "불을 끄고 5분 정도 뜸을 들이면 촉촉한 살이 완성됩니다."]
        ]
      },
      king: {
        heroImg: "assets/img/crab-king.jpg?v=63",
        title: "입안 가득 차오르는<br>압도적 통살.",
        lead: "러시아 직수입 레드 킹크랩 특대 선별. 묵직한 다리마다 단맛 나는 통살이 80% 이상 꽉 들어찬 정품만 출고합니다.",
        origin: "러시아 레드 킹크랩",
        rec: [["2인", "2~2.5kg"], ["3~4인", "3~3.5kg"], ["대가족", "3.5kg+"]],
        steps: [
          ["STEP 01 · 자숙 5분", "자숙은 5~7분 데우기", "이미 쪄서 보낸 자숙은 찜기에 5~7분만 살짝 데워 드세요."],
          ["STEP 02 · 생물 25분", "찬물 15분 + 25분 찜", "생물은 찬물 15분 기절 후 배가 위로 가게 20~25분 찌세요."],
          ["STEP 03 · 손질", "가위로 세로 손질", "다리 마디를 따라 가위로 세로로 잘라내면 통살이 쏙 빠집니다."]
        ]
      }
    };

    function openDetail(pid) {
      const prod = state.products.find((x) => x.id === pid);
      if (!prod) return;
      const d = DETAIL_DATA[pid] || DETAIL_DATA.snow;
      const ch = (prod.links && prod.links[sellerKey]) || { naver: "", coupang: "", karrot: "", tpirates: "" };
      document.getElementById("detailModalTitle").textContent = `${prod.name} · 상세페이지`;
      const body = document.getElementById("detailModalBody");
      body.innerHTML = `
        <div class="dt-page">
          <div class="dt-topbar">
            <strong>먹어보시게</strong>
            <span>CRAB ATELIER · FROM SEA TO TABLE</span>
          </div>
          <img src="${d.heroImg}" alt="${prod.name}" class="dt-hero-img">
          <div class="dt-guarantee-strip">
            <strong>80%</strong>
            <span>보장 수율 80% · 기준 미달 시 100% 전액 환불 책임 보증</span>
          </div>
          <div class="dt-intro">
            <h4>${d.title}</h4>
            <p>${d.lead}</p>
            <div class="dt-meta-row">
              <div><span>원산지</span><strong>${d.origin}</strong></div>
              <div><span>선별 기준</span><strong>수율 80%+ 선별</strong></div>
              <div><span>출고 마감</span><strong>평일 14시 당일 출고</strong></div>
            </div>
          </div>

          <div class="dt-sec">
            <span class="dt-kicker">01 · YIELD 80% STANDARD</span>
            <h5>수율 80%, 숫자가 아니라 꽉 찬 살입니다</h5>
            <p>먹어보시게는 껍데기만 무거운 게가 아니라 배딱지가 단단하고 다리 살이 80% 이상 꽉 찬 개체만 선별해 보냅니다.</p>
            <img src="assets/img/leg-meat.jpg" alt="꽉 찬 다리 살 단면" class="dt-main-img">
            <div class="dt-two-col">
              <div class="dt-sub-card">
                <img src="assets/img/yield-shell.jpg" alt="집게발과 내장">
                <p>집게발 통살 & 고소한 게딱지 내장</p>
              </div>
              <div class="dt-sub-card">
                <img src="assets/img/live-tank-wide.jpg" alt="대형 활어 수조">
                <p>대형 해수 수조 직접 선별 출고</p>
              </div>
            </div>
            <div class="dt-refund-bar">
              <span>수율 80% 미만 시 100% 전액 환불</span>
              <strong>80%</strong>
            </div>
          </div>

          <div class="dt-sec dt-sec-tint">
            <span class="dt-kicker">02 · LIVE OR STEAMED</span>
            <h5>생물로 받을까, 자숙으로 받을까</h5>
            <p>집에서 찌는 재미를 원하시면 생물, 바로 편하게 드시려면 스팀 자숙을 선택하세요.</p>
            <img src="assets/img/hero.jpg" alt="자숙 대게 한 상" class="dt-main-img">
            <div class="dt-two-col">
              <div class="dt-compare-card">
                <h6>생물 · 활게</h6>
                <ul>
                  <li>수령 직후 직접 쪄 먹는 맛</li>
                  <li>택배 이동 중 감량 10~15%</li>
                  <li>아이스박스 빙장 포장 발송</li>
                </ul>
              </div>
              <div class="dt-compare-card">
                <h6>자숙 · 당일 스팀 찜</h6>
                <ul>
                  <li>위생 스팀 라인에서 딱 맞게 찜</li>
                  <li>5분만 데워 바로 즐기는 간편함</li>
                  <li>캠핑·가족 모임·손님상 추천</li>
                </ul>
              </div>
            </div>
            <div class="dt-navy-box">
              <h6>찜하면 무게가 자연 감량됩니다</h6>
              <p>자숙(찜)은 열을 가해 수분이 빠져 20~30% 무게 감량이 자연 발생합니다.</p>
              <table class="dt-weight-table">
                <tr><td>1kg 기준 (생물 1kg 선별)</td><td>찜 후 약 700~800g</td></tr>
                <tr><td>2kg 기준 (생물 2kg 선별)</td><td>찜 후 약 1.4~1.6kg</td></tr>
                <tr><td>3kg 기준 (생물 3kg 선별)</td><td>찜 후 약 2.1~2.4kg</td></tr>
              </table>
            </div>
            <div class="dt-weight-row">
              ${d.rec.map(([who, w]) => `<div class="dt-weight-pill"><span>${who}</span><strong>${w}</strong></div>`).join("")}
            </div>
          </div>

          <div class="dt-sec">
            <span class="dt-kicker">03 · HOW TO COOK &amp; EAT</span>
            <h5>집에서도 실패 없이, 가장 맛있게 먹는 법</h5>
            <div class="dt-steps">
              ${d.steps.map(([num, t, desc]) => `<div class="dt-step"><span>${num}</span><strong>${t}</strong><p>${desc}</p></div>`).join("")}
            </div>
            <div class="dt-three-col">
              <div class="dt-sub-card">
                <img src="assets/img/yield-leg.jpg" alt="가위 손질">
                <p>가위로 세로 손질해 쏙 빼 먹기</p>
              </div>
              <div class="dt-sub-card">
                <img src="assets/img/crab-fried-rice.jpg" alt="게딱지 볶음밥">
                <p>게딱지 볶음밥 — 절대 놓치지 마세요</p>
              </div>
              <div class="dt-sub-card">
                <img src="assets/img/crab-ramen.jpg" alt="얼큰한 게 라면">
                <p>얼큰한 게 라면까지 완벽 마무리</p>
              </div>
            </div>
          </div>

          <div class="dt-sec">
            <span class="dt-kicker">04 · DELIVERY &amp; PROMISE</span>
            <h5>신선하게 받아보시도록 꼼꼼히 담아 보냅니다</h5>
            <div class="dt-two-col">
              <div class="dt-sub-card">
                <img src="assets/img/pack.jpg" alt="아이스박스 냉장 포장">
                <p>아이스박스 냉장 포장 · 당일 신선 출고</p>
              </div>
              <div class="dt-card">
                <strong>배송 · 고객센터 안내</strong>
                <p>출고 마감: 평일 오후 2시(14시)<br>포장 방식: 아이스박스 냉장<br>도서·산간: 선도상 발송 제한<br>고객센터: 010-3982-0609 · 010-3738-3087</p>
              </div>
            </div>
          </div>

          <div class="dt-cert-wrap">
            <div class="yield-box yield-cert dt-cert-card">
              <div class="cert-top-bar">
                <div class="cert-id">
                  <span class="sec-kicker">OFFICIAL QUALITY WARRANTY · NO. 80-100</span>
                  <span class="cert-sub">먹어보시게 공식 수율 보증서</span>
                </div>
                <div class="cert-seal" aria-label="수율 80% 미만 100% 환불 인증 직인">
                  <span>GUARANTEE</span>
                  <strong>80%</strong>
                  <em>100% 환불</em>
                </div>
              </div>
              <h5 class="dt-cert-title">보장 수율 80%, 미달 시 100% 전액 환불</h5>
              <p class="dt-cert-desc">대형 활수조에서 배딱지와 다리 탄력까지 검수해 <strong>수율 80% 이상</strong> 개체만 엄선합니다. 수율 기준에 미달한 경우 고객센터로 연락 주시면 확인 후 100% 환불 또는 재발송해 드립니다.</p>
              <div class="dt-cert-grid">
                <div><span>01</span><strong>80%+ 엄선 출고</strong></div>
                <div><span>02</span><strong>수령 당일 접수</strong></div>
                <div><span>03</span><strong>미달 시 100% 환불</strong></div>
              </div>
              <div class="cert-sign">
                <span>보증 주체 · 먹어보시게 × 데이바이데이 (010-3982-0609 · 010-3738-3087)</span>
                <strong>공식 품질 보증</strong>
              </div>
            </div>
          </div>
        </div>
      `;
      body.scrollTop = 0;

      const foot = document.getElementById("detailModalFoot");
      foot.innerHTML = `
        <div class="detail-foot-btns">
          <button type="button" class="btn-naver" data-go="naver" data-pid="${prod.id}" ${prod.soldOut ? "disabled" : ""}>스마트스토어 ${ch.naver ? "→" : ""}</button>
          <button type="button" class="btn-coupang" data-go="coupang" data-pid="${prod.id}" ${prod.soldOut ? "disabled" : ""}>쿠팡 구매 ${ch.coupang ? "→" : ""}</button>
          <button type="button" class="btn-karrot" data-go="karrot" data-pid="${prod.id}" ${prod.soldOut ? "disabled" : ""}>당근마켓 ${ch.karrot ? "→" : ""}</button>
          <button type="button" class="btn-tpirates" data-go="tpirates" data-pid="${prod.id}" ${prod.soldOut ? "disabled" : ""}>인어교주해적단 ${ch.tpirates ? "→" : ""}</button>
        </div>
      `;
      foot.querySelectorAll("[data-go]").forEach(bindChannelBtn);
      openModal("detailModal");
      body.scrollTop = 0;
      requestAnimationFrame(() => { body.scrollTop = 0; });
    }

    function bindChannelBtn(btn) {
      btn.addEventListener("click", () => {
        const pid = btn.dataset.pid;
        const channel = btn.dataset.go;
        const prod = state.products.find((x) => x.id === pid);
        const url = prod?.links?.[sellerKey]?.[channel] || "";
        const chName = CH_LABELS[channel] || channel;

        state.clicks.unshift({
          at: new Date().toISOString(),
          seller: sellerLabel,
          product: prod.name,
          channel: chName
        });
        if (state.clicks.length > 300) state.clicks.length = 300;
        saveState();

        if (url && /^https?:\/\//i.test(url)) {
          window.open(url, "_blank", "noopener");
        } else {
          closeModal("detailModal");
          document.getElementById("storeNoticeTitle").textContent = `${prod.name} · ${chName}`;
          document.getElementById("storeNoticeBody").innerHTML = `
            <p style="margin:0;">현재 <strong>${prod.name} ${chName}</strong> 상품 링크를 연결 중입니다.</p>
            <p style="margin:0;color:#686056;font-size:14px;">지금 바로 주문이나 오늘 시세 확인이 필요하시면 온라인 전담 번호로 연락 주세요. (관리자 설정에서 스토어 URL을 등록하면 즉시 연결됩니다)</p>
            <a class="btn-gold full" href="tel:010-3982-0609">010-3982-0609 전화 · 문자 주문</a>
            <a class="btn-ghost-dark" style="width:100%;" href="tel:010-3738-3087">010-3738-3087 전화 · 문자 주문</a>
          `;
          openModal("storeNoticeModal");
        }
      });
    }

    grid.querySelectorAll("[data-detail]").forEach((el) => {
      el.addEventListener("click", () => openDetail(el.dataset.detail));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetail(el.dataset.detail); }
      });
    });

    grid.querySelectorAll("[data-go]").forEach(bindChannelBtn);
  }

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
          <p style="margin:0;font-size:14px;color:#686056;">관리자 PIN을 입력해 주세요. (기본: 4176)</p>
          <input type="password" id="adminPinInput" placeholder="PIN 입력" required style="padding:12px;border:1px solid #d5cebf;border-radius:10px;">
          <button type="submit" class="btn-gold">설정 콘솔 열기</button>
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
        <button type="button" class="admin-tab ${adminTab === "links" ? "active" : ""}" data-atab="links">스토어 링크 · 시세 연결</button>
        <button type="button" class="admin-tab ${adminTab === "clicks" ? "active" : ""}" data-atab="clicks">유입 클릭 (${state.clicks.length})</button>
        <button type="button" class="admin-tab ${adminTab === "settings" ? "active" : ""}" data-atab="settings">기본 설정</button>
      </div>
    `;

    let contentHtml = "";
    if (adminTab === "links") {
      contentHtml = `
        <p style="margin:0;font-size:13px;color:#686056;">
          기본 주소는 <strong>윤승일 팀장</strong> 링크로, 주소 끝에 <code>?ref=bonbu</code>를 붙이면 <strong>본부장님</strong> 링크로 자동 연결됩니다.
        </p>
        ${state.products.map((p, idx) => `
          <div class="admin-order-row">
            <strong>${p.name}</strong>
            <div class="form-grid">
              <label class="field"><span>표시 시세 문구</span><input data-pprice="${idx}" value="${p.priceText}"></label>
              <label class="field"><span>품절 여부</span><select data-psold="${idx}"><option value="0" ${!p.soldOut ? "selected" : ""}>판매중</option><option value="1" ${p.soldOut ? "selected" : ""}>품절</option></select></label>
              <label class="field full"><span>윤승일 팀장 · 스마트스토어 URL</span><input data-yn="${idx}" value="${p.links?.yoon?.naver || ""}" placeholder="https://smartstore.naver.com/..."></label>
              <label class="field full"><span>윤승일 팀장 · 쿠팡 URL</span><input data-yc="${idx}" value="${p.links?.yoon?.coupang || ""}" placeholder="https://www.coupang.com/..."></label>
              <label class="field full"><span>윤승일 팀장 · 당근마켓 URL</span><input data-yk="${idx}" value="${p.links?.yoon?.karrot || ""}" placeholder="https://www.daangn.com/..."></label>
              <label class="field full"><span>윤승일 팀장 · 인어교주해적단 URL</span><input data-yt="${idx}" value="${p.links?.yoon?.tpirates || ""}" placeholder="https://www.tpirates.com/..."></label>
              <label class="field full"><span>본부장님(?ref=bonbu) · 스마트스토어 URL</span><input data-bn="${idx}" value="${p.links?.bonbu?.naver || ""}" placeholder="https://smartstore.naver.com/..."></label>
              <label class="field full"><span>본부장님(?ref=bonbu) · 쿠팡 URL</span><input data-bc="${idx}" value="${p.links?.bonbu?.coupang || ""}" placeholder="https://www.coupang.com/..."></label>
              <label class="field full"><span>본부장님(?ref=bonbu) · 당근마켓 URL</span><input data-bk="${idx}" value="${p.links?.bonbu?.karrot || ""}" placeholder="https://www.daangn.com/..."></label>
              <label class="field full"><span>본부장님(?ref=bonbu) · 인어교주해적단 URL</span><input data-bt="${idx}" value="${p.links?.bonbu?.tpirates || ""}" placeholder="https://www.tpirates.com/..."></label>
            </div>
            <button type="button" class="btn-mini primary" data-psave="${idx}">저장 및 반영</button>
          </div>
        `).join("")}
      `;
    } else if (adminTab === "clicks") {
      contentHtml = state.clicks.length
        ? state.clicks.slice(0, 50).map((c) => `
          <div class="admin-order-row">
            <strong>${c.product} → ${c.channel}</strong> (${c.seller} · ${c.at.slice(0, 16).replace("T", " ")})
          </div>
        `).join("")
        : `<p style="color:#686056;">아직 클릭 기록이 없습니다.</p>`;
    } else if (adminTab === "settings") {
      contentHtml = `
        <form id="adminSettingsForm" class="form-grid">
          <label class="field"><span>당일 출고 마감시각(시)</span><input type="number" name="cutoffHour" value="${state.settings.cutoffHour}"></label>
          <label class="field"><span>관리자 PIN</span><input name="adminPin" value="${state.settings.adminPin}"></label>
          <button type="submit" class="btn-gold full">설정 저장</button>
        </form>
      `;
    }

    body.innerHTML = tabsHtml + contentHtml;

    body.querySelectorAll("[data-atab]").forEach((t) => {
      t.addEventListener("click", () => { adminTab = t.dataset.atab; renderAdmin(); });
    });

    body.querySelectorAll("[data-psave]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.psave);
        state.products[i].priceText = body.querySelector(`[data-pprice="${i}"]`).value.trim();
        state.products[i].soldOut = body.querySelector(`[data-psold="${i}"]`).value === "1";
        state.products[i].links = {
          yoon: {
            naver: body.querySelector(`[data-yn="${i}"]`).value.trim(),
            coupang: body.querySelector(`[data-yc="${i}"]`).value.trim(),
            karrot: body.querySelector(`[data-yk="${i}"]`).value.trim(),
            tpirates: body.querySelector(`[data-yt="${i}"]`).value.trim()
          },
          bonbu: {
            naver: body.querySelector(`[data-bn="${i}"]`).value.trim(),
            coupang: body.querySelector(`[data-bc="${i}"]`).value.trim(),
            karrot: body.querySelector(`[data-bk="${i}"]`).value.trim(),
            tpirates: body.querySelector(`[data-bt="${i}"]`).value.trim()
          }
        };
        saveState();
        renderProducts();
        alert("스토어 링크와 시세가 반영되었습니다.");
      });
    });

    document.getElementById("adminSettingsForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.settings.cutoffHour = Number(fd.get("cutoffHour")) || 14;
      state.settings.adminPin = String(fd.get("adminPin")).trim() || "4176";
      saveState();
      alert("설정이 저장되었습니다.");
    });
  }

  renderProducts();

  // Above-Water (Coastline) Sparkle Ripple vs Underwater Bubble Effect
  const bubbleStyle = document.createElement("style");
  bubbleStyle.textContent = `
    .sea-bubble {
      position: fixed;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      background:
        radial-gradient(circle at 26% 24%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.28) 12%, transparent 24%),
        radial-gradient(circle at 74% 78%, rgba(155,235,255,0.34) 0%, transparent 40%),
        radial-gradient(circle at 50% 50%, rgba(215,248,255,0.03) 56%, rgba(190,242,255,0.28) 88%, rgba(255,255,255,0.58) 100%);
      box-shadow:
        inset 1.5px 2px 3px rgba(255,255,255,0.72),
        inset -2px -2px 5px rgba(0,70,115,0.26),
        0 1px 4px rgba(0,25,48,0.14);
      will-change: transform, opacity, border-radius;
      animation: bubbleRise var(--dur, 1.55s) cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .sea-bubble::after {
      content: "";
      position: absolute;
      top: 16%;
      left: 20%;
      width: 26%;
      height: 15%;
      border-radius: 50%;
      background: rgba(255,255,255,0.95);
      transform: rotate(-32deg);
      filter: blur(0.4px);
    }
    .coast-ripple {
      position: fixed;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      border: 2px solid rgba(11, 130, 175, 0.55);
      box-shadow: 0 0 14px rgba(255, 255, 255, 0.8), inset 0 0 10px rgba(135, 222, 248, 0.4);
      will-change: transform, opacity;
      animation: coastRippleOut 0.95s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes coastRippleOut {
      0% { transform: translate(-50%, -50%) scale(0.15); opacity: 0.95; }
      100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
    }
    .coast-sparkle {
      position: fixed;
      pointer-events: none;
      z-index: 9999;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: radial-gradient(circle, #ffffff 0%, #9ce8ff 60%, transparent 100%);
      box-shadow: 0 0 10px rgba(255, 255, 255, 0.95);
      will-change: transform, opacity;
      animation: coastSparkleFly var(--sdur, 0.75s) cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes coastSparkleFly {
      0% { transform: translate(-50%, -50%) scale(0.4); opacity: 1; }
      60% { opacity: 0.9; }
      100% { transform: translate(calc(-50% + var(--dx, 20px)), calc(-50% + var(--dy, -24px))) scale(0); opacity: 0; }
    }
    .ambient-ocean-bubble {
      position: absolute;
      bottom: -40px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 1;
      background:
        radial-gradient(circle at 28% 24%, rgba(255,255,255,0.85) 0%, transparent 22%),
        radial-gradient(circle at 75% 78%, rgba(155,235,255,0.24) 0%, transparent 42%),
        radial-gradient(circle at 50% 50%, transparent 58%, rgba(210,245,255,0.34) 92%, rgba(255,255,255,0.52) 100%);
      box-shadow:
        inset 1px 1.5px 2.5px rgba(255,255,255,0.65),
        inset -1.5px -2px 4px rgba(0,65,105,0.22);
      animation: ambientFloat var(--adur, 12s) linear infinite;
    }
    @keyframes ambientFloat {
      0% { transform: translateY(0) translateX(0) scale(0.8); opacity: 0; border-radius: 50%; }
      12% { opacity: 0.62; }
      45% { transform: translateY(-980px) translateX(calc(var(--asway, 24px) * 0.5)) scale(0.96, 1.03); border-radius: 48% 52% 51% 49%; }
      88% { opacity: 0.45; }
      100% { transform: translateY(-2200px) translateX(var(--asway, 24px)) scale(1.06); opacity: 0; border-radius: 50%; }
    }
    @keyframes bubbleRise {
      0% {
        opacity: 0.94;
        transform: translate3d(0, 0, 0) scale(0.42);
        border-radius: 50%;
      }
      30% {
        opacity: 0.92;
        transform: translate3d(var(--sway, 16px), -54px, 0) scale(1.05, 0.94);
        border-radius: 52% 48% 49% 51% / 47% 53% 47% 53%;
      }
      65% {
        opacity: 0.85;
        transform: translate3d(calc(var(--sway, 16px) * -0.55), -118px, 0) scale(0.95, 1.04);
        border-radius: 48% 52% 51% 49% / 53% 47% 52% 48%;
      }
      100% {
        opacity: 0;
        transform: translate3d(calc(var(--sway, 16px) * 0.35), var(--rise, -185px), 0) scale(0.86);
        border-radius: 50%;
      }
    }
    .hero-seal::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(120deg, transparent 25%, rgba(255,255,255,0.22) 50%, transparent 75%);
      transform: translateX(-120%);
      animation: sealSheen 5.5s ease-in-out infinite;
      pointer-events: none;
    }
    @keyframes sealSheen {
      0%, 72% { transform: translateX(-120%); }
      90%, 100% { transform: translateX(120%); }
    }
    .product-card {
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
    }
    .product-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 22px 46px rgba(7, 45, 66, 0.2);
    }
  `;
  document.head.appendChild(bubbleStyle);

  // Gentle sunlit ocean glints on the coastline hero (non-glaring twinkle)
  const coastSparkles = document.getElementById("coastSparkles");
  if (coastSparkles) {
    for (let i = 0; i < 18; i++) {
      const g = document.createElement("span");
      g.className = "sun-glint";
      const s = 4 + Math.random() * 6;
      g.style.width = `${s}px`;
      g.style.height = `${s}px`;
      g.style.left = `${8 + Math.random() * 84}%`;
      g.style.top = `${14 + Math.random() * 72}%`;
      g.style.setProperty("--gdur", `${2.4 + Math.random() * 2.8}s`);
      g.style.animationDelay = `${-Math.random() * 4}s`;
      coastSparkles.appendChild(g);
    }
  }

  // Keep ambient rising bubbles strictly inside the underwater-zone
  const underwaterZone = document.querySelector(".underwater-zone");
  if (underwaterZone) {
    for (let i = 0; i < 10; i++) {
      const ab = document.createElement("span");
      ab.className = "ambient-ocean-bubble";
      const asize = 9 + Math.random() * 15;
      ab.style.width = `${asize}px`;
      ab.style.height = `${asize}px`;
      ab.style.left = `${5 + Math.random() * 90}%`;
      ab.style.setProperty("--adur", `${10 + Math.random() * 7}s`);
      ab.style.setProperty("--asway", `${(Math.random() - 0.5) * 44}px`);
      ab.style.animationDelay = `${-Math.random() * 14}s`;
      underwaterZone.appendChild(ab);
    }
  }

  function spawnCoastRipple(x, y) {
    for (let r = 0; r < 2; r++) {
      const rip = document.createElement("span");
      rip.className = "coast-ripple";
      const d = r === 0 ? 78 : 112;
      rip.style.width = `${d}px`;
      rip.style.height = `${d}px`;
      rip.style.left = `${x}px`;
      rip.style.top = `${y}px`;
      rip.style.animationDelay = `${r * 0.12}s`;
      document.body.appendChild(rip);
      setTimeout(() => rip.remove(), 1150);
    }
    for (let i = 0; i < 7; i++) {
      const sp = document.createElement("span");
      sp.className = "coast-sparkle";
      const angle = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.4;
      const dist = 24 + Math.random() * 34;
      sp.style.left = `${x}px`;
      sp.style.top = `${y}px`;
      sp.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      sp.style.setProperty("--dy", `${Math.sin(angle) * dist - 10}px`);
      sp.style.setProperty("--sdur", `${0.6 + Math.random() * 0.3}s`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 950);
    }
  }

  function spawnBubbles(x, y) {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const b = document.createElement("span");
      b.className = "sea-bubble";
      const size = 12 + Math.random() * 20;
      const offsetX = (Math.random() - 0.5) * 42;
      const offsetY = (Math.random() - 0.5) * 20;
      const sway = (Math.random() - 0.5) * 38;
      const rise = -(120 + Math.random() * 90);
      const dur = 1.05 + Math.random() * 0.65;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${x + offsetX - size / 2}px`;
      b.style.top = `${y + offsetY - size / 2}px`;
      b.style.setProperty("--sway", `${sway}px`);
      b.style.setProperty("--rise", `${rise}px`);
      b.style.setProperty("--dur", `${dur}s`);
      b.style.animationDelay = `${i * 0.04}s`;
      document.body.appendChild(b);
      setTimeout(() => b.remove(), (dur + 0.4) * 1000);
    }
  }

  document.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest("#top")) {
      spawnCoastRipple(e.clientX, e.clientY);
    } else {
      spawnBubbles(e.clientX, e.clientY);
    }
  }, { passive: true });

  // Hero auto-slideshow (appetizing crab food gallery)
  const heroBox = document.getElementById("heroSlideshow");
  if (heroBox) {
    const slides = Array.from(heroBox.querySelectorAll(".hero-slide"));
    const dots = Array.from(heroBox.querySelectorAll(".hero-slide-dots button"));
    const capEl = document.getElementById("heroSlideCap");
    let curSlide = 0;
    const goSlide = (idx) => {
      curSlide = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === curSlide));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === curSlide));
      if (capEl && slides[curSlide]) capEl.textContent = slides[curSlide].dataset.cap || "";
    };
    let slideTimer = setInterval(() => goSlide(curSlide + 1), 3600);
    dots.forEach((d) => {
      d.addEventListener("click", () => {
        clearInterval(slideTimer);
        goSlide(Number(d.dataset.idx));
        slideTimer = setInterval(() => goSlide(curSlide + 1), 3600);
      });
    });
  }

  // Q&A AI Concierge Bot
  const qnaLog = document.getElementById("qnaLog");
  const qnaForm = document.getElementById("qnaForm");
  const qnaInput = document.getElementById("qnaInput");
  const qnaChips = document.getElementById("qnaChips");
  const answerQuestion = (raw) => {
    const q = (raw || "").trim();
    if (!q) return "";
    if (/생물|자숙|차이|활게|찜|찌는|조리|데우|데워/.test(q)) {
      return "<strong>생물(활게)</strong>은 살아있는 신선한 상태 그대로 아이스박스로 보내드리며, 이동 중 기절·수분 감량(10~15%)이 있을 수 있어요.<br>집에서 찌기 번거로우시다면 위생 스팀 라인에서 딱 맞게 쪄서 보내는 <strong>자숙</strong>을 추천합니다! 자숙은 드시기 전 찜기에 3~5분만 살짝 데워 드시면 됩니다. 생물은 찬물에 배딱지가 위로 가도록 넣고 끓기 시작하면 15~20분 찌신 뒤 5분 뜸 들이면 가장 맛있어요.";
    }
    if (/마감|출고|언제|도착|배송|택배|주말|오늘|내일/.test(q)) {
      return "<strong>평일 오후 2시(14:00)</strong> 전 결제 건은 당일 선별 출고되어 보통 <strong>다음 날 도착</strong>합니다. 주말·공휴일 주문은 돌아오는 평일 첫 출고로 나갑니다.";
    }
    if (/환불|수율|보장|교환|빈|살이|사진|보상/.test(q)) {
      return "먹어보시게는 <strong>보장 수율 80%</strong> 이상 정품만 엄선해 출고합니다. 수령 당일 고객센터(<a href=\"tel:010-3982-0609\">010-3982-0609</a> · <a href=\"tel:010-3738-3087\">010-3738-3087</a>)로 접수해 주시면 확인 후 기준 미달 시 100% 환불 또는 재발송으로 책임지고 처리해 드려요.";
    }
    if (/추천|홍게|대게|킹크랩|아이|가족|선물|차이|뭐가/.test(q)) {
      return "가족·가성비 식사로는 달큰한 <strong>동해안 홍게</strong>, 꽉 찬 다리살과 수율 80% 보장을 원하시면 가장 인기 있는 <strong>러시아 대게</strong>, 명절·중요한 선물이나 압도적 크기를 원하시면 <strong>레드 킹크랩</strong>을 추천드립니다!";
    }
    if (/가격|얼마|시세|구매|어디|링크|스토어|쿠팡|당근|해적/.test(q)) {
      return "수산물은 매일 시세가 달라져 <a href=\"#lineup\"><strong>오늘의 라인업</strong></a>에서 <strong>네이버 스마트스토어 · 쿠팡 · 당근마켓 · 인어교주해적단</strong> 공식 판매처로 이동하시면 당일 실시간 시세를 바로 확인하고 주문하실 수 있습니다.";
    }
    if (/보관|냉동|냉장|남은|해동/.test(q)) {
      return "수령 당일 드시는 게 가장 좋고, 남을 경우 랩으로 밀봉해 냉장 1~2일 보관하세요. 장기 보관은 찐 뒤 랩으로 감싸 냉동하시면 2~3주까지 맛있게 드실 수 있습니다.";
    }
    if (/대량|단체|식당|문의|전화|상담/.test(q)) {
      return "대량·단체 주문이나 별도 문의는 공동대표 직통 번호(<a href=\"tel:010-3982-0609\">010-3982-0609</a> / <a href=\"tel:010-3738-3087\">010-3738-3087</a>)로 전화·문자 주시면 빠르게 안내해 드리겠습니다!";
    }
    return "좋은 질문 감사해요! 평일 14시 전 주문 시 당일 출고·보장 수율 80% 미달 시 100% 환불을 약속드리고 있습니다. 더 자세한 주문·단체·맞춤 문의는 <a href=\"tel:010-3982-0609\">010-3982-0609</a> 또는 <a href=\"tel:010-3738-3087\">010-3738-3087</a>로 편하게 연락 주세요.";
  };
  const askBot = (question) => {
    const q = (question || "").trim();
    if (!q || !qnaLog) return;
    const u = document.createElement("div");
    u.className = "qna-msg is-user";
    u.textContent = q;
    qnaLog.appendChild(u);
    qnaLog.scrollTop = qnaLog.scrollHeight;
    setTimeout(() => {
      const b = document.createElement("div");
      b.className = "qna-msg is-bot";
      b.innerHTML = answerQuestion(q);
      qnaLog.appendChild(b);
      qnaLog.scrollTop = qnaLog.scrollHeight;
    }, 260);
  };
  if (qnaForm && qnaInput) {
    qnaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = qnaInput.value;
      qnaInput.value = "";
      askBot(val);
    });
  }
  if (qnaChips) {
    qnaChips.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => askBot(btn.dataset.q || btn.textContent));
    });
  }
})();
