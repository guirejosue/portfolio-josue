(() => {
    'use strict';

    const pageLoadTime = Date.now();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const EMAIL_USER = 'guirejosue';
    const EMAIL_DOMAIN = 'gmail.com';

    /* ───── Année du footer ───── */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    /* ───── Menu mobile ───── */
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.getElementById('nav-links');

    function setMenu(open) {
        if (!navToggle || !navLinks) return;
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
        navLinks.classList.toggle('open', open);
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
        });
        navLinks.addEventListener('click', e => {
            if (e.target.closest('a')) setMenu(false);
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                setMenu(false);
                navToggle.focus();
            }
        });
        document.addEventListener('click', e => {
            if (navLinks.classList.contains('open') && !e.target.closest('nav')) setMenu(false);
        });
        window.matchMedia('(min-width: 901px)').addEventListener('change', e => {
            if (e.matches) setMenu(false);
        });
    }

    /* ───── Lien actif dans la nav ───── */
    if ('IntersectionObserver' in window && navLinks) {
        const linkFor = id => navLinks.querySelector(`a[href="#${id}"]`);
        const sectionObs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const link = linkFor(entry.target.id);
                if (!link) return;
                if (entry.isIntersecting) {
                    navLinks.querySelectorAll('a.active').forEach(a => a.classList.remove('active'));
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        }, { rootMargin: '-50% 0px -50% 0px' });
        document.querySelectorAll('main section[id]').forEach(s => sectionObs.observe(s));
    }

    /* ───── Apparition des cartes au scroll ───── */
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
        const revealObs = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.exp-card, .proj-card, .skill-block').forEach(el => {
            el.classList.add('reveal');
            revealObs.observe(el);
        });
    }

    /* ───── Effet 3D au survol (souris uniquement) ───── */
    if (finePointer.matches && !reduceMotion.matches) {
        document.querySelectorAll('.proj-card, .exp-card, .skill-block, .hero-avatar-card').forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const rotateY = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
                const rotateX = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
            });
            card.addEventListener('mouseleave', () => {
                // On retire le style inline : la transition CSS ramène la carte en douceur
                card.style.transform = '';
            });
        });
    }

    /* ───── Fond de particules (Canvas 2D, sans dépendance) ───── */
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (ctx) {
        const COUNT = 3000;
        const SPREAD = 80;
        const CAMERA_Z = 15;
        const FOV = 75 * Math.PI / 180;
        const POINT_SIZE = 0.05;
        const SPEED_Y = 0.03;   // rad/s
        const SPEED_X = 0.012;  // rad/s

        const pts = new Float32Array(COUNT * 3);
        for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - 0.5) * SPREAD;

        let w = 0, h = 0, focal = 0, halfH = 0;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            halfH = h / 2;
            focal = halfH / Math.tan(FOV / 2);
        }

        function draw(t) {
            const ry = t * SPEED_Y, rx = t * SPEED_X;
            const cy = Math.cos(ry), sy = Math.sin(ry);
            const cx = Math.cos(rx), sx = Math.sin(rx);
            const halfW = w / 2;

            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = '#60a5fa';

            for (let i = 0; i < pts.length; i += 3) {
                const x = pts[i], y = pts[i + 1], z = pts[i + 2];
                // Rotation Y puis X
                const x1 = cy * x + sy * z;
                const z1 = -sy * x + cy * z;
                const y2 = cx * y - sx * z1;
                const z2 = sx * y + cx * z1;

                const d = CAMERA_Z - z2;
                if (d < 0.1) continue;

                const px = halfW + x1 * focal / d;
                const py = halfH - y2 * focal / d;
                if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue;

                const s = Math.min(Math.max(POINT_SIZE * halfH / d, 0.6), 3);
                ctx.fillRect(px - s / 2, py - s / 2, s, s);
            }
        }

        let rafId = 0;
        const start = performance.now();
        function loop(now) {
            draw((now - start) / 1000);
            rafId = requestAnimationFrame(loop);
        }

        function run() {
            cancelAnimationFrame(rafId);
            if (reduceMotion.matches) draw(0);
            else rafId = requestAnimationFrame(loop);
        }

        resize();
        run();
        window.addEventListener('resize', () => {
            resize();
            if (reduceMotion.matches) draw(0);
        });
        reduceMotion.addEventListener('change', run);
    }

    /* ───── Email : affichage au clic ───── */
    document.querySelectorAll('.email-click-link').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const u = link.getAttribute('data-u');
            const d = link.getAttribute('data-d');
            if (!u || !d) return;
            const email = `${u}@${d}`;
            const display = link.querySelector('.email-display');
            if (display) display.textContent = email;
            setTimeout(() => { window.location.href = `mailto:${email}`; }, 150);
        });
    });

    /* ───── Formulaire de contact (Netlify Forms) ───── */
    const form = document.getElementById('contact-form');
    if (form) {
        const status = document.getElementById('form-status');
        const submitBtn = form.querySelector('button[type="submit"]');
        const btnLabel = submitBtn ? submitBtn.textContent.trim() : '';

        const setStatus = (type, text) => {
            if (!status) return;
            status.className = `form-status ${type}`;
            status.textContent = text;
        };

        const showSuccess = () => {
            setStatus('success', 'Merci ! Votre message a bien été envoyé. Je vous réponds rapidement.');
            form.reset();
        };

        form.addEventListener('submit', async e => {
            e.preventDefault();

            // Anti-bot : champ piège rempli ou envoi trop rapide → faux succès silencieux
            const trap = form.querySelector('[name="bot-field"]');
            if ((trap && trap.value !== '') || (Date.now() - pageLoadTime) < 3000) {
                showSuccess();
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Envoi en cours…';
            }
            setStatus('', '');

            try {
                const res = await fetch('/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams(new FormData(form)).toString()
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                showSuccess();
            } catch (err) {
                const email = `${EMAIL_USER}@${EMAIL_DOMAIN}`;
                setStatus('error', '');
                status.append("L'envoi a échoué. Vous pouvez m'écrire directement à ");
                const a = document.createElement('a');
                a.href = `mailto:${email}`;
                a.textContent = email;
                status.append(a, '.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = btnLabel;
                }
            }
        });
    }
    /* ───── Visionneuse des captures mobiles ───── */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    if (lightbox && lightboxImg && lightboxCaption && typeof lightbox.showModal === 'function') {
        document.querySelectorAll('.proj-shot').forEach(btn => {
            btn.addEventListener('click', () => {
                const img = btn.querySelector('img');
                lightboxImg.src = btn.getAttribute('data-full') || (img ? img.src : '');
                lightboxImg.alt = img ? img.alt : '';
                lightboxCaption.textContent = btn.getAttribute('data-caption') || '';
                lightbox.showModal();
            });
        });
        lightbox.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.close());
        lightbox.addEventListener('click', e => {
            if (e.target === lightbox) lightbox.close();
        });
    }
})();
