/* =======================================================================
   SCRIPT.JS – All the interactive behaviour for Prasanna's Portfolio
   
   HOW TO EXPLAIN TO YOUR TEACHER:
   - JavaScript is the "brain" of the website – it responds to user actions.
   - We use addEventListener() to "listen" for events like clicks and scrolls.
   - When an event fires, we run a function that changes something on the page.
   - We never use setTimeout hacks; instead we use IntersectionObserver,
     which is the modern, efficient way to detect when elements appear on screen.
   ======================================================================= */


/* ── 1. WAIT FOR DOM TO LOAD ────────────────────────────────────────────
   'DOMContentLoaded' fires once the HTML is fully parsed.
   We wrap all our code in this so we never try to access elements
   that don't exist yet.                                                    */
document.addEventListener('DOMContentLoaded', function () {

  /* ====================================================================
     FEATURE 1 – STICKY NAVBAR SHADOW ON SCROLL
     
     When the user scrolls down more than 10px, we add the CSS class
     'scrolled' to the navbar. In style.css that class adds a stronger
     box-shadow so the navbar "lifts" above the page content.
     
     HOW: We listen for the 'scroll' event on the window (the whole page).
     Every time the page scrolls, this function runs.
  ===================================================================== */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 10) {
      // User has scrolled – add shadow class
      navbar.classList.add('scrolled');
    } else {
      // Back at the top – remove shadow class
      navbar.classList.remove('scrolled');
    }
  });


  /* ====================================================================
     FEATURE 2 – MOBILE HAMBURGER MENU TOGGLE
     
     On small screens the nav links are hidden. When the user taps the
     hamburger button (three lines), we toggle the CSS class 'open'
     on the nav links list, which makes it slide down into view.
     
     HOW: addEventListener listens for a 'click' on the button.
          classList.toggle() adds the class if it's absent, removes if present.
  ===================================================================== */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  navToggle.addEventListener('click', function () {
    // Toggle the mobile menu open/closed
    navLinks.classList.toggle('open');
  });

  // Close the mobile menu when any nav link is clicked
  // (so the menu doesn't stay open after the user navigates)
  const allNavLinks = document.querySelectorAll('.nav-link');

  allNavLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open'); // Hide the menu
    });
  });


  /* ====================================================================
     FEATURE 3 – ACTIVE NAV LINK HIGHLIGHT ON SCROLL
     
     As the user scrolls past each section, we highlight the matching
     nav link so they always know where they are on the page.
     
     HOW: IntersectionObserver watches multiple elements at once.
          When a section enters the viewport (isIntersecting = true),
          we find its ID, match it to the correct nav link, and add
          the 'active' CSS class to that link (removing it from others).
     
     'rootMargin: "-50% 0px"' means the callback fires when the section
     is roughly in the middle of the viewport – feels most natural.
  ===================================================================== */
  const sections  = document.querySelectorAll('section[id]'); // All sections with an id
  const navItems  = document.querySelectorAll('.nav-link');   // All nav links

  // Create the observer
  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Get the id of the visible section e.g. "projects"
          const activeId = entry.target.getAttribute('id');

          // Loop through every nav link
          navItems.forEach(function (link) {
            // Remove 'active' from all links first
            link.classList.remove('active');

            // Add 'active' only to the link whose href matches this section
            // e.g. href="#projects" matches id="projects"
            if (link.getAttribute('href') === '#' + activeId) {
              link.classList.add('active');
            }
          });
        }
      });
    },
    {
      rootMargin: '-40% 0px -55% 0px', // Trigger when section is in the middle of screen
    }
  );

  // Tell the observer to watch every section
  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });


  /* ====================================================================
     FEATURE 4 – SCROLL REVEAL ANIMATIONS (Fade-up on scroll)
     
     Elements with the CSS class 'reveal' start invisible and shifted
     down (defined in style.css). When they enter the viewport, we add
     the class 'visible' which triggers a CSS transition to fade them in.
     
     HOW: Another IntersectionObserver, this time watching elements
          with class 'reveal'. Once visible, we stop watching them
          (observer.unobserve) since they only need to animate once.
  ===================================================================== */

  // First, add the 'reveal' class to all the elements we want to animate
  // We target: section headers, project cards, achievement items, skill groups,
  //            the contact card, and the hero content.
  const revealTargets = document.querySelectorAll(
    '.section-header, .project-card, .achievement-item, ' +
    '.skill-group, .contact-card, .hero-content'
  );

  revealTargets.forEach(function (el) {
    el.classList.add('reveal');
  });

  // Create the reveal observer
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Element is on screen – make it visible
          entry.target.classList.add('visible');

          // Stop watching this element – it only animates once
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12, // Trigger when at least 12% of element is visible
    }
  );

  // Observe every reveal target
  revealTargets.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* ====================================================================
     FEATURE 5 – STAGGERED ANIMATION DELAY FOR LISTS
     
     When multiple items appear together (like achievement rows or
     project cards), they fade in one after another instead of all at once.
     This "stagger" effect makes the page feel more polished.
     
     HOW: We loop through items in a group and set a CSS custom property
          --delay on each one. The CSS transition uses this delay.
          (We apply it directly via el.style.transitionDelay)
  ===================================================================== */
  function applyStaggerDelay(selector, delayStep) {
    const items = document.querySelectorAll(selector);
    items.forEach(function (item, index) {
      // e.g. 0ms, 100ms, 200ms, 300ms...
      item.style.transitionDelay = (index * delayStep) + 'ms';
    });
  }

  // Apply staggered delays to these groups
  applyStaggerDelay('.achievement-item', 80);  // 80ms between each row
  applyStaggerDelay('.project-card',     100); // 100ms between each card
  applyStaggerDelay('.skill-group',       80); // 80ms between each skill group


  /* ====================================================================
     FEATURE 6 – SMOOTH SCROLL FOR OLDER BROWSERS (Fallback)
     
     Modern browsers handle smooth scrolling via CSS: scroll-behavior: smooth
     (already set in style.css on the html element).
     
     This JS version is a fallback for browsers that don't support the CSS
     property. It intercepts clicks on any anchor link (href starts with #)
     and manually scrolls to the target section.
     
     HOW: We prevent the browser's default jump behaviour (preventDefault),
          find the target element by its id, then call scrollIntoView().
  ===================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      const targetId = this.getAttribute('href').slice(1); // Remove the '#'
      const targetEl = document.getElementById(targetId);

      if (targetEl) {
        // Prevent the default instant jump
        event.preventDefault();

        // Smoothly scroll to the target section
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    });
  });


  /* ====================================================================
     FEATURE 7 – SKILL PILL CLICK RIPPLE EFFECT
     
     When the user clicks a skill pill, a small ripple animation plays.
     This is a micro-interaction that makes the UI feel premium.
     
     HOW: On click, we create a <span> element, position it at the click
          coordinates inside the pill, add a CSS animation class, then
          remove it after the animation finishes.
  ===================================================================== */
  document.querySelectorAll('.pill').forEach(function (pill) {
    pill.addEventListener('click', function (e) {
      // Create a ripple element
      const ripple = document.createElement('span');
      ripple.style.cssText = [
        'position: absolute',
        'border-radius: 50%',
        'transform: scale(0)',
        'background: rgba(255,255,255,0.5)',
        'width: 60px',
        'height: 60px',
        'pointer-events: none',
        'animation: ripple-anim 0.5s linear',
      ].join(';');

      // Position relative to the pill
      pill.style.position = 'relative';
      pill.style.overflow = 'hidden';

      const rect = pill.getBoundingClientRect();
      ripple.style.left = (e.clientX - rect.left - 30) + 'px';
      ripple.style.top  = (e.clientY - rect.top  - 30) + 'px';

      pill.appendChild(ripple);

      // Remove the ripple element after animation completes (500ms)
      setTimeout(function () {
        ripple.remove();
      }, 500);
    });
  });

  // Inject the ripple keyframe animation into the page dynamically
  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = `
    @keyframes ripple-anim {
      to {
        transform: scale(3);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(rippleStyle);


  /* ====================================================================
     FEATURE 8 – CONSOLE GREETING
     
     A friendly message in the browser's developer console.
     (Open DevTools → Console tab to see it!)
     This is a small professional touch that shows attention to detail.
  ===================================================================== */
  console.log(
    '%c👋 Hi there! Welcome to Prasanna\'s Portfolio.',
    'color: #3b82f6; font-size: 14px; font-weight: bold;'
  );
  console.log(
    '%cBuilt with HTML, CSS & Vanilla JavaScript.',
    'color: #64748b; font-size: 12px;'
  );


}); // End of DOMContentLoaded
