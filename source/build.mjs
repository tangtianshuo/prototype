import { mkdir, writeFile } from 'node:fs/promises';
import { sites } from './content.mjs';

const root = new URL('../', import.meta.url);
const write = (file, content) => writeFile(new URL(file, root), content);
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  diagonal: 'M6 18 18 6M7 6h11v11',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  search: 'M21 21l-4.4-4.4m1.4-5.1a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  file: 'M14 2H6v20h12V6l-4-4Zm0 0v5h4M9 12h6m-6 4h6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a16 16 0 0 1 0 20 16 16 0 0 1 0-20Z',
  crosshair: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 8v8m-4-4h8',
  shield: 'M12 22S4 18 4 11V5l8-3 8 3v6c0 7-8 11-8 11Zm-3-10 2 2 4-4',
  box: 'm12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10v10M3 7l9 5 9-5M7.5 4.5l9 5',
  battery: 'M3 6h16v12H3zM21 10v4M7 10v4m4-4v4m4-4v4',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm5 5 14 14M5 19 19 5',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  check: 'm4 12 5 5L20 6'
};

const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const marks = {
  energy: 'M3 18h5l5-12h8l-5 7h5L10 25l3-9H8l-5 2Z',
  autoparts: 'M2 23 12 5h6l9 18h-6l-2-5h-8l-3 5H2Zm11-9h4l-2-4-2 4Z',
  tools: 'M3 7h23v5H3zm0 10h23v5H3zM7 7h5v15H7zm10 0h5v15h-5z'
};
const brand = s => `<a class="brand" href="index.html" aria-label="${s.brand} home"><span class="brand-mark"><svg viewBox="0 0 29 29" aria-hidden="true"><path fill="currentColor" d="${marks[s.id]}"/></svg></span><span><b>${s.brand}</b><small>${s.sub}</small></span></a>`;
const button = (href, label, variant = 'primary', symbol = 'arrow') => `<a class="button ${variant}" href="${href}">${label}${icon(symbol)}</a>`;
const textLink = (href, label) => `<a class="text-link" href="${href}">${label}${icon('arrow')}</a>`;
const tag = label => `<p class="kicker">${label}</p>`;
const image = (s, name, alt, eager = false) => `<img src="../assets/${s.id}/${name}" alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

function document({title, description, body, theme, entry = false, home = false}) {
  const assets = entry ? 'assets' : '../assets';
  return `<!doctype html>
<html lang="${entry ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="stylesheet" href="${assets}/site.css">
${home ? `<link rel="stylesheet" href="${assets}/home.css">` : ''}
${entry ? '' : `<script defer src="${assets}/site.js"></script>`}
</head>
<body class="${theme}${home ? ' industry-home' : ''}">
${body}
</body>
</html>
`;
}

function header(s, active) {
  const navLink = (id, href, label) => `<a href="${href}"${active === id ? ' aria-current="page"' : id === 'catalog' && active === 'detail' ? ' aria-current="location"' : ''}>${label}</a>`;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  ${active === 'home' ? '' : `<div class="utility"><div class="shell"><span>${s.utility}</span><span>${icon('globe')}${s.region}</span></div></div>`}
  <div class="header-main"><div class="shell nav-row">
    ${brand(s)}
    <button type="button" class="menu-toggle" aria-controls="site-nav" aria-expanded="false">${icon('menu')} Menu</button>
    <nav id="site-nav" class="site-nav" aria-label="Main navigation">
      ${navLink('home','index.html','Home')}
      ${navLink('catalog','catalog.html',s.id === 'autoparts' ? 'Parts Catalog' : 'Products')}
      ${navLink('story','capabilities.html',s.storyNav)}
      ${navLink('support','index.html#faq','FAQs')}
    </nav>
    <a class="button primary header-quote" href="quote.html"${active === 'quote' ? ' aria-current="page"' : ''}>Request a quote${icon('diagonal')}</a>
  </div></div>
</header>`;
}

function footer(s) {
  return `<footer class="site-footer"><div class="shell">
    <div class="footer-main">
      <div>${brand(s)}<p>${s.utility}</p></div>
      <nav aria-label="Footer navigation"><a href="catalog.html">Product catalog</a><a href="capabilities.html">${s.storyNav}</a><a href="quote.html">Request a quote</a></nav>
    </div>
    <div class="footer-end"><span>Demo website · Specifications and claims are illustrative.</span><a href="../index.html">All industry demos ${icon('diagonal')}</a></div>
  </div></footer>`;
}

function page(s, active, title, description, content) {
  return document({title: `${title} | ${s.brand}`, description, theme: s.id, home: active === 'home',
    body: `${header(s, active)}<main id="main">${content}</main>${footer(s)}`
  });
}

function breadcrumbs(items) {
  return `<nav class="breadcrumbs shell" aria-label="Breadcrumb"><ol>
    <li><a href="index.html">Home</a></li>
    ${items.map(([name, href]) => `<li>${icon('chevron')}${href ? `<a href="${href}">${name}</a>` : `<span aria-current="page">${name}</span>`}</li>`).join('')}
  </ol></nav>`;
}

const specs = pairs => `<dl class="facts">${pairs.map(([label,value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;

const searchText = p => escape([p.name, p.group, p.code, p.short, p.search, p.lead.flat().join(' ')].filter(Boolean).join(' '));

function cards(s, items) {
  return `<div class="product-grid">${items.map(p => `<article class="product-card" data-product data-category="${p.id}" data-search="${searchText(p)}">
    <a class="product-link" href="${p.id}.html">
      <div class="product-image">${image(s,p.image,p.alt)}<span class="product-arrow">${icon('diagonal')}</span></div>
      <div class="product-copy">${tag(p.group)}<h3>${p.name}</h3><p>${p.short}</p>${specs(p.lead)}</div>
    </a>
  </article>`).join('')}</div>`;
}

function heading(label, title, description, action = '') {
  return `<div class="section-heading"><div>${tag(label)}<h2>${title}</h2>${description ? `<p>${description}</p>` : ''}</div>${action}</div>`;
}

const faqs = (s, useKicker = true) => `<section id="faq" class="shell section faq">
  <div>${useKicker ? tag('BUYER SUPPORT') : ''}<h2>Frequently asked questions</h2></div>
  <div>${s.faq.map(([question,answer]) => `<details><summary>${question}${icon('down')}</summary><p>${answer}</p></details>`).join('')}</div>
</section>`;

function callout(s, useKicker = true) {
  return `<section class="callout"><div class="shell"><div>${useKicker ? tag('REQUEST FOR QUOTATION') : ''}<h2>${s.quoteTitle}</h2><p>${s.quoteDesc}</p></div>
    ${button('quote.html','Request a quote','primary','diagonal')}
  </div></section>`;
}

function chooser(s, choices, label) {
  return `<div class="choice-list" role="group" aria-label="${label}">
    ${choices.map((name, index) => {
      const product = s.products[index];
      return `<button hidden type="button" data-choice aria-pressed="${index === 0}" aria-controls="preview-${product.id}">${name}${icon('arrow')}</button>
        <a data-choice-fallback href="${product.id}.html">${name}${icon('arrow')}</a>`;
    }).join('')}
  </div>`;
}

function projectOpening(s) {
  const applications = ['Solar + storage', 'Peak shaving', 'Power conversion'];
  const guidance = [s.useCases[0][1], s.useCases[1][1], 'Check the site AC voltage, battery DC range and EMS interface before selecting a converter.'];
  return `<section class="project-opening">
    <div class="project-scene">
      ${image(s,'hero.webp','Containerized battery storage at a solar site',true)}
      <div class="shell project-intro">
        <h1>Energy storage<br>for your site.</h1>
        <p>${s.description}</p>
      </div>
    </div>
    <div class="project-selector shell" data-switcher>
      <div class="project-choices">
        <h2>Start with your application</h2>
        ${chooser(s,applications,'Storage applications')}
      </div>
      <div class="project-previews">
        <p class="sr-only" role="status" data-choice-status></p>
        ${s.products.map((product,index) => `<article id="preview-${product.id}" data-preview data-preview-name="${product.name}"${index ? ' hidden' : ''}>
          <div class="project-result">
            <p>Example configuration</p>
            <h3>${product.name}</h3>
            ${specs(product.lead)}
            <p>${guidance[index]}</p>
            ${textLink(product.id+'.html','View system specs')}
          </div>
          <div class="project-unit">${image(s,product.image,product.alt,index === 0)}</div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

function partsOpening(s) {
  return `<section class="parts-opening">
    <div class="parts-scene">${image(s,'hero.webp','Brake rotor with a red caliper',true)}</div>
    <div class="shell parts-frame">
      <div class="parts-finder">
        <h1>Find the right<br> replacement part.</h1>
        <p>Search our sample aftermarket catalog by vehicle, part number or OE reference.</p>
        <form action="catalog.html" data-quick-search>
          <label for="quick-search">Vehicle or part number</label>
          <div class="parts-search-field">
            ${icon('search')}<input type="search" name="q" id="quick-search" placeholder="e.g. Honda Civic or AM-RD280" maxlength="100">
            <button class="button primary" type="submit">Search catalog ${icon('arrow')}</button>
          </div>
          <div class="sample-searches" data-examples hidden>
            <span>Try</span>
            ${['Honda Civic','Toyota Corolla','OE-DEMO-005'].map(value => `<button type="button" data-search-sample="${value}">${value}</button>`).join('')}
          </div>
          <p class="sr-only" role="status" data-quick-status></p>
          <div class="part-matches" data-quick-matches hidden>
            <p data-quick-count></p>
            <ul>${s.products.map(product => `<li data-quick-result data-search="${searchText(product)}"><a href="${product.id}.html"><span>${product.name}<small>${product.code}</small></span>${icon('arrow')}</a></li>`).join('')}</ul>
          </div>
        </form>
        ${textLink('catalog.html','Browse all parts')}
      </div>
    </div>
  </section>`;
}

function workbenchOpening(s) {
  const tools = ['Hammer drill','Angle grinder','Socket set'];
  return `<section class="workbench shell">
    <header class="workbench-heading">
      <h1>Build your<br> trade range.</h1>
      <p>Pair an 18 V drill and grinder on one battery platform. Round out the assortment with workshop hand tools.</p>
    </header>
    <div class="tool-bench" data-switcher>
      <div class="bench-nav"><h2>Choose a tool</h2>${chooser(s,tools,'Tool assortment')}${textLink('catalog.html','View full catalog')}</div>
      <div class="bench-previews"><p class="sr-only" role="status" data-choice-status></p>
        ${s.products.map((product,index) => {
          const configuration = product.specs.find(([label]) => label === 'Kit options' || label === 'Packaging');
          return `<article id="preview-${product.id}" data-preview data-preview-name="${product.name}"${index ? ' hidden' : ''}>
            <div class="bench-photo${index === 0 ? ' workshop-shot' : ''}">${image(s,index === 0 ? 'hero.webp' : product.image,product.alt,index === 0)}</div>
            <div class="bench-spec">
              <p class="bench-model">${product.code}</p>
              <h3>${product.name}</h3>
              ${specs(product.lead)}
              <p class="bench-configuration"><strong>${configuration[0]}</strong><br>${configuration[1]}</p>
              ${textLink(product.id+'.html','View model details')}
            </div>
          </article>`;
        }).join('')}
      </div>
    </div>
  </section>`;
}

function homepage(s) {
  const openings = {energy:projectOpening, autoparts:partsOpening, tools:workbenchOpening};
  const range = s.id === 'tools' ? '' : `
    <section class="shell section home-range" id="products">
      <div class="home-heading"><h2>${s.id === 'energy' ? 'Systems at a glance' : 'Browse by part family'}</h2>${textLink('catalog.html','View full catalog')}</div>
      <ul class="family-list">
        ${s.products.map(product => `<li><a href="${s.id === 'autoparts' ? 'catalog.html?category='+product.id : product.id+'.html'}">
          ${image(s,product.image,'')}
          <span><strong>${product.group}</strong><small>${product.name} · ${product.lead[0][1]}</small></span>
          ${icon('diagonal')}
        </a></li>`).join('')}
      </ul>
    </section>`;
  return page(s, 'home', s.listing, s.description, `
    ${openings[s.id](s)}
    ${range}
    <section class="home-story"><div class="shell home-story-grid">
      <div class="home-story-photo">${image(s,'story.webp',s.caseTitle)}</div>
      <div class="home-story-copy"><h2>${s.storyTitle}</h2><p>${s.storyDesc}</p>${textLink('capabilities.html',s.storyAction)}
        <dl class="home-procurement">${s.procurement.map(([name, description]) => `<div><dt>${name}</dt><dd>${description}</dd></div>`).join('')}</dl>
      </div>
    </div></section>
    ${faqs(s,false)}${callout(s,false)}`);
}

function catalog(s) {
  return page(s, 'catalog', 'Product Catalog', s.catalogIntro, `
    ${breadcrumbs([['Catalog']])}
    <section class="inner-title"><div class="shell">${tag('PRODUCT CATALOG')}<h1>${s.catalogTitle}</h1><p>${s.catalogIntro}</p></div></section>
    <section class="shell section catalog" aria-label="Product results">
      <form class="catalog-controls" data-catalog action="catalog.html">
        <div class="search-field"><label for="catalog-search">Search catalog</label><div>${icon('search')}<input id="catalog-search" name="q" type="search" placeholder="${s.id === 'autoparts' ? 'Part number, OE number or vehicle' : 'Model, name or specification'}" maxlength="100"></div></div>
        <div><label for="catalog-category">Category</label><select id="catalog-category" name="category"><option value="">All categories</option>${s.products.map(p => `<option value="${p.id}">${p.group}</option>`).join('')}</select></div>
        <button class="button secondary" type="button" data-reset>Clear filters</button>
      </form>
      <div class="catalog-meta"><p role="status" data-result-count>${s.products.length} products</p><span>Sample specifications</span></div>
      ${cards(s,s.products)}
      <div class="empty" data-empty hidden><h2>No matching products</h2><p>Try a different part number, model or category.</p><button type="button" class="button primary" data-reset>Clear filters ${icon('arrow')}</button></div>
    </section>
    ${callout(s)}`);
}

function detail(s,p) {
  const quoteLink = `quote.html?product=${encodeURIComponent(p.code)}`;
  return page(s, 'detail', p.name, p.short, `
    ${breadcrumbs([['Catalog','catalog.html'],[p.name]])}
    <section class="shell detail-grid">
      <div class="detail-image">${image(s,p.image,p.alt,true)}</div>
      <div class="detail-copy">${tag(p.group)}<h1>${p.name}</h1><p class="part-code">MODEL · ${p.code}</p><p class="lede">${p.short}</p>
        ${specs(p.lead)}<div class="actions">${button(quoteLink,'Get a quote','primary','diagonal')}
          <a class="button secondary" href="data/${p.id}.csv" download>Download specs ${icon('download')}</a>
        </div>
      </div>
    </section>
    <section class="shell section detail-info">
      <div><h2>Product overview</h2><ul class="check-list">${p.features.map(f => `<li>${icon('check')}${f}</li>`).join('')}</ul>
      <p class="demo-note">Illustrative product and specifications for this demo.</p></div>
      <div><table class="spec-table"><caption>Technical specifications</caption><tbody>
        ${p.specs.map(([k,v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}
      </tbody></table></div>
    </section>
    <section class="shell section related">${heading('PRODUCT RANGE','Related products','',textLink('catalog.html','Back to catalog'))}${cards(s,s.products.filter(item => item !== p))}</section>
    ${callout(s)}`);
}

function capabilities(s) {
  return page(s, 'story', s.storyNav, s.storyDesc, `
    ${breadcrumbs([[s.storyNav]])}
    <section class="inner-title"><div class="shell">${tag(s.storyLabel)}<h1>${s.storyTitle}</h1><p>${s.storyDesc}</p></div></section>
    <section class="shell section case-grid">
      <div class="story-photo">${image(s,'story.webp',s.caseTitle,true)}</div>
      <div class="case-copy">${tag('ILLUSTRATIVE EXAMPLE')}<h2>${s.caseTitle}</h2><p>${s.caseDesc}</p>
        ${specs(s.caseStats.map(([value,key]) => [key,value]))}
      </div>
    </section>
    <section class="shell section">
      ${heading('BEFORE YOU ORDER',s.id === 'energy' ? 'Design around the application' : s.id === 'autoparts' ? 'From fitment to batch release' : 'Configure your wholesale range','')}
      <div class="procurement-grid">${s.useCases.map(([name,description]) => `<article><h3>${name}</h3><p>${description}</p></article>`).join('')}</div>
    </section>
    ${faqs(s)}${callout(s)}`);
}

function field(id, label, attributes, half = false) {
  return `<div class="form-field${half ? ' half' : ''}"><label for="${id}">${label}</label><input id="${id}" name="${id}" aria-describedby="${id}-error" ${attributes}><p class="field-error" id="${id}-error" hidden></p></div>`;
}

function quote(s) {
  return page(s, 'quote', 'Request a Quote', s.quoteDesc, `
    ${breadcrumbs([['Request a quote']])}
    <section class="inner-title"><div class="shell">${tag('REQUEST FOR QUOTATION')}<h1>${s.quoteTitle}</h1><p>${s.quoteDesc}</p></div></section>
    <section class="shell section quote-layout">
      <form class="quote-form" data-quote>
        <h2>Your inquiry</h2>
        <p class="demo-note">Fields marked * are required. The preview stays on this page and is never sent.</p>
        <div class="error-summary" data-error-summary tabindex="-1" hidden></div>
        <div class="form-grid">
          ${field('name','Full name *','autocomplete="name" required maxlength="100"',true)}
          ${field('company','Company *','autocomplete="organization" required maxlength="100"',true)}
          ${field('email','Work email *','type="email" autocomplete="email" required maxlength="160"',true)}
          ${field('country','Destination country *','autocomplete="country-name" required maxlength="100"',true)}
          <div class="form-field half"><label for="product">Product</label><select id="product" name="product"><option value="">Project or multiple products</option>${s.products.map(p => `<option value="${p.code}">${p.code} · ${p.name}</option>`).join('')}</select></div>
          ${field('quantity',s.quantity,'type="number" min="1" max="99999999" step="1" inputmode="numeric"',true)}
          <div class="form-field"><label for="requirements">${s.requirement} *</label><textarea id="requirements" name="requirements" rows="5" maxlength="2000" aria-describedby="requirements-error" placeholder="${s.placeholder}" required></textarea><p class="field-error" id="requirements-error" hidden></p></div>
        </div>
        <button type="submit" class="button primary" disabled>Preview inquiry ${icon('arrow')}</button>
      </form>
      <div class="quote-success" data-quote-success hidden tabindex="-1">
        <span class="success-icon">${icon('check')}</span><h2>Inquiry preview ready</h2><p>Your form passed validation. No inquiry was sent.</p>
        <dl class="summary-list" data-quote-summary></dl>
        <button type="button" class="button secondary" data-edit-inquiry>Edit inquiry</button>
      </div>
      <aside class="quote-aside">
        <h2>Prepare your request</h2><p>${s.quoteDesc}</p>
        ${s.benefits.map(([symbol,name,description]) => `<div>${icon(symbol)}<div><h3>${name}</h3><p>${description}</p></div></div>`).join('')}
        ${textLink('catalog.html','Browse the catalog')}
      </aside>
    </section>`);
}

function entrance() {
  return document({title:'外贸独立站原型 | 出海行业样板', description:'能源电力、汽配和工具的 B2B 外贸独立站 HTML 原型。', theme:'entrance', entry:true,
    body:`<header class="entry-header shell"><span class="entry-brand">外贸独立站原型</span><span class="entry-label">B2B EXPORT SITES</span></header>
    <main class="shell entry-main">
      <div class="entry-heading"><h1>三个行业，<br>三套独立站。</h1><p>从英文首页进入产品目录，查看产品参数，体验海外采购商的询价流程。</p></div>
      <div class="entry-grid">${sites.map(s => `<a class="entry-card ${s.id}" href="${s.id}/index.html">
        <div class="entry-photo"><img src="assets/${s.id}/hero.webp" alt="" decoding="async"></div>
        <div class="entry-copy"><p class="entry-label">${s.brand}</p><h2>${s.sector}</h2><p>${s.intro}</p><span>预览站点 ${icon('diagonal')}</span></div>
      </a>`).join('')}</div>
    </main><footer class="shell entry-footer">所有品牌、产品和参数均为演示数据。</footer>`
  });
}

await write('index.html', entrance());
for (const s of sites) {
  await mkdir(new URL(`${s.id}/data/`, root), {recursive:true});
  await write(`${s.id}/index.html`, homepage(s));
  await write(`${s.id}/catalog.html`, catalog(s));
  await write(`${s.id}/capabilities.html`, capabilities(s));
  await write(`${s.id}/quote.html`, quote(s));
  for (const p of s.products) {
    await write(`${s.id}/${p.id}.html`, detail(s,p));
    const rows = [['Field','Value'],['Data status','Illustrative demo specifications'],['Model',p.code],['Product',p.name],...p.specs];
    const csv = rows.map(row => row.map(c => `"${c.replaceAll('"','""')}"`).join(',')).join('\r\n');
    await write(`${s.id}/data/${p.id}.csv`, '\uFEFF' + csv + '\r\n');
  }
}
