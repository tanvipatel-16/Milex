export const COMPANY = {
  name: 'Milex Construction',
  tagline: 'We Make a Quality',
  director: 'Riddhesh Patel',
  directorTitle: 'Director',
  phoneDisplay: '+91 93282 00266',
  phoneHref: 'tel:+919328200266',
  whatsappHref:
    'https://wa.me/919328200266?text=Hello%20Milex%20Construction%2C%20I%20would%20like%20to%20inquire%20about%20a%20construction%20project.',
  email: 'infomilexconstruction@gmail.com',
  emailHref: 'mailto:infomilexconstruction@gmail.com',
  address: 'G.M. Business Hub, Opp. Dwarkesh Apts, Gota, Ahmedabad, Gujarat - 382481',
  instagramHandle: '@milex.construction',
  instagramUrl: 'https://www.instagram.com/milex.construction/',
  serviceAreas: ['Ahmedabad', 'Gandhinagar', 'Himatnagar'],
  mapsEmbedUrl:
    'https://www.google.com/maps?q=G.M.+Business+Hub,+Opp.+Dwarkesh+Apts,+Gota,+Ahmedabad,+Gujarat+382481&output=embed',
  mapsExternalUrl:
    'https://www.google.com/maps/search/?api=1&query=G.M.+Business+Hub+Opp.+Dwarkesh+Apts+Gota+Ahmedabad+Gujarat+382481',
};

export const SERVICES = [
  {
    id: 'house-construction',
    title: 'House construction',
    shortDesc: 'Custom bungalows, duplexes, and residential homes built for durability and comfort.',
    description:
      'From foundation excavation to final painting and handover, we build strong, thoughtfully planned homes tailored to your family and plot. Every stage uses tested materials, proper curing practices, and transparent milestone updates.',
    highlights: [
      'Complete architectural coordination & layout execution',
      'Quality brick/block masonry, waterproofing & plumbing',
      'Flooring, doors, windows, electrical & exterior finish',
    ],
    image: '/images/service-house.svg',
    alt: 'Placeholder illustration for residential house construction by Milex Construction',
    isPlaceholder: true,
  },
  {
    id: 'godown-warehouse',
    title: 'Godown / warehouse construction',
    shortDesc: 'High-strength industrial godowns and logistics warehouses built to scale.',
    description:
      'We construct spacious storage godowns and commercial warehouses designed for smooth truck movement, high load-bearing floors, ventilation, and long-term structural stability across industrial belts in Gujarat.',
    highlights: [
      'Heavy-duty flooring suited for racking & loading',
      'Wide clear-span roofs & efficient storm drainage',
      'Boundary walls, shutter gates, ramps & office cabins',
    ],
    image: '/images/service-godown.svg',
    alt: 'Placeholder illustration for godown and warehouse construction by Milex Construction',
    isPlaceholder: true,
  },
  {
    id: 'commercial-building',
    title: 'Commercial building construction',
    shortDesc: 'Showrooms, offices, retail complexes, and multi-storey business spaces.',
    description:
      'Delivering modern, functional commercial buildings that support business growth and maximize usable space. We coordinate structural safety, facade finishing, parking provisions, and utility readiness on schedule.',
    highlights: [
      'Multi-storey RCC commercial frameworks',
      'Modern elevation, cladding & glass-ready facades',
      'Safe electrical ducts, fire-access spacing & sanitation',
    ],
    image: '/images/service-commercial.svg',
    alt: 'Placeholder illustration for commercial building construction by Milex Construction',
    isPlaceholder: true,
  },
  {
    id: 'rcc-civil-work',
    title: 'RCC and civil work',
    shortDesc: 'Precision footings, columns, beams, slabs, retaining walls, and plastering.',
    description:
      'Strong buildings start with disciplined civil execution. We deliver accurate steel reinforcement tying, formwork alignment, grade-matched concrete pouring, compaction, curing, brickwork, and smooth plastering.',
    highlights: [
      'Accurate shuttering, level checks & cover blocks',
      'Vibrator-compacted concreting with disciplined curing',
      'Plastering, waterproofing & compound civil works',
    ],
    image: '/images/service-rcc.svg',
    alt: 'Placeholder illustration for RCC and civil work by Milex Construction',
    isPlaceholder: true,
  },
  {
    id: 'steel-structures',
    title: 'Steel structures',
    shortDesc: 'Durable industrial sheds, trusses, mezzanines, and PEB steel frameworks.',
    description:
      'Fabrication and erection of reliable steel structures for workshops, factories, warehouses, and roof extensions. Our focus is solid anchor-bolting, rust protection, wind resistance, and neat roofing installation.',
    highlights: [
      'PEB sheds, MS trusses & mezzanine floors',
      'Anti-corrosion primer & weather-tight roofing sheets',
      'Fast on-site assembly with accurate alignment',
    ],
    image: '/images/service-steel.svg',
    alt: 'Placeholder illustration for steel structure construction by Milex Construction',
    isPlaceholder: true,
  },
  {
    id: 'renovation',
    title: 'Renovation',
    shortDesc: 'Smart remodeling, structural repairs, extensions, and facade upgrades.',
    description:
      'Upgrade older homes, offices, or retail shops without compromising structural integrity. We handle wall modifications, waterproofing, flooring replacements, extra floor extensions, and modern exterior refreshes.',
    highlights: [
      'Interior & exterior modernization with minimal disruption',
      'Terrace waterproofing, crack treatment & plaster repair',
      'Kitchen, bathroom, tiling & partition upgrades',
    ],
    image: '/images/service-renovation.svg',
    alt: 'Placeholder illustration for building renovation by Milex Construction',
    isPlaceholder: true,
  },
  {
    id: 'turnkey-projects',
    title: 'Turnkey projects with material included',
    shortDesc: 'One point of contact from raw land to ready-to-move keys in hand.',
    description:
      'Avoid the stress of managing multiple vendors and material deliveries. Under our turnkey with-material model, Milex Construction handles procurement, labor coordination, quality checks, scheduling, and final handover.',
    highlights: [
      'Transparent material specifications & written scope',
      'Single-point accountability under Director Riddhesh Patel',
      'Timely delivery with strict quality supervision',
    ],
    image: '/images/service-turnkey.svg',
    alt: 'Placeholder illustration for turnkey construction projects with material included',
    isPlaceholder: true,
  },
];

export const WORK_TYPE_OPTIONS = SERVICES.map((service) => service.title);

export const WHY_CHOOSE_US = [
  {
    title: 'Quality First',
    description:
      'True to our tagline — "We Make a Quality" — we never cut corners on cement, steel, curing, or workmanship at any stage.',
  },
  {
    title: 'Turnkey With Material',
    description:
      'Stress-free end-to-end execution including material sourcing, skilled teams, site supervision, and finished handover.',
  },
  {
    title: 'Fast & Reliable Delivery',
    description:
      'Clear schedules, disciplined site progress, and proactive communication so your home, godown, or office finishes on time.',
  },
];

export const PROJECT_CATEGORIES = ['All', 'House', 'Godown', 'Commercial'];
