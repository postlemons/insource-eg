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
          title: 'CONTACT CENTER',
          items: [
            { title: 'Digital CX Solutions', href: '/services/digital-cx', iconKey: 'chat' },
            { title: 'Customer Care Pods', href: '/services/customer-care', iconKey: 'heart' },
            { title: 'Social Media & Brand Care', href: '/services/social-media-brand-care', iconKey: 'social' },
          ],
        },
        {
          title: 'SALES & OUTREACH',
          items: [
            { title: 'Sales & Revenue Growth', href: '/services/sales-growth', iconKey: 'trend' },
            { title: 'Lead Generation (Warm Transfers)', href: '/services/lead-generation', iconKey: 'cursor' },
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
      viewAllLabel: 'Industries we serve',
      spotlight: {
        href: '/#industries-carousel',
        image: '/images/technology.webp',
        imageAlt: 'Insource Industry Frameworks',
        eyebrow: 'INDUSTRIES WE SERVE — 12 VERTICALS',
        title: 'Contact center and sales outsourcing across Egypt, Saudi Arabia, the UAE and the US.',
      },
    },
    pricing: {
      tierColTitle: 'TAILORED PLAN CAPABILITIES',
      tiers: [
        {
          badge: '01',
          title: 'Sales & Outreach',
          subtitle: 'Lead lists, outreach & qualified meetings',
          href: '/pricing#tailored-plan-card',
          featured: true,
        },
        {
          badge: '02',
          title: 'Lead Generation',
          subtitle: 'Qualified leads & US warm transfers',
          href: '/pricing#tailored-plan-card',
        },
        {
          badge: '03',
          title: 'Contact Center',
          subtitle: 'Phone, chat, WhatsApp, email & social',
          href: '/pricing#tailored-plan-card',
          dark: true,
        },
      ],
      includedTitle: 'TAILORED TO YOUR NEEDS',
      includedItems: [
        'Egyptian Arabic, Gulf/Saudi Arabic, English B1/B2 & C1',
        'Maqsam, Zoho, Odoo & GoHighLevel Integration',
        'Live Dashboards + Daily, Weekly, Monthly & Quarterly Reports',
        'NDAs, Restricted Access & Written Data Protection Policy',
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
          subtitle: '9+ years · 200+ agents trained and deployed',
          href: '/about',
        },
        {
          num: '02',
          title: 'Success Partners & U.S. Verticals',
          subtitle: 'Solar, Real estate, Roofing, ACA & SSDI',
          href: '/about#success-partners',
        },
        {
          num: '03',
          title: 'How We Work (5 Steps)',
          subtitle: 'Discovery, Setup, Training, Go-live, QA & reporting',
          href: '/about#our-approach',
          accent: true,
        },
      ],
      roadmapTitle: 'HOW WE WORK · 04 PHASES',
      roadmapItems: [
        {
          num: 'P1',
          title: 'Phase 01: Discovery',
          subtitle: 'Channels, volumes, hours, KPIs & agreed ICP',
          href: '/#phase-01',
        },
        {
          num: 'P2',
          title: 'Phase 02: Setup & Training',
          subtitle: 'Maqsam, Zoho, Odoo, GoHighLevel, scripts & tone training',
          href: '/#phase-02',
        },
        {
          num: 'P3–4',
          title: 'Phases 03–04: Go-live, QA & Reporting',
          subtitle: 'QA scorecards, coaching & live dashboards + full reports',
          href: '/#phase-03',
          dark: true,
        },
      ],
      spotlight: {
        href: '/about',
        image: '/images/partnership-cta.webp',
        imageAlt: 'About Insource & Success Partners',
        eyebrow: 'ABOUT INSOURCE — EGYPT · UAE · USA',
        title: 'Explore our 9+ years of delivery, companies we have worked with, and how we work.',
      },
    },
  },
  ar: {
    services: {
      cols: [
        {
          title: 'مركز الاتصال',
          items: [
            { title: 'حلول تجربة العملاء الرقمية', href: '/ar/services/digital-cx', iconKey: 'chat' },
            { title: 'فرق خدمة العملاء', href: '/ar/services/customer-care', iconKey: 'heart' },
            { title: 'إدارة التواصل الاجتماعي والعلامة', href: '/ar/services/social-media-brand-care', iconKey: 'social' },
          ],
        },
        {
          title: 'المبيعات والتواصل الخارجي',
          items: [
            { title: 'المبيعات والنمو التجاري', href: '/ar/services/sales-growth', iconKey: 'trend' },
            { title: 'توليد العملاء والتحويلات المباشرة', href: '/ar/services/lead-generation', iconKey: 'cursor' },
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
      viewAllLabel: 'القطاعات التي نخدمها',
      spotlight: {
        href: '/ar/#industries-carousel',
        image: '/images/technology.webp',
        imageAlt: 'أطر تشغيل القطاعات في إنسورس',
        eyebrow: 'القطاعات التي نخدمها — 12 قطاعاً',
        title: 'تعهيد مراكز الاتصال والمبيعات عبر مصر والسعودية والإمارات وأمريكا.',
      },
    },
    pricing: {
      tierColTitle: 'مكونات الخطة المخصصة',
      tiers: [
        {
          badge: '01',
          title: 'المبيعات والتواصل الخارجي',
          subtitle: 'قوائم عملاء، تواصل، واجتماعات مؤهلة',
          href: '/ar/pricing#tailored-plan-card',
          featured: true,
        },
        {
          badge: '02',
          title: 'توليد العملاء المحتملين',
          subtitle: 'عملاء مؤهلون وتحويلات مباشرة للسوق الأمريكي',
          href: '/ar/pricing#tailored-plan-card',
        },
        {
          badge: '03',
          title: 'مركز الاتصال',
          subtitle: 'هاتف، دردشة، واتساب، بريد وتواصل اجتماعي',
          href: '/ar/pricing#tailored-plan-card',
          dark: true,
        },
      ],
      includedTitle: 'تُصمَّم بالكامل حسب احتياجاتك',
      includedItems: [
        'العربية المصرية، الخليجية/السعودية، والإنجليزية B1/B2 وC1',
        'العمل على Maqsam وZoho وOdoo وGoHighLevel',
        'لوحات حية + تقارير يومية وأسبوعية وشهرية وربع سنوية',
        'اتفاقيات سرية NDA ووصول مقيد وسياسة مكتوبة لحماية البيانات',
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
          title: 'من نحن وما يميزنا',
          subtitle: 'أكثر من 9 سنوات · أكثر من 200 وكيل تم تدريبهم ونشرهم',
          href: '/ar/about',
        },
        {
          num: '02',
          title: 'شركات عملنا معها والسوق الأمريكي',
          subtitle: 'الطاقة الشمسية، العقارات، الأسقف، ACA وSSDI',
          href: '/ar/about#success-partners',
        },
        {
          num: '03',
          title: 'كيف نعمل (5 خطوات)',
          subtitle: 'الاكتشاف، الإعداد، التدريب، الإطلاق الفعلي، QA والتقارير',
          href: '/ar/about#our-approach',
          accent: true,
        },
      ],
      roadmapTitle: 'كيف نعمل · 04 مراحل',
      roadmapItems: [
        {
          num: 'P1',
          title: 'المرحلة 01: الاكتشاف',
          subtitle: 'تحديد القنوات والحجم والساعات ومؤشرات الأداء والعميل المثالي',
          href: '/ar/#phase-01',
        },
        {
          num: 'P2',
          title: 'المرحلة 02: الإعداد والتدريب',
          subtitle: 'Maqsam وZoho وOdoo وGoHighLevel والنصوص وتدريب الفريق',
          href: '/ar/#phase-02',
        },
        {
          num: 'P3–4',
          title: 'المراحل 03–04: الإطلاق الفعلي، QA والتقارير',
          subtitle: 'بطاقات الجودة، التوجيه، اللوحات الحية والتقارير الدورية',
          href: '/ar/#phase-03',
          dark: true,
        },
      ],
      spotlight: {
        href: '/ar/about',
        image: '/images/partnership-cta.webp',
        imageAlt: 'عن إنسورس وشركاء النجاح',
        eyebrow: 'من نحن — مصر · الإمارات · أمريكا',
        title: 'تعرّف على خبرتنا الممتدة لأكثر من 9 سنوات، والشركات التي عملنا معها، وكيف نعمل.',
      },
    },
  },
};

export const SITE_FOOTER: Record<Locale, UiDictionary['footer']> = {
  en: {
    ctaHeadline: 'READY TO BUILD\nAN UNSTOPPABLE PIPELINE?',
    ctaDescription:
      'Start with a short call about your goals, your channels, or your target market.',
    ctaButtonText: 'Contact Us Now',
    ctaImageSrc: '/images/partnership-cta.webp',
    ctaImageAlt: 'Partnership operations team',
    reachLabel: 'HOW TO REACH US',
    hqLabel: 'Locations',
    emailLabel: 'Corporate Email',
    phoneLabel: '',
    address: 'Egypt (Operations HQ): Cairo, Egypt · UAE: Dubai, UAE',
    email: 'info@insource-eg.com',
    phone: '',
    copyright: '© 2026 INSOURCE. ALL RIGHTS RESERVED.',
    tagline:
      'CONTACT CENTER AND SALES OUTSOURCING ACROSS EGYPT, SAUDI ARABIA, THE UAE AND THE US.',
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
      'ابدأ بمكالمة قصيرة حول أهدافك أو قنواتك أو السوق المستهدف.',
    ctaButtonText: 'تواصل معنا الآن',
    ctaImageSrc: '/images/partnership-cta.webp',
    ctaImageAlt: 'فريق الشراكات والعمليات في إنسورس',
    reachLabel: 'طرق التواصل المباشر',
    hqLabel: 'المقرات والمواقع',
    emailLabel: 'البريد المؤسسي',
    phoneLabel: '',
    address: 'مصر (المقر التشغيلي): القاهرة، مصر · الإمارات: دبي، الإمارات',
    email: 'info@insource-eg.com',
    phone: '',
    copyright: '© 2026 إنسورس. جميع الحقوق محفوظة.',
    tagline:
      'تعهيد مراكز الاتصال والمبيعات عبر مصر والسعودية والإمارات والولايات المتحدة.',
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
    industriesCategoryLabel: 'INDUSTRIES WE SERVE',
    allServicesLabel: 'All Services',
    allIndustriesLabel: 'All Industries',
    heroStats: [
      { value: '200+', label: 'Agents Trained and Deployed' },
      { value: 'QA', label: 'Scorecards & Live Dashboards' },
    ],
    frictionIndexLabel: '01 / THE FRICTION POINT',
    frictionSublabel: 'OPERATIONAL BOTTLENECK DIAGNOSIS',
    solutionIndexLabel: '02 / THE SOLUTION',
    solutionPills: [
      ['Dedicated Team', 'Clear Result Standard', 'Zoho · Odoo · GoHighLevel'],
      ['Multi-Channel Support', 'QA Scorecards', 'Live Dashboards & Reports'],
      ['Trained Agents', 'Maqsam Cloud Dialer', 'Playbook Driven'],
      ['Flexible Seats', 'NDAs & Restricted Access', 'Coaching & Calibration'],
    ],
    methodIndexLabel: '03 / THE METHOD',
    sequenceSuffix: 'SEQUENCE',
    stepPrefix: 'STEP',
    checkpointPrefix: '✓ CHECKPOINT //',
    whyIndexLabel: '04 / WHY INSOURCE',
    proofPrefix: 'PRINCIPLE //',
    slaGuaranteedBadge: 'Clear Result Standard',
    actionPlanBadge: '05 / ACTION PLAN',
    relatedServicesTitle: 'EXPLORE ADJACENT SERVICES',
    relatedIndustriesTitle: 'EXPLORE ADJACENT INDUSTRIES',
    viewAllLabel: 'VIEW ALL ↗',
    notFoundServiceTitle: 'Service Not Found | Insource',
    notFoundIndustryTitle: 'Industry Not Found | Insource',
  },
  ar: {
    servicesCategoryLabel: 'الخدمات',
    industriesCategoryLabel: 'القطاعات التي نخدمها',
    allServicesLabel: 'جميع الخدمات',
    allIndustriesLabel: 'جميع القطاعات',
    heroStats: [
      { value: '200+', label: 'وكيلاً تم تدريبهم ونشرهم' },
      { value: 'QA', label: 'بطاقات جودة ولوحات حية' },
    ],
    frictionIndexLabel: '01 / نقطة الاحتكاك',
    frictionSublabel: 'تشخيص العوائق التشغيلية',
    solutionIndexLabel: '02 / الحل التشغيلي',
    solutionPills: [
      ['فريق مخصص', 'معيار واضح للنتيجة', 'Zoho · Odoo · GoHighLevel'],
      ['تزامن القنوات', 'بطاقات QA', 'لوحات وتقارير دورية'],
      ['وكلاء مدربون', 'مقسم Maqsam السحابي', 'أدلة عمل موثقة'],
      ['مقاعد مرنة', 'اتفاقيات سرية ووصول مقيد', 'توجيه ومعايرة مستمرة'],
    ],
    methodIndexLabel: '03 / منهجية التنفيذ',
    sequenceSuffix: 'مراحل',
    stepPrefix: 'الخطوة',
    checkpointPrefix: '✓ نقطة تحقق //',
    whyIndexLabel: '04 / لماذا إنسورس',
    proofPrefix: 'مبدأ //',
    slaGuaranteedBadge: 'معيار واضح للنتيجة',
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
    title: 'إنسورس | تعهيد مراكز الاتصال والمبيعات',
    description:
      'إنسورس شركة متخصصة في تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات وأكثر من 200 وكيل تم تدريبهم ونشرهم عبر مصر والسعودية والإمارات والولايات المتحدة.',
    ogTitle: 'إنسورس | تعهيد مراكز الاتصال والمبيعات',
    ogDescription:
      'تعهّد بها واحتفظ بالنتائج. فرق مبيعات وتوليد عملاء ومراكز اتصال من مصر عبر الشرق الأوسط وأمريكا.',
  },
  '/services': {
    title: 'خدمات المبيعات وتوليد العملاء ومراكز الاتصال | إنسورس',
    description:
      'المبيعات، وتوليد العملاء المحتملين والتحويلات المباشرة، ودعم العملاء عبر الهاتف والدردشة وواتساب والبريد والتواصل الاجتماعي.',
    ogTitle: 'خدمات المبيعات وتوليد العملاء ومراكز الاتصال | إنسورس',
    ogDescription: 'فرق مخصصة للمبيعات وتوليد العملاء ومراكز الاتصال من مصر.',
  },
  '/pricing': {
    title: 'الباقات ونماذج التعاقد | إنسورس',
    description:
      'عروض مخصصة لفرق المبيعات وتوليد العملاء ومراكز الاتصال مع لوحات متابعة حية وتقارير يومية وأسبوعية وشهرية وربع سنوية.',
    ogTitle: 'الباقات ونماذج التعاقد | إنسورس',
    ogDescription: 'صمّم خطة تشغيلية مخصصة حسب احتياجات فريقك في مصر والسعودية والإمارات وأمريكا.',
  },
  '/about': {
    title: 'من نحن وشركاء النجاح | إنسورس',
    description:
      'تعرّف على إنسورس، شركة تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات وأكثر من 200 وكيل تم تدريبهم ونشرهم عبر 4 أسواق.',
    ogTitle: 'من نحن وشركاء النجاح | إنسورس',
    ogDescription: 'أكثر من 9 سنوات خبرة وأكثر من 200 وكيل تم تدريبهم ونشرهم عبر 4 أسواق: مصر والسعودية والإمارات وأمريكا.',
  },
  '/contact': {
    title: 'تواصل معنا | إنسورس',
    description:
      'تواصل مع فريق التشغيل في إنسورس لبدء مشروعك في المبيعات أو توليد العملاء أو مركز الاتصال.',
    ogTitle: 'تواصل معنا | إنسورس',
    ogDescription: 'شاركنا تفاصيل مشروعك وسيرد عليك قائد العمليات خلال 3 أيام عمل.',
  },
  '/blog': {
    title: 'مدونة العمليات والنمو | إنسورس',
    description:
      'أدلة تشغيلية ومقالات عملية في مراكز الاتصال والمبيعات وتوليد العملاء بقلم قادة التشغيل في إنسورس.',
    ogTitle: 'مدونة العمليات والنمو | إنسورس',
    ogDescription: 'ملاحظات وأدلة ميدانية من فرق التشغيل في إنسورس.',
  },
};
