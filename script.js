(() => {
    function initContactDetails() {
        const phone = '8770152422';
        const email = 'madhawvearma@gmail.com';
        const insta = 'madhaw.18';
        const hrefPhone = `tel:${phone}`;
        const hrefEmail = `mailto:${email}`;
        const hrefInsta = `https://instagram.com/${insta}`;

        let container = document.getElementById('contact-details');
        if (!container) {
            container = document.createElement('div');
            container.id = 'contact-details';
            container.style.cssText = 'position:fixed;right:12px;bottom:12px;background:#fff;padding:8px 12px;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.12);font-family:system-ui,sans-serif;z-index:9999';
            document.body.appendChild(container);
        }

        container.innerHTML = `
            <a href="${hrefPhone}" style="margin-right:8px;color:inherit;text-decoration:none;" aria-label="Call ${phone}">${phone}</a>
            <a href="${hrefEmail}" style="margin-right:8px;color:inherit;text-decoration:none;" aria-label="Email ${email}">${email}</a>
            <a href="${hrefInsta}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none;" aria-label="Instagram ${insta}">@${insta}</a>
        `;
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initContactDetails);
    else initContactDetails();
})();

(() => {
    "use strict";

    const qs = (s, ctx = document) => ctx.querySelector(s);
    const qsa = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

    // DOM ready
    document.addEventListener("DOMContentLoaded", () => {
        initSmoothScroll();
        initNavToggle();
        initThemeToggle();
        initYear();
        initImageZoom();
        initFormValidation();
    });

    // Smooth scrolling for internal anchors
    function initSmoothScroll() {
        qsa('a[href^="#"]').forEach(a => {
            a.addEventListener("click", (e) => {
                const id = a.getAttribute("href").slice(1);
                const target = document.getElementById(id);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                    history.replaceState(null, "", `#${id}`);
                }
            });
        });
    }

    // Mobile/menu toggle: element with id="menu-toggle", nav id="main-nav"
    function initNavToggle() {
        const btn = qs("#menu-toggle");
        const nav = qs("#main-nav");
        if (!btn || !nav) return;
        btn.addEventListener("click", () => {
            const open = nav.classList.toggle("open");
            btn.setAttribute("aria-expanded", String(open));
        });
        // close nav when a link is clicked
        nav.addEventListener("click", (e) => {
            if (e.target.tagName === "A") nav.classList.remove("open");
        });
    }

    // Theme toggle with persistence: button id="theme-toggle"
    function initThemeToggle() {
        const key = "verma_theme";
        const btn = qs("#theme-toggle");
        const root = document.documentElement;
        if (!btn) return;
        const apply = (t) => {
            root.setAttribute("data-theme", t);
            btn.textContent = t === "dark" ? "Light" : "Dark";
        };
        const saved = localStorage.getItem(key) || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        apply(saved);
        btn.addEventListener("click", () => {
            const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            apply(next);
            localStorage.setItem(key, next);
        });
    }

    // Fill current year into element with id="year"
    function initYear() {
        const el = qs("#year");
        if (el) el.textContent = new Date().getFullYear();
    }

    // Image zoom modal for images with class "zoomable"
    function initImageZoom() {
        const images = qsa("img.zoomable");
        if (!images.length) return;

        let modal = null;

        function createModal() {
            modal = document.createElement("div");
            modal.className = "img-modal";
            modal.innerHTML = `
                <div class="img-modal-backdrop" style="position:fixed;inset:0;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;z-index:9999;">
                    <img style="max-width:90%;max-height:90%;box-shadow:0 10px 30px rgba(0,0,0,.5);" alt="">
                </div>
            `;
            document.body.appendChild(modal);
            modal.addEventListener("click", (e) => {
                if (e.target === modal || e.target.classList.contains("img-modal-backdrop")) closeModal();
            });
            document.addEventListener("keydown", onKey);
        }

        function openModal(src, alt) {
            if (!modal) createModal();
            const img = modal.querySelector("img");
            img.src = src;
            img.alt = alt || "";
            modal.style.display = "block";
        }

        function closeModal() {
            if (!modal) return;
            modal.style.display = "none";
        }

        function onKey(e) {
            if (e.key === "Escape") closeModal();
        }

        images.forEach(img => {
            img.style.cursor = "zoom-in";
            img.addEventListener("click", () => openModal(img.src, img.alt));
        });
    }

    // Simple form validation for form id="contact-form"
    function initFormValidation() {
        const form = qs("#contact-form");
        if (!form) return;

        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        form.addEventListener("submit", async (e) => {
            const name = qs("[name=name]", form);
            const email = qs("[name=email]", form);
            const message = qs("[name=message]", form);

            clearErrors(form);

            const errors = [];
            if (!name || !name.value.trim()) errors.push({ el: name, msg: "Enter your name" });
            if (!email || !emailRe.test(email.value.trim())) errors.push({ el: email, msg: "Enter a valid email" });
            if (!message || message.value.trim().length < 10) errors.push({ el: message, msg: "Message is too short" });

            if (errors.length) {
                e.preventDefault();
                errors.forEach(({ el, msg }) => showError(el, msg));
                errors[0].el.focus();
                return;
            }

            // If form has action and method, allow normal submit; otherwise prevent and simulate success
            if (!form.action) {
                e.preventDefault();
                showFormMessage(form, "Message sent (demo).", "success");
                form.reset();
                return;
            }

            // optional: submit via fetch
            e.preventDefault();
            try {
                const data = new FormData(form);
                const res = await fetch(form.action, { method: form.method || "POST", body: data });
                if (!res.ok) throw new Error("Network error");
                showFormMessage(form, "Message sent. Thank you!", "success");
                form.reset();
            } catch (err) {
                showFormMessage(form, "Failed to send message.", "error");
            }
        });

        function showError(el, msg) {
            if (!el) return;
            const p = document.createElement("p");
            p.className = "field-error";
            p.style.color = "crimson";
            p.textContent = msg;
            el.insertAdjacentElement("afterend", p);
            el.setAttribute("aria-invalid", "true");
        }

        function clearErrors(form) {
            qsa(".field-error", form).forEach(n => n.remove());
            qsa("[aria-invalid]", form).forEach(n => n.removeAttribute("aria-invalid"));
            const note = qs(".form-message", form);
            if (note) note.remove();
        }

        function showFormMessage(form, text, type = "info") {
            const div = document.createElement("div");
            div.className = "form-message";
            div.textContent = text;
            div.style.color = type === "success" ? "green" : type === "error" ? "crimson" : "inherit";
            form.prepend(div);
            setTimeout(() => div.remove(), 5000);
        }
    }

})();(function replaceSiteName(){
    const map = [
        {re: /TechFlow/g, rep: 'School'},
        {re: /Techflow/g, rep: 'School'},
        {re: /techflow/g, rep: 'school'}
    ];

    function replaceInTextNodes(root = document.body) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while (node = walker.nextNode()) {
            let txt = node.nodeValue;
            let out = txt;
            map.forEach(m => out = out.replace(m.re, m.rep));
            if (out !== txt) node.nodeValue = out;
        }
    }

    function replaceInAttributes() {
        document.querySelectorAll('*').forEach(el => {
            Array.from(el.attributes).forEach(attr => {
                let v = attr.value;
                let out = v;
                map.forEach(m => out = out.replace(m.re, m.rep));
                if (out !== v) el.setAttribute(attr.name, out);
            });
        });
    }

    function run() {
        if (document.title) document.title = document.title.replace(/TechFlow/gi, 'School');
        replaceInTextNodes(document);
        replaceInAttributes();
        const footer = document.querySelector('.footer-bottom p');
        if (footer) footer.textContent = footer.textContent.replace(/TechFlow/gi, 'School');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();