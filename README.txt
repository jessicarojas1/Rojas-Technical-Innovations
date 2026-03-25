╔══════════════════════════════════════════════════════════════╗
║         ROJAS TECHNICAL INNOVATIONS — Website                ║
╚══════════════════════════════════════════════════════════════╝

HOW TO LAUNCH
─────────────
Option 1 (Quickest): Double-click index.html in your file manager
  → Opens directly in your browser. All pages work locally.

Option 2 (Recommended for dev): Use VS Code Live Server extension
  → Install "Live Server" in VS Code, right-click index.html → Open with Live Server

Option 3 (Deploy online):
  → Upload the entire folder to any web host (Hostinger, Bluehost, GoDaddy, etc.)
  → Or deploy free to GitHub Pages, Netlify, or Vercel

PAGES
─────
• index.html     — Homepage (hero, services overview, about teaser, testimonials)
• services.html  — Full services detail page with CMMC, web dev, Python, PowerShell
• about.html     — Jessica's bio, skills, certifications, CMMC story
• contact.html   — Contact form + consultation booking scheduler
• admin.html     — Admin dashboard (password protected)

ADMIN DASHBOARD
───────────────
URL: admin.html
Default Password: RTI2024admin

Features:
• View all contact form submissions and consultation requests
• Calendar showing booked dates
• Mark items as Reviewed / Confirmed
• Export all submissions to CSV
• Load Demo Data button to preview with sample entries

DARK / LIGHT MODE
─────────────────
Toggle button is in the top-right of every page.
Preference is saved in the browser automatically.

CUSTOMIZING
───────────
1. Replace contact info: Search for "555-0000" and "contact@rojastechinnov.com"
2. Add your real photo: Replace the <i class="fas fa-user-tie"> icon in about.html
   with an <img> tag pointing to your photo saved in the /images/ folder
3. Update social media links: Search for href="#" near "fab fa-linkedin-in" etc.
4. Change admin password: Edit js/admin.js, find ADMIN_PASS = 'RTI2024admin'

TO DEPLOY ON A REAL SERVER
───────────────────────────
1. For a basic static host: Upload all files as-is. Everything works.
2. For a backend (real form emails, database): Wrap the JS form handlers
   with a PHP mailer or connect to a service like Formspree, EmailJS, or Netlify Forms.

FILE STRUCTURE
──────────────
rojas-technical-innovations/
├── index.html          ← Homepage
├── services.html       ← Services
├── about.html          ← About
├── contact.html        ← Contact + Booking
├── admin.html          ← Admin Dashboard
├── css/
│   └── styles.css      ← All shared styles, dark/light mode, responsive
├── js/
│   ├── theme.js        ← Dark/light mode toggle
│   ├── nav.js          ← Navbar, scroll effects, fade animations
│   ├── forms.js        ← Form handling, localStorage submissions
│   └── admin.js        ← Admin dashboard logic
└── images/
    └── (place your logo/photos here)

COLORS (to customize)
──────────────────────
Open css/styles.css — look for :root { and [data-theme="dark"] {
Change --blue, --cyan, --gold values to match your brand colors.

Built with: Pure HTML, CSS, JavaScript — no frameworks required.
