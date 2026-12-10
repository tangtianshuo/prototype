"""Generate the standalone UAVIVO pages and downloadable catalog tables."""

import csv
import json
from html import escape
from pathlib import Path

from content import FAMILIES, FAQS, PARTS, PRODUCT_ROWS, SOLUTIONS

OUT = Path(__file__).resolve().parents[1]

ICONS = {
    "arrow": '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    "diagonal": '<path d="M6 18 18 6M8 6h10v10"/>',
    "search": '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
    "play": '<path d="M8 5v14l11-7L8 5Z"/>',
    "pause": '<path d="M9 5v14m6-14v14"/>',
    "chevron": '<path d="m6 9 6 6 6-6"/>',
    "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
    "close": '<path d="m6 6 12 12M18 6 6 18"/>',
    "cube": '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3ZM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    "plus": '<path d="M5 12h14M12 5v14"/>',
    "minus": '<path d="M5 12h14"/>',
    "left": '<path d="m14 6-6 6 6 6"/>',
    "right": '<path d="m10 6 6 6-6 6"/>',
    "reset": '<path d="M4 9a8 8 0 1 1 0 6m0-6V4m0 5h5"/>',
    "download": '<path d="M12 4v11m-4-4 4 4 4-4M5 16v4h14v-4"/>',
    "layers": '<path d="m12 4 9 5-9 5-9-5 9-5ZM3 13l9 5 9-5M3 17l9 5 9-5"/>',
}


def icon(name):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'


def slug(model):
    return model.lower().replace("_", "-")


def product_path(model):
    return f"products/{slug(model)}/index.html"


def photo(root, name, alt="", attrs='loading="lazy"'):
    return f'<img src="{root}assets/images/{name}.webp" alt="{escape(alt, quote=True)}" {attrs}>'


def button(url, label, style="primary", glyph=""):
    return f'<a class="button button--{style}" href="{escape(url, quote=True)}">{escape(label)}{icon(glyph) if glyph else ""}</a>'


def text_link(url, label, symbol="arrow"):
    return f'<a class="text-link" href="{url}">{escape(label)}{icon(symbol)}</a>'


def nav(root, current, path):
    pages = [
        ("home", "Home", "index.html"),
        ("about", "About UAVIVO", "about/index.html"),
        ("products", "Products", "products/index.html"),
        ("solutions", "Solutions", "solutions/index.html"),
        ("insights", "Insights", "insights/index.html"),
        ("support", "Support", "support/index.html"),
    ]
    submenus = {
        "products": [
            ("All aircraft", "products/index.html"),
            *((label, f"products/index.html?family={key}") for key, (label, _) in FAMILIES.items()),
            ("3D Studio", "studio/index.html"),
        ],
        "support": [
            ("Service & training", "about/index.html#services"),
            ("FAQs", "support/index.html#faq"),
            ("Downloads", "support/index.html#downloads"),
            ("Contact support", "contact/index.html?topic=support"),
        ],
    }
    links = []
    for key, label, destination in pages:
        active = path == destination
        section = key == current or (key == "products" and current == "studio")
        state = ' aria-current="page"' if active else ' data-active' if section else ""
        if key in submenus:
            children = "".join(f'<li><a href="{root}{url}">{escape(text)}</a></li>' for text, url in submenus[key])
            links.append(f'''<li class="nav-group">
              <div class="nav-item"><a href="{root}{destination}"{state}>{label}</a>
                <button class="nav-expander" type="button" aria-expanded="false" aria-controls="nav-{key}" aria-label="Show {label.lower()} menu">{icon("chevron")}</button>
              </div>
              <ul class="nav-dropdown" id="nav-{key}" hidden>{children}</ul>
            </li>''')
        else:
            links.append(f'<li><a href="{root}{destination}"{state}>{label}</a></li>')
    links.append(f'<li class="mobile-contact"><a href="{root}contact/index.html">Contact us</a></li>')
    return f'''
    <header class="header">
      <div class="shell header-inner">
        <a class="brand" href="{root}index.html" aria-label="UAVIVO home">{photo(root, "uavivo-logo", "UAVIVO", 'width="144" height="44"')}</a>
        <nav id="main-nav" aria-label="Main navigation"><ul class="nav-list">{"".join(links)}</ul></nav>
        <div class="header-actions">
          {button(root + "contact/index.html", "Contact us", "nav")}
          <button class="icon-button search-toggle" type="button" data-search-open aria-label="Search site">{icon("search")}</button>
          <button class="icon-button menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Open navigation">{icon("menu")}</button>
        </div>
      </div>
    </header>'''


def footer(root):
    def links(items):
        return "".join(f'<a href="{root}{p}">{label}</a>' for label, p in items)
    return f'''
    <footer class="footer">
      <div class="shell footer-grid">
        <div class="footer-brand">
          <a class="brand" href="{root}index.html" aria-label="UAVIVO home">{photo(root, "uavivo-logo", "UAVIVO", 'width="144" height="44" loading="lazy"')}</a>
          <p>Unmanned aerial systems for commercial operations.</p>
        </div>
        <div><h2>Explore</h2>{links([("Products", "products/index.html"), ("Industry solutions", "solutions/index.html"), ("3D Studio", "studio/index.html"), ("About UAVIVO", "about/index.html")])}</div>
        <div><h2>Resources</h2>{links([("Support & FAQ", "support/index.html"), ("Download center", "support/index.html#downloads"), ("Blog & insights", "insights/index.html"), ("Service & training", "about/index.html#services")])}</div>
        <div><h2>Contact</h2><a href="mailto:sales@uavivo.com">sales@uavivo.com</a><a href="tel:+8613915719006">+86 139 1571 9006</a><p>Guangzhou · Shanghai · Yiwu · Chengdu</p>{text_link(root + "contact/index.html", "Contact UAVIVO")}</div>
      </div>
      <div class="shell footer-bottom"><p>© 2026 UAVIVO</p><div>
        {links([("Privacy", "privacy/index.html"), ("Terms", "terms/index.html")])}</div></div>
    </footer>'''


def page(path, title, description, current, body, viewer=False):
    root = "../" * (len(Path(path).parts) - 1)
    film_script = '\n  <script src="assets/hero-film.js" defer></script>' if current == "home" else ""
    rendered = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="{escape(description, quote=True)}">
  <meta name="color-scheme" content="light">
  <title>{escape(title)} | UAVIVO</title>
  <link rel="icon" href="{root}assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="{root}assets/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{root}assets/site.css">
  <script src="{root}assets/search-index.js" defer></script>
  <script src="{root}assets/site.js" defer></script>{film_script}
  {'<script src="' + root + 'assets/viewer/viewer.js" defer></script>' if viewer else ''}
</head>
<body data-root="{root}">
  <a class="skip" href="#content">Skip to content</a>
  {nav(root, current, path)}
  <main id="content">{body(root)}</main>
  {footer(root)}
  <dialog class="search-dialog" aria-labelledby="search-title">
    <div class="search-head"><h2 id="search-title">Search UAVIVO</h2><form method="dialog"><button class="icon-button" type="submit" aria-label="Close search">{icon("close")}</button></form></div>
    <label class="visually-hidden" for="site-search">Search products or resources</label>
    <input id="site-search" type="search" placeholder="Try HCV_Q20 or inspection" autocomplete="off">
    <p id="search-status" role="status"></p>
    <ul id="search-results"></ul>
  </dialog>
</body>
</html>'''
    target = OUT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text("\n".join(line.rstrip() for line in rendered.splitlines()) + "\n", encoding="utf-8")


def product_card(root, row):
    model, family, _, description, specs = row
    first = next(
        ((label, value) for label, value in specs if label in {"Maximum payload", "Tank capacity"}),
        specs[0]
    )
    return f'''
    <article class="product-card" data-family="{family}" data-product="{escape(model + " " + FAMILIES[family][0] + " " + description, quote=True)}">
      <a href="{root + product_path(model)}">
        <div class="product-media">{photo(root, slug(model), model + " aircraft")}</div>
        <div class="product-copy"><p class="meta">{FAMILIES[family][0]}</p><h3>{model}</h3><p>{escape(first[1])} · {escape(first[0].lower())}</p>{icon("diagonal")}</div>
      </a>
    </article>'''


def solution_card(root, key):
    title, summary, image, *_ = SOLUTIONS[key]
    return f'''
    <a class="solution-card" href="{root}solutions/{key}/index.html">
      {photo(root, image)}
      <div><h3>{escape(title)}</h3><p>{escape(summary)}</p></div>
      {icon("diagonal")}
    </a>'''


def cta(root):
    return f'''
    <section class="cta">
      <div class="shell cta-inner">
        <div><h2>Tell us about your mission.</h2><p>Share your operating environment, payload and timeline with UAVIVO.</p></div>
        {button(root + "contact/index.html", "Request a quote", "primary", "diagonal")}
      </div>
    </section>'''


def viewer(root, short=False):
    accessories = ''.join(
        f'<button type="button" data-component="{key}" aria-pressed="false">{escape(name)}{icon("diagonal")}</button>'
        for key, (name, _) in PARTS.items()
    )
    header = f'''
      <div class="studio-copy">
        <div><h2>Inside the airframe</h2><p>Rotate the STRATA X1 concept or switch to the exploded view to inspect the rotors, battery, flight controller and camera gimbal.</p></div>
        {text_link(root + "studio/index.html", "Open 3D Studio")}
      </div>''' if short else ""
    title = 'STRATA X1 concept'
    return f'''
    <section class="studio" id="airframe">
      <div class="shell studio-grid{' studio-grid--solo' if not short else ''}">
        {header}
        <div class="viewer-frame" data-view="assembled">
          <div class="viewer-head">
            <div class="viewer-title">{icon("cube")} <span>{title}</span></div>
            <div class="mode-switch" role="group" aria-label="Airframe view">
              <button type="button" data-mode="assembled" aria-pressed="true">Assembled</button>
              <button type="button" data-mode="exploded" aria-pressed="false">Exploded</button>
            </div>
          </div>
          <div id="viewport" class="viewport" role="region" aria-label="STRATA X1 model" aria-describedby="viewer-help">
            <img class="static-preview static-preview--assembled" src="{root}assets/viewer/assembled.webp" alt="Assembled STRATA X1 concept airframe">
            <img class="static-preview static-preview--exploded" src="{root}assets/viewer/exploded.webp" alt="Exploded STRATA X1 concept airframe">
            <canvas id="drone-canvas" aria-hidden="true"></canvas>
            <div id="part-readout" class="part-readout" hidden><strong id="part-title"></strong><span id="part-description"></span></div>
          </div>
          <div class="viewer-footer">
            <p id="viewer-help"><span class="requires-3d">Drag to orbit · Pinch or use + and − to zoom</span><span class="fallback-only">Static preview · Choose either view above</span><span class="visually-hidden requires-3d">Focus the model to use arrow keys, plus, minus and Home.</span></p>
            <div class="viewer-tools requires-3d" role="group" aria-label="Camera controls">
              <button class="icon-button" id="orbit-left" type="button" aria-label="Orbit left" title="Orbit left">{icon('left')}</button>
              <button class="icon-button" id="orbit-right" type="button" aria-label="Orbit right" title="Orbit right">{icon('right')}</button>
              <button class="icon-button" id="zoom-out" type="button" aria-label="Zoom out" title="Zoom out">{icon('minus')}</button>
              <button class="icon-button" id="zoom-in" type="button" aria-label="Zoom in" title="Zoom in">{icon('plus')}</button>
              <button class="icon-button" id="reset-view" type="button" aria-label="Reset camera" title="Reset camera">{icon('reset')}</button>
            </div>
          </div>
          <div class="component-controls" role="group" aria-label="Airframe components">{accessories}</div>
          <p id="viewer-status" class="visually-hidden" role="status"></p>
        </div>
      </div>
    </section>'''


def home(root):
    by_id = {row[0]: row for row in PRODUCT_ROWS}
    featured = ''.join(product_card(root, by_id[model]) for model in ("HCV_Q20", "HVV_V320", "HCV-Q20Z"))
    return f'''
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-stage">
        <img class="hero-poster" src="{root}assets/film/strata-x1-poster.webp" alt="STRATA X1 quadcopter concept" width="1440" height="960" fetchpriority="high">
        <video id="hero-film" class="hero-film" data-src="{root}assets/film/strata-x1-reveal.mp4" data-compact-src="{root}assets/film/strata-x1-reveal-compact.mp4" preload="none" muted playsinline loop aria-hidden="true"></video>
      </div>
      <div class="shell hero-shell">
        <div class="hero-text">
          <h1 id="home-title">STRATA X1</h1>
          <p>See the STRATA X1 concept in motion and explore the assemblies inside.</p>
          <div class="actions">{button('#airframe', 'Explore in 3D', 'primary', 'cube')}{button(root + 'products/index.html', 'Browse aircraft', 'hero-quiet')}</div>
        </div>
        <div class="hero-film-tools">
          <p>Concept film <span>8 seconds</span></p>
          <button type="button" class="film-toggle" aria-controls="hero-film" aria-label="Play concept film" hidden>
            <span class="film-play">{icon('play')}</span><span class="film-pause">{icon('pause')}</span>
          </button>
        </div>
      </div>
    </section>
    <section class="home-field" id="applications" aria-labelledby="field-title">
      <div class="shell field-stories">
        <a class="field-story field-story--wide" href="{root}solutions/industrial-inspection/index.html">
          {photo(root, "hero-landscape")}
          <div class="field-story-copy"><h2 id="field-title">See more of the site.</h2><p>Industrial UAV systems for inspection and survey work across demanding terrain.</p><span>Explore industrial inspection {icon("diagonal")}</span></div>
        </a>
        <div class="field-stories-pair">
          <a class="field-story" href="{root}solutions/mapping-surveying/index.html">
            {photo(root, "survey")}
            <div class="field-story-copy"><h3>Mapping &amp; surveying</h3><p>Aerial data for terrain models and project sites.</p><span>Explore mapping {icon("diagonal")}</span></div>
          </a>
          <a class="field-story" href="{root}solutions/agriculture-forestry/index.html">
            {photo(root, "agriculture")}
            <div class="field-story-copy"><h3>Agricultural operations</h3><p>Aircraft for crop protection and field assessment.</p><span>Explore agriculture {icon("diagonal")}</span></div>
          </a>
        </div>
        <div class="field-all">{text_link(root + 'solutions/index.html', 'All industry solutions')}</div>
      </div>
    </section>
    {viewer(root, short=True)}
    <section class="section shell home-products" id="aircraft">
      <div class="section-head"><div><h2>UAVIVO aircraft</h2><p>Compare airframes, payloads and flight profiles.</p></div>{text_link(root + 'products/index.html', 'View all aircraft')}</div>
      <div class="family-bar" aria-label="Aircraft families">
        {''.join(text_link(root + 'products/index.html?family=' + key, label, 'diagonal') for key, (label, _) in FAMILIES.items())}
      </div>
      <div class="product-grid">{featured}</div>
    </section>
    <section class="home-demo" id="demo" aria-labelledby="demo-title">
      <div class="shell demo-grid">
        <div class="demo-copy">
          <h2 id="demo-title">Request a demo</h2>
          <p>Tell us which aircraft and application you want to see. UAVIVO can discuss aircraft configurations, training and support with your team.</p>
          {text_link(root + 'support/index.html', 'Service & support')}
          <div class="demo-media">{photo(root, "inspection", "Industrial inspection site")}</div>
        </div>
        {inquiry_form("Aircraft demonstration")}
      </div>
    </section>
    <section class="section shell home-company" aria-label="About and insights">
      <div class="company-summary"><h2>About UAVIVO</h2><p>Aircraft and configuration support for inspection, surveying and agricultural operations.</p>{text_link(root + 'about/index.html', 'About the company')}</div>
      <a class="insight-teaser" href="{root}{ARTICLE}">
        {photo(root, "insights")}
        <div><h3>Consumer vs. enterprise drones</h3><p>UAVIVO buying guide</p></div>{icon("diagonal")}
      </a>
    </section>'''


def intro(root, trail, title, description, actions="", image=None):
    media = photo(root, image, attrs='fetchpriority="high"') if image else ""
    theme = " inner-hero--media" if image else ""
    return f'''
    <section class="inner-hero{theme}">{media}<div class="shell">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="{root}index.html">Home</a><span aria-hidden="true">/</span><span>{trail}</span></nav>
      <h1>{escape(title)}</h1><p>{escape(description)}</p>{f'<div class="actions">{actions}</div>' if actions else ''}
    </div></section>'''


def catalog(root):
    family_options = ''.join(f'<button type="button" data-filter="{key}" aria-pressed="false">{label}</button>' for key, (label, _) in FAMILIES.items())
    return f'''
    {intro(root, "Products", "Aircraft catalog.", "Browse UAVIVO’s civil aircraft by family, model and intended application.")}
    <section class="section shell catalog" aria-label="Filter aircraft">
      <div class="catalog-controls">
        <div class="filters" role="group" aria-label="Aircraft family"><button type="button" data-filter="all" aria-pressed="true">All aircraft</button>{family_options}</div>
        <div class="field catalog-search"><label for="filter-products">Find a model</label><input type="search" id="filter-products" placeholder="e.g. HCV_Q20"></div>
      </div>
      <p id="catalog-count" class="catalog-count" role="status">{len(PRODUCT_ROWS)} aircraft</p>
      <div class="product-grid">{''.join(product_card(root, row) for row in PRODUCT_ROWS)}</div>
      <div class="empty" id="catalog-empty" hidden><h2>No aircraft found</h2><p>Try a different model or show all aircraft.</p><button type="button" class="button button--line" data-filter-reset>Clear filters</button></div>
    </section>
    {cta(root)}'''


def product_detail(root, row):
    model, family, page_number, description, specs = row
    table = ''.join(f'<div><dt>{escape(label)}</dt><dd>{escape(value)}</dd></div>' for label, value in [*specs, ("Ingress protection", "IP54")])
    related = [other for other in PRODUCT_ROWS if other[1] == family and other[0] != model][:3]
    family_label = FAMILIES[family][0]
    inquiry = root + "contact/index.html?model=" + slug(model)
    return f'''
    <section class="product-hero"><div class="shell">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="{root}index.html">Home</a><span aria-hidden="true">/</span><a href="{root}products/index.html">Products</a><span aria-hidden="true">/</span><a href="{root}products/index.html?family={family}">{family_label}</a></nav>
      <div class="product-hero-grid">
        <div><h1>{model}</h1><p class="product-family">{family_label}</p><p class="lead">{escape(description)}</p><div class="actions">
        {button(inquiry, 'Request a quote', 'primary', 'diagonal')}{button('#specs', 'View specifications', 'line')}</div></div>
        <figure class="product-display">{photo(root, slug(model), model + ' aircraft', 'fetchpriority="high"')}</figure>
      </div>
    </div></section>
    <section class="section shell specs" id="specs">
      <div><h2>Specifications.</h2><p>UAV Product Catalog · page {page_number}</p><a class="text-link" href="{root}downloads/{slug(model)}.csv" download>Download specifications {icon("download")}</a></div>
      <div><dl class="spec-table">{table}</dl><p class="note">Performance depends on configuration and operating conditions. Check the quoted configuration with UAVIVO.</p></div>
    </section>
    <section class="section section--pale"><div class="shell"><div class="section-head"><h2>Related aircraft.</h2>{text_link(root + 'products/index.html?family=' + family, 'See the full family')}</div><div class="product-grid">{''.join(product_card(root, other) for other in related)}</div></div></section>
    {cta(root)}'''


def solutions_page(root):
    return f'''
    {intro(root, "Solutions", "Industry solutions.", "Start with the job you need to do. Explore platforms and sensors for civil operations.", image="hero-landscape")}
    <section class="section shell"><div class="solution-grid solution-grid--full">{''.join(solution_card(root, key) for key in SOLUTIONS)}</div></section>
    {cta(root)}'''


def solution_detail(root, info):
    title, summary, image, description, topics, model = info
    topics_html = ''.join(f'<li>{escape(topic)}</li>' for topic in topics)
    return f'''
    {intro(root, f'<a href="{root}solutions/index.html">Solutions</a> / {escape(title)}', title + ".", summary)}
    <section class="shell section solution-detail">
      <figure>{photo(root, image, title, 'fetchpriority="high"')}<figcaption>Application illustration</figcaption></figure>
      <div><h2>Applications.</h2><p>{escape(description)}</p><ul class="clean-list">{topics_html}</ul>
      {text_link(root + product_path(model), 'View ' + model)}</div>
    </section>
    {cta(root)}'''


def studio(root):
    detail = ''.join(f'<div><dt>{escape(name)}</dt><dd>{escape(desc)}</dd></div>' for name, desc in PARTS.values())
    return f'''
    {intro(root, "3D Studio", "Inside STRATA X1.", "Rotate and zoom the concept airframe, then open the exploded view to inspect its four main assemblies.")}
    {viewer(root)}
    <section class="section shell specs"><div><h2>Airframe anatomy.</h2><p>STRATA X1 is the original concept model used for this interactive demonstration.</p></div><dl class="spec-table">{detail}</dl></section>
    '''


def about(root):
    return f'''
    {intro(root, "About", "About UAVIVO.", "UAVIVO provides aerial systems and configuration support for commercial operations.", image="forest")}
    <section class="section shell split-layout">
      <figure class="about-media">{photo(root, "inspection", "Industrial facilities and surrounding terrain")}</figure>
      <div><h2>From application to deployment</h2><p>UAVIVO connects industrial, agricultural and survey teams with UAV platforms suited to their operating environment and equipment needs.</p><p>The product catalog lists Jiejie Gao (Zhangjiagang) Technology Co., Ltd. as the manufacturer. UAVIVO lists office contacts in Guangzhou, Shanghai, Yiwu and Chengdu.</p>
      {text_link(root + "contact/index.html", "Contact UAVIVO")}</div>
    </section>
    <section class="section section--pale" id="services"><div class="shell"><div class="section-head"><h2>Service & training.</h2><p>Support listed in the UAV Product Catalog, page 49.</p></div>
      <dl class="service-list"><div><dt>Pre-sales</dt><dd>One-to-one consultation and customized solution design.</dd></div>
      <div><dt>Implementation</dt><dd>Training and support through deployment.</dd></div>
      <div><dt>After-sales</dt><dd>Remote and on-site technical support, follow-up and emergency response.</dd></div></dl>
    </div></section>{cta(root)}'''


def support(root):
    faqs = ''.join(f'<details><summary>{escape(question)}{icon("plus")}</summary><p>{escape(answer)}</p></details>' for question, answer in FAQS)
    return f'''
    {intro(root, "Support", "Support & resources.", "Find answers, download product specifications or ask for help with your configuration.",
           button('#downloads', 'Download center', 'primary', 'download') + button(root + 'contact/index.html', 'Contact support', 'line'), image='inspection')}
    <section class="section shell split-layout" id="faq"><div><h2>Common questions.</h2></div><div class="faq">{faqs}</div></section>
    <section class="section section--pale" id="downloads"><div class="shell split-layout">
      <div><h2>Download center.</h2></div>
      <div class="resource-list"><a href="{root}downloads/uavivo-aircraft.csv" download><span><strong>Aircraft specification summaries</strong><small>CSV · {len(PRODUCT_ROWS)} aircraft · includes catalog page references</small></span>{icon("download")}</a>
      <a href="{root}products/index.html"><span><strong>Individual product sheets</strong><small>Available on every product page</small></span>{icon("diagonal")}</a></div>
    </div></section>
    <section class="section shell split-layout" id="knowledgebase"><div><h2>Knowledgebase.</h2></div><div><p>Learn how payload, flight time and onboard sensors shape the choice of aircraft.</p>{text_link(root + "insights/index.html", "Read buyer guidance")}<p>For equipment service, share the model and a short description of the issue.</p>{text_link(root + "contact/index.html?topic=support", "Contact technical support")}</div></section>
    '''


def inquiry_form(subject=""):
    return f'''
      <form class="inquiry" id="inquiry-form">
        <div class="field"><label for="name">Name <span>(required)</span></label><input id="name" name="name" required autocomplete="name"></div>
        <div class="field"><label for="email">Work email <span>(required)</span></label><input id="email" type="email" name="email" required autocomplete="email"></div>
        <div class="field"><label for="company">Company</label><input id="company" name="company" autocomplete="organization"></div>
        <div class="field"><label for="phone">Phone</label><input id="phone" type="tel" name="phone" autocomplete="tel"></div>
        <div class="field wide"><label for="model">Aircraft model or subject</label><input id="model" name="model" value="{escape(subject, quote=True)}"></div>
        <div class="field wide"><label for="message">What can we help with? <span>(required)</span></label><textarea id="message" name="message" required rows="5"></textarea></div>
        <div class="form-actions wide"><button class="button button--primary" type="submit">Prepare inquiry {icon("arrow")}</button><p>Your email app sends the message after you review it.</p></div>
        <div class="draft wide" id="inquiry-draft" hidden><h3>Review your inquiry</h3><pre id="draft-text"></pre><div class="actions">
          <a id="mail-draft" class="button button--primary" href="mailto:sales@uavivo.com">Open email app</a><button type="button" class="button button--line" id="copy-draft">Copy message</button>
        </div><p id="draft-status" role="status"></p></div>
      </form>'''


def contact(root):
    return f'''
    {intro(root, "Contact", "Talk to UAVIVO.", "Tell us where you operate, what you need to carry and when you plan to deploy.", image="energy")}
    <section class="section shell contact-layout">
      <div class="contact-details"><h2>Sales & support.</h2><a href="mailto:sales@uavivo.com">sales@uavivo.com</a><a href="tel:+8613915719006">+86 139 1571 9006</a><p>Guangzhou, Shanghai, Yiwu and Chengdu offices, China.</p></div>
      {inquiry_form()}
    </section>'''


ARTICLE = "insights/consumer-vs-enterprise-drones/index.html"


def insights(root):
    return f'''
    {intro(root, "Insights", "UAVIVO insights.", "Buying and deployment guidance for commercial drone teams.")}
    <section class="section shell insight-list"><a class="solution-card" href="{root}{ARTICLE}">
       {photo(root, 'insights')}<div><h2>Consumer vs. enterprise drones</h2><p>Compare payload, flight time, sensors and commercial applications.</p></div>{icon("diagonal")}
    </a></section>
    '''


def article(root):
    return f'''
    {intro(root, f'<a href="{root}insights/index.html">Insights</a> / Buyer guide', "Consumer vs. enterprise drones.", "How to compare core specifications, flight time and applications for commercial procurement.")}
    <article class="section shell readable">
      <h2>Start with the application.</h2><p>Consumer drones are commonly used for personal photography and video. Commercial teams often need to carry a particular sensor, revisit the same survey area or integrate imagery with project records.</p>
      <h2>Compare useful payload.</h2><p>Check the mass, dimensions, power needs and data interface of the camera, thermal sensor or LiDAR system. Verify the weight of the assembled configuration with the supplier.</p>
      <h2>Read the flight-time condition.</h2><p>A no-load figure describes a different configuration from a flight with a full tank or a heavy sensor. Compare endurance at the payload you intend to operate and discuss wind, temperature and altitude with your supplier.</p>
      <h2>Plan for support.</h2><p>Ask about spare parts, operator training, data export and service in your region. These choices affect the cost and continuity of a commercial deployment.</p>
      <p class="note">Adapted from UAVIVO’s consumer and enterprise drone buying guide.</p>{text_link(root + "products/index.html", "Compare catalog aircraft")}
    </article>'''


def privacy(root):
    return f'''
    {intro(root, "Privacy", "Privacy.", "How this prototype handles inquiry information.")}
    <section class="section shell readable"><p>The inquiry form prepares a draft in your browser. Choosing Open email app hands that draft to your mail client, where you can review and send it to UAVIVO.</p><p>Send questions about inquiry data to <a href="mailto:sales@uavivo.com">sales@uavivo.com</a>.</p></section>'''


def terms(root):
    return f'''
    {intro(root, "Terms", "Terms of use.", "Product information and quote requests in the UAVIVO prototype.")}
    <section class="section shell readable"><p>Product specifications summarize the supplied catalog. Confirm model configuration, specifications, availability and applicable commercial terms when requesting a quote.</p><p>The STRATA X1 viewer presents a concept airframe for demonstration. Contact UAVIVO for assistance with the listed aircraft.</p></section>'''


def generate():
    pages = [
        ("index.html", "Commercial UAV systems", "UAVIVO aircraft, industry solutions and interactive airframe demonstrations.", "home", home, True),
        ("products/index.html", "Aircraft catalog", "Compare UAVIVO commercial aircraft and read catalog specifications.", "products", catalog, False),
        ("solutions/index.html", "Industry solutions", "Explore UAVIVO aircraft applications by industry.", "solutions", solutions_page, False),
        ("studio/index.html", "3D Studio", "Explore the STRATA X1 concept airframe in assembled and exploded 3D views.", "studio", studio, True),
        ("support/index.html", "Support & downloads", "Read UAVIVO FAQs and download civil aircraft specification summaries.", "support", support, False),
        ("about/index.html", "About UAVIVO", "Learn about UAVIVO and the support it provides commercial drone teams.", "about", about, False),
        ("contact/index.html", "Contact UAVIVO", "Prepare a UAVIVO quote request or support inquiry.", "contact", contact, False),
        ("insights/index.html", "Insights", "UAVIVO buyer and deployment guidance.", "insights", insights, False),
        (ARTICLE, "Consumer vs. enterprise drones", "Compare consumer and enterprise drones for commercial work.", "insights", article, False),
        ("privacy/index.html", "Privacy", "Privacy information for this UAVIVO prototype.", "", privacy, False),
        ("terms/index.html", "Terms", "Terms for this UAVIVO prototype.", "", terms, False),
    ]
    search = []
    for path, name, description, current, view, active in pages:
        page(path, name, description, current, view, active)
        search.append({"title": name, "text": description, "url": path, "type": "Page"})

    spec_records = []
    fields = ("Model", "Aircraft family", "Catalog page", "Specification", "Value")
    for row in PRODUCT_ROWS:
        model, family, page_number, description, specs = row
        path = product_path(model)
        page(path, model, description, "products", lambda root: product_detail(root, row))
        search.append({"title": model, "text": description + " " + FAMILIES[family][0], "url": path, "type": "Aircraft"})

        records = [(model, FAMILIES[family][0], page_number, label, value)
                   for label, value in [*specs, ("Ingress protection", "IP54")]]
        spec_records.extend(records)
        with (OUT / "downloads" / (slug(model) + ".csv")).open("w", encoding="utf-8-sig", newline="") as file:
            csv.writer(file, lineterminator="\n").writerows([fields, *records])

    with (OUT / "downloads" / "uavivo-aircraft.csv").open("w", encoding="utf-8-sig", newline="") as file:
        csv.writer(file, lineterminator="\n").writerows([fields, *spec_records])

    for key, info in SOLUTIONS.items():
        name, summary, *_ = info
        path = f"solutions/{key}/index.html"
        page(path, name, summary, "solutions", lambda root: solution_detail(root, info))
        search.append({"title": name, "text": summary, "url": path, "type": "Solution"})

    (OUT / "assets/search-index.js").write_text(
        "window.uavivoSearch = " + json.dumps(search, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8"
    )


if __name__ == "__main__":
    generate()
