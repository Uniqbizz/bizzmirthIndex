/* =====================================================
   MOBILE MENU TOGGLE
===================================================== */
(function () {
    const btn = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.main-nav');

    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
        nav.classList.toggle('open');
        btn.classList.toggle('open');
    });
})();


/* =====================================================
   SCROLL REVEAL
===================================================== */
(function () {
    // Each region cell gets its own reveal (staggered per column),
    // so the tall grid never waits on one big element.
    document.querySelectorAll('.region-cell').forEach((cell, i) => {
        cell.classList.add('reveal');
        cell.dataset.anim = 'up';
        cell.dataset.delay = ((i % 3) * 0.15).toFixed(2);
    });

    const els = document.querySelectorAll('.reveal');

    els.forEach(el => {
        const delay = el.dataset.delay !== undefined ? el.dataset.delay : 0;
        el.style.setProperty('--delay', delay + 's');
    });

    // Fallback: no IntersectionObserver support
    if (!('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('in-view'));
        return;
    }

    // Fires when an element's top edge is 60px inside the screen,
    // no matter how tall the element is.
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });

    els.forEach(el => io.observe(el));
})();


/* =====================================================
   TOUR SLIDER: AUTOPLAY + LOOP + ACTIVE CARD
===================================================== */
(function () {
    const slider = document.querySelector('.tour-slider');

    if (!slider) return;

    const originals = Array.from(slider.children);

    // Clone cards so the loop looks endless
    originals.forEach(card => {
        const clone = card.cloneNode(true);
        clone.classList.remove('active');
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach(a => a.tabIndex = -1);
        slider.appendChild(clone);
    });

    const DELAY = 3000;
    const gap = () => parseFloat(getComputedStyle(slider).columnGap) || 20;
    const step = () => originals[0].offsetWidth + gap();
    const loopWidth = () => step() * originals.length;

    // The card at the left edge is the "active" one
    let ticking = false;
    let current = -1;

    const setActive = () => {
        const cards = Array.from(slider.children);
        const idx = Math.round(slider.scrollLeft / step());

        if (idx !== current) {
            current = idx;
            cards.forEach((c, i) => c.classList.toggle('active', i === idx));
        }
        ticking = false;
    };

    slider.addEventListener('scroll', () => {
        // silent jump back when the cloned set is reached
        if (slider.scrollLeft >= loopWidth()) {
            slider.style.scrollSnapType = 'none';
            slider.scrollLeft -= loopWidth();
            slider.style.scrollSnapType = '';
        }
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(setActive);
        }
    });

    setActive();

    // Autoplay (skipped for reduced-motion users)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timer = null;

    const stop = () => {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
    };

    const start = () => {
        stop();
        timer = setInterval(() => {
            slider.scrollBy({ left: step(), behavior: 'smooth' });
        }, DELAY);
    };

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('touchstart', stop, { passive: true });
    slider.addEventListener('touchend', () => setTimeout(start, 2000), { passive: true });
    document.addEventListener('visibilitychange', () => {
        document.hidden ? stop() : start();
    });

    start();
})();


/* =====================================================
   SCROLL TO TOP BUTTON
===================================================== */
(function () {
    const btn = document.querySelector('.scroll-top');

    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('show', window.scrollY > 300);
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();

/* =====================================================
   TESTIMONIAL SLIDER: AUTOPLAY + INFINITE LOOP
===================================================== */
(function () {
    const slider = document.querySelector('.testi-slider');

    if (!slider) return;

    const originals = Array.from(slider.children);
    const n = originals.length;

    // 3 sets: [clones] [originals] [clones] so you can go either direction forever
    const makeClones = () => originals.map(slide => {
        const clone = slide.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        return clone;
    });

    makeClones().forEach(c => slider.insertBefore(c, slider.firstChild));
    makeClones().forEach(c => slider.appendChild(c));

    const DELAY = 4000;
    const width = () => slider.clientWidth;

    // jump without animation or snapping
    const jumpTo = (left) => {
        slider.style.scrollSnapType = 'none';
        slider.scrollLeft = left;
        slider.style.scrollSnapType = '';
    };

    // start on the real first slide (the middle set)
    const init = () => jumpTo(n * width());
    requestAnimationFrame(init);
    window.addEventListener('load', init);

    // when scrolling stops, silently move back into the middle set
    let idleTimer = null;
    const normalize = () => {
        const idx = Math.round(slider.scrollLeft / width());
        if (idx < n)            jumpTo((idx + n) * width());
        else if (idx >= 2 * n)  jumpTo((idx - n) * width());
    };

    slider.addEventListener('scroll', () => {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(normalize, 120);
    });

    // keep the position correct when the window is resized
    window.addEventListener('resize', () => {
        const idx = ((Math.round(slider.scrollLeft / width()) % n) + n) % n;
        jumpTo((idx + n) * width());
    });

    // autoplay (skipped for reduced-motion users; swipe still loops)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timer = null;

    const stop = () => {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
    };

    const start = () => {
        stop();
        timer = setInterval(() => {
            slider.scrollBy({ left: width(), behavior: 'smooth' });
        }, DELAY);
    };

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('touchstart', stop, { passive: true });
    slider.addEventListener('touchend', () => setTimeout(start, 2000), { passive: true });
    document.addEventListener('visibilitychange', () => {
        document.hidden ? stop() : start();
    });

    start();
})();