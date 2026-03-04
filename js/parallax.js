/**
 * PARALLAX.JS  —  Web Spirel Parallax Engine
 * =====================================================
 * Features:
 *  - rAF-based scroll parallax (GPU-friendly transforms)
 *  - Canvas particle system (background layer)
 *  - Scroll-triggered section reveal (IntersectionObserver)
 *  - Parallax on hero, about, stats, why-choose, testimonials
 *  - Touch / mobile safe (particles hidden on low-end)
 *  - Respects prefers-reduced-motion
 * =====================================================
 */

(function () {
    'use strict';

    /* ── Reduced motion guard ── */
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ────────────────────────────────────────────
       1.  INJECT EXTRA DECORATIVE DOM ELEMENTS
    ──────────────────────────────────────────── */
    function inject() {
        /* Hero orbs */
        const hero = document.querySelector('.hero-section');
        if (hero) {
            ['hero-orb-1', 'hero-orb-2', 'hero-orb-3'].forEach(cls => {
                const el = document.createElement('div');
                el.className = 'hero-orb ' + cls;
                hero.appendChild(el);
            });
        }

        /* About shape */
        const about = document.querySelector('.about-section');
        if (about) {
            about.style.position = 'relative';
            const shape = document.createElement('div');
            shape.className = 'about-shape';
            about.appendChild(shape);
        }

        /* Methodology shapes */
        const method = document.querySelector('.methodology-section');
        if (method) {
            [1, 2, 3].forEach(n => {
                const el = document.createElement('div');
                el.className = `method-shape-${n}`;
                method.appendChild(el);
            });
        }

        /* Stats extra blob */
        const stats = document.querySelector('.stats-section');
        if (stats) {
            const blob = document.createElement('div');
            blob.className = 'stats-px-blob stats-px-blob-1';
            stats.appendChild(blob);
        }

        /* Why Choose Us rings */
        const wc = document.querySelector('.whychoose-section');
        if (wc) {
            ['wc-ring-1', 'wc-ring-2'].forEach(cls => {
                const el = document.createElement('div');
                el.className = 'wc-ring ' + cls;
                wc.appendChild(el);
            });
        }

        /* Testimonials star shapes */
        const tm = document.querySelector('.testimonials-section');
        if (tm) {
            ['tm-star-shape-1', 'tm-star-shape-2'].forEach(cls => {
                const el = document.createElement('span');
                el.className = 'material-symbols-outlined tm-star-shape ' + cls;
                el.textContent = 'star';
                tm.appendChild(el);
            });
        }

        /* Particles canvas */
        const canvas = document.createElement('canvas');
        canvas.id = 'px-particles';
        document.body.appendChild(canvas);
    }

    /* ────────────────────────────────────────────
       2.  ADD px-reveal CLASS TO ALL SECTIONS
    ──────────────────────────────────────────── */
    function applyRevealClasses() {
        const revealTargets = [
            '.about-section .col-lg-6',
            '.methodology-section .text-center',
            '.method-card',
            '.stat-box',
            '.wc-card',
            '.tm-header',
        ];
        revealTargets.forEach(sel => {
            document.querySelectorAll(sel).forEach((el, i) => {
                el.classList.add('px-reveal', `px-reveal-d${Math.min(i + 1, 6)}`);
            });
        });
    }

    /* ────────────────────────────────────────────
       3.  INTERSECTION OBSERVER — scroll reveal
    ──────────────────────────────────────────── */
    function initRevealObserver() {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('px-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll('.px-reveal').forEach(el => observer.observe(el));
    }

    /* ────────────────────────────────────────────
       4.  CANVAS PARTICLE SYSTEM
    ──────────────────────────────────────────── */
    function initParticles() {
        const canvas = document.getElementById('px-particles');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const COUNT = window.innerWidth < 768 ? 28 : 55;
        let W, H, particles = [];

        function resize() {
            W = canvas.width = window.innerWidth;
            H = canvas.height = window.innerHeight;
        }

        class Particle {
            constructor() { this.reset(true); }
            reset(init) {
                this.x = Math.random() * W;
                this.y = init ? Math.random() * H : H + 10;
                this.r = Math.random() * 2.2 + 0.5;
                this.vy = -(Math.random() * 0.4 + 0.15);
                this.vx = (Math.random() - 0.5) * 0.25;
                this.life = 0;
                this.maxL = Math.random() * 300 + 200;
                const palettes = [
                    'rgba(155,225,93,',
                    'rgba(117,151,222,',
                    'rgba(225,119,93,',
                    'rgba(247,201,72,',
                    'rgba(255,255,255,',
                ];
                this.color = palettes[Math.floor(Math.random() * palettes.length)];
            }
            draw() {
                const alpha = Math.sin((this.life / this.maxL) * Math.PI) * 0.55;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fillStyle = this.color + alpha + ')';
                ctx.fill();
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.life += 1;
                if (this.life >= this.maxL || this.y < -10) this.reset(false);
            }
        }

        function build() {
            resize();
            particles = Array.from({ length: COUNT }, () => new Particle());
        }

        function loop() {
            ctx.clearRect(0, 0, W, H);
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(loop);
        }

        window.addEventListener('resize', resize);
        build();
        loop();
    }

    /* ────────────────────────────────────────────
       5.  SCROLL PARALLAX ENGINE
    ──────────────────────────────────────────── */
    function initParallax() {
        let scrollY = window.scrollY;
        let ticking = false;

        /* Collect elements once */
        const heroSection = document.querySelector('.hero-section');
        const heroGrid = heroSection ? heroSection.querySelector('.hero-section::after') : null;
        const heroOrb1 = document.querySelector('.hero-orb-1');
        const heroOrb2 = document.querySelector('.hero-orb-2');
        const heroOrb3 = document.querySelector('.hero-orb-3');
        const heroH1 = document.querySelector('.hero-section h1');
        const heroLead = document.querySelector('.hero-section .lead');
        const heroBtn = document.querySelector('.hero-section .btn');

        const aboutImg = document.querySelector('.about-section .img-fluid');
        const aboutShape = document.querySelector('.about-shape');

        const methodShape1 = document.querySelector('.method-shape-1');
        const methodShape2 = document.querySelector('.method-shape-2');
        const methodShape3 = document.querySelector('.method-shape-3');

        const statsBlob1 = document.querySelector('.stats-px-blob-1');

        const wcRing1 = document.querySelector('.wc-ring-1');
        const wcRing2 = document.querySelector('.wc-ring-2');

        const tmStar1 = document.querySelector('.tm-star-shape-1');
        const tmStar2 = document.querySelector('.tm-star-shape-2');

        function getSectionOffset(el) {
            if (!el) return 0;
            const rect = el.getBoundingClientRect();
            return scrollY + rect.top;
        }

        function parallaxY(el, speed, clamp) {
            if (!el) return;
            let val = scrollY * speed;
            if (clamp) val = Math.max(-clamp, Math.min(clamp, val));
            el.style.transform = `translateY(${val}px) translateZ(0)`;
        }

        function sectionParallax(el, sectionEl, speed, clamp) {
            if (!el || !sectionEl) return;
            const sTop = getSectionOffset(sectionEl);
            const rel = scrollY - sTop;
            let val = rel * speed;
            if (clamp) val = Math.max(-clamp, Math.min(clamp, val));
            el.style.transform = `translateY(${val}px) translateZ(0)`;
        }

        function update() {
            scrollY = window.scrollY;

            /* ----- Hero ----- */
            if (heroSection) {
                const heroVh = heroSection.offsetHeight;
                const ratio = Math.min(scrollY / heroVh, 1);

                // orbs drift at different speeds
                parallaxY(heroOrb1, 0.25, 180);
                parallaxY(heroOrb2, -0.18, 120);
                parallaxY(heroOrb3, 0.14, 80);

                // hero text fades + drifts up as user scrolls away
                const textDrift = scrollY * 0.35;
                const textFade = Math.max(0, 1 - ratio * 2.2);
                [heroH1, heroLead, heroBtn].forEach(el => {
                    if (!el) return;
                    el.style.transform = `translateY(-${textDrift}px) translateZ(0)`;
                    el.style.opacity = textFade;
                });
            }

            /* ----- About image ----- */
            sectionParallax(aboutImg, document.querySelector('.about-section'), 0.1, 40);
            sectionParallax(aboutShape, document.querySelector('.about-section'), -0.1, 40);

            /* ----- Methodology shapes ----- */
            sectionParallax(methodShape1, document.querySelector('.methodology-section'), 0.18, 60);
            sectionParallax(methodShape2, document.querySelector('.methodology-section'), -0.14, 50);
            sectionParallax(methodShape3, document.querySelector('.methodology-section'), 0.22, 70);

            /* ----- Stats blob ----- */
            sectionParallax(statsBlob1, document.querySelector('.stats-section'), -0.12, 50);

            /* ----- Why Choose Us rings ----- */
            sectionParallax(wcRing1, document.querySelector('.whychoose-section'), 0.15, 55);
            sectionParallax(wcRing2, document.querySelector('.whychoose-section'), -0.12, 45);

            /* ----- Testimonials star shapes ----- */
            sectionParallax(tmStar1, document.querySelector('.testimonials-section'), 0.2, 70);
            sectionParallax(tmStar2, document.querySelector('.testimonials-section'), -0.16, 55);

            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });

        /* Initial paint */
        update();
    }

    /* ────────────────────────────────────────────
       6.  MOUSE PARALLAX (hero section only)
    ──────────────────────────────────────────── */
    function initMouseParallax() {
        const hero = document.querySelector('.hero-section');
        if (!hero) return;

        const orb1 = document.querySelector('.hero-orb-1');
        const orb2 = document.querySelector('.hero-orb-2');
        const orb3 = document.querySelector('.hero-orb-3');

        let mx = 0, my = 0;
        let tx1 = 0, ty1 = 0;
        let tx2 = 0, ty2 = 0;
        let tx3 = 0, ty3 = 0;

        hero.addEventListener('mousemove', e => {
            const { left, top, width, height } = hero.getBoundingClientRect();
            mx = ((e.clientX - left) / width - 0.5) * 2;
            my = ((e.clientY - top) / height - 0.5) * 2;
        });

        (function mouseLoop() {
            tx1 += (mx * 30 - tx1) * 0.06;
            ty1 += (my * 22 - ty1) * 0.06;
            tx2 += (-mx * 22 - tx2) * 0.045;
            ty2 += (-my * 18 - ty2) * 0.045;
            tx3 += (mx * 15 - tx3) * 0.08;
            ty3 += (my * 12 - ty3) * 0.08;

            if (orb1) orb1.style.transform = `translate(${tx1}px, ${ty1}px) translateZ(0)`;
            if (orb2) orb2.style.transform = `translate(${tx2}px, ${ty2}px) translateZ(0)`;
            if (orb3) orb3.style.transform = `translate(${tx3}px, ${ty3}px) translateZ(0)`;

            requestAnimationFrame(mouseLoop);
        })();
    }

    /* ────────────────────────────────────────────
       7.  BOOT
    ──────────────────────────────────────────── */
    function boot() {
        inject();
        applyRevealClasses();
        initRevealObserver();

        if (!prefersReduced) {
            initParticles();
            initParallax();
            initMouseParallax();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

})();
