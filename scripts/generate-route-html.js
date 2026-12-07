/**
 * Post-build static route HTML generator for Venetus Interior.
 *
 * Generates route-specific HTML files in dist/ (e.g. dist/about.html,
 * dist/interior-designers-in-bellandur.html) so Googlebot Wave 1 crawlers and
 * social scrapers receive unique <title>, <meta>, <link rel="canonical">,
 * JSON-LD schema, and semantic page content immediately on HTTP 200 without
 * waiting for client-side JavaScript execution.
 *
 * All route-specific head tags include data-rh="true" so react-helmet-async
 * cleanly adopts or replaces them during client-side SPA navigation.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const BASE_URL = 'https://www.venetusinterior.in';

async function loadLocationsData() {
  const dataPath = path.resolve(__dirname, '../src/data/locations.js');
  if (fs.existsSync(dataPath)) {
    const mod = await import(pathToFileURL(dataPath).href);
    return mod.locationsData;
  }

  // Fallback for branches where locationsData is exported inside LocationHome.jsx
  const jsxPath = path.resolve(__dirname, '../src/Pages/LocationHome.jsx');
  const source = fs.readFileSync(jsxPath, 'utf8');
  const startMatch = source.match(/export\s+const\s+locationsData\s*=\s*\{/);
  if (!startMatch) {
    throw new Error('Could not find locationsData in src/Pages/LocationHome.jsx');
  }

  const startIdx = startMatch.index + startMatch[0].length - 1;
  let depth = 0;
  let endIdx = -1;
  let quote = null;

  for (let i = startIdx; i < source.length; i++) {
    const ch = source[i];
    const prev = source[i - 1];
    if (quote) {
      if (ch === quote && prev !== '\\') quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        endIdx = i + 1;
        break;
      }
    }
  }

  if (endIdx === -1) {
    throw new Error('Failed to parse locationsData object boundaries');
  }

  const objectLiteral = source.slice(startIdx, endIdx);
  return vm.runInNewContext(`(${objectLiteral})`);
}

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const staticPages = [
  {
    route: '/',
    file: 'index.html',
    title: 'Venetus Interior | Premium Home & Interior Design',
    description:
      'Transform your living space with Venetus Interior. Experience modern home design, stunning before-and-after room transformations, and premium aesthetics.',
    h1: 'Your Dream Interiors Designed Within Your Budget',
    body: 'Venetus Interior is a leading interior design studio in Bangalore, specializing in turnkey residential interiors, modular kitchens, bespoke wardrobes, and luxury home transformations with up to 10-year warranty.',
  },
  {
    route: '/about',
    file: 'about.html',
    title: 'About Us | Venetus Interior',
    description:
      'Discover the vision behind Venetus Interior. We specialize in modern, elegant, and dark-themed interior styling that elevates your everyday living spaces.',
    h1: 'About Venetus Interior — Bangalore Design Studio',
    body: 'Venetus Interior crafts bespoke modern homes in Bangalore backed by in-house execution, German fittings, transparent pricing, and up to 10-year warranty.',
  },
  {
    route: '/services',
    file: 'services.html',
    title: 'Interior Design Services | Venetus Interior',
    description:
      "From initial planning to complete home makeovers, explore Venetus Interior's comprehensive design services. We bring your dream space to life.",
    h1: 'Turnkey Interior Design Services in Bangalore',
    body: 'Explore modular kitchens, bedroom designs, custom wardrobes, living room interiors, commercial spaces, and full home renovations crafted by Venetus Interior.',
  },
  {
    route: '/portfolio',
    file: 'portfolio.html',
    title: 'Design Portfolio & Transformations | Venetus Interior',
    description:
      'Browse the Venetus Interior portfolio. View our interactive before-and-after galleries and discover our signature sleek, modern room designs.',
    h1: 'Interior Design Portfolio & Home Transformations',
    body: 'View completed luxury villas, apartments, modular kitchens, and turnkey home projects delivered by Venetus Interior across Bangalore.',
  },
  {
    route: '/process',
    file: 'process.html',
    title: 'Our Process | Venetus Interior',
    description:
      'Transparent, step-by-step interior design process from initial consultation to final handover with Venetus Interior.',
    h1: 'Our Transparent Interior Design Process',
    body: 'From free design consultation and 3D visualization to factory production and guaranteed on-time handover across Bangalore.',
  },
  {
    route: '/testimonial',
    file: 'testimonial.html',
    title: 'Client Testimonials | Venetus Interior Bangalore',
    description:
      'Hear real stories and reviews from Bangalore homeowners who transformed their living spaces with Venetus Interior. 10-year warranty, 100% on-time delivery.',
    h1: 'Client Testimonials & Bangalore Homeowner Stories',
    body: 'Read verified homeowner reviews and watch client walkthrough stories of homes transformed by Venetus Interior in Bangalore.',
  },
  {
    route: '/contact',
    file: 'contact.html',
    title: 'Contact Us | Book a Consultation with Venetus Interior',
    description:
      'Ready to elevate your home? Get in touch with Venetus Interior today to schedule an architectural consultation and start your bespoke interior journey.',
    h1: 'Contact Venetus Interior — Book a Free Consultation',
    body: 'Connect with our senior interior architects in Bangalore for free 3D space planning, itemised quotes, and turnkey project execution.',
  },
  {
    route: '/videos',
    file: 'videos.html',
    title: 'Cinematic Video Showcase | Venetus Interior',
    description:
      'Experience our interior designs in cinematic motion. Explore luxury Bangalore homes, modular kitchens, master suites, and bespoke turnkey spaces.',
    h1: 'Interior Design Videos: Luxury Home Tours in Bangalore',
    body: 'Watch cinematic home tours and real client project walkthroughs crafted by Venetus Interior across Bangalore.',
  },
];

const locationsData = await loadLocationsData();

const locationEntries = Object.entries(locationsData)
  .filter(([slug]) => slug !== 'sarjapura')
  .map(([slug, loc]) => {
    const route = `/interior-designers-in-${slug}`;
    const canonicalUrl = `${BASE_URL}${route}`;
    const schemas = [
      {
        '@context': 'https://schema.org',
        '@type': 'HomeAndConstructionBusiness',
        name: `Venetus Interior - Interior Designers in ${loc.name}`,
        description: loc.desc,
        url: canonicalUrl,
        telephone: '+919916565945',
        priceRange: '₹₹₹',
        image: `${BASE_URL}${loc.image || '/design.jpg'}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: loc.name,
          addressRegion: 'Karnataka',
          addressCountry: 'IN',
        },
        areaServed: [
          { '@type': 'AdministrativeArea', name: `${loc.name}, Bangalore` },
          { '@type': 'City', name: 'Bangalore' },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: `Interior Designers in ${loc.name}`, item: canonicalUrl },
        ],
      },
    ];

    return {
      route,
      file: `interior-designers-in-${slug}.html`,
      title: loc.title,
      description: loc.desc,
      image: `${BASE_URL}${loc.image || '/og-public.jpg'}`,
      h1: `Interior Designers in ${loc.name}, Bangalore`,
      body: `${loc.desc} ${loc.secondHeroStatement || ''} Key residential communities served: ${(loc.apartments || []).join(', ')}.`,
      schemas,
    };
  });

const allPages = [...staticPages, ...locationEntries];

const navLinksHtml = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'Process', href: '/process' },
  { label: 'Testimonials', href: '/testimonial' },
  { label: 'Videos', href: '/videos' },
  { label: 'Contact', href: '/contact' },
  ...locationEntries.map((loc) => ({ label: loc.h1, href: loc.route })),
]
  .map((l) => `<a href="${escapeHtml(l.href)}" style="color:#E9C27A;margin-right:12px;">${escapeHtml(l.label)}</a>`)
  .join('');

function renderPageHtml(templateHtml, page) {
  const canonicalUrl = `${BASE_URL}${page.route}`;
  const ogImage = page.image || `${BASE_URL}/og-public.jpg`;

  let html = templateHtml;

  html = html.replace(
    /<title[^>]*>[\s\S]*?<\/title>/i,
    `<title data-rh="true">${escapeHtml(page.title)}</title>`
  );

  html = html.replace(
    /<meta[^>]*name="description"[^>]*>/i,
    `<meta data-rh="true" name="description" content="${escapeHtml(page.description)}" />`
  );

  html = html.replace(
    /<meta[^>]*property="og:title"[^>]*>/i,
    `<meta data-rh="true" property="og:title" content="${escapeHtml(page.title)}" />`
  );

  html = html.replace(
    /<meta[^>]*property="og:description"[^>]*>/i,
    `<meta data-rh="true" property="og:description" content="${escapeHtml(page.description)}" />`
  );

  html = html.replace(
    /<meta[^>]*property="og:image"[^>]*>/i,
    `<meta data-rh="true" property="og:image" content="${escapeHtml(ogImage)}" />`
  );

  html = html.replace(
    /<meta[^>]*property="twitter:title"[^>]*>/i,
    `<meta data-rh="true" property="twitter:title" content="${escapeHtml(page.title)}" />`
  );

  html = html.replace(
    /<meta[^>]*property="twitter:description"[^>]*>/i,
    `<meta data-rh="true" property="twitter:description" content="${escapeHtml(page.description)}" />`
  );

  const schemaScripts = (page.schemas || [])
    .map((s) => `<script data-rh="true" type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n    ');

  const injectedHeadTags = `    <meta data-rh="true" name="robots" content="index, follow" />
    <link data-rh="true" rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta data-rh="true" property="og:url" content="${escapeHtml(canonicalUrl)}" />${
      schemaScripts ? `\n    ${schemaScripts}` : ''
    }`;

  html = html.replace('</head>', `${injectedHeadTags}\n  </head>`);

  // Semantic initial shell replaced immediately by React createRoot on mount
  const semanticShell = `<div id="root"><main style="background:#000000;color:#ffffff;min-height:100vh;padding:48px 24px;font-family:sans-serif;max-width:960px;margin:0 auto;"><h1>${escapeHtml(
    page.h1
  )}</h1><p style="color:#cccccc;line-height:1.6;">${escapeHtml(
    page.body
  )}</p><nav aria-label="Site Navigation" style="margin-top:24px;font-size:14px;">${navLinksHtml}</nav></main></div>`;

  html = html.replace('<div id="root"></div>', semanticShell);

  return html;
}

const templatePath = path.join(DIST_DIR, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.error('❌ dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(templatePath, 'utf8');

for (const page of allPages) {
  const outPath = path.join(DIST_DIR, page.file);
  const outHtml = renderPageHtml(templateHtml, page);
  fs.writeFileSync(outPath, outHtml, 'utf8');
}

console.log(`✅ Generated SEO static HTML for ${allPages.length} routes in dist/`);
