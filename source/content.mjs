export const sites = [
  {
    id: 'energy', brand: 'VOLTGRID', sub: 'ENERGY SYSTEMS', sector: '能源电力', listing: 'Energy & Power',
    intro: '面向项目开发商与 EPC 的工商业和电网侧储能系统。',
    utility: 'Energy storage for EPCs, developers & integrators', region: 'Global project supply',
    description: 'Modular battery storage and power conversion for utility-scale and commercial projects, from system sizing to commissioning.',
    catalogTitle: 'Explore energy systems', catalogIntro: 'Compare battery storage and power conversion equipment by capacity, site requirements and project scope.',
    storyNav: 'Applications', storyLabel: 'PROJECT APPLICATIONS', storyTitle: 'Storage sized for your site.',
    storyDesc: 'Plan for export limits, load profiles and operating conditions early. Our sample applications show how equipment fits into a project scope.',
    storyAction: 'Explore applications', caseTitle: 'Solar firming for a utility PV site',
    caseDesc: 'A sample solar-plus-storage layout uses containerized batteries to shift daytime generation into the evening delivery window. Final sizing depends on the dispatch profile and grid connection.',
    caseStats: [['4.18 MWh', 'Illustrative block capacity'], ['2 hours', 'Illustrative dispatch window'], ['20 ft', 'Enclosure format']],
    useCases: [
      ['Renewable integration', 'Use production curves and grid export limits to define a charge and discharge schedule.'],
      ['Commercial peak shaving', 'Model interval load data and tariff demand windows before choosing cabinet count.'],
      ['Microgrids & backup', 'Define critical loads, islanding requirements and transfer equipment at the design stage.']
    ],
    benefits: [
      ['layers', 'Factory-integrated systems', 'Battery, cooling and controls supplied as one package.'],
      ['file', 'Project documentation', 'Datasheets, layout drawings and submittal support.'],
      ['globe', 'Commissioning support', 'Remote or on-site support scoped with your project.']
    ],
    procurement: [
      ['Sizing & integration', 'Share site voltage, load profile and dispatch targets. We review battery and PCS sizing together.'],
      ['Documentation & testing', 'Ask for a sample drawing, inspection plan and the document set for the selected configuration.'],
      ['Delivery & commissioning', 'Confirm destination, site access and commissioning responsibilities before the shipping plan is finalized.']
    ],
    faq: [
      ['What do I need for a preliminary quote?', 'Send the installation country, target power in kW or MW, usable capacity in kWh or MWh, expected duty cycle and target delivery date.'],
      ['Can the systems integrate with an existing EMS?', 'The sample configurations use Modbus TCP. Share your EMS protocol and point list for an interface review.'],
      ['What documentation is available?', 'Use the sample datasheets to review the specifications. Test reports and market-specific compliance documents depend on the selected configuration.']
    ],
    quoteTitle: 'Let’s size your next project.', quoteDesc: 'Tell us your target capacity, installation country and commissioning window.',
    quantity: 'Quantity (systems)', requirement: 'Project requirements', placeholder: 'Target power and capacity, duty cycle, site voltage, delivery date…',
    products: [
      {id:'gridblock-418', group:'Grid-scale storage', name:'GridBlock 4.18', code:'VG-GB418', image:'product-1.webp', alt:'White containerized battery energy storage system', short:'Containerized LFP battery storage for utility and renewable projects.', lead:[['Energy', '4.18 MWh'], ['Format', '20 ft']], specs:[['Nominal DC energy', '4.18 MWh'], ['Battery chemistry', 'LFP'], ['Enclosure', '20 ft module'], ['Thermal management', 'Liquid cooling'], ['Protection', 'IP55 enclosure'], ['Controls interface', 'Modbus TCP']], features:['Factory-integrated battery racks, thermal management and monitoring.', 'Modular layout for multi-container sites.', 'Suitable for time shifting and renewable integration.']},
      {id:'sitecell-215', group:'Commercial storage', name:'SiteCell 215', code:'VG-SC215', image:'product-2.webp', alt:'White and graphite outdoor energy storage cabinet', short:'Outdoor LFP cabinet for commercial peak shaving and solar self-consumption.', lead:[['Energy', '215 kWh'], ['Output', '100 kW']], specs:[['Nominal energy', '215 kWh'], ['Rated AC power', '100 kW'], ['Battery chemistry', 'LFP'], ['Nominal AC voltage', '400 V'], ['Enclosure', 'IP54 outdoor cabinet'], ['Controls interface', 'Modbus TCP']], features:['Designed for commercial facilities with limited equipment space.', 'Parallel cabinet layout for flexible site capacity.', 'Schedule control for demand peaks and solar self-consumption.']},
      {id:'flow-pcs-125', group:'Power conversion', name:'Flow PCS 125', code:'VG-PCS125', image:'product-3.webp', alt:'Wall-mounted bidirectional power conversion unit', short:'Bidirectional power conversion for commercial battery systems.', lead:[['Rated power', '125 kW'], ['AC output', '400 V']], specs:[['Rated AC power', '125 kW'], ['Rated AC voltage', '400 V three-phase'], ['DC voltage range', '600–950 V DC'], ['Peak efficiency', '98.5%'], ['Cooling', 'Forced air'], ['Communication', 'Modbus TCP / RTU']], features:['Bidirectional charge and discharge control.', 'Supports installation alongside a compatible storage cabinet.', 'Interface documentation available for system integration.']}
    ]
  },
  {
    id: 'autoparts', brand: 'APEX MOTION', sub: 'AFTERMARKET PARTS', sector: '汽配', listing: 'Automotive Parts',
    intro: '面向经销商的车规替换件目录，支持车型和零件号查询。',
    utility: 'Automotive aftermarket supply', region: 'For importers & distributors',
    description: 'Replacement parts for distributors and importers. Check vehicle fitment, review specifications and plan your next order.',
    catalogTitle: 'Find the right part', catalogIntro: 'Search by sample part number, category or vehicle model. Confirm the OE reference before placing an order.',
    storyNav: 'Quality', storyLabel: 'QUALITY CONTROL', storyTitle: 'Fitment you can verify.',
    storyDesc: 'Start with the dimensions and application data that matter to your market. Review how parts move from sample inspection to batch release.',
    storyAction: 'Explore quality process', caseTitle: 'Dimensional inspection for brake rotors',
    caseDesc: 'The sample inspection plan covers rotor diameter, thickness, height and mounting pattern. Inspectors record results against the agreed drawing and retain a reference for repeat orders.',
    caseStats: [['Ø 280 mm', 'Sample rotor diameter'], ['4 × 100', 'Sample mounting pattern'], ['24 mm', 'Sample new thickness']],
    useCases: [
      ['Confirm fitment', 'Match the vehicle generation, axle position and OE reference to the selected drawing.'],
      ['Approve a sample', 'Review material, finish and dimensions before approving a production batch.'],
      ['Track each batch', 'Use lot labels and inspection records to trace units through final packaging.']
    ],
    benefits: [
      ['crosshair', 'Vehicle fitment checks', 'Match by vehicle, OE reference or part number.'],
      ['shield', 'Batch inspection', 'Measurements and lot references for repeat orders.'],
      ['box', 'Private-label packing', 'Specify cartons and labeling for your market.']
    ],
    procurement: [
      ['Samples & minimum orders', 'Sample sets are available for fitment checks. The mock catalog shows example case quantities by SKU.'],
      ['Private-label programs', 'Provide artwork, barcode format and carton dimensions during quotation.'],
      ['Consolidated shipping', 'Share the destination port and SKU mix to estimate carton count and lead time.']
    ],
    faq: [
      ['How can I verify fitment before I order?', 'Share the model year, engine, axle position and OE reference. The sample vehicle list is for demonstration.'],
      ['Can I combine SKUs in a shipment?', 'Yes. Quote the required quantity for each SKU so packing and consolidation can be planned.'],
      ['Can you supply an inspection report?', 'Include inspection and traceability requirements when you request a quotation. The final report scope is agreed before production.']
    ],
    quoteTitle: 'Build your next parts order.', quoteDesc: 'Send your part numbers, vehicle applications and estimated volumes.',
    quantity: 'Quantity (units)', requirement: 'Part and order requirements', placeholder: 'OE references, vehicle years, axle position, carton labeling…',
    products: [
      {id:'rd280-vented-rotor', group:'Braking', name:'RD280 Vented Rotor', code:'AM-RD280', image:'product-1.webp', alt:'Machined brake rotor with a set of dark brake pads', short:'Coated front brake rotor for selected Honda Civic applications.', search:'Honda Civic 2016 2017 2018 2019 2020 2021 OE-DEMO-280 front', lead:[['Diameter','280 mm'],['Axle','Front']], specs:[['Example application','Honda Civic, selected 2016–2021 variants'],['OE reference','OE-DEMO-280'],['Rotor diameter','280 mm'],['New thickness','24 mm'],['Mounting pattern','4 × 100 mm'],['Example MOQ','100 units']], features:['Vented cast-iron design.', 'Coated hat and outer edges for storage and handling.', 'Confirm dimensions and OE reference for your application.']},
      {id:'sx45-strut-assembly', group:'Suspension', name:'SX45 Strut Assembly', code:'AM-SX45', image:'product-2.webp', alt:'Pair of black automotive shock and spring assemblies', short:'Front strut assembly for selected Toyota Corolla applications.', search:'Toyota Corolla 2014 2015 2016 2017 2018 2019 OE-DEMO-045 front', lead:[['Architecture','Twin tube'],['Axle','Front']], specs:[['Example application','Toyota Corolla, selected 2014–2019 variants'],['OE reference','OE-DEMO-045'],['Construction','Gas-charged twin tube'],['Fitment','Position-specific'],['Finish','Protective black coating'],['Example MOQ','50 units']], features:['Supplied as an assembled strut and spring.', 'Left and right variants quoted by reference.', 'Batch dimensional checks against the approved sample.']},
      {id:'hb05-wheel-hub', group:'Wheel end', name:'HB05 Wheel Hub', code:'AM-HB05', image:'product-3.webp', alt:'Steel wheel hub bearing assembly', short:'Sealed wheel hub assembly for selected Ford Focus applications.', search:'Ford Focus 2012 2013 2014 2015 2016 2017 2018 OE-DEMO-005 rear', lead:[['Pattern','5 × 108'],['Axle','Rear']], specs:[['Example application','Ford Focus, selected 2012–2018 variants'],['OE reference','OE-DEMO-005'],['Mounting pattern','5 × 108 mm'],['Bearing type','Sealed hub unit'],['Axle position','Rear'],['Example MOQ','80 units']], features:['Factory-sealed bearing assembly.', 'Corrosion-protected mounting surfaces.', 'Specify ABS encoder requirements during quotation.']}
    ]
  },
  {
    id: 'tools', brand: 'IRONLINE', sub: 'PROFESSIONAL TOOLS', sector: '工具', listing: 'Professional Tools',
    intro: '面向工具批发商的无绳动力平台、手动工具与贴牌采购。',
    utility: 'Trade equipment for distributors & importers', region: 'OEM & private label',
    description: 'Cordless power tools and workshop equipment for trade distributors. Build your range around an 18 V battery platform.',
    catalogTitle: 'Build your tool range', catalogIntro: 'Compare torque, battery options and pack sizes across our example wholesale range.',
    storyNav: 'OEM & Trade', storyLabel: 'DISTRIBUTOR PROGRAM', storyTitle: 'Your range. Your brand.',
    storyDesc: 'Specify the tool, battery pack, accessories and carton artwork together so the range arrives ready for your market.',
    storyAction: 'Explore OEM options', caseTitle: 'A starter range for trade counters',
    caseDesc: 'A sample assortment pairs a hammer drill and angle grinder with one 18 V battery platform. A mechanic’s socket set adds a hand-tool option for the same trade counter.',
    caseStats: [['18 V', 'Shared cordless platform'], ['2–5 Ah', 'Example battery range'], ['3 SKUs', 'Sample starter assortment']],
    useCases: [
      ['Choose your assortment', 'Combine cordless tools, battery packs and hand tools around your target trade.'],
      ['Specify your packaging', 'Agree on color, artwork, barcodes, language inserts and carton count.'],
      ['Review a pre-production sample', 'Approve the configuration, accessories and packaging before a production run.']
    ],
    benefits: [
      ['battery', 'One 18 V platform', 'Compatible batteries across the cordless range.'],
      ['box', 'Trade-ready packaging', 'Choose bare tools, kits or private-label cartons.'],
      ['shield', 'Sample-led approvals', 'Review complete kits before confirming a volume order.']
    ],
    procurement: [
      ['Common battery platform', 'Match drill and grinder SKUs with the same 18 V pack and select the charger plug for your market.'],
      ['Order configurations', 'Bare tool and starter-kit examples are available. Choose battery capacity, accessories and case format.'],
      ['Private-label options', 'Discuss tool finishes, label placement and multilingual packaging at the sample stage.']
    ],
    faq: [
      ['Do the drill and grinder use the same battery?', 'The sample IL-H18 drill and IL-G18 grinder share the Ironline 18 V battery interface. They can be quoted without batteries or as kits.'],
      ['What is the example wholesale minimum?', 'The sample minimum is 100 units for most SKUs. Private-label minimums depend on colors, packaging and component choices.'],
      ['Can I request a sample before ordering?', 'Use the inquiry form to specify the tool, battery capacity, charger plug and target market for the sample kit.']
    ],
    quoteTitle: 'Plan your next wholesale order.', quoteDesc: 'Send your target models, market, volumes and preferred kit configuration.',
    quantity: 'Quantity (units)', requirement: 'Wholesale requirements', placeholder: 'Bare tool or kit, battery size, charger plug, packaging and target date…',
    products: [
      {id:'il-h18-hammer-drill', group:'Cordless drills', name:'18 V Hammer Drill', code:'IL-H18', image:'product-1.webp', alt:'Orange and black cordless hammer drill and battery', short:'Brushless 18 V hammer drill for timber, steel and masonry applications.', lead:[['Max torque','65 N·m'],['Chuck','13 mm']], specs:[['Battery platform','18 V'],['Maximum torque','65 N·m'],['Chuck capacity','13 mm'],['No-load speed','0–500 / 0–1,800 rpm'],['Kit options','Bare tool / 2 × 2.0 Ah kit'],['Example MOQ','100 units']], features:['Two-speed gearbox with variable trigger control.', 'Drill, drive and hammer modes.', 'Shared 18 V platform with Ironline cordless grinders.']},
      {id:'il-g18-angle-grinder', group:'Grinders', name:'18 V Angle Grinder', code:'IL-G18', image:'product-2.webp', alt:'Orange and black angle grinder with abrasive disc', short:'Compact brushless grinder with a 125 mm wheel for workshop and site use.', lead:[['Wheel','125 mm'],['Speed','8,500 rpm']], specs:[['Battery platform','18 V'],['Wheel diameter','125 mm'],['Spindle','M14'],['No-load speed','8,500 rpm'],['Kit options','Bare tool / 1 × 4.0 Ah kit'],['Example MOQ','100 units']], features:['Side handle positions for controlled handling.', 'Tool-free guard positioning.', 'Shared 18 V platform with Ironline cordless drills.']},
      {id:'il-s46-socket-set', group:'Hand tools', name:'46-Piece Socket Set', code:'IL-S46', image:'product-3.webp', alt:'Open hard case filled with sockets and ratchet tools', short:'Metric socket and bit assortment packed in a portable trade case.', lead:[['Drive','¼ inch'],['Count','46 pieces']], specs:[['Drive size','¼ inch'],['Total pieces','46'],['Socket sizes','4–14 mm'],['Material','Chrome vanadium steel sockets'],['Packaging','Molded carry case'],['Example MOQ','100 sets']], features:['Metric sockets, driver bits and drive extensions.', 'Portable case with fixed positions for each tool.', 'Custom outer sleeves available by order.']}
    ]
  }
];
