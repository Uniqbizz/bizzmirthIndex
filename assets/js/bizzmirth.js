/* ===== Fade-in on scroll ===== */
(function () {
    const targets = [
        '.hero-title', '.hero-icon', '.joined',
        '.hero-desc', '.btn-book', '.tour-slider'
    ];
    const els = [];
    targets.forEach((sel, i) => {
        document.querySelectorAll(sel).forEach(el => {
            el.classList.add('reveal');
            el.style.transitionDelay = (i * 0.1) + 's';
            els.push(el);
        });
    });

    if (!('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('in-view'));
        return;
    }
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    els.forEach(el => io.observe(el));
})();

/* ===== Tour slider: autoplay + infinite loop ===== */
(function () {
    const slider = document.querySelector('.tour-slider');
    if (!slider) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const originals = Array.from(slider.children);
    originals.forEach(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach(a => a.tabIndex = -1);
        slider.appendChild(clone);
    });

    const GAP = 20;
    const DELAY = 3000;
    const step = () => originals[0].offsetWidth + GAP;
    const loopWidth = () => step() * originals.length;

    let timer = null;
    const start = () => { stop(); timer = setInterval(() => {
        slider.scrollBy({ left: step(), behavior: 'smooth' });
    }, DELAY); };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

    // When we reach the first clone, silently jump back to the real first card
    slider.addEventListener('scroll', () => {
        if (slider.scrollLeft >= loopWidth()) {
            slider.style.scrollSnapType = 'none';
            slider.scrollLeft -= loopWidth();
            slider.style.scrollSnapType = '';
        }
    });

    // Pause on hover / touch, resume afterwards
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('touchstart', stop, { passive: true });
    slider.addEventListener('touchend', () => setTimeout(start, 2000), { passive: true });

    // Don't run while the tab is hidden
    document.addEventListener('visibilitychange', () => {
        document.hidden ? stop() : start();
    });

    start();
})();