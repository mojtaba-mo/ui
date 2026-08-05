/* =========================================================
   ANIMATIONS.JS — مدیریت انیمیشن‌های اسکرول و تعاملی
   ========================================================= */

(function () {
    'use strict';

    /**
     * کلاس انیمیشن‌ها
     * مسئول اجرای انیمیشن‌ها هنگام اسکرول و تعامل
     */
    class Animations {
        constructor() {
            this.revealElements = [];
            this.skillBars = [];
            this.observers = [];
            this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        }

        /**
         * راه‌اندازی
         */
        init() {
            if (this.prefersReducedMotion) {
                console.log('[Animations] انیمیشن‌ها به دلیل تنظیمات کاربر غیرفعال شدند');
                this.disableAnimations();
                return;
            }

            this.initRevealAnimations();
            this.initSkillBars();
            this.initHoverEffects();

            console.log('[Animations] راه‌اندازی شد');
        }

        /**
         * غیرفعال کردن انیمیشن‌ها
         */
        disableAnimations() {
            const elements = document.querySelectorAll(
                '.reveal-up, .reveal-right, .reveal-left, .reveal-scale'
            );
            elements.forEach(el => {
                el.classList.add('is-visible');
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
        }

        /**
         * انیمیشن‌های Reveal
         */
        initRevealAnimations() {
            this.revealElements = document.querySelectorAll(
                '.reveal-up, .reveal-right, .reveal-left, .reveal-scale, .tl-item, .exp-item'
            );

            if (this.revealElements.length === 0) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.15,
                rootMargin: '0px 0px -50px 0px'
            });

            this.revealElements.forEach(el => observer.observe(el));
            this.observers.push(observer);
        }

        /**
         * انیمیشن نوارهای مهارت
         */
        initSkillBars() {
            this.skillBars = document.querySelectorAll('.si-fill[data-width]');

            if (this.skillBars.length === 0) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const fill = entry.target;
                        const width = fill.getAttribute('data-width');
                        fill.style.setProperty('--target-width', width + '%');
                        fill.classList.add('is-animated');
                        observer.unobserve(fill);
                    }
                });
            }, {
                threshold: 0.5
            });

            this.skillBars.forEach(bar => observer.observe(bar));
            this.observers.push(observer);
        }

        /**
         * جلوه‌های هاور
         */
        initHoverEffects() {
            // افکت پارالاکس ظریف برای کارت‌ها
            const cards = document.querySelectorAll('.service-card, .pricing-card, .blog-card');

            cards.forEach(card => {
                card.addEventListener('mousemove', (e) => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;

                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;

                    const rotateX = (y - centerY) / 30;
                    const rotateY = (centerX - x) / 30;

                    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
                });

                card.addEventListener('mouseleave', () => {
                    card.style.transform = '';
                });
            });

            // افکت درخشش برای دکمه‌ها
            const buttons = document.querySelectorAll('.btn');
            buttons.forEach(btn => {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;

                    btn.style.setProperty('--mouse-x', x + 'px');
                    btn.style.setProperty('--mouse-y', y + 'px');
                });
            });
        }

        /**
         * پاکسازی
         */
        destroy() {
            this.observers.forEach(observer => observer.disconnect());
            this.observers = [];
        }
    }

    // در دسترس قرار دادن در سطح جهانی
    window.Animations = Animations;
})();