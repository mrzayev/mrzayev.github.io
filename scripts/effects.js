/* ==========================================================
   effects.js — visual effects
   (matrix "code rain" background, typing terminal, animated counters)
   ========================================================== */

(() => {
   const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

   /* ---------- Matrix code rain background ---------- */
   const canvas = document.getElementById('matrixCanvas');

   if (canvas && !reduceMotion) {
      const ctx = canvas.getContext('2d');
      const chars = '01アカサタナハマヤラワ{}[]<>/$#=;:_ABCDEF'.split('');
      const fontSize = 16;
      let columns = 0;
      let drops = [];
      let lastFrame = 0;
      let running = true;

      const resize = () => {
         canvas.width = window.innerWidth;
         canvas.height = window.innerHeight;
         columns = Math.ceil(canvas.width / fontSize);
         drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -50));
      };

      const draw = (time) => {
         if (!running) return;
         requestAnimationFrame(draw);
         if (time - lastFrame < 55) return; // ~18 fps is enough and saves battery
         lastFrame = time;

         ctx.fillStyle = 'rgba(5, 7, 13, 0.12)';
         ctx.fillRect(0, 0, canvas.width, canvas.height);
         ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

         for (let i = 0; i < columns; i++) {
            const char = chars[Math.floor(Math.random() * chars.length)];
            const x = i * fontSize;
            const y = drops[i] * fontSize;
            ctx.fillStyle = Math.random() > 0.975 ? '#e6fff5' : '#00ff9d';
            ctx.fillText(char, x, y);

            if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
         }
      };

      resize();
      window.addEventListener('resize', resize);

      // Pause the animation when the tab is not visible
      document.addEventListener('visibilitychange', () => {
         running = !document.hidden;
         if (running) requestAnimationFrame(draw);
      });

      requestAnimationFrame(draw);
   }

   /* ---------- Typing terminal (home page) ---------- */
   const terminalBody = document.getElementById('terminalBody');

   if (terminalBody) {
      const script = [
         { cmd: 'whoami', out: '<span class="hl">murad_rzayev</span> · Tallinn, Estonia' },
         { cmd: 'cat certs.txt', out: 'eJPT — Junior Penetration Tester (INE, 2026)' },
         { cmd: 'thm --rank', out: 'TryHackMe: <span class="hl">top 2%</span> worldwide' },
         { cmd: 'nmap --top-skills murad', out: 'PORT    STATE  SERVICE\n80/tcp  open   web-app-security\n25/tcp  open   mail-server-admin\n443/tcp open   recon-enumeration' },
         { cmd: './status --now', out: '<span class="warn">[!]</span> studying @ TalTech · <span class="hl">open to internships</span>' }
      ];

      const prompt = '<span class="ps1">murad@portfolio<b>:~$</b></span> ';
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));

      const addLine = (html, className = '') => {
         const line = document.createElement('div');
         line.className = `terminal-line ${className}`.trim();
         line.innerHTML = html;
         terminalBody.appendChild(line);
         return line;
      };

      const run = async () => {
         terminalBody.innerHTML = '';

         if (reduceMotion) {
            script.forEach((s) => {
               addLine(prompt + s.cmd);
               addLine(s.out, 'output');
            });
            addLine(prompt + '<span class="cursor"></span>');
            return;
         }

         await wait(1300); // let the loading screen finish first

         for (const step of script) {
            const line = addLine(prompt);
            const cmdSpan = document.createElement('span');
            line.appendChild(cmdSpan);
            const cursor = document.createElement('span');
            cursor.className = 'cursor';
            line.appendChild(cursor);

            for (const ch of step.cmd) {
               cmdSpan.textContent += ch;
               await wait(45 + Math.random() * 60);
            }
            await wait(250);
            cursor.remove();
            addLine(step.out, 'output');
            await wait(550);
         }
         addLine(prompt + '<span class="cursor"></span>');
      };

      run();
   }

   /* ---------- Animated counters ---------- */
   const counters = document.querySelectorAll('.metric-value[data-target]');

   const animateCounter = (el) => {
      const target = parseInt(el.dataset.target, 10);
      if (reduceMotion) {
         el.textContent = target;
         return;
      }
      const duration = 1400;
      const start = performance.now();
      const tick = (now) => {
         const progress = Math.min((now - start) / duration, 1);
         const eased = 1 - Math.pow(1 - progress, 3);
         el.textContent = Math.floor(eased * target);
         if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
   };

   if (counters.length && 'IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver((entries, obs) => {
         entries.forEach((entry) => {
            if (entry.isIntersecting) {
               animateCounter(entry.target);
               obs.unobserve(entry.target);
            }
         });
      }, { threshold: 0.6 });
      counters.forEach((c) => counterObserver.observe(c));
   } else {
      counters.forEach((c) => { c.textContent = c.dataset.target; });
   }
})();
