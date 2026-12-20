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
        image: 'assets/product-first-bite-sq.jpg',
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
      <!-- 01 / DISCOVER TOGETHER -->
      <section class="hero-main">
        <div class="hero-main__bg">
          <img src="assets/hero-main.png?v=wali-scarf2" alt="반려견과 보호자의 첫 한 입 순간" fetchpriority="high" decoding="async" />
        </div>
        <div class="container">
          <div class="hero-main__content">
            <h1 class="hero-main__title">DISCOVER<br />TOGETHER.</h1>
            <div class="hero-main__copy">
              <p class="hero-main__sub">한 입마다, 새로운 발견.</p>
              <p class="hero-main__desc">
                우리 아이가 어떤 맛을 좋아하는지 알아가는 작은 순간부터, 서로를 더 깊이 이해하는 일상까지.<br />
                디어퍼스트는 반려견과 보호자가 함께하는 모든 처음을 즐거운 발견으로 만들어갑니다.
              </p>
            </div>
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
              <img src="assets/snacks/snack-chicken-cube.jpg" alt="닭가슴살 동결건조 큐브 20g" class="quick-buy-row__img" data-product-click="chicken-cube" loading="lazy" decoding="async" />
              <div class="quick-buy-row__info" data-product-click="chicken-cube">
                <span class="pill pill--white quick-buy-row__step">STEP 01 · FIRST BITE 20g</span>
                <h3 class="quick-buy-row__title">닭가슴살 동결건조 큐브 20g</h3>
                <p class="quick-buy-row__desc">첫 시식용 소분 팩으로 알러지·기호도를 먼저 확인해요.</p>
              </div>
              <div class="quick-buy-row__cta">
                <span class="quick-buy-row__price">4,900원</span>
                <div class="quick-buy-row__btns">
                  <button type="button" class="pill pill--white quick-buy-row__btn" data-add-cart="chicken-cube">장바구니</button>
                  <button type="button" class="pill pill--yellow quick-buy-row__btn" data-buy-now="chicken-cube">구매하기</button>
                </div>
              </div>
            </div>

            <div class="quick-buy-row">
              <img src="assets/snacks/snack-duck-jerky.jpg" alt="오리안심 소프트 저키 80g" class="quick-buy-row__img" data-product-click="duck-jerky-80g" loading="lazy" decoding="async" />
              <div class="quick-buy-row__info" data-product-click="duck-jerky-80g">
                <span class="pill pill--white quick-buy-row__step">STEP 02 · DAILY BITE 80g</span>
                <h3 class="quick-buy-row__title">오리안심 소프트 저키 80g</h3>
                <p class="quick-buy-row__desc">검증된 최애 간식은 넉넉한 데일리 리필로 준비해요.</p>
              </div>
              <div class="quick-buy-row__cta">
                <span class="quick-buy-row__price">10,900원</span>
                <div class="quick-buy-row__btns">
                  <button type="button" class="pill pill--white quick-buy-row__btn" data-add-cart="duck-jerky-80g">장바구니</button>
                  <button type="button" class="pill pill--yellow quick-buy-row__btn" data-buy-now="duck-jerky-80g">구매하기</button>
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
              <a href="https://sunyupark0507.github.io/dear-first-app/?v=76" target="_blank" rel="noopener noreferrer" class="pill pill--blue store-btn">BITE ARCHIVE 앱 체험하기 ↗</a>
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
                (s, idx) => `
              <article class="story-card is-review-clickable" data-review-open="story:${idx}" role="button" tabindex="0" aria-label="${s.author} 후기 크게 보기">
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
  function renderPdpEditorialCuts(product, isFirstBite) {
    if (product.id === 'welcome-kit') {
      return `
                <div class="pdp-pg pdp-pg--poster">
                  <h2 class="pdp-pg-display"><span class="pdp-pg-display-brand">DEAR FIRST</span>WELCOME KIT<br />FIRST GUIDE</h2>
                  <p class="pdp-pg-kicker">처음 만나는 한 입에<br /><strong>초보 반려인을 위한 가이드북을 더했습니다.</strong></p>
                  <span class="pdp-pg-tag-bar">DF-WK001 · 20g×6팩 + 초보 반려인을 위한 가이드북</span>
                  <div class="pdp-pg-poster-img">
                    <img src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" />
                  </div>
                </div>

                <div class="pdp-kit-sec pdp-kit-sec--white">
                  <span class="pdp-kit-pill pdp-kit-pill--yellow">GUIDEBOOK · 24 PAGES</span>
                  <h3 class="pdp-kit-h3">초보 보호자를 위한 24p 첫 취향 가이드북</h3>
                  <p class="pdp-kit-sub">간식만 덜렁 보내드리지 않아요. 처음 입양한 보호자도 시행착오 없이 급여할 수 있도록<br />원료별 특징, 알러지 체크표, QR 도감 활용법까지 한 권에 담았습니다.</p>
                  <div class="pdp-kit-chapters">
                    <div class="pdp-kit-chapter">
                      <span class="pdp-kit-pill pdp-kit-pill--navy-yellow">CH.01</span>
                      <div>
                        <h4>첫 간식 알러지 &amp; 반응 체크리스트</h4>
                        <p>급여 전후 귀·피부·배변 상태를 3단계로 기록해 안전하게 원료를 검증하는 방법</p>
                      </div>
                    </div>
                    <div class="pdp-kit-chapter">
                      <span class="pdp-kit-pill pdp-kit-pill--navy-yellow">CH.02</span>
                      <div>
                        <h4>6가지 단일 원료 &amp; 식감별 급여 가이드</h4>
                        <p>바삭·말랑·쫄깃·단단 식감별 추천 견종, 치아 상태별 적정 급여량과 불려먹기 팁</p>
                      </div>
                    </div>
                    <div class="pdp-kit-chapter">
                      <span class="pdp-kit-pill pdp-kit-pill--navy-yellow">CH.03</span>
                      <div>
                        <h4>BITE ARCHIVE QR 취향 도감 활용법</h4>
                        <p>파우치 뒷면 QR을 스캔해 6종 변신 왈이 도감을 수집하고 최애 간식을 찾는 루틴</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="pdp-kit-sec pdp-kit-sec--cream">
                  <span class="pdp-kit-pill pdp-kit-pill--navy">WELCOME ROUTINE</span>
                  <h3 class="pdp-kit-h3">Welcome kit로 시작하는 첫 취향 3단계</h3>
                  <div class="pdp-kit-steps-3">
                    <div class="pdp-kit-step-card is-yellow">
                      <span class="pdp-kit-step-kicker">STEP 01</span>
                      <h4>20g×6팩<br />부담 없는 시식</h4>
                      <p>대용량 버릴 걱정 없이 6가지 원료와 식감을 소량씩 먼저 경험해요.</p>
                    </div>
                    <div class="pdp-kit-step-card is-blue">
                      <span class="pdp-kit-step-kicker">STEP 02</span>
                      <h4>24p 가이드북<br />알러지 체크</h4>
                      <p>원료별 급여 팁과 체크리스트로 안전하게 첫 반응을 살펴요.</p>
                    </div>
                    <div class="pdp-kit-step-card is-navy">
                      <span class="pdp-kit-step-kicker">STEP 03</span>
                      <h4>QR 스캔<br />왈이 도감 수집</h4>
                      <p>파우치 QR로 3초 만에 기록하고 최애 간식 리포트를 완성해요.</p>
                    </div>
                  </div>
                </div>
      `;
    }

    if (product.id === 'discovery-box') {
      return `
                <div class="pdp-pg pdp-pg--poster pdp-pg--poster-navy">
                  <h2 class="pdp-pg-display"><span class="pdp-pg-display-brand">DEAR FIRST</span>DISCOVERY BOX<br />THEME PACK</h2>
                  <p class="pdp-pg-kicker">특별한 날 강아지와<br /><strong>특별한 경험과 추억을!</strong></p>
                  <span class="pdp-pg-tag-bar">DF-DB001 · 4가지 시즌 테마 팩 선택</span>
                  <div class="pdp-pg-poster-img">
                    <img src="${product.image}" alt="${product.name}" loading="lazy" decoding="async" />
                  </div>
                </div>

                <div class="pdp-kit-sec pdp-kit-sec--white">
                  <span class="pdp-kit-pill pdp-kit-pill--navy-yellow">4 SEASONAL THEME PACKS</span>
                  <h3 class="pdp-kit-h3">기념일마다 골라 담는 4가지 테마 팩</h3>
                  <p class="pdp-kit-sub">특별한 날 강아지와 특별한 경험과 추억을 만들 수 있는 테마별 체험용 소분 간식입니다.</p>
                  <div class="pdp-kit-theme-grid">
                    <div class="pdp-kit-theme-card is-cream">
                      <img class="pdp-kit-theme-icon" src="assets/icons/theme-christmas.png?v=2" alt="" loading="lazy" decoding="async" />
                      <span class="pdp-kit-pill pdp-kit-pill--navy">WINTER EDITION</span>
                      <h4>크리스마스 팩</h4>
                      <ul>
                        <li>소고기 우둔살 육포(저키)</li>
                        <li>소고기 힘줄(아킬레스) 츄</li>
                        <li>강아지용 단호박 케이크 키트</li>
                      </ul>
                    </div>
                    <div class="pdp-kit-theme-card is-yellow">
                      <img class="pdp-kit-theme-icon" src="assets/icons/theme-birthday.png?v=2" alt="" loading="lazy" decoding="async" />
                      <span class="pdp-kit-pill pdp-kit-pill--navy-yellow">BIRTHDAY EDITION</span>
                      <h4>생일축하해 팩</h4>
                      <ul>
                        <li>닭고기 미역국 키트</li>
                        <li>강아지용 단호박 케이크 키트</li>
                        <li>고구마 건조 칩</li>
                      </ul>
                    </div>
                    <div class="pdp-kit-theme-card is-blue">
                      <img class="pdp-kit-theme-icon" src="assets/icons/theme-newyear.png?v=2" alt="" loading="lazy" decoding="async" />
                      <span class="pdp-kit-pill pdp-kit-pill--navy">NEW YEAR EDITION</span>
                      <h4>해피뉴이어 팩</h4>
                      <ul>
                        <li>소고기 떡국 키트</li>
                        <li>고구마 말랭이 스틱</li>
                        <li>소고기 우둔살 육포(저키)</li>
                      </ul>
                    </div>
                    <div class="pdp-kit-theme-card is-oat">
                      <img class="pdp-kit-theme-icon" src="assets/icons/theme-chuseok.png?v=2" alt="" loading="lazy" decoding="async" />
                      <span class="pdp-kit-pill pdp-kit-pill--navy-yellow">CHUSEOK EDITION</span>
                      <h4>즐거운 한가위 팩</h4>
                      <ul>
                        <li>고구마 송편 키트</li>
                        <li>전모양 쿠키</li>
                        <li>황태채 / 황태 스틱</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div class="pdp-kit-sec pdp-kit-sec--cream">
                  <span class="pdp-kit-pill pdp-kit-pill--yellow">HOW TO CELEBRATE</span>
                  <h3 class="pdp-kit-h3">3분 만에 완성하는 우리 아이 기념일 테이블</h3>
                  <div class="pdp-kit-steps-3">
                    <div class="pdp-kit-step-card is-white">
                      <span class="pdp-kit-step-kicker">01 · UNBOX</span>
                      <h4>테마 박스 오픈</h4>
                      <p>리본과 메시지 카드가 담긴 기프트 박스를 열어요.</p>
                    </div>
                    <div class="pdp-kit-step-card is-white">
                      <span class="pdp-kit-step-kicker">02 · PREPARE</span>
                      <h4>스페셜 키트 준비</h4>
                      <p>단호박 케이크·미역국·떡국·송편 키트를 간편하게 완성해요.</p>
                    </div>
                    <div class="pdp-kit-step-card is-white">
                      <span class="pdp-kit-step-kicker">03 · ARCHIVE</span>
                      <h4>추억 한 입 기록</h4>
                      <p>기념일 급여 사진과 반응을 BITE ARCHIVE 캘린더에 남겨요.</p>
                    </div>
                  </div>
                </div>
      `;
    }

    if (product.id === 'good-job-kit') {
      return `
                <div class="pdp-pg pdp-pg--poster pdp-pg--poster-blue">
                  <h2 class="pdp-pg-display"><span class="pdp-pg-display-brand">DEAR FIRST</span>GOOD JOB KIT<br />TRAINING SET</h2>
                  <p class="pdp-pg-kicker">일상적인 칭찬과 훈련을 위한<br /><strong>간편 휴대 간식 세트!</strong></p>
                  <span class="pdp-pg-tag-bar">DF-GJ001 · 큐브형 / 스틱형 + 휴대용 틴케이스</span>
                  <div class="pdp-pg-poster-img">
                    <img src="assets/product-good-job-poster.jpg?v=2" alt="${product.name} 훈련 보상 급여 컷" loading="lazy" decoding="async" />
                  </div>
                </div>

                <div class="pdp-kit-sec pdp-kit-sec--white">
                  <span class="pdp-kit-pill pdp-kit-pill--navy">2 TRAINING TYPES</span>
                  <h3 class="pdp-kit-h3">훈련 스타일에 맞춰 고르는 큐브형 · 스틱형</h3>
                  <p class="pdp-kit-sub">즉각적인 칭찬 보상에는 한 입 큐브형 팩을,<br />오래 집중하는 노즈워크·산책 훈련에는 스틱형 팩을 추천해요.</p>
                  <div class="pdp-kit-compare-2">
                    <div class="pdp-kit-compare-card">
                      <div class="pdp-kit-compare-head is-yellow">
                        <span>OPTION A · 큐브형 팩</span>
                        <h4>바삭한 한 입 즉각 보상</h4>
                      </div>
                      <div class="pdp-kit-compare-body">
                        <ul>
                          <li>닭가슴살 동결건조 큐브</li>
                          <li>오리안심 동결건조 큐브</li>
                          <li>황태 동결건조 큐브</li>
                          <li>연어 동결건조 큐브</li>
                        </ul>
                        <p class="pdp-kit-compare-rec">추천: 앉아·기다려 기본 예절 · 빠른 연속 칭찬</p>
                      </div>
                    </div>
                    <div class="pdp-kit-compare-card">
                      <div class="pdp-kit-compare-head is-blue">
                        <span>OPTION B · 스틱형 팩</span>
                        <h4>쪼개 주는 집중·노즈워크 보상</h4>
                      </div>
                      <div class="pdp-kit-compare-body">
                        <ul>
                          <li>연어껍질 츄(스틱)</li>
                          <li>황태채 / 황태 스틱</li>
                          <li>고구마 말랭이 스틱</li>
                          <li>(각 20g 소분 파우치 구성)</li>
                        </ul>
                        <p class="pdp-kit-compare-rec">추천: 산책 집중 훈련 · 노즈워크 · 리워드 쪼개기</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="pdp-kit-sec pdp-kit-sec--navy">
                  <span class="pdp-kit-pill pdp-kit-pill--yellow">BONUS INCLUDED · 기본 증정</span>
                  <h3 class="pdp-kit-h3 is-white">전용 휴대용 틴케이스가 함께 제공됩니다</h3>
                  <p class="pdp-kit-sub is-light">파우치를 통째로 들고 다닐 필요 없이 오늘 산책할 만큼만 소분해 가볍게 챙기세요.</p>
                  <div class="pdp-kit-tin-photo">
                    <img src="assets/product-tin-case.jpg?v=5" alt="DEAR FIRST 엠보싱 일체형 힌지 틴케이스" loading="lazy" decoding="async" />
                  </div>
                  <div class="pdp-kit-tin-grid">
                    <div class="pdp-kit-tin-card">
                      <h4>일체형 힌지 여닫이</h4>
                      <p>뚜껑 분실 걱정 없이 간편하게 오픈</p>
                    </div>
                    <div class="pdp-kit-tin-card">
                      <h4>기름기 · 부스러기 차단</h4>
                      <p>주머니·가방 속 깔끔한 보관</p>
                    </div>
                    <div class="pdp-kit-tin-card">
                      <h4>포켓 컴팩트 사이즈</h4>
                      <p>산책 파우치에 쏙 들어가는 크기</p>
                    </div>
                  </div>
                </div>
      `;
    }

    return `
                <!-- Cut 01: Pethroom Poster Hero (Warm Oat-Cream + Bold Display Type) -->
                <div class="pdp-pg pdp-pg--poster">
                  <h2 class="pdp-pg-display"><span class="pdp-pg-display-brand">DEAR FIRST</span>FIRST BITE<br />SINGLE TREAT</h2>
                  <p class="pdp-pg-kicker">자연에서 온 첫 한 입<br /><strong>통 원물 그대로!</strong></p>
                  <span class="pdp-pg-tag-bar">${product.code || 'DF-STD'} · 100% SINGLE INGREDIENT</span>
                  <div class="pdp-pg-poster-img">
                    <img src="${isFirstBite ? 'assets/product-first-bite-sq.jpg?v=2' : product.image}" alt="${product.name}" loading="lazy" decoding="async" />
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
    `;
  }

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
              </div>

              ${
                product.options && product.options.length
                  ? `
              <!-- Kit / Theme Composition Option Selector -->
              <div class="pdp-option-box">
                <label class="pdp-option-label" for="pdpSamplerOptionSelect">${product.optionLabel || '구성 선택'}</label>
                <select class="pdp-option-select" id="pdpSamplerOptionSelect">
                  ${product.options.map((opt) => `<option value="${opt}">${opt}</option>`).join('')}
                </select>
              </div>`
                  : isFirstBite
                  ? `
              <!-- 6-Pack Sampler Composition Option Selector -->
              <div class="pdp-option-box">
                <label class="pdp-option-label" for="pdpSamplerOptionSelect">6종 샘플러 구성 선택</label>
                <select class="pdp-option-select" id="pdpSamplerOptionSelect">
                  <option value="6종 올인원 기본 구성 (황태·오리·닭·연어·소고기·고구마)">6종 올인원 기본 구성 (황태·오리·닭·연어·소고기·고구마)</option>
                  <option value="육류 선호 6팩 (닭×2 · 오리×2 · 소고기×2)">육류 선호 6팩 (닭×2 · 오리×2 · 소고기×2)</option>
                  <option value="저알러지 6팩 (황태×2 · 연어×2 · 고구마×2)">저알러지 6팩 (황태×2 · 연어×2 · 고구마×2)</option>
                  <option value="부드러운 식감 6팩 (오리×2 · 연어×2 · 고구마×2)">부드러운 식감 6팩 (오리×2 · 연어×2 · 고구마×2)</option>
                </select>
              </div>`
                  : ''
              }

              <!-- Quantity Box -->
              <div class="pdp-qty-box">
                <div class="pdp-qty-name" id="pdpQtyOptionName">${
                  product.options && product.options.length
                    ? product.options[0]
                    : isFirstBite
                    ? '6종 올인원 기본 구성 (황태·오리·닭·연어·소고기·고구마)'
                    : product.name
                }</div>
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
                ${renderPdpEditorialCuts(product, isFirstBite)}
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
                  (s, idx) => `
                <article class="pdp-review-item is-review-clickable" data-review-open="pdp:${product.id}:${idx}" role="button" tabindex="0" aria-label="${s.author} 후기 크게 보기">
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
            <img src="assets/hero-about-v6.jpg" alt="반려견에게 첫 간식을 건네는 손" fetchpriority="high" decoding="async" />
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
                  <img src="assets/product-first-bite-sq.jpg?v=2" alt="퍼스트 바이트 샘플러" loading="lazy" decoding="async" />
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
                  <img src="assets/snacks/snack-chicken-cube.jpg" alt="단일 원료 간식" loading="lazy" decoding="async" />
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
                    <p class="ab-pr-card__en">CONNECTING PACKAGE QR WITH CALENDAR, WARI DEX, AND TASTE REPORTS.</p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <!-- 04 / Closing Color-Coded Brand Manifesto -->
        <section class="ab-closing ab-snap">
          <div class="ab-closing__bg">
            <img src="assets/hero-main.png?v=wali-scarf2" alt="" loading="lazy" decoding="async" />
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
                <p class="ab-closing__en">BUILDING A JOYFUL ROUTINE OF DISCOVERING TOGETHER WITH THE TRANSFORMING<br />WARI DEX.</p>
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
  const LIVE_APP_URL = 'https://sunyupark0507.github.io/dear-first-app/?v=76';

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
      step: '05 / 08 · WARI CHARACTER DEX',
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
      img: 'assets/app-screens/app-07-snacks.png?v=66b',
    },
    {
      id: 'snack-detail',
      tabLabel: '간식 상세',
      step: '08 / 08 · SNACK DETAIL & GUIDE',
      title: '간식 상세 & 연결된 왈이 도감',
      desc: '간식별 선호도 점수, 연결된 왈이 캐릭터, 이전 반응 기록을 보고 바로 재구매할 수 있어요.',
      img: 'assets/app-screens/app-08-snack-detail.png?v=66b',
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
        if (i === els.length - 1 && el.classList.contains('site-footer')) return maxScroll;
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
              <span class="ba-pillar-card__en">WARI CHARACTER DEX</span>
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

      <!-- 04 / BITE ARCHIVE 4-Step Full-Screen Clay-White iPhone Story (#dde4f0) -->
      <section class="ba-story-section">
        <div class="container">
          <div class="ba-story-flow">
            ${[
              {
                badge: 'STEP 01 · BITE',
                title: '부담 없는 단일 원료 첫 시식',
                desc: '육류·어류·채소 원료와 바삭·말랑·쫄깃 식감을 20g 소분 파우치로 하나씩 경험하고, 앱에서 간식별 상세 원재료와 식감 정보를 바로 확인해요.',
                img: 'assets/app-screens/app-07-snacks.png?v=66b',
                alt: 'BITE ARCHIVE 간식 목록 화면',
                reverse: false,
              },
              {
                badge: 'STEP 02 · MARK',
                title: '파우치 뒷면 QR 스캔으로 3초 기록',
                desc: '복잡한 검색 없이 파우치 뒷면의 고유 QR 코드를 찍기만 하면 해당 간식이 자동 인식되어 기호도·완식 여부·알러지 반응을 3초 만에 기록할 수 있어요.',
                img: 'assets/app-screens/app-04-qr.png',
                alt: 'BITE ARCHIVE QR 스캔 화면',
                reverse: true,
              },
              {
                badge: 'STEP 03 · MATCH',
                title: '먹어본 원료마다 변신하는 왈이 도감',
                desc: '고구마를 먹으면 구마왈이, 연어를 먹으면 연어왈이로! 새로운 원료를 체험할 때마다 변신하는 왈이 캐릭터 스탬프가 도감에 차곡차곡 쌓입니다.',
                img: 'assets/app-screens/app-06-dex-detail.png',
                alt: 'BITE ARCHIVE 왈이 도감 화면',
                reverse: false,
              },
              {
                badge: 'STEP 04 · RE:BITE',
                title: '데이터로 완성되는 우리 아이 취향 리포트',
                desc: '누적된 기록이 원료별 선호도 랭킹과 식감 밸런스, 안심 원료 보드로 자동 정리되어 다음 간식을 실패 없이 고를 수 있도록 도와줍니다.',
                img: 'assets/app-screens/app-09-archive.png',
                alt: 'BITE ARCHIVE 취향 리포트 화면',
                reverse: true,
              },
            ]
              .map(
                (st) => `
              <article class="ba-story-step ${st.reverse ? 'ba-story-step--reverse' : ''}">
                <div class="ba-story-step__copy">
                  <span class="ba-story-step__num">${st.badge}</span>
                  <h3>${st.title}</h3>
                  <p>${st.desc}</p>
                </div>
                <div class="ba-story-step__phone">
                  <div class="ba-clay-phone">
                    <span class="ba-phone-btn ba-phone-btn--mute" aria-hidden="true"></span>
                    <span class="ba-phone-btn ba-phone-btn--vol-up" aria-hidden="true"></span>
                    <span class="ba-phone-btn ba-phone-btn--vol-down" aria-hidden="true"></span>
                    <span class="ba-phone-btn ba-phone-btn--power" aria-hidden="true"></span>
                    <div class="ba-clay-phone__inner">
                      <div class="ba-clay-phone__statusbar" aria-hidden="true">
                        <span>9:41</span>
                        <span class="ba-clay-phone__speaker"></span>
                        <span class="ba-clay-phone__icons">
                          <svg viewBox="0 0 18 12"><rect x="0" y="7" width="3" height="5" rx="0.8"/><rect x="4.5" y="5" width="3" height="7" rx="0.8"/><rect x="9" y="2.5" width="3" height="9.5" rx="0.8"/><rect x="13.5" y="0" width="3" height="12" rx="0.8"/></svg>
                          <svg viewBox="0 0 22 12"><rect x="0.5" y="1" width="18" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="2.5" y="3" width="14" height="6" rx="1"/><rect x="19.5" y="4" width="2" height="4" rx="0.8"/></svg>
                        </span>
                      </div>
                      <div class="ba-clay-phone__screen">
                        <img src="${st.img}" alt="${st.alt}" loading="lazy" decoding="async" />
                      </div>
                      <span class="ba-clay-phone__homebar" aria-hidden="true"></span>
                    </div>
                  </div>
                </div>
              </article>
            `
              )
              .join('')}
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
      }, 1500);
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
    initSectionWheelSnap('bite-archive', '.ba-hero, .ba-showcase, .ba-pillars-section, .ba-story-step, .site-footer');

    // Scroll-reveal fade-up animation for BITE ARCHIVE 4-step story
    const revealEls = Array.from(document.querySelectorAll('.ba-story-head, .ba-story-step'));
    let storyObs = null;
    if (revealEls.length && 'IntersectionObserver' in window) {
      storyObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              storyObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => storyObs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    }

    biteShowcaseCleanup = () => {
      stopAuto();
      if (storyObs) storyObs.disconnect();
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
  let activeReviewModal = null;

  function openModal(html, extraClass) {
    closeCartDrawer();
    $modal.classList.remove('is-review-modal');
    if (extraClass) $modal.classList.add(extraClass);
    $modal.innerHTML = html;
    $backdrop.classList.add('is-open');
    $modal.classList.add('is-open');
  }

  function closeModal() {
    $modal.classList.remove('is-open', 'is-review-modal');
    activeReviewModal = null;
    if (!$cartDrawer.classList.contains('is-open')) {
      $backdrop.classList.remove('is-open');
    }
  }

  function openReviewModal(list, index) {
    if (!list || !list.length) return;
    const safeIdx = ((index % list.length) + list.length) % list.length;
    activeReviewModal = { list, index: safeIdx };
    const rv = list[safeIdx];
    const counter = list.length > 1 ? `<span class="review-modal__counter">${safeIdx + 1} / ${list.length}</span>` : '';
    const photoHtml = rv.photo
      ? `<div class="review-modal__media">
          <img src="${rv.photo}" alt="${rv.photoAlt || rv.author || '리뷰 이미지'}" />
        </div>`
      : '';
    const navHtml =
      list.length > 1
        ? `<div class="review-modal__nav">
            <button type="button" class="review-modal__nav-btn" data-review-nav="-1">← 이전 후기</button>
            <button type="button" class="review-modal__nav-btn" data-review-nav="1">다음 후기 →</button>
          </div>`
        : '';

    openModal(
      `
      <div class="review-modal">
        <div class="review-modal__head">
          <div class="review-modal__head-left">
            ${rv.badge ? `<span class="review-modal__badge">${rv.badge}</span>` : ''}
            ${counter}
          </div>
          <button type="button" class="icon-btn review-modal__close" data-close-modal aria-label="닫기">✕</button>
        </div>
        <div class="review-modal__scroll">
          ${photoHtml}
          <div class="review-modal__body">
            <div class="review-modal__meta">
              <span class="review-modal__stars">${rv.stars || '★★★★★'}</span>
              <span class="review-modal__author">${rv.author || ''}</span>
              ${rv.date ? `<span class="review-modal__date">${rv.date}</span>` : ''}
            </div>
            ${rv.title ? `<h3 class="review-modal__title">${rv.title}</h3>` : ''}
            <p class="review-modal__text">${rv.body || ''}</p>
          </div>
        </div>
        ${navHtml}
      </div>
      `,
      'is-review-modal'
    );
  }

  function openReviewFromKey(key) {
    if (!key) return;
    const parts = key.split(':');
    const type = parts[0];
    if (type === 'story') {
      const idx = Number(parts[1] || 0);
      const list = DATA.stories.map((s) => ({
        photo: s.img,
        photoAlt: s.author,
        badge: '실구매 포토 후기',
        stars: '★★★★★',
        author: s.author,
        body: s.quote,
      }));
      openReviewModal(list, idx);
      return;
    }
    if (type === 'pdp') {
      const prodId = parts[1];
      const idx = Number(parts[2] || 0);
      const prod = DATA.products.find((p) => p.id === prodId);
      const badge = prod ? prod.name : '실구매 포토 후기';
      const list = DATA.stories.map((s) => ({
        photo: s.img,
        photoAlt: s.author,
        badge,
        stars: '★★★★★',
        author: s.author,
        body: s.quote,
      }));
      openReviewModal(list, idx);
      return;
    }
    if (type === 'goods') {
      const itemId = parts[1];
      const idx = Number(parts[2] || 0);
      const item = OFFICIAL_GOODS_ITEMS.find((g) => g.id === itemId);
      const rawList = GOODS_REVIEWS[itemId] || GOODS_REVIEWS['goods-keyring'];
      const list = rawList.map((rv) => ({
        photo: rv.photo || '',
        photoAlt: rv.photoAlt || (item ? item.name : '굿즈 후기'),
        badge: rv.option || (item ? item.name : '공식 굿즈 후기'),
        stars: rv.stars || '★★★★★',
        author: rv.author,
        date: rv.date,
        title: rv.title,
        body: rv.body,
      }));
      openReviewModal(list, idx);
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
          <p><strong>대표전화:</strong> 070-0000-0101 (평일 10:00 – 17:00)</p>
          <p><strong>주소:</strong> 서울특별시 왈이구 첫한입로 1길 1, 디어퍼스트 하우스</p>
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
     WEB 05: CUSTOMER SERVICE / FAQ PAGE (#support)
     ------------------------------------------------------------------------ */
  const SUPPORT_FAQS = [
    {
      cat: 'product',
      catLabel: '제품 · 급여',
      q: '퍼스트 바이트 샘플러 6종은 어떤 반려견에게 추천하나요?',
      a: '처음 간식을 급여하는 초보 보호자님이나, 대용량 간식을 구매하기 전에 우리 아이의 알러지 반응과 식감 기호도를 부담 없이 먼저 테스트해 보고 싶은 모든 반려견에게 추천합니다.',
    },
    {
      cat: 'product',
      catLabel: '제품 · 급여',
      q: '생후 몇 개월부터 급여할 수 있나요?',
      a: '유치가 자라기 시작하는 생후 3개월 이상 반려견부터 급여를 권장합니다. 어린 반려견이나 치아가 약한 노령견에게는 동결건조 간식을 미지근한 물에 살짝 불려 급여하시면 더욱 편안하게 즐길 수 있습니다.',
    },
    {
      cat: 'product',
      catLabel: '제품 · 급여',
      q: '알러지가 있는 아이도 안심하고 먹일 수 있나요?',
      a: '디어퍼스트의 모든 간식은 인공 향료·색소·보존료 없이 오직 한 가지 휴먼그레이드 원물만 사용한 100% 단일 원료 간식입니다. 특정 육류 알러지가 있다면 꿀고구마 건조 칩·황태 트릿·연어 큐브 등 원료를 직접 확인하고 선택해 급여해 주세요.',
    },
    {
      cat: 'app',
      catLabel: 'BITE ARCHIVE 앱',
      q: '파우치 뒷면의 QR 코드는 어떻게 사용하나요?',
      a: 'BITE ARCHIVE 앱 하단 중앙의 카메라(QR) 버튼을 눌러 파우치 뒷면의 고유 QR 코드를 비추면 해당 간식의 원재료·식감 정보가 자동으로 인식됩니다. 기호도와 완식 여부를 선택하면 3초 만에 캘린더와 취향 도감에 기록됩니다.',
    },
    {
      cat: 'app',
      catLabel: 'BITE ARCHIVE 앱',
      q: '변신하는 왈이 도감은 어떻게 수집하나요?',
      a: '새로운 단일 원료 간식을 급여하고 BITE ARCHIVE 앱에 첫 한 입을 기록할 때마다 구마왈이, 꼬꼬왈이, 연어왈이, 오리왈이 등 해당 원료로 변신한 왈이 캐릭터 스탬프가 도감에 자동으로 해금됩니다.',
    },
    {
      cat: 'app',
      catLabel: 'BITE ARCHIVE 앱',
      q: '취향 아카이브 리포트는 기록이 몇 개 쌓여야 볼 수 있나요?',
      a: '단 1개의 첫 한 입 기록만 남겨도 즉시 취향 아카이브 리포트가 생성됩니다. 기록이 쌓일수록 원료별 선호도 랭킹, 식감 밸런스, 안심·주의 원료 보드가 더욱 정교하게 업데이트됩니다.',
    },
    {
      cat: 'delivery',
      catLabel: '배송 · 주문',
      q: '평일 몇 시까지 결제하면 오늘 출고되나요?',
      a: '평일(월~금) 오후 2시 이전 결제 완료 주문건은 당일 출고를 원칙으로 하며, 이후 주문건 및 주말·공휴일 주문건은 익영업일에 순차 출고됩니다. 출고 후 평균 1~3일 내 수령 가능합니다.',
    },
    {
      cat: 'delivery',
      catLabel: '배송 · 주문',
      q: '배송비와 무료배송 기준이 어떻게 되나요?',
      a: '기본 배송비는 3,000원이며, 최종 결제 금액 30,000원 이상 구매 시 무료배송 혜택을 드립니다. (제주 및 도서산간 지역은 추가 배송비가 발생할 수 있습니다.)',
    },
    {
      cat: 'return',
      catLabel: '교환 · 반품',
      q: '교환 및 반품은 어떻게 신청할 수 있나요?',
      a: '상품 수령일로부터 7일 이내 미개봉 상태에 한해 교환 및 반품이 가능합니다. 제품 불량이나 오배송의 경우 수령일로부터 30일 이내 무료로 처리해 드리며, 하단 1:1 문의 또는 카카오톡 채널(@디어퍼스트)로 접수해 주세요.',
    },
  ];

  function renderSupport() {
    return `
      <div class="cs-page">
        <!-- 01 / Editorial Hero + Live Search -->
        <section class="cs-hero">
          <div class="container cs-hero__inner">
            <span class="cs-hero__eyebrow">CUSTOMER SERVICE · DEAR FIRST</span>
            <h1 class="cs-hero__title">무엇을 도와드릴까요?</h1>
            <p class="cs-hero__desc">제품 급여 방법부터 BITE ARCHIVE 앱 연동, 배송·교환까지 자주 묻는 질문을 빠르게 찾아보세요.</p>
            <div class="cs-search-wrap">
              <svg class="cs-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
              <input type="search" id="csFaqSearch" class="cs-search-input" placeholder="궁금한 키워드를 검색해 보세요 (예: QR, 알러지, 배송, 교환)" autocomplete="off" />
            </div>
          </div>
        </section>

        <!-- 02 / CS Quick Info Strip -->
        <section class="cs-channels">
          <div class="container cs-channels__grid">
            <div class="cs-channel-card">
              <span class="cs-channel-label">CS CENTER</span>
              <strong class="cs-channel-main">070-0000-0101</strong>
              <p class="cs-channel-meta">평일 10:00 – 17:00 (점심 12:30 – 13:30)<br />주말 및 공휴일 휴무</p>
            </div>
            <div class="cs-channel-card">
              <span class="cs-channel-label">KAKAOTALK 1:1</span>
              <strong class="cs-channel-main">@디어퍼스트</strong>
              <p class="cs-channel-meta">평일 운영시간 기준 평균 10분 이내<br />실시간 1:1 채팅 상담 지원</p>
            </div>
            <div class="cs-channel-card">
              <span class="cs-channel-label">EMAIL &amp; PARTNERSHIP</span>
              <strong class="cs-channel-main">contact@dearfirst.kr</strong>
              <p class="cs-channel-meta">브랜드 제휴·입점·대량 구매 문의<br />영업일 기준 24시간 이내 회신</p>
            </div>
          </div>
        </section>

        <!-- 03 / Interactive FAQ Accordion -->
        <section class="cs-faq-section">
          <div class="container cs-faq-wrap">
            <div class="cs-faq-head">
              <h2>자주 묻는 질문 (FAQ)</h2>
              <div class="cs-faq-tabs" role="tablist" aria-label="FAQ 카테고리">
                <button type="button" class="cs-faq-tab is-active" data-cs-cat="all">전체</button>
                <button type="button" class="cs-faq-tab" data-cs-cat="product">제품 · 급여</button>
                <button type="button" class="cs-faq-tab" data-cs-cat="app">BITE ARCHIVE 앱</button>
                <button type="button" class="cs-faq-tab" data-cs-cat="delivery">배송 · 주문</button>
                <button type="button" class="cs-faq-tab" data-cs-cat="return">교환 · 반품</button>
              </div>
            </div>

            <div class="cs-faq-list" id="csFaqList">
              ${SUPPORT_FAQS.map(
                (item, idx) => `
                <div class="cs-faq-item" data-cs-item-cat="${item.cat}">
                  <button type="button" class="cs-faq-q" data-cs-acc="${idx}" aria-expanded="false">
                    <span class="cs-faq-q-left">
                      <span class="cs-faq-cat">${item.catLabel}</span>
                      <span class="cs-faq-q-text"><strong>Q.</strong> ${item.q}</span>
                    </span>
                    <span class="cs-faq-icon" aria-hidden="true">+</span>
                  </button>
                  <div class="cs-faq-a" data-cs-panel="${idx}" aria-hidden="true">
                    <div class="cs-faq-a-inner">
                      <p><strong class="cs-faq-a-prefix">A.</strong> ${item.a}</p>
                    </div>
                  </div>
                </div>
              `
              ).join('')}
            </div>
            <p class="cs-faq-empty" id="csFaqEmpty" hidden>검색어와 일치하는 질문이 없습니다. 아래 1:1 문의를 남겨주시면 빠르게 답변드릴게요.</p>
          </div>
        </section>

        <!-- 04 / 1:1 Inquiry Form -->
        <section class="cs-inquiry-section">
          <div class="container cs-inquiry-grid">
            <div class="cs-inquiry-info">
              <span class="cs-hero__eyebrow">1:1 INQUIRY</span>
              <h2>찾으시는 답변이<br />없으신가요?</h2>
              <p>주문 번호나 반려견의 연령·알러지 정보를 함께 적어주시면 담당자가 더 정확하게 안내해 드립니다.</p>
              <div class="cs-inquiry-hours">
                <div><span>운영시간</span><strong>평일 10:00 – 17:00</strong></div>
                <div><span>점심시간</span><strong>12:30 – 13:30</strong></div>
                <div><span>이메일</span><strong>contact@dearfirst.kr</strong></div>
              </div>
            </div>

            <form class="cs-inquiry-form" id="csInquiryForm">
              <div class="cs-form-row">
                <label for="csType">문의 유형</label>
                <select id="csType" required>
                  <option value="제품·급여 문의">제품 · 급여 문의</option>
                  <option value="BITE ARCHIVE 앱 문의">BITE ARCHIVE 앱 문의</option>
                  <option value="주문·배송 문의">주문 · 배송 문의</option>
                  <option value="교환·반품 문의">교환 · 반품 문의</option>
                  <option value="제휴·입점 문의">제휴 · 입점 문의</option>
                </select>
              </div>
              <div class="cs-form-2col">
                <div class="cs-form-row">
                  <label for="csName">성함</label>
                  <input type="text" id="csName" placeholder="홍길동" required />
                </div>
                <div class="cs-form-row">
                  <label for="csContact">이메일 또는 연락처</label>
                  <input type="text" id="csContact" placeholder="example@email.com" required />
                </div>
              </div>
              <div class="cs-form-row">
                <label for="csMessage">문의 내용</label>
                <textarea id="csMessage" rows="5" placeholder="문의하실 내용을 자세히 적어주세요." required></textarea>
              </div>
              <button type="submit" class="cs-submit-btn">1:1 문의 접수하기</button>
            </form>
          </div>
        </section>
      </div>
    `;
  }

  function initSupportPage() {
    let activeCat = 'all';
    const searchInput = document.getElementById('csFaqSearch');
    const items = Array.from(document.querySelectorAll('.cs-faq-item'));
    const emptyEl = document.getElementById('csFaqEmpty');
    const tabs = Array.from(document.querySelectorAll('.cs-faq-tab'));

    const applyFilter = () => {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let shown = 0;
      items.forEach((item) => {
        const matchCat = activeCat === 'all' || item.dataset.csItemCat === activeCat;
        const matchText = !q || item.textContent.toLowerCase().includes(q);
        const visible = matchCat && matchText;
        item.hidden = !visible;
        if (visible) shown += 1;
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeCat = tab.dataset.csCat || 'all';
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    document.querySelectorAll('[data-cs-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.dataset.csAcc;
        const panel = document.querySelector(`[data-cs-panel="${idx}"]`);
        if (!panel) return;
        const willOpen = !panel.classList.contains('is-open');
        panel.classList.toggle('is-open', willOpen);
        panel.setAttribute('aria-hidden', String(!willOpen));
        btn.setAttribute('aria-expanded', String(willOpen));
        const icon = btn.querySelector('.cs-faq-icon');
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    const form = document.getElementById('csInquiryForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        form.reset();
        showToast('1:1 문의가 접수되었습니다. 영업일 기준 24시간 내에 답변드릴게요!');
      });
    }
  }

  /* ------------------------------------------------------------------------
     WEB 05: OFFICIAL GOODS PAGE (4종 굿즈 · 키링/핸드타올 7종 왈이 옵션 선택)
     ------------------------------------------------------------------------ */
  const WALI_CHARACTER_VARIANTS = [
    { id: 'basic', label: '기본 왈이', short: '기본', extra: 0, bg: '#FFFFFF', image: 'assets/keyrings/mockup-basic.jpg?v=2', isPhotoMockup: true, sizeW: '50mm', sizeH: '50mm', isWide: false },
    { id: 'sweetpotato', label: '구마왈이', short: '구마', extra: 1000, bg: '#FFFFFF', image: 'assets/keyrings/mockup-sweetpotato.jpg?v=2', isPhotoMockup: true, sizeW: '50mm', sizeH: '50mm', isWide: false },
    { id: 'duck', label: '오리왈이', short: '오리', extra: 1000, bg: '#FFFFFF', image: 'assets/keyrings/mockup-duck.jpg?v=3', isPhotoMockup: true, sizeW: '50mm', sizeH: '50mm', isWide: false },
    { id: 'chicken', label: '꼬꼬왈이', short: '꼬꼬', extra: 1000, bg: '#FFFFFF', image: 'assets/keyrings/mockup-chicken.jpg?v=2', isPhotoMockup: true, sizeW: '50mm', sizeH: '50mm', isWide: false },
    { id: 'salmon', label: '연어왈이', short: '연어', extra: 1000, bg: '#FFFFFF', image: 'assets/keyrings/mockup-salmon.jpg?v=2', isPhotoMockup: true, sizeW: '57mm', sizeH: '50mm', isWide: true },
    { id: 'beef', label: '음메왈이', short: '음메', extra: 1000, bg: '#FFFFFF', image: 'assets/keyrings/mockup-beef.jpg?v=2', isPhotoMockup: true, sizeW: '50mm', sizeH: '50mm', isWide: false },
    { id: 'pollack', label: '황태왈이', short: '황태', extra: 1000, bg: '#FFFFFF', image: 'assets/keyrings/mockup-pollack.jpg?v=2', isPhotoMockup: true, sizeW: '57mm', sizeH: '50mm', isWide: true },
  ];

  const HAND_TOWEL_VARIANTS = [
    { id: 'basic', label: '기본 왈이', short: '기본', extra: 0, bg: '#FFFFFF', image: 'assets/towels/mockup-basic.jpg' },
    { id: 'sweetpotato', label: '구마왈이', short: '구마', extra: 1000, bg: '#FFFFFF', image: 'assets/towels/mockup-sweetpotato.jpg' },
    { id: 'duck', label: '오리왈이', short: '오리', extra: 1000, bg: '#FFFFFF', image: 'assets/towels/mockup-duck.jpg?v=2' },
    { id: 'chicken', label: '꼬꼬왈이', short: '꼬꼬', extra: 1000, bg: '#FFFFFF', image: 'assets/towels/mockup-chicken.jpg?v=3' },
    { id: 'salmon', label: '연어왈이', short: '연어', extra: 1000, bg: '#FFFFFF', image: 'assets/towels/mockup-salmon.jpg?v=2' },
    { id: 'beef', label: '음메왈이', short: '음메', extra: 1000, bg: '#FFFFFF', image: 'assets/towels/mockup-beef.jpg' },
    { id: 'pollack', label: '황태왈이', short: '황태', extra: 1000, bg: '#FFFFFF', image: 'assets/towels/mockup-pollack.jpg?v=3' },
  ];

  const OFFICIAL_GOODS_ITEMS = [
    {
      id: 'goods-keyring',
      cat: 'keyring',
      categoryLabel: '아크릴 키링',
      statusTag: 'BEST',
      badge: 'KEYRING · 7종 옵션',
      featured: true,
      sub: 'ACRYLIC KEYRING · 50×50 / 57×50mm',
      reviews: '리뷰 3 / 평점 4.9',
      name: '왈이 아크릴 키링',
      desc: '기본 왈이부터 변신 왈이 6종까지 옵션으로 골라 담는 양면 투명 아크릴 키링 (D링 고리 포함)',
      price: 4000,
      hasWaliVariants: true,
      isKeyringMockup: true,
      isKeyringDualSize: true,
      variants: WALI_CHARACTER_VARIANTS,
      bg: '#FFFFFF',
      image: 'assets/keyrings/mockup-basic.jpg?v=2',
      tags: ['기본 왈이 4,000원', '변신 6종 +1,000원', '50×50 / 57×50mm'],
    },
    {
      id: 'goods-hand-towel',
      cat: 'fabric',
      categoryLabel: '패브릭 · 리빙',
      statusTag: 'BEST',
      badge: 'LIVING · 7종 옵션',
      featured: false,
      sub: 'WARI HAND TOWEL · 205×205mm',
      reviews: '리뷰 3 / 평점 4.9',
      name: '왈이 핸드타올',
      desc: '흡수력이 뛰어난 초극세사 원단에 기본·변신 왈이 7종 패턴을 담은 데일리 핸드타올 (205×205mm)',
      price: 6000,
      hasWaliVariants: true,
      isTowelMockup: true,
      variants: HAND_TOWEL_VARIANTS,
      bg: '#FFFFFF',
      image: 'assets/towels/mockup-basic.jpg',
      tags: ['기본 왈이 6,000원', '변신 6종 +1,000원', '초극세사 · 205×205mm'],
    },
    {
      id: 'goods-sticker-pack',
      cat: 'stationery',
      categoryLabel: '문구 · 스티커',
      statusTag: 'NEW',
      badge: 'STATIONERY · 판 스티커',
      featured: false,
      sub: 'WARI SHEET STICKER · 80×145mm',
      reviews: '리뷰 3 / 평점 5.0',
      name: '왈이 도감 판 스티커',
      desc: '기본 왈이와 변신 왈이 6종으로 구성된 판 스티커. 다이어리·폰케이스·간식통 어디든 귀엽게 붙여보세요.',
      price: 1500,
      hasWaliVariants: false,
      isPhoto: false,
      bg: '#FAF7F0',
      image: 'assets/goods-sticker-flat.jpg',
      detailImage: 'assets/goods-sticker-flat.jpg',
      isPortraitSheet: true,
      tags: ['판 스티커', '기본+변신 7종', '80×145mm'],
    },
    {
      id: 'goods-dog-bandana',
      cat: 'fabric',
      categoryLabel: '패브릭 · 리빙',
      statusTag: 'NEW',
      badge: 'PET WEAR · 면 100%',
      featured: false,
      sub: 'COTTON PET SCARF · S / M / L',
      reviews: '리뷰 3 / 평점 4.9',
      name: '왈이 반려동물 스카프',
      desc: 'OEKO-TEX® 인증 프리미엄 면 100% 원단에 산뜻한 하늘색과 노랑 오버로크 마감을 더한 왈이 삼각 스카프',
      price: 15000,
      hasWaliVariants: false,
      isScarfMockup: true,
      bg: '#FFFFFF',
      image: 'assets/goods-scarf-mockup.jpg?v=4',
      tags: ['S (550×100)', 'M (650×150)', 'L (750×190)'],
    },
  ];

  function renderKeyringMockup(imgSrc, altText = '', sizeClass = 'acrylic-mockup--card', imgId = '', isPhotoMockup = false) {
    if (isPhotoMockup || String(imgSrc).includes('mockup-')) {
      return `
        <div class="acrylic-photo-wrap ${sizeClass}">
          <img ${imgId ? `id="${imgId}"` : ''} class="acrylic-photo-img" src="${imgSrc}" alt="${altText}" loading="lazy" decoding="async" />
        </div>
      `;
    }
    return `
      <div class="acrylic-mockup ${sizeClass}">
        <svg class="acrylic-mockup__clasp" viewBox="0 0 48 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="metalGrad" x1="0" y1="0" x2="48" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#ECEFF4"/>
              <stop offset="45%" stop-color="#AEB6C2"/>
              <stop offset="100%" stop-color="#D8DDE6"/>
            </linearGradient>
          </defs>
          <path d="M12 22 C12 10 36 10 36 22 L36 30 C36 35 32 38 24 38 C16 38 12 35 12 30 Z" stroke="url(#metalGrad)" stroke-width="4.5" fill="none"/>
          <line x1="12" y1="22" x2="36" y2="22" stroke="#8F98A6" stroke-width="2.5"/>
          <rect x="20" y="37" width="8" height="9" rx="3" fill="url(#metalGrad)" stroke="#8F98A6" stroke-width="1.2"/>
          <circle cx="24" cy="52" r="7" stroke="url(#metalGrad)" stroke-width="3.2" fill="none"/>
        </svg>
        <div class="acrylic-mockup__charm">
          <span class="acrylic-mockup__hole" aria-hidden="true"></span>
          <img ${imgId ? `id="${imgId}"` : ''} src="${imgSrc}" alt="${altText}" loading="lazy" decoding="async" />
        </div>
      </div>
    `;
  }

  function renderScarfMockup(sizeClass = 'scarf-mockup--card') {
    return `
      <div class="scarf-mockup ${sizeClass}" aria-label="왈이 반려동물 스카프 디자인">
        <img class="scarf-mockup__img" src="assets/goods-scarf-mockup.jpg?v=4" alt="왈이 반려동물 스카프 (WARI)" loading="lazy" decoding="async" />
        <span class="scarf-mockup__wali-text" aria-hidden="true">WARI</span>
      </div>
    `;
  }

  function renderGoodsCardVisual(item) {
    if (item.isKeyringMockup) {
      return renderKeyringMockup(item.image, item.name, 'acrylic-mockup--card');
    }
    if (item.isScarfMockup) {
      return renderScarfMockup('scarf-mockup--card');
    }
    if (item.isTowelMockup) {
      return `
        <div class="towel-mockup towel-mockup--card">
          <img src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />
        </div>
      `;
    }
    if (item.isPortraitSheet) {
      return `<img class="goods-sheet-card-img" src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />`;
    }
    if (item.isPhoto) {
      return `<img class="goods-photo-cover" src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />`;
    }
    if (item.isStickerSet) {
      return `
        <div class="goods-fullset-grid">
          ${WALI_CHARACTER_VARIANTS.map((v) => `<img src="${v.image}" alt="" loading="lazy" decoding="async" />`).join('')}
        </div>
      `;
    }
    return `<img class="goods-keyring-img" src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />`;
  }

  function renderGoods() {
    return `
      <div class="goods-page">
        <!-- 01 / Official Goods Hero Banner (Figma WEB 05 Yellow #FFF099 + Giant Wali) -->
        <section class="goods-hero">
          <div class="container goods-hero__inner">
            <div class="goods-hero__copy">
              <span class="goods-hero__eyebrow">DEAR FIRST · OFFICIAL GOODS STORE</span>
              <h1 class="goods-hero__title">DA<span class="kern-il">I</span><span class="kern-ly">L</span>Y WITH <span class="kern-wa">W</span><span class="kern-ar">A</span>RI</h1>
              <p class="goods-hero__desc">
                새로운 한 입을 만날 때마다 색다르게 변신하는 첫 한 입 탐험가, 왈이.<br />
                간식 시간의 설레는 발견을 넘어 산책길과 집 안 곳곳까지, 오늘도 길쭉한 코를 킁킁대며 곁을 지키는<br />
                왈이의 다정한 일상을 함께해 보세요.
              </p>
            </div>
            <div class="goods-hero__visual" aria-hidden="true">
              <img src="assets/goods-hero-wali.png?v=1000" alt="" decoding="async" />
            </div>
          </div>
        </section>

        <!-- 02 / OFFICIAL GOODS 4-COL COLLECTION -->
        <section class="goods-section goods-section--store">
          <div class="container">
            <div class="goods-sec-head">
              <div>
                <span class="goods-sec-eyebrow">OFFICIAL GOODS COLLECTION</span>
                <h2 class="goods-sec-title">디어퍼스트 왈이 공식 굿즈</h2>
              </div>
              <p class="goods-sec-note">상품을 클릭해 기본 왈이 · 변신 왈이 6종 옵션과 상세 스펙을 확인해 보세요</p>
            </div>

            <div class="goods-keyring-grid">
              ${OFFICIAL_GOODS_ITEMS.map(
                (item) => `
                <article class="goods-card" data-goods-id="${item.id}" data-goods-item-cat="${item.cat}">
                  <div class="goods-card__stage" style="background:${item.bg};">
                    <span class="goods-card__badge ${item.featured ? 'is-featured' : ''}">${item.badge}</span>
                    <button
                      type="button"
                      class="goods-card__quick-add"
                      data-goods-add="${item.id}"
                      aria-label="${item.name} 장바구니에 담기"
                    >+</button>
                    ${renderGoodsCardVisual(item)}
                    <span class="goods-card__stage-sub">${item.sub}</span>
                  </div>
                  <div class="goods-card__meta">
                    <p class="goods-card__review">${item.reviews}</p>
                    <h3 class="goods-card__name">${item.name}</h3>
                    <p class="goods-card__desc">${item.desc}</p>
                    <div class="goods-card__tags">
                      ${item.tags.map((tg) => `<span>${tg}</span>`).join('')}
                    </div>
                    <div class="goods-card__price">${won(item.price)}원${item.hasWaliVariants ? '~' : ''}</div>
                  </div>
                </article>
              `
              ).join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function addGoodsToCart(goodsId, selectedOption = '', unitPrice = null, imgSrc = null) {
    const item = findGoodsItem(goodsId);
    if (!item) return;

    const finalPrice = unitPrice !== null ? unitPrice : item.price;
    const modeLabel = selectedOption ? `옵션: ${selectedOption}` : '기본 왈이';
    const existing = state.cart.find((c) => c.id === item.id && c.modeLabel === modeLabel);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: item.id,
        name: item.name,
        image: imgSrc || item.image,
        price: finalPrice,
        modeLabel,
        qty: 1,
      });
    }
    renderCart();
    showToast(`"${item.name}" 장바구니에 담겼습니다.`);
  }

  function findGoodsItem(goodsId) {
    if (goodsId && goodsId.startsWith('goods-keyring')) return OFFICIAL_GOODS_ITEMS[0];
    return OFFICIAL_GOODS_ITEMS.find((g) => g.id === goodsId) || OFFICIAL_GOODS_ITEMS[0];
  }

  function getGoodsMetaSpec(item) {
    if (item.id === 'goods-hand-towel') {
      return {
        categoryLabel: item.categoryLabel,
        statusTag: item.statusTag,
        options: HAND_TOWEL_VARIANTS.map((v) => ({
          label: v.extra > 0 ? `${v.label} (+${won(v.extra)}원)` : v.label,
          shortLabel: v.label,
          extra: v.extra,
          image: v.image,
          bg: v.bg,
        })),
        material: '초극세사 타월 원단 (FBZ 극세사 · 단면 전사 인쇄 · 테두리 실 마감)',
        size: '205 × 205 mm (오차 ±1~2mm)',
        sizeW: '205mm',
        sizeH: '205mm',
        composition: '왈이 극세사 핸드타올 1매 (기본 왈이 / 변신 왈이 6종 중 택 1)',
        cautions: [
          '모니터 해상도 및 전사 인쇄 공정상 실제 제품 색상과 다소 차이가 있을 수 있습니다.',
          '원단 재질 특성상 1~2mm 정도의 사이즈 오차 및 미세한 형태 차이가 있을 수 있습니다.',
          '단면 전사 인쇄 특성상 디자인 색상과 인쇄 면적에 따라 뒷면에 이미지가 살짝 비쳐 보일 수 있으며, 이는 자연스러운 현상으로 불량에 해당하지 않습니다.',
          '미온수 단독 손세탁 또는 세탁망 울코스를 권장하며, 표백제 및 건조기 사용은 피해 주세요.',
        ],
      };
    }
    if (item.id === 'goods-sticker-pack') {
      return {
        categoryLabel: item.categoryLabel,
        statusTag: item.statusTag,
        options: [
          { label: '판 스티커 1매 (기본+변신 7종)', shortLabel: '판 스티커 1매', extra: 0, image: item.image, bg: item.bg },
        ],
        material: '유포지 (생활 방수 · 칼선 컷팅)',
        size: '80 × 145 mm (판형)',
        sizeW: '80mm',
        sizeH: '145mm',
        composition: '기본 왈이 + 변신 왈이 6종 (총 7종 캐릭터 구성)',
        cautions: [
          '모니터 해상도 및 설정에 따라 실제 인쇄 색상과 다소 차이가 있을 수 있습니다.',
          '칼선 공정 특성상 1mm 이내의 미세한 재단 밀림은 불량에 해당하지 않습니다.',
          '부착면의 먼지나 유분기를 닦아낸 후 부착하면 더욱 오래 유지됩니다.',
        ],
      };
    }
    if (item.id === 'goods-dog-bandana') {
      return {
        categoryLabel: item.categoryLabel,
        statusTag: item.statusTag,
        options: [
          { label: 'S (550 × 100 mm · 소형견)', shortLabel: 'S (소형견)', extra: 0, image: item.image, bg: item.bg },
          { label: 'M (650 × 150 mm · 중형견)', shortLabel: 'M (중형견)', extra: 0, image: item.image, bg: item.bg },
          { label: 'L (750 × 190 mm · 대형견)', shortLabel: 'L (대형견)', extra: 0, image: item.image, bg: item.bg },
        ],
        material: '프리미엄 면 100% (OEKO-TEX® 인증 원단·잉크 · 단면 디지털 인쇄 · 노랑 오버로크 마감)',
        size: 'S 550×100 / M 650×150 / L 750×190 mm (오차 ±1~2cm)',
        sizeW: 'S 550 / M 650 / L 750 mm',
        sizeH: 'S 100 / M 150 / L 190 mm',
        composition: '왈이 삼각 반려동물 스카프 1매',
        cautions: [
          '원단 및 디지털 인쇄 특성상 모니터 화면과 색상 차이가 있을 수 있으며, 개별 재단·미싱 공정상 1~2cm 오차가 발생할 수 있습니다.',
          '양 끝이 좁아지는 삼각 형태 특성상 오버로크 마감 시 끝부분에 미세한 꼬임이 생길 수 있습니다.',
          '중성세제를 사용해 미온수 단독 손세탁 후 그늘에서 자연 건조해 주세요. (산소 표백제·10분 이상 담금·비틀어 짜기 금지)',
          '잉크 고착 공정으로 초기 뻣뻣함이 느껴질 수 있으나 미온수 세탁 후 부드러워집니다.',
        ],
      };
    }
    return {
      categoryLabel: item.categoryLabel,
      statusTag: item.statusTag,
      options: WALI_CHARACTER_VARIANTS.map((v) => ({
        label: v.extra > 0 ? `${v.label} (+${won(v.extra)}원)` : v.label,
        shortLabel: v.label,
        extra: v.extra,
        image: v.image,
        bg: v.bg,
      })),
      material: '양면 투명 아크릴 (3mm), 니켈 D링 고리',
      size: '기본·구마·오리·꼬꼬·음메왈이 50 × 50 mm / 연어·황태왈이 57 × 50 mm (두께 3mm)',
      sizeW: '50mm',
      sizeH: '50mm',
      composition: '아크릴 키링 1개 + D링 고리 (기본 왈이 / 변신 왈이 6종 중 택 1)',
      cautions: [
        '모니터 해상도 및 조명 환경에 따라 실제 색상과 다소 차이가 있을 수 있습니다.',
        '아크릴 양면에 스크래치 방지용 투명 보호필름이 부착되어 있으니 제거 후 사용해 주세요.',
        '아크릴 커팅 및 화이트 인쇄 공정상 1mm 이내의 미세한 밀림·기포는 교환/반품 사유에 해당하지 않습니다.',
      ],
    };
  }

  const GOODS_REVIEWS = {
    'goods-keyring': [
      {
        stars: '★★★★★',
        option: '기본 왈이',
        title: '산책 가방에 달고 다니는데 실물이 훨씬 깔끔해요',
        body: '투명 아크릴 마감도 매끈하고 고리가 튼튼해서 산책 가방에 달고 다녀도 안심이 돼요. 주변 보호자분들이 어디서 샀냐고 자주 물어보시네요.',
        author: '박*유',
        date: '2026.12.14',
        photo: 'assets/reviews/review-keyring-1.jpg',
        photoAlt: '산책 캔버스 가방에 건 왈이 아크릴 키링 실사용 사진',
      },
      {
        stars: '★★★★★',
        option: '구마왈이 (+1,000원)',
        title: '기본 왈이랑 구마왈이 같이 샀는데 둘 다 만족스러워요',
        body: '크기가 50mm라 에어팟 케이스나 미니 파우치에 달기에 딱 적당합니다. 보호 필름 떼니까 인쇄 색감이 훨씬 선명해 보여요.',
        author: '이*현',
        date: '2026.12.11',
      },
      {
        stars: '★★★★★',
        option: '연어왈이 (+1,000원)',
        title: '연어왈이 모양이 독특해서 선물용으로도 좋아요',
        body: '강아지 키우는 친구 생일 선물로 같이 주문했는데 포장도 깔끔하고 캐릭터가 귀엽다고 좋아하네요.',
        author: '김*아',
        date: '2026.12.08',
      },
    ],
    'goods-hand-towel': [
      {
        stars: '★★★★★',
        option: '구마왈이 (+1,000원)',
        title: '목욕 후 털 물기 닦아주기 딱 좋은 부드러운 극세사예요',
        body: '자극 없이 보들보들해서 목욕이나 산책 후에 몸 닦아줄 때 아이가 편안해해요. 테두리 오버로크 마감도 꼼꼼해서 올 풀림이 없습니다.',
        author: '최*윤',
        date: '2026.12.15',
        photo: 'assets/review-towel-1.jpg',
        photoAlt: '구마왈이 핸드타올로 푸들 털을 닦아주는 실사용 사진',
      },
      {
        stars: '★★★★★',
        option: '기본 왈이',
        title: '산책 후 발 닦아줄 때 쓰려고 샀는데 흡수력이 좋아요',
        body: '205mm 정사각 크기라 현관에 두고 산책 돌아오자마자 발 닦아주기 딱 편해요. 극세사 원단이라 물기가 금방 닦이고 세탁 후에도 금방 마릅니다.',
        author: '정*서',
        date: '2026.12.12',
        photo: 'assets/review-towel-2.jpg',
        photoAlt: '기본 왈이 핸드타올로 산책 후 강아지 발을 닦아주는 실사용 사진',
      },
      {
        stars: '★★★★★',
        option: '구마왈이 (+1,000원)',
        title: '원단이 부드러워서 반려견 얼굴 닦아주기도 편해요',
        body: '자극 없이 부드러운 극세사라 물 마시고 나서 입 주변이나 얼굴 닦아줄 때 매일 꺼내 쓰고 있어요. 다른 색상도 추가 구매할 예정입니다.',
        author: '한*민',
        date: '2026.12.07',
        photo: 'assets/review-towel-3.jpg',
        photoAlt: '구마왈이 핸드타올로 리트리버 얼굴을 닦아주는 실사용 사진',
      },
    ],
    'goods-sticker-pack': [
      {
        stars: '★★★★★',
        option: '왈이 도감 판 스티커 (1매)',
        title: '투명 폰케이스 뒤에 넣기 좋은 사이즈예요',
        body: '80×145mm 크기라 휴대폰 케이스나 태블릿에 포인트로 붙이기 적당합니다. 인쇄가 선명하고 유광 코팅이 깔끔해서 만족해요.',
        author: '강*우',
        date: '2026.12.15',
      },
      {
        stars: '★★★★★',
        option: '왈이 도감 판 스티커 (1매)',
        title: '가격 대비 구성이 알차서 여러 장 쟁여뒀어요',
        body: '간식 시키면서 장바구니에 같이 담았는데 1,500원에 퀄리티가 정말 괜찮네요. 반려견 간식 보관통에 이름표처럼 붙여뒀습니다.',
        author: '오*영',
        date: '2026.12.10',
      },
      {
        stars: '★★★★★',
        option: '왈이 도감 판 스티커 (1매)',
        title: '노트북이랑 다이어리에 붙였는데 깔끔하게 잘 떨어져요',
        body: '칼선이 정확하게 들어가 있어서 떼어낼 때 찢어지지 않고 편해요. 기본 왈이부터 변신한 왈이까지 한 판에 다 들어 있어서 활용도가 높습니다.',
        author: '윤*지',
        date: '2026.12.05',
        photo: 'assets/reviews/review-sticker-1.jpg',
        photoAlt: '노트북과 다이어리에 붙인 왈이 도감 판 스티커 실사용 사진',
      },
    ],
    'goods-dog-bandana': [
      {
        stars: '★★★★★',
        option: 'S (550×100mm)',
        title: '하늘색에 노란 테두리가 흰 털에 정말 잘 어울려요',
        body: '면 100%라 가볍고 부드러워서 아이가 목에 둘러도 불편해하지 않아요. 카페 나들이 갈 때 매어줬는데 사진이 너무 귀엽게 잘 나옵니다.',
        author: '서*은',
        date: '2026.12.16',
        photo: 'assets/review-scarf-1.jpg',
        photoAlt: '왈이 반려동물 스카프 S 사이즈를 착용한 포메라니안 사진',
      },
      {
        stars: '★★★★★',
        option: 'M (650×150mm)',
        title: '산책 나갈 때 매어주면 시선을 다 끌어요',
        body: '오코텍스 인증 원단이라 민감한 피부에도 안심하고 착용시켰어요. 매듭을 살짝 묶어주면 공원에서 뛰어놀아도 흘러내리지 않고 탄탄합니다.',
        author: '임*호',
        date: '2026.12.11',
        photo: 'assets/review-scarf-2.jpg',
        photoAlt: '산책길에서 왈이 반려동물 스카프 M 사이즈를 착용한 강아지 사진',
      },
      {
        stars: '★★★★★',
        option: 'L (750×190mm)',
        title: '대형견 L 사이즈도 넉넉하고 프린팅이 선명해요',
        body: '리트리버 목둘레에도 여유롭게 잘 맞고 미온수에 손세탁했는데 원단 수축이나 색 빠짐 없이 깔끔해요. 사계절 내내 데일리로 쓰기 좋습니다.',
        author: '조*빈',
        date: '2026.12.06',
        photo: 'assets/review-scarf-3.jpg',
        photoAlt: '왈이 반려동물 스카프 L 사이즈를 착용한 리트리버 사진',
      },
    ],
  };

  function renderGoodsDetail(goodsId) {
    const item = findGoodsItem(goodsId);
    const spec = getGoodsMetaSpec(item);
    const variantList = item.variants || WALI_CHARACTER_VARIANTS;
    const itemReviews = GOODS_REVIEWS[item.id] || GOODS_REVIEWS['goods-keyring'];
    const reviewCount = String(itemReviews.length);
    const relatedGoods = OFFICIAL_GOODS_ITEMS.filter((g) => g.id !== item.id);

    return `
      <div class="gpdp-page" data-gpdp-id="${item.id}">
        <div class="container gpdp-wrap">
          <!-- PixelStore-style Right-Aligned Breadcrumb -->
          <nav class="gpdp-breadcrumb" aria-label="현재 위치">
            <a href="#home">홈</a>
            <span>/</span>
            <a href="#goods">OFFICIAL GOODS</a>
            <span>/</span>
            <strong>${spec.categoryLabel}</strong>
          </nav>

          <!-- Top 2-Column Hero & Buy Box (PixelStore .detailArea) -->
          <section class="gpdp-detail-area">
            <!-- Left Square Gallery -->
            <div class="gpdp-img-area">
              <div class="gpdp-main-box ${item.isPhoto ? 'is-photo' : ''}" id="gpdpMainBox" style="background:#FFFFFF;">
                <button type="button" class="gpdp-wish-circle is-unliked" id="gpdpWishCircle" aria-label="관심상품 등록" aria-pressed="false">
                  <img src="assets/icon-heart.png" alt="" class="gpdp-wish-heart-img" />
                </button>
                ${
                  item.hasWaliVariants
                    ? `<button type="button" class="gpdp-slide-btn gpdp-slide-btn--prev" id="gpdpPrevBtn" aria-label="이전 옵션 이미지">‹</button>
                       <button type="button" class="gpdp-slide-btn gpdp-slide-btn--next" id="gpdpNextBtn" aria-label="다음 옵션 이미지">›</button>`
                    : ''
                }
                ${
                  item.isKeyringMockup
                    ? renderKeyringMockup(item.image, item.name, 'acrylic-mockup--hero', 'gpdpMainImg')
                    : item.isScarfMockup
                    ? renderScarfMockup('scarf-mockup--hero')
                    : item.isTowelMockup
                    ? `<div class="towel-mockup towel-mockup--hero">
                        <img id="gpdpMainImg" src="${item.image}" alt="${item.name}" decoding="async" />
                      </div>`
                    : item.isStickerSet
                    ? `<div class="gpdp-main-grid">
                        ${variantList.map((v) => `<img src="${v.image}" alt="" decoding="async" />`).join('')}
                      </div>`
                    : `<img class="${item.isPortraitSheet ? 'gpdp-main-sheet' : item.isPhoto ? 'gpdp-main-photo' : 'gpdp-main-img'}" id="gpdpMainImg" src="${item.image}" alt="${item.name}" decoding="async" />`
                }
                ${
                  item.isPhoto
                    ? ''
                    : `<span class="gpdp-main-caption" id="gpdpMainCaption">${item.hasWaliVariants ? `${item.sub} · ${variantList[0].label}` : item.sub}</span>`
                }
                ${
                  item.hasWaliVariants
                    ? `<span class="gpdp-slide-counter" id="gpdpSlideCounter">1 / ${variantList.length}</span>`
                    : ''
                }
              </div>
            </div>

            <!-- Right Buy Box -->
            <aside class="gpdp-info-area" aria-label="굿즈 구매 정보">
              <a href="#support" class="gpdp-kakao-bar">
                <span class="gpdp-kakao-left">
                  <span class="gpdp-kakao-badge">Ch</span>
                  <span>디어퍼스트 카카오채널 문의하기</span>
                </span>
                <span class="gpdp-kakao-arrow">›</span>
              </a>

              <div class="gpdp-head-block">
                <span class="gpdp-status-tag">${spec.statusTag}</span>
                <h1 class="gpdp-title">${item.name}</h1>
                <p class="gpdp-subtitle">${item.desc}</p>
              </div>

              <div class="gpdp-price-block">
                <span class="gpdp-field-label">판매가</span>
                <div class="gpdp-price-stack">
                  <strong class="gpdp-price-val">${won(item.price)}원</strong>
                  ${item.hasWaliVariants ? `<span class="gpdp-price-hint">변신 왈이 옵션 선택 시 +1,000원</span>` : ''}
                </div>
              </div>

              <div class="gpdp-option-block">
                <label class="gpdp-field-label" for="gpdpOptionSelect">상품옵션</label>
                <select id="gpdpOptionSelect" class="gpdp-select">
                  <option value="">- [필수] 상품옵션 선택 -</option>
                  ${spec.options.map((opt, idx) => `<option value="${idx}">${opt.label}</option>`).join('')}
                </select>
                <p class="gpdp-opt-helper">(최소주문수량 1개 이상 · 여러 종류를 함께 담을 수 있어요)</p>
              </div>

              <!-- Selected Option Rows (PixelStore #totalProducts) -->
              <div class="gpdp-selected-list" id="gpdpSelectedList"></div>

              <!-- TOTAL Row -->
              <div class="gpdp-total-row">
                <span class="gpdp-total-label">TOTAL</span>
                <div class="gpdp-total-right">
                  <strong id="gpdpTotalPrice">${won(item.price)}원</strong>
                  <span id="gpdpTotalQty">(1개)</span>
                </div>
              </div>

              <!-- 4-Button Horizontal CTA Row (PixelStore style) -->
              <div class="gpdp-cta-row">
                <button type="button" class="gpdp-btn gpdp-btn--primary" id="gpdpBuyBtn">구매하기</button>
                <button type="button" class="gpdp-btn gpdp-btn--outline" id="gpdpCartBtn">장바구니</button>
                <button type="button" class="gpdp-btn gpdp-btn--outline" id="gpdpWishBtn">찜하기</button>
                <button type="button" class="gpdp-btn gpdp-btn--outline" id="gpdpCopyBtn">URL 복사</button>
              </div>
            </aside>
          </section>

          <!-- Mid-Page 4-Tab Bar (PixelStore #tabProduct: Detail / Review / Q&A / Return & Delivery) -->
          <nav class="gpdp-tabs" role="tablist" aria-label="굿즈 상세 탭">
            <button type="button" class="gpdp-tab is-active" data-gpdp-tab="detail" role="tab" aria-selected="true">Detail</button>
            <button type="button" class="gpdp-tab" data-gpdp-tab="review" role="tab" aria-selected="false">
              Review <span class="gpdp-tab-badge">${reviewCount}</span>
            </button>
            <button type="button" class="gpdp-tab" data-gpdp-tab="qna" role="tab" aria-selected="false">
              Q&amp;A <span class="gpdp-tab-badge">0</span>
            </button>
            <button type="button" class="gpdp-tab" data-gpdp-tab="delivery" role="tab" aria-selected="false">Return &amp; Delivery</button>
          </nav>

          <!-- Tab Panels -->
          <div class="gpdp-panels">
            <!-- 01 / Detail Panel (Centered 760px Character Goods Detail Stack + Olive Young-style Expand/Collapse) -->
            <section class="gpdp-panel" data-gpdp-panel="detail">
              <div class="gpdp-collapsible" id="gpdpDetailCollapsible">
                <div class="gpdp-collapsible__inner">
                  <div class="gpdp-detail-canvas">
                    <!-- Key Visual Banner -->
                    <div class="gpdp-kv-banner">
                      <span class="gpdp-kv-brand">DEAR FIRST · OFFICIAL GOODS</span>
                      <h2 class="gpdp-kv-title">${item.name}</h2>
                      <p class="gpdp-kv-desc">${item.desc}</p>
                      <div class="gpdp-kv-visual ${item.isKeyringMockup ? 'is-keyring-kv' : item.isScarfMockup ? 'is-scarf-kv' : item.isTowelMockup ? 'is-towel-kv' : item.isPortraitSheet ? 'is-flat-sheet' : item.isPhoto ? 'is-photo' : ''}" style="background:${item.bg};">
                        ${
                          item.isKeyringMockup
                            ? renderKeyringMockup(item.image, item.name, 'acrylic-mockup--kv')
                            : item.isScarfMockup
                            ? renderScarfMockup('scarf-mockup--kv')
                            : item.isTowelMockup
                            ? `<div class="towel-mockup towel-mockup--kv">
                                <img src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />
                              </div>`
                            : item.isStickerSet
                            ? `<div class="gpdp-kv-grid">
                                ${variantList.map((v) => `<img src="${v.image}" alt="" loading="lazy" decoding="async" />`).join('')}
                              </div>`
                            : `<img src="${item.detailImage || item.image}" alt="${item.name}" loading="lazy" decoding="async" />`
                        }
                      </div>
                    </div>

                ${
                  item.hasWaliVariants
                    ? `<div class="gpdp-lineup-section">
                        <h3 class="gpdp-section-accent">${variantList.length} CHARACTERS LINEUP</h3>
                        <div class="gpdp-lineup-grid ${variantList.length === 5 ? 'is-5' : ''}">
                          ${variantList.map(
                            (v) => `
                            <div class="gpdp-lineup-card">
                              <div class="gpdp-lineup-thumb" style="background:${v.bg};">
                                ${
                                  item.isKeyringMockup
                                    ? renderKeyringMockup(v.image, v.label, 'acrylic-mockup--mini')
                                    : item.isTowelMockup
                                    ? `<div class="towel-mockup towel-mockup--mini"><img src="${v.image}" alt="${v.label}" loading="lazy" decoding="async" /></div>`
                                    : `<img src="${v.image}" alt="${v.label}" loading="lazy" decoding="async" />`
                                }
                              </div>
                              <strong>${v.label}</strong>
                              <span>${won(item.price + v.extra)}원</span>
                            </div>
                          `
                          ).join('')}
                        </div>
                      </div>`
                    : ''
                }

                ${
                  item.isScarfMockup
                    ? `<div class="gpdp-lookbook-section">
                        <div class="gpdp-wear-carousel" id="gpdpWearCarousel">
                          <div class="gpdp-wear-stage">
                            <div class="gpdp-wear-track" id="gpdpWearTrack">
                              <div class="gpdp-wear-slide">
                                <img src="assets/scarf-wear-1.jpg?v=5" alt="왈이 반려동물 스카프 착용샷 1" loading="lazy" decoding="async" />
                              </div>
                              <div class="gpdp-wear-slide">
                                <img src="assets/scarf-wear-2.jpg?v=5" alt="왈이 반려동물 스카프 착용샷 2" loading="lazy" decoding="async" />
                              </div>
                              <div class="gpdp-wear-slide">
                                <img src="assets/scarf-wear-3.jpg?v=5" alt="왈이 반려동물 스카프 착용샷 3" loading="lazy" decoding="async" />
                              </div>
                              <div class="gpdp-wear-slide">
                                <img src="assets/scarf-wear-4.jpg?v=5" alt="왈이 반려동물 스카프 착용샷 4" loading="lazy" decoding="async" />
                              </div>
                              <div class="gpdp-wear-slide">
                                <img src="assets/scarf-wear-5.jpg?v=5" alt="왈이 반려동물 스카프 착용샷 5" loading="lazy" decoding="async" />
                              </div>
                            </div>
                            <button type="button" class="gpdp-wear-arrow gpdp-wear-arrow--prev" id="gpdpWearPrev" aria-label="이전 착용샷">‹</button>
                            <button type="button" class="gpdp-wear-arrow gpdp-wear-arrow--next" id="gpdpWearNext" aria-label="다음 착용샷">›</button>
                          </div>
                          <div class="gpdp-wear-progress" id="gpdpWearProgress" role="tablist" aria-label="착용샷 슬라이드 선택">
                            <button type="button" class="gpdp-wear-bar is-active" data-wear-idx="0" aria-label="1번 착용샷"></button>
                            <button type="button" class="gpdp-wear-bar" data-wear-idx="1" aria-label="2번 착용샷"></button>
                            <button type="button" class="gpdp-wear-bar" data-wear-idx="2" aria-label="3번 착용샷"></button>
                            <button type="button" class="gpdp-wear-bar" data-wear-idx="3" aria-label="4번 착용샷"></button>
                            <button type="button" class="gpdp-wear-bar" data-wear-idx="4" aria-label="5번 착용샷"></button>
                          </div>
                        </div>
                      </div>`
                    : ''
                }

                <!-- PRODUCT SIZE Visual Dimension Diagram (Reference Style) -->
                <div class="gpdp-size-section">
                  <h3 class="gpdp-size-title">PRODUCT SIZE</h3>
                  ${
                    item.isKeyringDualSize
                      ? `<div class="gpdp-size-all-keyrings">
                          ${WALI_CHARACTER_VARIANTS.map(
                            (v) => `
                            <div class="gpdp-size-dual-item">
                              <span class="gpdp-size-dual-label">${v.label}</span>
                              <div class="gpdp-size-diagram ${v.isWide ? 'is-wide-keyring' : ''}">
                                <div class="gpdp-size-v-ruler">
                                  <span class="gpdp-size-val">${v.sizeH}</span>
                                  <span class="gpdp-size-v-line" aria-hidden="true"></span>
                                </div>
                                <div class="gpdp-size-center">
                                  <div class="gpdp-size-figure ${v.isWide ? 'is-wide-keyring' : ''}">
                                    ${renderKeyringMockup(v.image, `${v.label} 키링 ${v.sizeW}×${v.sizeH}`, 'acrylic-mockup--size')}
                                  </div>
                                  <div class="gpdp-size-h-ruler">
                                    <span class="gpdp-size-h-line" aria-hidden="true"></span>
                                    <span class="gpdp-size-val">${v.sizeW}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          `
                          ).join('')}
                        </div>`
                      : item.isScarfMockup
                      ? `<div class="gpdp-scarf-sizes">
                          <div class="gpdp-size-dual-item">
                            <span class="gpdp-size-dual-label">S · 소형견</span>
                            <div class="gpdp-size-diagram is-scarf-s">
                              <div class="gpdp-size-v-ruler">
                                <span class="gpdp-size-val">100mm</span>
                                <span class="gpdp-size-v-line" aria-hidden="true"></span>
                              </div>
                              <div class="gpdp-size-center">
                                <div class="gpdp-size-figure is-scarf-s-fig">
                                  ${renderScarfMockup('scarf-mockup--s')}
                                </div>
                                <div class="gpdp-size-h-ruler">
                                  <span class="gpdp-size-h-line" aria-hidden="true"></span>
                                  <span class="gpdp-size-val">550mm</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div class="gpdp-size-dual-item">
                            <span class="gpdp-size-dual-label">M · 중형견</span>
                            <div class="gpdp-size-diagram is-scarf-m">
                              <div class="gpdp-size-v-ruler">
                                <span class="gpdp-size-val">150mm</span>
                                <span class="gpdp-size-v-line" aria-hidden="true"></span>
                              </div>
                              <div class="gpdp-size-center">
                                <div class="gpdp-size-figure is-scarf-m-fig">
                                  ${renderScarfMockup('scarf-mockup--m')}
                                </div>
                                <div class="gpdp-size-h-ruler">
                                  <span class="gpdp-size-h-line" aria-hidden="true"></span>
                                  <span class="gpdp-size-val">650mm</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div class="gpdp-size-dual-item">
                            <span class="gpdp-size-dual-label">L · 대형견</span>
                            <div class="gpdp-size-diagram is-scarf-l">
                              <div class="gpdp-size-v-ruler">
                                <span class="gpdp-size-val">190mm</span>
                                <span class="gpdp-size-v-line" aria-hidden="true"></span>
                              </div>
                              <div class="gpdp-size-center">
                                <div class="gpdp-size-figure is-scarf-l-fig">
                                  ${renderScarfMockup('scarf-mockup--l')}
                                </div>
                                <div class="gpdp-size-h-ruler">
                                  <span class="gpdp-size-h-line" aria-hidden="true"></span>
                                  <span class="gpdp-size-val">750mm</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>`
                      : `<div class="gpdp-size-diagram ${item.isPortraitSheet ? 'is-portrait' : ''}">
                          <div class="gpdp-size-v-ruler">
                            <span class="gpdp-size-val">${spec.sizeH}</span>
                            <span class="gpdp-size-v-line" aria-hidden="true"></span>
                          </div>
                          <div class="gpdp-size-center">
                            <div class="gpdp-size-figure ${item.isPortraitSheet ? 'is-portrait-sheet' : item.isPhoto ? 'is-photo' : ''}">
                              ${
                                item.isTowelMockup
                                  ? `<div class="towel-mockup towel-mockup--size"><img src="${item.image}" alt="기본 왈이 핸드타올 사이즈 안내" loading="lazy" decoding="async" /></div>`
                                  : `<img src="${item.detailImage || item.image}" alt="${item.name} 사이즈 안내" loading="lazy" decoding="async" />`
                              }
                            </div>
                            <div class="gpdp-size-h-ruler">
                              <span class="gpdp-size-h-line" aria-hidden="true"></span>
                              <span class="gpdp-size-val">${spec.sizeW}</span>
                            </div>
                          </div>
                        </div>`
                  }
                  <p class="gpdp-spec-note">※ 측정하는 방법에 따라 오차가 있을 수 있습니다.</p>
                </div>

                <!-- PRODUCT INFO Table (PixelStore Minimalist Horizontal-Rule Style) -->
                <div class="gpdp-spec-section">
                  <h3 class="gpdp-section-accent">PRODUCT INFO</h3>
                  <table class="gpdp-spec-table">
                    <tbody>
                      <tr>
                        <th>상품명</th>
                        <td>${item.name}</td>
                      </tr>
                      <tr>
                        <th>소재</th>
                        <td>${spec.material}</td>
                      </tr>
                      <tr>
                        <th>사이즈 (가로×세로 mm)</th>
                        <td>${spec.size}</td>
                      </tr>
                      <tr>
                        <th>구성</th>
                        <td>${spec.composition}</td>
                      </tr>
                      <tr>
                        <th>원산지</th>
                        <td>대한민국</td>
                      </tr>
                    </tbody>
                  </table>
                  <p class="gpdp-spec-note">※ 측정하는 방법에 따라 1~3mm 오차가 있을 수 있습니다.</p>
                </div>

                <!-- Caution Notices (제품 구매시 유의사항) -->
                <div class="gpdp-caution-section">
                  <h3 class="gpdp-section-accent">제품 구매시 유의사항</h3>
                  <ul class="gpdp-caution-list">
                    ${spec.cautions.map((c) => `<li>${c}</li>`).join('')}
                  </ul>
                </div>

                <!-- Inline Delivery & Exchange Summary -->
                <div class="gpdp-inline-policy">
                  <div class="gpdp-inline-policy-block">
                    <h4>배송 안내</h4>
                    <p>※ 평일 오후 2시 이전 결제 완료 건은 당일 출고되며, 평균 1~3일 이내 수령 가능합니다.</p>
                    <p>※ 기본 배송비는 3,000원이며, 30,000원 이상 구매 시 무료배송 혜택이 적용됩니다.</p>
                  </div>
                  <div class="gpdp-inline-policy-block">
                    <h4>교환 및 환불 규정</h4>
                    <p>※ 상품 수령일로부터 7일 이내 미개봉·미사용 상태에 한해 교환 및 반품 신청이 가능합니다.</p>
                    <p>※ 제품 불량 또는 오배송의 경우 수령 후 30일 이내 무료로 교환/환불 처리해 드립니다.</p>
                  </div>
                  <div class="gpdp-canvas-foot">DEAR FIRST</div>
                </div>
              </div>
                </div>
                <div class="gpdp-collapsible__fade" aria-hidden="true"></div>
              </div>
              <div class="gpdp-expand-bar">
                <button type="button" class="gpdp-expand-btn" id="gpdpExpandBtn" aria-expanded="false">
                  <span>상품설명 더보기</span>
                  <svg class="gpdp-expand-chev" viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
              </div>

              <!-- Other Wali Goods Strip -->
              <div class="gpdp-more-goods">
                <div class="gpdp-more-head">
                  <h3>다른 왈이 굿즈 함께 보기</h3>
                  <a href="#goods">전체 굿즈 보기 →</a>
                </div>
                <div class="gpdp-more-grid gpdp-more-grid--3">
                  ${relatedGoods
                    .map(
                      (r) => `
                    <a href="#goods/${r.id}" class="gpdp-more-card">
                      <div class="gpdp-more-thumb ${r.isPhoto ? 'is-photo' : ''}" style="background:${r.bg};">
                        ${
                          r.isKeyringMockup
                            ? renderKeyringMockup(r.image, r.name, 'acrylic-mockup--mini')
                            : r.isScarfMockup
                            ? renderScarfMockup('scarf-mockup--mini')
                            : r.isTowelMockup
                            ? `<div class="towel-mockup towel-mockup--mini"><img src="${r.image}" alt="${r.name}" loading="lazy" decoding="async" /></div>`
                            : `<img src="${r.image}" alt="${r.name}" loading="lazy" decoding="async" />`
                        }
                      </div>
                      <strong>${r.name}</strong>
                      <span>${won(r.price)}원${r.hasWaliVariants ? '~' : ''}</span>
                    </a>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </section>

            <!-- 02 / Review Panel -->
            <section class="gpdp-panel" data-gpdp-panel="review" hidden>
              <div class="gpdp-board-wrap">
                <div class="gpdp-board-head">
                  <h3>REVIEW <span>(${reviewCount})</span></h3>
                  <div class="gpdp-board-btns">
                    <button type="button" class="gpdp-board-btn" data-toast="전체 리뷰 목록을 보고 있습니다.">LIST</button>
                    <button type="button" class="gpdp-board-btn gpdp-board-btn--dark" data-toast="리뷰 작성은 구매 확정 후 가능합니다.">WRITE</button>
                  </div>
                </div>
                <div class="gpdp-board-list">
                  ${itemReviews
                    .map(
                      (rv, idx) => `
                    <article class="gpdp-review-card is-review-clickable ${rv.photo ? 'has-photo' : ''}" data-review-open="goods:${item.id}:${idx}" role="button" tabindex="0" aria-label="${rv.title || rv.author} 후기 크게 보기">
                      ${
                        rv.photo
                          ? `<div class="gpdp-review-photo">
                              <img src="${rv.photo}" alt="${rv.photoAlt || item.name}" loading="lazy" decoding="async" />
                            </div>`
                          : ''
                      }
                      <div class="gpdp-review-body">
                        <div class="gpdp-review-top">
                          <span class="gpdp-board-stars">${rv.stars}</span>
                          <span class="gpdp-review-opt">${rv.option}</span>
                          <span class="gpdp-board-meta">${rv.author} · ${rv.date}</span>
                        </div>
                        <strong class="gpdp-review-title">${rv.title}</strong>
                        <p class="gpdp-review-text">${rv.body}</p>
                      </div>
                    </article>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </section>

            <!-- 03 / Q&A Panel -->
            <section class="gpdp-panel" data-gpdp-panel="qna" hidden>
              <div class="gpdp-board-wrap">
                <div class="gpdp-board-head">
                  <h3>Q&amp;A <span>(0)</span></h3>
                  <div class="gpdp-board-btns">
                    <button type="button" class="gpdp-board-btn" data-toast="전체 Q&A 목록입니다.">LIST</button>
                    <a href="#support" class="gpdp-board-btn gpdp-board-btn--dark">WRITE</a>
                  </div>
                </div>
                <div class="gpdp-board-empty">게시물이 없습니다.</div>
              </div>
            </section>

            <!-- 04 / Return & Delivery Panel (PixelStore #prdInfo Style) -->
            <section class="gpdp-panel" data-gpdp-panel="delivery" hidden>
              <div class="gpdp-policy-wrap">
                <div class="gpdp-policy-box">
                  <h4>PAYMENT INFO</h4>
                  <p>고액결제의 경우 안전을 위해 카드사에서 확인전화를 드릴 수 있습니다. 무통장 입금은 주문 시 입력한 입금자명과 실제 입금자명이 일치해야 하며, <mark>7일 이내 미입금 시 주문이 자동 취소</mark>됩니다.</p>
                </div>
                <div class="gpdp-policy-box">
                  <h4>DELIVERY INFO</h4>
                  <p><strong>배송 방법</strong> : 택배 (CJ대한통운)</p>
                  <p><strong>배송 지역</strong> : 전국 지역</p>
                  <p><strong>배송 비용</strong> : 3,000원 (30,000원 이상 구매 시 무료배송)</p>
                  <p><strong>배송 기간</strong> : 평일 오후 2시 이전 결제 시 당일 출고 (평균 1일 ~ 3일 소요)</p>
                </div>
                <div class="gpdp-policy-box">
                  <h4>EXCHANGE INFO</h4>
                  <p><strong>교환 및 반품이 가능한 경우</strong> : 상품을 공급받으신 날로부터 7일 이내 미개봉·미사용 상태일 경우</p>
                  <p><strong>교환 및 반품이 불가능한 경우</strong> : 고객님의 책임 있는 사유로 상품 및 보호필름·포장이 훼손된 경우</p>
                  <p>※ 단순 변심에 의한 교환·반품 시 왕복 배송비(6,000원)는 고객 부담입니다.</p>
                </div>
                <div class="gpdp-policy-box">
                  <h4>SERVICE INFO</h4>
                  <p><strong>고객센터</strong> : 070-0000-0101 (평일 10:00 – 17:00 / 점심 12:30 – 13:30 / 주말·공휴일 휴무)</p>
                  <p><strong>카카오톡 채널</strong> : @디어퍼스트 · <strong>이메일</strong> : contact@dearfirst.kr</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function initGoodsDetailPage(goodsId) {
    const item = findGoodsItem(goodsId);
    const spec = getGoodsMetaSpec(item);
    const firstOpt = spec.options[0];
    let selectedRows = [
      {
        label: firstOpt.label,
        shortLabel: firstOpt.shortLabel,
        unitPrice: item.price + (firstOpt.extra || 0),
        image: firstOpt.image || item.image,
        qty: 1,
      },
    ];
    let wished = false;

    const $select = document.getElementById('gpdpOptionSelect');
    const $list = document.getElementById('gpdpSelectedList');
    const $totalPrice = document.getElementById('gpdpTotalPrice');
    const $totalQty = document.getElementById('gpdpTotalQty');
    const $wishCircle = document.getElementById('gpdpWishCircle');
    const $wishBtn = document.getElementById('gpdpWishBtn');
    const $mainImg = document.getElementById('gpdpMainImg');
    const $mainCaption = document.getElementById('gpdpMainCaption');
    const $slideCounter = document.getElementById('gpdpSlideCounter');
    const $prevBtn = document.getElementById('gpdpPrevBtn');
    const $nextBtn = document.getElementById('gpdpNextBtn');
    let currentVariantIdx = 0;

    const previewVariant = (idx) => {
      const total = spec.options.length;
      if (!total) return;
      currentVariantIdx = ((idx % total) + total) % total;
      const opt = spec.options[currentVariantIdx];
      if (!opt) return;
      if ($mainImg && opt.image) $mainImg.src = opt.image;
      if ($mainCaption) $mainCaption.textContent = `${item.sub} · ${opt.shortLabel}`;
      if ($slideCounter) $slideCounter.textContent = `${currentVariantIdx + 1} / ${total}`;
    };

    if ($prevBtn) $prevBtn.addEventListener('click', () => previewVariant(currentVariantIdx - 1));
    if ($nextBtn) $nextBtn.addEventListener('click', () => previewVariant(currentVariantIdx + 1));

    const renderSelected = () => {
      if (!$list) return;
      if (selectedRows.length === 0) {
        $list.innerHTML = '';
        if ($totalPrice) $totalPrice.textContent = '0원';
        if ($totalQty) $totalQty.textContent = '(0개)';
        return;
      }
      $list.innerHTML = selectedRows
        .map(
          (row, idx) => `
          <div class="gpdp-sel-row">
            <div class="gpdp-sel-name">
              <strong>${item.name}</strong>
              <span>${row.label}</span>
            </div>
            <div class="gpdp-sel-controls">
              <div class="gpdp-stepper">
                <button type="button" data-gpdp-delta="${idx}:-1" aria-label="수량 감소">−</button>
                <span>${row.qty}</span>
                <button type="button" data-gpdp-delta="${idx}:1" aria-label="수량 증가">+</button>
              </div>
              <button type="button" class="gpdp-sel-remove" data-gpdp-remove="${idx}" aria-label="옵션 삭제">✕</button>
            </div>
            <strong class="gpdp-sel-sub">${won(row.unitPrice * row.qty)}원</strong>
          </div>
        `
        )
        .join('');

      const totalQty = selectedRows.reduce((s, r) => s + r.qty, 0);
      const totalSum = selectedRows.reduce((s, r) => s + r.unitPrice * r.qty, 0);
      if ($totalPrice) $totalPrice.textContent = `${won(totalSum)}원`;
      if ($totalQty) $totalQty.textContent = `(${totalQty}개)`;
    };

    renderSelected();

    if ($select) {
      $select.addEventListener('change', () => {
        if ($select.value === '') return;
        const idx = Number($select.value);
        const opt = spec.options[idx];
        if (!opt) return;
        if (item.hasWaliVariants) previewVariant(idx);

        const found = selectedRows.find((r) => r.label === opt.label);
        if (found) found.qty += 1;
        else {
          selectedRows.push({
            label: opt.label,
            shortLabel: opt.shortLabel,
            unitPrice: item.price + (opt.extra || 0),
            image: opt.image || item.image,
            qty: 1,
          });
        }
        $select.value = '';
        renderSelected();
      });
    }

    if ($list) {
      $list.addEventListener('click', (e) => {
        const deltaBtn = e.target.closest('[data-gpdp-delta]');
        if (deltaBtn) {
          const [idxStr, dStr] = deltaBtn.dataset.gpdpDelta.split(':');
          const idx = Number(idxStr);
          const next = selectedRows[idx].qty + Number(dStr);
          selectedRows[idx].qty = Math.max(1, next);
          renderSelected();
          return;
        }
        const rmBtn = e.target.closest('[data-gpdp-remove]');
        if (rmBtn) {
          selectedRows.splice(Number(rmBtn.dataset.gpdpRemove), 1);
          renderSelected();
        }
      });
    }

    const commitToCart = (openDrawer) => {
      if (selectedRows.length === 0) {
        showToast('필수 옵션을 먼저 선택해 주세요.');
        return;
      }
      selectedRows.forEach((row) => {
        const modeLabel = `옵션: ${row.shortLabel}`;
        const existing = state.cart.find((c) => c.id === item.id && c.modeLabel === modeLabel);
        if (existing) existing.qty += row.qty;
        else {
          state.cart.push({
            id: item.id,
            name: item.name,
            image: row.image,
            price: row.unitPrice,
            modeLabel,
            qty: row.qty,
          });
        }
      });
      renderCart();
      if (openDrawer) openCartDrawer();
      else showToast(`"${item.name}" 장바구니에 담겼습니다.`);
    };

    const $buyBtn = document.getElementById('gpdpBuyBtn');
    const $cartBtn = document.getElementById('gpdpCartBtn');
    const $copyBtn = document.getElementById('gpdpCopyBtn');
    if ($buyBtn) $buyBtn.addEventListener('click', () => commitToCart(true));
    if ($cartBtn) $cartBtn.addEventListener('click', () => commitToCart(false));

    const toggleWish = () => {
      wished = !wished;
      if ($wishCircle) {
        $wishCircle.classList.toggle('is-wished', wished);
        $wishCircle.classList.toggle('is-liked', wished);
        $wishCircle.classList.toggle('is-unliked', !wished);
        $wishCircle.setAttribute('aria-pressed', String(wished));
      }
      if ($wishBtn) $wishBtn.classList.toggle('is-wished', wished);
      showToast(wished ? '관심상품에 등록되었습니다.' : '관심상품에서 해제되었습니다.');
    };
    if ($wishCircle) $wishCircle.addEventListener('click', toggleWish);
    if ($wishBtn) $wishBtn.addEventListener('click', toggleWish);

    if ($copyBtn) {
      $copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).catch(() => {});
        }
        showToast('상품 URL이 복사되었습니다.');
      });
    }

    // PixelStore-style Tab Switching (Detail / Review / Q&A / Return & Delivery)
    const tabBtns = Array.from(document.querySelectorAll('[data-gpdp-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-gpdp-panel]'));
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.gpdpTab;
        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach((p) => {
          p.hidden = p.dataset.gpdpPanel !== key;
        });
      });
    });

    // Goods Detail Expand / Collapse ("상품설명 더보기 ∨")
    const expandBtn = document.getElementById('gpdpExpandBtn');
    const collapsible = document.getElementById('gpdpDetailCollapsible');
    if (expandBtn && collapsible) {
      expandBtn.addEventListener('click', () => {
        const willExpand = !collapsible.classList.contains('is-expanded');
        collapsible.classList.toggle('is-expanded', willExpand);
        expandBtn.classList.toggle('is-expanded', willExpand);
        expandBtn.setAttribute('aria-expanded', String(willExpand));
        const lbl = expandBtn.querySelector('span');
        if (lbl) lbl.textContent = willExpand ? '상품설명 접기' : '상품설명 더보기';
        if (!willExpand) {
          const headerH = $header ? $header.offsetHeight : 68;
          const top = collapsible.getBoundingClientRect().top + window.scrollY - headerH - 20;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      });
    }

    // RedPrinting-style Auto-Sliding Photo-Only Wearing Carousel (Scarf PDP)
    const wearCarousel = document.getElementById('gpdpWearCarousel');
    if (wearCarousel) {
      const track = document.getElementById('gpdpWearTrack');
      const slides = Array.from(wearCarousel.querySelectorAll('.gpdp-wear-slide'));
      const bars = Array.from(wearCarousel.querySelectorAll('.gpdp-wear-bar'));
      const prevBtn = document.getElementById('gpdpWearPrev');
      const nextBtn = document.getElementById('gpdpWearNext');
      let wearIdx = 0;
      let wearTimer = null;

      const setWearSlide = (next) => {
        wearIdx = (next + slides.length) % slides.length;
        if (track) track.style.transform = `translateX(-${wearIdx * 100}%)`;
        bars.forEach((el, i) => el.classList.toggle('is-active', i === wearIdx));
      };

      const startWearAuto = () => {
        if (wearTimer) clearInterval(wearTimer);
        wearTimer = setInterval(() => {
          if (!document.body.contains(wearCarousel)) {
            clearInterval(wearTimer);
            return;
          }
          setWearSlide(wearIdx + 1);
        }, 3800);
      };

      if (prevBtn) prevBtn.addEventListener('click', () => { setWearSlide(wearIdx - 1); startWearAuto(); });
      if (nextBtn) nextBtn.addEventListener('click', () => { setWearSlide(wearIdx + 1); startWearAuto(); });
      bars.forEach((bar) => {
        bar.addEventListener('click', () => {
          setWearSlide(Number(bar.dataset.wearIdx || 0));
          startWearAuto();
        });
      });
      wearCarousel.addEventListener('mouseenter', () => { if (wearTimer) clearInterval(wearTimer); });
      wearCarousel.addEventListener('mouseleave', startWearAuto);
      startWearAuto();
    }
  }

  function initGoodsPage() {
    const tabs = Array.from(document.querySelectorAll('.goods-tab'));
    const cards = Array.from(document.querySelectorAll('[data-goods-item-cat]'));

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const cat = tab.dataset.goodsCat;
        tabs.forEach((b) => {
          const active = b === tab;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        cards.forEach((card) => {
          card.hidden = !(cat === 'all' || card.dataset.goodsItemCat === cat);
        });
      });
    });

    // Clicking any goods card opens its PixelStore-style detail page (#goods/:id)
    document.querySelectorAll('[data-goods-id]').forEach((card) => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const gid = card.dataset.goodsId;
        if (gid) window.location.hash = `goods/${encodeURIComponent(gid)}`;
      });
    });

    // Quick add to cart button
    document.querySelectorAll('[data-goods-add]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        addGoodsToCart(btn.dataset.goodsAdd);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Router with Smooth Directional Slide & Fade Page Transitions
     ------------------------------------------------------------------------ */
  const ROUTE_ORDER = {
    home: 0,
    'bite-archive': 1,
    products: 2,
    product: 3,
    goods: 4,
    'goods-detail': 5,
    about: 6,
    support: 7,
  };

  let transitionTimer = null;

  function parseHashRoute() {
    const hash = window.location.hash.replace(/^#/, '') || 'home';
    if (hash === 'bite-archive') return { route: 'bite-archive', productId: null };
    if (hash === 'products') return { route: 'products', productId: null };
    if (hash === 'goods' || hash === 'official-goods') return { route: 'goods', productId: null };
    if (hash.startsWith('goods/')) {
      const gid = decodeURIComponent(hash.slice('goods/'.length));
      return { route: 'goods-detail', productId: gid };
    }
    if (hash === 'about') return { route: 'about', productId: null };
    if (hash === 'support' || hash === 'faq') return { route: 'support', productId: null };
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
        (target === 'goods' && (state.route === 'goods' || state.route === 'goods-detail')) ||
        (target === 'about' && state.route === 'about') ||
        (target === 'support' && state.route === 'support');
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
    } else if (state.route === 'goods') {
      $app.innerHTML = renderGoods();
      initGoodsPage();
    } else if (state.route === 'goods-detail') {
      $app.innerHTML = renderGoodsDetail(productId);
      initGoodsDetailPage(productId);
    } else if (state.route === 'support') {
      $app.innerHTML = renderSupport();
      initSupportPage();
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

    // Shop category tabs (scoped strictly to All Products page)
    const catBtn = t.closest('[data-cat]');
    if (catBtn && state.route === 'products') {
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

    // Review detail lightbox open & navigation
    const reviewNavBtn = t.closest('[data-review-nav]');
    if (reviewNavBtn && activeReviewModal) {
      const delta = Number(reviewNavBtn.dataset.reviewNav || 0);
      openReviewModal(activeReviewModal.list, activeReviewModal.index + delta);
      return;
    }
    const reviewCard = t.closest('[data-review-open]');
    if (reviewCard) {
      openReviewFromKey(reviewCard.dataset.reviewOpen);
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
        <a href="#goods" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>OFFICIAL GOODS · 왈이 공식 굿즈</a>
        <a href="#product/first-bite" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>FIRST BITE · 퍼스트 바이트 상세</a>
        <a href="#about" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>ABOUT US · 브랜드 &amp; 왈이 스토리</a>
        <a href="#support" class="pill pill--cream" style="padding:13px;justify-content:flex-start;" data-close-modal>고객센터 / FAQ</a>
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
      return;
    }
    if (activeReviewModal && activeReviewModal.list.length > 1) {
      if (e.key === 'ArrowLeft') {
        openReviewModal(activeReviewModal.list, activeReviewModal.index - 1);
        return;
      }
      if (e.key === 'ArrowRight') {
        openReviewModal(activeReviewModal.list, activeReviewModal.index + 1);
        return;
      }
    }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement?.matches('[data-review-open]')) {
      e.preventDefault();
      openReviewFromKey(document.activeElement.dataset.reviewOpen);
    }
  });

  const $scrollTopBtn = document.getElementById('scrollTopBtn');
  const updateScrollTopBtn = () => {
    if (!$scrollTopBtn) return;
    $scrollTopBtn.classList.toggle('is-visible', window.scrollY > 240);
  };
  if ($scrollTopBtn) {
    $scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      $header.classList.toggle('is-scrolled', window.scrollY > 8);
      updateScrollTopBtn();
    },
    { passive: true }
  );

  document.addEventListener('change', (e) => {
    const sel = e.target.closest('#pdpSamplerOptionSelect');
    if (sel) {
      const nameEl = document.getElementById('pdpQtyOptionName');
      if (nameEl) nameEl.textContent = sel.value;
    }
  });

  window.addEventListener('hashchange', () => {
    renderApp({ animate: true });
    updateScrollTopBtn();
  });

  // Initial render
  renderCart();
  renderApp({ animate: false });
})();
