// Builds index.html and the script. Run: npm run build
import { writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const URL = 'https://ahmad-mumtazz.github.io/Portfolio/';
const GH = 'https://github.com/Ahmad-Mumtazz/';
const PROJECTS = [
  { id: 'drivoholic', name: 'Drivoholic', kind: 'Car rental platform', status: 'Live', text: 'Rental companies in Pakistan and the UAE list their cars and take bookings in one place. Each company gets its own console with staff roles, and a super admin manages the subscription plans.', points: ['Live updates over WebSockets', 'Tests run on every change'], tech: 'Laravel, React 19, Redux Toolkit, PostgreSQL, WebSockets', links: [['Open the site', 'https://drivoholic-live.vercel.app']] },
  { id: 'lead', name: 'AI Lead Assistant', kind: 'CRM with AI', status: 'Live', text: 'Every new enquiry gets a score from 0 to 100, a drafted reply and a follow-up. Deals stand as towers in a 3D city, so you can see your whole pipeline at once.', points: ['Private workspace for each user', 'Rules take over when the AI is unavailable'], tech: 'JavaScript, Gemini API, Cloudflare, WebGL', links: [['Open the site', 'https://ai-lead-assistant-dwn.pages.dev']] },
  { id: 'jobs', name: 'Honest Job Match', kind: 'AI job matching', status: 'Live', text: 'Compares a CV with hundreds of remote jobs and says plainly why each one might turn you down. You see what is missing before you apply.', points: ['Application tracker and job emails', 'Cover letters drafted from your CV'], tech: 'JavaScript, Gemini API, Cloudflare, GitHub Actions', links: [['Open the site', 'https://honest-job-match.pages.dev'], ['Code', GH + 'honest-job-match']] },
  { id: 'parkview', name: 'Parkview Residence', kind: 'Hotel booking site', status: 'Live', text: 'Guests search rooms, check dates and book directly with the hotel. The owner runs rooms, photos, rates and bookings from an admin panel.', points: ['Availability calendar and promo codes', 'Bookings export to CSV'], tech: 'Laravel 13, React 19, SQLite', links: [['Open the site', 'https://parkview-residence.onrender.com']] },
  { id: 'omni', name: 'Omni-Retail', kind: 'Online shop and till', status: 'Open source', text: 'The online store, the barcode till and the back office share one stock. Every movement is written to a ledger, and checkout reserves the item so it cannot be sold twice.', points: ['6 roles and 29 permissions', 'Audit log and REST API'], tech: 'Laravel, PHP, Tailwind CSS, Alpine.js, PHPUnit', links: [['Read the code', GH + 'omni-retail']] },
  { id: 'shopmetrics', name: 'ShopMetrics', kind: 'Store and merchant dashboard', status: 'Open source', text: 'Customers browse, compare and order. Merchants handle stock, orders, promotions and returns, and watch revenue on one dashboard.', points: ['Revenue charts', 'CSV import and export'], tech: 'React, JavaScript, Tailwind CSS, Vite', links: [['Read the code', GH + 'ShopMetrics']] },
  { id: 'securevote', name: 'SecureVote', kind: 'Online voting', status: 'Final year project', text: 'Votes are recorded on a blockchain ledger, so a change to the result can be spotted and anyone can check the count. Built alone as my university project.', points: ['Voter registration and verification', 'Admin dashboard for elections and candidates'], tech: 'Node.js, Express, Next.js, MongoDB, Blockchain', links: [] },
  { id: 'stethoscore', name: 'Stethoscore', kind: 'Android app', status: 'In testing on Google Play', text: 'Exam practice for doctors taking FCPS Part 1 and NRE-1: more than 23,000 questions, each with an explanation, plus timed mock papers.', points: ['Works offline', 'Shows your weakest subjects first'], tech: 'Flutter, Supabase, Google Play Billing', links: [['Open the site', 'https://stethoscore.pages.dev']] },
  { id: 'mcps', name: 'MCPS Family Medicine', kind: 'Android app', status: 'Coming to Google Play', text: 'More than 4,600 practice questions in 20 topics for the MCPS Family Medicine and MRCGP exams, with ECGs, X-rays and clinical photos you can zoom.', points: ['Explanation for every answer', 'Daily goal, streak and reminders'], tech: 'Flutter, Supabase, Google Play Billing', links: [] },
  { id: 'jamless', name: 'Jamless', kind: 'Android game', status: 'On Google Play', text: 'A calm 3D traffic puzzle. Tap a car, it drives off, and the lot slowly clears. All 10,000 levels are checked by a solver, so none of them is impossible.', points: ['A new shared puzzle every day', 'Lots with up to 100 cars'], tech: 'TypeScript, Three.js, Capacitor, AdMob', links: [['Get it on Google Play', 'https://play.google.com/store/apps/details?id=com.jamless.trafficpuzzle']] },
  { id: 'tastytown', name: 'Tasty Town Tycoon', kind: 'Android game', status: 'Idle restaurant game', text: 'Start with one food cart and grow it into a town full of restaurants. The artwork, the sound effects and the music are all made in code.', points: ['Restaurants keep earning while you are away', 'Quests, staff cards and weekly events'], tech: 'JavaScript, Phaser 3, Capacitor, Firebase', links: [] },
];
const BEST = ['drivoholic', 'lead', 'jobs', 'parkview', 'stethoscore', 'jamless'].map(id => PROJECTS.find(p => p.id === id));
const MORE = [
  ['omni', 'The online store, the barcode till and the back office share one stock, so an item cannot be sold twice.'],
  ['mcps', 'More than 4,600 practice questions for family doctors, with ECGs and X-rays you can zoom. Coming to Google Play.'],
  ['shopmetrics', 'Customers browse and order. Merchants run stock, orders and returns, and watch revenue on one dashboard.'],
  ['tastytown', 'Grow one food cart into a town full of restaurants. The artwork, sound and music are all made in code.'],
  ['securevote', 'Votes are recorded on a blockchain ledger, so a changed result can be spotted. My final year project.'],
].map(([id, short]) => ({ ...PROJECTS.find(p => p.id === id), short }));
const OFFER = [
  ['Web apps and SaaS', 'Logins, staff roles, bookings, payments and dashboards, for one company or many.', 'drivoholic'],
  ['AI automation', 'New enquiries scored, replies drafted and follow-ups set, without anyone doing it by hand.', 'lead'],
  ['Business websites', 'Customers book with you directly, and you run everything from your own admin panel.', 'parkview'],
  ['Android apps', 'Designed, built, tested and prepared for Google Play.', 'stethoscore'],
];
const APP = ['stethoscore', 'mcps', 'jamless', 'tastytown'];
const LAYERS = [
  ['Front end and mobile', 'The screens people use, on the web and on Android.', 'React, Next.js, TypeScript, Redux Toolkit, Tailwind CSS, Alpine.js, Three.js, Flutter'],
  ['AI and automation', 'Repeated work that runs without anyone touching it.', 'n8n, Gemini API, Webhooks, Lead scoring, Email drafts, Scheduled jobs'],
  ['Back end', 'The rules, logins, payments and integrations.', 'Laravel, PHP, Node.js, Express, REST APIs, Sanctum, Queues, WebSockets'],
  ['Data', 'Stored once, and stored correctly.', 'PostgreSQL, MySQL, MongoDB, Redis, Supabase, Firebase'],
  ['Delivery', 'Tested, deployed and kept running.', 'Docker, Nginx, GitHub Actions, Cloudflare, Vercel, PHPUnit, Vitest, Google Play'],
];
const LINKS = { email: 'mailto:ahmii4327@gmail.com?subject=Project%20for%20you', fiverr: 'https://www.fiverr.com/ahmadmumtaz655', linkedin: 'https://www.linkedin.com/in/ahmad-mumtazz/', github: 'https://github.com/Ahmad-Mumtazz', cv: 'assets/Muhammad_Ahmad_Mumtaz_CV.pdf' };
const ext = (h) => h.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
const list = (s) => `<ul class="tech">${s.split(', ').map(x => `<li>${x}</li>`).join('')}</ul>`;
const links = (p) => p.links.length ? `<p class="acts">${p.links.map(([l, h], k) => `<a class="${k ? 'line' : 'btn'}" href="${h}"${ext(h)} aria-label="${l}: ${p.name}">${l}</a>`).join('')}</p>` : '';
const video = (p) => { const app = APP.includes(p.id); return `<video data-id="${p.id}" class="${app ? 'tall' : 'wide'}" src="assets/video/${p.id}.mp4" poster="assets/video/${p.id}.webp" muted loop playsinline preload="none" width="${app ? 540 : 1280}" height="${app ? 1162 : 800}" aria-label="${p.name} being used"></video>`; };
const title = 'Ahmad Mumtaz | Full Stack Developer';
const desc = 'Ahmad Mumtaz builds web apps, SaaS platforms, AI automations and Android apps with Laravel, React, n8n and Flutter. See 11 of his projects running.';

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="author" content="Ahmad Mumtaz">
<meta name="theme-color" content="#ee7d5c">
<link rel="canonical" href="${URL}">
<link rel="icon" href="favicon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${URL}">
<meta property="og:image" content="${URL}assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="assets/fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Ahmad Mumtaz', jobTitle: 'Full Stack Developer', email: 'mailto:ahmii4327@gmail.com', url: URL, image: URL + 'assets/ahmad.webp', alumniOf: 'Government College University Faisalabad', address: { '@type': 'PostalAddress', addressRegion: 'Punjab', addressCountry: 'PK' }, sameAs: [LINKS.linkedin, LINKS.github, LINKS.fiverr], knowsAbout: ['Laravel', 'PHP', 'React', 'TypeScript', 'n8n', 'Gemini API', 'PostgreSQL', 'Flutter', 'REST APIs', 'Docker'] })}</script>
</head>
<body>
<a class="skip" href="#drivoholic">Skip to the projects</a>
<canvas id="scene" aria-hidden="true"></canvas><div class="scrim"></div>
<header>
  <a class="name" href="#top">Ahmad Mumtaz</a>
  <nav aria-label="Main">
    <a href="#services">Services</a>
    <details class="menu"><summary>Projects</summary><div>${[...BEST, ...MORE].map(p => `<a href="#${p.id}">${p.name}<span>${p.kind}</span></a>`).join('')}</div></details>
    <a href="#stack">Skills</a>
    <a href="#about">About</a>
    <a class="btn" href="#contact">Hire me</a>
  </nav>
</header>
<main>
<section id="top" class="hero"><div class="pin"><div class="words">
  <h1>Full stack developer for web, AI and mobile products</h1>
  <p class="lead">I am Ahmad Mumtaz. I design, build and launch SaaS platforms, business websites, AI automations and Android apps, and I look after them once they are live.</p>
  <p class="acts"><a class="btn" href="#contact">Hire me</a><a class="line" href="#drivoholic">See 11 projects</a></p>
</div></div></section>
<section id="services" data-kind="offer" data-name="What I build"><div class="pin"><div class="words">
  <h2>What I can build for you</h2>
  <ol class="layers">${OFFER.map(([n, d, id]) => `<li class="layer" data-id="${id}"><h3>${n}</h3><div><p>${d}</p><p><a href="#${id}">See ${PROJECTS.find(p => p.id === id).name}</a></p></div></li>`).join('')}</ol>
</div></div></section>
${BEST.map((p) => `<section id="${p.id}" class="work" data-kind="${APP.includes(p.id) ? 'app' : 'web'}" data-name="${p.name}"><div class="pin"><article class="words">
  <p class="kind">${p.kind}<span>${p.status}</span></p>
  <h2>${p.name}</h2>
  <p>${p.text}</p>
  <ul class="points">${p.points.map(x => `<li>${x}</li>`).join('')}</ul>
  <p class="tech">${p.tech}</p>
  ${links(p)}
</article>${video(p)}</div></section>`).join('\n')}
<section id="more" data-kind="more" data-name="Five more"><div class="pin"><div class="words">
  <h2>Five more projects</h2>
  <ol class="layers">${MORE.map(p => `<li class="layer" id="${p.id}" data-id="${p.id}"><h3>${p.name}<span>${p.kind}</span></h3><div><p>${p.short}</p><p class="tech">${p.tech}</p>${p.links.map(([l, h]) => `<p><a href="${h}"${ext(h)} aria-label="${l}: ${p.name}">${l}</a></p>`).join('')}</div>${video(p)}</li>`).join('')}</ol>
</div></div></section>
<section id="stack" data-name="Skills"><div class="pin"><div class="words">
  <h2>Every layer, one developer</h2>
  <ol class="layers">${LAYERS.map(([n, d, t]) => `<li class="layer"><h3>${n}</h3><div><p>${d}</p><p class="tech">${t}</p></div></li>`).join('')}</ol>
</div></div></section>
<section id="about" data-name="About me"><div class="pin"><div class="about words">
  <img src="assets/ahmad.webp" alt="Ahmad Mumtaz" width="680" height="760" loading="lazy">
  <div>
    <h2>You work directly with me</h2>
    <p class="lead">I am a full stack developer from Punjab, Pakistan. I plan, build and launch the whole product myself, so nothing gets lost between a designer, a developer and a manager.</p>
    <p>You see working progress every week, and you get the full source code at the end.</p>
    <dl><dt>Now</dt><dd>Full stack developer at The Websters, and freelance work</dd><dt>Education</dt><dd>BS Computer Science, Government College University Faisalabad</dd><dt>Languages</dt><dd>English, Urdu, Punjabi</dd></dl>
    <p class="acts"><a class="line" href="${LINKS.cv}">Download my CV</a></p>
  </div>
</div></div></section>
<section id="contact"><div class="pin"><div class="words">
  <h2>Tell me what you want built</h2>
  <p class="lead">Send a few lines about the problem. I will reply with a plan, a fixed scope and a price.</p>
  <p class="acts"><a class="btn" href="${LINKS.email}">Email me</a><a class="line" href="${LINKS.fiverr}"${ext(LINKS.fiverr)}>Hire me on Fiverr</a></p>
  <p class="more"><a href="${LINKS.email}">ahmii4327@gmail.com</a><a href="${LINKS.linkedin}"${ext(LINKS.linkedin)}>LinkedIn</a><a href="${LINKS.github}"${ext(LINKS.github)}>GitHub</a></p>
</div></div></section>
</main>
<script type="module" src="assets/site.js"></script>
</body>
</html>
`;
writeFileSync(new globalThis.URL('../index.html', import.meta.url), html);
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2021', outfile: 'assets/site.js', legalComments: 'none', metafile: true });
console.log('index.html', html.length, 'site.js', Object.values(r.metafile.outputs)[0].bytes);
