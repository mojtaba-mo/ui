/* =========================================================
   FORM.JS — مدیریت فرم تماس و اعتبارسنجی
   ========================================================= */

(function () {
    'use strict';

    /**
     * کلاس فرم
     * مسئول اعتبارسنجی و ارسال فرم تماس
     */
    class ContactForm {
        constructor(formElement) {
            this.form = formElement;
            this.status = document.getElementById('formStatus');
            this.fields = {};
            this.errors = {};
        }

        /**
         * راه‌اندازی
         */
        init() {
            if (!this.form) {
                console.warn('[Form] فرم یافت نشد');
                return;
            }

            this.collectFields();
            this.bindEvents();

            console.log('[Form] راه‌اندازی شد');
        }

        /**
         * جمع‌آوری فیلدها
         */
        collectFields() {
            const inputs = this.form.querySelectorAll('[name]');
            inputs.forEach(input => {
                const name = input.getAttribute('name');
                this.fields[name] = input;
            });
        }

        /**
         * اتصال رویدادها
         */
        bindEvents() {
            // ارسال فرم
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSubmit();
            });

            // اعتبارسنجی لحظه‌ای
            Object.values(this.fields).forEach(field => {
                field.addEventListener('blur', () => {
                    this.validateField(field);
                });

                field.addEventListener('input', () => {
                    if (field.classList.contains('is-invalid')) {
                        this.validateField(field);
                    }
                });
            });
        }

        /**
         * اعتبارسنجی کل فرم
         */
        validate() {
            let isValid = true;
            this.errors = {};

            // نام
            const name = this.fields.name;
            if (!name.value.trim() || name.value.trim().length < 3) {
                this.errors.name = 'لطفاً نام کامل خود را وارد کنید (حداقل ۳ حرف)';
                isValid = false;
            }

            // ایمیل
            const email = this.fields.email;
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
                this.errors.email = 'لطفاً یک ایمیل معتبر وارد کنید';
                isValid = false;
            }

            // شماره تماس (اختیاری اما اگر وارد شد باید معتبر باشد)
            const phone = this.fields.phone;
            if (phone.value.trim()) {
                const phoneRegex = /^[\d\s\-+()]{8,}$/;
                if (!phoneRegex.test(phone.value.trim())) {
                    this.errors.phone = 'شماره تماس معتبر نیست';
                    isValid = false;
                }
            }

            // موضوع
            const subject = this.fields.subject;
            if (!subject.value) {
                this.errors.subject = 'لطفاً موضوع را انتخاب کنید';
                isValid = false;
            }

            // پیام
            const message = this.fields.message;
            if (!message.value.trim() || message.value.trim().length < 10) {
                this.errors.message = 'لطفاً پیام خود را بنویسید (حداقل ۱۰ حرف)';
                isValid = false;
            }

            // رضایت‌نامه
            const consent = this.fields.consent;
            if (!consent.checked) {
                this.errors.consent = 'لطفاً با شرایط استفاده موافقت کنید';
                isValid = false;
            }

            return isValid;
        }

        /**
         * اعتبارسنجی یک فیلد
         */
        validateField(field) {
            const name = field.getAttribute('name');
            const errorEl = this.form.querySelector(`[data-error="${name}"]`);

            let errorMsg = '';

            switch (name) {
                case 'name':
                    if (!field.value.trim() || field.value.trim().length < 3) {
                        errorMsg = 'نام کامل الزامی است';
                    }
                    break;
                case 'email':
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!field.value.trim() || !emailRegex.test(field.value.trim())) {
                        errorMsg = 'ایمیل معتبر نیست';
                    }
                    break;
                case 'phone':
                    if (field.value.trim()) {
                        const phoneRegex = /^[\d\s\-+()]{8,}$/;
                        if (!phoneRegex.test(field.value.trim())) {
                            errorMsg = 'شماره تماس معتبر نیست';
                        }
                    }
                    break;
                case 'subject':
                    if (!field.value) {
                        errorMsg = 'موضوع را انتخاب کنید';
                    }
                    break;
                case 'message':
                    if (!field.value.trim() || field.value.trim().length < 10) {
                        errorMsg = 'پیام الزامی است';
                    }
                    break;
                case 'consent':
                    if (!field.checked) {
                        errorMsg = 'موافقت الزامی است';
                    }
                    break;
            }

            if (errorMsg) {
                field.classList.add('is-invalid');
                if (errorEl) errorEl.textContent = errorMsg;
            } else {
                field.classList.remove('is-invalid');
                if (errorEl) errorEl.textContent = '';
            }
        }

        /**
         * نمایش خطاها
         */
        showErrors() {
            Object.keys(this.errors).forEach(name => {
                const field = this.fields[name];
                const errorEl = this.form.querySelector(`[data-error="${name}"]`);

                if (field) field.classList.add('is-invalid');
                if (errorEl) errorEl.textContent = this.errors[name];
            });
        }

        /**
         * پاک کردن خطاها
         */
        clearErrors() {
            this.form.querySelectorAll('.is-invalid').forEach(el => {
                el.classList.remove('is-invalid');
            });
            this.form.querySelectorAll('.form-error').forEach(el => {
                el.textContent = '';
            });
        }

        /**
         * مدیریت ارسال
         */
        handleSubmit() {
            this.clearErrors();

            if (!this.validate()) {
                this.showErrors();
                this.showStatus('لطفاً خطاهای فرم را برطرف کنید', 'error');

                // فوکوس روی اولین فیلد خطا
                const firstError = this.form.querySelector('.is-invalid');
                if (firstError) firstError.focus();
                return;
            }

            // شبیه‌سازی ارسال
            this.submitForm();
        }

        /**
         * ارسال فرم
         */
        submitForm() {
            const submitBtn = this.form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;

            // غیرفعال کردن دکمه
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>در حال ارسال...</span>';

            // جمع‌آوری داده‌ها
            const formData = new FormData(this.form);
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value;
            });

            console.log('[Form] داده‌های ارسالی:', data);

            // شبیه‌سازی تأخیر شبکه
            setTimeout(() => {
                // موفقیت
                this.showStatus('پیام شما با موفقیت ارسال شد. به زودی با شما تماس خواهیم گرفت.', 'success');
                this.form.reset();
                this.clearErrors();

                // بازگرداندن دکمه
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }, 1500);
        }

        /**
         * نمایش وضعیت
         */
        showStatus(message, type) {
            if (!this.status) return;

            this.status.textContent = message;
            this.status.className = 'form-status';
            this.status.classList.add(type === 'success' ? 'is-success' : 'is-error');

            // مخفی کردن پس از ۵ ثانیه
            setTimeout(() => {
                this.status.classList.remove('is-success', 'is-error');
            }, 5000);
        }
    }

    // راه‌اندازی
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            const formElement = document.getElementById('contactForm');
            if (formElement) {
                const form = new ContactForm(formElement);
                form.init();
                window.ShahniaForm = form;
            }
        });
    } else {
        const formElement = document.getElementById('contactForm');
        if (formElement) {
            const form = new ContactForm(formElement);
            form.init();
            window.ShahniaForm = form;
        }
    }
})();