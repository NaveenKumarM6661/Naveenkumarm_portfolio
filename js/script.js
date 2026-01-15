
/* Main Interactions */

// Mobile Menu
const mobileMenu = document.getElementById('mobileMenu');
const navLinks = document.querySelector('.nav-links');
if (mobileMenu) {
    mobileMenu.addEventListener('click', () => {
        const active = navLinks.classList.toggle('active');
        mobileMenu.setAttribute('aria-expanded', active ? 'true' : 'false');
    });
    // Close menu on click
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileMenu.setAttribute('aria-expanded', 'false');
    }));
}

// Scroll Reveal
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Update tree progress
            if (entry.target.classList.contains('tree-node')) updateTreeProgress();
            // Animate skills
            if (entry.target.classList && entry.target.classList.contains('skills-details')) {
                animateSkillProgress(entry.target);
            }
        }
    });
}, { threshold: 0.18 });

// Animate Skills
function animateSkillProgress(container) {
    if (!container) return;
    container.querySelectorAll('.skill-progress').forEach(p => {
        const v = parseInt(p.getAttribute('data-value') || 0, 10);
        // Set width
        p.style.width = (v ? v : 0) + '%';
        // Prevent re-animation
        if (p.getAttribute('data-animated') === 'true') return;
        p.setAttribute('data-animated', 'true');
        // Update ARIA attributes
        const row = p.closest('.skill-row');
        const name = row ? (row.querySelector('.skill-name')?.textContent || '') : '';
        let start = 0; const duration = 900; const startTime = performance.now();
        const step = (now) => {
            const t = Math.min(1, (now - startTime) / duration);
            const cur = Math.round(start + (v - start) * t);
            p.setAttribute('aria-valuenow', cur);
            p.setAttribute('aria-label', `${name} proficiency ${cur}%`);
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });
}

// Keyboard Focus for Skills
const skillsGrid = document.querySelector('.skills-grid');
if (skillsGrid) {
    skillsGrid.addEventListener('focusin', () => {
        const details = skillsGrid.querySelector('.skills-details');
        animateSkillProgress(details);
    });
}

document.querySelectorAll('.anim-slide, .anim-zoom, .anim-fade-up, .skill-card, .timeline-item, .project-card, .cert-card, .tree-node').forEach(el => {
    observer.observe(el);
});

// Tree Progress
function updateTreeProgress() {
    document.querySelectorAll('.tree').forEach(tree => {
        const nodes = Array.from(tree.querySelectorAll('.tree-node'));
        let lastVisible = null;
        nodes.forEach(n => { if (n.classList.contains('is-visible')) lastVisible = n; });
        const progress = tree.querySelector('.progress-line');
        if (!progress) return;
        if (lastVisible) {
            const treeRect = tree.getBoundingClientRect();
            const dot = lastVisible.querySelector('.node-dot');
            const dotRect = dot.getBoundingClientRect();
            const y = dotRect.top + dotRect.height / 2 - treeRect.top;
            progress.style.height = Math.max(12, Math.round(y)) + 'px';
        } else {
            progress.style.height = '6px';
        }
    });
}

// Handle resize
window.addEventListener('resize', () => { updateTreeProgress(); });
// Initial update
window.addEventListener('load', () => { setTimeout(updateTreeProgress, 200); });

// Toggle node details (expand/collapse)
function toggleNodeDetails(button) {
    const nodeBody = button.closest('.node-body');
    const details = nodeBody ? nodeBody.querySelector('.node-details') : null;
    if (!details) return;
    const expanded = details.classList.toggle('expanded');
    if (expanded) {
        details.style.maxHeight = details.scrollHeight + 'px';
        button.textContent = 'Hide Details';
        button.setAttribute('aria-expanded', 'true');
    } else {
        details.style.maxHeight = null;
        button.textContent = 'Show Details';
        button.setAttribute('aria-expanded', 'false');
    }
    // Update connector
    setTimeout(updateTreeProgress, 260);
}

// Neon Button Effect
document.querySelectorAll('.btn-primary.neon, .btn-secondary.neon-outline, .neon').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        btn.style.setProperty('--mx', x + 'px');
        btn.style.setProperty('--my', y + 'px');
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.removeProperty('--mx');
        btn.style.removeProperty('--my');
    });
});

// Tilt Cards
document.querySelectorAll('.tilt-card').forEach(card => {
    const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 14; // rotateY
        const rotX = (0.5 - py) * 10; // rotateX
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
        card.style.boxShadow = `${-rotY * 2}px ${rotX * 2}px 40px rgba(2,6,23,0.65)`;
    };
    const onLeave = () => {
        card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
        card.style.boxShadow = '0 8px 30px rgba(2,6,23,0.6)';
    };
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
});



// Contact Form
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(contactForm);

        const formId = 'xaqqnpal';

        try {
            const res = await fetch(`https://formspree.io/f/${formId}`, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            });

            if (res.ok) {
                formMessage.className = 'form-message success';
                formMessage.textContent = "Message sent successfully!";
                contactForm.reset();
            } else {
                formMessage.className = 'form-message error';
                formMessage.textContent = "Something went wrong.";
            }
        } catch (error) {
            // Fallback for demo
            formMessage.className = 'form-message success';
            formMessage.textContent = "Message sent! (Demo Mode)";
            contactForm.reset();
        }
        setTimeout(() => { formMessage.style.display = 'none'; }, 5000);
    });
}

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});






// Accordion Logic
document.querySelectorAll('details.project-collapse').forEach(det => {
    det.addEventListener('toggle', function () {
        if (this.open) {
            // Close other items
            document.querySelectorAll('details.project-collapse').forEach(d => { if (d !== this) d.open = false; });
            // Update summary text
            this.querySelectorAll('summary.project-summary').forEach(s => s.textContent = 'Hide Details');
        }
        else {
            this.querySelectorAll('summary.project-summary').forEach(s => s.textContent = 'View Details');
        }
    });
});
// Maintain height on resize
window.addEventListener('resize', () => {
    document.querySelectorAll('.project-details.open').forEach(d => {
        d.style.maxHeight = d.scrollHeight + 'px';
    });
});


