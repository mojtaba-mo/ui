/* =========================================================
   GALLERY.JS — مدیریت گالری و لایت‌باکس
   ========================================================= */

(function () {
    'use strict';

    /**
     * کلاس گالری
     * مسئول مدیریت لایت‌باکس و ناوبری بین تصاویر
     */
    class Gallery {
        constructor() {
            this.lightbox = document.getElementById('lightbox');
            this.lbImage = document.getElementById('lbImage');
            this.lbCaption = document.getElementById('lbCaption');
            this.closeBtn = document.getElementById('lbClose');
            this.prevBtn = document.getElementById('lbPrev');
            this.nextBtn = document.getElementById('lbNext');

            this.items = [];
            this.currentIndex = 0;
            this.isOpen = false;
        }

        /**
         * راه‌اندازی
         */
        init() {
            if (!this.lightbox) {
                console.log('[Gallery] لایت‌باکس یافت نشد');
                return;
            }

            this.collectItems();
            this.bindEvents();
            this.setupAccessibility();

            console.log('[Gallery] راه‌اندازی شد');
        }

        /**
         * جمع‌آوری آیتم‌های گالری
         */
        collectItems() {
            const galleryItems = document.querySelectorAll('.gg-item');
            this.items = Array.from(galleryItems).map(item => {
                const placeholder = item.querySelector('.ggi-placeholder');
                const title = item.querySelector('.ggio-title');
                const bg = placeholder ? placeholder.style.backgroundColor : '#1E3A8A';
                const label = title ? title.textContent : '';

                return {
                    element: item,
                    background: bg,
                    title: label
                };
            });
        }

        /**
         * اتصال رویدادها
         */
        bindEvents() {
            // کلیک روی آیتم‌ها
            this.items.forEach((item, index) => {
                item.element.addEventListener('click', () => {
                    this.open(index);
                });

                // پشتیبانی از کیبورد
                item.element.setAttribute('tabindex', '0');
                item.element.setAttribute('role', 'button');
                item.element.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.open(index);
                    }
                });
            });

            // دکمه بستن
            if (this.closeBtn) {
                this.closeBtn.addEventListener('click', () => this.close());
            }

            // دکمه قبلی
            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', () => this.prev());
            }

            // دکمه بعدی
            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', () => this.next());
            }

            // کلیک روی پس‌زمینه لایت‌باکس
            this.lightbox.addEventListener('click', (e) => {
                if (e.target === this.lightbox) {
                    this.close();
                }
            });

            // کلیدهای کیبورد
            document.addEventListener('keydown', (e) => {
                if (!this.isOpen) return;

                switch (e.key) {
                    case 'Escape':
                        this.close();
                        break;
                    case 'ArrowRight':
                        this.prev();
                        break;
                    case 'ArrowLeft':
                        this.next();
                        break;
                }
            });

            // Swipe برای موبایل
            this.setupSwipe();
        }

        /**
         * باز کردن لایت‌باکس
         */
        open(index) {
            if (index < 0 || index >= this.items.length) return;

            this.currentIndex = index;
            this.isOpen = true;
            this.updateContent();
            this.lightbox.classList.add('is-open');
            document.body.style.overflow = 'hidden';

            // فوکوس روی دکمه بستن
            if (this.closeBtn) {
                setTimeout(() => this.closeBtn.focus(), 100);
            }
        }

        /**
         * بستن لایت‌باکس
         */
        close() {
            this.isOpen = false;
            this.lightbox.classList.remove('is-open');
            document.body.style.overflow = '';

            // بازگرداندن فوکوس
            if (this.items[this.currentIndex]) {
                this.items[this.currentIndex].element.focus();
            }
        }

        /**
         * تصویر قبلی
         */
        prev() {
            const newIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
            this.currentIndex = newIndex;
            this.updateContent();
        }

        /**
         * تصویر بعدی
         */
        next() {
            const newIndex = (this.currentIndex + 1) % this.items.length;
            this.currentIndex = newIndex;
            this.updateContent();
        }

        /**
         * به‌روزرسانی محتوا
         */
        updateContent() {
            const item = this.items[this.currentIndex];
            if (!item) return;

            if (this.lbImage) {
                this.lbImage.style.backgroundColor = item.background;
                this.lbImage.textContent = item.title;
            }

            if (this.lbCaption) {
                this.lbCaption.textContent = item.title;
            }
        }

        /**
         * تنظیم Swipe برای موبایل
         */
        setupSwipe() {
            let startX = 0;
            let endX = 0;

            this.lightbox.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
            }, { passive: true });

            this.lightbox.addEventListener('touchmove', (e) => {
                endX = e.touches[0].clientX;
            }, { passive: true });

            this.lightbox.addEventListener('touchend', () => {
                const swipeDistance = startX - endX;
                const threshold = 50;

                if (Math.abs(swipeDistance) > threshold) {
                    if (swipeDistance > 0) {
                        // Swipe به چپ → بعدی (در RTL)
                        this.prev();
                    } else {
                        // Swipe به راست → قبلی (در RTL)
                        this.next();
                    }
                }
            });
        }

        /**
         * تنظیمات دسترسی‌پذیری
         */
        setupAccessibility() {
            this.lightbox.setAttribute('aria-modal', 'true');
            this.lightbox.setAttribute('role', 'dialog');

            if (this.closeBtn) this.closeBtn.setAttribute('aria-label', 'بستن');
            if (this.prevBtn) this.prevBtn.setAttribute('aria-label', 'تصویر قبلی');
            if (this.nextBtn) this.nextBtn.setAttribute('aria-label', 'تصویر بعدی');
        }
    }

    // راه‌اندازی
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            const gallery = new Gallery();
            gallery.init();
            window.ShahniaGallery = gallery;
        });
    } else {
        const gallery = new Gallery();
        gallery.init();
        window.ShahniaGallery = gallery;
    }
})();