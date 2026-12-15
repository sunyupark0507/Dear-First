/* ==========================================================================
   Dear First — Interactive SPA Router & UI Controller
   Routes:
     #home                -> WEB 01 MAIN PAGE (with horizontal carousels)
     #products            -> WEB 02 ALL PRODUCTS PAGE (4-column grid!)
     #product/first-bite  -> WEB 02-1 FIRST BITE PRODUCT DETAIL PAGE
     #about               -> WEB 03 ABOUT US PAGE
   ========================================================================== */

(function () {
  const DATA = window.DEAR_FIRST_DATA;

  const state = {
    route: 'home',
    activeProductId: 'first-bite',
    activeCategory: 'all',
    sortBy: 'popular',
    shopPage: 1,
    perPage: 8, // 4 columns × 2 rows per page
    pdpMode: 'vip', // 'normal' | 'vip'
    pdpQty: 1,
    pdpImgIdx: 0,
    cart: [
      {
        id: 'first-bite',
        name: '퍼스트 바이트 샘플러 (6종 올인원)',
        image: 'assets/product-first-bite.png',
        price: 18600,
        modeLabel: 'RE:BITE 정기구독 (25% 추가할인)',
        qty: 1,
      },
    ],
  };

  const $app = document.getElementById('appRoot');
  const $header = document.getElementById('siteHeader');
  const $backdrop = document.getElementById('overlayBackdrop');
  const $cartDrawer = document.getElementById('cartDrawer');
  const $cartBody = document.getElementById('cartBody');
  const $cartFoot = document.getElementById('cartFoot');
  const $cartBadge = document.getElementById('cartBadge');
  const $modal = document.getElementById('modalBox');
  const $toast = document.getElementById('toast');

  const won = (n) => Number(n).toLocaleString('ko-KR');

  let toastTimer = null;
  function showToast(msg) {
    $toast.textContent = msg;
    $toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.classList.remove('is-show'), 2400);
  }

  /* ------------------------------------------------------------------------
     Product Card Renderer (Shared by Carousels & 4-Col Shop Grid)
     ------------------------------------------------------------------------ */
  function renderProductCard(p, { isCarousel = false } = {}) {
    const cls = isCarousel ? 'product-card product-card--carousel' : 'product-card';
    const badgeCls = p.featured
      ? 'product-card__badge product-card__badge--featured'
      : 'product-card__badge';

    return `
      <article class="${cls}" data-product-click="${p.id}">
        <div class="product-card__thumb">
          <img src="${p.image}" alt="${p.name}" loading="lazy" decoding="async" />
          <span class="${badgeCls}">${p.badge}</span>
          <button
            type="button"
            class="product-card__quick-cart"
            data-add-cart="${p.id}"
            aria-label="${p.name} 장바구니에 담기"
          >+</button>
        </div>
        <div class="product-card__meta">
          <p class="product-card__review">리뷰 ${p.reviews} / 평점 ${p.rating}</p>
          <h3 class="product-card__title">${p.name}</h3>
          <p class="product-card__desc">${isCarousel ? p.desc : p.shortDesc}</p>
          <div class="price-tiers">
            <span class="price-origin">${won(p.originPrice)}</span>
            <div class="price-row">
              <span class="price-val">${won(p.salePrice)}</span>
              <span class="price-rate">${p.saleRate}%</span>
              <span class="price-label">일반할인가</span>
            </div>
            <div class="price-row price-row--vip">
              <span class="price-val">${won(p.vipPrice)}</span>
              <span class="price-rate">${p.vipRate}%</span>
              <span class="price-vip-pill">RE:BITE 25% 추가할인가</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  /* ------------------------------------------------------------------------
     WEB 01: MAIN PAGE
     ------------------------------------------------------------------------ */
  function renderHome() {
    const bestProducts = DATA.products.filter((p) => p.sections.includes('best'));
    const newProducts = DATA.products.filter((p) => p.sections.includes('new'));

    return `
      <!-- 01 / THE REASON WE EXIST -->
      <section class="hero-main">
        <div class="hero-main__bg">
          <img src="assets/hero-main.png?v=hd" alt="반려견과 보호자의 첫 한 입 순간" fetchpriority="high" decoding="async" />
        </div>
        <div class="container">
          <div class="hero-main__content">
            <h1 class="hero-main__title">THE REASON<br />WE EXIST</h1>
            <p class="hero-main__desc">
              디어퍼스트는 한 입의 기록으로 우리 아이의 진짜 취향을 발견하는 <strong>BITE ARCHIVE 앱</strong>을 중심으로 설계합니다.
              단일 원료 간식의 QR을 스캔해 캘린더에 반응을 남기고, 변신하는 왈이 도감과 취향 리포트로
              실패 없는 다음 한 입을 이어갑니다.
            </p>
            <a href="#products" class="pill pill--yellow hero-main__cta">ALL PRODUCTS &nbsp;→</a>
          </div>
        </div>
      </section>

      <!-- 03 / Best Seller (Pethroom-style 1420px Horizontal Wheel Carousel) -->
      <section class="carousel-section" id="best-seller-section">
        <div class="container">
          <div class="section-bar">
            <h2 class="section-display-title">Best Seller</h2>
          </div>
          <div class="carousel-viewport" id="bestTrack" data-carousel>
            <div class="carousel-track">
              ${bestProducts.map((p) => renderProductCard(p, { isCarousel: true })).join('')}
            </div>
          </div>
          <div class="carousel-progress"><div class="carousel-progress__bar" data-progress-for="bestTrack"></div></div>
        </div>
      </section>

      <!-- 04 / New Arrival (Pethroom-style 1420px Horizontal Wheel Carousel) -->
      <section class="carousel-section carousel-section--compact-top" id="new-arrival-section">
        <div class="container">
          <div class="section-bar">
            <h2 class="section-display-title">New Arrival</h2>
          </div>
          <div class="carousel-viewport" id="newTrack" data-carousel>
            <div class="carousel-track">
              ${newProducts.map((p) => renderProductCard(p, { isCarousel: true })).join('')}
            </div>
          </div>
          <div class="carousel-progress"><div class="carousel-progress__bar" data-progress-for="newTrack"></div></div>
        </div>
      </section>

      <!-- 05 / RE:BITE Subscription & Benefits -->
      <section class="rebite-band" id="rebite-section">
        <div class="container rebite-inner">
          <div class="rebite-header">
            <span class="pill pill--yellow rebite-eyebrow">DEAR FIRST RE:BITE MEMBERSHIP</span>
            <h2 class="rebite-title">대용량으로 버리지 말고, 디어퍼스트 하세요.</h2>
            <p class="rebite-sub">
              소분 샘플러로 찾은 우리 아이 최애 간식, 매달 가장 신선한 DAILY BITE 리필로 25% 추가 할인받아 구독하세요.
            </p>
          </div>

          <div class="benefits-grid">
            <div class="benefit-card benefit-card--yellow">
              <span class="pill benefit-card__pill">BENEFIT 01</span>
              <h3 class="benefit-card__title">전 제품 상시 25% 추가 할인</h3>
              <p class="benefit-card__desc">일반 할인가에서 RE:BITE 멤버십 25% 추가 할인이 자동 적용됩니다.</p>
            </div>
            <div class="benefit-card benefit-card--blue">
              <span class="pill benefit-card__pill">BENEFIT 02</span>
              <h3 class="benefit-card__title">매월 20g 샘플러 1종 무료</h3>
              <p class="benefit-card__desc">아직 먹어보지 않은 새로운 원료 샘플러를 매달 무료로 증정해요.</p>
            </div>
            <div class="benefit-card benefit-card--white">
              <span class="pill benefit-card__pill">BENEFIT 03</span>
              <h3 class="benefit-card__title">구매 적립금 5% &amp; 무료배송</h3>
              <p class="benefit-card__desc">정기구독 회차와 무관하게 전 주문 무료배송과 5% 적립을 드려요.</p>
            </div>
            <div class="benefit-card benefit-card--white">
              <span class="pill benefit-card__pill">BENEFIT 04</span>
              <h3 class="benefit-card__title">언제든 맛 변경 · 건너뛰기</h3>
              <p class="benefit-card__desc">아이의 입맛 변화에 따라 다음 회차 간식을 클릭 한 번으로 바꿔요.</p>
            </div>
          </div>

          <button type="button" class="pill pill--yellow rebite-cta" data-modal="rebite">
            RE:BITE 정기구독 센터 바로가기 &nbsp;→
          </button>
        </div>
      </section>

      <!-- 06 / DEAR FIRST CURATION (For First & Daily Bite) -->
      <section class="curation-section">
        <div class="container curation-grid">
          <div class="curation-feature">
            <div class="curation-feature__copy">
              <span class="pill pill--white" style="padding:5px 12px;font-size:10.5px;">DEAR FIRST CURATION</span>
              <h2 class="curation-feature__title">For First &amp; Daily Bite</h2>
              <p class="curation-feature__desc">
                20g 소분 샘플러로 첫 취향을 확인하고, 검증된 최애 간식은 80g 데일리 리필로 이어가는 실패 없는 급여 루틴.
              </p>
            </div>
            <div class="curation-wali" aria-hidden="true">
              <img src="assets/wali-logo.png" alt="" loading="lazy" decoding="async" />
            </div>
          </div>

          <div class="curation-stack">
            <div class="quick-buy-row">
              <img src="assets/product-chicken-20g.png?v=hd" alt="닭가슴살 동결건조 큐브 20g 샘플러" class="quick-buy-row__img" data-product-click="chicken-20g-sampler" loading="lazy" decoding="async" />
              <div class="quick-buy-row__info" data-product-click="chicken-20g-sampler">
                <span class="pill pill--white quick-buy-row__step">STEP 01 · FIRST BITE 20g</span>
                <h3 class="quick-buy-row__title">닭가슴살 동결건조 큐브 20g 샘플러</h3>
                <p class="quick-buy-row__desc">첫 시식용 소분 팩으로 알러지·기호도를 먼저 확인해요.</p>
              </div>
              <div class="quick-buy-row__cta">
                <span class="quick-buy-row__price">5,500원</span>
                <div class="quick-buy-row__btns">
                  <button type="button" class="pill pill--white quick-buy-row__btn" data-add-cart="chicken-20g-sampler">장바구니</button>
                  <button type="button" class="pill pill--yellow quick-buy-row__btn" data-buy-now="chicken-20g-sampler">구매하기</button>
                </div>
              </div>
            </div>

            <div class="quick-buy-row">
              <img src="assets/product-pollack-treat.png?v=hd" alt="오리안심 소프트 저키 80g 본품 팩" class="quick-buy-row__img" data-product-click="duck-daily-80g" loading="lazy" decoding="async" />
              <div class="quick-buy-row__info" data-product-click="duck-daily-80g">
                <span class="pill pill--white quick-buy-row__step">STEP 02 · DAILY BITE 80g</span>
                <h3 class="quick-buy-row__title">오리안심 소프트 저키 80g 본품 팩</h3>
                <p class="quick-buy-row__desc">검증된 최애 간식은 넉넉한 데일리 리필로 준비해요.</p>
              </div>
              <div class="quick-buy-row__cta">
                <span class="quick-buy-row__price">12,900원</span>
                <div class="quick-buy-row__btns">
                  <button type="button" class="pill pill--white quick-buy-row__btn" data-add-cart="duck-daily-80g">장바구니</button>
                  <button type="button" class="pill pill--yellow quick-buy-row__btn" data-buy-now="duck-daily-80g">구매하기</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 07 / BITE ARCHIVE App -->
      <section class="archive-band" id="archive-section">
        <div class="container">
          <div class="archive-header">
            <div>
              <p class="archive-eyebrow">DEAR FIRST · DIGITAL ECOSYSTEM</p>
              <h2 class="archive-title">BITE ARCHIVE App</h2>
              <p class="archive-sub">패키지 뒷면 QR 스캔 한 번으로 완성하는 우리 아이 캘린더 기록 &amp; 왈이 도감</p>
            </div>
            <div class="store-btns">
              <a href="#bite-archive" class="pill pill--yellow store-btn">앱 화면 둘러보기 →</a>
              <a href="https://sunyupark0507.github.io/dear-first-app/?v=57" target="_blank" rel="noopener noreferrer" class="pill pill--blue store-btn">BITE ARCHIVE 앱 체험하기 ↗</a>
            </div>
          </div>

          <div class="archive-cards">
            <div class="archive-card archive-card--white">
              <span class="pill archive-card__pill">01 · QR 스캔</span>
              <h3 class="archive-card__title">파우치 뒷면 3초 스캔</h3>
              <p class="archive-card__desc">간식 패키지의 QR을 찍으면 원료 정보와 레시피가 자동으로 등록돼요.</p>
            </div>
            <div class="archive-card archive-card--yellow">
              <span class="pill archive-card__pill">02 · 캘린더 기록</span>
              <h3 class="archive-card__title">한 입 캘린더 &amp; 별점 체크</h3>
              <p class="archive-card__desc">날짜를 눌러 기호도·접근 태도·이상 반응을 10초 만에 기록해요.</p>
            </div>
            <div class="archive-card archive-card--blue">
              <span class="pill archive-card__pill">03 · 왈이 도감</span>
              <h3 class="archive-card__title">카드를 넘겨 변신 캐릭터 수집</h3>
              <p class="archive-card__desc">새로운 원료를 경험할 때마다 구마왈이·연어왈이 도감이 채워져요.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 08 / A Companion Story -->
      <section class="story-section">
        <div class="container">
          <div class="story-header">
            <div>
              <h2 class="section-display-title">A Companion Story</h2>
              <p class="story-sub">보호자와 반려견이 함께 기록한 실제 첫 한 입 스토리</p>
            </div>
            <a href="#product/first-bite" class="pill pill--cream" style="padding:9px 16px;font-size:12px;">실구매 포토리뷰 전체보기 →</a>
          </div>

          <div class="story-grid">
            ${DATA.stories
              .map(
                (s) => `
              <article class="story-card">
                <img src="${s.img}" alt="${s.author}" class="story-card__img" loading="lazy" />
                <p class="story-card__quote">${s.quote}</p>
                <p class="story-card__author">${s.author}</p>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  /* ------------------------------------------------------------------------
     WEB 02: ALL PRODUCTS PAGE (4-Column Grid)
     ------------------------------------------------------------------------ */
  function renderAllProducts() {
    let list = DATA.products.filter((p) => p.categories.includes(state.activeCategory));

    if (state.sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.salePrice - b.salePrice);
    } else if (state.sortBy === 'reviews') {
      list = [...list].sort(
        (a, b) => parseInt(b.reviews.replace(/,/g, ''), 10) - parseInt(a.reviews.replace(/,/g, ''), 10)
      );
    }

    const totalPages = Math.max(1, Math.ceil(list.length / state.perPage));
    if (state.shopPage > totalPages) state.shopPage = 1;
    const start = (state.shopPage - 1) * state.perPage;
    const pageItems = list.slice(start, start + state.perPage);

    return `
      <section class="container">
        <div class="shop-header">
          <h1 class="section-display-title">ALL PRODUCTS</h1>
          <div class="category-tabs" role="tablist" aria-label="상품 카테고리">
            ${DATA.categories
              .map(
                (c) => `
              <button
                type="button"
                class="cat-tab ${state.activeCategory === c.id ? 'is-active' : ''}"
                data-cat="${c.id}"
                role="tab"
                aria-selected="${state.activeCategory === c.id}"
              >${c.label}</button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="shop-toolbar">
          <span>총 <strong>${list.length}</strong>개 상품</span>
          <div class="shop-sort">
            <button type="button" class="sort-btn ${state.sortBy === 'popular' ? 'is-active' : ''}" data-sort="popular">인기순</button>
            <button type="button" class="sort-btn ${state.sortBy === 'reviews' ? 'is-active' : ''}" data-sort="reviews">리뷰 많은순</button>
            <button type="button" class="sort-btn ${state.sortBy === 'price-asc' ? 'is-active' : ''}" data-sort="price-asc">낮은 가격순</button>
          </div>
        </div>

        <div class="products-grid-4">
          ${pageItems.map((p) => renderProductCard(p, { isCarousel: false })).join('')}
        </div>

        <div class="pagination" aria-label="페이지 이동">
          <button type="button" class="page-btn" data-page="${Math.max(1, state.shopPage - 1)}" aria-label="이전 페이지">&lt;</button>
          ${Array.from({ length: totalPages }, (_, i) => i + 1)
            .map(
              (num) => `
            <button type="button" class="page-btn ${state.shopPage === num ? 'is-active' : ''}" data-page="${num}">${num}</button>
          `
            )
            .join('')}
          <button type="button" class="page-btn" data-page="${Math.min(totalPages, state.shopPage + 1)}" aria-label="다음 페이지">&gt;</button>
        </div>
      </section>
    `;
  }

  /* ------------------------------------------------------------------------
     WEB 02-1: PRODUCT DETAIL PAGE (Clean D2C Hero + Akiii-Style Full-Width Tabs)
     ------------------------------------------------------------------------ */
  function renderProductDetail(productId = state.activeProductId) {
    const product = DATA.products.find((p) => p.id === productId) || DATA.products[0];
    const isFirstBite = product.id === 'first-bite';
    const gallery =
      product.gallery && product.gallery.length
        ? product.gallery
        : [{ src: product.image, alt: product.name }];
    const safeIdx = state.pdpImgIdx < gallery.length ? state.pdpImgIdx : 0;
    const activeImg = gallery[safeIdx] || gallery[0];
    const unitPrice = product.salePrice;
    const totalPrice = unitPrice * state.pdpQty;
    const relatedProducts = DATA.products.filter((p) => p.id !== product.id).slice(0, 4);
    const enSub = `DEAR FIRST · ${product.code || 'SINGLE INGREDIENT'} · ${(product.badge || 'TREAT').toUpperCase()}`;

    return `
      <div class="pdp-page">
        <!-- TOP HERO: Airy 2-Column Gallery + Buy Box (Scrolls away naturally before full-width tabs) -->
        <section class="pdp-top-wrap" id="pdp-top">
          <div class="pdp-top-grid">
            <div class="pdp-gallery">
              <div class="pdp-main-stage">
                <img src="${activeImg.src}" alt="${activeImg.alt}" id="pdpMainImg" decoding="async" />
              </div>
            </div>

            <aside class="pdp-buy-panel" aria-label="상품 구매 정보">
              <div class="pdp-buy-head">
                <div class="pdp-buy-top">
                  <span class="pdp-buy-en">${enSub}</span>
                  <button type="button" class="pdp-share-btn" id="pdpShareBtn" aria-label="상품 링크 공유">
                    <svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                  </button>
                </div>
                <h1 class="pdp-buy-title">${product.name}</h1>
                <div class="pdp-today-badge">
                  <span>오늘출발</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="3" width="15" height="13" rx="1.5"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                </div>
              </div>

              <!-- 3-Tab Mini Summary Switcher -->
              <div class="pdp-mini-tabs" role="tablist">
                <button type="button" class="pdp-mini-tab is-active" data-pdp-info-tab="intro" role="tab" aria-selected="true">INTRODUCTION</button>
                <span class="pdp-mini-sep" aria-hidden="true">|</span>
                <button type="button" class="pdp-mini-tab" data-pdp-info-tab="details" role="tab" aria-selected="false">DETAILS</button>
                <span class="pdp-mini-sep" aria-hidden="true">|</span>
                <button type="button" class="pdp-mini-tab" data-pdp-info-tab="caution" role="tab" aria-selected="false">CAUTION</button>
              </div>
              <div class="pdp-mini-panels">
                <div class="pdp-mini-panel" data-pdp-info-panel="intro">
                  <p>${product.desc}</p>
                  <p class="pdp-mini-strong">${product.name}</p>
                </div>
                <div class="pdp-mini-panel" data-pdp-info-panel="details" hidden>
                  <p><strong>원재료</strong> ${product.ingredients || '100% 휴먼그레이드 단일 원료'}</p>
                  <p><strong>중량 · 식감</strong> ${product.weight || '20g'} · ${product.texture || '단일 원료'}</p>
                  <p><strong>공법</strong> ${product.origin || '국내산'} · ${product.method || '저온 건조 공법'}</p>
                </div>
                <div class="pdp-mini-panel" data-pdp-info-panel="caution" hidden>
                  <p>직사광선과 습기를 피해 서늘한 곳에 보관하시고, 개봉 후에는 지퍼백을 밀봉해 가급적 빠른 시일 내 급여해 주세요. 생후 3개월 이상 반려견부터 급여를 권장합니다.</p>
                </div>
              </div>

              <!-- Delivery / Shipping Info Rows -->
              <div class="pdp-ship-rows">
                <div class="pdp-ship-row">
                  <span class="pdp-ship-label">도착정보</span>
                  <span class="pdp-ship-val">오늘출발 : <strong>평일 오후 2시 내 결제 시 오늘 출고</strong></span>
                </div>
                <div class="pdp-ship-row">
                  <span class="pdp-ship-label">출고/배송</span>
                  <span class="pdp-ship-val">CJ대한통운 · 30,000원 이상 무료배송</span>
                </div>
              </div>

              <!-- Price Table -->
              <div class="pdp-price-table">
                <div class="pdp-price-msrp">${won(product.originPrice)}원</div>
                <div class="pdp-price-line">
                  <span class="pdp-price-name">일반할인가</span>
                  <div class="pdp-price-nums">
                    <span class="pdp-price-pct">${product.saleRate}%</span>
                    <span class="pdp-price-val">${won(product.salePrice)}원</span>
                  </div>
                </div>
                <div class="pdp-price-line pdp-price-line--member">
                  <div class="pdp-price-member-left">
                    <span class="pdp-price-name">회원혜택가</span>
                    <span class="pdp-price-tag">추가 25% 할인가</span>
                  </div>
                  <div class="pdp-price-nums pdp-price-nums--member">
                    <span class="pdp-price-pct">${product.vipRate}%</span>
                    <span class="pdp-price-val">${won(product.vipPrice)}원</span>
                  </div>
                </div>
              </div>

              <!-- Quantity Box -->
              <div class="pdp-qty-box">
                <div class="pdp-qty-name">${product.name}</div>
                <div class="pdp-qty-bottom">
                  <div class="pdp-stepper">
                    <button type="button" class="pdp-step-btn" data-pdp-qty="-1" aria-label="수량 감소">−</button>
                    <span class="pdp-step-val">${state.pdpQty}</span>
                    <button type="button" class="pdp-step-btn" data-pdp-qty="1" aria-label="수량 증가">+</button>
                  </div>
                  <span class="pdp-qty-sub">${won(totalPrice)}원</span>
                </div>
              </div>

              <!-- Total Price Row -->
              <div class="pdp-total-summary">
                <span class="pdp-total-label">총 상품금액 (수량)</span>
                <div class="pdp-total-right">
                  <strong>${won(totalPrice)}원</strong>
                  <span>(${state.pdpQty}개)</span>
                </div>
              </div>

              <!-- Primary CTAs -->
              <div class="pdp-cta-grid">
                <button type="button" class="pdp-cta pdp-cta--outline" id="pdpAddCartBtn">장바구니 담기</button>
                <button type="button" class="pdp-cta pdp-cta--solid" id="pdpBuyNowBtn">구매하기</button>
              </div>

              <a href="#bite-archive" class="pdp-yellow-cta">
                <span>BITE ARCHIVE 앱 체험하고 취향 도감 시작하기</span>
                <span aria-hidden="true">→</span>
              </a>
            </aside>
          </div>
        </section>

        <!-- FULL-WIDTH STICKY UNDERLINE TAB BAR (Akiii Classic Style) -->
        <div class="pdp-tabbar-sticky">
          <nav class="pdp-tabbar" aria-label="상품 상세 탭">
            <button type="button" class="pdp-tab-btn is-active" data-pdp-scroll="pdp-detail">상세정보</button>
            <button type="button" class="pdp-tab-btn" data-pdp-scroll="pdp-reviews">후기 <span class="pdp-tab-count">${product.reviews}</span></button>
            <button type="button" class="pdp-tab-btn" data-pdp-scroll="pdp-archive">BITE ARCHIVE</button>
            <button type="button" class="pdp-tab-btn" data-pdp-scroll="pdp-delivery">배송 · 교환안내</button>
          </nav>
        </div>

        <!-- FULL-WIDTH CENTERED DETAIL CONTENT -->
        <div class="pdp-lower">
          <!-- Collapsible Long-Form Product Detail Wrapper (Olive Young Style) -->
          <div class="pdp-collapsible" id="pdpDetailCollapsible">
            <div class="pdp-collapsible__inner">
              <!-- 01 / Pethroom-Grade Vertical Graphic Detail Cuts (780px Seamless Editorial Stack) -->
              <section class="pdp-cardnews" id="pdp-detail">
                <!-- Cut 01: Pethroom Poster Hero (Warm Oat-Cream + Bold Display Type) -->
                <div class="pdp-pg pdp-pg--poster">
                  <p class="pdp-pg-kicker">자연에서 온 첫 한 입<br /><strong>통 원물 그대로!</strong></p>
                  <h2 class="pdp-pg-display">DEAR FIRST<br />FIRST BITE<br />SINGLE TREAT</h2>
                  <span class="pdp-pg-tag-bar">${product.code || 'DF-STD'} · 100% SINGLE INGREDIENT</span>
                  <div class="pdp-pg-poster-img">
                    <img src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" />
                  </div>
                </div>

                <!-- Cut 02: Pethroom POINT 1 Cut (Navy-Backed Rounded Cream Sheet) -->
                <div class="pdp-pg-navy-cap">
                  <div class="pdp-pg pdp-pg--point">
                    <span class="pdp-pg-pill">POINT 1</span>
                    <h3 class="pdp-pg-h3">100% 원재료 그대로!</h3>
                    <p class="pdp-pg-sub">${product.storyTitle || '원물의 결, 영양, 풍미를 그대로 담았습니다.'}</p>
                    <div class="pdp-pg-bleed-photo">
                      <img src="assets/hero-about.png?v=hd" alt="반려견 첫 한 입 시식" loading="lazy" decoding="async" />
                    </div>
                  </div>
                </div>

                <!-- Cut 03: Pethroom Why Special + 3-Circle Additive-Free Infographic -->
                <div class="pdp-pg pdp-pg--diagram-wrap">
                  <h3 class="pdp-pg-h3 pdp-pg-h3--sm">${product.method || '저온 건조 공법'}<br /><span>왜 특별한가요?</span></h3>
                  <p class="pdp-pg-sub-rich">
                    ${product.ingredients || '100% 휴먼그레이드 단일 원료'}만을 사용해<br />
                    <strong>원물 본연의 풍미를 살리고,</strong><br />
                    <strong>알러지 걱정 없이 첫 시식을 시작할 수 있습니다.</strong>
                  </p>

                  <div class="pdp-pg-diagram-card">
                    <h4 class="pdp-pg-diag-title">100% 원재료 그대로</h4>
                    <div class="pdp-pg-circles">
                      <div class="pdp-pg-circle">無색소</div>
                      <div class="pdp-pg-circle">無방부제</div>
                      <div class="pdp-pg-circle">無첨가제</div>
                    </div>
                    <div class="pdp-pg-connector" aria-hidden="true">
                      <span class="pdp-pg-conn-legs"></span>
                      <span class="pdp-pg-conn-stem"></span>
                    </div>
                    <div class="pdp-pg-zero-bar">인공첨가물 無</div>
                    <p class="pdp-pg-diag-foot">
                      우리 아이가 먹는 거니까<br />
                      <strong>원재료 그대로의 건강만 담았습니다.</strong>
                    </p>
                  </div>
                </div>

                <!-- Cut 04: Pethroom "tip! 다양한 급여 방법" Staggered Circular Photo Cut -->
                <div class="pdp-pg pdp-pg--tips">
                  <div class="pdp-pg-yellow-bar" aria-hidden="true"></div>
                  <span class="pdp-pg-script">tip!</span>
                  <h3 class="pdp-pg-h3">다양한 급여 방법</h3>

                  <div class="pdp-pg-tip-row pdp-pg-tip-row--left">
                    <div class="pdp-pg-tip-circle">
                      <img src="${product.image}" alt="${product.name} 그대로 급여" loading="lazy" decoding="async" />
                    </div>
                    <div class="pdp-pg-tip-copy">
                      <span class="pdp-pg-tip-pill">원물 그대로 급여</span>
                      <p>
                        ${product.texture || '부드럽고 바삭한'} 식감 그대로<br />
                        급여하면 스낵처럼<br />
                        아이들이 맛있게 즐겨요!
                      </p>
                    </div>
                  </div>

                  <div class="pdp-pg-tip-row pdp-pg-tip-row--right">
                    <div class="pdp-pg-tip-copy">
                      <span class="pdp-pg-tip-pill">급여 후 QR 3초 기록</span>
                      <p>
                        파우치 뒷면 QR을 찍어<br />
                        기호도와 반응을 남기면<br />
                        우리 아이 취향 도감이 쌓여요.
                      </p>
                    </div>
                    <div class="pdp-pg-tip-circle">
                      <img src="assets/hero-main.png?v=hd" alt="보호자와 반려견의 기록 시간" loading="lazy" decoding="async" />
                    </div>
                  </div>

                  <div class="pdp-pg-feed-strip">
                    <div><span>소형견 (~5kg)</span><strong>1 ~ 3개 / 일</strong></div>
                    <div><span>중형견 (5~10kg)</span><strong>3 ~ 6개 / 일</strong></div>
                    <div><span>대형견 (10kg+)</span><strong>6 ~ 10개 / 일</strong></div>
                  </div>
                </div>
              </section>

              <!-- 02 / Product Specifications & Highlights (Image 1 Structure) -->
              <section class="pdp-detail-body">
                <div class="pdp-spec-block">
                  <h3 class="pdp-block-label">PRODUCT SPECIFICATIONS</h3>
                  <dl class="pdp-spec-table">
                    <div class="pdp-spec-row">
                      <dt>원재료 구성</dt>
                      <dd>${product.ingredients || '100% 휴먼그레이드 단일 원료 (무첨가)'}</dd>
                    </div>
                    <div class="pdp-spec-row">
                      <dt>원산지 · 공법</dt>
                      <dd>${product.origin || '국내산'} · ${product.method || '저온 건조 공법'}</dd>
                    </div>
                    <div class="pdp-spec-row">
                      <dt>중량 · 식감</dt>
                      <dd>${product.weight || '20g'} · ${product.texture || '단일 원료'}</dd>
                    </div>
                    <div class="pdp-spec-row">
                      <dt>추천 대상</dt>
                      <dd>${product.recommend || '전 연령 반려견 · 알러지 탐색견'}</dd>
                    </div>
                    <div class="pdp-spec-row">
                      <dt>기록 연동</dt>
                      <dd>파우치 후면 고유 QR 스캔 → BITE ARCHIVE 취향 도감·리포트 자동 연동</dd>
                    </div>
                  </dl>
                </div>

                <div class="pdp-points-block">
                  ${
                    isFirstBite
                      ? `
                    <h3 class="pdp-block-label">WHAT'S INSIDE · 6 POUCHES</h3>
                    <p class="pdp-points-sub">육류·어류·채소 원료와 바삭·말랑·쫄깃 식감을 한 번에 테스트할 수 있도록 구성했습니다.</p>
                    <div class="pdp-sampler-list">
                      ${DATA.firstBiteContents
                        .map(
                          (item) => `
                        <div class="pdp-sampler-row">
                          <img src="${item.img}" alt="${item.name}" loading="lazy" decoding="async" />
                          <div class="pdp-sampler-info">
                            <span class="pdp-sampler-code">${item.code}</span>
                            <strong>${item.name}</strong>
                            <span>${item.tag}</span>
                          </div>
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                  `
                      : `
                    <h3 class="pdp-block-label">WHY THIS TREAT</h3>
                    <div class="pdp-highlights-list">
                      ${(product.highlights || [])
                        .map(
                          (h, i) => `
                        <div class="pdp-hl-row">
                          <span class="pdp-hl-num">0${i + 1}</span>
                          <div class="pdp-hl-text">
                            <span class="pdp-hl-tag">${h.tag}</span>
                            <h4>${h.title}</h4>
                            <p>${h.desc}</p>
                          </div>
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                  `
                  }
                </div>
              </section>

              <!-- 03 / BITE ARCHIVE Scrollable 4-Step App Story (No Tabs — Continuous Vertical Scroll) -->
              <section class="pdp-archive-story" id="pdp-archive">
                <div class="pdp-archive-story__head">
                  <span class="pdp-archive-eyebrow">BITE ARCHIVE APP</span>
                  <h3 class="pdp-archive-headline">
                    먹어본 한 입을 기록하면<br />
                    우리 아이만의 취향 도감이 완성돼요
                  </h3>
                  <p class="pdp-archive-sub">
                    파우치 뒷면 QR을 스캔하는 순간부터 취향 리포트까지, 스크롤하며 한눈에 확인해 보세요.
                  </p>
                </div>

                <div class="pdp-app-steps-flow">
                  <article class="pdp-app-step">
                    <div class="pdp-app-step__copy">
                      <span class="pdp-app-step__num">STEP 01 · BITE</span>
                      <h4>부담 없는 단일 원료 첫 시식</h4>
                      <p>육류·어류·채소 원료와 바삭·말랑·쫄깃 식감을 20g 소분 파우치로 하나씩 경험하고, 앱에서 간식별 상세 원재료와 식감 정보를 바로 확인해요.</p>
                    </div>
                    <div class="pdp-app-step__phone">
                      <div class="pdp-mini-phone">
                        <div class="pdp-mini-phone__speaker" aria-hidden="true"></div>
                        <div class="pdp-mini-phone__screen">
                          <img src="assets/app-screens/app-07-snacks.png" alt="BITE ARCHIVE 간식 목록 화면" loading="lazy" decoding="async" />
                        </div>
                      </div>
                    </div>
                  </article>

                  <article class="pdp-app-step pdp-app-step--reverse">
                    <div class="pdp-app-step__copy">
                      <span class="pdp-app-step__num">STEP 02 · MARK</span>
                      <h4>파우치 뒷면 QR 스캔으로 3초 기록</h4>
                      <p>복잡한 검색 없이 파우치 뒷면의 고유 QR 코드를 찍기만 하면 해당 간식이 자동 인식되어 기호도·완식 여부·알러지 반응을 3초 만에 기록할 수 있어요.</p>
                    </div>
                    <div class="pdp-app-step__phone">
                      <div class="pdp-mini-phone">
                        <div class="pdp-mini-phone__speaker" aria-hidden="true"></div>
                        <div class="pdp-mini-phone__screen">
                          <img src="assets/app-screens/app-04-qr.png" alt="BITE ARCHIVE QR 스캔 화면" loading="lazy" decoding="async" />
                        </div>
                      </div>
                    </div>
                  </article>

                  <article class="pdp-app-step">
                    <div class="pdp-app-step__copy">
                      <span class="pdp-app-step__num">STEP 03 · MATCH</span>
                      <h4>먹어본 원료마다 변신하는 왈이 도감</h4>
                      <p>고구마를 먹으면 구마왈이, 연어를 먹으면 연어왈이로! 새로운 원료를 체험할 때마다 변신하는 왈이 캐릭터 스탬프가 도감에 차곡차곡 쌓입니다.</p>
                    </div>
                    <div class="pdp-app-step__phone">
                      <div class="pdp-mini-phone">
                        <div class="pdp-mini-phone__speaker" aria-hidden="true"></div>
                        <div class="pdp-mini-phone__screen">
                          <img src="assets/app-screens/app-06-dex-detail.png" alt="BITE ARCHIVE 왈이 도감 화면" loading="lazy" decoding="async" />
                        </div>
                      </div>
                    </div>
                  </article>

                  <article class="pdp-app-step pdp-app-step--reverse">
                    <div class="pdp-app-step__copy">
                      <span class="pdp-app-step__num">STEP 04 · RE:BITE</span>
                      <h4>데이터로 완성되는 우리 아이 취향 리포트</h4>
                      <p>누적된 기록이 원료별 선호도 랭킹과 식감 밸런스, 안심 원료 보드로 자동 정리되어 다음 간식을 실패 없이 고를 수 있도록 도와줍니다.</p>
                    </div>
                    <div class="pdp-app-step__phone">
                      <div class="pdp-mini-phone">
                        <div class="pdp-mini-phone__speaker" aria-hidden="true"></div>
                        <div class="pdp-mini-phone__screen">
                          <img src="assets/app-screens/app-09-archive.png" alt="BITE ARCHIVE 취향 리포트 화면" loading="lazy" decoding="async" />
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              </section>
            </div>
            <div class="pdp-collapse-fade" aria-hidden="true"></div>
          </div>

          <!-- Olive Young-Style Expand / Collapse Button (Image 2) -->
          <div class="pdp-expand-bar">
            <button type="button" class="pdp-expand-btn" id="pdpExpandBtn" aria-expanded="false">
              <span>상품설명 더보기</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>
            </button>
          </div>

          <!-- 03 / Reviews Section (Wide Container) -->
          <section class="pdp-section-wide pdp-reviews" id="pdp-reviews">
            <div class="pdp-reviews-head">
              <div>
                <h3 class="pdp-left-heading" style="margin-bottom:4px;">후기 <span>${product.reviews}</span></h3>
                <p class="pdp-reviews-sub">실제 구매 보호자님들이 남긴 기호도·식감 후기입니다.</p>
              </div>
              <div class="pdp-reviews-score">
                <span class="pdp-reviews-stars">★★★★★</span>
                <strong>${product.rating}</strong>
                <span>/ 5.0</span>
              </div>
            </div>

            <div class="pdp-review-list">
              ${DATA.stories
                .map(
                  (s) => `
                <article class="pdp-review-item">
                  <img src="${s.img}" alt="${s.author}" class="pdp-review-thumb" loading="lazy" decoding="async" />
                  <div class="pdp-review-content">
                    <div class="pdp-review-meta">
                      <span class="pdp-review-stars">★★★★★</span>
                      <span class="pdp-review-author">${s.author}</span>
                    </div>
                    <p class="pdp-review-quote">${s.quote}</p>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </section>

          <!-- 04 / Delivery & Exchange Accordions (Wide Container) -->
          <section class="pdp-section-wide pdp-accordions" id="pdp-delivery">
            <div class="pdp-acc-item">
              <button type="button" class="pdp-acc-trigger" data-pdp-accordion="delivery" aria-expanded="false">
                <span>DELIVERY</span>
                <span class="pdp-acc-icon" aria-hidden="true">+</span>
              </button>
              <div class="pdp-acc-panel" data-pdp-panel="delivery" hidden>
                <p><strong>배송 지역</strong> : 전국 (제주 및 도서산간 지역 추가 배송비 발생)</p>
                <p><strong>배송 비용</strong> : 3,000원 (30,000원 이상 구매 시 무료배송)</p>
                <p><strong>배송 기간</strong> : 결제 완료 후 평균 1~3일 소요 (주말·공휴일 제외)</p>
                <p><strong>출고 안내</strong> : 평일 오후 2시 이전 결제 완료 주문건은 당일 출고를 원칙으로 하며, 이후 주문건은 익영업일 순차 출고됩니다.</p>
              </div>
            </div>

            <div class="pdp-acc-item">
              <button type="button" class="pdp-acc-trigger" data-pdp-accordion="exchange" aria-expanded="false">
                <span>EXCHANGE &amp; RETURN</span>
                <span class="pdp-acc-icon" aria-hidden="true">+</span>
              </button>
              <div class="pdp-acc-panel" data-pdp-panel="exchange" hidden>
                <p><strong>교환 및 반품이 가능한 경우</strong></p>
                <ul>
                  <li>상품을 인도받은 날로부터 7일 이내에 미개봉 상태에 한해 교환·반품 신청이 가능합니다.</li>
                  <li>표시·광고 내용과 다르거나 제품 불량·오배송의 경우 수령일로부터 30일 이내 무료 교환·반품이 가능합니다.</li>
                </ul>
                <p style="margin-top:12px;"><strong>교환 및 반품이 불가능한 경우</strong></p>
                <ul>
                  <li>반려견 식품 특성상 포장을 개봉하였거나 훼손되어 상품 가치가 상실된 경우</li>
                  <li>고객 부주의로 인한 보관 불량 또는 소비로 상품 가치가 현저히 감소한 경우</li>
                </ul>
              </div>
            </div>
          </section>

          <!-- 05 / Related Products (Wide 4-Col Grid) -->
          <section class="pdp-section-wide pdp-related">
            <h3 class="pdp-left-heading">RELATED PRODUCTS</h3>
            <div class="pdp-related-grid">
              ${relatedProducts.map((p) => renderProductCard(p, { isCarousel: false })).join('')}
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     WEB 03: ABOUT US PAGE (Pethroom Editorial Navy Storytelling Edition)
     ------------------------------------------------------------------------ */
  function renderAbout() {
    return `
      <div class="ab-page">
        <!-- 00 / Full-Bleed Editorial Hero -->
        <section class="ab-hero ab-snap">
          <div class="ab-hero__bg">
            <img src="assets/hero-about.png?v=hd" alt="반려견에게 첫 간식을 건네는 손" fetchpriority="high" decoding="async" />
          </div>
          <div class="ab-hero__scrim"></div>
          <div class="container ab-hero__inner">
            <span class="ab-hero__eyebrow">DEAR FIRST · BRAND STORY</span>
            <h1 class="ab-hero__title">ABOUT US.</h1>
            <p class="ab-hero__sub">서로가 처음인 반려견과 보호자가 한 입씩 알아가며 진짜 가족이 되는 여정</p>
            <p class="ab-hero__en">DISCOVER TOGETHER — EVERY FIRST BITE BECOMES A TASTE ARCHIVE</p>
          </div>
        </section>

        <!-- 01 / Brand Philosophy Manifesto (Deep Navy 2-Col Bilingual) -->
        <section class="ab-manifesto ab-snap">
          <div class="container ab-manifesto__inner">
            <div class="ab-section-head">
              <span class="ab-eyebrow-yellow">DISCOVER TOGETHER</span>
              <h2 class="ab-title-white">브랜드 스토리</h2>
            </div>

            <div class="ab-bilingual-grid">
              <div class="ab-bilingual-kr">
                <p>
                  반려견과의 일상은 늘 새로운 ‘처음’으로 이어집니다. 처음 집에 온 날의 낯선 공간과 냄새부터,
                  처음 맛보는 재료, 처음 만나는 취향까지 — 강아지에게 세상은 매번 새로운 경험으로 채워집니다.
                </p>
                <p>
                  이는 보호자에게도 마찬가지입니다. “이 간식을 좋아할까?”, “우리 아이에게 잘 맞을까?”
                  함께하는 시간이 쌓여도 강아지의 취향은 자라고 변하기 때문에 보호자는 늘 같은 마음으로 고민합니다.
                </p>
                <p>
                  보호자는 작은 한 입으로 마음을 건네고, 강아지는 꼬리와 표정으로 자신의 취향을 들려줍니다.<br />
                  <strong>DEAR FIRST</strong>는 그 소중한 첫 입의 순간을 <strong>BITE ARCHIVE</strong>로 기록해<br />
                  서로의 취향을 발견하는 모든 순간을 위한 브랜드입니다.
                </p>
              </div>

              <div class="ab-bilingual-en">
                <p>
                  LIFE WITH A COMPANION DOG IS A CONTINUOUS JOURNEY OF FIRSTS — FROM THE FIRST DAY HOME
                  TO THE FIRST SINGLE-INGREDIENT BITE AND EVERY NEW PREFERENCE DISCOVERED ALONG THE WAY.
                </p>
                <p>
                  GUARDIANS OFFER CARE THROUGH A SMALL BITE, AND DOGS ANSWER WITH A WAG AND A BRIGHT EXPRESSION.
                  AS THOSE SMALL MOMENTS ACCUMULATE IN BITE ARCHIVE, WE COME TO UNDERSTAND EACH OTHER MORE DEEPLY.
                </p>
                <div class="ab-essence-pills">
                  <span>FIRST · 처음</span>
                  <span>DISCOVER · 발견</span>
                  <span>ARCHIVE · 기록</span>
                  <span>TOGETHER · 함께</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 02 / WAL-I STORY (Original Clean Figma v4 Layout) -->
        <section class="about-section about-section--cream ab-snap">
          <div class="container">
            <div class="about-section-head">
              <span class="pill pill--yellow about-pill-nunito" style="padding:6px 14px;">CHARACTER &amp; ORIGIN STORY</span>
              <h2 class="about-h2--wali">첫 한 입 탐험가 “왈이”</h2>
              <p class="wali-quote">"서툴렀던 우리의 첫 만남, 한 입씩 알아가며 취향이 되다."</p>
            </div>

            <div class="wali-card">
              <div class="wali-visual">
                <span class="pill pill--white wali-visual__name">왈이</span>
                <div class="wali-visual__sprite">
                  <img src="assets/wali-about.png?v=15" alt="디어퍼스트 캐릭터 왈이" loading="lazy" decoding="async" />
                </div>
                <p class="wali-visual__caption">"오늘은 어떤 새로운 맛을 만나게 될까?"</p>
              </div>

              <div class="wali-origin">
                <h3>왈이의 브랜드 스토리 (Origin Story)</h3>
                <p>
                  왈이와 보호자가 처음&nbsp;가족이&nbsp;된&nbsp;날, 둘&nbsp;앞에는 모르는&nbsp;것&nbsp;투성이였습니다. 보호자는 왈이가 어떤&nbsp;맛을&nbsp;좋아하는지,
                  어떤&nbsp;식감을&nbsp;편하게&nbsp;먹는지&nbsp;몰라 매번&nbsp;간식&nbsp;코너&nbsp;앞에서 망설였고, 왈이&nbsp;역시 처음&nbsp;보는&nbsp;간식들이 낯설기만&nbsp;했죠.
                </p>
                <p>
                  그러다 보호자가 작은&nbsp;소분&nbsp;간식&nbsp;중 고구마를 하나&nbsp;꺼내어 건넸습니다. 왈이는 길쭉한&nbsp;코로 킁킁대며 용기&nbsp;내어
                  첫&nbsp;한&nbsp;입(First&nbsp;Bite)을 맛보았습니다. 바삭한&nbsp;소리에 귀가&nbsp;쫑긋&nbsp;서고 고소한&nbsp;향에 꼬리가&nbsp;흔들렸습니다.
                  그때 왈이의&nbsp;몸이 변하기&nbsp;시작했습니다. 고구마를 경험한&nbsp;왈이는 구마왈이가&nbsp;된&nbsp;것입니다!
                </p>
                <p>
                  보호자는 그&nbsp;소소한&nbsp;순간들을 놓치지&nbsp;않고 하나씩&nbsp;기록(BITE&nbsp;ARCHIVE)했고, 어느새 왈이의&nbsp;'처음'들은
                  둘만&nbsp;아는 특별한&nbsp;취향&nbsp;지도가&nbsp;되었습니다. 오늘도&nbsp;왈이는 길쭉한&nbsp;코를 킁킁대며 다음&nbsp;발견을&nbsp;기다립니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- 03 / OUR PRINCIPLES — Staggered 3-Column Visual Cards -->
        <section class="ab-principles ab-snap">
          <div class="container">
            <div class="ab-section-head">
              <span class="ab-eyebrow-yellow">OUR PRINCIPLES</span>
              <h2 class="ab-title-white">운영 철칙</h2>
            </div>

            <div class="ab-principles__grid">
              <article class="ab-pr-card ab-pr-card--1">
                <div class="ab-pr-card__media">
                  <img src="assets/product-first-bite.png" alt="퍼스트 바이트 샘플러" loading="lazy" decoding="async" />
                </div>
                <div class="ab-pr-card__body">
                  <div class="ab-pr-card__body-inner">
                    <span class="ab-pr-card__tag">01 · FIRST BITE EMPATHY</span>
                    <h3 class="ab-pr-card__title">초보 보호자의 첫 입양 중심 설계</h3>
                    <p class="ab-pr-card__kr">안 먹을까 봐 망설여지는 대용량 대신 부담 없는 첫 시식으로 실패의 걱정을 덜었습니다.</p>
                    <p class="ab-pr-card__en">DESIGNED FOR FIRST-TIME GUARDIANS TO DISCOVER TASTE WITHOUT WASTE.</p>
                  </div>
                </div>
              </article>

              <article class="ab-pr-card ab-pr-card--2">
                <div class="ab-pr-card__media">
                  <img src="assets/product-chicken-20g.png?v=hd" alt="단일 원료 간식" loading="lazy" decoding="async" />
                </div>
                <div class="ab-pr-card__body">
                  <div class="ab-pr-card__body-inner">
                    <span class="ab-pr-card__tag">02 · 100% CLEAN SINGLE</span>
                    <h3 class="ab-pr-card__title">휴먼그레이드 단일 원료 &amp; 무첨가</h3>
                    <p class="ab-pr-card__kr">알러지 원인을 정확히 파악할 수 있도록 오직 한 가지 원물만 정직하게 담습니다.</p>
                    <p class="ab-pr-card__en">ONE HONEST HUMAN-GRADE INGREDIENT WITH ZERO UNNECESSARY ADDITIVES.</p>
                  </div>
                </div>
              </article>

              <article class="ab-pr-card ab-pr-card--3">
                <div class="ab-pr-card__media ab-pr-card__media--app">
                  <img src="assets/app-screens/app-09-archive.png?v=2" alt="BITE ARCHIVE 취향 리포트 앱 화면" loading="lazy" decoding="async" />
                </div>
                <div class="ab-pr-card__body">
                  <div class="ab-pr-card__body-inner">
                    <span class="ab-pr-card__tag">03 · CONNECTED ARCHIVE</span>
                    <h3 class="ab-pr-card__title">구매에서 끝나지 않는 기록의 순환</h3>
                    <p class="ab-pr-card__kr">패키지 QR과 BITE ARCHIVE 앱을 연결해 캘린더·왈이 도감·취향 리포트로 다음 선택까지 돕습니다.</p>
                    <p class="ab-pr-card__en">CONNECTING PACKAGE QR WITH CALENDAR, WALI DEX, AND TASTE REPORTS.</p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <!-- 04 / Closing Color-Coded Brand Manifesto -->
        <section class="ab-closing ab-snap">
          <div class="ab-closing__bg">
            <img src="assets/hero-main.png?v=hd" alt="" loading="lazy" decoding="async" />
          </div>
          <div class="ab-closing__scrim"></div>
          <div class="container ab-closing__inner">
            <h2 class="ab-closing__giant">
              <span class="is-white">EVERY FIRST BITE</span>
              <span class="is-yellow">BECOMES A</span>
              <span class="is-blue">TASTE ARCHIVE</span>
            </h2>

            <div class="ab-closing__rows">
              <div class="ab-closing__row">
                <div class="ab-closing__kr">
                  <h3>실패 없는 첫 한 입의 경험</h3>
                  <p>어떤 간식을 좋아할지 모르는 막막함을 단일 원료 시식과 직관적인 반응 기록으로 해결합니다.</p>
                </div>
                <p class="ab-closing__en">SOLVING FIRST-BITE UNCERTAINTY THROUGH SINGLE-INGREDIENT TASTING AND<br />SIMPLE REACTION LOGGING.</p>
              </div>
              <div class="ab-closing__row">
                <div class="ab-closing__kr">
                  <h3>데이터로 쌓이는 취향 아카이브</h3>
                  <p>한 입의 기호도, 식감 선호도, 알러지 안심 원료를 BITE ARCHIVE 앱에 차곡차곡 축적합니다.</p>
                </div>
                <p class="ab-closing__en">ACCUMULATING PREFERENCE SCORES, TEXTURE BALANCE, AND SAFE INGREDIENTS<br />IN BITE ARCHIVE.</p>
              </div>
              <div class="ab-closing__row">
                <div class="ab-closing__kr">
                  <h3>보호자와 반려견이 함께 크는 일상</h3>
                  <p>변신하는 왈이 도감과 함께 매번 새로운 취향을 발견하는 즐거운 루틴을 만들어갑니다.</p>
                </div>
                <p class="ab-closing__en">BUILDING A JOYFUL ROUTINE OF DISCOVERING TOGETHER WITH THE TRANSFORMING<br />WALI DEX.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     WEB 04: BITE ARCHIVE APP PAGE (Pethroom Robot Lab Inspired Showcase)
     ------------------------------------------------------------------------ */
  const LIVE_APP_URL = 'https://sunyupark0507.github.io/dear-first-app/?v=57';

  const BITE_ARCHIVE_SCREENS = [
    {
      id: 'home',
      tabLabel: '홈',
      step: '01 / 08 · HOME DASHBOARD',
      title: '왈이의 취향 공간 (홈)',
      desc: '오늘의 기록, 발견한 재료 6종, 최근 급여 이력과 맞춤 추천 간식을 한눈에 확인해요.',
      img: 'assets/app-screens/app-01-home.png',
    },
    {
      id: 'calendar',
      tabLabel: '한 입 캘린더',
      step: '02 / 09 · TASTE CALENDAR',
      title: '한 입 캘린더',
      desc: '월별 급여 이력과 날짜별 반응을 캘린더로 차곡차곡 정리하고 한눈에 되돌아봐요.',
      img: 'assets/app-screens/app-02-calendar.png',
    },
    {
      id: 'archive-report',
      tabLabel: '취향 아카이브',
      step: '03 / 09 · TASTE ARCHIVE REPORT',
      title: '취향 아카이브 리포트',
      desc: '누적 기록을 분석해 최애 원료 랭킹, 식감 밸런스, 안심·주의 원료를 한눈에 정리해요.',
      img: 'assets/app-screens/app-09-archive.png?v=2',
    },
    {
      id: 'record',
      tabLabel: '오늘의 기록',
      step: '03 / 08 · QUICK LOGGING',
      title: '10초 한 입 기록하기',
      desc: '간식 선택부터 완식 여부, 첫 입 태도, 이상 반응, 사진·메모까지 10초 만에 남겨요.',
      img: 'assets/app-screens/app-03-record.png',
    },
    {
      id: 'qr',
      tabLabel: '3초 QR 스캔',
      step: '04 / 08 · PACKAGE QR SCAN',
      title: '파우치 뒷면 3초 QR 스캔',
      desc: '간식 패키지의 QR을 비추면 단일 원료 정보와 레시피가 자동으로 등록돼요.',
      img: 'assets/app-screens/app-04-qr.png',
    },
    {
      id: 'dex',
      tabLabel: '왈이 도감',
      step: '05 / 08 · WALI CHARACTER DEX',
      title: '변신하는 왈이 도감',
      desc: '새로운 원료를 경험할 때마다 구마왈이·꼬꼬왈이·연어왈이 캐릭터 카드가 해금돼요.',
      img: 'assets/app-screens/app-05-dex.png',
    },
    {
      id: 'dex-detail',
      tabLabel: '취향 리포트',
      step: '06 / 08 · PREFERENCE REPORT',
      title: '원료별 취향 스탯 리포트',
      desc: '완식률, 첫 입 반응, 재급여 의사 데이터를 분석해 우리 아이의 최애 원료를 찾아줘요.',
      img: 'assets/app-screens/app-06-dex-detail.png',
    },
    {
      id: 'snacks',
      tabLabel: '간식 큐레이션',
      step: '07 / 08 · SINGLE INGREDIENT SHOP',
      title: '단일 원료 간식 큐레이션',
      desc: '원료 필터로 20g 소분 샘플러부터 80g 데일리 본품까지 우리 아이에게 꼭 맞는 간식을 골라요.',
      img: 'assets/app-screens/app-07-snacks.png',
    },
    {
      id: 'snack-detail',
      tabLabel: '간식 상세',
      step: '08 / 08 · SNACK DETAIL & GUIDE',
      title: '간식 상세 & 연결된 왈이 도감',
      desc: '간식별 선호도 점수, 연결된 왈이 캐릭터, 이전 반응 기록을 보고 바로 재구매할 수 있어요.',
      img: 'assets/app-screens/app-08-snack-detail.png',
    },
  ];

  let biteShowcaseCleanup = null;
  let wheelSnapCleanup = null;

  function initSectionWheelSnap(routeName, selector) {
    if (typeof wheelSnapCleanup === 'function') {
      wheelSnapCleanup();
      wheelSnapCleanup = null;
    }

    let isSectionSnapping = false;
    let snapUnlockTimer = null;

    const getSnapTargets = () => {
      const headerH = $header ? $header.offsetHeight : 68;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const els = Array.from(document.querySelectorAll(selector));
      const raw = els.map((el, i) => {
        if (i === 0) return 0;
        if (i === els.length - 1) return maxScroll;
        const rectTop = el.getBoundingClientRect().top + window.scrollY;
        return Math.max(0, Math.min(maxScroll, Math.round(rectTop - headerH)));
      });
      // Deduplicate targets that are within 20px of each other (e.g. short last section)
      return raw.filter((y, i) => i === 0 || Math.abs(y - raw[i - 1]) > 20);
    };

    const getCurrentSectionIdx = (targets) => {
      const y = window.scrollY;
      let bestIdx = 0;
      let bestDist = Infinity;
      targets.forEach((t, idx) => {
        const d = Math.abs(t - y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      return bestIdx;
    };

    const onWheelSnap = (e) => {
      if (state.route !== routeName) return;
      if (window.innerWidth <= 820) return;
      if ($modal.classList.contains('is-open') || $cartDrawer.classList.contains('is-open')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      e.preventDefault();
      if (isSectionSnapping || Math.abs(e.deltaY) < 8) return;

      const targets = getSnapTargets();
      if (!targets.length) return;
      const curIdx = getCurrentSectionIdx(targets);
      const dir = e.deltaY > 0 ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(targets.length - 1, curIdx + dir));

      if (nextIdx === curIdx && Math.abs(window.scrollY - targets[curIdx]) < 4) return;

      isSectionSnapping = true;
      window.scrollTo({ top: targets[nextIdx], behavior: 'smooth' });
      clearTimeout(snapUnlockTimer);
      snapUnlockTimer = setTimeout(() => {
        isSectionSnapping = false;
      }, 650);
    };

    window.addEventListener('wheel', onWheelSnap, { passive: false });

    wheelSnapCleanup = () => {
      clearTimeout(snapUnlockTimer);
      window.removeEventListener('wheel', onWheelSnap);
    };
  }

  function renderBiteArchive() {
    return `
      <!-- 01 / BITE ARCHIVE Hero -->
      <section class="ba-hero">
        <div class="container ba-hero__inner">
          <span class="ba-hero__eyebrow">DEAR FIRST · BITE ARCHIVE APP</span>
          <h1 class="ba-hero__title">우리 아이의 첫 한 입,<br /><span>데이터로 기록하는 취향 도감</span></h1>
          <p class="ba-hero__desc">
            파우치 뒷면의 QR을 스캔하는 순간 시작되는 BITE ARCHIVE.
            캘린더 기록부터 변신하는 왈이 도감, 원료별 선호도 리포트까지 실제 앱 화면을 한눈에 둘러보세요.
          </p>
        </div>
      </section>

      <!-- 02 / Pethroom-Style 5-Screen Auto-Sliding App Showcase -->
      <section class="ba-showcase" id="baShowcaseSection">
        <div class="container ba-showcase__head">
          <h2 class="ba-showcase__title">한 입의 기록이 만드는<br />우리 아이만의 취향 리포트</h2>
          <p class="ba-showcase__sub">
            QR 스캔부터 캘린더 기록, 왈이 도감, 맞춤 간식 큐레이션까지 BITE ARCHIVE 앱의 주요 화면을 한눈에 살펴보세요.
          </p>
        </div>

        <div class="ba-stage-wrap">
          <div class="ba-stage" id="baStage">
            <!-- 3D Sculpted Clay-White iPhone Back Body & Side Hardware Buttons -->
            <div class="ba-phone-bezel" aria-hidden="true">
              <span class="ba-phone-btn ba-phone-btn--mute"></span>
              <span class="ba-phone-btn ba-phone-btn--vol-up"></span>
              <span class="ba-phone-btn ba-phone-btn--vol-down"></span>
              <span class="ba-phone-btn ba-phone-btn--power"></span>
            </div>

            <!-- 8 Real App Screen Slides -->
            <div class="ba-slides" id="baSlides">
              ${BITE_ARCHIVE_SCREENS.map(
                (s, idx) => `
                <figure class="ba-slide" data-slide-idx="${idx}" data-offset="hidden-right" role="button" tabindex="0" aria-label="${s.title}">
                  <img src="${s.img}" alt="${s.title}" draggable="false" loading="${idx < 5 ? 'eager' : 'lazy'}" decoding="async" />
                </figure>
              `
              ).join('')}
            </div>

            <!-- 3D Front Sculpted Bezel Overlay (frames active slide cleanly on top) -->
            <div class="ba-phone-overlay" aria-hidden="true">
              <div class="ba-phone-overlay__statusbar">
                <span>9:41</span>
                <span class="ba-phone-overlay__speaker"></span>
                <span class="ba-phone-overlay__icons">
                  <svg viewBox="0 0 18 12"><rect x="0" y="7" width="3" height="5" rx="0.8"/><rect x="4.5" y="5" width="3" height="7" rx="0.8"/><rect x="9" y="2.5" width="3" height="9.5" rx="0.8"/><rect x="13.5" y="0" width="3" height="12" rx="0.8"/></svg>
                  <svg viewBox="0 0 22 12"><rect x="0.5" y="1" width="18" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="2.5" y="3" width="14" height="6" rx="1"/><rect x="19.5" y="4" width="2" height="4" rx="0.8"/></svg>
                </span>
              </div>
              <div class="ba-phone-overlay__screen-rim"></div>
              <span class="ba-phone-overlay__homebar"></span>
            </div>
          </div>
        </div>
      </section>

      <!-- 03 / 4 Core Feature Pillars -->
      <section class="ba-pillars-section">
        <div class="container">
          <div class="ba-pillars-head">
            <p class="ba-pillars-head__eyebrow">BITE ARCHIVE SYSTEM</p>
            <h2 class="ba-pillars-head__title">실패 없는 첫 한 입을 위한 4가지 연결 경험</h2>
          </div>

          <div class="ba-pillars-grid">
            <article class="ba-pillar-card ba-pillar-card--yellow">
              <span class="ba-pillar-card__num">01</span>
              <span class="ba-pillar-card__en">3-SECOND QR SCAN</span>
              <h3 class="ba-pillar-card__title">파우치 뒷면 3초 스캔</h3>
              <p class="ba-pillar-card__desc">패키지 QR을 스캔하면 단일 원료 정보와 급여 가이드가 즉시 연동되어 번거로운 입력을 줄여요.</p>
            </article>
            <article class="ba-pillar-card">
              <span class="ba-pillar-card__num">02</span>
              <span class="ba-pillar-card__en">TASTE CALENDAR</span>
              <h3 class="ba-pillar-card__title">한 입 캘린더 기록</h3>
              <p class="ba-pillar-card__desc">날짜별 기호도, 접근 태도, 알러지 이상 반응을 10초 만에 기록해 아이의 식습관을 관리해요.</p>
            </article>
            <article class="ba-pillar-card ba-pillar-card--blue">
              <span class="ba-pillar-card__num">03</span>
              <span class="ba-pillar-card__en">WALI CHARACTER DEX</span>
              <h3 class="ba-pillar-card__title">변신하는 왈이 도감</h3>
              <p class="ba-pillar-card__desc">새로운 원료를 경험할 때마다 구마왈이·꼬꼬왈이·연어왈이 캐릭터가 해금되어 기록이 즐거워져요.</p>
            </article>
            <article class="ba-pillar-card">
              <span class="ba-pillar-card__num">04</span>
              <span class="ba-pillar-card__en">SMART CURATION</span>
              <h3 class="ba-pillar-card__title">데이터 기반 맞춤 추천</h3>
              <p class="ba-pillar-card__desc">누적된 완식률과 선호도 리포트를 바탕으로 실패 없는 80g 데일리 본품과 정기구독을 연결해요.</p>
            </article>
          </div>
        </div>
      </section>
    `;
  }

  function initBiteShowcase() {
    if (typeof biteShowcaseCleanup === 'function') {
      biteShowcaseCleanup();
      biteShowcaseCleanup = null;
    }

    const stage = document.getElementById('baStage');
    const slides = Array.from(document.querySelectorAll('#baSlides .ba-slide'));
    if (!stage || !slides.length) return;

    const total = slides.length;
    let activeIdx = 0;
    let autoTimer = null;
    let isDragging = false;
    let startX = 0;
    let draggedPx = 0;

    const getCircularOffset = (idx, center) => {
      let diff = (idx - center) % total;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      return diff;
    };

    const renderPositions = () => {
      slides.forEach((el, idx) => {
        const diff = getCircularOffset(idx, activeIdx);
        if (diff >= -2 && diff <= 2) {
          el.dataset.offset = String(diff);
          el.setAttribute('aria-hidden', 'false');
        } else {
          el.dataset.offset = diff < 0 ? 'hidden-left' : 'hidden-right';
          el.setAttribute('aria-hidden', 'true');
        }
      });
    };

    const goTo = (nextIdx) => {
      activeIdx = ((nextIdx % total) + total) % total;
      renderPositions();
    };

    const stopAuto = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    const startAuto = () => {
      stopAuto();
      if (isDragging) return;
      autoTimer = setInterval(() => {
        goTo(activeIdx + 1);
      }, 2400);
    };

    slides.forEach((el, idx) => {
      el.addEventListener('click', () => {
        if (Math.abs(draggedPx) > 10) return;
        if (idx !== activeIdx) {
          goTo(idx);
          startAuto();
        }
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goTo(idx);
          startAuto();
        }
      });
    });

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      draggedPx = 0;
      stage.classList.add('is-dragging');
      stopAuto();
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      draggedPx = e.clientX - startX;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      stage.classList.remove('is-dragging');
      if (draggedPx < -44) {
        goTo(activeIdx + 1);
      } else if (draggedPx > 44) {
        goTo(activeIdx - 1);
      }
      setTimeout(() => {
        draggedPx = 0;
      }, 40);
      startAuto();
    };

    const onKeyDown = (e) => {
      if (state.route !== 'bite-archive') return;
      if (e.key === 'ArrowRight') {
        goTo(activeIdx + 1);
        startAuto();
      } else if (e.key === 'ArrowLeft') {
        goTo(activeIdx - 1);
        startAuto();
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    renderPositions();
    startAuto();
    initSectionWheelSnap('bite-archive', '.ba-hero, .ba-showcase, .ba-pillars-section, .site-footer');

    biteShowcaseCleanup = () => {
      stopAuto();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }

  /* ------------------------------------------------------------------------
     Horizontal Scroll Carousel Setup (Silky rAF Inertia Wheel + Drag Momentum)
     ------------------------------------------------------------------------ */
  function initCarousels() {
    document.querySelectorAll('[data-carousel]').forEach((viewport) => {
      const id = viewport.id;
      const progressBar = document.querySelector(`[data-progress-for="${id}"]`);

      let currentScroll = viewport.scrollLeft;
      let targetScroll = viewport.scrollLeft;
      let rafId = null;
      let isAnimating = false;

      const getMaxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);

      const updateProgress = () => {
        const maxScroll = getMaxScroll();
        if (!progressBar || maxScroll <= 0) return;
        const barWidthPct = Math.max(22, Math.min(100, (viewport.clientWidth / viewport.scrollWidth) * 100));
        progressBar.style.width = `${barWidthPct}%`;
        const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
        const maxTranslate = ((100 - barWidthPct) / barWidthPct) * 100;
        progressBar.style.transform = `translate3d(${ratio * maxTranslate}%, 0, 0)`;
      };

      const startSmoothLoop = () => {
        if (isAnimating) return;
        isAnimating = true;
        const step = () => {
          const diff = targetScroll - currentScroll;
          if (Math.abs(diff) < 0.35) {
            currentScroll = targetScroll;
            viewport.scrollLeft = currentScroll;
            updateProgress();
            isAnimating = false;
            rafId = null;
            return;
          }
          // Smooth exponential ease-out damping
          currentScroll += diff * 0.13;
          viewport.scrollLeft = currentScroll;
          updateProgress();
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
      };

      viewport.addEventListener(
        'scroll',
        () => {
          if (!isAnimating) {
            currentScroll = viewport.scrollLeft;
            targetScroll = viewport.scrollLeft;
          }
          updateProgress();
        },
        { passive: true }
      );
      window.addEventListener('resize', updateProgress, { passive: true });
      updateProgress();

      // Left-click drag-to-scroll with smooth momentum release (wheel stays vertical)
      let isDown = false;
      let startX = 0;
      let lastX = 0;
      let velX = 0;
      let startScroll = 0;
      let moved = false;

      viewport.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || e.target.closest('button')) return;
        e.preventDefault();
        isDown = true;
        moved = false;
        viewport.classList.add('is-dragging');
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
          isAnimating = false;
        }
        startX = e.pageX;
        lastX = e.pageX;
        velX = 0;
        startScroll = viewport.scrollLeft;
        currentScroll = startScroll;
        targetScroll = startScroll;
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const dx = e.pageX - startX;
        velX = e.pageX - lastX;
        lastX = e.pageX;
        if (Math.abs(dx) > 5) moved = true;
        const next = Math.max(0, Math.min(getMaxScroll(), startScroll - dx * 1.05));
        viewport.scrollLeft = next;
        currentScroll = next;
        targetScroll = next;
      });

      window.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        viewport.classList.remove('is-dragging');
        if (moved) {
          viewport.dataset.justDragged = '1';
          setTimeout(() => delete viewport.dataset.justDragged, 140);
          // Apply gentle inertia glide on release
          if (Math.abs(velX) > 1.5) {
            targetScroll = Math.max(0, Math.min(getMaxScroll(), currentScroll - velX * 10));
            startSmoothLoop();
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Cart State & Drawer
     ------------------------------------------------------------------------ */
  function addToCart(productId, { qty = 1, mode = 'normal', openDrawer = false } = {}) {
    const p = DATA.products.find((item) => item.id === productId);
    if (!p) return;
    const price = mode === 'vip' ? p.vipPrice : p.salePrice;
    const modeLabel = mode === 'vip' ? 'RE:BITE 정기구독 (25% 추가할인)' : '일반할인가 구매';
    const existing = state.cart.find((c) => c.id === p.id && c.modeLabel === modeLabel);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        id: p.id,
        name: p.name,
        image: p.image,
        price,
        modeLabel,
        qty,
      });
    }
    renderCart();
    if (openDrawer) {
      openCartDrawer();
    } else {
      showToast(`"${p.name}" 장바구니에 담겼습니다.`);
    }
  }

  function renderCart() {
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    $cartBadge.textContent = count;
    $cartBadge.classList.toggle('is-empty', count === 0);

    if (state.cart.length === 0) {
      $cartBody.innerHTML = `
        <div style="text-align:center;padding:60px 16px;color:var(--ink-58);">
          <p style="font-size:15px;font-weight:700;color:var(--ink-navy);margin-bottom:6px;">장바구니가 비어 있어요</p>
          <p style="font-size:13px;">20g 소분 퍼스트 바이트로 첫 취향을 찾아보세요!</p>
        </div>
      `;
      $cartFoot.innerHTML = `
        <a href="#products" class="pill pill--yellow" style="padding:14px;width:100%;font-size:14px;" id="cartShopLink">전체 상품 보러가기</a>
      `;
      return;
    }

    const total = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = total >= 25000 ? 0 : 3000;

    $cartBody.innerHTML = state.cart
      .map(
        (item, idx) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item__info">
          <div style="display:flex;justify-content:space-between;gap:8px;">
            <div class="cart-item__name">${item.name}</div>
            <button type="button" data-cart-remove="${idx}" style="font-size:12px;color:var(--ink-58);" aria-label="삭제">✕</button>
          </div>
          <div class="cart-item__mode">${item.modeLabel}</div>
          <div class="cart-item__bottom">
            <div class="qty-control" style="padding:2px 4px;gap:6px;">
              <button type="button" class="qty-btn" style="width:24px;height:24px;font-size:13px;" data-cart-delta="${idx}:-1">−</button>
              <span class="qty-val" style="font-size:12.5px;">${item.qty}</span>
              <button type="button" class="qty-btn" style="width:24px;height:24px;font-size:13px;" data-cart-delta="${idx}:1">+</button>
            </div>
            <span class="cart-item__price">${won(item.price * item.qty)}원</span>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    $cartFoot.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--ink-65);">
        <span>배송비 (25,000원 이상 무료)</span>
        <span>${shipping === 0 ? '무료' : won(shipping) + '원'}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;">
        <span style="font-size:14px;font-weight:700;">결제 예정 금액</span>
        <span style="font-family:var(--font-num);font-size:22px;font-weight:800;">${won(total + shipping)}원</span>
      </div>
      <button type="button" class="pill pill--yellow" style="padding:15px;width:100%;font-size:14.5px;" id="checkoutBtn">
        주문하기 (${count}개)
      </button>
    `;
  }

  function openCartDrawer() {
    closeModal();
    $backdrop.classList.add('is-open');
    $cartDrawer.classList.add('is-open');
  }

  function closeCartDrawer() {
    $cartDrawer.classList.remove('is-open');
    if (!$modal.classList.contains('is-open')) {
      $backdrop.classList.remove('is-open');
    }
  }

  /* ------------------------------------------------------------------------
     Modals (Search, FAQ, Partnership, RE:BITE, Member, Quick Product Preview)
     ------------------------------------------------------------------------ */
  function openModal(html) {
    closeCartDrawer();
    $modal.innerHTML = html;
    $backdrop.classList.add('is-open');
    $modal.classList.add('is-open');
  }

  function closeModal() {
    $modal.classList.remove('is-open');
    if (!$cartDrawer.classList.contains('is-open')) {
      $backdrop.classList.remove('is-open');
    }
  }

  function openSearchModal() {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h3 style="font-size:18px;font-weight:800;">간식 검색</h3>
        <button type="button" class="icon-btn" data-close-modal>✕</button>
      </div>
      <input type="search" class="search-input" id="searchInput" placeholder="예: 퍼스트 바이트, 고구마, 연어, 오리..." autofocus />
      <div id="searchResults" style="margin-top:16px;display:flex;flex-direction:column;gap:10px;"></div>
    `);
    const $input = document.getElementById('searchInput');
    const $res = document.getElementById('searchResults');
    const renderResults = (q) => {
      const term = q.trim().toLowerCase();
      const hits = DATA.products
        .filter((p) => !term || p.name.toLowerCase().includes(term) || p.desc.toLowerCase().includes(term))
        .slice(0, 5);
      $res.innerHTML = hits.length
        ? hits
            .map(
              (p) => `
            <div class="cart-item" style="cursor:pointer;" data-product-click="${p.id}">
              <img src="${p.image}" alt="${p.name}" style="width:52px;height:52px;" />
              <div class="cart-item__info">
                <div class="cart-item__name">${p.name}</div>
                <div class="cart-item__mode">${won(p.salePrice)}원 · RE:BITE ${won(p.vipPrice)}원</div>
              </div>
              <span class="pill pill--yellow" style="padding:5px 10px;font-size:11px;">보기</span>
            </div>
          `
            )
            .join('')
        : `<p style="text-align:center;padding:24px;color:var(--ink-58);font-size:13px;">검색 결과가 없습니다.</p>`;
    };
    renderResults('');
    $input.addEventListener('input', (e) => renderResults(e.target.value));
  }

  function openQuickProductModal(productId) {
    const p = DATA.products.find((i) => i.id === productId);
    if (!p) return;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span class="pill pill--cream" style="padding:5px 12px;font-size:11px;">${p.badge} · ${p.weight || '단일 원료'}</span>
        <button type="button" class="icon-btn" data-close-modal>✕</button>
      </div>
      <div style="display:grid;grid-template-columns:160px 1fr;gap:18px;align-items:center;margin-bottom:18px;">
        <img src="${p.image}" alt="${p.name}" style="width:160px;height:160px;border-radius:18px;object-fit:cover;background:var(--bg-cream);" />
        <div>
          <p style="font-size:12px;font-weight:700;color:var(--ink-65);">리뷰 ${p.reviews} / 평점 ${p.rating}</p>
          <h3 style="font-size:18px;font-weight:800;margin:4px 0 6px;">${p.name}</h3>
          <p style="font-size:12.5px;color:var(--ink-65);line-height:1.55;">${p.desc}</p>
          <div class="price-tiers" style="margin-top:8px;">
            <div class="price-row">
              <span class="price-val">${won(p.salePrice)}원</span>
              <span class="price-rate">${p.saleRate}%</span>
              <span class="price-label">일반할인가</span>
            </div>
            <div class="price-row price-row--vip">
              <span class="price-val">${won(p.vipPrice)}원</span>
              <span class="price-rate">${p.vipRate}%</span>
              <span class="price-vip-pill">RE:BITE 25% 추가할인가</span>
            </div>
          </div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button type="button" class="pill pill--cream" style="padding:13px;font-size:13.5px;" data-add-cart="${p.id}" data-close-modal>장바구니 담기</button>
        <button type="button" class="pill pill--yellow" style="padding:13px;font-size:13.5px;" data-buy-now="${p.id}">바로 구매하기</button>
      </div>
    `);
  }

  function openNamedModal(type) {
    if (type === 'faq') {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h3 style="font-size:19px;font-weight:800;">고객센터 / FAQ</h3>
          <button type="button" class="icon-btn" data-close-modal>✕</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;font-size:13.5px;">
          <div style="background:var(--bg-cream);padding:16px;border-radius:16px;">
            <strong>Q. 퍼스트 바이트 6종은 어떤 반려견에게 추천하나요?</strong>
            <p style="color:var(--ink-72);margin-top:6px;">처음 간식을 급여하는 초보 보호자나, 대용량 구매 전 알러지·기호도를 먼저 확인하고 싶은 모든 반려견에게 추천해요.</p>
          </div>
          <div style="background:var(--bg-cream);padding:16px;border-radius:16px;">
            <strong>Q. 패키지 QR코드는 어떻게 사용하나요?</strong>
            <p style="color:var(--ink-72);margin-top:6px;">BITE ARCHIVE 앱에서 파우치 뒷면 QR을 스캔하면 원료 정보가 자동 입력되고 10초 만에 기호도와 왈이 도감을 기록할 수 있어요.</p>
          </div>
          <div style="background:var(--bg-cream);padding:16px;border-radius:16px;">
            <strong>Q. RE:BITE 정기구독은 언제든 변경·해지 가능한가요?</strong>
            <p style="color:var(--ink-72);margin-top:6px;">네! 회차 제한 없이 언제든 간식 맛 변경, 1회 건너뛰기, 해지가 가능합니다.</p>
          </div>
        </div>
      `);
    } else if (type === 'partnership') {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:19px;font-weight:800;">Partnership &amp; 입점 문의</h3>
          <button type="button" class="icon-btn" data-close-modal>✕</button>
        </div>
        <p style="font-size:13.5px;color:var(--ink-72);margin-bottom:16px;">
          디어퍼스트와 함께 반려견의 건강한 첫 한 입을 만들어갈 펫샵, 동물병원, 브랜드 제휴 파트너를 기다립니다.
        </p>
        <div style="background:var(--bg-cream);padding:16px;border-radius:16px;font-size:13px;line-height:1.8;">
          <p><strong>이메일:</strong> contact@dearfirst.kr</p>
          <p><strong>대표전화:</strong> 1644-0486 (평일 10:00 – 17:00)</p>
          <p><strong>주소:</strong> 서울특별시 성동구 연무장길 45</p>
        </div>
      `);
    } else if (type === 'rebite') {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <span class="pill pill--yellow" style="padding:5px 12px;font-size:11px;">RE:BITE MEMBERSHIP</span>
          <button type="button" class="icon-btn" data-close-modal>✕</button>
        </div>
        <h3 style="font-size:20px;font-weight:800;margin-bottom:8px;">RE:BITE 정기구독으로 시작해볼까요?</h3>
        <p style="font-size:13.5px;color:var(--ink-72);margin-bottom:18px;">
          퍼스트 바이트 6종 샘플러를 25% 추가 할인가(18,600원) + 무료배송으로 먼저 받아보실 수 있어요.
        </p>
        <a href="#product/first-bite" class="pill pill--yellow" style="padding:14px;width:100%;font-size:14px;" data-close-modal>
          퍼스트 바이트 상세 페이지로 이동 →
        </a>
      `);
    } else if (type === 'member') {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:19px;font-weight:800;">마이페이지 · 왈이 보호자님</h3>
          <button type="button" class="icon-btn" data-close-modal>✕</button>
        </div>
        <div style="background:var(--bg-cream);padding:18px;border-radius:18px;margin-bottom:16px;">
          <span class="pill pill--yellow" style="padding:4px 10px;font-size:10.5px;margin-bottom:8px;">RE:BITE 멤버십 이용중</span>
          <p style="font-size:14px;font-weight:800;">수집한 왈이 도감: 6 / 18종</p>
          <p style="font-size:12.5px;color:var(--ink-65);margin-top:4px;">최애 간식: 꿀고구마 건조 칩 · 오리안심 소프트 저키</p>
        </div>
        <a href="#product/first-bite" class="pill pill--blue" style="padding:12px;width:100%;font-size:13.5px;" data-close-modal>
          퍼스트 바이트 다시 보기
        </a>
      `);
    }
  }

  /* ------------------------------------------------------------------------
     Router with Smooth Directional Slide & Fade Page Transitions
     ------------------------------------------------------------------------ */
  const ROUTE_ORDER = {
    home: 0,
    'bite-archive': 1,
    products: 2,
    product: 3,
    about: 4,
  };

  let transitionTimer = null;

  function parseHashRoute() {
    const hash = window.location.hash.replace(/^#/, '') || 'home';
    if (hash === 'bite-archive') return { route: 'bite-archive', productId: null };
    if (hash === 'products') return { route: 'products', productId: null };
    if (hash === 'about') return { route: 'about', productId: null };
    if (hash.startsWith('product/')) {
      const pid = decodeURIComponent(hash.slice('product/'.length));
      const found = DATA.products.find((p) => p.id === pid);
      if (found) return { route: 'product', productId: found.id };
    }
    return { route: 'home', productId: null };
  }

  function mountRoute(nextRoute, productId = null) {
    if (typeof biteShowcaseCleanup === 'function') {
      biteShowcaseCleanup();
      biteShowcaseCleanup = null;
    }
    if (typeof wheelSnapCleanup === 'function') {
      wheelSnapCleanup();
      wheelSnapCleanup = null;
    }

    const switchedProduct = nextRoute === 'product' && productId && state.activeProductId !== productId;
    state.route = nextRoute;
    if (nextRoute === 'product' && productId) {
      state.activeProductId = productId;
      if (switchedProduct) {
        state.pdpImgIdx = 0;
        state.pdpQty = 1;
        state.pdpMode = 'vip';
      }
    }

    document.querySelectorAll('[data-nav]').forEach((link) => {
      const target = link.dataset.nav;
      const isMatch =
        (target === 'bite-archive' && state.route === 'bite-archive') ||
        (target === 'products' && (state.route === 'products' || state.route === 'product')) ||
        (target === 'about' && state.route === 'about');
      link.classList.toggle('is-active', isMatch);
    });

    document.documentElement.classList.toggle('is-bite-archive', state.route === 'bite-archive');

    if (state.route === 'bite-archive') {
      $app.innerHTML = renderBiteArchive();
      initBiteShowcase();
    } else if (state.route === 'products') {
      $app.innerHTML = renderAllProducts();
    } else if (state.route === 'product') {
      $app.innerHTML = renderProductDetail(state.activeProductId);
    } else if (state.route === 'about') {
      $app.innerHTML = renderAbout();
      initSectionWheelSnap('about', '.ab-snap, .site-footer');
      const prSection = document.querySelector('.ab-principles');
      if (prSection && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              prSection.classList.toggle('is-revealed', entry.isIntersecting);
            });
          },
          { threshold: 0.2 }
        );
        io.observe(prSection);
        const prevCleanup = wheelSnapCleanup;
        wheelSnapCleanup = () => {
          io.disconnect();
          if (typeof prevCleanup === 'function') prevCleanup();
        };
      } else if (prSection) {
        prSection.classList.add('is-revealed');
      }
    } else {
      $app.innerHTML = renderHome();
      initCarousels();
    }
  }

  function renderApp({ animate = false } = {}) {
    const prevRoute = state.route;
    const prevProductId = state.activeProductId;
    const { route: nextRoute, productId: nextProductId } = parseHashRoute();
    const isSameView = prevRoute === nextRoute && (nextRoute !== 'product' || prevProductId === nextProductId);

    if (!animate || !$app.innerHTML.trim() || isSameView) {
      mountRoute(nextRoute, nextProductId);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    clearTimeout(transitionTimer);
    const goingForward = (ROUTE_ORDER[nextRoute] ?? 0) >= (ROUTE_ORDER[prevRoute] ?? 0);

    // 1. Slide + fade out current view
    $app.classList.remove('page-enter-active', 'page-enter-from-right', 'page-enter-from-left', 'page-exit-left', 'page-exit-right');
    $app.classList.add(goingForward ? 'page-exit-left' : 'page-exit-right');

    transitionTimer = setTimeout(() => {
      // 2. Swap DOM & scroll to top while invisible
      mountRoute(nextRoute, nextProductId);
      window.scrollTo({ top: 0, behavior: 'instant' });

      // 3. Position off-axis, force reflow, then glide into place
      $app.classList.remove('page-exit-left', 'page-exit-right');
      $app.classList.add(goingForward ? 'page-enter-from-right' : 'page-enter-from-left');
      void $app.offsetWidth;

      requestAnimationFrame(() => {
        $app.classList.remove('page-enter-from-right', 'page-enter-from-left');
        $app.classList.add('page-enter-active');
      });
    }, 180);
  }

  /* ------------------------------------------------------------------------
     Global Event Delegation
     ------------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const t = e.target;

    // Logo click: smooth scroll to top when already on Home
    const logoLink = t.closest('.brand-link, .footer-logo-row');
    if (logoLink && state.route === 'home') {
      e.preventDefault();
      closeModal();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Close modal button
    if (t.closest('[data-close-modal]')) {
      closeModal();
    }

    // Toast trigger
    const toastBtn = t.closest('[data-toast]');
    if (toastBtn) {
      showToast(toastBtn.dataset.toast);
      return;
    }

    // Scroll to section on Home (offset for sticky header)
    const scrollBtn = t.closest('[data-scroll-target]');
    if (scrollBtn) {
      const targetId = scrollBtn.dataset.scrollTarget;
      closeModal();
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (!el) return;
        const headerH = $header ? $header.offsetHeight : 68;
        const top = el.getBoundingClientRect().top + window.scrollY - headerH;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      };
      if (state.route !== 'home') {
        window.location.hash = '#home';
        setTimeout(scrollToTarget, 80);
      } else {
        scrollToTarget();
      }
      return;
    }

    // Named modals
    const modalBtn = t.closest('[data-modal]');
    if (modalBtn) {
      openNamedModal(modalBtn.dataset.modal);
      return;
    }

    // Quick add to cart
    const addBtn = t.closest('[data-add-cart]');
    if (addBtn) {
      e.stopPropagation();
      addToCart(addBtn.dataset.addCart);
      return;
    }

    // Quick buy now
    const buyBtn = t.closest('[data-buy-now]');
    if (buyBtn) {
      e.stopPropagation();
      closeModal();
      addToCart(buyBtn.dataset.buyNow, { openDrawer: true });
      return;
    }

    // Product card click -> every product navigates to its own full PDP
    const card = t.closest('[data-product-click]');
    if (card) {
      const vp = card.closest('[data-carousel]');
      if (vp && vp.dataset.justDragged) return;
      const pid = card.dataset.productClick;
      closeModal();
      window.location.hash = `#product/${pid}`;
      return;
    }

    // Shop category tabs
    const catBtn = t.closest('[data-cat]');
    if (catBtn) {
      state.activeCategory = catBtn.dataset.cat;
      state.shopPage = 1;
      $app.innerHTML = renderAllProducts();
      return;
    }

    // Shop sort
    const sortBtn = t.closest('[data-sort]');
    if (sortBtn) {
      state.sortBy = sortBtn.dataset.sort;
      state.shopPage = 1;
      $app.innerHTML = renderAllProducts();
      return;
    }

    // Shop pagination
    const pageBtn = t.closest('[data-page]');
    if (pageBtn) {
      state.shopPage = Number(pageBtn.dataset.page);
      $app.innerHTML = renderAllProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // PDP gallery thumbnails
    const thumbBtn = t.closest('[data-pdp-img]');
    if (thumbBtn) {
      state.pdpImgIdx = Number(thumbBtn.dataset.pdpImg);
      const product = DATA.products.find((p) => p.id === state.activeProductId) || DATA.products[0];
      const gallery = product.gallery && product.gallery.length ? product.gallery : [{ src: product.image, alt: product.name }];
      const nextImg = gallery[state.pdpImgIdx] || gallery[0];
      const mainImg = document.getElementById('pdpMainImg');
      if (mainImg && nextImg) {
        mainImg.src = nextImg.src;
        mainImg.alt = nextImg.alt;
      }
      document.querySelectorAll('.pdp-thumb-item').forEach((el, i) => el.classList.toggle('is-active', i === state.pdpImgIdx));
      return;
    }

    // PDP 3-tab mini info switcher (INTRODUCTION / DETAILS / CAUTION)
    const infoTabBtn = t.closest('[data-pdp-info-tab]');
    if (infoTabBtn) {
      const targetTab = infoTabBtn.dataset.pdpInfoTab;
      document.querySelectorAll('[data-pdp-info-tab]').forEach((btn) => {
        const active = btn.dataset.pdpInfoTab === targetTab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('[data-pdp-info-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.pdpInfoPanel !== targetTab;
      });
      return;
    }

    // PDP DELIVERY / EXCHANGE & RETURN accordions
    const accBtn = t.closest('[data-pdp-accordion]');
    if (accBtn) {
      const key = accBtn.dataset.pdpAccordion;
      const panel = document.querySelector(`[data-pdp-panel="${key}"]`);
      if (panel) {
        const willOpen = panel.hidden;
        panel.hidden = !willOpen;
        accBtn.setAttribute('aria-expanded', String(willOpen));
        const icon = accBtn.querySelector('.pdp-acc-icon');
        if (icon) icon.textContent = willOpen ? '−' : '+';
      }
      return;
    }

    // PDP Olive Young-style 상품설명 더보기 / 접기 toggle
    const expandBtn = t.closest('#pdpExpandBtn');
    if (expandBtn) {
      const box = document.getElementById('pdpDetailCollapsible');
      if (box) {
        const willExpand = !box.classList.contains('is-expanded');
        box.classList.toggle('is-expanded', willExpand);
        expandBtn.classList.toggle('is-expanded', willExpand);
        expandBtn.setAttribute('aria-expanded', String(willExpand));
        const lbl = expandBtn.querySelector('span');
        if (lbl) lbl.textContent = willExpand ? '상품설명 접기' : '상품설명 더보기';
        if (!willExpand) {
          const headerH = $header ? $header.offsetHeight : 68;
          const tabBar = document.querySelector('.pdp-tabbar-sticky');
          const tabH = tabBar ? tabBar.offsetHeight : 62;
          const top = box.getBoundingClientRect().top + window.scrollY - headerH - tabH;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      }
      return;
    }

    // PDP Share button
    if (t.closest('#pdpShareBtn')) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
      showToast('상품 링크가 복사되었습니다.');
      return;
    }

    // PDP qty stepper (update in-place without scroll jump)
    const pdpQtyBtn = t.closest('[data-pdp-qty]');
    if (pdpQtyBtn) {
      const delta = Number(pdpQtyBtn.dataset.pdpQty);
      state.pdpQty = Math.max(1, state.pdpQty + delta);
      const product = DATA.products.find((p) => p.id === state.activeProductId) || DATA.products[0];
      const total = product.salePrice * state.pdpQty;
      const qtyEl = document.querySelector('.pdp-step-val');
      const subEl = document.querySelector('.pdp-qty-sub');
      const totStrong = document.querySelector('.pdp-total-right strong');
      const totCount = document.querySelector('.pdp-total-right span');
      if (qtyEl) qtyEl.textContent = String(state.pdpQty);
      if (subEl) subEl.textContent = `${won(total)}원`;
      if (totStrong) totStrong.textContent = `${won(total)}원`;
      if (totCount) totCount.textContent = `(${state.pdpQty}개)`;
      return;
    }

    // BITE ARCHIVE internal scroll
    const baScrollBtn = t.closest('[data-ba-scroll]');
    if (baScrollBtn) {
      const targetEl = document.getElementById(baScrollBtn.dataset.baScroll);
      if (targetEl) {
        const headerH = $header ? $header.offsetHeight : 68;
        const top = targetEl.getBoundingClientRect().top + window.scrollY - headerH;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
      return;
    }

    // PDP full-width sticky underline tab scroll (auto-expand detail if jumping to BITE ARCHIVE)
    const pdpScrollBtn = t.closest('[data-pdp-scroll]');
    if (pdpScrollBtn) {
      const targetId = pdpScrollBtn.dataset.pdpScroll;
      document.querySelectorAll('.pdp-tab-btn').forEach((b) => {
        b.classList.toggle('is-active', b === pdpScrollBtn);
      });
      if (targetId === 'pdp-archive') {
        const box = document.getElementById('pdpDetailCollapsible');
        const btn = document.getElementById('pdpExpandBtn');
        if (box && !box.classList.contains('is-expanded')) {
          box.classList.add('is-expanded');
          if (btn) {
            btn.classList.add('is-expanded');
            btn.setAttribute('aria-expanded', 'true');
            const lbl = btn.querySelector('span');
            if (lbl) lbl.textContent = '상품설명 접기';
          }
        }
      }
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const headerH = $header ? $header.offsetHeight : 68;
        const tabBar = document.querySelector('.pdp-tabbar-sticky');
        const tabH = tabBar ? tabBar.offsetHeight : 62;
        const top = targetEl.getBoundingClientRect().top + window.scrollY - headerH - tabH - 12;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
      return;
    }

    // PDP Add / Buy
    if (t.closest('#pdpAddCartBtn')) {
      addToCart(state.activeProductId, { qty: state.pdpQty, mode: 'normal', openDrawer: false });
      return;
    }
    if (t.closest('#pdpBuyNowBtn')) {
      addToCart(state.activeProductId, { qty: state.pdpQty, mode: 'normal', openDrawer: true });
      return;
    }

    // Cart quantity / remove / checkout
    const cartDelta = t.closest('[data-cart-delta]');
    if (cartDelta) {
      const [idxStr, dStr] = cartDelta.dataset.cartDelta.split(':');
      const idx = Number(idxStr);
      const next = state.cart[idx].qty + Number(dStr);
      if (next <= 0) state.cart.splice(idx, 1);
      else state.cart[idx].qty = next;
      renderCart();
      return;
    }
    const cartRemove = t.closest('[data-cart-remove]');
    if (cartRemove) {
      state.cart.splice(Number(cartRemove.dataset.cartRemove), 1);
      renderCart();
      return;
    }
    if (t.closest('#cartShopLink')) {
      closeCartDrawer();
      return;
    }
    if (t.closest('#checkoutBtn')) {
      closeCartDrawer();
      showToast('주문이 접수되었습니다! (데모 프로토타입)');
      state.cart = [];
      renderCart();
    }
  });

  // Header utility buttons
  document.getElementById('openSearchBtn').addEventListener('click', openSearchModal);
  document.getElementById('openCartBtn').addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn').addEventListener('click', closeCartDrawer);
  document.getElementById('openMenuBtn').addEventListener('click', () => {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div style="display:inline-flex;align-items:center;gap:8px;">
          <img src="assets/wali-logo.png" alt="" width="30" height="30" style="width:30px;height:30px;display:block;object-fit:contain;" />
          <span style="font-family:var(--font-display);font-size:20px;color:var(--ink-navy);">DEAR FIRST</span>
        </div>
        <button type="button" class="icon-btn" data-close-modal>✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <a href="#home" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>HOME · 메인 페이지</a>
        <a href="#bite-archive" class="pill pill--yellow" style="padding:13px;justify-content:flex-start;" data-close-modal>BITE ARCHIVE · 앱 화면 둘러보기</a>
        <a href="#products" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>ALL PRODUCTS · 전체 상품 (4단)</a>
        <a href="#product/first-bite" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>FIRST BITE · 퍼스트 바이트 상세</a>
        <a href="#about" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>ABOUT US · 브랜드 &amp; 왈이 스토리</a>
      </div>
    `);
  });

  $backdrop.addEventListener('click', () => {
    closeCartDrawer();
    closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartDrawer();
      closeModal();
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      $header.classList.toggle('is-scrolled', window.scrollY > 8);
    },
    { passive: true }
  );

  window.addEventListener('hashchange', () => renderApp({ animate: true }));

  // Initial render
  renderCart();
  renderApp({ animate: false });
})();
