document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     GLOBAL VARIABLES & STATE
     ========================================================================== */
  let cart = [];
  
  // Customizer State
  const customizerState = {
    dough: { value: 'traditional', color: '#e5b982', name: 'Traditional Butter Base', price: 4.50, credits: 1, desc: 'Classic recipe with high-fat French butter.' },
    filling: { value: 'none', color: 'transparent', name: '', price: 0.00, credits: 0 },
    glaze: { value: 'none', color: 'transparent', name: '', price: 0.00, credits: 0 },
    topping: { value: 'none', color: 'transparent', name: '', price: 0.00, credits: 0 }
  };

  // Dashboard Credits State
  let userDashboardCredits = 12;

  /* ==========================================================================
     DOM ELEMENTS
     ========================================================================== */
  // Header scrolled effect
  const mainHeader = document.getElementById('mainHeader');
  
  // Navigation & Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('navMenu');
  const cartToggleBtn = document.getElementById('cartToggleBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  
  // Cart container details
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartBadgeCount = document.getElementById('cartBadgeCount');
  const cartCountFooter = document.getElementById('cartCountFooter');
  const cartTotalFooter = document.getElementById('cartTotalFooter');
  const checkoutBtn = document.getElementById('checkoutBtn');
  
  // Checkout Modal
  const modalBackdrop = document.getElementById('modalBackdrop');
  const checkoutModal = document.getElementById('checkoutModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const checkoutSuccessMsg = document.getElementById('checkoutSuccessMsg');
  const successCreditsVal = document.getElementById('successCreditsVal');
  
  // Customizer Controls
  const customCroissantSVG = document.getElementById('customCroissantSVG');
  const layerFilling = document.getElementById('layerFilling');
  const layerGlaze = document.getElementById('layerGlaze');
  const layerTopping = document.getElementById('layerTopping');
  
  const customizerTitle = document.getElementById('customizerTitle');
  const customizerDesc = document.getElementById('customizerDesc');
  const customizerPrice = document.getElementById('customizerPrice');
  const customizerCredits = document.getElementById('customizerCredits');
  const addCustomToCartBtn = document.getElementById('addCustomToCartBtn');
  
  // Customizer Tile Containers
  const doughOptions = document.getElementById('doughOptions');
  const fillingOptions = document.getElementById('fillingOptions');
  const glazeOptions = document.getElementById('glazeOptions');
  const toppingOptions = document.getElementById('toppingOptions');

  // Interactive Slots
  const unboxingBoxContainer = document.getElementById('unboxingBoxContainer');
  const boxCoverFlap = document.getElementById('boxCoverFlap');
  const unboxedCroissant = document.getElementById('unboxedCroissant');
  const openBoxBtn = document.getElementById('openBoxBtn');
  
  const memberCard = document.getElementById('memberCard');
  const memberCardName = document.getElementById('memberCardName');
  const memberCardNameBack = document.getElementById('memberCardNameBack');
  const regNameInput = document.getElementById('regName');
  const regEmailInput = document.getElementById('regEmail');
  const regPlanSelect = document.getElementById('regPlan');
  const registrationForm = document.getElementById('registrationForm');
  
  const dashCreditsCount = document.getElementById('dashCreditsCount');
  const dashProfileName = document.getElementById('dashProfileName');
  const dashAvatar = document.getElementById('dashAvatar');

  /* ==========================================================================
     HEADER & GENERAL LAYOUT SCROLL
     ========================================================================== */
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  mobileMenuBtn.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    const icon = mobileMenuBtn.querySelector('i');
    if (navMenu.classList.contains('open')) {
      icon.className = 'fa-solid fa-xmark';
    } else {
      icon.className = 'fa-solid fa-bars';
    }
  });

  // Close mobile menu on click nav links
  const navLinks = navMenu.querySelectorAll('a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      mobileMenuBtn.querySelector('i').className = 'fa-solid fa-bars';
    });
  });

  /* ==========================================================================
     CART DRAWER OPEN/CLOSE & STATE MANAGEMENT
     ========================================================================== */
  function openCart() {
    cartDrawer.classList.add('open');
    cartBackdrop.classList.add('open');
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartBackdrop.classList.remove('open');
  }

  cartToggleBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);
  cartBackdrop.addEventListener('click', closeCart);

  // Cart operations
  function updateCartTotals() {
    let totalItems = 0;
    let totalPrice = 0;
    
    cart.forEach(item => {
      totalItems += item.qty;
      totalPrice += item.price * item.qty;
    });

    cartBadgeCount.innerText = totalItems;
    cartCountFooter.innerText = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
    cartTotalFooter.innerText = `$${totalPrice.toFixed(2)}`;

    // Pulse badge animation
    if (totalItems > 0) {
      cartBadgeCount.style.animation = 'none';
      setTimeout(() => {
        cartBadgeCount.style.animation = 'scale-up-pulse 0.4s ease-out';
      }, 10);
    }
  }

  function renderCart() {
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty-message">
          <div class="cart-empty-icon"><i class="fa-solid fa-basket-shopping"></i></div>
          <p>Your basket is currently empty.</p>
          <p style="font-size: 0.8rem;">Select a plan or customize a bake to begin.</p>
        </div>
      `;
      return;
    }

    cart.forEach(item => {
      const itemElement = document.createElement('div');
      itemElement.className = 'cart-item';
      
      let metaHTML = '';
      if (item.type === 'subscription') {
        metaHTML = `<span class="cart-item-meta"><i class="fa-solid fa-star"></i> Subscription Plan</span>`;
      } else if (item.type === 'custom') {
        metaHTML = `<span class="cart-item-meta"><i class="fa-solid fa-wand-magic-sparkles"></i> Custom Bake (${item.credits} Cr)</span>`;
      } else {
        metaHTML = `<span class="cart-item-meta"><i class="fa-solid fa-ticket"></i> Regular Bake (${item.credits} Cr)</span>`;
      }

      itemElement.innerHTML = `
        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-details">
          <span class="cart-item-title">${item.name}</span>
          ${metaHTML}
          <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
          <div class="cart-item-qty">
            <button class="qty-btn btn-minus" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
            <span style="font-size: 0.9rem; font-weight: 600;">${item.qty}</span>
            <button class="qty-btn btn-plus" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>
        <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;
      cartItemsContainer.appendChild(itemElement);
    });

    // Add listeners to item controls
    const plusButtons = cartItemsContainer.querySelectorAll('.btn-plus');
    const minusButtons = cartItemsContainer.querySelectorAll('.btn-minus');
    const removeButtons = cartItemsContainer.querySelectorAll('.cart-item-remove');

    plusButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        updateQty(id, 1);
      });
    });

    minusButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        updateQty(id, -1);
      });
    });

    removeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        removeItem(id);
      });
    });
  }

  function addToCart(item) {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    renderCart();
    updateCartTotals();
    openCart();
  }

  function updateQty(id, delta) {
    const item = cart.find(cartItem => cartItem.id === id);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        removeItem(id);
      } else {
        renderCart();
        updateCartTotals();
      }
    }
  }

  function removeItem(id) {
    cart = cart.filter(cartItem => cartItem.id !== id);
    renderCart();
    updateCartTotals();
  }

  // Adding menu pastries to cart
  const addPastryButtons = document.querySelectorAll('.add-item-btn');
  addPastryButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const price = parseFloat(btn.getAttribute('data-price'));
      const credits = parseFloat(btn.getAttribute('data-credits'));
      const image = btn.getAttribute('data-image');

      addToCart({
        id: id,
        name: name,
        price: price,
        credits: credits,
        image: image,
        type: 'pastry'
      });
    });
  });

  // Select membership plan action
  const selectPlanButtons = document.querySelectorAll('.select-plan-btn');
  selectPlanButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const planName = btn.getAttribute('data-plan');
      const price = parseFloat(btn.getAttribute('data-price'));
      const credits = parseInt(btn.getAttribute('data-credits'));
      
      // Auto-select in form dropdown
      regPlanSelect.value = planName;
      
      // Scroll to registration
      document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
      
      // Add visual border glow highlight to form card
      const formCard = document.querySelector('.register-form-card');
      formCard.style.boxShadow = '0 0 20px rgba(226, 149, 120, 0.4)';
      formCard.style.borderColor = 'var(--accent-rose)';
      setTimeout(() => {
        formCard.style.boxShadow = 'var(--shadow-lg)';
        formCard.style.borderColor = 'var(--glass-border)';
      }, 1500);
    });
  });

  /* ==========================================================================
     BAKE STUDIO (CUSTOMIZER) INTERACTION
     ========================================================================== */
  function updateCustomizerPreview() {
    // 1. Calculate price & credits
    const basePrice = customizerState.dough.price;
    const fillingPrice = customizerState.filling.price;
    const glazePrice = customizerState.glaze.price;
    const toppingPrice = customizerState.topping.price;
    const totalPrice = basePrice + fillingPrice + glazePrice + toppingPrice;

    const baseCredits = customizerState.dough.credits;
    const fillingCredits = customizerState.filling.credits;
    const glazeCredits = customizerState.glaze.credits;
    const toppingCredits = customizerState.topping.credits;
    const totalCredits = baseCredits + fillingCredits + glazeCredits + toppingCredits;

    // 2. Generate title and description
    let customTitle = `${customizerState.dough.name.split(' Base')[0]}`;
    let additions = [];
    if (customizerState.filling.value !== 'none') additions.push(customizerState.filling.name);
    if (customizerState.glaze.value !== 'none') additions.push(customizerState.glaze.name);
    if (customizerState.topping.value !== 'none') additions.push(customizerState.topping.name);
    
    let customDesc = '';
    if (additions.length > 0) {
      customDesc = `Filled with ${customizerState.filling.name || 'none'} and finished with ${customizerState.glaze.name || 'no'} glaze and ${customizerState.topping.name || 'no'} toppings.`;
    } else {
      customDesc = customizerState.dough.desc;
    }

    // 3. Update Text Content
    customizerTitle.innerText = customTitle;
    customizerDesc.innerText = customDesc;
    customizerPrice.innerText = `$${totalPrice.toFixed(2)}`;
    customizerCredits.innerHTML = `<i class="fa-solid fa-ticket"></i> ${totalCredits} ${totalCredits === 1 ? 'Credit' : 'Credits'}`;

    // 4. Update SVG Colors
    // Croissant dough base fill color
    customCroissantSVG.style.color = customizerState.dough.color;

    // Filling glow layer
    if (customizerState.filling.value !== 'none') {
      layerFilling.classList.add('active');
      const glowPath = layerFilling.querySelector('path');
      glowPath.setAttribute('stroke', customizerState.filling.color);
    } else {
      layerFilling.classList.remove('active');
    }

    // Glaze drips layer
    if (customizerState.glaze.value !== 'none') {
      layerGlaze.classList.add('active');
      const glazePath = layerGlaze.querySelector('path');
      glazePath.setAttribute('stroke', customizerState.glaze.color);
    } else {
      layerGlaze.classList.remove('active');
    }

    // Toppings layer
    if (customizerState.topping.value !== 'none') {
      layerTopping.classList.add('active');
      const items = layerTopping.querySelectorAll('circle, rect');
      items.forEach(el => el.setAttribute('fill', customizerState.topping.color));
    } else {
      layerTopping.classList.remove('active');
    }
  }

  // Setup customizer selections click listeners
  function setupSectionOptions(containerId, stateKey) {
    const container = document.getElementById(containerId);
    const tiles = container.querySelectorAll('.option-tile');

    tiles.forEach(tile => {
      tile.addEventListener('click', () => {
        // Toggle selection class
        tiles.forEach(t => t.classList.remove('selected'));
        tile.classList.add('selected');

        // Update state
        customizerState[stateKey] = {
          value: tile.getAttribute('data-value'),
          color: tile.getAttribute('data-color'),
          name: tile.getAttribute('data-name'),
          price: parseFloat(tile.getAttribute('data-price') || 0),
          credits: parseFloat(tile.getAttribute('data-credits') || 0),
          desc: tile.getAttribute('data-desc') || ''
        };

        // Redraw preview
        updateCustomizerPreview();
      });
    });
  }

  setupSectionOptions('doughOptions', 'dough');
  setupSectionOptions('fillingOptions', 'filling');
  setupSectionOptions('glazeOptions', 'glaze');
  setupSectionOptions('toppingOptions', 'topping');

  // Customizer Add to Cart click
  addCustomToCartBtn.addEventListener('click', () => {
    const basePrice = customizerState.dough.price;
    const fillingPrice = customizerState.filling.price;
    const glazePrice = customizerState.glaze.price;
    const toppingPrice = customizerState.topping.price;
    const totalPrice = basePrice + fillingPrice + glazePrice + toppingPrice;

    const baseCredits = customizerState.dough.credits;
    const fillingCredits = customizerState.filling.credits;
    const glazeCredits = customizerState.glaze.credits;
    const toppingCredits = customizerState.topping.credits;
    const totalCredits = baseCredits + fillingCredits + glazeCredits + toppingCredits;

    let buildName = `Custom ${customizerState.dough.name.split(' Base')[0]}`;
    let customId = `custom-${customizerState.dough.value}-${customizerState.filling.value}-${customizerState.glaze.value}-${customizerState.topping.value}`;

    addToCart({
      id: customId,
      name: buildName,
      price: totalPrice,
      credits: totalCredits,
      image: 'assets/hero_fallback.png', // Fallback for customized bakes
      type: 'custom'
    });
  });

  // Initial preview sync
  updateCustomizerPreview();

  /* ==========================================================================
     INTERACTIVE SLOTS & MEMBERSHIP FORM INTEGRATION
     ========================================================================== */
  
  // Real-time Card Name updates
  regNameInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    const displayName = val || 'Your Name';
    memberCardName.innerText = displayName;
    memberCardNameBack.innerText = displayName;
    
    // Also sync with gallery mock dashboard profile
    dashProfileName.innerText = displayName.split(' ')[0] || 'Member';
    dashAvatar.innerText = (displayName[0] || 'U').toUpperCase();
  });

  // Registration Form Submit
  registrationForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = regNameInput.value;
    const email = regEmailInput.value;
    const plan = regPlanSelect.value;
    
    const selectedOption = regPlanSelect.options[regPlanSelect.selectedIndex];
    const price = parseFloat(selectedOption.getAttribute('data-price'));
    const credits = parseInt(selectedOption.getAttribute('data-credits')) + 2; // + 2 bonus credits

    // 1. Add subscription item to cart
    addToCart({
      id: `subscription-${plan.toLowerCase()}`,
      name: `The ${plan} Membership Plan`,
      price: price,
      credits: credits,
      image: 'assets/bakery_aesthetic.png',
      type: 'subscription'
    });
  });

  // Checkout order placement
  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;

    // Check if there's a subscription plan in the cart, otherwise set default credits shown
    const subPlan = cart.find(item => item.type === 'subscription');
    const creditsVal = subPlan ? subPlan.credits : 12;
    userDashboardCredits = creditsVal;

    // Update modal
    successCreditsVal.innerText = creditsVal;
    dashCreditsCount.innerText = creditsVal;

    // Open Modal
    checkoutModal.classList.add('open');
    modalBackdrop.classList.add('open');
    
    // Clear cart
    cart = [];
    renderCart();
    updateCartTotals();
    closeCart();
  });

  // Close Success modal
  function closeModal() {
    checkoutModal.classList.remove('open');
    modalBackdrop.classList.remove('open');
    
    // Scroll to dashboard gallery card slot so user can view credit dashboard
    document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
  }

  closeModalBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);

  // Gallery Dashboard Claim Pastries interaction
  const claimButtons = document.querySelectorAll('.mini-dash-btn-claim');
  claimButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const cost = parseInt(btn.getAttribute('data-cost'));
      const name = btn.getAttribute('data-name');
      
      if (userDashboardCredits >= cost) {
        userDashboardCredits -= cost;
        dashCreditsCount.innerText = userDashboardCredits;
        
        btn.innerText = 'Claimed!';
        btn.style.backgroundColor = '#94e2d5';
        btn.disabled = true;
        
        // Pulse credits
        dashCreditsCount.style.animation = 'scale-up-pulse 0.4s ease-out';
        
        // Reset claim button after 2s
        setTimeout(() => {
          btn.innerText = `Claim (${cost})`;
          btn.style.backgroundColor = 'var(--primary-pink)';
          btn.disabled = false;
          dashCreditsCount.style.animation = 'none';
        }, 3000);
      } else {
        alert("Not enough subscription credits! Register a larger membership plan below.");
        document.getElementById('plans').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Gallery Box Unboxing 3D animation
  let isBoxOpen = false;
  
  function toggleBox() {
    isBoxOpen = !isBoxOpen;
    if (isBoxOpen) {
      boxCoverFlap.style.transform = 'rotateX(-125deg)';
      unboxedCroissant.style.opacity = '1';
      unboxedCroissant.style.transform = 'translateY(-50px) scale(1) rotate(5deg)';
      openBoxBtn.innerText = 'Close Box';
      
      // Floating sparks inside unboxing card
      for(let i=0; i<6; i++) {
        createBoxParticle();
      }
    } else {
      boxCoverFlap.style.transform = 'rotateX(0deg)';
      unboxedCroissant.style.opacity = '0';
      unboxedCroissant.style.transform = 'translateY(0) scale(0.8) rotate(0deg)';
      openBoxBtn.innerText = 'Open Box';
    }
  }

  unboxingBoxContainer.addEventListener('click', toggleBox);
  openBoxBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleBox();
  });

  function createBoxParticle() {
    const parent = unboxingBoxContainer.parentElement;
    const particle = document.createElement('div');
    particle.className = 'crumb';
    particle.style.width = '6px';
    particle.style.height = '6px';
    particle.style.backgroundColor = 'gold';
    particle.style.borderRadius = '50%';
    particle.style.position = 'absolute';
    particle.style.left = `${40 + Math.random() * 60}%`;
    particle.style.top = '60%';
    particle.style.zIndex = '6';
    parent.appendChild(particle);

    particle.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 0.8 },
      { transform: `translate(${(Math.random() - 0.5) * 60}px, -80px) scale(0.5)`, opacity: 0 }
    ], {
      duration: 1000 + Math.random() * 500,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    });

    setTimeout(() => particle.remove(), 1500);
  }

  /* ==========================================================================
     HERO FLOATING CRUMBS GENERATION
     ========================================================================== */
  const crumbsContainer = document.getElementById('crumbsContainer');
  if (crumbsContainer) {
    const colors = ['#fcd5ce', '#ffd700', '#f7c1bb', '#ffffff'];
    for (let i = 0; i < 18; i++) {
      const crumb = document.createElement('div');
      crumb.className = 'crumb';
      const size = Math.random() * 8 + 4;
      crumb.style.width = `${size}px`;
      crumb.style.height = `${size}px`;
      crumb.style.left = `${Math.random() * 100}%`;
      crumb.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      crumb.style.animationDelay = `${Math.random() * 10}s`;
      crumb.style.animationDuration = `${8 + Math.random() * 8}s`;
      crumbsContainer.appendChild(crumb);
    }
  }

  /* ==========================================================================
     SCROLL ENTRANCE OBSERVER
     ========================================================================== */
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve once triggered to lock in place
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const revealElements = document.querySelectorAll('.reveal');
  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // Menu Category Filter tabs
  const tabButtons = document.querySelectorAll('.tab-btn');
  const menuItems = document.querySelectorAll('.menu-item-card');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      menuItems.forEach(item => {
        const cat = item.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          item.style.display = 'flex';
          // Force a micro animation trigger
          item.style.animation = 'scale-up-pulse 0.4s ease-out';
          setTimeout(() => item.style.animation = 'none', 400);
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
});
