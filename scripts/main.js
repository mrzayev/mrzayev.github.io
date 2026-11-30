/* ==========================================================
   main.js — shared behaviour for every page
   (loading screen, navigation, scroll reveal, back-to-top, footer year)
   Based on TemplateMo 603 Nexaverse, rewritten for a multi-page site.
   ========================================================== */

document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Loading screen ---------- */
window.addEventListener('load', () => {
   const loader = document.getElementById('loadingScreen');
   if (!loader) return;
   setTimeout(() => loader.classList.add('hidden'), prefersReducedMotion ? 0 : 900);
});

/* ---------- Mobile navigation ---------- */
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
   const closeMenu = () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
   };

   navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
   });

   document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
   });

   document.addEventListener('click', (e) => {
      if (!e.target.closest('.navbar')) closeMenu();
   });

   window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMenu();
   });
}

/* ---------- Header shadow + back-to-top on scroll ---------- */
const siteHeader = document.querySelector('.site-header');
const backToTop = document.querySelector('.back-to-top');

const onScroll = () => {
   const y = window.scrollY;
   if (siteHeader) siteHeader.classList.toggle('scrolled', y > 20);
   if (backToTop) backToTop.classList.toggle('show', y > 500);
};

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (backToTop) {
   backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
   });
}

/* ---------- Scroll reveal ---------- */
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !prefersReducedMotion) {
   const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
         if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
         }
      });
   }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

   revealEls.forEach((el) => revealObserver.observe(el));
} else {
   revealEls.forEach((el) => el.classList.add('in-view'));
}

/* ---------- Footer year ---------- */
document.querySelectorAll('[data-year]').forEach((el) => {
   el.textContent = new Date().getFullYear();
});
