const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    });
  });
}

const yearElement = document.querySelector('#current-year');
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* =================================
   DARK / LIGHT THEME SWITCHER
================================= */

const themeToggle = document.querySelector('#theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const themeLabel = document.querySelector('.theme-label');

// Apply the selected theme
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);

  if (themeToggle && themeIcon && themeLabel) {
    if (theme === 'light') {
      themeIcon.textContent = '☾';
      themeLabel.textContent = 'Dark mode';

      themeToggle.setAttribute('aria-label', 'Switch to dark mode');
      themeToggle.setAttribute('title', 'Switch to dark mode');
    } else {
      themeIcon.textContent = '☀';
      themeLabel.textContent = 'Light mode';

      themeToggle.setAttribute('aria-label', 'Switch to light mode');
      themeToggle.setAttribute('title', 'Switch to light mode');
    }
  }

  // Update browser theme colour
  const themeColor = document.querySelector('meta[name="theme-color"]');

  if (themeColor) {
    themeColor.setAttribute(
      'content',
      theme === 'light' ? '#f4f7fb' : '#07111f'
    );
  }
}


// Load previously saved theme
let savedTheme = 'dark';

try {
  const storedTheme = localStorage.getItem('yusuf-portfolio-theme');

  if (storedTheme === 'dark' || storedTheme === 'light') {
    savedTheme = storedTheme;
  }
} catch (error) {
  console.warn('Theme preference could not be loaded.');
}

applyTheme(savedTheme);

// Switch theme when button is clicked
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const currentTheme =
      document.documentElement.getAttribute('data-theme') || 'dark';

    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    applyTheme(newTheme);

    try {
      localStorage.setItem('yusuf-portfolio-theme', newTheme);
    } catch (error) {
      console.warn('Theme preference could not be saved.');
    }
  });
}

/* =========================================
   HERO & SCROLL REVEAL ANIMATIONS
========================================= */

// Activate animation styles only when JavaScript is available
document.documentElement.classList.add('js-enabled');

const revealElements = document.querySelectorAll('[data-reveal]');

const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

if (prefersReducedMotion) {

  // Show everything immediately if reduced motion is preferred
  revealElements.forEach((element) => {
    element.classList.add('is-visible');
  });

} else if ('IntersectionObserver' in window) {

  // Observe elements as they enter the viewport
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');

          // Stop observing once the element has appeared
          observer.unobserve(entry.target);
        }

      });

    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -35px 0px'
    }
  );

  revealElements.forEach((element, index) => {

    // Give the hero introduction a sequential entrance
    if (element.closest('.hero-copy')) {
      element.style.setProperty(
        '--reveal-delay',
        `${index * 110}ms`
      );
    }

    revealObserver.observe(element);

  });

} else {

  // Fallback for browsers without IntersectionObserver
  revealElements.forEach((element) => {
    element.classList.add('is-visible');
  });

}


/* ==========================================================
   HERO INDUSTRIAL AUTOMATION QUOTE CAROUSEL
========================================================== */

(() => {
  const quoteElement = document.querySelector(".hero-quote");
  const quoteDots = document.querySelectorAll(".quote-dot");
  const quoteCounter = document.querySelector(".quote-counter");

  if (!quoteElement || quoteDots.length === 0) return;

  const quotes = [
    "Automation is not about replacing thinking; it's about giving good thinking a reliable system to work with.",

    "A control loop is like a good team: everyone has a role, feedback matters, and stability is the goal.",

    "Behind every smooth-running plant is a lot of engineering that makes 'nothing went wrong' look easy.",

    "An alarm should get your attention for a reason — not become the control room's background music.",

    "Good automation makes complex processes easier to understand, safer to operate and more reliable to run."
  ];

  const quoteInterval = 8000;
  const animationDuration = 500;

  let currentQuote = 0;
  let quoteTimer;
  let animationTimer;

  // Use the reduced-motion preference already detected above
  const reduceMotion = prefersReducedMotion;

  function updateQuoteControls() {
    quoteDots.forEach((dot, index) => {
      const isActive = index === currentQuote;

      dot.classList.toggle("active", isActive);
      dot.setAttribute("aria-pressed", String(isActive));
    });

    if (quoteCounter) {
      quoteCounter.textContent =
        `${String(currentQuote + 1).padStart(2, "0")} / ${String(quotes.length).padStart(2, "0")}`;
    }
  }

  function showQuote(index) {
    if (index < 0 || index >= quotes.length) return;

    currentQuote = index;

    window.clearTimeout(animationTimer);

    // Display immediately when reduced motion is preferred
    if (reduceMotion) {
      quoteElement.textContent = `"${quotes[currentQuote]}"`;
      quoteElement.classList.add("active");
    } else {
      // Begin fade-out animation
      quoteElement.classList.remove("active");

      animationTimer = window.setTimeout(() => {
        quoteElement.textContent = `"${quotes[currentQuote]}"`;
        quoteElement.classList.add("active");
      }, animationDuration);
    }

    updateQuoteControls();
  }

  function startQuoteTimer() {
    window.clearInterval(quoteTimer);

    // Avoid automatic rotation for reduced-motion users
    if (reduceMotion || document.hidden) return;

    quoteTimer = window.setInterval(() => {
      const nextQuote = (currentQuote + 1) % quotes.length;
      showQuote(nextQuote);
    }, quoteInterval);
  }

  // Manual quote navigation
  quoteDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      if (index >= quotes.length || index === currentQuote) return;

      showQuote(index);
      startQuoteTimer();
    });
  });

  // Pause automatic rotation when browser tab is inactive
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearInterval(quoteTimer);
    } else {
      startQuoteTimer();
    }
  });

  // Initialise carousel
  showQuote(0);
  startQuoteTimer();

})();


