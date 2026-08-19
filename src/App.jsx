import { useEffect, useState } from 'react'
import './App.css'
import {
  announcementText,
  bilonaSteps,
  comparisonData,
  contactDetails,
  faqs,
  galleryItems,
  healthBenefits,
  labCertificates,
  navItems,
  recipes,
  reviews as initialReviewsData,
  siteMeta,
  trustHighlights,
} from './data/siteContent'
import { products } from './data/products'
import {
  checkPincodeServiceability,
  createOrder,
  getProducts,
  getReviews,
  submitReview,
} from './services/api'
import { useCart } from './hooks/useCart'

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const initialOrderState = {
  customerName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  payment: 'UPI',
  notes: '',
}

function App() {
  const [catalog, setCatalog] = useState(products)
  const [activeCategory, setActiveCategory] = useState('all')
  const [reviewsList, setReviewsList] = useState(initialReviewsData)
  
  // Navigation & Modals
  const [navMenuDrawerOpen, setNavMenuDrawerOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [labModalOpen, setLabModalOpen] = useState(false)
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [activeGalleryItem, setActiveGalleryItem] = useState(null)
  const [activeQuickView, setActiveQuickView] = useState(null)
  const [toastMessage, setToastMessage] = useState(null)

  // Interactive widgets state
  const [pincodeInput, setPincodeInput] = useState('')
  const [pincodeResult, setPincodeResult] = useState(null)
  const [pincodeChecking, setPincodeChecking] = useState(false)

  // Review submission state
  const [newReviewForm, setNewReviewForm] = useState({
    name: '',
    location: '',
    rating: 5,
    title: '',
    review: '',
    purchased: 'A2 Gir Cow Vedic Bilona Ghee (1 Litre)',
  })

  // Checkout & Orders
  const [orderForm, setOrderForm] = useState(initialOrderState)
  const [orderSubmitting, setOrderSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(null)
  const [couponInput, setCouponInput] = useState('')

  const cart = useCart()

  useEffect(() => {
    document.title = siteMeta.title
    getProducts().then((data) => setCatalog(data))
    getReviews().then((data) => setReviewsList(data))
  }, [])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 3200)
  }

  const handleAddToCart = (product, quantity = 1) => {
    cart.addItem(product, quantity)
    showToast(`Added ${quantity}x ${product.name} (${product.size}) to cart!`)
    setCartOpen(true)
  }

  const handleQuickBuy = (product) => {
    cart.addItem(product, 1)
    setCheckoutOpen(true)
  }

  const handlePincodeCheck = async (e) => {
    e.preventDefault()
    if (!pincodeInput) return
    setPincodeChecking(true)
    const result = await checkPincodeServiceability(pincodeInput)
    setPincodeResult(result)
    setPincodeChecking(false)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!newReviewForm.name || !newReviewForm.review) return
    const created = await submitReview(newReviewForm)
    setReviewsList((prev) => [created, ...prev])
    setReviewModalOpen(false)
    setNewReviewForm({
      name: '',
      location: '',
      rating: 5,
      title: '',
      review: '',
      purchased: 'A2 Gir Cow Vedic Bilona Ghee (1 Litre)',
    })
    showToast('Thank you! Your verified review has been published.')
  }

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault()
    setOrderSubmitting(true)
    const payload = {
      ...orderForm,
      items: cart.items,
      subtotal: cart.subtotal,
      discountAmount: cart.discountAmount,
      delivery: cart.delivery,
      total: cart.total,
    }
    const response = await createOrder(payload)
    setOrderPlaced(response)
    setOrderSubmitting(false)
  }

  const filteredProducts = catalog.filter((p) => {
    if (activeCategory === 'all') return true
    if (activeCategory === 'cow') return p.type === 'cow'
    if (activeCategory === 'buffalo') return p.type === 'buffalo'
    if (activeCategory === 'specialty') return p.type === 'specialty'
    return true
  })

  return (
    <div className="desi-swad-app">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="position-fixed top-0 start-50 translate-middle-x mt-4 z-3" style={{ zIndex: 1100 }}>
          <div className="bg-dark text-white px-4 py-3 rounded-pill shadow-lg d-flex align-items-center gap-3 border border-warning">
            <i className="bi bi-check-circle-fill text-warning fs-5"></i>
            <span className="fw-semibold small">{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Top Announcement Ticker */}
      <div className="announcement-bar text-center">
        <div className="container d-flex justify-content-center align-items-center gap-2">
          <span>{announcementText}</span>
          <a href="#shop">Order Fresh Batch →</a>
        </div>
      </div>

      {/* Main Clean Header with 3-Dot Menu */}
      <header className="site-header">
        <div className="container nav-container">
          <a href="#home" className="brand-logo">
            <div className="brand-emblem font-display">DS</div>
            <div className="brand-info">
              <span className="brand-name">DESI SWAD</span>
              <span className="brand-tagline">Shuddh Desi Ghee</span>
            </div>
          </a>

          {/* Header Action Buttons & 3-Dots Menu Trigger */}
          <div className="header-action-group">
            <a href={`tel:${contactDetails.phone}`} className="btn-outline-gold d-none d-sm-inline-flex">
              <i className="bi bi-telephone-fill text-gold"></i>
              <span>{contactDetails.phone}</span>
            </a>

            <button
              type="button"
              className="cart-btn-header"
              onClick={() => setCartOpen(true)}
              aria-label="View Cart"
            >
              <i className="bi bi-bag-check-fill text-gold fs-5"></i>
              <span>Cart</span>
              <span className="cart-badge">{cart.itemCount}</span>
            </button>

            {/* 3-Dots Menu Button */}
            <button
              type="button"
              className="menu-trigger-btn"
              onClick={() => setNavMenuDrawerOpen(true)}
              aria-label="Open navigation menu"
              title="Open Menu"
            >
              <span className="menu-dots-icon">•••</span>
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3-DOTS SLIDE-OUT NAVIGATION DRAWER */}
      {navMenuDrawerOpen && (
        <div className="nav-drawer-backdrop" onClick={() => setNavMenuDrawerOpen(false)}>
          <aside className="nav-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="nav-drawer-header">
              <div className="d-flex align-items-center gap-2">
                <div className="brand-emblem font-display" style={{ width: '38px', height: '38px', fontSize: '1.1rem' }}>DS</div>
                <div>
                  <strong className="d-block text-dark font-display" style={{ fontSize: '1.1rem' }}>DESI SWAD</strong>
                  <small className="text-muted">From Village Kitchen to Your Table</small>
                </div>
              </div>
              <button
                type="button"
                className="close-btn-round"
                onClick={() => setNavMenuDrawerOpen(false)}
                aria-label="Close menu"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="nav-drawer-body">
              <ul className="nav-drawer-menu">
                {navItems.map((item) => (
                  <li key={item.label} className="nav-drawer-item">
                    <a
                      href={item.href}
                      className="nav-drawer-link"
                      onClick={() => setNavMenuDrawerOpen(false)}
                    >
                      <i className={`bi ${item.icon}`}></i>
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-4 pt-3 border-top">
                <div className="p-3 bg-light rounded-3 mb-3 small text-secondary">
                  <div><strong>Village Address:</strong> {contactDetails.villageAddress}</div>
                  <div className="mt-1"><strong>FSSAI Lic:</strong> {contactDetails.fssaiNumber}</div>
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="button"
                    className="btn-gold w-100"
                    onClick={() => {
                      setNavMenuDrawerOpen(false)
                      setCheckoutOpen(true)
                    }}
                  >
                    <i className="bi bi-bag-check"></i> Order Fresh Batch Now
                  </button>
                  <a
                    href={contactDetails.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-green w-100 text-center"
                  >
                    <i className="bi bi-whatsapp"></i> Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <div className="nav-drawer-footer text-center small text-muted">
              <span>© 2026 Desi Swad. 100% Pure Vedic Ghee.</span>
            </div>
          </aside>
        </div>
      )}

      {/* HERO SECTION - Crisp, High Contrast & Clean Alignment */}
      <section id="home" className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            {/* Left Copy */}
            <div className="col-lg-6 mb-4 mb-lg-0">
              <div className="hero-pill-badge">
                <i className="bi bi-flower1"></i>
                <span>100% Traditional Vedic Bilona Method</span>
              </div>
              <h1 className="hero-title">
                From Our Village Kitchen,
                <span>To Your Family Table.</span>
              </h1>
              <p className="hero-description">
                100% pure A2 Vedic Bilona Ghee hand-churned in clay handis using traditional bi-directional wooden churners. Naturally golden, dense granular (danedar) texture, and intoxicating rural aroma.
              </p>

              <div className="hero-cta-group">
                <a href="#shop" className="btn-gold">
                  <i className="bi bi-bag-fill"></i>
                  <span>Order Fresh Batch</span>
                </a>
                <a href="#process" className="btn-outline-gold">
                  <i className="bi bi-play-circle-fill text-gold"></i>
                  <span>Explore Vedic Process</span>
                </a>
              </div>

              {/* Trust Strip */}
              <div className="hero-trust-strip">
                <div className="trust-item-mini">
                  <i className="bi bi-star-fill text-warning"></i>
                  <div>
                    <span>4.9 / 5.0 Rating</span>
                    <small>1,250+ Happy Families</small>
                  </div>
                </div>
                <div className="trust-item-mini">
                  <i className="bi bi-patch-check-fill text-success"></i>
                  <div>
                    <span>NABL Lab Tested</span>
                    <small>0% Palm Oil / Adulteration</small>
                  </div>
                </div>
                <div className="trust-item-mini">
                  <i className="bi bi-truck text-gold"></i>
                  <div>
                    <span>FREE Delivery</span>
                    <small>On Orders Above ₹999</small>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual - Branded Jar on Table */}
            <div className="col-lg-6">
              <div className="hero-visual-card">
                {/* Floating Badges */}
                <div className="hero-floating-badge badge-top-left">
                  <div className="badge-icon-box">
                    <i className="bi bi-award-fill"></i>
                  </div>
                  <div className="badge-text-box">
                    <strong>Handmade Bilona</strong>
                    <small>Cultured Curd Butter</small>
                  </div>
                </div>

                <div className="hero-floating-badge badge-bottom-right">
                  <div className="badge-icon-box" style={{ background: 'var(--forest-green-subtle)', color: 'var(--forest-green)' }}>
                    <i className="bi bi-shield-check"></i>
                  </div>
                  <div className="badge-text-box">
                    <strong>100% Purity Certified</strong>
                    <small>Packed in Glass Jars</small>
                  </div>
                </div>

                {/* Main Hero Photo Container */}
                <div className="hero-img-wrapper">
                  <img
                    src="/assets/hero_ghee_jar.jpg"
                    alt="Desi Swad Shuddh Desi Ghee jar on rustic wooden kitchen table with brass spoon and wheat"
                    className="hero-main-img"
                    loading="eager"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST HIGHLIGHTS BAR */}
      <section className="trust-section">
        <div className="container">
          <div className="row g-4">
            {trustHighlights.map((item) => (
              <div key={item.title} className="col-md-6 col-lg-3">
                <article className="trust-card-premium">
                  <div className="trust-icon-box">
                    <i className={`bi ${item.icon}`}></i>
                  </div>
                  <h3>{item.title}</h3>
                  <span className="trust-subtitle">{item.subtitle}</span>
                  <p>{item.description}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT CATALOG & STOREFRONT */}
      <section id="shop" className="shop-section">
        <div className="container text-center mb-5">
          <div className="section-badge">
            <i className="bi bi-stars"></i> Our Pure Collection
          </div>
          <h2 className="section-title">Traditional Handcrafted Desi Ghee</h2>
          <p className="section-subtitle">
            Pure A2 Gir Cow Vedic Bilona Ghee and Murrah Buffalo Ghee — freshly churned and sealed in protective glass jars.
          </p>
        </div>

        {/* Category Filters */}
        <div className="container">
          <div className="filter-pill-group">
            <button
              type="button"
              className={`filter-pill ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              All Varieties
            </button>
            <button
              type="button"
              className={`filter-pill ${activeCategory === 'cow' ? 'active' : ''}`}
              onClick={() => setActiveCategory('cow')}
            >
              A2 Gir Cow Bilona Ghee
            </button>
            <button
              type="button"
              className={`filter-pill ${activeCategory === 'buffalo' ? 'active' : ''}`}
              onClick={() => setActiveCategory('buffalo')}
            >
              Murrah Buffalo Ghee
            </button>
            <button
              type="button"
              className={`filter-pill ${activeCategory === 'specialty' ? 'active' : ''}`}
              onClick={() => setActiveCategory('specialty')}
            >
              Ayurvedic Brahmi Ghee
            </button>
          </div>

          {/* Products Grid */}
          <div className="row g-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="col-md-6 col-lg-4">
                <article className="product-card-modern">
                  <div className="product-card-top" onClick={() => setActiveQuickView(product)} style={{ cursor: 'pointer' }}>
                    <span className="product-badge-corner">{product.badge}</span>
                    <span className="product-discount-pill">{product.discount}</span>
                    <img
                      src={product.image}
                      alt={`${product.name} - ${product.size}`}
                      className="product-img"
                      loading="lazy"
                    />
                  </div>

                  <div className="product-body-content">
                    <div className="product-rating-row">
                      <div className="stars">
                        <i className="bi bi-star-fill"></i>
                        <i className="bi bi-star-fill"></i>
                        <i className="bi bi-star-fill"></i>
                        <i className="bi bi-star-fill"></i>
                        <i className="bi bi-star-fill"></i>
                      </div>
                      <span>{product.rating} ({product.reviewCount} reviews)</span>
                    </div>

                    <h3 className="product-title" onClick={() => setActiveQuickView(product)} style={{ cursor: 'pointer' }}>{product.name}</h3>
                    <span className="product-size-tag">{product.size} Glass Jar</span>

                    <p className="product-desc">{product.description}</p>

                    <ul className="product-features-list">
                      {product.highlights.slice(0, 3).map((feat, idx) => (
                        <li key={idx}>
                          <i className="bi bi-check-circle-fill"></i>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="product-price-box">
                      <span className="current-price">{priceFormatter.format(product.price)}</span>
                      <span className="original-price">{priceFormatter.format(product.originalPrice)}</span>
                      <span className="badge bg-success-subtle text-success fw-bold ms-auto">Save {priceFormatter.format(product.originalPrice - product.price)}</span>
                    </div>

                    <div className="stock-indicator">
                      <span className="stock-dot"></span>
                      <span>Only {product.stockLeft} jars left from yesterday&apos;s batch!</span>
                    </div>

                    <div className="product-btn-group">
                      <button
                        type="button"
                        className="btn-outline-gold w-100"
                        onClick={() => handleAddToCart(product)}
                      >
                        <i className="bi bi-cart-plus"></i> Add to Cart
                      </button>
                      <button
                        type="button"
                        className="btn-gold w-100"
                        onClick={() => handleQuickBuy(product)}
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VEDIC BILONA 6-STEP PROCESS - 100% Crisp Visibility */}
      <section id="process" className="process-section">
        <div className="container text-center mb-5">
          <div className="section-badge">
            <i className="bi bi-fire"></i> Ancient Vedic Wisdom
          </div>
          <h2 className="section-title">The 6-Step Vedic Bilona Churning Journey</h2>
          <p className="section-subtitle">
            Unlike commercial factories that boil industrial raw cream, we follow sacred Vedic methods by hand-churning whole cultured curd to create pure liquid gold.
          </p>
        </div>

        <div className="container">
          <div className="row g-4">
            {bilonaSteps.map((step) => (
              <div key={step.step} className="col-md-6 col-lg-4">
                <div className="process-step-card">
                  <span className="step-number-tag">{step.step}</span>
                  <div className="step-icon-wrapper">
                    <i className={`bi ${step.icon}`}></i>
                  </div>
                  <h3>{step.title}</h3>
                  <span className="step-tagline">{step.tagline}</span>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-5">
            <div className="p-4 bg-white rounded-4 shadow-sm border border-warning d-inline-block text-start" style={{ maxWidth: '850px' }}>
              <div className="d-flex align-items-center gap-3">
                <i className="bi bi-info-circle-fill text-gold fs-2 flex-shrink-0"></i>
                <p className="mb-0 text-dark small">
                  <strong>Did You Know?</strong> It takes approximately <strong>25 to 30 Litres</strong> of pure whole cow milk to produce just 1 single Litre of authentic Desi Swad Vedic Bilona Ghee!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPARISON MATRIX */}
      <section id="why-bilona" className="comparison-section">
        <div className="container text-center mb-5">
          <div className="section-badge">
            <i className="bi bi-check2-all"></i> Complete Transparency
          </div>
          <h2 className="section-title">Desi Swad Vedic Bilona vs Commercial Brands</h2>
          <p className="section-subtitle">
            Discover why families across India choose authentic hand-churned Vedic Bilona Ghee for their children and elders.
          </p>
        </div>

        <div className="container">
          <div className="table-comparison-wrapper table-responsive">
            <table className="table comparison-table align-middle">
              <thead>
                <tr>
                  <th scope="col" style={{ width: '22%' }}>Features</th>
                  <th scope="col" className="brand-col-header" style={{ width: '32%' }}>
                    <i className="bi bi-crown-fill crown-icon"></i> Desi Swad Bilona Ghee
                  </th>
                  <th scope="col" style={{ width: '23%' }}>Commercial Factory Ghee</th>
                  <th scope="col" style={{ width: '23%' }}>Vanaspati / Refined Oils</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, i) => (
                  <tr key={i}>
                    <td className="fw-bold text-dark">{row.feature}</td>
                    <td className="brand-col-body">
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-check-circle-fill text-success fs-5"></i>
                        <span>{row.desiSwad}</span>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-dash-circle text-warning fs-5"></i>
                        <span>{row.commercial}</span>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-x-circle-fill text-danger fs-5"></i>
                        <span>{row.vanaspati}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* HEALTH & AYURVEDIC BENEFITS */}
      <section id="benefits" className="benefits-section">
        <div className="container text-center mb-5">
          <div className="section-badge">
            <i className="bi bi-heart-pulse"></i> Ayurvedic Health Benefits
          </div>
          <h2 className="section-title">Why Ayurveda Calls Pure Ghee &ldquo;Amrit&rdquo;</h2>
          <p className="section-subtitle">
            Traditional Bilona Ghee balances Vata and Pitta doshas, nourishes all seven bodily tissues (Dhatus), and promotes longevity.
          </p>
        </div>

        <div className="container">
          <div className="row g-4">
            {healthBenefits.map((item) => (
              <div key={item.title} className="col-md-6 col-lg-4">
                <div className="benefit-card-box">
                  <div className="benefit-icon-circle">
                    <i className={`bi ${item.icon}`}></i>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LAB PURITY TEST CERTIFICATES */}
      <section id="purity" className="purity-section">
        <div className="container">
          <div className="row align-items-center mb-5">
            <div className="col-lg-8">
              <div className="section-badge" style={{ background: 'rgba(245, 207, 122, 0.2)', color: '#fce38a', borderColor: '#fce38a' }}>
                <i className="bi bi-shield-check"></i> NABL Certified Purity
              </div>
              <h2 className="section-title text-white">NABL Accredited Laboratory Testing</h2>
              <p className="section-subtitle text-white-50 ms-0">
                Every batch is strictly tested for fatty acid profiles, milk fat purity, and 0% mineral or palm oil adulteration.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end mt-4 mt-lg-0">
              <button
                type="button"
                className="btn-gold"
                onClick={() => setLabModalOpen(true)}
              >
                <i className="bi bi-file-earmark-check-fill"></i> View Lab Certificate
              </button>
            </div>
          </div>

          <div className="row g-3">
            {labCertificates.map((cert) => (
              <div key={cert.metric} className="col-md-6 col-lg-4">
                <div className="lab-metric-card">
                  <div className="lab-metric-title">{cert.metric}</div>
                  <div className="lab-metric-value">{cert.testResult}</div>
                  <div className="d-flex justify-content-between align-items-center mt-2">
                    <small className="text-white-50">Standard: {cert.standard}</small>
                    <span className="lab-metric-status">{cert.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-top border-white-50 d-flex flex-wrap align-items-center justify-content-between text-white-50 small">
            <span>FSSAI License Number: <strong>{contactDetails.fssaiNumber}</strong></span>
            <span>Tested under strict FSSAI & AGMARK quality benchmarks</span>
          </div>
        </div>
      </section>

      {/* VILLAGE & KITCHEN GALLERY */}
      <section id="gallery" className="py-5 bg-white border-top">
        <div className="container text-center mb-5">
          <div className="section-badge">
            <i className="bi bi-camera-fill"></i> Village &amp; Kitchen Glimpses
          </div>
          <h2 className="section-title">From Sacred Varanasi Pastures to Your Home</h2>
          <p className="section-subtitle">
            Authentic glimpses of our indigenous cows, village kitchens, and peaceful rural Varanasi life.
          </p>
        </div>

        <div className="container">
          <div className="row g-4">
            {galleryItems.map((item, idx) => (
              <div key={idx} className="col-md-6 col-lg-4">
                <div
                  className="gallery-card-item"
                  onClick={() => setActiveGalleryItem(item)}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                  />
                  <div className="gallery-overlay-badge">
                    <span className="cat-pill">{item.category}</span>
                    <strong>{item.title}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CULINARY DELIGHTS & RECIPES */}
      <section id="recipes" className="culinary-section">
        <div className="container text-center mb-5">
          <div className="section-badge">
            <i className="bi bi-cup-hot"></i> Culinary Delights
          </div>
          <h2 className="section-title">The Magic of Pure Desi Ghee in Your Kitchen</h2>
          <p className="section-subtitle">
            From sizzling dal tadka to warm flaky rotis and royal desserts, elevate everyday meals into wholesome feasts.
          </p>
        </div>

        <div className="container">
          <div className="row g-4 align-items-stretch">
            {/* Culinary Hero Image */}
            <div className="col-lg-6">
              <div className="culinary-hero-card">
                <img
                  src="/assets/culinary_ghee.jpg"
                  alt="Delicious Indian feast with hot roti topped with melting Desi Swad Ghee and bowl of dal tadka"
                  className="culinary-hero-img"
                  loading="lazy"
                />
                <div className="culinary-overlay">
                  <span className="badge bg-warning text-dark fw-bold mb-2">Authentic Rural Tadka</span>
                  <h3 className="text-white font-serif mb-2">Hot Phulkas Melting with Granular Ghee</h3>
                  <p className="text-white-50 small mb-0">The timeless aroma that brings the whole family together at the dining table.</p>
                </div>
              </div>
            </div>

            {/* Recipe List */}
            <div className="col-lg-6 d-flex flex-column justify-content-between">
              {recipes.map((rec) => (
                <div key={rec.title} className="recipe-item-card">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <span className="recipe-tag">{rec.tag}</span>
                      <h3>{rec.title}</h3>
                    </div>
                    <span className="badge bg-light text-dark border">{rec.time}</span>
                  </div>
                  <div className="recipe-meta-row">
                    <span><i className="bi bi-speedometer2"></i> {rec.difficulty}</span>
                    <span><i className="bi bi-fire"></i> High Smoke Point</span>
                  </div>
                  <p className="text-secondary small mb-0">{rec.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PINCODE & DELIVERY CHECKER */}
      <section className="py-5 bg-village-surface border-bottom border-top">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="pincode-card-widget text-center">
                <div className="d-inline-flex align-items-center gap-2 text-gold fw-bold mb-2">
                  <i className="bi bi-geo-alt-fill fs-5"></i>
                  <span>Direct Delivery From Village to Your Doorstep</span>
                </div>
                <h3 className="mb-2">Check Delivery &amp; COD Availability</h3>
                <p className="text-muted small mb-3">
                  Enter your 6-digit postal pincode to check estimated delivery timelines and Cash on Delivery service.
                </p>

                <form onSubmit={handlePincodeCheck} className="pincode-input-group justify-content-center">
                  <input
                    type="text"
                    maxLength="6"
                    placeholder="Enter 6-digit Pincode (e.g. 221208, 110001, 400001)"
                    className="pincode-input"
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                  />
                  <button type="submit" className="btn-gold" disabled={pincodeChecking}>
                    {pincodeChecking ? 'Checking...' : 'Check Pincode'}
                  </button>
                </form>

                {pincodeResult && (
                  <div className={`mt-3 p-3 rounded-3 text-start small border ${pincodeResult.serviceable ? 'bg-success-subtle border-success text-success-emphasis' : 'bg-danger-subtle border-danger text-danger-emphasis'}`}>
                    <div className="d-flex align-items-center gap-2 fw-bold mb-1">
                      <i className={`bi ${pincodeResult.serviceable ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}`}></i>
                      <span>{pincodeResult.message}</span>
                    </div>
                    {pincodeResult.serviceable && (
                      <div className="d-flex gap-4 mt-2 text-secondary">
                        <span><strong>Estimated Time:</strong> {pincodeResult.estimatedDays}</span>
                        <span><strong>COD:</strong> {pincodeResult.codAvailable ? 'Available' : 'Prepaid Only'}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VERIFIED CUSTOMER REVIEWS */}
      <section id="reviews" className="reviews-section">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-5">
            <div>
              <div className="section-badge">
                <i className="bi bi-chat-quote-fill"></i> Customer Experiences
              </div>
              <h2 className="section-title mb-0">Trusted by Families Across India</h2>
            </div>
            <div className="mt-3 mt-md-0">
              <button
                type="button"
                className="btn-outline-gold"
                onClick={() => setReviewModalOpen(true)}
              >
                <i className="bi bi-pencil-square"></i> Write a Review
              </button>
            </div>
          </div>

          <div className="row g-4">
            {reviewsList.map((item) => (
              <div key={item.id} className="col-md-6 col-lg-3">
                <article className="review-card-modern">
                  <div className="review-header">
                    <img src={item.avatar} alt={item.name} className="review-avatar" />
                    <div>
                      <div className="reviewer-name">{item.name}</div>
                      <div className="reviewer-location">{item.location}</div>
                    </div>
                    {item.verified && (
                      <span className="verified-badge" title="Verified Buyer">
                        <i className="bi bi-patch-check-fill"></i> Verified
                      </span>
                    )}
                  </div>

                  <div className="review-body">
                    <div className="review-stars">
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <i key={i} className="bi bi-star-fill"></i>
                      ))}
                    </div>
                    <h4 className="review-title">{item.title}</h4>
                    <p className="review-text">&ldquo;{item.review}&rdquo;</p>
                  </div>

                  <div className="review-purchased-tag">
                    <i className="bi bi-bag-check"></i> {item.purchased}
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VILLAGE STORY & LOCATION */}
      <section id="contact" className="story-section">
        <div className="container">
          <div className="row g-5 align-items-center">
            {/* Story Copy */}
            <div className="col-lg-6">
              <div className="section-badge">
                <i className="bi bi-house-heart-fill"></i> Our Village Roots
              </div>
              <h2 className="section-title">Pure Traditions from Raghunandan Nivaas, Varanasi</h2>
              <p className="text-secondary mb-3">
                Desi Swad originated from the family kitchen of Raghunandan Nivaas in village Charo, near the holy land of Varanasi. For us, making pure ghee is not just a business—it is a sacred seva and commitment to Indian heritage.
              </p>
              <p className="text-secondary mb-4">
                We craft each batch with the exact same purity and love that we feed our own children and grandparents. No shortcuts, no artificial essences, and zero adulteration.
              </p>

              <ul className="contact-info-list">
                <li>
                  <i className="bi bi-geo-alt-fill"></i>
                  <div>
                    <strong>Village Address:</strong>
                    <div>{contactDetails.villageAddress}</div>
                  </div>
                </li>
                <li>
                  <i className="bi bi-telephone-fill"></i>
                  <div>
                    <strong>Phone / WhatsApp:</strong>
                    <div>{contactDetails.phone}</div>
                  </div>
                </li>
                <li>
                  <i className="bi bi-envelope-fill"></i>
                  <div>
                    <strong>Email Support:</strong>
                    <div>{contactDetails.email}</div>
                  </div>
                </li>
              </ul>

              <div className="d-flex gap-3 mt-4">
                <a
                  href={contactDetails.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-gold"
                >
                  <i className="bi bi-map-fill"></i> View on Google Maps
                </a>
                <a
                  href={contactDetails.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-green"
                >
                  <i className="bi bi-whatsapp"></i> Chat on WhatsApp
                </a>
              </div>
            </div>

            {/* Google Map Card */}
            <div className="col-lg-6">
              <div className="village-map-card">
                <iframe
                  title="Desi Swad Village Location in Varanasi"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d57662.33842602758!2d82.78440529999999!3d25.503254599999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398e27c13289069d%3A0xe21cefebe846e492!2sPindra%2C%20Uttar%20Pradesh%20221206!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                  className="village-map-frame"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="faq-section">
        <div className="container">
          <div className="text-center mb-5">
            <div className="section-badge">
              <i className="bi bi-question-circle-fill"></i> Frequently Asked Questions
            </div>
            <h2 className="section-title">Everything You Need to Know</h2>
          </div>

          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="accordion faq-accordion" id="faqAccordion">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="accordion-item">
                    <h3 className="accordion-header" id={`heading-${idx}`}>
                      <button
                        className={`accordion-button ${idx !== 0 ? 'collapsed' : ''}`}
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#collapse-${idx}`}
                        aria-expanded={idx === 0 ? 'true' : 'false'}
                        aria-controls={`collapse-${idx}`}
                      >
                        {faq.q}
                      </button>
                    </h3>
                    <div
                      id={`collapse-${idx}`}
                      className={`accordion-collapse collapse ${idx === 0 ? 'show' : ''}`}
                      aria-labelledby={`heading-${idx}`}
                      data-bs-parent="#faqAccordion"
                    >
                      <div className="accordion-body">{faq.a}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="d-flex align-items-center gap-2 mb-2">
                <div className="brand-emblem font-display" style={{ width: '38px', height: '38px', fontSize: '1.1rem' }}>DS</div>
                <span className="footer-brand-title">DESI SWAD</span>
              </div>
              <p className="footer-tagline">&ldquo;From Our Village Kitchen to Your Table.&rdquo;</p>
              <p className="small text-muted mb-3">
                100% Pure Traditional Vedic Bilona Ghee. Handcrafted in small batches and delivered safely in protective glass jars across India.
              </p>
              <div className="d-flex gap-2">
                <a href={contactDetails.whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-outline-warning btn-sm rounded-circle p-2" aria-label="WhatsApp">
                  <i className="bi bi-whatsapp"></i>
                </a>
                <a href={`tel:${contactDetails.phone}`} className="btn btn-outline-warning btn-sm rounded-circle p-2" aria-label="Call Us">
                  <i className="bi bi-telephone"></i>
                </a>
                <a href={`mailto:${contactDetails.email}`} className="btn btn-outline-warning btn-sm rounded-circle p-2" aria-label="Email Us">
                  <i className="bi bi-envelope"></i>
                </a>
              </div>
            </div>

            <div className="col-6 col-lg-2">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                {navItems.map((item) => (
                  <li key={item.label}>
                    <a href={item.href}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-6 col-lg-3">
              <h4 className="footer-heading">Our Varieties</h4>
              <ul className="footer-links">
                <li><a href="#shop">A2 Gir Cow Bilona Ghee (250ml)</a></li>
                <li><a href="#shop">A2 Gir Cow Bilona Ghee (500ml)</a></li>
                <li><a href="#shop">A2 Gir Cow Bilona Ghee (1 Litre)</a></li>
                <li><a href="#shop">Murrah Buffalo Ghee (1 Litre)</a></li>
                <li><a href="#shop">Ayurvedic Brahmi Ghee</a></li>
              </ul>
            </div>

            <div className="col-lg-3">
              <h4 className="footer-heading">Village Contact</h4>
              <p className="small text-muted mb-2">
                <i className="bi bi-geo-alt text-warning me-2"></i>
                {contactDetails.villageAddress}
              </p>
              <p className="small text-muted mb-2">
                <i className="bi bi-telephone text-warning me-2"></i>
                {contactDetails.phone}
              </p>
              <p className="small text-muted mb-3">
                <i className="bi bi-shield-check text-warning me-2"></i>
                FSSAI Lic: {contactDetails.fssaiNumber}
              </p>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span>© 2026 Desi Swad. All Rights Reserved. Crafted with love &amp; purity.</span>
            <span>100% Secure Payment: UPI / Google Pay / Cards / Cash on Delivery</span>
          </div>
        </div>
      </footer>

      {/* FLOATING ACTION BUTTONS */}
      <div className="floating-actions-container">
        <a
          href={contactDetails.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="float-btn float-whatsapp"
          aria-label="Order on WhatsApp"
          title="Order on WhatsApp"
        >
          <i className="bi bi-whatsapp"></i>
        </a>

        <button
          type="button"
          className="float-btn float-cart"
          onClick={() => setCartOpen(true)}
          aria-label="Open Cart"
          title="View Shopping Cart"
        >
          <i className="bi bi-bag-check-fill text-gold"></i>
          {cart.itemCount > 0 && (
            <span className="float-cart-badge">{cart.itemCount}</span>
          )}
        </button>
      </div>

      {/* SLIDE-OVER CART DRAWER */}
      {cartOpen && (
        <div className="cart-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header-top">
              <h3>Shopping Cart ({cart.itemCount})</h3>
              <button
                type="button"
                className="close-btn-round"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {/* Free Shipping Tracker */}
            <div className="free-shipping-tracker">
              <div className="d-flex justify-content-between align-items-center">
                <span>
                  {cart.isFreeDelivery ? (
                    <strong className="text-success"><i className="bi bi-check-circle-fill"></i> You unlocked FREE Delivery!</strong>
                  ) : (
                    <span>Add <strong>{priceFormatter.format(cart.amountNeededForFreeDelivery)}</strong> more for FREE delivery!</span>
                  )}
                </span>
                <span className="fw-bold">{priceFormatter.format(cart.subtotal)} / ₹999</span>
              </div>
              <div className="free-shipping-progress">
                <div
                  className="free-shipping-fill"
                  style={{ width: `${Math.min(100, (cart.subtotal / cart.freeDeliveryThreshold) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Cart Items */}
            <div className="cart-items-scrollable">
              {cart.items.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-bag-x text-muted" style={{ fontSize: '3.5rem' }}></i>
                  <h4 className="mt-3">Your cart is empty</h4>
                  <p className="text-muted small">Add our freshly churned Vedic Bilona Ghee to your cart.</p>
                  <button
                    type="button"
                    className="btn-gold mt-2"
                    onClick={() => setCartOpen(false)}
                  >
                    Shop Ghee
                  </button>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div key={item.id} className="cart-item-row">
                    <img src={item.image} alt={item.name} className="cart-item-img" />
                    <div className="cart-item-details">
                      <div className="cart-item-title">{item.name}</div>
                      <div className="cart-item-size">{item.size} Glass Jar</div>
                      <div className="cart-item-price">{priceFormatter.format(item.price)}</div>

                      <div className="d-flex align-items-center justify-content-between mt-2">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => cart.updateQuantity(item.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="qty-display">{item.quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => cart.updateQuantity(item.id, 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn btn-sm text-danger"
                          onClick={() => cart.removeItem(item.id)}
                          aria-label="Remove item"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer Summary */}
            {cart.items.length > 0 && (
              <div className="cart-footer-bottom">
                {/* Coupon Code Input */}
                <div className="coupon-input-group">
                  <input
                    type="text"
                    placeholder="Coupon Code (DESI10)"
                    className="coupon-input"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-dark btn-sm px-3"
                    onClick={() => cart.applyPromo(couponInput)}
                  >
                    Apply
                  </button>
                </div>

                {cart.promoSuccess && (
                  <div className="text-success small fw-bold mb-2">
                    <i className="bi bi-check-circle-fill"></i> {cart.promoSuccess}
                  </div>
                )}
                {cart.promoError && (
                  <div className="text-danger small fw-bold mb-2">
                    <i className="bi bi-exclamation-triangle-fill"></i> {cart.promoError}
                  </div>
                )}

                <div className="cart-summary-line">
                  <span>Subtotal</span>
                  <span>{priceFormatter.format(cart.subtotal)}</span>
                </div>

                {cart.discountAmount > 0 && (
                  <div className="cart-summary-line text-success">
                    <span>Coupon Discount ({cart.promoCode})</span>
                    <span>−{priceFormatter.format(cart.discountAmount)}</span>
                  </div>
                )}

                <div className="cart-summary-line">
                  <span>Home Delivery</span>
                  <span>{cart.isFreeDelivery ? <strong className="text-success">FREE</strong> : priceFormatter.format(cart.delivery)}</span>
                </div>

                <div className="cart-summary-line grand-total">
                  <span>Total Amount</span>
                  <span>{priceFormatter.format(cart.total)}</span>
                </div>

                {cart.totalSavings > 0 && (
                  <div className="badge bg-success-subtle text-success w-100 py-2 mb-3">
                    🎉 You saved a total of {priceFormatter.format(cart.totalSavings)} on this order!
                  </div>
                )}

                <button
                  type="button"
                  className="btn-gold w-100"
                  onClick={() => {
                    setCartOpen(false)
                    setCheckoutOpen(true)
                  }}
                >
                  Proceed to Checkout ({priceFormatter.format(cart.total)})
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* CHECKOUT MODAL */}
      {checkoutOpen && (
        <div className="modal-backdrop-custom" onClick={() => setCheckoutOpen(false)}>
          <div className="checkout-modal-panel p-4" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
              <div>
                <span className="badge bg-warning-subtle text-warning-emphasis fw-bold text-uppercase">Direct Dispatch From Village</span>
                <h3 className="mb-0 mt-1">Complete Your Order</h3>
              </div>
              <button
                type="button"
                className="close-btn-round"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {orderPlaced ? (
              <div className="text-center py-5">
                <div className="display-1 text-success mb-3">
                  <i className="bi bi-check-circle-fill"></i>
                </div>
                <h2 className="mb-2">Order Confirmed Successfully!</h2>
                <p className="lead text-secondary mb-4">
                  Thank you <strong>{orderPlaced.customerName}</strong>! Your fresh Vedic Bilona Ghee is being carefully packed in protected glass jars.
                </p>
                <div className="p-4 bg-light rounded-4 d-inline-block text-start border mb-4" style={{ maxWidth: '520px', width: '100%' }}>
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted">Order ID:</span>
                    <strong>{orderPlaced.id}</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted">Payment Mode:</span>
                    <strong>{orderPlaced.payment}</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted">Estimated Delivery:</span>
                    <strong>{orderPlaced.estimatedDelivery}</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1">
                    <span className="text-muted">Total Amount:</span>
                    <strong className="text-gold fs-5">{priceFormatter.format(orderPlaced.total)}</strong>
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    className="btn-gold"
                    onClick={() => {
                      setCheckoutOpen(false)
                      setOrderPlaced(null)
                      cart.clearCart()
                    }}
                  >
                    Return to Homepage
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit}>
                <div className="row g-4">
                  {/* Shipping Details */}
                  <div className="col-lg-7">
                    <h4 className="fw-bold mb-3 fs-5 text-dark"><i className="bi bi-truck text-gold"></i> Delivery Address</h4>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label small fw-bold">Full Name *</label>
                        <input
                          type="text"
                          required
                          className="form-control"
                          placeholder="e.g. Rahul Sharma"
                          value={orderForm.customerName}
                          onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-bold">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          className="form-control"
                          placeholder="10-digit mobile number"
                          value={orderForm.phone}
                          onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-bold">Email Address *</label>
                        <input
                          type="email"
                          required
                          className="form-control"
                          placeholder="name@example.com"
                          value={orderForm.email}
                          onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-bold">House / Street / Landmark *</label>
                        <textarea
                          rows="2"
                          required
                          className="form-control"
                          placeholder="House number, street/locality, nearby landmark"
                          value={orderForm.address}
                          onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
                        ></textarea>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-bold">City / Town *</label>
                        <input
                          type="text"
                          required
                          className="form-control"
                          placeholder="City"
                          value={orderForm.city}
                          onChange={(e) => setOrderForm({ ...orderForm, city: e.target.value })}
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-bold">State *</label>
                        <input
                          type="text"
                          required
                          className="form-control"
                          placeholder="State"
                          value={orderForm.state}
                          onChange={(e) => setOrderForm({ ...orderForm, state: e.target.value })}
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-bold">Postal Pincode *</label>
                        <input
                          type="text"
                          required
                          maxLength="6"
                          className="form-control"
                          placeholder="6-digit pincode"
                          value={orderForm.pinCode}
                          onChange={(e) => setOrderForm({ ...orderForm, pinCode: e.target.value.replace(/\D/g, '') })}
                        />
                      </div>
                    </div>

                    <h4 className="fw-bold mt-4 mb-2 fs-5 text-dark"><i className="bi bi-credit-card text-gold"></i> Payment Method</h4>
                    <div className="payment-method-selector">
                      <div
                        className={`payment-card-opt ${orderForm.payment === 'UPI' ? 'selected' : ''}`}
                        onClick={() => setOrderForm({ ...orderForm, payment: 'UPI' })}
                      >
                        <i className="bi bi-qr-code text-gold fs-4 d-block mb-1"></i>
                        <strong>Instant UPI</strong>
                        <small className="d-block text-muted">GPay, PhonePe, Paytm</small>
                      </div>

                      <div
                        className={`payment-card-opt ${orderForm.payment === 'Card' ? 'selected' : ''}`}
                        onClick={() => setOrderForm({ ...orderForm, payment: 'Card' })}
                      >
                        <i className="bi bi-credit-card-2-front text-gold fs-4 d-block mb-1"></i>
                        <strong>Cards / NetBanking</strong>
                        <small className="d-block text-muted">Debit/Credit Cards</small>
                      </div>

                      <div
                        className={`payment-card-opt ${orderForm.payment === 'COD' ? 'selected' : ''}`}
                        onClick={() => setOrderForm({ ...orderForm, payment: 'COD' })}
                      >
                        <i className="bi bi-cash-stack text-gold fs-4 d-block mb-1"></i>
                        <strong>Cash on Delivery</strong>
                        <small className="d-block text-muted">Pay at Doorstep</small>
                      </div>
                    </div>

                    {orderForm.payment === 'UPI' && (
                      <div className="upi-qr-box">
                        <p className="small text-muted mb-2">Scan with any UPI App (Google Pay, PhonePe, Paytm)</p>
                        <div className="d-inline-block p-2 bg-white rounded border shadow-sm mb-2">
                          <img
                            src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=upi://pay?pa=9956129557@upi%26pn=DesiSwad%26cu=INR"
                            alt="UPI QR Code for Desi Swad"
                            style={{ width: '130px', height: '130px' }}
                          />
                        </div>
                        <div className="fw-bold text-dark small">UPI ID: <span className="text-primary">9956129557@upi</span></div>
                      </div>
                    )}
                  </div>

                  {/* Order Summary Column */}
                  <div className="col-lg-5">
                    <div className="p-4 bg-light rounded-4 border">
                      <h4 className="fw-bold fs-5 text-dark mb-3">Order Summary</h4>

                      <div className="mb-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                        {cart.items.map((it) => (
                          <div key={it.id} className="d-flex justify-content-between align-items-center py-2 border-bottom text-secondary small">
                            <span>{it.quantity}x {it.name} ({it.size})</span>
                            <strong className="text-dark">{priceFormatter.format(it.price * it.quantity)}</strong>
                          </div>
                        ))}
                      </div>

                      <div className="d-flex justify-content-between py-1 small">
                        <span>Subtotal:</span>
                        <strong>{priceFormatter.format(cart.subtotal)}</strong>
                      </div>

                      {cart.discountAmount > 0 && (
                        <div className="d-flex justify-content-between py-1 small text-success">
                          <span>Coupon Discount:</span>
                          <strong>−{priceFormatter.format(cart.discountAmount)}</strong>
                        </div>
                      )}

                      <div className="d-flex justify-content-between py-1 small">
                        <span>Delivery Charges:</span>
                        <strong>{cart.isFreeDelivery ? <span className="text-success">FREE</span> : priceFormatter.format(cart.delivery)}</strong>
                      </div>

                      <div className="d-flex justify-content-between pt-3 border-top mt-2 fs-5 fw-bold text-dark">
                        <span>Total Payable:</span>
                        <span className="text-gold">{priceFormatter.format(cart.total)}</span>
                      </div>

                      <button
                        type="submit"
                        className="btn-gold w-100 mt-4 py-3 fs-6"
                        disabled={cart.items.length === 0 || orderSubmitting}
                      >
                        {orderSubmitting ? 'Placing Order...' : `Confirm Order (${priceFormatter.format(cart.total)})`}
                      </button>

                      <div className="text-center mt-3 text-muted small">
                        <i className="bi bi-shield-lock-fill text-success"></i> 100% Purity &amp; Transit Safety Guarantee
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* QUICK VIEW PRODUCT MODAL */}
      {activeQuickView && (
        <div className="modal-backdrop-custom" onClick={() => setActiveQuickView(null)}>
          <div className="checkout-modal-panel p-4" style={{ maxWidth: '650px' }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <div>
                <span className="badge bg-warning text-dark fw-bold">{activeQuickView.badge}</span>
                <h3 className="mb-0 mt-1">{activeQuickView.name}</h3>
              </div>
              <button
                type="button"
                className="close-btn-round"
                onClick={() => setActiveQuickView(null)}
                aria-label="Close modal"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="row g-3 align-items-center">
              <div className="col-sm-5 text-center p-3 bg-light rounded-4">
                <img
                  src={activeQuickView.image}
                  alt={activeQuickView.name}
                  style={{ maxHeight: '200px', objectFit: 'contain' }}
                />
              </div>
              <div className="col-sm-7">
                <div className="text-muted small mb-1">Batch No: <strong>{activeQuickView.batchNo}</strong> | Shelf Life: <strong>{activeQuickView.shelfLife}</strong></div>
                <div className="fs-4 fw-bold text-dark mb-2">
                  {priceFormatter.format(activeQuickView.price)} <small className="text-muted text-decoration-line-through fs-6">{priceFormatter.format(activeQuickView.originalPrice)}</small>
                </div>
                <p className="text-secondary small mb-3">{activeQuickView.description}</p>
                
                <h6 className="fw-bold small text-dark mb-2">Highlights:</h6>
                <ul className="small text-secondary ps-3 mb-3">
                  {activeQuickView.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="btn-gold w-100"
                  onClick={() => {
                    handleAddToCart(activeQuickView)
                    setActiveQuickView(null)
                  }}
                >
                  <i className="bi bi-cart-plus"></i> Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB CERTIFICATE REPORT MODAL */}
      {labModalOpen && (
        <div className="modal-backdrop-custom" onClick={() => setLabModalOpen(false)}>
          <div className="checkout-modal-panel p-4" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <div>
                <span className="badge bg-success text-white">NABL Certified Laboratory Report</span>
                <h3 className="mb-0 mt-1">Official Batch Quality &amp; Purity Analysis</h3>
              </div>
              <button
                type="button"
                className="close-btn-round"
                onClick={() => setLabModalOpen(false)}
                aria-label="Close modal"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="table-responsive">
              <table className="table table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Test Parameter</th>
                    <th>FSSAI Standard</th>
                    <th>Desi Swad Result</th>
                    <th>Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {labCertificates.map((c, i) => (
                    <tr key={i}>
                      <td className="fw-bold">{c.metric}</td>
                      <td>{c.standard}</td>
                      <td className="text-success fw-bold">{c.testResult}</td>
                      <td><span className="badge bg-success">{c.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-light rounded text-secondary small mt-3">
              <strong>Verdict:</strong> Desi Swad Vedic Bilona Ghee contains 100% pure milk fat. Zero presence of mineral oil, palm oil, vanaspati, or artificial preservatives detected.
            </div>

            <div className="text-end mt-3">
              <button
                type="button"
                className="btn-gold"
                onClick={() => {
                  showToast('Lab Report PDF downloaded successfully!')
                  setLabModalOpen(false)
                }}
              >
                <i className="bi bi-download"></i> Download Full Certificate (PDF)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WRITE A REVIEW MODAL */}
      {reviewModalOpen && (
        <div className="modal-backdrop-custom" onClick={() => setReviewModalOpen(false)}>
          <div className="checkout-modal-panel p-4" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h3 className="mb-0">Share Your Experience</h3>
              <button
                type="button"
                className="close-btn-round"
                onClick={() => setReviewModalOpen(false)}
                aria-label="Close modal"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleReviewSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-bold">Your Name *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. Priya Mukherjee"
                  value={newReviewForm.name}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, name: e.target.value })}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">City / Location *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. Varanasi, Mumbai, New Delhi, Lucknow"
                  value={newReviewForm.location}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, location: e.target.value })}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Rating *</label>
                <select
                  className="form-select"
                  value={newReviewForm.rating}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, rating: Number(e.target.value) })}
                >
                  <option value="5">★★★★★ (5 Stars - Exceptional Taste &amp; Aroma)</option>
                  <option value="4">★★★★☆ (4 Stars - Very Good)</option>
                  <option value="3">★★★☆☆ (3 Stars - Good)</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Review Title *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. Authentic nutty aroma, pure homemade goodness!"
                  value={newReviewForm.title}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, title: e.target.value })}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Your Feedback *</label>
                <textarea
                  rows="3"
                  required
                  className="form-control"
                  placeholder="Tell us about the aroma, taste, granular texture, and packaging..."
                  value={newReviewForm.review}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, review: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="btn-gold w-100">
                Publish Verified Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* GALLERY LIGHTBOX MODAL */}
      {activeGalleryItem && (
        <div className="modal-backdrop-custom" onClick={() => setActiveGalleryItem(null)}>
          <div className="position-relative text-center" style={{ maxWidth: '900px', width: '92vw' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="close-btn-round position-absolute top-0 end-0 m-3 z-3"
              onClick={() => setActiveGalleryItem(null)}
              aria-label="Close lightbox"
            >
              <i className="bi bi-x-lg"></i>
            </button>
            <img
              src={activeGalleryItem.image}
              alt={activeGalleryItem.title}
              className="img-fluid rounded-4 shadow-lg"
              style={{ maxHeight: '80vh', objectFit: 'contain' }}
            />
            <div className="mt-3 p-2 bg-dark bg-opacity-75 text-white rounded-pill d-inline-block px-4">
              <span className="badge bg-warning text-dark me-2">{activeGalleryItem.category}</span>
              <strong className="fs-6">{activeGalleryItem.title}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
