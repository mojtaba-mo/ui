/* =========================================================
   NAVIGATION.JS — مدیریت منو و ناوبری
   ========================================================= */

(function () {
    'use strict';

    /**
     * کلاس ناوبری
     * مسئول مدیریت منوی موبایل و هدر چسبان
     */
    class Navigation {
        constructor() {
            this.toggle = document.getElementById('navToggle');
            this.nav = document.getElementById('mainNav');
            this.header = document.getElementById('siteHeader');
            this.body = document.body;
            this.isOpen = false;
        }

        /**
         * راه‌اندازی
         */
        init() {
            if (!this.toggle || !this.nav) {
                console.warn('[Navigation] عناصر منو یافت نشد');
                return;
            }

            this.bindEvents();
            this.setupAccessibility();
            this.handleResize();

            console.log('[Navigation] راه‌اندازی شد');
        }

        /**
         * اتصال رویدادها
         */
        bindEvents() {
            // کلیک روی دکمه منو
            this.toggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMenu();
            });

            // بستن منو با کلیک روی لینک
            const navLinks = this.nav.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    if (this.isOpen) {
                        this.closeMenu();
                    }
                });
            });

            // بستن با کلید Escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.closeMenu();
                    this.toggle.focus();
                }
            });

            // بستن با کلیک بیرون از منو
            document.addEventListener('click', (e) => {
                if (this.isOpen &&
                    !this.nav.contains(e.target) &&
                    !this.toggle.contains(e.target)) {
                    this.closeMenu();
                }
            });

            // مدیریت تغییر اندازه صفحه
            window.addEventListener('resize', () => {
                this.handleResize();
            });
        }

        /**
         * باز/بسته کردن منو
         */
        toggleMenu() {
            if (this.isOpen) {
                this.closeMenu();
            } else {
                this.openMenu();
            }
        }

        /**
         * باز کردن منو
         */
        openMenu() {
            this.isOpen = true;
            this.nav.classList.add('is-open');
            this.toggle.classList.add('is-active');
            this.toggle.setAttribute('aria-expanded', 'true');
            this.body.style.overflow = 'hidden';

            // فوکوس روی اولین لینک
            const firstLink = this.nav.querySelector('.nav-link');
            if (firstLink) {
                setTimeout(() => firstLink.focus(), 100);
            }
        }

        /**
         * بستن منو
         */
        closeMenu() {
            this.isOpen = false;
            this.nav.classList.remove('is-open');
            this.toggle.classList.remove('is-active');
            this.toggle.setAttribute('aria-expanded', 'false');
            this.body.style.overflow = '';
        }

        /**
         * تنظیمات دسترسی‌پذیری
         */
        setupAccessibility() {
            // تنظیم aria-label
            this.toggle.setAttribute('aria-label', 'باز کردن منو');
            this.toggle.setAttribute('aria-controls', 'mainNav');

            // تله فوکوس در منوی باز
            this.nav.addEventListener('keydown', (e) => {
                if (!this.isOpen || e.key !== 'Tab') return;

                const focusable = this.nav.querySelectorAll(
                    'a[href], button:not([disabled]), input:not([disabled])'
                );

                if (focusable.length === 0) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            });
        }

        /**
         * مدیریت تغییر اندازه صفحه
         */
        handleResize() {
            const width = window.innerWidth;

            // در صفحات بزرگ، منو را ببند
            if (width > 992 && this.isOpen) {
                this.closeMenu();
            }
        }

        /**
         * به‌روزرسانی آیتم فعال بر اساس صفحه
         */
        static updateActiveLink() {
            const currentPage = window.location.pathname.split('/').pop() || 'index.html';
            const navLinks = document.querySelectorAll('.nav-link');

            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                const parent = link.closest('.nav-item');

                if (href === currentPage ||
                    (currentPage === '' && href === 'index.html')) {
                    parent.classList.add('active');
                } else {
                    parent.classList.remove('active');
                }
            });
        }
    }

    // در دسترس قرار دادن در سطح جهانی
    window.Navigation = Navigation;

    // به‌روزرسانی لینک فعال
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            Navigation.updateActiveLink();
        });
    } else {
        Navigation.updateActiveLink();
    }
})();