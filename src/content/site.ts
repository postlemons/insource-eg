/**
 * ============================================================================
 * SHARED SITE CHROME & NAVIGATION (`src/content/site.ts`)
 * ============================================================================
 * Edit site-wide elements used across every page:
 *   - Navbar links & mega-menus
 *   - Green Pre-Footer CTA banner ("READY TO BUILD AN UNSTOPPABLE PIPELINE?")
 *   - Footer contact bar & links
 *   - 404 Error page & Arabic SEO titles
 * ============================================================================
 */

import type { Locale } from '../types/cms';
import type { LocalizedSeoEntry, UiDictionary } from '../types/i18n';

export const SITE_HEAD: Record<Locale, UiDictionary['head']> = {
  en: {
    skipToContent: 'Skip to main content',
    siteName: 'Insource',
  },
  ar: {
    skipToContent: 'الانتقال إلى المحتوى الرئيسي',
    siteName: 'إنسورس',
  },
};

export const SITE_NAVBAR: Record<Locale, UiDictionary['navbar']> = {
  en: {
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
  ar: {
    ariaLabel: 'التنقل الرئيسي',
    homeAria: 'الصفحة الرئيسية إنسورس',
    logoAlt: 'شعار إنسورس',
    links: [
      { key: 'home', text: 'الرئيسية', href: '/ar' },
      { key: 'services', text: 'الخدمات', href: '/ar/services' },
      { key: 'pricing', text: 'الباقات', href: '/ar/pricing' },
      { key: 'company', text: 'من نحن', href: '/ar/about' },
      { key: 'blog', text: 'المدونة', href: '/ar/blog' },
      { key: 'contact', text: 'تواصل معنا', href: '/ar/contact' },
    ],
    megaNavItems: [
      { key: 'services', text: 'الخدمات', href: '/ar/services', megaId: 'services' },
      { key: 'pricing', text: 'الباقات', href: '/ar/pricing', megaId: 'pricing' },
      { key: 'company', text: 'من نحن', href: '/ar/about', megaId: 'implementation' },
    ],
    blogLink: { text: 'المدونة', href: '/ar/blog' },
    contactCta: 'تواصل معنا',
    themeSwitchTitle: 'تبديل المظهر (نهاري / ليلي)',
    themeSwitchAria: 'تبديل مظهر الموقع',
    langToggleLabel: 'EN',
    langToggleAria: 'التبديل إلى اللغة الإنجليزية',
    mobileMenuOpenAria: 'فتح قائمة التنقل',
    mobileMenuCloseAria: 'إغلاق قائمة التنقل',
    mobileSectionLabel: 'القائمة الرئيسية',
    mobileCtaEyebrow: 'جاهز للتوسع؟',
    mobileCtaText: 'شكّل فريق تجربة العملاء أو المبيعات أو الدعم التقني المخصص لشركتك في مصر والخليج.',
    mobileCtaButton: 'تواصل معنا الآن',
  },
};

export const SITE_MEGA_MENU: Record<Locale, UiDictionary['megaMenu']> = {
  en: {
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
      cols: [],
      viewAllLabel: 'Industries',
      spotlight: {
        href: '/#industries-carousel',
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
          subtitle: 'Omnichannel support scoped to your hours',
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
          subtitle: 'End-to-end B2B sales ownership & pipeline ops',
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
          href: '/about#our-approach',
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
  ar: {
    services: {
      cols: [
        {
          title: 'تجربة العملاء والرعاية',
          items: [
            { title: 'حلول تجربة العملاء الرقمية', href: '/ar/services/digital-cx', iconKey: 'chat' },
            { title: 'فرق خدمة العملاء', href: '/ar/services/customer-care', iconKey: 'heart' },
            { title: 'إدارة التواصل الاجتماعي والعلامة', href: '/ar/services/social-media-brand-care', iconKey: 'social' },
          ],
        },
        {
          title: 'المبيعات وتنمية الإيرادات',
          items: [
            { title: 'المبيعات والنمو التجاري', href: '/ar/services/sales-growth', iconKey: 'trend' },
            { title: 'المبيعات الرقمية وتحويل العملاء', href: '/ar/services/digital-sales', iconKey: 'cursor' },
            { title: 'استراتيجيات الأعمال والتحليلات', href: '/ar/services/business-strategy-analytics', iconKey: 'chart' },
          ],
        },
        {
          title: 'الدعم التقني والمكاتب الخلفية',
          items: [
            { title: 'الاستراتيجية والتمكين التقني', href: '/ar/services/strategy-tech', iconKey: 'cog' },
            { title: 'الدعم الفني L1–L3', href: '/ar/services/technical-support', iconKey: 'cpu' },
            { title: 'عمليات المكاتب الخلفية BPO', href: '/ar/services/back-office-bpo', iconKey: 'doc' },
          ],
        },
      ],
    },
    industries: {
      cols: [],
      viewAllLabel: 'القطاعات',
      spotlight: {
        href: '/ar/#industries-carousel',
        image: '/images/technology.webp',
        imageAlt: 'أطر تشغيل القطاعات في إنسورس',
        eyebrow: 'أدلة القطاعات — 12 قطاعاً',
        title: 'منظومات امتثال وتشغيل ومبيعات مصممة لأسواق مصر والخليج.',
      },
    },
    pricing: {
      tierColTitle: 'مكونات الخطة المخصصة',
      tiers: [
        {
          badge: '01',
          title: 'تجربة وخدمة العملاء الرقمية',
          subtitle: 'دعم متعدد القنوات وفق ساعات عملك',
          href: '/ar/pricing#tailored-plan-card',
        },
        {
          badge: '02',
          title: 'المبيعات الخارجية وتوليد الفرص',
          subtitle: 'اجتماعات B2B مؤهلة بمعيار BANT',
          href: '/ar/pricing#tailored-plan-card',
          featured: true,
        },
        {
          badge: '03',
          title: 'العمليات المؤسسية والتقنية',
          subtitle: 'ربط الـ CRM وفرق BPO ورقابة الجودة',
          href: '/ar/pricing#tailored-plan-card',
          dark: true,
        },
      ],
      includedTitle: 'تُصمَّم بالكامل حسب احتياجاتك',
      includedItems: [
        'تخصيص عدد المقاعد وساعات التغطية المرنة',
        'الربط المباشر مع أنظمة الـ CRM ومراكز الاتصال',
        'تحديد مؤشرات SLA ومراقبة الجودة الحية',
        'خارطة إطلاق وتشغيل فعلي خلال 14 يوماً',
      ],
      customTitle: 'تواصل معنا للتفاصيل',
      customBody:
        'تواصل مع فريق التشغيل لدينا لتفصيل خطة مخصصة تناسب أسواقك وميزانيتك وأهداف نموك بدقة.',
      customCta: 'تواصل معنا للتفاصيل',
      spotlight: {
        href: '/ar/pricing',
        image: '/images/banking.webp',
        imageAlt: 'نموذج الخطة المخصصة من إنسورس',
        eyebrow: 'خطة مخصصة — مصممة لاحتياجاتك',
        title: 'اكتشف مزايا خطتنا المخصصة وتواصل معنا لتفصيل فريقك التشغيلي.',
      },
    },
    company: {
      aboutTitle: 'عن إنسورس · من نحن',
      aboutItems: [
        {
          num: '01',
          title: 'مقدمة وما يميزنا',
          subtitle: 'شريكك التجاري في المبيعات B2B وتوليد العملاء',
          href: '/ar/about',
        },
        {
          num: '02',
          title: 'شركاء النجاح والسوق الأمريكي',
          subtitle: 'أكثر من 12 شريك نجاح وخبرة مثبتة في MENA وأمريكا',
          href: '/ar/about#success-partners',
        },
        {
          num: '03',
          title: 'نهجنا في العمل (5 خطوات)',
          subtitle: 'من تحديد العميل المثالي وحصر الحسابات حتى إغلاق الصفقات',
          href: '/ar/about#our-approach',
          accent: true,
        },
      ],
      roadmapTitle: 'خارطة التنفيذ · 04 مراحل',
      roadmapItems: [
        {
          num: 'P1',
          title: 'المرحلة 01: التصميم والميثاق التشغيلي',
          subtitle: 'تحديد العميل المثالي ومستويات الخدمة ومسارات العمل',
          href: '/ar/#phase-01',
        },
        {
          num: 'P2',
          title: 'المرحلة 02: التجهيز التقني والدمج',
          subtitle: 'ربط الـ CRM وإعداد النصوص وتخصيص الفريق',
          href: '/ar/#phase-02',
        },
        {
          num: 'P3–4',
          title: 'المراحل 03–04: الإطلاق والتوسع',
          subtitle: 'مراقبة الجودة الحية والتوسع في الأسواق المستهدفة',
          href: '/ar/#phase-03',
          dark: true,
        },
      ],
      spotlight: {
        href: '/ar/about',
        image: '/images/partnership-cta.webp',
        imageAlt: 'عن إنسورس وشركاء النجاح',
        eyebrow: 'من نحن — الشرق الأوسط وأمريكا',
        title: 'تعرّف على ما يميزنا، وشركاء النجاح، ونهجنا في العمل من 5 خطوات.',
      },
    },
  },
};

export const SITE_FOOTER: Record<Locale, UiDictionary['footer']> = {
  en: {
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
    email: 'Info@insource-eg.com',
    phone: '+201033577311',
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
  ar: {
    ctaHeadline: 'هل أنت جاهز لبناء\nخط مبيعات وتشغيل لا يتوقف؟',
    ctaDescription:
      'تواصل مع إنسورس اليوم وشغّل عمليات تحقق نمواً مركباً ومستداماً لشركتك.',
    ctaButtonText: 'تواصل معنا الآن',
    ctaImageSrc: '/images/partnership-cta.webp',
    ctaImageAlt: 'فريق الشراكات والعمليات في إنسورس',
    reachLabel: 'طرق التواصل المباشر',
    hqLabel: 'المقر الرئيسي',
    emailLabel: 'البريد المؤسسي',
    phoneLabel: 'الهاتف المباشر',
    address: '4 عماد الدين كامل، أول عباس، مدينة نصر، القاهرة، مصر',
    email: 'Info@insource-eg.com',
    phone: '+201033577311',
    copyright: '© 2026 إنسورس. جميع الحقوق محفوظة.',
    tagline:
      'نحوّل العمليات التشغيلية إلى محركات نمو عالية العائد في مصر ودول الخليج.',
    navLinks: [
      { text: 'الرئيسية', href: '/ar' },
      { text: 'الخدمات', href: '/ar/services' },
      { text: 'الباقات', href: '/ar/pricing' },
      { text: 'من نحن', href: '/ar/about' },
      { text: 'المدونة', href: '/ar/blog' },
      { text: 'تواصل معنا', href: '/ar/contact' },
    ],
  },
};

export const SITE_DETAIL_UI: Record<Locale, UiDictionary['detail']> = {
  en: {
    servicesCategoryLabel: 'SERVICES',
    industriesCategoryLabel: 'INDUSTRIES',
    allServicesLabel: 'All Services',
    allIndustriesLabel: 'All Industries',
    heroStats: [
      { value: '200+', label: 'Dedicated Specialists' },
      { value: 'QA', label: 'Documented SLA Charter' },
    ],
    frictionIndexLabel: '01 / THE FRICTION POINT',
    frictionSublabel: 'OPERATIONAL BOTTLENECK DIAGNOSIS',
    solutionIndexLabel: '02 / THE SOLUTION',
    solutionPills: [
      ['Dedicated Team', 'Documented SLA', 'CRM Integrated'],
      ['Omnichannel Sync', 'Structured QA', 'Weekly Reporting'],
      ['Trained Specialists', 'Escalation Playbook', 'Playbook Driven'],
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
  ar: {
    servicesCategoryLabel: 'الخدمات',
    industriesCategoryLabel: 'القطاعات',
    allServicesLabel: 'جميع الخدمات',
    allIndustriesLabel: 'جميع القطاعات',
    heroStats: [
      { value: '200+', label: 'متخصص في التشغيل' },
      { value: 'QA', label: 'ميثاق جودة موثق' },
    ],
    frictionIndexLabel: '01 / نقطة الاحتكاك',
    frictionSublabel: 'تشخيص العوائق التشغيلية',
    solutionIndexLabel: '02 / الحل التشغيلي',
    solutionPills: [
      ['فريق مخصص', 'ميثاق SLA موثق', 'ربط CRM'],
      ['تزامن القنوات', 'رقابة جودة منظمة', 'تقارير أسبوعية'],
      ['متخصصون مدربون', 'مسارات تصعيد واضحة', 'أدلة عمل موثقة'],
      ['مقاعد مرنة', 'فحص وفق العميل المثالي', 'تحسين مستمر'],
    ],
    methodIndexLabel: '03 / منهجية التنفيذ',
    sequenceSuffix: 'مراحل',
    stepPrefix: 'الخطوة',
    checkpointPrefix: '✓ نقطة تحقق //',
    whyIndexLabel: '04 / لماذا إنسورس',
    proofPrefix: 'مبدأ //',
    slaGuaranteedBadge: 'ميثاق SLA موثق',
    actionPlanBadge: '05 / خطة العمل',
    relatedServicesTitle: 'استكشف خدمات أخرى',
    relatedIndustriesTitle: 'استكشف قطاعات أخرى',
    viewAllLabel: 'عرض الكل ↗',
    notFoundServiceTitle: 'الخدمة غير موجودة | إنسورس',
    notFoundIndustryTitle: 'القطاع غير موجود | إنسورس',
  },
};

export const SITE_ERROR_404: Record<Locale, UiDictionary['error404']> = {
  en: {
    pageTitle: 'Page Not Found (404) | Insource',
    codeBadge: 'Error 404',
    headline: 'We outsourced this page a little too far.',
    description:
      'This link wandered off somewhere. Don’t worry — the rest of the site is right where it should be.',
    requestedPathLabel: 'Missing link',
    homeCta: 'Take me home',
    servicesCta: 'Browse services',
    quickLinksHeading: 'Try one of these instead',
    ticketLabel: 'Ticket #404',
    holdTimerLabel: 'Waiting',
    userLabel: 'You',
    agentLabel: 'Desk',
    userPromptPrefix: 'Looking for',
    userPromptFallback: 'a missing page?',
    agentReply1: 'Checked everywhere — even behind the sofa cushions. Definitely not here.',
    agentReply2: 'Want another excuse, or just chill with some lo-fi while you decide?',
    escalateCta: 'Try another excuse',
    resetCta: 'Start over',
    holdMusicPlay: 'Play lo-fi',
    holdMusicStop: 'Pause lo-fi',
    holdMusicPlayingNote: 'Lo-fi radio',
    nextTrackLabel: 'Next track',
    escalations: [
      {
        prompt: 'Seriously? Can you check again?',
        sender: 'The Intern',
        text: 'Not saying I deleted it… but I did press a very shiny red button earlier.',
      },
      {
        prompt: 'Maybe check Lost & Found?',
        sender: 'Lost & Found',
        text: 'We found three mystery socks and a 2019 favicon, still no sign of this page.',
      },
      {
        prompt: 'Anyone else I can ask?',
        sender: 'Coffee Machine',
        text: 'No page here either. Honestly, I’m just running on espresso and hope.',
      },
      {
        prompt: 'Alright, let me talk to the manager.',
        sender: 'The Manager',
        text: 'Okay, you win. Here’s a 100% discount on this missing page — head home on us.',
      },
    ],
  },
  ar: {
    pageTitle: 'الصفحة غير موجودة (404) | إنسورس',
    codeBadge: 'خطأ 404',
    headline: 'يبدو أننا أرسلنا هذه الصفحة بعيداً جداً.',
    description:
      'هذا الرابط تاه في الطريق. لا تقلق — باقي الموقع في مكانه الطبيعي تماماً.',
    requestedPathLabel: 'الرابط المفقود',
    homeCta: 'العودة للرئيسية',
    servicesCta: 'تصفح الخدمات',
    quickLinksHeading: 'جرّب إحدى هذه الصفحات بدلاً منها',
    ticketLabel: 'تذكرة #404',
    holdTimerLabel: 'الانتظار',
    userLabel: 'أنت',
    agentLabel: 'الدعم',
    userPromptPrefix: 'أبحث عن',
    userPromptFallback: 'صفحة مفقودة؟',
    agentReply1: 'فتّشنا في كل مكان — حتى خلف الكنبة. الصفحة غير موجودة فعلاً.',
    agentReply2: 'تريد عذراً آخر، أم تسمع شوية لو-فاي هادئ بينما تفكّر؟',
    escalateCta: 'جرّب عذراً آخر',
    resetCta: 'ابدأ من جديد',
    holdMusicPlay: 'تشغيل لو-فاي',
    holdMusicStop: 'إيقاف لو-فاي',
    holdMusicPlayingNote: 'راديو لو-فاي',
    nextTrackLabel: 'المقطع التالي',
    escalations: [
      {
        prompt: 'بجد؟ ممكن تتأكد مرة تانية؟',
        sender: 'المتدرّب',
        text: 'لا أقول إني حذفتها… لكنني ضغطت زراً أحمر لامعاً قبل قليل.',
      },
      {
        prompt: 'ممكن تشوف قسم المفقودات؟',
        sender: 'قسم المفقودات',
        text: 'وجدنا ثلاث فردات شراب وأيقونة من 2019، وما زال لا أثر للصفحة.',
      },
      {
        prompt: 'في حد تاني ممكن أسأله؟',
        sender: 'ماكينة القهوة',
        text: 'لا توجد صفحة هنا أيضاً. صراحةً أنا أعمل بالإسبريسو والأمل فقط.',
      },
      {
        prompt: 'خلاص، هات لي المدير.',
        sender: 'المدير',
        text: 'حسناً، أنت فزت. إليك خصم 100% على هذه الصفحة المفقودة — تفضل للرئيسية.',
      },
    ],
  },
};

export const SITE_ERROR_503: Record<Locale, UiDictionary['error503']> = {
  en: {
    pageTitle: 'Service Temporarily Unavailable (503) | Insource',
    codeBadge: 'Error 503',
    headline: 'We’re briefly unavailable.',
    description:
      'Insource is undergoing scheduled maintenance or handling a temporary spike in traffic. Please refresh in a few moments — nothing on your side is broken.',
    statusNote: 'HTTP 503 · Service temporarily paused · Try again shortly',
    retryCta: 'Try again',
    homeCta: 'Return home',
    directReachHeading: 'Need to reach our operations team right away?',
  },
  ar: {
    pageTitle: 'الخدمة غير متاحة مؤقتاً (503) | إنسورس',
    codeBadge: 'خطأ 503',
    headline: 'الخدمة متوقفة مؤقتاً للصيانة.',
    description:
      'نعمل حالياً على تحديث سريع أو معالجة ضغط مؤقت على الخادم. يُرجى إعادة المحاولة بعد لحظات قليلة.',
    statusNote: 'HTTP 503 · توقف مؤقت للخدمة · أعد المحاولة بعد قليل',
    retryCta: 'إعادة المحاولة',
    homeCta: 'العودة إلى الرئيسية',
    directReachHeading: 'هل تحتاج للتواصل المباشر مع فريق العمليات الآن؟',
  },
};

export const SITE_AR_SEO: Record<string, LocalizedSeoEntry> = {
  '/': {
    title: 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات',
    description:
      'تبني إنسورس وتدير فرق تجربة العملاء، والدعم الفني، والمبيعات الخارجية، والتقنية من مصر للشركات في الشرق الأوسط والسوق الأمريكي.',
    ogTitle: 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات',
    ogDescription:
      'فرق تشغيل مخصصة لتجربة العملاء الرقمية والمبيعات المؤهلة بمعيار BANT من مصر للشرق الأوسط والسوق الأمريكي.',
  },
  '/services': {
    title: 'خدمات تجربة العملاء والنمو التجاري | إنسورس',
    description:
      'من خدمة العملاء والمبيعات الرقمية إلى الدعم الفني والتحليلات، 9 وحدات تشغيلية مصممة للأداء والتوسع.',
    ogTitle: 'خدمات تجربة العملاء والنمو التجاري | إنسورس',
    ogDescription: '9 وحدات تشغيل متخصصة لتجربة العملاء والمبيعات والدعم التقني من مصر.',
  },
  '/pricing': {
    title: 'الباقات ونماذج التعاقد | إنسورس',
    description:
      'خطط تشغيل مخصصة لفرق تجربة العملاء والمبيعات الخارجية B2B دون تكاليف التأسيس الداخلي. تواصل معنا لتفصيل خطتك خلال 3 أيام عمل.',
    ogTitle: 'الباقات ونماذج التعاقد | إنسورس',
    ogDescription: 'صمّم خطة تشغيلية مخصصة حسب احتياجات فريقك في مصر والخليج وأمريكا.',
  },
  '/about': {
    title: 'من نحن وشركاء النجاح | إنسورس',
    description:
      'تعرّف على إنسورس، شريك المبيعات وتجربة العملاء من مصر للشركات في الشرق الأوسط والسوق الأمريكي بأكثر من 200 متخصص.',
    ogTitle: 'من نحن وشركاء النجاح | إنسورس',
    ogDescription: 'أكثر من 8 سنوات خبرة و200 متخصص عبر 4 مراكز تشغيلية في مصر والمنطقة.',
  },
  '/contact': {
    title: 'تواصل معنا | إنسورس',
    description:
      'تواصل مع فريق التشغيل في إنسورس لتصميم فريق الدعم أو المبيعات المناسب لشركتك، ويرد عليك قائد العمليات خلال 3 أيام عمل.',
    ogTitle: 'تواصل معنا | إنسورس',
    ogDescription: 'شاركنا تفاصيل مشروعك وسيرد عليك قائد العمليات خلال 3 أيام عمل.',
  },
  '/blog': {
    title: 'مدونة العمليات والنمو | إنسورس',
    description:
      'أدلة تشغيلية ومقالات عملية في تجربة العملاء والمبيعات الخارجية وتوسع الأعمال بقلم قادة التشغيل في إنسورس.',
    ogTitle: 'مدونة العمليات والنمو | إنسورس',
    ogDescription: 'ملاحظات وأدلة ميدانية من فرق التشغيل في إنسورس.',
  },
};
