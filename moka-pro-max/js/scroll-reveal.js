(function () {
    'use strict';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.reveal').forEach(function (el) {
            el.classList.add('is-visible');
        });
        return;
    }

    var SELECTORS = [
        '.home-hero',
        '.hero-section',
        '.section-divider',
        '.section-head',
        '.feature-box',
        '.feature-row',
        '.review-card',
        '.gallery-item',
        '.product-card',
        '.benefit-card',
        '.use-case-card',
        '.step-card',
        '.trust-item',
        '.faq-item',
        '.order-form',
        '.hero-price-bar',
        '.trust-strip',
        '.home-video-wrap',
        '.short-video-embed'
    ].join(',');

    function init() {
        var nodes = document.querySelectorAll(SELECTORS);
        if (!nodes.length) {
            return;
        }

        if (!('IntersectionObserver' in window)) {
            return;
        }

        var order = 0;
        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    var el = entry.target;
                    if (entry.isIntersecting) {
                        el.classList.add('is-visible');
                        observer.unobserve(el);
                    } else if (!el.classList.contains('reveal') && entry.boundingClientRect.top > 0) {
                        // only what is still below the screen is hidden and slides in later:
                        // what the visitor already sees never disappears
                        el.style.setProperty('--reveal-delay', (order++ % 5) * 70 + 'ms');
                        el.classList.add('reveal');
                    }
                });
            },
            { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0 }
        );

        nodes.forEach(function (el) {
            observer.observe(el);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
