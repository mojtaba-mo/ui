/* =========================================================
   APP.JS — راه‌اندازی اصلی برنامه
   ========================================================= */

(function () {
    'use strict';

    /**
     * کلاس اصلی برنامه
     * مسئول هماهنگی بین ماژول‌های مختلف
     */
    class App {
        constructor() {
            this.modules = {};
            this.isReady = false;
        }

        /**
         * راه‌اندازی اولیه برنامه
         */
        init() {
            if (this.isReady) return;

            console.log('[App] در حال راه‌اندازی...');

            // منتظر بارگذاری کامل DOM
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.onReady());
            } else {
                this.onReady();
            }
        }

        /**
         * پس از آماده‌شدن DOM
         */
        onReady() {
            this.isReady = true;

            // راه‌اندازی ماژول‌ها
            this.initNavigation();
            this.initAnimations();
            this.initStats();
            this.initTestimonials();
            this.initPortfolioFilter();
            this.initGalleryFilter();
            this.initFAQ();
            this.initSmoothScroll();
            this.initHeaderScroll();

            console.log('[App] راه‌اندازی کامل شد');
        }

        /**
         * راه‌اندازی ناوبری
         */
        initNavigation() {
            if (typeof Navigation === 'undefined') return;
            this.modules.navigation = new Navigation();
            this.modules.navigation.init();
        }

        /**
         * راه‌اندازی انیمیشن‌ها
         */
        initAnimations() {
            if (typeof Animations === 'undefined') return;
            this.modules.animations = new Animations();
            this.modules.animations.init();
        }

        /**
         * راه‌اندازی شمارنده آمار
         */
        initStats() {
            const statNumbers = document.querySelectorAll('.si-number[data-count]');
            if (statNumbers.length === 0) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            statNumbers.forEach(el => observer.observe(el));
        }

        /**
         * انیمیشن شمارنده
         */
        animateCounter(element) {
            const target = parseInt(element.getAttribute('data-count'), 10);
            const duration = 2000;
            const startTime = performance.now();
            const startValue = 0;

            const toPersianDigits = (num) => {
                const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
                return num.toString().replace(/\d/g, d => persianDigits[d]);
            };

            const update = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // easing function
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentValue = Math.floor(startValue + (target - startValue) * easeOut);

                element.textContent = toPersianDigits(currentValue);

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    element.textContent = toPersianDigits(target);
                }
            };

            requestAnimationFrame(update);
        }

        /**
         * راه‌اندازی اسلایدر گواهی‌ها
         */
        initTestimonials() {
            const slider = document.getElementById('testimonialsSlider');
            if (!slider) return;

            const cards = slider.querySelectorAll('.testimonial-card');
            const dots = slider.querySelectorAll('.ts-dot');
            const prevBtn = slider.querySelector('.ts-prev');
            const nextBtn = slider.querySelector('.ts-next');

            if (cards.length === 0) return;

            let currentIndex = 0;
            let autoPlayInterval;

            const showCard = (index) => {
                cards.forEach((card, i) => {
                    card.classList.toggle('is-active', i === index);
                });
                dots.forEach((dot, i) => {
                    dot.classList.toggle('active', i === index);
                });
                currentIndex = index;
            };

            const next = () => {
                const nextIndex = (currentIndex + 1) % cards.length;
                showCard(nextIndex);
            };

            const prev = () => {
                const prevIndex = (currentIndex - 1 + cards.length) % cards.length;
                showCard(prevIndex);
            };

            const startAutoPlay = () => {
                autoPlayInterval = setInterval(next, 6000);
            };

            const stopAutoPlay = () => {
                clearInterval(autoPlayInterval);
            };

            // اولین کارت فعال
            showCard(0);

            // رویدادها
            if (nextBtn) nextBtn.addEventListener('click', () => {
                stopAutoPlay();
                next();
                startAutoPlay();
            });

            if (prevBtn) prevBtn.addEventListener('click', () => {
                stopAutoPlay();
                prev();
                startAutoPlay();
            });

            dots.forEach((dot, i) => {
                dot.addEventListener('click', () => {
                    stopAutoPlay();
                    showCard(i);
                    startAutoPlay();
                });
            });

            // شروع پخش خودکار
            startAutoPlay();

            // توقف در هاور
            slider.addEventListener('mouseenter', stopAutoPlay);
            slider.addEventListener('mouseleave', startAutoPlay);
        }

        /**
         * فیلتر پورتفولیو
         */
        initPortfolioFilter() {
            const filterBtns = document.querySelectorAll('.pf-btn');
            const items = document.querySelectorAll('.pm-item');

            if (filterBtns.length === 0 || items.length === 0) return;

            filterBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const filter = btn.getAttribute('data-filter');

                    // به‌روزرسانی دکمه فعال
                    filterBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    // فیلتر آیتم‌ها
                    items.forEach(item => {
                        const category = item.getAttribute('data-category');
                        if (filter === 'all' || category === filter) {
                            item.classList.remove('is-hidden');
                            item.style.animation = 'fadeIn 0.5s var(--ease-out)';
                        } else {
                            item.classList.add('is-hidden');
                        }
                    });
                });
            });
        }

        /**
         * فیلتر گالری
         */
        initGalleryFilter() {
            const filterBtns = document.querySelectorAll('.gf-btn');
            const items = document.querySelectorAll('.gg-item');

            if (filterBtns.length === 0 || items.length === 0) return;

            filterBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const filter = btn.getAttribute('data-filter');

                    filterBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    items.forEach(item => {
                        const category = item.getAttribute('data-category');
                        if (filter === 'all' || category === filter) {
                            item.classList.remove('is-hidden');
                        } else {
                            item.classList.add('is-hidden');
                        }
                    });
                });
            });
        }

        /**
         * آکاردئون FAQ
         */
        initFAQ() {
            const faqItems = document.querySelectorAll('.faq-item');
            if (faqItems.length === 0) return;

            faqItems.forEach(item => {
                const question = item.querySelector('.fi-question');
                if (!question) return;

                question.addEventListener('click', () => {
                    const isOpen = item.classList.contains('is-open');

                    // بستن همه
                    faqItems.forEach(fi => {
                        fi.classList.remove('is-open');
                        const q = fi.querySelector('.fi-question');
                        if (q) q.setAttribute('aria-expanded', 'false');
                    });

                    // باز کردن این (اگر بسته بود)
                    if (!isOpen) {
                        item.classList.add('is-open');
                        question.setAttribute('aria-expanded', 'true');
                    }
                });
            });
        }

        /**
         * اسکرول نرم برای لینک‌های داخلی
         */
        initSmoothScroll() {
            const links = document.querySelectorAll('a[href^="#"]');
            links.forEach(link => {
                link.addEventListener('click', (e) => {
                    const href = link.getAttribute('href');
                    if (href === '#' || href.length < 2) return;

                    const target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        const offset = 80;
                        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;

                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    }
                });
            });
        }

        /**
         * تغییر هدر هنگام اسکرول
         */
        initHeaderScroll() {
            const header = document.getElementById('siteHeader');
            if (!header) return;

            let lastScroll = 0;
            const scrollThreshold = 50;

            window.addEventListener('scroll', () => {
                const currentScroll = window.pageYOffset;

                if (currentScroll > scrollThreshold) {
                    header.classList.add('is-scrolled');
                } else {
                    header.classList.remove('is-scrolled');
                }

                lastScroll = currentScroll;
            }, { passive: true });
        }
    }

    // راه‌اندازی برنامه
    const app = new App();
    app.init();

    // در دسترس قرار دادن در console برای دیباگ
    window.ShahniaApp = app;
})();