/* ==========================================================================
   BUDGET FOOD GUIDE — MAIN JAVASCRIPT
   Student: Nguyễn Thành Kiên · 105507742
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // 1. MOBILE NAVIGATION DRAWER & HAMBURGER
  // ------------------------------------------------------------------------
  const hamburgerBtn = document.querySelector('.hamburger-btn');
  const mobileDrawer = document.querySelector('.mobile-nav-drawer');
  const navOverlay = document.querySelector('.nav-overlay');

  if (hamburgerBtn && mobileDrawer && navOverlay) {
    const toggleMenu = () => {
      hamburgerBtn.classList.toggle('active');
      mobileDrawer.classList.toggle('open');
      navOverlay.classList.toggle('active');
      document.body.style.overflow = mobileDrawer.classList.contains('open') ? 'hidden' : '';
    };

    hamburgerBtn.addEventListener('click', toggleMenu);
    navOverlay.addEventListener('click', toggleMenu);

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        if (mobileDrawer.classList.contains('open')) toggleMenu();
      });
    });
  }

  // Highlight Active Link based on current page filename
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ------------------------------------------------------------------------
  // 2. SAVING TIPS — INTERACTIVE CAROUSEL
  // ------------------------------------------------------------------------
  const carouselSlides = document.querySelector('.carousel-slides');
  const slides = document.querySelectorAll('.carousel-slide');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  const dotsContainer = document.querySelector('.carousel-dots');

  if (carouselSlides && slides.length > 0) {
    let currentSlide = 0;

    // Create dot indicators dynamically if container exists
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      slides.forEach((_, index) => {
        const dot = document.createElement('span');
        dot.classList.add('dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
      });
    }

    const updateSlides = () => {
      carouselSlides.style.transform = `translateX(-${currentSlide * 100}%)`;
      const dots = document.querySelectorAll('.dot');
      dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
      });
    };

    const goToSlide = (index) => {
      currentSlide = (index + slides.length) % slides.length;
      updateSlides();
    };

    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    }

    // Auto-advance carousel every 5 seconds
    setInterval(() => {
      goToSlide(currentSlide + 1);
    }, 5000);
  }

  // ------------------------------------------------------------------------
  // 3. SAVING TIPS — BUDGET CALCULATOR WIDGET
  // ------------------------------------------------------------------------
  const mealsCountInput = document.getElementById('calc-meals');
  const avgCostInput = document.getElementById('calc-cost');
  const daysCountInput = document.getElementById('calc-days');
  const resultDisplay = document.getElementById('calc-total');

  if (mealsCountInput && avgCostInput && daysCountInput && resultDisplay) {
    const calculateBudget = () => {
      const meals = parseFloat(mealsCountInput.value) || 0;
      const cost = parseFloat(avgCostInput.value) || 0;
      const days = parseFloat(daysCountInput.value) || 0;
      const total = meals * cost * days;
      resultDisplay.textContent = total.toLocaleString('vi-VN') + ' ₫';
    };

    mealsCountInput.addEventListener('input', calculateBudget);
    avgCostInput.addEventListener('input', calculateBudget);
    daysCountInput.addEventListener('input', calculateBudget);
    calculateBudget();
  }

  // ------------------------------------------------------------------------
  // 4. RESTAURANT LIST — CATEGORY & SEARCH FILTER
  // ------------------------------------------------------------------------
  const filterTags = document.querySelectorAll('.filter-tags-row .tag');
  const restaurantItems = document.querySelectorAll('.restaurant-list-item');
  const searchInput = document.getElementById('restaurant-search');

  if (filterTags.length > 0 && restaurantItems.length > 0) {
    filterTags.forEach(tag => {
      tag.addEventListener('click', () => {
        filterTags.forEach(t => t.classList.remove('active'));
        tag.classList.add('active');

        const selectedCategory = tag.getAttribute('data-category');
        filterRestaurants(selectedCategory, searchInput ? searchInput.value : '');
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const activeTag = document.querySelector('.filter-tags-row .tag.active');
        const selectedCategory = activeTag ? activeTag.getAttribute('data-category') : 'all';
        filterRestaurants(selectedCategory, e.target.value);
      });
    }

    function filterRestaurants(category, query) {
      const searchTerm = query.toLowerCase().trim();

      restaurantItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category') || '';
        const itemTitle = item.querySelector('h3') ? item.querySelector('h3').textContent.toLowerCase() : '';
        const itemTags = item.textContent.toLowerCase();

        const matchesCategory = (category === 'all' || itemCategory.includes(category));
        const matchesSearch = (searchTerm === '' || itemTitle.includes(searchTerm) || itemTags.includes(searchTerm));

        if (matchesCategory && matchesSearch) {
          item.style.display = 'grid';
        } else {
          item.style.display = 'none';
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // 5. RESTAURANT DETAIL — LEAVE A REVIEW FORM SUBMISSION
  // ------------------------------------------------------------------------
  const reviewForm = document.getElementById('review-form');
  const formSuccessAlert = document.getElementById('form-success-alert');

  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('name').value;
      const rating = document.getElementById('rating').value;
      const comment = document.getElementById('comment').value;

      if (!name || !comment) {
        alert('Please fill in both Name and Review fields.');
        return;
      }

      if (formSuccessAlert) {
        formSuccessAlert.style.display = 'block';
        formSuccessAlert.innerHTML = `
          <strong>Thank you ${name}!</strong> Your rating of <strong>${rating}</strong> has been submitted successfully.
        `;
      } else {
        alert(`Thank you ${name}! Your rating of ${rating} stars has been submitted.`);
      }

      reviewForm.reset();
    });
  }
});
