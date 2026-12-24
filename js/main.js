/*!
 * IMM Food Innovators LLP — main.js v4.0
 * Global UI Features: Sticky Header, Scroll Progress, Mobile Menu,
 * Hero Banner Slider, Modal Dialog Controller, FAQ Accordion, Contact Form Submission.
 */

(function () {
  'use strict';

  /* ============================================================
     1. DYNAMIC COMPANY DATA BINDING
  ============================================================ */
  function syncCompanyData() {
    if (!window.companyData) return;
    const c = window.companyData;

    // Auto-update phone links with data attribute data-company-phone
    const phoneElems = document.querySelectorAll('[data-company-phone]');
    phoneElems.forEach(el => {
      if (el.tagName === 'A') {
        el.href = `tel:${c.phones[0].raw}`;
        el.textContent = c.phones[0].display;
      }
    });

    // Auto-update email links with data attribute data-company-email
    const emailElems = document.querySelectorAll('[data-company-email]');
    emailElems.forEach(el => {
      if (el.tagName === 'A') {
        el.href = `mailto:${c.email}`;
        el.textContent = c.email;
      }
    });
  }

  /* ============================================================
     2. HERO BANNER SLIDER
  ============================================================ */
  function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    const prevBtn = document.getElementById('heroPrevBtn');
    const nextBtn = document.getElementById('heroNextBtn');

    if (!slides.length) return;

    let currentSlide = 0;
    let slideInterval;

    function goToSlide(index) {
      slides.forEach(slide => slide.classList.remove('active'));
      dots.forEach(dot => dot.classList.remove('active'));

      currentSlide = (index + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      if (dots[currentSlide]) dots[currentSlide].classList.add('active');
    }

    function startAutoplay() {
      stopAutoplay();
      slideInterval = setInterval(() => {
        goToSlide(currentSlide + 1);
      }, 5000);
    }

    function stopAutoplay() {
      if (slideInterval) clearInterval(slideInterval);
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1);
        startAutoplay();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1);
        startAutoplay();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goToSlide(idx);
        startAutoplay();
      });
    });

    startAutoplay();
  }

  /* ============================================================
     3. MODAL DIALOG CONTROLLER (SPECS, QUOTE, CERTIFICATES)
  ============================================================ */
  let returnFocusTo = null; // what opened the window, so closing it returns there

  function getOrCreateModal() {
    let overlay = document.getElementById('modalOverlay');
    let body = document.getElementById('modalBody');
    let closeBtn = document.getElementById('modalClose');

    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.id = 'modalOverlay';
      overlay.innerHTML = `
        <div class="modal-container">
          <button class="modal-close" id="modalClose" aria-label="Close modal">✕</button>
          <div id="modalBody"></div>
        </div>
      `;
      document.body.appendChild(overlay);
      body = overlay.querySelector('#modalBody');
      closeBtn = overlay.querySelector('#modalClose');
    }

    if (closeBtn && !closeBtn.hasAttribute('data-bound')) {
      closeBtn.setAttribute('aria-label', 'Close');
      closeBtn.setAttribute('data-bound', 'true');
      closeBtn.addEventListener('click', closeModal);
    }

    if (overlay && !overlay.hasAttribute('data-bound')) {
      overlay.setAttribute('data-bound', 'true');
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
      });
    }

    return { overlay, body };
  }

  function openModal(contentHtml) {
    const { overlay, body } = getOrCreateModal();
    if (!overlay || !body) return;
    body.innerHTML = contentHtml;
    const container = overlay.querySelector('.modal-container');
    if (!overlay.classList.contains('active')) returnFocusTo = document.activeElement;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (container) {
      const heading = body.querySelector('h2, h3');
      container.setAttribute('role', 'dialog');
      container.setAttribute('aria-modal', 'true');
      container.setAttribute('aria-label', heading ? heading.textContent.trim() : 'Details');
      container.tabIndex = -1;
      container.focus({ preventScroll: true });
    }
  }

  function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    if (!overlay || !overlay.classList.contains('active')) return;
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    const container = overlay.querySelector('.modal-container');
    if (container) {
      container.classList.remove('cert-modal-box');
    }
    if (returnFocusTo && returnFocusTo.isConnected) returnFocusTo.focus({ preventScroll: true });
    returnFocusTo = null;
  }

  // Escape closes an open window, and Tab stays inside it
  document.addEventListener('keydown', (e) => {
    const overlay = document.getElementById('modalOverlay');
    if (!overlay || !overlay.classList.contains('active') || document.getElementById('certFullView')) return;
    if (e.key === 'Escape') return closeModal();
    if (e.key !== 'Tab') return;
    const stops = [...overlay.querySelectorAll('a[href], button, input, select, textarea')].filter(el => !el.disabled && el.tabIndex >= 0 && el.offsetParent);
    if (!stops.length) return;
    const first = stops[0], last = stops[stops.length - 1], at = document.activeElement;
    if (!overlay.contains(at) || (e.shiftKey ? at === first || !stops.includes(at) : at === last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });

  window.openModal = openModal;
  window.closeModal = closeModal;

  window.openQuoteModal = function (productName) {
    const products = window.productsData || [];
    const productOptionsHtml = products.map(p =>
      `<option value="${p.name}" ${p.name === productName ? 'selected' : ''}>${p.name}</option>`
    ).join('');

    openModal(`
      <div>
        <div class="section-badge">INQUIRE BULK PRODUCT</div>
        <h2 style="font-size: 1.8rem; margin: 1rem 0; color: var(--primary-dark);">Inquire Bulk Supply</h2>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Fill out the form below and our export sales manager will send specifications and pricing within 24 hours.</p>
        <form id="modalQuoteForm">
          <!-- Honeypot anti-spam field -->
          <input type="checkbox" name="botcheck" class="hidden" style="display: none !important;" tabindex="-1">
          <div class="form-group">
            <label>Selected Product *</label>
            <select name="product" required style="width: 100%; padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-light); font-family: inherit; font-size: 0.95rem;">
              <option value="" disabled ${!productName ? 'selected' : ''}>-- Select a Product --</option>
              ${productOptionsHtml}
            </select>
          </div>
          <div class="form-group">
            <label>Your Name / Company *</label>
            <input type="text" name="name" required placeholder="Full Name">
          </div>
          <div class="form-group">
            <label>Business Email *</label>
            <input type="email" name="email" required placeholder="email@company.com">
          </div>
          <div class="form-group">
            <label>Phone / WhatsApp *</label>
            <input type="tel" name="phone" required placeholder="+91 9876543210">
          </div>
          <div class="form-group">
            <label>Required Quantity (kg) & Destination</label>
            <textarea name="message" required placeholder="e.g. Need 500 kg for export to Dubai..."></textarea>
          </div>
          <button type="submit" class="btn-primary" style="width: 100%;">Submit Bulk Inquiry →</button>
          <p class="form-consent">By submitting, you agree to our <a href="privacy.html">Privacy Policy</a>.</p>
          <div id="modalQuoteSuccess" style="display:none; color: #0A2E1D; background: #ECFDF5; border: 1px solid #A7F3D0; padding: 1rem; border-radius: var(--radius-sm); margin-top: 1rem; font-weight: 600; text-align: center;">
            ✓ Thank you! Your inquiry has been sent to info@immfoodinnovators.in.
          </div>
        </form>
      </div>
    `);

    handleInquiryForm(document.getElementById('modalQuoteForm'), document.getElementById('modalQuoteSuccess'), 'Bulk Quote Request');
  };

  const certDetailsData = {
    'iso-22000': {
      title: 'ISO 22000:2018 Food Safety Management System Certificate',
      subtitle: 'Certified International Food Safety & Hygiene Standard',
      doc: 'images/certifications/iso_22000.webp'
    },
    'iso-9001': {
      title: 'ISO 9001:2015 Quality Management System Certificate',
      subtitle: 'Certified Quality Management & Production Process Standard',
      doc: 'images/certifications/iso_9001.webp'
    },
    'fssai': {
      title: 'FSSAI Central Food Safety License',
      subtitle: 'Central Licence No. 11525073000252 (Valid thru 17-09-2027) — Food Safety and Standards Authority of India',
      doc: 'images/certifications/fssai.webp?v=26.0'
    },
    'gmp': {
      title: 'GMP Good Manufacturing Practice Certificate',
      subtitle: 'Certified Sanitary Infrastructure & Batch Manufacturing Compliance',
      doc: 'images/certifications/GMP.webp'
    },
    'udyam': {
      title: 'Udyam MSME Registration Certificate',
      subtitle: 'Government of India Enterprise Registration — IMM Food Innovators LLP',
      doc: 'images/certifications/apeda_udyam.webp'
    },
    'msme': {
      title: 'Udyam MSME Registration Certificate',
      subtitle: 'Government of India Enterprise Registration — IMM Food Innovators LLP',
      doc: 'images/certifications/apeda_udyam.webp'
    },
    'haccp': {
      title: 'HACCP Hazard Analysis Critical Control Point',
      subtitle: 'International Hazard Analysis & Risk Control Compliance Standard',
      doc: 'images/certifications/haccp.webp'
    },
    'quality': {
      title: 'Quality Control & NABL Lab Verification',
      subtitle: 'Accredited NABL Batch Analysis on File (Shree ATR Lab Jalgaon — TC-14380)',
      doc: 'images/certifications/quality.webp'
    }
  };

  /* Full-size certificate view: stays inside the site (no file address, no new tab) and is view-only */
  window.openCertFull = function (src, title) {
    const existing = document.getElementById('certFullView');
    if (existing) existing.remove();
    const v = document.createElement('div');
    v.id = 'certFullView';
    v.className = 'cert-full-overlay';
    v.innerHTML = `
      <div class="cert-full-bar">
        <span class="cert-full-title"></span>
        <button type="button" class="cert-full-close" aria-label="Close full image">&#10005;</button>
      </div>
      <div class="cert-full-scroll">
        <div class="cert-full-wrap">
          <img class="cert-protected-img" draggable="false" alt="">
          <div class="cert-shield"></div>
        </div>
      </div>`;
    v.querySelector('.cert-full-title').textContent = title || 'Official Certification Document';
    const img = v.querySelector('img');
    img.alt = title || 'Certificate';
    img.src = src;
    const block = (e) => e.preventDefault();
    v.addEventListener('contextmenu', block);
    v.addEventListener('dragstart', block);
    const close = () => { v.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    v.querySelector('.cert-full-close').addEventListener('click', close);
    v.addEventListener('click', (e) => { if (e.target === v || e.target.classList.contains('cert-full-scroll')) close(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(v);
  };

  window.openCertModal = function (certKey, customName) {
    const key = (certKey || '').toLowerCase();
    const info = certDetailsData[key] || certDetailsData['iso-9001'];
    const docSrc = (typeof certKey === 'string' && certKey.includes('/')) ? certKey : (info ? info.doc : 'images/certifications/iso_9001.webp');
    const title = customName || (info ? info.title : 'Official Certification Document');
    const subtitle = info ? info.subtitle : 'IMM Food Innovators LLP Official Verified Document';

    openModal(`
      <div class="cert-modal-content" style="text-align: center; width: 100%; max-width: 480px; margin: 0 auto; padding: 0.15rem 0;">
        <div style="margin-bottom: 0.85rem; padding-right: 1.8rem; text-align: left;">
          <span style="display: inline-flex; align-items: center; gap: 5px; background: rgba(245, 158, 11, 0.12); color: #B45309; border: 1px solid rgba(245, 158, 11, 0.3); padding: 3px 10px; border-radius: 50px; font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px;">
            <i class="fa-solid fa-shield-halved" style="color: #D97706;"></i> Verified Compliance
          </span>
          <h3 style="font-size: 1.05rem; font-weight: 800; color: #0A2E1D; margin: 0 0 4px 0; line-height: 1.25;">${title}</h3>
          <p style="font-size: 0.76rem; color: #64748B; margin: 0; line-height: 1.35; font-weight: 500;">${subtitle}</p>
        </div>
        <div style="position: relative; background: #F8FAFC; border-radius: 12px; padding: 0.5rem; border: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.03);">
          <img class="cert-protected-img" draggable="false" oncontextmenu="return false" src="${docSrc}" alt="${title}" style="max-width: 100%; max-height: 65vh; width: auto; height: auto; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.12); object-fit: contain; display: block; margin: 0 auto;" onerror="this.onerror=null; this.src='images/certifications/iso_9001.webp';">
          <div class="cert-shield" oncontextmenu="return false" ondragstart="return false"></div>
        </div>
        <div style="margin-top: 0.7rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 0.72rem; color: #16A34A; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
            <i class="fa-solid fa-circle-check"></i> Authentic Scan on File
          </span>
          <button type="button" class="cert-full-btn" data-src="${docSrc}" data-title="${String(title).replace(/"/g, '&quot;')}" style="font-size: 0.72rem; color: var(--primary-color); font-weight: 700; background: none; border: 0; padding: 4px 2px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; font-family: inherit;">
            Open Full Image <i class="fa-solid fa-expand"></i>
          </button>
        </div>
      </div>
    `);

    // Add compact styling to modal container when viewing certificate
    const overlay = document.getElementById('modalOverlay');
    if (overlay) {
      const container = overlay.querySelector('.modal-container');
      if (container) {
        container.classList.add('cert-modal-box');
        if (!container.dataset.certGuard) {
          container.dataset.certGuard = '1';
          const guard = (e) => { if (container.classList.contains('cert-modal-box')) e.preventDefault(); };
          container.addEventListener('contextmenu', guard);
          container.addEventListener('dragstart', guard);
        }
        const fullBtn = container.querySelector('.cert-full-btn');
        if (fullBtn) fullBtn.addEventListener('click', () => window.openCertFull(fullBtn.dataset.src, fullBtn.dataset.title));
      }
    }
  };

  function initCertificates() {
    const certElements = document.querySelectorAll('.cert-card, [data-cert-key], [data-cert-src], .badge-cert-clickable');
    certElements.forEach(el => {
      el.removeEventListener('click', handleCertClick);
      el.addEventListener('click', handleCertClick);
      if (!el.matches('a, button') && (el.dataset.certKey || el.dataset.certSrc) && !el.hasAttribute('role')) {
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', 'View certificate: ' + (el.dataset.certName || el.textContent.trim()));
        el.tabIndex = 0;
        el.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          el.click();
        });
      }
    });
  }

  function handleCertClick(e) {
    const certKey = this.getAttribute('data-cert-key');
    const certSrc = this.getAttribute('data-cert-src');
    const certName = this.getAttribute('data-cert-name');
    if (certKey || certSrc) {
      e.preventDefault();
      if (window.openCertModal) {
        window.openCertModal(certKey || certSrc, certName);
      }
    }
  }

  /* ============================================================
     4. FAQ ACCORDION & CATEGORY FILTERING
  ============================================================ */
  function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    const categoryBtns = document.querySelectorAll('.faq-cat-btn');

    if (!faqItems.length) return;

    faqItems.forEach(item => {
      const header = item.querySelector('.faq-header');
      if (!header) return;

      header.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(i => {
          i.classList.remove('active');
          const btn = i.querySelector('.faq-header');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });

        if (!isActive) {
          item.classList.add('active');
          header.setAttribute('aria-expanded', 'true');
        }
      });
    });

    if (categoryBtns.length) {
      categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const selectedCat = btn.getAttribute('data-category');
          categoryBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');

          faqItems.forEach(item => {
            const itemCat = item.getAttribute('data-category');
            item.classList.remove('active');
            const header = item.querySelector('.faq-header');
            if (header) header.setAttribute('aria-expanded', 'false');

            if (selectedCat === 'all' || itemCat === selectedCat) {
              item.classList.remove('hidden');
            } else {
              item.classList.add('hidden');
            }
          });
        });
      });
    }
  }

  /* ============================================================
     5. SCROLL EFFECTS, STICKY HEADER & MOBILE DROPDOWN
  ============================================================ */
  function initScrollEffects() {
    const header = document.getElementById('header');
    const scrollProgress = document.getElementById('scroll-progress');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const dropdownItems = document.querySelectorAll('.nav-item.dropdown');

    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;

      if (scrollProgress) scrollProgress.style.width = scrollPercent + '%';

      if (header) {
        if (scrollTop > 50) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }
    });

    if (hamburger && navMenu) {
      const setMenu = (open) => {
        navMenu.classList.toggle('active', open);
        hamburger.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));
      };

      hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenu(!navMenu.classList.contains('active'));
      });

      // Close menu when tapping anywhere outside
      document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
          setMenu(false);
        }
      });

      // Close menu on Escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
          setMenu(false);
          hamburger.focus();
        }
      });

      const navLinks = navMenu.querySelectorAll('a');
      navLinks.forEach(l => {
        l.addEventListener('click', () => {
          if (l.parentElement.classList.contains('dropdown') && l.nextElementSibling && l.nextElementSibling.classList.contains('dropdown-menu')) {
            return;
          }
          setMenu(false);
        });
      });
    }

    dropdownItems.forEach(dp => {
      const link = dp.querySelector('.nav-link');
      if (link) {
        link.addEventListener('click', (e) => {
          if (window.innerWidth <= 768) {
            e.preventDefault();
            link.setAttribute('aria-expanded', String(dp.classList.toggle('mobile-open')));
          }
        });
      }
    });
  }

  /* ============================================================
     6. CONTACT FORM SUBMISSION HANDLER
  ============================================================ */
  function initContactForm() {
    handleInquiryForm(document.getElementById('contactForm'), document.getElementById('successMessage'), 'New Homepage B2B Inquiry');
    handleInquiryForm(document.getElementById('contactFormPage'), document.getElementById('contactPageSuccess'), 'New B2B Website Inquiry');
  }

  // Sends an inquiry. "Thank you" appears only when Web3Forms confirms it. If anything goes wrong,
  // the visitor keeps what they typed and can try again or use WhatsApp or email.
  function handleInquiryForm(form, box, subject) {
    if (!form || !box) return;
    const company = window.companyData || {};
    const button = form.querySelector('button[type="submit"]');
    const buttonText = button.textContent;
    const email = company.email || 'info@immfoodinnovators.in';
    const whatsapp = (text) => `https://wa.me/919114403000?text=${encodeURIComponent(text)}`;
    const link = (href, text, color) => `<a href="${href.replace(/[&"'<>]/g, (c) => '&#' + c.charCodeAt(0) + ';')}" target="_blank" rel="noopener noreferrer" style="display:inline-block; margin:10px 4px 0; background:${color}; color:#fff; padding:8px 16px; border-radius:50px; text-decoration:none; font-weight:700;">${text}</a>`;

    function show(sent, html) {
      box.innerHTML = html;
      box.style.color = sent ? '#0A2E1D' : '#7F1D1D';
      box.style.background = sent ? '#ECFDF5' : '#FEF2F2';
      box.style.borderColor = sent ? '#A7F3D0' : '#FCA5A5';
      box.style.display = 'block';
      box.setAttribute('role', sent ? 'status' : 'alert');
      box.tabIndex = -1;
      box.style.setProperty('outline', 'none', 'important'); // the box itself is the signal; a red frame looks like an error
      box.focus();
    }

    function showFailed(data) {
      const text = ['Hi IMM Food Innovators, I have an inquiry from your website.',
        data.product && `Product: ${data.product}`,
        data.order_volume && `Volume: ${data.order_volume}`,
        data.destination_port && `Destination: ${data.destination_port}`,
        data.message,
        [data.name, data.company].filter(Boolean).join(', ')].filter(Boolean).join('\n').slice(0, 1500);
      show(false, `Sorry, we could not confirm that your inquiry was sent. Everything you typed is still here, so please try again, or contact us directly:<br>${link(whatsapp(text), 'Send on WhatsApp', '#0A7D40')}${link(`mailto:${email}?subject=${encodeURIComponent('Website inquiry')}&body=${encodeURIComponent(text)}`, `Email ${email}`, '#0A2E1D')}`);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (button.disabled) return;
      const data = Object.fromEntries(new FormData(form).entries());
      box.style.display = 'none';
      // Hidden anti-spam field: people never see it, so a tick means a robot (or a browser that filled it by mistake)
      if (data.botcheck) { showFailed(data); return; }

      button.textContent = 'Sending...';
      button.disabled = true;
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), 20000);
      let sent = false;
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            access_key: company.web3formsKey || '4d0c3c98-6bd6-4751-88f0-353b9ad95f9c',
            subject: `${subject}: ${data.product || 'General'}`,
            from_name: 'IMM Food Innovators Website',
            ...data
          }),
          signal: stop.signal
        });
        const answer = await res.json();
        sent = res.ok && answer.success === true;
        if (!sent) console.error('Inquiry not accepted:', res.status, answer.message);
      } catch (err) {
        console.error('Inquiry not sent:', err);
      }
      clearTimeout(timer);
      button.textContent = buttonText;
      button.disabled = false;

      if (!sent) { showFailed(data); return; }
      form.reset();
      show(true, `✓ Thank you! Your inquiry has been sent to ${email}.<br>${link(whatsapp(`Hi IMM Food Innovators, I just submitted a website inquiry for ${data.product || 'products'}`), 'Also message Sales on WhatsApp', '#0A7D40')}`);
    });
  }

  function initContactPageQuerySubject() {
    const urlParams = new URLSearchParams(window.location.search);
    const subjectParam = urlParams.get('subject');
    if (!subjectParam) return;

    const inquirySelect = document.getElementById('contact_inquiry_type');
    const messageArea = document.getElementById('contact_message');

    if (subjectParam === 'PrivateLabel') {
      if (inquirySelect) inquirySelect.value = 'Private Label';
      if (messageArea && !messageArea.value) {
        messageArea.value = 'Inquiry: Private Label Packaging (100g to 1kg pouches/canisters). Please send wholesale pricing, custom pouch printing options, and minimum order quantities (MOQ).';
      }
    } else if (subjectParam === 'ExportQuote' || subjectParam === 'BulkExportQuote') {
      if (inquirySelect) inquirySelect.value = 'Export Inquiry';
      if (messageArea && !messageArea.value) {
        messageArea.value = 'Inquiry: Bulk Export Packaging (25kg/50kg HDPE bags) & Container Sea Shipping. Please send specification sheets and ocean freight quotes.';
      }
    } else if (subjectParam === 'ContractMfg') {
      if (inquirySelect) inquirySelect.value = 'Contract Mfg';
      if (messageArea && !messageArea.value) {
        messageArea.value = 'Inquiry: Third-Party Contract Manufacturing & Custom Mesh Size Milling (60-120 mesh) at Jalgaon plant up to 1,000 kg/shift.';
      }
    } else if (subjectParam === 'SampleKit') {
      if (inquirySelect) inquirySelect.value = 'Bulk Order';
      const volumeSelect = document.getElementById('contact_volume') || document.getElementById('index_volume');
      if (volumeSelect) volumeSelect.value = 'Paid B2B Sample Kit (500g-2kg)';
      if (messageArea && !messageArea.value) {
        messageArea.value = 'Inquiry: Requesting Paid B2B Sample Kit (500g-2kg trial sample pack) for laboratory QA testing & product formulation evaluation.';
      }
    }
  }

  /* ============================================================
     7. INITIALIZATION
  ============================================================ */
  window.addEventListener('DOMContentLoaded', () => {
    syncCompanyData();
    initHeroSlider();
    initCertificates();
    initFAQ();
    initContactForm();
    initContactPageQuerySubject();
    initScrollEffects();

    console.log('IMM Food Innovators v4.0 main.js loaded ✅');
  });

})();
