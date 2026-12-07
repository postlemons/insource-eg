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
          subtitle: 'Bilingual EN / AR omnichannel support',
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
        value: 12,
        suffix: '',
        rawValue: '12',
        label: 'Featured regional partners across MENA',
        indexTag: '01 / PARTNERS',
      },
      {
        value: 2,
        suffix: '',
        rawValue: '2',
        label: 'Operating regions — MENA & the U.S.',
        indexTag: '02 / REACH',
      },
      {
        value: 0,
        suffix: '',
        rawValue: 'Cairo HQ',
        label: 'Operations center in Nasr City, Cairo',
        indexTag: '03 / BASE',
      },
      {
        value: 0,
        suffix: '',
        rawValue: 'EN / AR',
        label: 'Bilingual teams operating from Cairo',
        indexTag: '04 / TEAMS',
      },
    ],
  },
  pillars: {
    eyebrow: 'SERVICES',
    headline: 'Built for Operational Scale',
    description:
      'From bilingual omnichannel customer care to structured B2B outbound outreach, deploy dedicated Cairo teams aligned to your tools and KPIs.',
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
        badge: 'Agreed SLAs · Structured QA',
        description:
          'Bilingual EN / AR support across voice, chat, email, WhatsApp, and social care—scoped to your coverage hours with structured QA scorecards.',
        statVal: 'EN / AR',
        statLabel: 'Omnichannel Care',
        statVal2: 'QA',
        statLabel2: 'Structured Scorecards',
        href: '/services/digital-cx',
        leftImg: '/images/showcase-digital-cx-left.webp',
        leftAlt: 'Digital CX and Customer Care Operations',
        rightImg: '/images/showcase-customer-care-right.webp',
        rightAlt: 'Omnichannel Customer Care Team',
      },
      {
        number: '02',
        title: 'Sales & Growth',
        badge: 'BANT Qualification',
        description:
          'Dedicated outbound SDR teams running multi-channel research, outreach, and appointment setting vetted against your agreed ICP criteria.',
        statVal: 'BANT',
        statLabel: 'Vetted Criteria',
        statVal2: 'CRM',
        statLabel2: 'Synced Pipeline',
        href: '/services/sales-growth',
        leftImg: '/images/showcase-sales-growth-left.webp',
        leftAlt: 'Sales Pipeline and Revenue Growth Analytics',
        rightImg: '/images/showcase-sales-growth-right.webp',
        rightAlt: 'High-Growth Sales and Revenue Strategy Team',
      },
      {
        number: '03',
        title: 'Strategy & Tech',
        badge: 'CRM & Workflow Ops',
        description:
          'CRM setup, clean contact data hygiene, routing workflows, and structured QA governance built around your existing tools.',
        statVal: 'CRM',
        statLabel: 'Workflow Architecture',
        statVal2: 'QA',
        statLabel2: 'Audited Data Hygiene',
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
          'Account-based enterprise outreach, ICP account research, and decision-maker appointment setting across MENA and the U.S.',
        statVal: '4-Point',
        statLabel: 'BANT Qualification',
        statVal2: 'MENA & US',
        statLabel2: 'Outbound Reach',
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
      { value: 'MENA & US', label: 'Regional & U.S. Operations' },
    ],
    items: [
      {
        slug: 'healthcare-medical-aesthetics',
        title: 'HEALTHCARE & MEDICAL AESTHETICS',
        subtitleTag: 'Patient booking & retention',
        description:
          'Structured patient coordination, appointment booking, and reminder follow-ups for clinics and care providers.',
        badge: 'PATIENT BOOKING & CARE',
        nodeLabel: 'Patient Care Desk',
      },
      {
        slug: 'medtech-digital-health',
        title: 'MEDTECH & DIGITAL HEALTH',
        subtitleTag: 'Patient device & onboarding support',
        description:
          'Bilingual patient device onboarding, guided setup, and structured escalation workflows for health technology teams.',
        badge: 'PATIENT DEVICE SUPPORT',
        nodeLabel: 'Device Helpdesk',
      },
      {
        slug: 'telecom-contact-centers',
        title: 'TELECOM & CONTACT CENTERS',
        subtitleTag: 'Scalable customer communications',
        description:
          'Expand voice and chat handling capacity, manage seasonal overflow, and track QA across channels.',
        badge: 'OMNICHANNEL VOICE & QUEUE OPS',
        nodeLabel: 'Omnichannel Router',
      },
      {
        slug: 'b2b-tech-software',
        title: 'B2B TECH & SOFTWARE',
        subtitleTag: 'Qualified enterprise pipeline',
        description:
          'BANT-qualified outbound pipeline development for technical organizations expanding across MENA and the U.S.',
        badge: 'BANT OUTBOUND PIPELINE',
        nodeLabel: 'Outbound Pipeline',
      },
      {
        slug: 'saas',
        title: 'SAAS',
        subtitleTag: 'Outbound & retention operations',
        description:
          'Dedicated sales development and customer lifecycle support connecting your team with qualified software buyers.',
        badge: 'GROWTH & RETENTION OPS',
        nodeLabel: 'Lifecycle Ops',
      },
      {
        slug: 'erp-systems',
        title: 'ERP SYSTEMS',
        subtitleTag: 'Enterprise buyer outreach',
        description:
          'Qualified consultative meetings and account follow-up for ERP providers navigating complex B2B sales cycles.',
        badge: 'CRM ↔ ERP WORKFLOW OPS',
        nodeLabel: 'ERP Support & Ops',
      },
      {
        slug: 'ai-cloud-services',
        title: 'AI & CLOUD SERVICES',
        subtitleTag: 'Cloud & technical operations',
        description:
          'Connect with technical buyers and support tiered customer triage for cloud and AI service providers.',
        badge: 'CLOUD & TECHNICAL OPS',
        nodeLabel: 'Cloud Ops Desk',
      },
      {
        slug: 'cybersecurity-agencies',
        title: 'CYBERSECURITY AGENCIES',
        subtitleTag: 'CISO & security leader outreach',
        description:
          'NDA-first outbound consultations connecting cybersecurity teams with CISOs, CIOs, and IT leaders.',
        badge: 'ACCESS-CONTROLLED GTM & OPS',
        nodeLabel: 'Security Triage Desk',
      },
      {
        slug: 'it-consulting',
        title: 'IT CONSULTING',
        subtitleTag: 'Digital transformation outreach',
        description:
          'Structured outbound outreach and account coordination for IT consultancies pursuing enterprise modernization projects.',
        badge: 'ACCOUNT & DELIVERY SUPPORT',
        nodeLabel: 'Delivery Pod',
      },
      {
        slug: 'fintech',
        title: 'FINTECH',
        subtitleTag: 'Client onboarding & care',
        description:
          'Bilingual onboarding queues, document verification support, and targeted B2B outreach for financial platforms.',
        badge: 'CLIENT ONBOARDING & CARE',
        nodeLabel: 'Client Support Desk',
      },
      {
        slug: 'logistics-technology',
        title: 'LOGISTICS TECHNOLOGY',
        subtitleTag: 'Dispatch & carrier support',
        description:
          'Put logistics, last-mile, and warehouse platforms in front of operations leaders while supporting dispatch queues.',
        badge: 'DISPATCH & CARRIER SUPPORT',
        nodeLabel: 'Dispatch Support',
      },
      {
        slug: 'software-development',
        title: 'SOFTWARE DEVELOPMENT',
        subtitleTag: 'Engineering & product pipeline',
        description:
          'Connect with product owners, CTOs, and founders evaluating dedicated software development partners.',
        badge: 'PRODUCT & QA SUPPORT',
        nodeLabel: 'Release Support',
      },
    ],
  },
  sla: {
    eyebrow: 'QUALIFICATION STANDARDS',
    headline: 'THE INSOURCE QUALIFICATION CHARTER',
    description: 'We protect your sales team’s calendar by filtering out noise before handoff.',
    negativeTitle: 'WHAT IS NOT A LEAD TO US',
    negativeItems: [
      'Unverified or bounced contact records',
      'Non-decision-makers without budget authority',
      'Passive email replies with no buying intent',
      'Prospects outside your target ticket size or region',
    ],
    positiveTitle: 'WHAT AN INSOURCE OPPORTUNITY LOOKS LIKE',
    positiveItems: [
      'Confirmed calendar meeting with a C-suite, VP, or relevant decision-maker',
      'Structured 4-point BANT qualification (Budget, Authority, Need, Timeline)',
      'Pre-call context brief synced to your CRM ahead of each scheduled meeting',
      'Off-ICP or disqualified leads reviewed and excluded from counted handoffs under agreed criteria',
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
    sectionHeadline: 'OPERATIONAL RIGOR BUILT FOR STEADY SCALE',
    sectionDescription:
      'Explore our Cairo foundation, structured workflows, and delivery governance.',
    card1: {
      badge: 'ABOUT US',
      headline: 'WHO IS\nINSOURCE',
      description:
        "We bring dedicated bilingual talent, structured workflows, and daily operational discipline directly into our clients' teams. Integration, not delegation.",
      stats: [
        { value: '12', label: 'Featured Regional Partners' },
        { value: 'MENA & US', label: 'Active Operating Markets' },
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
        'We invest in coaching our teams because stronger operators deliver steadier outcomes. CRM structure and AI-assisted research enhance execution without replacing human accountability.',
      stats: [
        { value: 'Cairo HQ', label: 'Dedicated Operations Hub' },
        { value: 'EN / AR', label: 'Bilingual Channel Coverage' },
      ],
      imageAlts: [
        'High-growth sales team',
        'Structured pipeline reporting display',
        'Software architecture engineers',
      ],
    },
    card3: {
      number: '03.',
      headline: 'BUILT FOR STEADY OPERATIONAL SCALE.',
      description:
        'Integrate dedicated bilingual teams directly into your CRM, helpdesk, and reporting workflows. Backed by documented SLA charters, recurring QA reviews, and transparent weekly reporting.',
      stats: [
        { value: 'BANT', label: 'Structured Qualification' },
        { value: 'Weekly', label: 'QA & Reporting Cadence' },
      ],
      primaryCta: 'Book A Strategy Session',
      secondaryCta: 'Explore Capabilities',
      commitments: [
        {
          title: 'Agreed Response SLAs',
          description:
            'Omnichannel support scoped around your coverage hours across voice, chat, email, and WhatsApp.',
        },
        {
          title: 'BANT-Qualified Handoffs',
          description:
            'Sales meetings vetted against your agreed budget, authority, need, and timeline criteria.',
        },
        {
          title: 'Structured Delivery Governance',
          description:
            'Dedicated team leads and recurring QA audits without adding internal management overhead.',
        },
      ],
    },
  },
  services: {
    hubTitle: 'Customer Experience & Growth Services | Insource',
    hubHeroHeadline: 'Dedicated teams for customer care, sales, and operations.',
    hubHeroDescription:
      'Operating from Cairo, we run dedicated bilingual teams across customer support, outbound sales, technical helpdesks, and back-office operations.',
    hubHeroImage: '/images/service-digital-cx.webp',
    hubHeroImageAlt: 'Digital CX operations',
    hubPrimaryCta: 'Talk to our operations team',
    hubSecondaryCta: 'Browse all services',
    hubIntroHeading: 'Nine focused operational practices.',
    exploreCta: 'View service',
    hubHeroStats: [
      { value: '9 Services', label: 'Specialized CX & Revenue' },
      { value: 'EN / AR', label: 'Bilingual Operations' },
    ],
    items: [
      {
        slug: 'digital-cx',
        title: 'Digital CX',
        description:
          'WhatsApp, live chat, email, and social customer replies unified inside one bilingual queue.',
      },
      {
        slug: 'customer-care',
        title: 'Customer Care',
        description:
          'Dedicated bilingual voice and ticket teams for inquiries, scheduling, and customer follow-up.',
      },
      {
        slug: 'sales-growth',
        title: 'Sales & Growth',
        description:
          'Dedicated B2B SDR outreach, account research, and BANT-qualified appointment setting.',
      },
      {
        slug: 'strategy-tech',
        title: 'Strategy & Tech',
        description:
          'CRM architecture, data hygiene, channel integrations, and outbound deliverability setup.',
      },
      {
        slug: 'technical-support',
        title: 'Technical Support & Tiered Helpdesk',
        description:
          'Tier 1–2 user troubleshooting, log diagnostics, and clean engineering escalations.',
      },
      {
        slug: 'digital-sales',
        title: 'Digital Sales & Inbound Conversion',
        description:
          'Prompt inbound follow-up on paid ad leads, web forms, WhatsApp, and live chat.',
      },
      {
        slug: 'back-office-bpo',
        title: 'Back Office & BPO Operations',
        description:
          'Structured data entry, document verification, billing admin, and catalog maintenance.',
      },
      {
        slug: 'social-media-brand-care',
        title: 'Social Media & Brand Care',
        description:
          'Bilingual comment moderation, ad-thread care, DM support, and brand escalation.',
      },
      {
        slug: 'business-strategy-analytics',
        title: 'Business Strategy & Analytics',
        description:
          'BI reporting dashboards, operational audits, journey diagnostics, and GTM scoping.',
      },
    ],
  },
  pricing: {
    pageTitle: 'Custom Operational Pricing | Insource',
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
          'Flexible seat mix with business-hours or extended bilingual EN/AR staffing',
          'Direct integration into your CRM, helpdesk, and escalation workflows',
          'Documented response SLAs, structured QA auditing, and weekly CSAT reporting',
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
          'Dedicated bilingual SDR & data research team sized to your pipeline goals',
          'Multi-channel email, LinkedIn, and executive voice follow-up cadences',
          '4-point BANT qualification charter, CRM sync, and clear ICP review criteria',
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
          'Multi-disciplinary teams combining CX, SDRs, technical support, and BPO',
          'CRM setup, routing automation, and structured BI reporting scoped to your stack',
          'Dedicated operations lead, NDA-first access controls, and recurring reviews',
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
    headline: 'Let’s scope your operations together',
    description:
      'Whether you are scaling bilingual customer care, launching an outbound B2B sales team, or organizing your CRM stack, share your brief and our operations lead will reply within 1 business day.',
    emailCardLabel: 'Direct Email',
    phoneCardLabel: 'Phone & WhatsApp',
    hqCardLabel: 'Cairo Headquarters',
    email: 'Bassant.Mohamed@insource-eg.com',
    phone: '+20 1029644933',
    address: '4 Emad El Din Kamel, Awel Abbas, Nasr City, Cairo, Egypt',
    regionBadge: 'Cairo HQ · MENA & U.S.',
    backLabel: '← Back to Home',
    formEyebrow: 'GET IN TOUCH',
    formHeadline: 'Tell us about your operations',
    slaBadge: 'Replies within 1 business day',
    confirmBadge: 'Request Received',
    confirmHeadline: 'We have received your message.',
    confirmGreeting: 'Thank you',
    confirmBody:
      'An Insource operations lead in Cairo is reviewing your details and will reach out within 1 business day.',
    fields: {
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'Tariq Al-Mansoor',
      emailLabel: 'Work Email *',
      emailPlaceholder: 'name@company.com',
      companyLabel: 'Company *',
      companyPlaceholder: 'Company or organization name',
      phoneLabel: 'Phone / WhatsApp *',
      phonePlaceholder: '+20 / +966 / +971 ...',
      focusAreaLabel: 'Service or Focus Area *',
      monthlyVolumeLabel: 'What are you looking to build?',
      messageLabel: 'Project Details & Timeline',
      messagePlaceholder:
        'Target markets (Egypt, MENA, U.S.), channels, current CRM or helpdesk tools, or preferred onboarding timeline...',
    },
    serviceGroupLabel: 'Services',
    industryGroupLabel: 'Industries',
    volumeOptions: [
      'Customer Care & Digital CX Team',
      'Outbound B2B Sales & Lead Generation',
      'Full-Stack Operations & CRM Setup',
      'Multi-Team Custom Plan',
    ],
    ndaNote: 'Confidential by default · Mutual NDA available on request.',
    submitText: 'Send Message',
    submittingText: 'Sending message...',
    errorText: 'Unable to send your message. Please check all required fields and try again.',
    validationErrorText: 'Please complete all required fields with a valid work email.',
  },
  blog: {
    pageTitle: 'Operations Journal | Insource Blog',
    eyebrow: 'Journal',
    headline: 'Field notes on customer care, outbound sales, and operations.',
    description:
      'Practical guides, QA frameworks, and operating habits written by our delivery leads in Cairo.',
    searchPlaceholder: 'Search articles or topics...',
    searchButton: 'Search',
    allCategories: 'All topics',
    readMore: 'Read article',
    minRead: 'min read',
    backToBlog: 'All articles',
    relatedTitle: 'Continue reading',
    emptyTitle: 'No matching articles found',
    emptyBody: 'Try another topic filter or search term to view published essays.',
    publishedLabel: 'Published',
    authorLabel: 'Written by',
    latestSectionEyebrow: 'Journal',
    latestSectionHeadline: 'Latest field notes',
    latestSectionCta: 'Read all articles',
  },
  detail: {
    servicesCategoryLabel: 'SERVICES',
    industriesCategoryLabel: 'INDUSTRIES',
    allServicesLabel: 'All Services',
    allIndustriesLabel: 'All Industries',
    heroStats: [
      { value: 'EN / AR', label: 'Bilingual Delivery' },
      { value: 'QA', label: 'Documented SLA Charter' },
    ],
    frictionIndexLabel: '01 / THE FRICTION POINT',
    frictionSublabel: 'OPERATIONAL BOTTLENECK DIAGNOSIS',
    solutionIndexLabel: '02 / THE SOLUTION',
    solutionPills: [
      ['Dedicated Team', 'Documented SLA', 'CRM Integrated'],
      ['Omnichannel Sync', 'Structured QA', 'Weekly Reporting'],
      ['Bilingual Specialists', 'Escalation Playbook', 'Playbook Driven'],
      ['Flexible Seats', 'ICP Reviewed Output', 'Steady Iteration'],
    ],
    methodIndexLabel: '03 / THE METHOD',
    sequenceSuffix: 'SEQUENCE',
    stepPrefix: 'STEP',
    checkpointPrefix: '✓ CHECKPOINT //',
    whyIndexLabel: '04 / WHY INSOURCE',
    proofPrefix: 'PRINCIPLE //',
    slaGuaranteedBadge: 'Documented SLA Charter',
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
