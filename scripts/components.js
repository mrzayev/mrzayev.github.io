/* ==========================================================
   components.js — interactive page components
   (project filter + modal, skill tabs + bars, contact form validation)
   ========================================================== */

(() => {
   /* ---------- Project filter (projects.html) ---------- */
   const filterButtons = document.querySelectorAll('.filter-btn');
   const projectCards = document.querySelectorAll('.project-card');

   filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
         const category = btn.dataset.filter;

         filterButtons.forEach((b) => {
            b.classList.toggle('active', b === btn);
            b.setAttribute('aria-pressed', String(b === btn));
         });

         projectCards.forEach((card) => {
            const show = category === 'all' || card.dataset.category === category;
            card.classList.toggle('is-hidden', !show);
            card.classList.remove('fade-in');
            if (show) {
               void card.offsetWidth; // restart the animation
               card.classList.add('fade-in');
            }
         });
      });
   });

   /* ---------- Project modal (projects.html) ---------- */
   const modal = document.getElementById('projectModal');

   if (modal && typeof modal.showModal === 'function') {
      const modalImg = modal.querySelector('img');
      const modalContent = modal.querySelector('.modal-content');
      let lastFocused = null;

      const openModal = (card) => {
         const img = card.querySelector('.project-thumb img');
         const details = card.querySelector('.project-details');
         modalImg.src = img.getAttribute('src');
         modalImg.alt = img.getAttribute('alt');
         modalContent.innerHTML = details.innerHTML;
         lastFocused = document.activeElement;
         modal.showModal();
      };

      projectCards.forEach((card) => {
         card.addEventListener('click', () => openModal(card));
      });

      modal.querySelector('.modal-close').addEventListener('click', () => modal.close());

      // Close when clicking on the dark backdrop
      modal.addEventListener('click', (e) => {
         if (e.target === modal) modal.close();
      });

      modal.addEventListener('close', () => {
         if (lastFocused) lastFocused.focus();
      });
   }

   /* ---------- Skill bars ---------- */
   const fillBars = (scope) => {
      scope.querySelectorAll('.skill-bar span[data-level]').forEach((bar) => {
         bar.style.width = '0';
         requestAnimationFrame(() => {
            requestAnimationFrame(() => { bar.style.width = `${bar.dataset.level}%`; });
         });
      });
   };

   /* ---------- Skill tabs (skills.html) ---------- */
   const tabButtons = document.querySelectorAll('.tab-btn');

   tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
         const target = document.getElementById(btn.getAttribute('aria-controls'));
         if (!target) return;

         tabButtons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', String(active));
            b.tabIndex = active ? 0 : -1;
         });

         document.querySelectorAll('.tab-pane').forEach((pane) => {
            pane.classList.toggle('active', pane === target);
            pane.hidden = pane !== target;
         });

         fillBars(target);
      });

      // Arrow-key navigation between tabs
      btn.addEventListener('keydown', (e) => {
         if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
         const list = Array.from(tabButtons);
         const i = list.indexOf(btn);
         const next = e.key === 'ArrowRight' ? list[(i + 1) % list.length] : list[(i - 1 + list.length) % list.length];
         next.focus();
         next.click();
      });
   });

   // Animate the bars of the first visible tab when it scrolls into view
   const firstPane = document.querySelector('.tab-pane.active');
   if (firstPane) {
      if ('IntersectionObserver' in window) {
         const barObserver = new IntersectionObserver((entries, obs) => {
            if (entries[0].isIntersecting) {
               fillBars(firstPane);
               obs.disconnect();
            }
         }, { threshold: 0.3 });
         barObserver.observe(firstPane);
      } else {
         fillBars(firstPane);
      }
   }

   /* ---------- Contact form validation (contact.html) ---------- */
   const form = document.getElementById('contactForm');

   if (form) {
      const status = document.getElementById('formStatus');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      const rules = {
         name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
         email: (v) => (emailPattern.test(v.trim()) ? '' : 'Please enter a valid email address.'),
         subject: (v) => (v.trim().length >= 3 ? '' : 'Subject should be at least 3 characters.'),
         message: (v) => (v.trim().length >= 10 ? '' : 'Message should be at least 10 characters.')
      };

      const validateField = (field) => {
         const rule = rules[field.name];
         if (!rule) return true;
         const error = rule(field.value);
         const group = field.closest('.form-group');
         group.classList.toggle('invalid', Boolean(error));
         group.querySelector('.field-error').textContent = error;
         field.setAttribute('aria-invalid', String(Boolean(error)));
         return !error;
      };

      form.querySelectorAll('input, textarea').forEach((field) => {
         field.addEventListener('blur', () => validateField(field));
         field.addEventListener('input', () => {
            if (field.closest('.form-group').classList.contains('invalid')) validateField(field);
         });
      });

      form.addEventListener('submit', (e) => {
         e.preventDefault();
         const fields = Array.from(form.querySelectorAll('input, textarea'));
         const allValid = fields.map(validateField).every(Boolean);

         if (!allValid) {
            status.style.color = 'var(--danger)';
            status.textContent = '> error: please fix the highlighted fields.';
            fields.find((f) => f.getAttribute('aria-invalid') === 'true').focus();
            return;
         }

         const name = form.elements.name.value.trim().split(' ')[0];
         status.style.color = 'var(--primary)';
         status.textContent = `> message queued. Thanks, ${name}! This is a demo form — for a quick reply, message me on LinkedIn.`;
         form.reset();
      });
   }
})();
