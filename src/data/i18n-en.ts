import type { UiDictionary } from '../types/i18n';

export const EN_UI: UiDictionary = {
  head: {
    skipToContent: 'Skip to main content',
    siteName: 'Insource',
  },
  navbar: {
    ariaLabel: 'Primary navigation',
    homeAria: 'Insource Home',
    logoAlt: 'Insource logo',
    links: [
      { key: 'home', text: 'Home', href: '/' },
      { key: 'services', text: 'Services', href: '/services' },
      { key: 'pricing', text: 'Pricing', href: '/pricing' },
      { key: 'company', text: 'About Us', href: '/about' },
      { key: 'blog', text: 'Blog', href: '/blog' },
      { key: 'contact', text: 'Contact Us', href: '/contact' },
    ],
    megaNavItems: [
      { key: 'services', text: 'Services', href: '/services', megaId: 'services' },
      { key: 'pricing', text: 'Pricing', href: '/pricing', megaId: 'pricing' },
      { key: 'company', text: 'About Us', href: '/about', megaId: 'implementation' },
    ],
    blogLink: { text: 'Blog', href: '/blog' },
    contactCta: 'Contact Us',
    themeSwitchTitle: 'Switch Theme (Light Editorial / Dark Forest)',
    themeSwitchAria: 'Toggle color theme',
    langToggleLabel: 'AR',
    langToggleAria: 'Switch language to Arabic',
    mobileMenuOpenAria: 'Open navigation drawer',
    mobileMenuCloseAria: 'Close navigation drawer',
    mobileSectionLabel: 'NAVIGATION',
    mobileCtaEyebrow: 'READY TO SCALE?',
    mobileCtaText: 'Build your dedicated CX, sales, or technical operations pod across Egypt & the GCC.',
    mobileCtaButton: 'Contact Us Now',
  },
  megaMenu: {
    services: {
      cols: [
        {
          title: 'CUSTOMER EXPERIENCE & CARE',
          items: [
            { title: 'Digital CX Solutions', href: '/services/digital-cx', iconKey: 'chat' },
            { title: 'Customer Care Pods', href: '/services/customer-care', iconKey: 'heart' },
            { title: 'Social Media & Brand Care', href: '/services/social-media-brand-care', iconKey: 'social' },
          ],
        },
        {
          title: 'REVENUE & OUTBOUND',
          items: [
            { title: 'Sales & Revenue Growth', href: '/services/sales-growth', iconKey: 'trend' },
            { title: 'Digital Sales & Conversion', href: '/services/digital-sales', iconKey: 'cursor' },
            { title: 'Strategy & BI Analytics', href: '/services/business-strategy-analytics', iconKey: 'chart' },
          ],
        },
        {
          title: 'TECHNICAL & BACK-OFFICE',
          items: [
            { title: 'Strategy & Tech Enablement', href: '/services/strategy-tech', iconKey: 'cog' },
            { title: 'Technical Support L1–L3', href: '/services/technical-support', iconKey: 'cpu' },
            { title: 'Back-Office BPO Ops', href: '/services/back-office-bpo', iconKey: 'doc' },
          ],
        },
      ],
    },
    industries: {
      cols: [
        {
          title: 'HEALTHCARE & MEDTECH',
          items: [
            { title: 'Healthcare & Aesthetics', href: '/industries/healthcare-medical-aesthetics' },
            { title: 'MedTech & Digital Health', href: '/industries/medtech-digital-health' },
          ],
        },
        {
          title: 'SAAS, CLOUD & AI',
          items: [
            { title: 'B2B Tech & Software', href: '/industries/b2b-tech-software' },
            { title: 'SaaS Growth & Retention', href: '/industries/saas' },
            { title: 'AI & Cloud Services', href: '/industries/ai-cloud-services' },
            { title: 'Software Development', href: '/industries/software-development' },
          ],
        },
        {
          title: 'ENTERPRISE & SECURITY',
          items: [
            { title: 'ERP Systems', href: '/industries/erp-systems' },
            { title: 'Cybersecurity Agencies', href: '/industries/cybersecurity-agencies' },
            { title: 'IT Consulting Firms', href: '/industries/it-consulting' },
          ],
        },
        {
          title: 'FINTECH, TELECOM & OPS',
          items: [
            { title: 'FinTech & Payments', href: '/industries/fintech' },
            { title: 'Telecom & Contact Centers', href: '/industries/telecom-contact-centers' },
            { title: 'Logistics Technology', href: '/industries/logistics-technology' },
          ],
        },
      ],
      viewAllLabel: 'All 12 Sector Frameworks',
      spotlight: {
        href: '/industries',
        image: '/images/technology.webp',
        imageAlt: 'Insource Industry Frameworks',
        eyebrow: 'SECTOR PLAYBOOKS — 12 VERTICALS',
        title: 'Domain-native compliance & outbound engines across Egypt and the GCC.',
      },
    },
    pricing: {
      tierColTitle: 'TAILORED PLAN CAPABILITIES',
      tiers: [
        {
          badge: '01',
          title: 'Customer Care & Digital CX',
          subtitle: '24/7 bilingual omnichannel support',
          href: '/pricing#tailored-plan-card',
        },
        {
          badge: '02',
          title: 'Outbound Revenue & Lead Gen',
          subtitle: 'BANT-vetted B2B pipeline meetings',
          href: '/pricing#tailored-plan-card',
          featured: true,
        },
        {
          badge: '03',
          title: 'Enterprise Ops & Tech',
          subtitle: 'CRM architecture, BPO & live QA',
          href: '/pricing#tailored-plan-card',
          dark: true,
        },
      ],
      includedTitle: 'TAILORED TO YOUR NEEDS',
      includedItems: [
        'Flexible Seat Count & Shift Coverage',
        'CRM, Helpdesk & Telephony Integration',
        'Custom SLA Targets & Live QA Auditing',
        '14-Day Turnkey Launch Roadmap',
      ],
      customTitle: 'CONTACT FOR DETAILS',
      customBody:
        'Book a quick call with our operations team to configure your custom plan around your exact markets and KPIs.',
      customCta: 'Contact Us for Details',
      spotlight: {
        href: '/pricing',
        image: '/images/banking.webp',
        imageAlt: 'Insource Tailored Engagement Model',
        eyebrow: 'BESPOKE PRICING — BUILT FOR YOU',
        title: 'Explore our tailored plan model and contact us to scope your custom operation.',
      },
    },
    company: {
      aboutTitle: 'ABOUT INSOURCE · WHO WE ARE',
      aboutItems: [
        {
          num: '01',
          title: 'Who We Are & What Sets Us Apart',
          subtitle: 'End-to-end B2B sales ownership & AI-driven pipeline ops',
          href: '/about',
        },
        {
          num: '02',
          title: 'Success Partners & U.S. Market',
          subtitle: '12+ regional leaders & proven U.S. vertical experience',
          href: '/about#success-partners',
        },
        {
          num: '03',
          title: 'Our 5-Step Methodology',
          subtitle: 'From ICP definition and GTM setup to closed revenue',
          href: '/about#how-we-work',
          accent: true,
        },
      ],
      roadmapTitle: 'IMPLEMENTATION ROADMAP · 04 PHASES',
      roadmapItems: [
        {
          num: 'P1',
          title: 'Phase 01: Discovery & Strategy',
          subtitle: 'ICP calibration, SLA charter & workflow audit',
          href: '/#phase-01',
        },
        {
          num: 'P2',
          title: 'Phase 02: Stack & Playbook Build',
          subtitle: 'CRM integration, scripts & specialist pod hiring',
          href: '/#phase-02',
        },
        {
          num: 'P3–4',
          title: 'Phases 03–04: Calibration & Scale',
          subtitle: 'Live QA scorecards, A/B testing & multi-market growth',
          href: '/#phase-03',
          dark: true,
        },
      ],
      spotlight: {
        href: '/about',
        image: '/images/partnership-cta.webp',
        imageAlt: 'About Insource & Success Partners',
        eyebrow: 'ABOUT INSOURCE — MENA & U.S.',
        title: 'Explore what sets us apart, our 12+ success partners, and our 5-step approach.',
      },
    },
  },
  hero: {
    pageTitle: 'Insource | Customer Experience, Sales & Growth Operations',
    eyebrow: 'From World-Class Customer Care to High-Margin Sales Pipelines.',
    headline: 'WE BUILD THE OPERATIONS THAT FUEL YOUR SCALE.',
    description:
      'Insource integrates Digital CX & Customer Care, Sales & Growth, and Strategy & Tech into a single, cohesive engine.',
    primaryCtaText: 'TALK TO AN OPERATIONS EXPERT',
    primaryCtaHref: '/contact',
    secondaryCtaText: 'Request a Custom Plan →',
    secondaryCtaHref: '/pricing',
    imageSrc: '/images/brand-hero.webp',
    imageAlt: 'Insource operations team',
    scrollAria: 'Scroll down to explore',
    scrollLabel: 'EXPLORE',
  },
  metrics: {
    items: [
      {
        value: 8,
        suffix: '+',
        rawValue: '8+',
        label: 'Years of CX & outbound leadership',
        indexTag: '01 / TENURE',
      },
      {
        value: 200,
        suffix: '+',
        rawValue: '200+',
        label: 'Agents, SDRs & tech strategists',
        indexTag: '02 / WORKFORCE',
      },
      {
        value: 4,
        suffix: '',
        rawValue: '4',
        label: 'Operational sites across Egypt & GCC',
        indexTag: '03 / FOOTPRINT',
      },
      {
        value: 100,
        suffix: '%',
        rawValue: '100%',
        label: 'Enterprise security standards',
        indexTag: '04 / SLA COMPLIANCE',
      },
    ],
  },
  pillars: {
    eyebrow: 'SERVICES',
    headline: 'Built for Operational Scale',
    description:
      'From 24/7 omnichannel customer care to outbound SDR pipeline acceleration, deploy modular operations engineered to compound growth.',
    drawerLabel: 'OPERATIONAL PODS',
    slideCounterSep: '/',
    prevAria: 'Previous pillar step',
    nextAria: 'Next pillar step',
    tablistAria: 'Core operational pillars',
    ctaText: 'Explore All Services',
    ctaHref: '/services',
    items: [
      {
        number: '01',
        title: 'Digital CX & Customer Care',
        badge: 'Sub-25s SLA · 94.8% CSAT',
        description:
          '24/7 multilingual omnichannel support across voice, chat, email, and social care—maintaining sub-25s response SLAs and 94.8%+ CSAT.',
        statVal: '< 25s',
        statLabel: 'First Response SLA',
        statVal2: '94.8%',
        statLabel2: 'CSAT Benchmark',
        href: '/services/digital-cx',
        leftImg: '/images/showcase-digital-cx-left.webp',
        leftAlt: 'Digital CX and Customer Care Operations',
        rightImg: '/images/showcase-customer-care-right.webp',
        rightAlt: 'Omnichannel Customer Care Team',
      },
      {
        number: '02',
        title: 'Sales & Growth',
        badge: '100% BANT Vetted',
        description:
          'Outbound SDR pods and pipeline acceleration delivering verified, budget-holding decision-maker conversations.',
        statVal: '100%',
        statLabel: 'BANT Vetted Meetings',
        statVal2: '3.4x',
        statLabel2: 'Pipeline Velocity',
        href: '/services/sales-growth',
        leftImg: '/images/showcase-sales-growth-left.webp',
        leftAlt: 'Sales Pipeline and Revenue Growth Analytics',
        rightImg: '/images/showcase-sales-growth-right.webp',
        rightAlt: 'High-Growth Sales and Revenue Strategy Team',
      },
      {
        number: '03',
        title: 'Strategy & Tech',
        badge: '14-Day Deployment',
        description:
          'Turnkey CRM configuration, intelligent omnichannel routing, and continuous QA governance deployed in 14 days.',
        statVal: '14 Days',
        statLabel: 'Pod Deployment',
        statVal2: '99.8%',
        statLabel2: 'Data & Audit Accuracy',
        href: '/services/strategy-tech',
        leftImg: '/images/showcase-strategy-tech-left.webp',
        leftAlt: 'Strategy and Technology Infrastructure',
        rightImg: '/images/showcase-strategy-tech-right.webp',
        rightAlt: 'Systems Architecture and Software Engineering',
      },
      {
        number: '04',
        title: 'B2B Growth',
        badge: 'ABM & Pipeline Engine',
        description:
          'Account-based enterprise acquisition, TAM intelligence, and C-suite appointment setting built for Egypt and GCC expansion.',
        statVal: '4-Point',
        statLabel: 'BANT Qualification',
        statVal2: '100%',
        statLabel2: 'Meeting Replacement SLA',
        href: '/services/digital-sales',
        leftImg: '/images/showcase-digital-cx-right.webp',
        leftAlt: 'B2B Growth Account Strategy Team',
        rightImg: '/images/showcase-customer-care-left.webp',
        rightAlt: 'B2B Enterprise Pipeline Operations',
      },
    ],
  },
  industries: {
    eyebrow: 'INDUSTRIES',
    headline: 'TAILORED FRAMEWORKS FOR HIGH-GROWTH SECTORS',
    description:
      'Operational flows, outreach models, and customer journeys built around the realities of your vertical.',
    showMore: 'Show more',
    showLess: 'Show less',
    exploreCta: 'EXPLORE',
    allCtaText: 'EXPLORE ALL INDUSTRIES',
    allCtaHref: '/industries',
    hubTitle: 'Industry-Specific Operations | Insource',
    hubHeroHeadline: 'DEEP EXPERTISE ACROSS HIGH-GROWTH SECTORS',
    hubHeroDescription:
      'Operational frameworks, customer journeys, and growth systems shaped around the realities of your market.',
    hubHeroImage: '/images/healthcare.webp',
    hubHeroImageAlt: 'Healthcare & Medical Aesthetics operations',
    hubPrimaryCta: 'Book A Strategy Session',
    hubSecondaryCta: 'Browse Sectors',
    hubIntroHeading: 'CHOOSE WHERE YOU WANT TO GROW.',
    hubHeroStats: [
      { value: '12 Verticals', label: 'Domain-Native Playbooks' },
      { value: 'Egypt & GCC', label: 'Regional Operations' },
    ],
    items: [
      {
        slug: 'healthcare-medical-aesthetics',
        title: 'HEALTHCARE & MEDICAL AESTHETICS',
        subtitleTag: 'Patient booking & retention',
        description:
          'Seamless patient coordination, booking, and retention that keeps clinic chairs filled.',
        badge: 'PATIENT BOOKING & RETENTION',
        nodeLabel: 'Patient & Clinic Ops',
      },
      {
        slug: 'medtech-digital-health',
        title: 'MEDTECH & DIGITAL HEALTH',
        subtitleTag: '24/7 patient technology support',
        description:
          'Compliance-first support, patient onboarding, and emergency dispatch for high-stakes health technology.',
        badge: 'CLINICAL DEVICE TELEMETRY',
        nodeLabel: 'Clinical Telemetry',
      },
      {
        slug: 'telecom-contact-centers',
        title: 'TELECOM & CONTACT CENTERS',
        subtitleTag: 'Scalable customer communications',
        description: 'Scale call capacity, manage overflow, and maintain SLA compliance.',
        badge: 'OMNICHANNEL SURGE ROUTING',
        nodeLabel: 'Omnichannel Router',
      },
      {
        slug: 'b2b-tech-software',
        title: 'B2B TECH & SOFTWARE',
        subtitleTag: 'Qualified enterprise pipeline',
        description:
          'BANT-qualified pipeline development for technical organizations expanding across Egypt and GCC.',
        badge: 'QUALIFIED ENTERPRISE PIPELINE',
        nodeLabel: 'Enterprise GTM Engine',
      },
      {
        slug: 'saas',
        title: 'SAAS',
        subtitleTag: 'SaaS revenue acceleration',
        description:
          'Outsourced sales development that books demos with verified high-LTV enterprise prospects.',
        badge: 'SAAS REVENUE ACCELERATION',
        nodeLabel: 'Recurring Revenue Pod',
      },
      {
        slug: 'erp-systems',
        title: 'ERP SYSTEMS',
        subtitleTag: 'Enterprise buyer acquisition',
        description:
          'Qualified consultative meetings for ERP providers navigating complex sales cycles.',
        badge: 'ENTERPRISE BUYER ACQUISITION',
        nodeLabel: 'ERP Architecture Pod',
      },
      {
        slug: 'ai-cloud-services',
        title: 'AI & CLOUD SERVICES',
        subtitleTag: 'Enterprise AI & cloud adoption',
        description: 'Meet corporate leaders ready to integrate AI and cloud technology.',
        badge: 'HIGH-GROWTH INFRASTRUCTURE',
        nodeLabel: 'Cognitive Cloud Ops',
      },
      {
        slug: 'cybersecurity-agencies',
        title: 'CYBERSECURITY AGENCIES',
        subtitleTag: 'CISO & security leader access',
        description:
          'Qualified consultations with CISOs, CIOs, and IT directors seeking premium security services.',
        badge: 'ZERO-TRUST GTM PIPELINE',
        nodeLabel: 'Threat Guard SLA',
      },
      {
        slug: 'it-consulting',
        title: 'IT CONSULTING',
        subtitleTag: 'Digital transformation advisory',
        description:
          'Connect with organizations ready to modernize systems and execute digital transformation.',
        badge: 'ADVISORY DEALS & RFPS',
        nodeLabel: 'Advisory & Modernization',
      },
      {
        slug: 'fintech',
        title: 'FINTECH',
        subtitleTag: 'Compliant financial acquisition',
        description: 'Targeted acquisition that reaches regional financial leaders.',
        badge: 'COMPLIANCE & KYC OPERATIONS',
        nodeLabel: 'Ledger & Compliance',
      },
      {
        slug: 'logistics-technology',
        title: 'LOGISTICS TECHNOLOGY',
        subtitleTag: 'Supply chain & fleet operations',
        description:
          'Put logistics, last-mile, and warehouse software in front of operations leaders.',
        badge: 'CONTROL TOWER & DISPATCH',
        nodeLabel: 'Freight Telemetry Pod',
      },
      {
        slug: 'software-development',
        title: 'SOFTWARE DEVELOPMENT',
        subtitleTag: 'Outsourced engineering pipeline',
        description:
          'Meet product owners, CTOs, and founders looking for elite outsourced development teams.',
        badge: 'DEDICATED SQUAD SCOPING',
        nodeLabel: 'Sprint Delivery Pod',
      },
    ],
  },
  sla: {
    eyebrow: 'QUALITY PROMISE',
    headline: 'THE INSOURCE QUALITY SLA',
    description: 'We do not waste your internal sales team’s time with empty meetings.',
    negativeTitle: 'WHAT IS NOT A LEAD TO US',
    negativeItems: [
      'Unverified or bounced contact records',
      'Non-decision-makers without budget authority',
      'Passive email replies with no buying intent',
      'Prospects outside your target ticket size or region',
    ],
    positiveTitle: 'WHAT AN INSOURCE OPPORTUNITY LOOKS LIKE',
    positiveItems: [
      'Confirmed calendar meeting with a C-suite, VP, or budget-holding director',
      'Verified 4-point BANT qualification (Budget, Authority, Need, Timeline)',
      'Pre-call intelligence brief synced to your CRM 24 hours ahead',
      '100% free replacement guarantee if any meeting misses SLA criteria',
    ],
  },
  leadGen: {
    pageTitle: 'B2B Lead Generation Engine | Insource',
    eyebrow: 'LEAD GEN ENGINE',
    headline: 'HOW OUR LEAD GEN ENGINE WORKS',
    description: 'A structured seven-stage revenue model built to create predictable pipeline.',
    ctaText: 'BUILD YOUR PIPELINE',
    bottomHeadline: 'BUILD AN OPERATION THAT PERFORMS FROM DAY ONE.',
    stages: [
      {
        number: '01',
        title: 'MARKET INTELLIGENCE',
        description:
          'Deep total addressable market (TAM) mapping, buying-intent signal tracking, and sector benchmarking before outreach begins.',
      },
      {
        number: '02',
        title: 'ICP & ACCOUNT SETUP',
        description:
          'Firmographic, technographic, and revenue-tier filtering to lock in a verified, high-propensity target account list.',
      },
      {
        number: '03',
        title: 'DECISION-MAKER MAPPING',
        description:
          'Multi-threaded stakeholder discovery across C-suite, VP, and budget-holding buyers with verified direct contact paths.',
      },
      {
        number: '04',
        title: 'PERSONALIZED OUTREACH',
        description:
          'Contextual, pain-led messaging engineered around each prospect’s operational triggers—zero generic blast sequences.',
      },
      {
        number: '05',
        title: 'MULTI-CHANNEL NURTURE',
        description:
          'Synchronized touchpoints across executive email, LinkedIn, and direct voice outreach to convert cold prospects into active conversations.',
      },
      {
        number: '06',
        title: 'BANT QUALIFICATION',
        description:
          'Rigorous live discovery auditing Budget, Authority, Need, and Timeline so unvetted inquiries are filtered out.',
      },
      {
        number: '07',
        title: 'MEETING DELIVERY',
        description:
          'Warm calendar handoff complete with a pre-call intelligence brief, stakeholder notes, and confirmed decision-maker attendance.',
      },
    ],
  },
  roadmap: {
    headline: 'FROM CONCEPT TO LAUNCH',
    description: 'A disciplined, phased approach to validate, test, and scale cleanly.',
    ctaText: 'START A PARTNERSHIP',
    phases: [
      {
        number: '01',
        phaseLabel: 'PHASE 01',
        title: 'SERVICE DESIGN',
        description: 'Define SLAs, scope, messaging, and pricing.',
      },
      {
        number: '02',
        phaseLabel: 'PHASE 02',
        title: 'TECH SETUP & ONBOARDING',
        description: 'Assign the team and integrate CRM, telephony, and outbound infrastructure.',
      },
      {
        number: '03',
        phaseLabel: 'PHASE 03',
        title: 'PILOT LAUNCH',
        description: 'Launch campaigns, monitor KPIs, and refine live processes.',
      },
      {
        number: '04',
        phaseLabel: 'PHASE 04',
        title: 'OPTIMIZATION & SCALE',
        description: 'Expand targets, regions, and verticals to increase volume.',
      },
    ],
  },
  company: {
    sectionHeadline: 'OPERATIONAL EXCELLENCE BUILT FOR ENTERPRISE SCALE',
    sectionDescription:
      'Explore our foundation, operational advantage, and guaranteed delivery standards.',
    card1: {
      badge: 'ABOUT US',
      headline: 'WHO IS\nINSOURCE',
      description:
        "We bring talent, systems, and expertise directly into our clients' operational core. Integration, not delegation. People-first, performance-driven.",
      stats: [
        { value: '200+', label: 'Professionals & Experts' },
        { value: '8+', label: 'Years In The Industry' },
      ],
      imageAlts: [
        'Insource collaborative team',
        'Customer care support specialist',
        'Engineering workstation',
      ],
    },
    card2: {
      badge: 'WHY INSOURCE',
      headline: 'WHY CHOOSE\nUS',
      description:
        'We invest in our people because better teams deliver better outcomes. AI, automation, and analytics enhance performance without replacing accountability.',
      stats: [
        { value: '4+', label: 'Operational Sites' },
        { value: '24/7', label: 'Omnichannel Support' },
      ],
      imageAlts: [
        'High-growth sales team',
        'Live revenue metrics display',
        'Software architecture engineers',
      ],
    },
    card3: {
      number: '03.',
      headline: 'SCALE WITH ABSOLUTE CERTAINTY.',
      description:
        'Deploy modular, pre-trained operational squads directly into your organization in as little as 14 days. Backed by contractual SLAs, real-time analytics, and transparent executive governance.',
      stats: [
        { value: '14 Days', label: 'Pod Turnaround Time' },
        { value: '99.8%', label: 'SLA Compliance Benchmark' },
      ],
      primaryCta: 'Book A Strategy Session',
      secondaryCta: 'Explore Capabilities',
      commitments: [
        {
          title: 'Sub-25s Response SLA',
          description:
            'Omnichannel response coverage across customer care, tickets, and live chat.',
        },
        {
          title: '100% BANT-Qualified Handoff',
          description:
            'Sales appointments routed with verified budget, authority, need, and timeline.',
        },
        {
          title: 'Zero Operational Drag',
          description:
            'Dedicated pod leads and continuous QA auditing without adding management overhead.',
        },
      ],
    },
  },
  services: {
    hubTitle: 'Customer Experience & Growth Services | Insource',
    hubHeroHeadline: 'UNIFIED CUSTOMER EXPERIENCE & GROWTH',
    hubHeroDescription:
      'From customer care and digital sales to technical support and analytics, every operation is designed to perform and scale.',
    hubHeroImage: '/images/service-digital-cx.webp',
    hubHeroImageAlt: 'Digital CX operations',
    hubPrimaryCta: 'Book A Strategy Session',
    hubSecondaryCta: 'Browse All Services',
    hubIntroHeading: 'CHOOSE WHERE YOU WANT TO GROW.',
    exploreCta: 'EXPLORE',
    hubHeroStats: [
      { value: '9 Pods', label: 'Specialized CX & Revenue' },
      { value: '24/7', label: 'Omnichannel Coverage' },
    ],
    items: [
      {
        slug: 'digital-cx',
        title: 'DIGITAL CX',
        description:
          'Deploy seamless, multi-channel customer journeys that keep modern buyers engaged, satisfied, and loyal.',
      },
      {
        slug: 'customer-care',
        title: 'CUSTOMER CARE',
        description:
          '24/7/365 high-touch customer support trusted by healthcare, MedTech, and corporate brands across the region.',
      },
      {
        slug: 'sales-growth',
        title: 'SALES & GROWTH',
        description:
          'Get BANT-qualified sales meetings with enterprise decision-makers synced directly to your calendar.',
      },
      {
        slug: 'strategy-tech',
        title: 'STRATEGY & TECH',
        description:
          'We design and optimize the CRM platforms, data assets, and automated workflows that power growth.',
      },
      {
        slug: 'technical-support',
        title: 'TECHNICAL SUPPORT & TIERED HELPDESK',
        description:
          'Tier 1 to Tier 3 IT helpdesk, software troubleshooting, and technical user support for platforms and devices.',
      },
      {
        slug: 'digital-sales',
        title: 'DIGITAL SALES & INBOUND CONVERSION',
        description:
          'Instant response, live-chat closing, and digital nurturing that maximizes ad-spend ROI.',
      },
      {
        slug: 'back-office-bpo',
        title: 'BACK OFFICE & BPO OPERATIONS',
        description:
          'High-accuracy data processing, verification, catalog management, and administrative support.',
      },
      {
        slug: 'social-media-brand-care',
        title: 'SOCIAL MEDIA MANAGEMENT & BRAND CARE',
        description:
          'Round-the-clock moderation, direct-message support, engagement, and crisis management.',
      },
      {
        slug: 'business-strategy-analytics',
        title: 'BUSINESS STRATEGY & ANALYTICS',
        description:
          'Custom BI, performance audits, journey analytics, and strategy for scaling enterprises.',
      },
    ],
  },
  pricing: {
    pageTitle: 'Tailored Operational Plans | Insource',
    heroEyebrow: 'TAILORED ENGAGEMENT MODEL',
    heroHeadline: 'A CUSTOM OPERATIONAL PLAN TAILORED TO YOUR NEEDS',
    heroDescription:
      'Every company has its own ticket volume, pipeline pace, markets, and tech stack. Contact our team to scope a dedicated plan built strictly around your goals.',
    heroCtaText: 'CONTACT US FOR DETAILS',
    sectionHeadline: 'TAILORED PLAN · ZERO COOKIE-CUTTER TIERS',
    sectionDescription:
      'Combine customer care, outbound revenue generation, back-office BPO, and tech enablement in a single custom engagement scoped directly with our operations leads.',
    popularBadge: 'Tailored Plan',
    period: 'Custom Scope & Pricing',
    ctaText: 'CONTACT US FOR DETAILS',
    bottomHeadline: 'CONTACT US TO CONFIGURE YOUR TAILORED PLAN.',
    tiers: [
      {
        number: 'PLAN 01',
        name: 'Customer Care & Digital CX',
        price: 'CUSTOM',
        period: 'TAILORED SCOPE',
        quota: '',
        features: [
          'Flexible seat mix with business-hours or 24/7 bilingual EN/AR staffing',
          'Direct integration into your CRM, helpdesk, and escalation workflows',
          'Custom response SLAs, live QA auditing, and weekly CSAT reporting',
        ],
        recommended: false,
        ctaText: 'CONTACT US FOR DETAILS',
        ctaHref: '/contact',
      },
      {
        number: 'PLAN 02',
        name: 'Outbound Revenue & Lead Gen',
        price: 'CUSTOM',
        period: 'TAILORED SCOPE',
        quota: '',
        features: [
          'Dedicated bilingual SDR & data research pod sized to your deal velocity',
          'Multi-channel email, LinkedIn, and executive voice follow-up cadences',
          '4-point BANT qualification charter, CRM sync, and 100% replacement SLA',
        ],
        recommended: true,
        ctaText: 'CONTACT US FOR DETAILS',
        ctaHref: '/contact',
      },
      {
        number: 'PLAN 03',
        name: 'Full-Stack Enterprise Ops',
        price: 'CUSTOM',
        period: 'TAILORED SCOPE',
        quota: '',
        features: [
          'Multi-disciplinary pods combining CX, SDRs, technical support, and BPO',
          'Turnkey CRM architecture, routing automation, and BI dashboards in 14 days',
          'Dedicated operations director, security compliance, and executive QBRs',
        ],
        recommended: false,
        ctaText: 'CONTACT US FOR DETAILS',
        ctaHref: '/contact',
      },
    ],
  },
  contact: {
    pageTitle: 'Contact Us | Insource',
    briefingBadge: 'CONTACT US',
    headline: 'Let’s build the team behind your growth',
    description:
      'Whether you are scaling 24/7 customer care, launching an outbound B2B sales pod, or connecting your CRM stack, tell us what you need and our operations lead will reply within 4 business hours.',
    emailCardLabel: 'Direct Email',
    phoneCardLabel: 'Phone & WhatsApp',
    hqCardLabel: 'Cairo Headquarters',
    email: 'Bassant.Mohamed@insource-eg.com',
    phone: '+20 1029644933',
    address: '4 Emad El Din Kamel, Awel Abbas, Nasr City, Cairo, Egypt',
    regionBadge: 'Egypt & GCC',
    backLabel: '← Back to Home',
    formEyebrow: 'GET IN TOUCH',
    formHeadline: 'Tell us about your operations',
    slaBadge: 'Replies within 4h',
    confirmBadge: 'Request Received',
    confirmHeadline: 'We have received your message.',
    confirmGreeting: 'Thank you',
    confirmBody:
      'An Insource operations lead is reviewing your details and will reach out within 4 business hours.',
    fields: {
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'Tariq Al-Mansoor',
      emailLabel: 'Work Email *',
      emailPlaceholder: 'name@company.com',
      companyLabel: 'Company *',
      companyPlaceholder: 'Company or clinic name',
      phoneLabel: 'Phone / WhatsApp *',
      phonePlaceholder: '+20 / +966 / +971 ...',
      focusAreaLabel: 'Service or Industry *',
      monthlyVolumeLabel: 'What are you looking to build?',
      messageLabel: 'Project Details & Timeline',
      messagePlaceholder:
        'Target markets (Egypt, KSA, UAE), channels, current CRM or helpdesk tools, or preferred launch timeline...',
    },
    serviceGroupLabel: 'Services',
    industryGroupLabel: 'Industries',
    volumeOptions: [
      'Customer Care & Digital CX Team',
      'Outbound B2B Sales & Lead Generation',
      'Full-Stack Operations & CRM Setup',
      'Multi-Team Custom Plan',
    ],
    ndaNote: '100% confidential · NDA available on request.',
    submitText: 'Send Message',
    submittingText: 'Sending message...',
    errorText: 'Unable to send your message. Please check all required fields and try again.',
    validationErrorText: 'Please complete all required fields with a valid work email.',
  },
  blog: {
    pageTitle: 'Operations & Growth Dispatches | Insource Blog',
    eyebrow: 'OPERATIONS DISPATCH',
    headline: 'FIELD NOTES ON CX, OUTBOUND & GCC SCALE',
    description:
      'Practical playbooks, SLA benchmarks, and operational checklists from our Cairo and GCC delivery teams.',
    searchPlaceholder: 'Search articles, playbooks, or metrics...',
    searchButton: 'Filter',
    allCategories: 'All Topics',
    readMore: 'Read Dispatch',
    minRead: 'min read',
    backToBlog: 'Back to All Dispatches',
    relatedTitle: 'RELATED DISPATCHES',
    emptyTitle: 'No matching dispatches found',
    emptyBody: 'Adjust your category filter or search term to view published operational guides.',
    publishedLabel: 'Published',
    authorLabel: 'Author',
    latestSectionEyebrow: 'OPERATIONS JOURNAL',
    latestSectionHeadline: 'LATEST FIELD DISPATCHES',
    latestSectionCta: 'Read All Dispatches',
  },
  detail: {
    servicesCategoryLabel: 'SERVICES',
    industriesCategoryLabel: 'INDUSTRIES',
    allServicesLabel: 'All Services',
    allIndustriesLabel: 'All Industries',
    heroStats: [
      { value: '14 Days', label: 'Pod Turnaround Time' },
      { value: '99.8%', label: 'SLA Compliance' },
    ],
    frictionIndexLabel: '01 / THE FRICTION POINT',
    frictionSublabel: 'OPERATIONAL BOTTLENECK DIAGNOSIS',
    solutionIndexLabel: '02 / THE SOLUTION',
    solutionPills: [
      ['Dedicated Pod', '✓ SLA Guaranteed', 'CRM Integrated'],
      ['Omnichannel Sync', '✓ Real-Time QA', 'Executive Reporting'],
      ['Bilingual Specialists', '✓ Zero-Drop Routing', 'Playbook Driven'],
      ['Scalable Quota', '✓ 100% Vetted Output', 'Continuous Lift'],
    ],
    methodIndexLabel: '03 / THE METHOD',
    sequenceSuffix: 'SEQUENCE',
    stepPrefix: 'STEP',
    checkpointPrefix: '✓ VERIFIED CHECKPOINT //',
    whyIndexLabel: '04 / WHY INSOURCE',
    proofPrefix: 'PROOF //',
    slaGuaranteedBadge: 'Operational SLA Guaranteed',
    actionPlanBadge: '05 / ACTION PLAN',
    relatedServicesTitle: 'EXPLORE ADJACENT SERVICES',
    relatedIndustriesTitle: 'EXPLORE ADJACENT INDUSTRIES',
    viewAllLabel: 'VIEW ALL ↗',
    notFoundServiceTitle: 'Service Not Found | Insource',
    notFoundIndustryTitle: 'Industry Not Found | Insource',
  },
  error404: {
    pageTitle: 'Page Not Found | Insource',
    codeBadge: 'ERROR // 404',
    headline: 'OPERATIONAL NODE NOT FOUND',
    description: 'The route or protocol you requested does not exist or has been relocated.',
    homeCta: 'RETURN TO HUB ↗',
    servicesCta: 'EXPLORE SERVICES',
  },
  footer: {
    ctaHeadline: 'READY TO BUILD\nAN UNSTOPPABLE PIPELINE?',
    ctaDescription:
      'Get in touch with Insource today and deploy operations that deliver compound growth.',
    ctaButtonText: 'Contact Us Now',
    ctaImageSrc: '/images/partnership-cta.webp',
    ctaImageAlt: 'Partnership operations team',
    reachLabel: 'HOW TO REACH US',
    hqLabel: 'HQ Address',
    emailLabel: 'Corporate Email',
    phoneLabel: 'Direct Contact',
    address: '4 Emad El Din Kamel, Awel Abbas, Nasr City, Cairo, Egypt',
    email: 'Bassant.Mohamed@insource-eg.com',
    phone: '+20 1029644933',
    copyright: '© 2026 INSOURCE. ALL RIGHTS RESERVED.',
    tagline:
      'TRANSFORMING OPERATIONS INTO HIGH-MARGIN GROWTH ENGINES ACROSS THE GCC AND EGYPT.',
    navLinks: [
      { text: 'Home', href: '/' },
      { text: 'Services', href: '/services' },
      { text: 'Pricing', href: '/pricing' },
      { text: 'About Us', href: '/about' },
      { text: 'Blog', href: '/blog' },
      { text: 'Contact', href: '/contact' },
    ],
  },
};
