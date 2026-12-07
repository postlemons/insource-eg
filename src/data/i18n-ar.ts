import type {
  LocalizedDetailEntry,
  LocalizedSeoEntry,
  UiDictionary,
} from '../types/i18n';

export const AR_UI: UiDictionary = {
  head: {
    skipToContent: 'الانتقال إلى المحتوى الرئيسي',
    siteName: 'إنسورس',
  },
  navbar: {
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
  megaMenu: {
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
      cols: [
        {
          title: 'الرعاية الصحية والتقنية الطبية',
          items: [
            { title: 'الرعاية الصحية وعيادات التجميل', href: '/ar/industries/healthcare-medical-aesthetics' },
            { title: 'التقنية الطبية والصحة الرقمية', href: '/ar/industries/medtech-digital-health' },
          ],
        },
        {
          title: 'البرمجيات والسحابة والذكاء الاصطناعي',
          items: [
            { title: 'تقنية الأعمال والبرمجيات', href: '/ar/industries/b2b-tech-software' },
            { title: 'منصات SaaS ونمو الاشتراكات', href: '/ar/industries/saas' },
            { title: 'خدمات الذكاء الاصطناعي والسحابة', href: '/ar/industries/ai-cloud-services' },
            { title: 'شركات تطوير البرمجيات', href: '/ar/industries/software-development' },
          ],
        },
        {
          title: 'المؤسسات والأمن السيبراني',
          items: [
            { title: 'أنظمة تخطيط الموارد ERP', href: '/ar/industries/erp-systems' },
            { title: 'شركات الأمن السيبراني', href: '/ar/industries/cybersecurity-agencies' },
            { title: 'شركات استشارات تقنية المعلومات', href: '/ar/industries/it-consulting' },
          ],
        },
        {
          title: 'التقنية المالية والاتصالات واللوجستيات',
          items: [
            { title: 'التقنية المالية FinTech', href: '/ar/industries/fintech' },
            { title: 'الاتصالات ومراكز الاتصال', href: '/ar/industries/telecom-contact-centers' },
            { title: 'تقنيات النقل واللوجستيات', href: '/ar/industries/logistics-technology' },
          ],
        },
      ],
      viewAllLabel: 'عرض القطاعات الـ 12',
      spotlight: {
        href: '/ar/industries',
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
          subtitle: 'دعم ثنائي اللغة متعدد القنوات',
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
          subtitle: 'شريكك التجاري في المبيعات B2B وتوليد العملاء بالذكاء الاصطناعي',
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
          href: '/ar/about#how-we-work',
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
  hero: {
    pageTitle: 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات',
    eyebrow: 'من خدمة عملاء احترافية إلى مبيعات B2B مستمرة.',
    headline: 'نبني فرق التشغيل التي تدفع نمو شركتك.',
    description:
      'تدمج إنسورس تجربة وخدمة العملاء الرقمية، ومبيعات الشركات، والتقنية في وحدة تشغيل واحدة مترابطة.',
    primaryCtaText: 'تحدث مع خبير تشغيل',
    primaryCtaHref: '/ar/contact',
    secondaryCtaText: 'اطلب خطة مخصصة ←',
    secondaryCtaHref: '/ar/pricing',
    imageSrc: '/images/brand-hero.webp',
    imageAlt: 'فريق العمليات التشغيلية في إنسورس',
    scrollAria: 'انتقل للأسفل لاستكشاف المزيد',
    scrollLabel: 'استكشف',
  },
  metrics: {
    items: [
      {
        value: 12,
        suffix: '',
        rawValue: '12',
        label: 'شريكاً إقليمياً مميزاً في الشرق الأوسط',
        indexTag: '01 / الشركاء',
      },
      {
        value: 2,
        suffix: '',
        rawValue: '2',
        label: 'مناطق تشغيل — الشرق الأوسط وأمريكا',
        indexTag: '02 / الانتشار',
      },
      {
        value: 0,
        suffix: '',
        rawValue: 'القاهرة',
        label: 'مقر العمليات الرئيسي في مدينة نصر',
        indexTag: '03 / المقر',
      },
      {
        value: 0,
        suffix: '',
        rawValue: 'EN / AR',
        label: 'فرق تشغيل ثنائية اللغة من مقرنا بالقاهرة',
        indexTag: '04 / الفرق',
      },
    ],
  },
  pillars: {
    eyebrow: 'الخدمات',
    headline: 'منظومات مصممة للتشغيل واسع النطاق',
    description:
      'من خدمة العملاء ثنائية اللغة متعددة القنوات إلى فرق المبيعات الخارجية B2B، نشغّل فرقاً مخصصة من القاهرة متوافقة مع أدواتك وأهدافك.',
    drawerLabel: 'وحدات التشغيل',
    slideCounterSep: '/',
    prevAria: 'الركيزة السابقة',
    nextAria: 'الركيزة التالية',
    tablistAria: 'الركائز التشغيلية الأساسية',
    ctaText: 'استكشف جميع الخدمات',
    ctaHref: '/ar/services',
    items: [
      {
        number: '01',
        title: 'تجربة وخدمة العملاء الرقمية',
        badge: 'معايير SLA متفق عليها · رقابة جودة',
        description:
          'دعم ثنائي اللغة بالعربية والإنجليزية عبر الصوت والدردشة وواتساب والبريد والتواصل الاجتماعي وفق ساعات التغطية المطلوبة ومعايير جودة واضحة.',
        statVal: 'EN / AR',
        statLabel: 'رعاية متعددة القنوات',
        statVal2: 'QA',
        statLabel2: 'مراجعة جودة منتظمة',
        href: '/ar/services/digital-cx',
        leftImg: '/images/showcase-digital-cx-left.webp',
        leftAlt: 'تصميم وتشغيل تجربة وخدمة العملاء الرقمية',
        rightImg: '/images/showcase-customer-care-right.webp',
        rightAlt: 'فريق رعاية وتجربة العملاء',
      },
      {
        number: '02',
        title: 'المبيعات والنمو',
        badge: 'تأهيل وفق معيار BANT',
        description:
          'فرق SDR مخصصة للتواصل الخارجي والبحث وجدولة اجتماعات مؤهلة وفق شروط العميل المثالي المتفق عليها.',
        statVal: 'BANT',
        statLabel: 'تأهيل رباعي منظم',
        statVal2: 'CRM',
        statLabel2: 'مزامنة مباشرة للفرص',
        href: '/ar/services/sales-growth',
        leftImg: '/images/showcase-sales-growth-left.webp',
        leftAlt: 'تحليلات المبيعات ونمو الإيرادات',
        rightImg: '/images/showcase-sales-growth-right.webp',
        rightAlt: 'فريق استراتيجية المبيعات والنمو',
      },
      {
        number: '03',
        title: 'الاستراتيجية والتقنية',
        badge: 'هيكلة CRM وسير العمل',
        description:
          'تجهيز أنظمة الـ CRM، وتنظيف قواعد البيانات، وبناء مسارات التوجيه وحوكمة الجودة بما يتكامل مع أدواتك الحالية.',
        statVal: 'CRM',
        statLabel: 'بنية سير العمل',
        statVal2: 'QA',
        statLabel2: 'جودة وتدقيق البيانات',
        href: '/ar/services/strategy-tech',
        leftImg: '/images/showcase-strategy-tech-left.webp',
        leftAlt: 'البنية التقنية والاستراتيجية',
        rightImg: '/images/showcase-strategy-tech-right.webp',
        rightAlt: 'هندسة الأنظمة والبرمجيات',
      },
      {
        number: '04',
        title: 'نمو أعمال الشركات B2B',
        badge: 'استهداف الحسابات الكبرى',
        description:
          'تواصل مؤسسي قائم على الحسابات المستهدفة، وأبحاث العملاء المثاليين، وحجز اجتماعات مع صناع القرار في الشرق الأوسط والسوق الأمريكي.',
        statVal: '4 نقاط',
        statLabel: 'تأهيل BANT منظم',
        statVal2: 'MENA & US',
        statLabel2: 'تغطية إقليمية ودولية',
        href: '/ar/services/digital-sales',
        leftImg: '/images/showcase-digital-cx-right.webp',
        leftAlt: 'فريق استراتيجية نمو أعمال الشركات B2B',
        rightImg: '/images/showcase-customer-care-left.webp',
        rightAlt: 'عمليات تطوير خط مبيعات الشركات',
      },
    ],
  },
  industries: {
    eyebrow: 'القطاعات',
    headline: 'أطر تشغيل متخصصة للقطاعات سريعة النمو',
    description:
      'مسارات تشغيل ونماذج تواصل وتجارب عملاء مصممة وفق طبيعة قطاعك ومتطلبات السوق.',
    showMore: 'عرض المزيد',
    showLess: 'عرض أقل',
    exploreCta: 'استكشف',
    allCtaText: 'استكشف جميع القطاعات',
    allCtaHref: '/ar/industries',
    hubTitle: 'عمليات متخصصة حسب القطاع | إنسورس',
    hubHeroHeadline: 'خبرة تنفيذية عميقة عبر القطاعات عالية النمو',
    hubHeroDescription:
      'أطر تشغيلية، وتجارب عملاء، وأنظمة مبيعات مبنية على تحديات وواقع سوقك الفعلي.',
    hubHeroImage: '/images/healthcare.webp',
    hubHeroImageAlt: 'عمليات قطاع الرعاية الصحية والعيادات',
    hubPrimaryCta: 'احجز جلسة استراتيجية',
    hubSecondaryCta: 'تصفح القطاعات',
    hubIntroHeading: 'اختر القطاع الذي تستهدف النمو فيه.',
    hubHeroStats: [
      { value: '12 قطاعاً', label: 'أدلة تشغيل متخصصة' },
      { value: 'مصر والخليج وأمريكا', label: 'عمليات إقليمية ودولية' },
    ],
    items: [
      {
        slug: 'healthcare-medical-aesthetics',
        title: 'الرعاية الصحية وعيادات التجميل',
        subtitleTag: 'حجز ومتابعة المرضى',
        description: 'تنسيق مواعيد المرضى، وإدارة الحجوزات، وبرامج التذكير والمتابعة للعيادات.',
        badge: 'حجز ورعاية المرضى',
        nodeLabel: 'مكتب رعاية المرضى',
      },
      {
        slug: 'medtech-digital-health',
        title: 'التقنية الطبية والصحة الرقمية',
        subtitleTag: 'دعم وتفعيل أجهزة المرضى',
        description: 'إرشاد وتفعيل أجهزة المرضى، والدعم الثنائي اللغة، ومسارات التصعيد المنظمة لفرق التقنية الطبية.',
        badge: 'دعم أجهزة المرضى',
        nodeLabel: 'دعم الأجهزة الطبية',
      },
      {
        slug: 'telecom-contact-centers',
        title: 'الاتصالات ومراكز الاتصال',
        subtitleTag: 'توسيع طاقة الاتصالات',
        description: 'توسيع سعة استقبال المكالمات والدردشة وإدارة أوقات الذروة وفق معايير جودة متفق عليها.',
        badge: 'توجيه الصوت والقنوات',
        nodeLabel: 'موجّه القنوات الموحد',
      },
      {
        slug: 'b2b-tech-software',
        title: 'تقنية الأعمال والبرمجيات',
        subtitleTag: 'مبيعات شركات مؤهلة',
        description: 'بناء فرص مبيعات BANT منظمة لشركات التقنية المتوسعة في الشرق الأوسط والسوق الأمريكي.',
        badge: 'خط مبيعات BANT للشركات',
        nodeLabel: 'خط المبيعات الخارجية',
      },
      {
        slug: 'saas',
        title: 'منصات SaaS',
        subtitleTag: 'عمليات النمو والاستبقاء',
        description: 'تطوير مبيعات خارجي ودعم دورة حياة العميل لحجز عروض توضيحية مع شركات مؤهلة.',
        badge: 'عمليات النمو والاستبقاء',
        nodeLabel: 'عمليات دورة العميل',
      },
      {
        slug: 'erp-systems',
        title: 'أنظمة تخطيط الموارد ERP',
        subtitleTag: 'استقطاب عملاء المؤسسات',
        description: 'اجتماعات استشارية مؤهلة لمزودي أنظمة ERP في دورات البيع المؤسسية الطويلة.',
        badge: 'عمليات ربط CRM وERP',
        nodeLabel: 'دعم وعمليات ERP',
      },
      {
        slug: 'ai-cloud-services',
        title: 'خدمات الذكاء الاصطناعي والسحابة',
        subtitleTag: 'العمليات السحابية والفنية',
        description: 'الوصول إلى قادة التقنية ودعم فرز التذاكر التقنية لمزودي الخدمات السحابية والذكاء الاصطناعي.',
        badge: 'عمليات السحابة والدعم',
        nodeLabel: 'مكتب عمليات السحابة',
      },
      {
        slug: 'cybersecurity-agencies',
        title: 'شركات الأمن السيبراني',
        subtitleTag: 'التواصل مع قادة أمن المعلومات',
        description: 'استشارات منظمة تحت اتفاقيات سرية NDA مع CISO ومدراء تقنية المعلومات.',
        badge: 'تواصل موثوق وضوابط وصول',
        nodeLabel: 'مكتب فرز الأمان',
      },
      {
        slug: 'it-consulting',
        title: 'استشارات تقنية المعلومات',
        subtitleTag: 'مشاريع التحول الرقمي',
        description: 'التواصل مع مؤسسات تستعد لتحديث أنظمتها وتنفيذ مشاريع التحول الرقمي.',
        badge: 'دعم الحسابات والتسليم',
        nodeLabel: 'فريق دعم التسليم',
      },
      {
        slug: 'fintech',
        title: 'التقنية المالية FinTech',
        subtitleTag: 'تأهيل ورعاية العملاء',
        description: 'دعم تفعيل الحسابات ومراجعة المستندات والتواصل المؤسسي الموجه للقطاع المالي.',
        badge: 'تفعيل ورعاية العملاء',
        nodeLabel: 'مكتب دعم العملاء',
      },
      {
        slug: 'logistics-technology',
        title: 'تقنيات النقل واللوجستيات',
        subtitleTag: 'دعم التوزيع والناقلين',
        description: 'عرض برمجيات النقل والتوصيل والمستودعات أمام مدراء التشغيل مع دعم تنسيق التوزيع.',
        badge: 'دعم التوزيع والناقلين',
        nodeLabel: 'مكتب دعم التوزيع',
      },
      {
        slug: 'software-development',
        title: 'شركات تطوير البرمجيات',
        subtitleTag: 'فرص فرق التطوير المخصصة',
        description: 'اجتماعات مباشرة مع مدراء المنتجات والـ CTOs الباحثين عن شركاء تطوير برمجيات.',
        badge: 'دعم المنتجات والجودة',
        nodeLabel: 'دعم الإصدارات',
      },
    ],
  },
  sla: {
    eyebrow: 'معايير التأهيل',
    headline: 'ميثاق تأهيل الفرص في إنسورس',
    description: 'نحمي وقت فريق المبيعات لديك عبر تصفية الفرص غير المطابقة قبل التسليم.',
    negativeTitle: 'ما لا نعتبره فرصة بيعية',
    negativeItems: [
      'بيانات اتصال غير محققة أو عناوين بريد مرتدة',
      'موظفون لا يملكون صلاحية القرار أو الميزانية',
      'ردود بريدية عابرة دون نية شراء فعلية',
      'شركات خارج نطاق حجم الصفقة أو السوق المستهدف',
    ],
    positiveTitle: 'مواصفات الفرصة المعتمدة من إنسورس',
    positiveItems: [
      'اجتماع مؤكد على التقويم مع مدير تنفيذي أو نائب رئيس أو صاحب قرار ذي صلة',
      'تقييم منظم وفق معيار BANT الرباعي (الميزانية، الصلاحية، الاحتياج، الجدول الزمني)',
      'ملخص تمهيدي مسجل في نظام الـ CRM قبل موعد الاجتماع لمساعدة فريق البيع',
      'مراجعة واستبعاد أي فرصة غير مطابقة لمعايير العميل المثالي المتفق عليها',
    ],
  },
  leadGen: {
    pageTitle: 'محرك توليد العملاء المحتملين B2B | إنسورس',
    eyebrow: 'محرك المبيعات',
    headline: 'كيف يعمل محرك توليد الفرص البيعية',
    description: 'نموذج إيرادات من سبع مراحل مترابطة لبناء تدفق مبيعات متوقع ومستقر.',
    ctaText: 'ابدأ بناء خط مبيعاتك',
    bottomHeadline: 'ابنِ منظومة تشغيل تحقق نتائج منذ اليوم الأول.',
    stages: [
      {
        number: '01',
        title: 'استخبارات السوق',
        description:
          'رسم خريطة السوق القابل للاستحواذ ورصد إشارات الشراء ومعايير القطاع قبل بدء أي تواصل.',
      },
      {
        number: '02',
        title: 'إعداد الحسابات والعميل المثالي',
        description:
          'تصفية الشركات حسب الحجم والتقنيات المستخدمة والنطاق المالي لتثبيت قائمة حسابات عالية الاحتمالية.',
      },
      {
        number: '03',
        title: 'تحديد أصحاب القرار',
        description:
          'الوصول متعدد المسارات إلى الإدارة العليا ونواب الرؤساء وأصحاب الميزانيات ببيانات اتصال موثقة.',
      },
      {
        number: '04',
        title: 'تواصل مخصص لكل عميل',
        description:
          'صياغة رسائل تستند إلى التحدي التشغيلي الفعلي لكل شركة دون إرسال قوالب عشوائية.',
      },
      {
        number: '05',
        title: 'متابعة متعددة القنوات',
        description:
          'تنسيق نقاط الاتصال عبر البريد التنفيذي ولينكدإن والمكالمات المباشرة لتحويل التفاعل إلى حوار جاد.',
      },
      {
        number: '06',
        title: 'التأهيل وفق معيار BANT',
        description:
          'مكالمات فحص دقيقة للتحقق من الميزانية والصلاحية والاحتياج والجدول الزمني واستبعاد غير المؤهلين.',
      },
      {
        number: '07',
        title: 'تسليم الاجتماع المؤكد',
        description:
          'تثبيت الموعد على تقويم فريقك مرفقاً بملف تعريفي شامل وتأكيد حضور صاحب القرار.',
      },
    ],
  },
  roadmap: {
    headline: 'من الفكرة إلى التشغيل الفعلي',
    description: 'منهجية مرحلية منضبطة للإطلاق والاختبار والتوسع دون تعقيد.',
    ctaText: 'ابدأ شراكتك التشغيلية',
    phases: [
      {
        number: '01',
        phaseLabel: 'المرحلة 01',
        title: 'تصميم الخدمة',
        description: 'تحديد مستويات الخدمة SLA، ونطاق العمل، والرسائل، ونموذج الاشتراك.',
      },
      {
        number: '02',
        phaseLabel: 'المرحلة 02',
        title: 'الإعداد التقني والتأهيل',
        description: 'تخصيص الفريق وربط أنظمة الـ CRM والاتصالات وبنية التواصل الخارجي.',
      },
      {
        number: '03',
        phaseLabel: 'المرحلة 03',
        title: 'الإطلاق التجريبي',
        description: 'تشغيل الحملات ومراقبة مؤشرات الأداء وتحسين المسارات يومياً.',
      },
      {
        number: '04',
        phaseLabel: 'المرحلة 04',
        title: 'التحسين والتوسع',
        description: 'توسيع قوائم الاستهداف والأسواق والقطاعات لمضاعفة حجم النتائج.',
      },
    ],
  },
  company: {
    sectionHeadline: 'انضباط تشغيلي مصمم للنمو المستقر',
    sectionDescription:
      'اكتشف ركائز تأسيسنا في القاهرة، ومسارات العمل المنظمة، ومعايير الحوكمة اليومية.',
    card1: {
      badge: 'من نحن',
      headline: 'من هي\nإنسورس',
      description:
        'ندمج الكوادر ثنائية اللغة والأنظمة ومسارات العمل المنظمة مباشرة داخل البنية التشغيلية لعملائنا. تكامل فعلي وليس مجرد تفويض.',
      stats: [
        { value: '12', label: 'شريكاً إقليمياً مميزاً' },
        { value: 'MENA & US', label: 'مناطق التشغيل النشطة' },
      ],
      imageAlts: [
        'فريق العمل التعاوني في إنسورس',
        'أخصائية خدمة العملاء',
        'محطة الهندسة والتشغيل',
      ],
    },
    card2: {
      badge: 'لماذا إنسورس',
      headline: 'لماذا\nتختارنا',
      description:
        'نستثمر في تدريب كوادرنا لأن الفريق المنظم يحقق نتائج أكثر استقراراً. نستخدم هيكلة الـ CRM والأبحاث المدعومة بالبيانات لتعزيز التنفيذ مع الحفاظ على المساءلة البشرية.',
      stats: [
        { value: 'القاهرة', label: 'مقر العمليات الرئيسي' },
        { value: 'EN / AR', label: 'تغطية ثنائية اللغة' },
      ],
      imageAlts: [
        'فريق نمو المبيعات',
        'لوحة تقارير المبيعات المنظمة',
        'مهندسو معمارية الأنظمة',
      ],
    },
    card3: {
      number: '03.',
      headline: 'توسّع بانضباط تشغيلي واضح.',
      description:
        'ادمج فرق تشغيل ثنائية اللغة مباشرة مع أنظمة الـ CRM ومراكز الدعم لديك، وفق ميثاق SLA موثق، ومراجعات جودة دورية، وتقارير أسبوعية شفافة.',
      stats: [
        { value: 'BANT', label: 'معيار تأهيل منظم' },
        { value: 'أسبوعياً', label: 'تقارير وجودة منتظمة' },
      ],
      primaryCta: 'احجز جلسة استراتيجية',
      secondaryCta: 'استكشف القدرات',
      commitments: [
        {
          title: 'معايير استجابة متفق عليها',
          description: 'تغطية متعددة القنوات عبر الصوت والدردشة والبريد وواتساب وفق ساعات التغطية المطلوبة.',
        },
        {
          title: 'تسليم مؤهل وفق معيار BANT',
          description: 'اجتماعات مبيعات مفحوصة وفق شروط الميزانية والصلاحية والاحتياج والتوقيت المتفق عليها.',
        },
        {
          title: 'حوكمة تشغيلية منظمة',
          description: 'قادة فرق مخصصون ومراجعة جودة دورية دون إضافة عبء إداري داخلي عليك.',
        },
      ],
    },
  },
  services: {
    hubTitle: 'خدمات تجربة العملاء والنمو التجاري | إنسورس',
    hubHeroHeadline: 'منظومة موحدة لتجربة العملاء ونمو المبيعات',
    hubHeroDescription:
      'من خدمة العملاء والمبيعات الرقمية إلى الدعم الفني والتحليلات، نصمم كل عملية وفق مسارات واضحة ومؤشرات أداء قابلة للقياس.',
    hubHeroImage: '/images/service-digital-cx.webp',
    hubHeroImageAlt: 'عمليات تجربة العملاء الرقمية',
    hubPrimaryCta: 'احجز جلسة استراتيجية',
    hubSecondaryCta: 'تصفح جميع الخدمات',
    hubIntroHeading: 'اختر المسار الذي ترغب في تنميته.',
    exploreCta: 'استكشف',
    hubHeroStats: [
      { value: '9 خدمات', label: 'حلول متخصصة للنمو والدعم' },
      { value: 'EN / AR', label: 'تشغيل ثنائي اللغة' },
    ],
    items: [
      {
        slug: 'digital-cx',
        title: 'تجربة العملاء الرقمية',
        description:
          'رحلات عملاء مترابطة عبر الدردشة والبريد وواتساب ومنصات التواصل الاجتماعي.',
      },
      {
        slug: 'customer-care',
        title: 'خدمة العملاء',
        description:
          'دعم عملاء ثنائي اللغة وفق ساعات التغطية المطلوبة لعيادات الرعاية الصحية والشركات الكبرى.',
      },
      {
        slug: 'sales-growth',
        title: 'المبيعات والنمو',
        description:
          'اجتماعات مبيعات مؤهلة بمعيار BANT مع أصحاب القرار مسجلة مباشرة في تقويمك.',
      },
      {
        slug: 'strategy-tech',
        title: 'الاستراتيجية والتقنية',
        description:
          'تصميم وتحسين منصات CRM وأصول البيانات وسير العمل المؤتمت لدعم التوسع.',
      },
      {
        slug: 'technical-support',
        title: 'الدعم الفني L1–L3',
        description:
          'مكتب مساعدة تقني متعدد المستويات لحل أعطال البرمجيات ودعم المستخدمين والأجهزة.',
      },
      {
        slug: 'digital-sales',
        title: 'المبيعات الرقمية وتحويل الطلبات',
        description:
          'استجابة سريعة ومتابعة رقمية منظمة لتحويل استفسارات الحملات الإعلانية إلى مبيعات.',
      },
      {
        slug: 'back-office-bpo',
        title: 'عمليات المكاتب الخلفية BPO',
        description:
          'معالجة بيانات منظمة، والتحقق من المستندات، وإدارة الكتالوجات والدعم الإداري.',
      },
      {
        slug: 'social-media-brand-care',
        title: 'إدارة التواصل الاجتماعي وحماية العلامة',
        description:
          'إشراف مخصص، ودعم الرسائل المباشرة، وإدارة التصعيد عبر المنصات الرقمية.',
      },
      {
        slug: 'business-strategy-analytics',
        title: 'استراتيجيات الأعمال والتحليلات',
        description:
          'تقارير ذكاء أعمال منظمة، وتدقيق تشغيلي، وتحليلات رحلة العميل للشركات النامية.',
      },
    ],
  },
  pricing: {
    pageTitle: 'خطط التشغيل المخصصة | إنسورس',
    heroEyebrow: 'نموذج تعاقد مرن ومخصص',
    heroHeadline: 'خطة تشغيلية مخصصة بالكامل لاحتياجات شركتك',
    heroDescription:
      'تختلف كل شركة في حجم طلباتها وأسواقها وأنظمتها. تواصل مع فريقنا لتفصيل خطة تشغيلية مصممة خصيصاً حول أهدافك.',
    heroCtaText: 'تواصل معنا للتفاصيل',
    sectionHeadline: 'خطة واحدة مخصصة — دون باقات جاهزة',
    sectionDescription:
      'ادمج خدمة العملاء، والمبيعات الخارجية، وعمليات المكاتب الخلفية، والتمكين التقني في خطة واحدة مرنة يتم تفصيلها مباشرة مع قادة التشغيل لدينا.',
    popularBadge: 'خطة مخصصة',
    period: 'نطاق وتسعير حسب الطلب',
    ctaText: 'تواصل معنا للتفاصيل',
    bottomHeadline: 'تواصل معنا الآن لتفصيل خطتك المخصصة.',
    tiers: [
      {
        number: 'خطة 01',
        name: 'تجربة وخدمة العملاء الرقمية',
        price: 'مخصصة',
        period: 'نطاق مرن',
        quota: '',
        features: [
          'مرونة كاملة في عدد المقاعد مع تغطية بساعات العمل أو ورديات ممتدة بالعربية والإنجليزية',
          'ربط مباشر مع أنظمة الـ CRM ومراكز الاتصال ومسارات التصعيد لديك',
          'مؤشرات SLA موثقة مع تدقيق جودة منظم وتقارير CSAT أسبوعية',
        ],
        recommended: false,
        ctaText: 'تواصل معنا للتفاصيل',
        ctaHref: '/ar/contact',
      },
      {
        number: 'خطة 02',
        name: 'المبيعات الخارجية وتوليد الفرص',
        price: 'مخصصة',
        period: 'نطاق مرن',
        quota: '',
        features: [
          'فريق SDR وأبحاث بيانات ثنائي اللغة بحجم يناسب أهداف خط مبيعاتك',
          'متابعة متعددة القنوات عبر البريد ولينكدإن والمكالمات التنفيذية المباشرة',
          'ميثاق تأهيل BANT الرباعي، ومزامنة الـ CRM، ومعايير واضحة لمراجعة الفرص',
        ],
        recommended: true,
        ctaText: 'تواصل معنا للتفاصيل',
        ctaHref: '/ar/contact',
      },
      {
        number: 'خطة 03',
        name: 'التشغيل المؤسسي الشامل',
        price: 'مخصصة',
        period: 'نطاق مرن',
        quota: '',
        features: [
          'فرق متكاملة تجمع بين تجربة العملاء والمبيعات والدعم الفني وعمليات BPO',
          'تجهيز بنية الـ CRM والتوجيه ولوحات التقارير وفق جدول زمني متفق عليه',
          'قائد عمليات مخصص، وضوابط سرية NDA، ومراجعات أداء دورية',
        ],
        recommended: false,
        ctaText: 'تواصل معنا للتفاصيل',
        ctaHref: '/ar/contact',
      },
    ],
  },
  contact: {
    pageTitle: 'تواصل معنا | إنسورس',
    briefingBadge: 'تواصل معنا',
    headline: 'لنبني معاً فريق التشغيل المناسب لنموك',
    description:
      'سواء كنت توسّع خدمة العملاء ثنائية اللغة، أو تطلق فريق مبيعات خارجية للشركات، أو ترتّب منظومة الـ CRM لديك—شاركنا احتياجك وسيرد عليك قائد العمليات لدينا خلال يوم عمل واحد.',
    emailCardLabel: 'البريد الإلكتروني المباشر',
    phoneCardLabel: 'الهاتف وواتساب',
    hqCardLabel: 'المقر الرئيسي بالقاهرة',
    email: 'Bassant.Mohamed@insource-eg.com',
    phone: '+20 1029644933',
    address: '4 عماد الدين كامل، أول عباس، مدينة نصر، القاهرة، مصر',
    regionBadge: 'مقر القاهرة · الشرق الأوسط وأمريكا',
    backLabel: 'العودة إلى الرئيسية →',
    formEyebrow: 'تواصل مباشر',
    formHeadline: 'أخبرنا عن احتياجك التشغيلي',
    slaBadge: 'رد خلال يوم عمل واحد',
    confirmBadge: 'تم استلام طلبك',
    confirmHeadline: 'وصلتنا رسالتك بنجاح.',
    confirmGreeting: 'شكراً لك',
    confirmBody:
      'يراجع قائد العمليات في إنسورس بالقاهرة تفاصيل طلبك حالياً وسيتواصل معك خلال يوم عمل واحد.',
    fields: {
      fullNameLabel: 'الاسم الكامل *',
      fullNamePlaceholder: 'مثال: طارق المنصور',
      emailLabel: 'بريد العمل *',
      emailPlaceholder: 'name@company.com',
      companyLabel: 'اسم الشركة *',
      companyPlaceholder: 'اسم الشركة أو المؤسسة',
      phoneLabel: 'الهاتف أو واتساب *',
      phonePlaceholder: '+20 / +966 / +971 ...',
      focusAreaLabel: 'الخدمة أو مجال التركيز *',
      monthlyVolumeLabel: 'ما الذي ترغب في بنائه؟',
      messageLabel: 'تفاصيل المشروع والجدول الزمني',
      messagePlaceholder:
        'الأسواق المستهدفة (مصر، الشرق الأوسط، أمريكا)، القنوات المطلوبة، أنظمة الـ CRM الحالية، أو موعد البدء المفضل...',
    },
    serviceGroupLabel: 'الخدمات',
    industryGroupLabel: 'القطاعات',
    volumeOptions: [
      'فريق خدمة وتجربة العملاء الرقمية',
      'فريق المبيعات الخارجية وتوليد الفرص B2B',
      'تشغيل متكامل وربط أنظمة الـ CRM',
      'خطة مخصصة متعددة الفرق',
    ],
    ndaNote: 'سرية تامة بشكل افتراضي · جاهزون لتوقيع اتفاقية NDA عند الطلب.',
    submitText: 'إرسال الرسالة',
    submittingText: 'جارٍ إرسال الرسالة...',
    errorText: 'تعذر إرسال رسالتك. يرجى التحقق من جميع الحقول المطلوبة والمحاولة مجدداً.',
    validationErrorText: 'يرجى استكمال جميع الحقول المطلوبة وإدخال بريد عمل صحيح.',
  },
  blog: {
    pageTitle: 'مدونة التشغيل والعمليات | إنسورس',
    eyebrow: 'المدونة',
    headline: 'ملاحظات ميدانية حول خدمة العملاء والمبيعات والتشغيل.',
    description:
      'أدلة عملية وأطر ضبط جودة وعادات تشغيلية يكتبها قادة فرقنا في القاهرة.',
    searchPlaceholder: 'ابحث في المقالات أو المواضيع...',
    searchButton: 'بحث',
    allCategories: 'جميع المواضيع',
    readMore: 'اقرأ المقال',
    minRead: 'دقائق قراءة',
    backToBlog: 'جميع المقالات',
    relatedTitle: 'واصل القراءة',
    emptyTitle: 'لا توجد مقالات مطابقة لبحثك',
    emptyBody: 'جرّب تغيير التصنيف أو كلمة البحث لعرض المقالات المنشورة.',
    publishedLabel: 'تاريخ النشر',
    authorLabel: 'الكاتب',
    latestSectionEyebrow: 'المدونة',
    latestSectionHeadline: 'أحدث المقالات الميدانية',
    latestSectionCta: 'استعرض جميع المقالات',
  },
  detail: {
    servicesCategoryLabel: 'الخدمات',
    industriesCategoryLabel: 'القطاعات',
    allServicesLabel: 'جميع الخدمات',
    allIndustriesLabel: 'جميع القطاعات',
    heroStats: [
      { value: 'EN / AR', label: 'تشغيل ثنائي اللغة' },
      { value: 'QA', label: 'ميثاق جودة موثق' },
    ],
    frictionIndexLabel: '01 / نقطة الاحتكاك',
    frictionSublabel: 'تشخيص العوائق التشغيلية',
    solutionIndexLabel: '02 / الحل التشغيلي',
    solutionPills: [
      ['فريق مخصص', 'ميثاق SLA موثق', 'ربط CRM'],
      ['تزامن القنوات', 'رقابة جودة منظمة', 'تقارير أسبوعية'],
      ['أخصائيون ثنائيو اللغة', 'مسارات تصعيد واضحة', 'أدلة عمل موثقة'],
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
  error404: {
    pageTitle: 'الصفحة غير موجودة | إنسورس',
    codeBadge: 'خطأ // 404',
    headline: 'المسار المطلوب غير موجود',
    description: 'الصفحة أو المسار الذي طلبته غير متاح أو تم نقله إلى عنوان آخر.',
    homeCta: 'العودة للرئيسية ↗',
    servicesCta: 'استكشف الخدمات',
  },
  footer: {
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
    email: 'Bassant.Mohamed@insource-eg.com',
    phone: '+20 1029644933',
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

export const AR_DETAILS: Record<string, LocalizedDetailEntry> = {
  '/services/digital-cx': {
    title: 'تجربة العملاء الرقمية | إنسورس',
    name: 'تجربة العملاء الرقمية',
    breadcrumb: 'الخدمات / 01',
    hero: {
      headline: 'اجعل كل تفاعل رقمي قيمة حقيقية لعميلك.',
      description:
        'شغّل رحلات عملاء مترابطة عبر القنوات الرقمية تحافظ على تفاعل المشترين ورضاهم وولائهم.',
      ctaText: 'احصل على مخطط CX مخصص',
    },
    frictionPoint: {
      headline: 'هل تعاني رحلات عملائك الرقمية من التشتت؟',
      description:
        'العميل لا ينتظر ساعات لرد البريد الإلكتروني ولا يكرر مشكلته عبر منصات منفصلة. محادثات واتساب المتروكة والتعليقات المهملة تفقدك مبيعات فعلية يومياً.',
    },
    solutionsGrid: {
      headline: 'حلولنا الأساسية لتجربة العملاء الرقمية',
      subtitle: 'نوحّد تجربة عملائك الرقمية تحت منظومة تشغيلية واحدة خاضعة للرقابة المستمرة.',
      items: [
        {
          title: 'دعم عملاء موحد القنوات',
          description: 'دمج واتساب، والدردشة الفورية، والبريد، وإنستغرام، وماسنجر في لوحة تحكم واحدة.',
        },
        {
          title: 'منظومات رعاية تبدأ بواتساب',
          description: 'تسليم سلس للموظفين ونصوص تفاعلية مصممة لطبيعة أسواق مصر والخليج.',
        },
        {
          title: 'دعم ذكي وتوجيه آلي',
          description: 'توجيه فوري على مدار الساعة للاستفسارات البسيطة مع تصعيد لحظي لموظف مختص.',
        },
        {
          title: 'حلقات قياس الرضا والمشاعر',
          description: 'استطلاعات CSAT وNPS تلقائية فور انتهاء كل تفاعل رقمي.',
        },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'رسم رحلة العميل', description: 'تدقيق كل نقطة اتصال وتصميم مسار التواصل المثالي.' },
        { title: 'ربط المنصات', description: 'توصيل قنوات التواصل الاجتماعي والدردشة والبريد الإلكتروني.' },
        { title: 'تأهيل الفريق الرقمي', description: 'تخصيص موظفين متمرسين رقمياً ومدربين على نبرة علامتك.' },
        { title: 'التحسين المستمر', description: 'رفع معدلات سرعة الاستجابة والحل من التفاعل الأول باستمرار.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'خبرة تتجاوز 8 سنوات', description: 'قرابة عقد من تطوير وتشغيل مراكز التواصل الإقليمية.' },
        { title: 'أكثر من 200 متخصص', description: 'فريق متكامل من القادة والمدربين وأخصائيي التشغيل.' },
        { title: 'إلمام بخصوصية المنطقة', description: 'فرق ثنائية اللغة متقنة للهجات وتفضيلات التواصل في مصر والخليج.' },
      ],
    },
    ctaSection: {
      headline: 'هل أنت مستعد لتحديث رحلة عملائك؟',
      description: 'ابنِ تجربة دعم رقمية ترفع قيمة علامتك التجارية وتحافظ على عملائك.',
      buttonText: 'احجز تدقيق تجربة العملاء الرقمية',
    },
  },
  '/services/customer-care': {
    title: 'خدمة العملاء | إنسورس',
    name: 'خدمة العملاء',
    breadcrumb: 'الخدمات / 02',
    hero: {
      headline: 'ندير عمليات الدعم بالكامل. وتتفرغ أنت للتوسع.',
      description:
        'دعم عملاء احترافي على مدار الساعة موثوق من عيادات الرعاية الصحية وشركات التقنية الطبية والمؤسسات في المنطقة.',
      ctaText: 'تحدث مع مهندس خدمات الدعم',
    },
    frictionPoint: {
      headline: 'لا تدع ضعف الدعم يضر بمنتج قوي.',
      description:
        'المكالمات الفائتة وطول فترات الانتظار تدمر ثقة العميل. وبناء مركز دعم داخلي 24/7 يضيف أعباء دوران العمالة وجدولة المناوبات وتكاليف البنية التحتية.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية لرعاية العملاء',
      subtitle: 'فرق دعم مدارة بالكامل وقابلة للتوسع للقطاعات عالية الحساسية.',
      items: [
        {
          title: 'دعم وارد وصادر 24/7/365',
          description: 'توافر دائم على مدار العام عبر متخصصين مدربين.',
        },
        {
          title: 'رعاية العيادات والتجميل المتخصصة',
          description: 'إدارة الحجوزات، والاستبقاء، واستفسارات المرضى لعيادات الأسنان والجلدية.',
        },
        {
          title: 'دعم التقنية الطبية والحالات العاجلة',
          description: 'تفعيل أجهزة المراقبة عن بعد وحل أعطالها وتوجيه استجابة الطوارئ.',
        },
        {
          title: 'مراكز اتصالات المؤسسات',
          description: 'توجيه المكالمات، وإدارة التذاكر، واستيعاب ذروات الاتصال.',
        },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'ضبط معايير SLA', description: 'تحديد مؤشرات الاستجابة والحل ومستوى رضا العملاء.' },
        { title: 'تصميم البروتوكولات', description: 'بناء أدلة التشغيل وقواعد التوجيه ونصوص المحادثات.' },
        { title: 'تفعيل الفريق', description: 'تخصيص فريق متكامل مع قائد فريق ومشرف جودة.' },
        { title: 'التدقيق اللحظي', description: 'تسجيل ومراقبة ومراجعة المكالمات والتذاكر يومياً.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'خبرة طبية مثبتة', description: 'تشغيل يومي لمسارات متابعة المرضى وحجوزات العيادات.' },
        { title: '4 مواقع تشغيلية', description: 'بنية تحتية احتياطية تضمن استمرارية الدعم دون انقطاع.' },
        { title: 'تدريب صارم على الجودة', description: 'تقييم مستمر يحمي رضا العملاء في كل تفاعل.' },
      ],
    },
    ctaSection: {
      headline: 'امنح عملاءك مستوى الرعاية الذي يستحقونه.',
      description: 'محرك دعم موثوق مضبوط على المعايير الدقيقة لعلامتك التجارية.',
      buttonText: 'اطلب عرض سعر لمركز دعم مخصص',
    },
  },
  '/services/sales-growth': {
    title: 'المبيعات والنمو | إنسورس',
    name: 'المبيعات والنمو',
    breadcrumb: 'الخدمات / 03',
    hero: {
      headline: 'خط مبيعات خارجي متوقع. دون أعباء التوظيف الداخلي.',
      description:
        'احصل على اجتماعات مبيعات مؤهلة بمعيار BANT مع أصحاب القرار في الشركات مسجلة مباشرة في تقويمك.',
      ctaText: 'احجز مكالمتك الاستراتيجية',
    },
    frictionPoint: {
      headline: 'هل يضيع وقت فريق مبيعاتك في البحث البارد غير المجدي؟',
      description:
        'يجب أن يركز أفضل مندوبيك على إغلاق الصفقات لا على جمع جهات الاتصال وإرسال رسائل لا تلقى رداً. توظيف فريق SDR داخلي يفرض تكاليف عالية ومخاطر تسرب وظيفي.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية للمبيعات والنمو',
      subtitle: 'وحدة مبيعات خارجية تركز على الفرص المؤهلة ذات الهوامش المرتفعة.',
      items: [
        {
          title: 'توليد عملاء B2B خارجياً',
          description: 'استقطاب استراتيجي في قطاعات SaaS وERP والذكاء الاصطناعي والأمن السيبراني واللوجستيات.',
        },
        {
          title: 'حجز مواعيد مؤهلة بمعيار BANT',
          description: 'كل اجتماع مفحوص من حيث الميزانية والصلاحية والاحتياج والجدول الزمني.',
        },
        {
          title: 'كتابة رسائل مخصصة للغاية',
          description: 'رسائل موجهة حسب دور متخذ القرار للمديرين التنفيذيين والمؤسسين وقادة التشغيل.',
        },
        {
          title: 'رعاية الفرص متعددة القنوات',
          description: 'متابعة منسقة عبر البريد ولينكدإن والمكالمات وواتساب.',
        },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'تحديد المستهدف', description: 'رسم مواصفات العميل المثالي حسب القطاع والحجم والمنطقة.' },
        { title: 'بناء القوائم', description: 'التحقق المباشر من بيانات التواصل لأصحاب القرار.' },
        { title: 'تنفيذ الحملات', description: 'إطلاق حملات مخصصة عبر قنوات التواصل المتعددة.' },
        { title: 'تأهيل BANT', description: 'التحقق من الملاءمة والنية الشرائية والجدول الزمني.' },
        { title: 'تسليم الاجتماع', description: 'مزامنة المكالمات المؤهلة مباشرة على تقويم المبيعات.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'محركات نمو عالية العائد', description: 'أداء مبيعات احترافي بتكلفة أقل بكثير من التأسيس الداخلي.' },
        { title: 'سياسة رفض الفرص الضعيفة', description: 'الردود العابرة وغير أصحاب القرار لا تُحتسب ضمن حصتك.' },
        { title: 'ميزة التغطية الإقليمية', description: 'وصول مباشر إلى أسواق مصر والسعودية والإمارات ودول الخليج.' },
      ],
    },
    ctaSection: {
      headline: 'توقف عن الاتصال العشوائي. وابدأ إغلاق الصفقات.',
      description: 'املأ تقويمك بفرص حقيقية ذات نية شراء مؤكدة.',
      buttonText: 'اختر باقة المبيعات المناسبة',
    },
  },
  '/services/strategy-tech': {
    title: 'الاستراتيجية والتقنية | إنسورس',
    name: 'الاستراتيجية والتقنية',
    breadcrumb: 'الخدمات / 04',
    hero: {
      headline: 'البنية المعمارية التي تقف خلف العمليات عالية الأداء.',
      description:
        'نصمم ونحسّن منصات CRM، وأصول البيانات، وسير العمل المؤتمت الذي يقود نموك.',
      ctaText: 'اطلب استشارة تقنية',
    },
    frictionPoint: {
      headline: 'هل تعطل الأنظمة المتفرقة حركة فرقك؟',
      description:
        'جداول البيانات المبعثرة والنسخ اليدوي وبيانات الـ CRM غير الدقيقة تمنع القياس الصحيح وتجعل التوسع مستحيلاً.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية للاستراتيجية والتقنية',
      subtitle: 'بنية تقنية وبيانات مصممة حول واقع عمليات الدعم والمبيعات.',
      items: [
        {
          title: 'استراتيجية وتنفيذ الـ CRM',
          description: 'تهيئة HubSpot وSalesforce وZoho بما يطابق مراحل خط مبيعاتك.',
        },
        {
          title: 'التحقق من بيانات B2B',
          description: 'قوائم بيانات نظيفة وموثقة تحمي سمعة نطاقات الإرسال.',
        },
        {
          title: 'أتمتة سير العمل',
          description: 'ربط أنظمة البريد والدردشة والتواصل والاتصالات الهاتفية معاً.',
        },
        {
          title: 'استشارات دخول الأسواق GTM',
          description: 'تحليلات السوق، والتموضع التنافسي، وتصميم شرائح العملاء المثالية.',
        },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'التدقيق التقني', description: 'مراجعة البرمجيات وجودة البيانات ونقاط الاختناق.' },
        { title: 'التصميم التشغيلي', description: 'رسم الأتمتة وتدفقات البيانات وهياكل الـ CRM.' },
        { title: 'التطوير والمزامنة', description: 'ربط الأدوات وتنظيف أصول البيانات.' },
        { title: 'التسليم والتدريب', description: 'تدريب فريقك وتوفير دعم تشغيلي مستمر.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'استشارات من مشغلين فعليين', description: 'نحن نشغّل يومياً العمليات التي نصممها لعملائنا.' },
        { title: 'حماية وصول البريد', description: 'إعدادات متوافقة مع DMARC وDKIM وSPF.' },
        { title: 'بنية مصممة للتوسع', description: 'أنظمة تحافظ على كفاءتها عند تضاعف حجم أعمالك.' },
      ],
    },
    ctaSection: {
      headline: 'ابنِ عموداً فقرياً تقنياً لعملياتك.',
      description: 'وحّد أنظمة المبيعات والدعم والتقنية لتحقيق أعلى كفاءة.',
      buttonText: 'احجز مراجعة الاستراتيجية والتقنية',
    },
  },
  '/services/technical-support': {
    title: 'الدعم الفني ومكاتب المساعدة المتدرجة | إنسورس',
    name: 'الدعم الفني L1–L3',
    breadcrumb: 'الخدمات / 05',
    hero: {
      headline: 'حافظ على استقرار تقنياتك ودعم مستخدميك على مدار الساعة.',
      description:
        'مكتب دعم فني من المستوى الأول حتى الثالث، وتشخيص الأعطال البرمجية، ودعم مستخدمي المنصات والأجهزة.',
      ctaText: 'تواصل مع مهندس الدعم الفني',
    },
    frictionPoint: {
      headline: 'لا تدع الأعطال البرمجية وبطء الدعم يسببان فقدان المستخدمين.',
      description:
        'طول زمن حل التذاكر يضعف ثقة العملاء ويسحب مهندسيك الأساسيين بعيداً عن تطوير المنتج.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية للدعم الفني',
      subtitle: 'امتداد مُدار بالكامل لفرق الهندسة والمنتجات لديك.',
      items: [
        { title: 'دعم المستوى الأول Tier 1', description: 'إرشاد المستخدمين، واستعادة الحسابات، والفرز الأولي.' },
        { title: 'دعم المستوى الثاني Tier 2', description: 'تشخيص أعطال الواجهات البرمجية API والمنصات والأجهزة وقواعد البيانات.' },
        { title: 'تصعيد المستوى الثالث Tier 3', description: 'تحليل تقني مفصل بالتنسيق المباشر مع فريق الهندسة الأساسي.' },
        { title: 'دعم منصات SaaS والجوال', description: 'دعم فوري عبر الدردشة والتذاكر لتطبيقات الويب والهواتف.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'مزامنة قاعدة المعرفة', description: 'استيعاب وثائق المنتج وأدلة التشغيل التقنية.' },
        { title: 'إعداد نظام التذاكر', description: 'الربط مع Zendesk أو Freshdesk أو Jira أو Intercom.' },
        { title: 'اعتماد الأخصائيين', description: 'اختبارات عملية مباشرة على المنصة قبل الإطلاق.' },
        { title: 'مراقبة SLA الحية', description: 'الالتزام الصارم بزمن الاستجابة الأولية والحل.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'كوادر متمكنة تقنياً', description: 'أكثر من 200 متخصص مدربين على مسارات العمل التقنية.' },
        { title: '4 مواقع تشغيلية', description: 'تغطية احتياطية متواصلة 24/7 دون انقطاع.' },
        { title: '8+ سنوات من التميز', description: 'سجل مثبت في تشغيل مكاتب الدعم عالية الأداء.' },
      ],
    },
    ctaSection: {
      headline: 'سرّع أزمنة إغلاق التذاكر التقنية.',
      description: 'فعّل مكتب دعم فني مخصصاً ومصمماً لطبيعة منصتك.',
      buttonText: 'اطلب عرض SLA للدعم الفني',
    },
  },
  '/services/digital-sales': {
    title: 'المبيعات الرقمية وتحويل الطلبات الواردة | إنسورس',
    name: 'المبيعات الرقمية وتحويل الطلبات',
    breadcrumb: 'الخدمات / 06',
    hero: {
      headline: 'حوّل النقرات والاستفسارات الواردة إلى مبيعات مغلقة.',
      description:
        'استجابة فورية، وإغلاق عبر الدردشة المباشرة، ومتابعة رقمية تعظم العائد على الإنفاق الإعلاني.',
      ctaText: 'ضاعف معدل تحويل الطلبات الواردة',
    },
    frictionPoint: {
      headline: 'هل تجلب إعلاناتك المدفوعة عملاء لا يتابعهم أحد؟',
      description:
        'تتلاشى نية الشراء الساخنة عندما يتأخر الرد على النماذج والرسائل لساعات.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية للمبيعات الرقمية',
      subtitle: 'التقاط وتأهيل وتحويل الزوار المهتمين في الوقت الفعلي.',
      items: [
        { title: 'استجابة خلال أقل من 5 دقائق', description: 'الوصول لعملاء الموقع وصفحات الهبوط والإعلانات قبل فتور الاهتمام.' },
        { title: 'الإغلاق عبر الدردشة وواتساب', description: 'بيع حواري مباشر يحول الأسئلة إلى حجوزات أو طلبات شراء.' },
        { title: 'تأهيل ورعاية العملاء المحتملين', description: 'فرز الاستفسارات غير الجادة والتركيز على المشترين ذوي القيمة.' },
        { title: 'رفع قيمة السلة في التجارة الإلكترونية', description: 'مساعدة إتمام الطلب، واستعادة السلات المتروكة، والبيع الإضافي.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'صياغة نصوص البيع', description: 'إعداد أدلة التحويل ومعالجة الاعتراضات الشائعة.' },
        { title: 'ربط الـ CRM والإعلانات', description: 'توصيل الحملات الإعلانية ونظام الـ CRM والدردشة الفورية.' },
        { title: 'التنفيذ الفوري', description: 'الاستجابة خلال دقائق على مدار الساعة.' },
        { title: 'تحسين التحويل', description: 'رفع نسب الإغلاق اعتماداً على النتائج الحية.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'إتقان السوق الإقليمي', description: 'فرق مبيعات متقنة للعمل في أسواق مصر والخليج.' },
        { title: 'فرق موجهة بالأداء', description: 'تركيز مباشر على معدل التحويل ورضا العميل والإغلاق.' },
        { title: 'خبرة قيادية 8+ سنوات', description: 'عمليات بيع واردة وصادرة مبنية لتنمية الإيرادات.' },
      ],
    },
    ctaSection: {
      headline: 'توقف عن ترك العملاء المهتمين يبردون.',
      description: 'حوّل حركة الزيارات التسويقية إلى صفقات مغلقة.',
      buttonText: 'وسّع محرك مبيعاتك الرقمية',
    },
  },
  '/services/back-office-bpo': {
    title: 'عمليات المكاتب الخلفية والـ BPO | إنسورس',
    name: 'عمليات المكاتب الخلفية BPO',
    breadcrumb: 'الخدمات / 07',
    hero: {
      headline: 'أنهِ الاختناقات الإدارية وحسّن التكاليف التشغيلية.',
      description:
        'معالجة بيانات عالية الدقة، وتحقق من المستندات، وإدارة كتالوجات المنتجات، ودعم إداري متكامل.',
      ctaText: 'فوّض مهام المكاتب الخلفية',
    },
    frictionPoint: {
      headline: 'هل يبطئ تراكم الأعمال الإدارية نموك الأساسي؟',
      description:
        'مهام إدخال البيانات والفواتير ومراجعة المستندات المتكررة تستنزف وقت فرقك الأساسية عالية التكلفة.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية للمكاتب الخلفية BPO',
      subtitle: 'تنفيذ الأعمال المتكررة بدقة وسرعة ورقابة جودة صارمة.',
      items: [
        { title: 'إدخال البيانات والتحقق منها', description: 'رقمنة السجلات وتنظيف قواعد بيانات الـ CRM على نطاق واسع.' },
        { title: 'معالجة المستندات', description: 'التحقق الملتزم من الهويات والمستندات الطبية والقانونية والمالية.' },
        { title: 'الإدارة المالية والمطالبات', description: 'معالجة الفواتير والإيصالات والمطالبات الأساسية.' },
        { title: 'إدارة الكتالوجات والمخزون', description: 'تحديث بيانات المنتجات والأسعار والمخزون للتجارة الإلكترونية.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'توثيق مسارات العمل', description: 'حصر الإجراءات والأدوات ومتطلبات الامتثال.' },
        { title: 'إعداد الأمان والجودة', description: 'تطبيق ضوابط حماية البيانات والمراجعة متعددة المستويات.' },
        { title: 'التنفيذ بالدفعات', description: 'تشغيل فرق معالجة مدربة على وتيرة إنتاج واضحة.' },
        { title: 'تقارير SLA', description: 'متابعة حجم الإنجاز ونسبة الأخطاء وزمن التسليم.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'قوة عاملة قابلة للتوسع', description: 'أكثر من 200 متخصص جاهزين لإنهاء الأعمال المتراكمة.' },
        { title: '4 مراكز تشغيلية', description: 'مواقع عمل عالية الكفاءة بضوابط مؤسسية صارمة.' },
        { title: 'صفر أعباء إدارية', description: 'المشرفون ومدققو الجودة ومديرو التشغيل مشمولون بالكامل.' },
      ],
    },
    ctaSection: {
      headline: 'أنهِ تراكم مهامك الإدارية اليوم.',
      description: 'نظّم العمليات الخلفية واخفض التكاليف التشغيلية.',
      buttonText: 'احصل على عرض BPO مخصص',
    },
  },
  '/services/social-media-brand-care': {
    title: 'إدارة التواصل الاجتماعي ورعاية العلامة التجارية | إنسورس',
    name: 'إدارة التواصل الاجتماعي والعلامة',
    breadcrumb: 'الخدمات / 08',
    hero: {
      headline: 'احمِ سمعة علامتك وتفاعل مع جمهورك على مدار الساعة.',
      description:
        'إشراف متواصل 24/7، والرد على الرسائل المباشرة، وإدارة التفاعل، والتعامل الفوري مع الأزمات.',
      ctaText: 'احمِ سمعتك على المنصات',
    },
    frictionPoint: {
      headline: 'تعليق واحد مهمل قد يضر بصورة علامتك التجارية.',
      description:
        'الرسائل غير المجابة والرسائل العشوائية والتعليقات السلبية على الإعلانات الممولة تضر بالسمعة وتخفض عائد الإعلانات.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية لرعاية العلامة التجارية',
      subtitle: 'نحمي علامتك ونحول منصات التواصل إلى قنوات دعم سريعة الاستجابة.',
      items: [
        { title: 'إشراف ومراقبة 24/7', description: 'تغطية شاملة لإنستغرام وفيسبوك ولينكدإن وإكس وتيك توك.' },
        { title: 'خدمة العملاء عبر المنصات', description: 'تحويل الشكاوى العامة إلى تذاكر محلولة بأسلوب احترافي.' },
        { title: 'تصعيد وإدارة الأزمات', description: 'رصد المخاطر مبكراً وتطبيق بروتوكولات تصعيد واضحة.' },
        { title: 'حماية الإعلانات ومنع الاحتيال', description: 'إزالة الروابط الوهمية والمحتوى المسيء بشكل مستمر.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'تدقيق نبرة العلامة', description: 'مواءمة الأسلوب وقوالب الردود وبروتوكولات التعامل.' },
        { title: 'ربط المنصات', description: 'جمع القنوات في منصة إدارة موحدة.' },
        { title: 'المراقبة الحية', description: 'تغطية مستمرة سريعة الاستجابة على مدار الساعة.' },
        { title: 'تقارير الانطباع العام', description: 'رصد نقاط الشكوى المتكررة وكفاءة سرعة الرد.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'إدراك اللهجات الإقليمية', description: 'متخصصون في اللهجات العربية واللغة الإنجليزية.' },
        { title: 'خلفية خدمة عملاء قوية', description: 'تطبيق معايير SLA الصارمة على منصات التواصل.' },
        { title: 'خبرة تواصل تتجاوز 8 سنوات', description: 'كفاءة موثوقة عبر القنوات الرقمية المتعددة.' },
      ],
    },
    ctaSection: {
      headline: 'ابنِ مجتمعاً رقمياً نشطاً ومحمياً.',
      description: 'اجعل كل قناة تواصل واجهة آمنة وسريعة الاستجابة لعلامتك.',
      buttonText: 'اطلب تغطية رعاية المنصات',
    },
  },
  '/services/business-strategy-analytics': {
    title: 'استراتيجيات الأعمال والتحليلات | إنسورس',
    name: 'استراتيجيات الأعمال والتحليلات',
    breadcrumb: 'الخدمات / 09',
    hero: {
      headline: 'حوّل البيانات التشغيلية الخام إلى قرارات تنفيذية.',
      description:
        'لوحات ذكاء أعمال مخصصة، وتدقيق أداء، وتحليل رحلة العميل، واستراتيجيات توسع للشركات النامية.',
      ctaText: 'احجز تدقيق الاستراتيجية والتحليلات',
    },
    frictionPoint: {
      headline: 'هل تتخذ قرارات مصيرية دون رؤية واضحة للأرقام؟',
      description:
        'المؤشرات المنفصلة تخفي تكلفة الاستحواذ الحقيقية CAC، ونقاط الاختناق، والقيمة الدائمة للعميل.',
    },
    solutionsGrid: {
      headline: 'خدماتنا الأساسية للاستراتيجية والتحليلات',
      subtitle: 'حوّل البيانات المبعثرة إلى لوحات قرار وخرائط نمو واضحة.',
      items: [
        { title: 'لوحات ذكاء الأعمال التنفيذية', description: 'تقارير Power BI وTableau وLooker موحدة عبر أنظمتك.' },
        { title: 'التدقيق التشغيلي', description: 'كشف أوجه القصور، وهدر التكاليف، واختناقات الـ SLA.' },
        { title: 'تحليلات رحلة العميل والرضا', description: 'قياس التناقص، ومؤشرات الرضا، والقيمة الدائمة للعميل.' },
        { title: 'استراتيجيات التوسع GTM', description: 'خرائط العميل المثالي والتوسع في أسواق الخليج المدعومة بالبيانات.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'تدقيق البيانات', description: 'تقييم الأنظمة الحالية وهيكلية البيانات ودقتها.' },
        { title: 'بناء اللوحات', description: 'تصميم تقارير حية مخصصة لمؤشرات الأداء الرئيسية.' },
        { title: 'الربط اللحظي', description: 'توصيل قواعد البيانات وخطوط المبيعات وطوابير الدعم.' },
        { title: 'المراجعة التنفيذية', description: 'ترجمة الرؤى الرقمية إلى خطوات تشغيلية عملية.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'قيادة تشغيلية فعلية', description: 'مبنية على يد قادة يديرون عمليات واسعة النطاق.' },
        { title: 'بنية مجربة', description: 'أكثر من 8 سنوات من التحسين المعتمد على البيانات.' },
        { title: 'حلول مؤسسية مخصصة', description: 'مصممة خصيصاً لمتطلبات التوسع في مصر والخليج.' },
      ],
    },
    ctaSection: {
      headline: 'احصل على رؤية كاملة لعملياتك.',
      description: 'ابنِ الأساس البياني الدقيق لنمو مؤسسي ذكي.',
      buttonText: 'حدّد موعد استشارتك الاستراتيجية',
    },
  },
  '/industries/healthcare-medical-aesthetics': {
    title: 'الرعاية الصحية وعيادات التجميل | إنسورس',
    name: 'الرعاية الصحية وعيادات التجميل',
    breadcrumb: 'القطاعات / 01',
    hero: {
      headline: 'حوّل استفسارات المرضى إلى مواعيد مؤكدة.',
      description:
        'تنسيق سلس للمرضى، وحجز فوري، وبرامج متابعة تحافظ على امتلاء جداول العيادات.',
      ctaText: 'تحدث مع خبير تشغيل طبي',
    },
    frictionPoint: {
      headline: 'هل تخسر عيادتك مرضى بسبب بطء الاستجابة؟',
      description:
        'المرضى يتخذون قرار الحجز سريعاً بينما ينشغل طاقم الاستقبال برعاية المراجعين والفواتير وتنظيم الدخول.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'نموذج تشغيلي مخصص لطبيعة المرضى وأنظمة الحجز والالتزام الطبي.',
      items: [
        { title: 'الحجز الوارد متعدد القنوات', description: 'استلام استفسارات واتساب وإنستغرام وفيسبوك والموقع والهاتف وتثبيتها مباشرة في تقويم العيادة.' },
        { title: 'الاستبقاء واستدعاء المتابعة', description: 'متابعة منظمة لمواعيد الفحص الدوري وجلسات المتابعة وتنظيف الأسنان.' },
        { title: 'رعاية طلبات العلاجات المميزة', description: 'تثقيف وتحويل استفسارات الزراعة والابتسامات والليزر والحقن التجميلي.' },
        { title: 'رعاية ما بعد العلاج', description: 'اتصالات اطمئنان بعد الزيارة وجمع التقييمات لتعزيز سمعة العيادة.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'فهم شريحة المرضى وسير العمل والأهداف التجارية.' },
        { title: 'التصميم', description: 'بناء نصوص التواصل ومعايير الـ SLA ومسارات التصعيد.' },
        { title: 'التفعيل', description: 'إطلاق فريق مخصص مدرب على المصطلحات الطبية.' },
        { title: 'التحسين', description: 'مراجعة الأداء الحي وتقليل نسبة عدم الحضور باستمرار.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'خبرة مثبتة في الأسنان والجلدية', description: 'تشغيل فعلي لعمليات الحجز لعلامات التجميل الطبية دون فقدان أي استفسار.' },
        { title: 'دعم مرضى ثنائي اللغة', description: 'تواصل متعاطف واحترافي بالعربية الإقليمية والإنجليزية.' },
        { title: 'خبرة تشغيلية تتجاوز 8 سنوات', description: 'أدلة عمل ناضجة للحجز والاستبقاء ورضا المرضى.' },
      ],
    },
    ctaSection: {
      headline: 'لا تفوّت حجز مريض آخر.',
      description: 'تحدث مع إنسورس حول خطة تشغيل مخصصة لعيادتك أو مجموعتك الطبية.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/medtech-digital-health': {
    title: 'التقنية الطبية والصحة الرقمية | إنسورس',
    name: 'التقنية الطبية والصحة الرقمية',
    breadcrumb: 'القطاعات / 02',
    hero: {
      headline: 'ادعم تقنيات الرعاية الحرجة بتشغيل احتياطي 24/7.',
      description:
        'دعم يضع الامتثال أولاً، وتأهيل المرضى، وتوجيه الطوارئ لتقنيات الرعاية الصحية الحساسة.',
      ctaText: 'تحدث مع خبير تشغيل طبي',
    },
    frictionPoint: {
      headline: 'عندما تتعطل تقنية الرعاية، كل ثانية تصنع فرقاً.',
      description:
        'منصات مراقبة المرضى عن بعد وأجهزة الإنذار الطبي تتطلب دعماً فنياً متفرغاً على مدار الساعة بضوابط بيانات صارمة.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'نموذج تشغيلي مصمم لتجربة المريض وحماية البيانات الطبية.',
      items: [
        { title: 'دعم مراقبة المرضى عن بعد RPM', description: 'تفعيل استباقي، وإعداد الأجهزة، وتواصل يدعم التزام المريض بالعلاج.' },
        { title: 'توجيه استجابة الإنذار الطبي', description: 'مراقبة على مدار الساعة طوال العام وتوجيه فوري لجهات الاستجابة.' },
        { title: 'مكتب مساعدة عالي الحساسية', description: 'دعم مخصص للأجهزة الطبية وتطبيقات الصحة والبوابات السحابية.' },
        { title: 'عمليات متوافقة مع الامتثال', description: 'تطبيق ضوابط حماية البيانات الطبية عبر مواقعنا التشغيلية الأربعة.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'دراسة مسارات الرعاية والأجهزة ومتطلبات الامتثال.' },
        { title: 'التصميم', description: 'إعداد نصوص الطوارئ ومستويات الـ SLA والتصعيد الطبي.' },
        { title: 'التفعيل', description: 'إطلاق فريق معتمد ومدرب على الأجهزة.' },
        { title: 'التحسين', description: 'تدقيق دوري لزمن الاستجابة وجودة التعامل.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'تشغيل فعلي لأنظمة RPM والطوارئ', description: 'خبرة مباشرة في دعم منصات المراقبة عن بعد والإنذار الطبي.' },
        { title: 'بنية احتياطية 24/7', description: 'استمرارية متعددة المواقع لضمان عدم انقطاع دعم المرضى.' },
        { title: 'فرق منتقاة ومتعاطفة', description: 'أخصائيون مدربون على إدارة المواقف الحرجة بهدوء ودقة.' },
      ],
    },
    ctaSection: {
      headline: 'احمِ مرضاك بدعم آمن على مدار الساعة.',
      description: 'تحدث مع إنسورس حول خطة تشغيل مخصصة لمنصتك الصحية.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/telecom-contact-centers': {
    title: 'الاتصالات ومراكز الاتصال | إنسورس',
    name: 'الاتصالات ومراكز الاتصال',
    breadcrumb: 'القطاعات / 03',
    hero: {
      headline: 'اتصالات واردة وصادرة بمستوى المؤسسات الكبرى.',
      description:
        'وسّع طاقة استقبال المكالمات، وأدر فترات الذروة، وحافظ على الالتزام بمستويات الخدمة.',
      ctaText: 'ابنِ خط عملياتك',
    },
    frictionPoint: {
      headline: 'لا تدع ذروات المكالمات تضر برضا عملائك.',
      description:
        'أوقات الذروة والانقطاعات والمواسم تتطلب طاقة تشغيلية مرنة دون مكالمات فائتة.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'بنية تشغيلية مرنة لاستيعاب الأحجام الكبيرة والحفاظ على معايير SLA.',
      items: [
        { title: 'توجيه الأحجام الكبيرة الواردة', description: 'إدارة الطوابير الضخمة ورفع الحل من الاتصال الأول وتوجيه التصعيد بدقة.' },
        { title: 'دعم الفائض وخارج أوقات العمل', description: 'استيعاب ذروات الاتصال والمناوبات الليلية دون أي فاقد.' },
        { title: 'مراكز تواصل مؤسسية مخصصة', description: 'مكاتب مساعدة وتوجيه وتنسيق مخصصة لبيئة عملك.' },
        { title: 'إدارة التذاكر متعددة القنوات', description: 'توثيق ومعالجة الطلبات عبر الويب والجوال والهاتف والرسائل.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحليل أنماط الأحجام ومسارات التصعيد والأهداف.' },
        { title: 'التصميم', description: 'بناء نصوص الرد والـ SLA والربط التقني.' },
        { title: 'التفعيل', description: 'تشغيل فريق مدرب وجاهز لاستيعاب الطوابير.' },
        { title: 'التحسين', description: 'مراقبة لحظية وتحسين مستمر لزمن المعالجة.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: '4 مراكز إقليمية', description: 'تكرار تشغيلي يحمي استمرارية الخدمة واستقرارها.' },
        { title: '200+ متخصص متمكن', description: 'سعة سريعة لمواجهة الارتفاعات المفاجئة في حجم المكالمات.' },
        { title: '8+ سنوات قيادة CX', description: 'مسارات اتصال ونصوص وأنظمة جودة مجربة.' },
      ],
    },
    ctaSection: {
      headline: 'وسّع طاقة اتصالاتك فوراً.',
      description: 'تحدث مع إنسورس حول خطة تشغيل مخصصة لقطاع الاتصالات.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/b2b-tech-software': {
    title: 'تقنية الأعمال والبرمجيات | إنسورس',
    name: 'تقنية الأعمال والبرمجيات',
    breadcrumb: 'القطاعات / 04',
    hero: {
      headline: 'املأ خط مبيعاتك بمشتري B2B مؤهلين.',
      description:
        'تطوير فرص مبيعات مؤهلة بمعيار BANT لشركات التقنية المتوسعة في مصر ودول الخليج.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'هل يستنزف البحث البارد طاقة فريق المبيعات التقني لديك؟',
      description:
        'صفقات التقنية المعقدة تتطلب بحثاً دقيقاً ومتابعة متعددة القنوات وبيانات موثقة.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'منظومة مبيعات خارجية مبنية حول دورات الشراء التقنية.',
      items: [
        { title: 'رسم خرائط الحسابات والعميل المثالي', description: 'استهداف المؤسسات الأعلى ملاءمة وقدرة على شراء حلولك.' },
        { title: 'تحديد أصحاب القرار التقنيين', description: 'التحقق من بيانات الـ CEO والـ CIO والـ CTO والـ COO مباشرة.' },
        { title: 'حملات تواصل متعددة القنوات', description: 'تنسيق لينكدإن والبريد المستهدف ومكالمات المتابعة الدافئة.' },
        { title: 'جداول اجتماعات مؤهلة BANT', description: 'تسليم مواعيد موثقة الميزانية والصلاحية والاحتياج والتوقيت.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحديد شرائح السوق والرسائل القيمية.' },
        { title: 'التصميم', description: 'بناء التسلسلات ونصوص الاعتراضات وربط الـ CRM.' },
        { title: 'التفعيل', description: 'إطلاق فريق SDR تقني مخصص.' },
        { title: 'التحسين', description: 'اختبار الرسائل ومضاعفة معدل الحجز المؤهل.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'فهم عميق للأسواق الإقليمية', description: 'تغطية لأصحاب القرار في السعودية والإمارات ومصر والخليج.' },
        { title: 'باقات تشغيل مخصصة', description: 'باقات مرنة تُصمَّم وتُفصَّل وفق احتياجات وأهداف شركتك خلال جلسة عمل مباشرة.' },
        { title: 'صفر اجتماعات سطحية', description: 'لا يُحجز على تقويمك إلا أصحاب المصلحة ذوو النية الجادة.' },
      ],
    },
    ctaSection: {
      headline: 'سرّع دورة مبيعاتك المؤسسية.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لشركتك التقنية.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/saas': {
    title: 'منصات SaaS | إنسورس',
    name: 'منصات SaaS',
    breadcrumb: 'القطاعات / 05',
    hero: {
      headline: 'اخفض تكلفة الاستحواذ وضاعف الإيراد المتكرر السنوي ARR.',
      description:
        'تطوير مبيعات خارجي يحجز عروضاً توضيحية مع شركات عالية القيمة الدائمة LTV.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'المنافسة مزدحمة. كيف ستبرز منصتك في السوق؟',
      description:
        'الاعتماد على التسويق الوارد وحده أصبح باهظ التكلفة ويجلب غالباً حسابات تجربة مجانية غير جادة.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'محرك نمو يستهدف العقود السنوية متعددة المستخدمين.',
      items: [
        { title: 'استهداف الحسابات عالية القيمة', description: 'التركيز على الشركات القادرة على شراء تراخيص مؤسسية متعددة المقاعد.' },
        { title: 'عروض توضيحية خارجية منظمة', description: 'توليد طلب عالي النية عبر لينكدإن والبريد الخارجي الدافئ.' },
        { title: 'مكالمات تأهيل SDR', description: 'التحقق من المشتري الفعلي والمشروع القائم قبل حجز العرض.' },
        { title: 'تكامل أدوات SaaS', description: 'ربط مباشر مع HubSpot وSalesforce وOutreach وCalendly.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحديد المعايير التقنية وحجم الفرق المستهدفة.' },
        { title: 'التصميم', description: 'صياغة رسائل القيمة وتهيئة القنوات والـ CRM.' },
        { title: 'التفعيل', description: 'انطلاق فريق متخصص في مبيعات البرمجيات السحابية.' },
        { title: 'التحسين', description: 'متابعة نسب التحويل من عرض توضيحي إلى صفقة مغلقة.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'باقات اشتراك واضحة', description: 'باقات البداية والنمو والمؤسسات بمرونة شهرية.' },
        { title: 'انتشار في أسواق الخليج', description: 'سياق أعمال محلي في مصر والسعودية والإمارات.' },
        { title: 'جاهزية تشغيلية فورية', description: 'متخصصو SaaS مدربون دون أشهر من انتظار التوظيف.' },
      ],
    },
    ctaSection: {
      headline: 'حقق نمواً مستقراً في الإيرادات المتكررة ARR.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لمنصتك السحابية.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/erp-systems': {
    title: 'أنظمة تخطيط الموارد ERP | إنسورس',
    name: 'أنظمة تخطيط الموارد ERP',
    breadcrumb: 'القطاعات / 06',
    hero: {
      headline: 'تواصل مباشرة مع المدراء الماليين والمدراء التنفيذيين.',
      description:
        'اجتماعات استشارية مؤهلة لمزودي أنظمة ERP في دورات البيع المؤسسية المعقدة.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'لا يمكنك بيع نظام ERP مؤسسي بنص اتصال نمطي.',
      description:
        'مشترو المؤسسات يتفاعلون مع الفهم التشغيلي الدقيق لتحدياتهم لا مع الرسائل العامة.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'تواصل استشاري يخاطب تعقيد العمليات المالية وسلاسل التوريد.',
      items: [
        { title: 'رسم شبكة أصحاب القرار التنفيذيين', description: 'تحديد كافة المشاركين في قرار شراء برمجيات المؤسسات.' },
        { title: 'رسائل مخصصة لنقاط الألم', description: 'ربط قيمة الـ ERP بمشاكل المخزون وتشتت البيانات وتعدد الفروع.' },
        { title: 'تأهيل BANT صارم', description: 'تأكيد الميزانية والصلاحية والاحتياج وتوقيت التغيير.' },
        { title: 'ملخصات استخباراتية لكل اجتماع', description: 'توفير معلومات النظام الحالي والتحديات والجدول الزمني قبل المكالمة.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'حصر القطاعات المستهدفة وأحجام الشركات المناسبة.' },
        { title: 'التصميم', description: 'صياغة رسائل مالية وتشغيلية دقيقة للقيادات.' },
        { title: 'التفعيل', description: 'تخصيص فريق استشاري لجدولة الاجتماعات.' },
        { title: 'التحسين', description: 'مراجعة جودة الفرص وتطوير الاستهداف باستمرار.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'فريق مبيعات استشاري', description: 'محاورات احترافية مع قيادات الشركات ذات الخبرة.' },
        { title: 'أدلة عمل للمبيعات الطويلة', description: 'مصممة لدورات الشراء المؤسسية المعقدة.' },
        { title: 'خبرة إقليمية عميقة', description: 'معرفة بآليات المشتريات في مصر ودول الخليج.' },
      ],
    },
    ctaSection: {
      headline: 'املأ خط مبيعاتك بحسابات مؤسسية عالية القيمة.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لحلول ERP.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/ai-cloud-services': {
    title: 'خدمات الذكاء الاصطناعي والسحابة | إنسورس',
    name: 'خدمات الذكاء الاصطناعي والسحابة',
    breadcrumb: 'القطاعات / 07',
    hero: {
      headline: 'ترجم التقنيات المعقدة إلى عقود مؤسسية عالية القيمة.',
      description:
        'التقِ بقادة الشركات المستعدين لدمج حلول الذكاء الاصطناعي والبنية السحابية.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'هل تضيع القيمة التجارية لحلولك وسط المصطلحات التقنية؟',
      description:
        'المشتري يحتاج إلى دراسة جدوى واضحة، ويجب أن تمتلك شركته النضج التقني والميزانية للتبني.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'تأهيل حسابات جاهزة تقنياً ومالياً لمشاريع السحابة والذكاء الاصطناعي.',
      items: [
        { title: 'قياس النضج الرقمي للحسابات', description: 'رصد المؤسسات التي تمتلك الأساس اللازم لاعتماد الذكاء الاصطناعي والسحابة.' },
        { title: 'صياغة رسائل القيمة التجارية', description: 'ترجمة القدرات التقنية إلى عائد استثمار وكفاءة وأمان بيانات.' },
        { title: 'تواصل متعدد القنوات', description: 'الوصول إلى قادة الابتكار والتقنية عبر البريد ولينكدإن والمكالمات.' },
        { title: 'تأهيل المواعيد بمعيار BANT', description: 'حفظ وقت مهندسي المبيعات للحسابات ذات الميزانيات النشطة.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحديد مؤشرات النضج التقني في السوق المستهدف.' },
        { title: 'التصميم', description: 'بناء قصص القيمة التشغيلية وتدفقات التواصل.' },
        { title: 'التفعيل', description: 'إطلاق فريق مبيعات متمكن في مفاهيم التقنية الحديثة.' },
        { title: 'التحسين', description: 'ضبط الاستهداف وفق نتائج الاجتماعات الفعلية.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'فرق متمكنة تقنياً', description: 'أخصائيون يجيدون مناقشة الترحيل السحابي والذكاء الاصطناعي والتكاملات.' },
        { title: 'حضور إقليمي قوي', description: 'وصول مباشر إلى أسواق التقنية المتسارعة في الخليج.' },
        { title: 'بيانات مدققة يدوياً', description: 'جهات اتصال نظيفة تحمي سمعة نطاق شركتك.' },
      ],
    },
    ctaSection: {
      headline: 'تواصل مع مشتري التقنية ذوي النية الجادة.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لخدمات السحابة والذكاء الاصطناعي.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/cybersecurity-agencies': {
    title: 'شركات الأمن السيبراني | إنسورس',
    name: 'شركات الأمن السيبراني',
    breadcrumb: 'القطاعات / 08',
    hero: {
      headline: 'تواصل مع صناع القرار في أمن المعلومات.',
      description:
        'استشارات مؤهلة مع رؤساء أمن المعلومات CISO ومدراء تقنية المعلومات الباحثين عن حماية متقدمة.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'في الأمن السيبراني، الثقة هي الأساس الأول.',
      description:
        'التواصل العشوائي أو الملح يضر بمصداقيتك وسمعة نطاقك البريدي أمام قيادات الأمن.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'نهج تواصلي منضبط يحترم خصوصية البيانات ومعايير الامتثال.',
      items: [
        { title: 'استهداف قادة الأمن وتقنية المعلومات', description: 'قوائم مدققة لمدراء أمن المعلومات والبنية التحتية.' },
        { title: 'حملات تواصل احترافية هادئة', description: 'رسائل استشارية تركز على الامتثال وإدارة المخاطر وحماية الأعمال.' },
        { title: 'متابعة تراعي سياسات الخصوصية', description: 'تنسيق البريد ولينكدإن والمكالمات الدافئة وفق سياسات بيانات صارمة.' },
        { title: 'مواعيد مؤهلة بمعيار BANT', description: 'اجتماعات بميزانية وصلاحية واحتياج أمني قائم.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحديد القطاعات المنظمة واحتياجاتها الأمنية.' },
        { title: 'التصميم', description: 'صياغة رسائل امتثال ومخاطر دقيقة غير ترويجية.' },
        { title: 'التفعيل', description: 'تشغيل فريق متدرب على مخاطبة المؤسسات الحساسة.' },
        { title: 'التحسين', description: 'مراقبة التفاعل وتحسين نسبة القبول التنفيذي.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'ممارسات بيانات آمنة', description: 'بيانات متوافقة مع توقعات الخصوصية والأمان الإقليمية.' },
        { title: 'خبرة مبيعات للمؤسسات الحساسة', description: 'فرق مؤهلة للتعامل مع البنوك والجهات المنظمة.' },
        { title: 'سياسة منع الفرص الضعيفة', description: 'تأهيل صارم يحمي وقت فريقك الهندسي وسمعة شركتك.' },
      ],
    },
    ctaSection: {
      headline: 'ابنِ خط مبيعات نخبوي لخدمات الأمن السيبراني.',
      description: 'تحدث مع إنسورس حول خطة تواصل آمنة ومخصصة لسوقك.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/it-consulting': {
    title: 'استشارات تقنية المعلومات | إنسورس',
    name: 'استشارات تقنية المعلومات',
    breadcrumb: 'القطاعات / 09',
    hero: {
      headline: 'تواصل مع مؤسسات تستعد لتحديث أنظمتها والتحول الرقمي.',
      description:
        'احجز لقاءات استشارية مع قيادات الأعمال الباحثة عن شركاء تنفيذ استراتيجيين.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'الخدمات الاستشارية تتطلب حواراً مهنياً رفيع المستوى.',
      description:
        'الاستشارات ذات القيمة العالية لا تُباع بنصوص آلية أو رسائل تسويقية سطحية.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'ربط شركاء الاستشارات بمشاريع التحديث الجارية في المنطقة.',
      items: [
        { title: 'رسم خرائط المؤسسات المستهدفة', description: 'تحديد الشركات التي تدير أنظمة قديمة أو تمر بمراحل تحول رقمي.' },
        { title: 'رسائل استشارية موجهة بالنتائج', description: 'تواصل مخصص يركز على العائد، وخفض التكلفة، وسرعة التنفيذ.' },
        { title: 'تواصل مع عدة أصحاب مصلحة', description: 'إشراك أكثر من صانع قرار داخل المؤسسة المستهدفة.' },
        { title: 'حجز لقاءات تنفيذية مؤكدة', description: 'مشترون بميزانية استشارية وجدول زمني واضح.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحديد القطاعات ومجالات الاستشارة الأعلى طلباً.' },
        { title: 'التصميم', description: 'بناء الرسائل الاستشارية ونماذج التأهيل.' },
        { title: 'التفعيل', description: 'تشغيل فريق متمرس في محاورة قادة التقنية.' },
        { title: 'التحسين', description: 'متابعة التقدم وتحويل الحوارات إلى طلبات عروض RFP.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'مطورو أعمال محترفون', description: 'محادثات مهنية رصينة مع كبار قادة التقنية.' },
        { title: 'نموذج اشتراك متوقع', description: 'توسيع الاستحواذ بما يتناسب مع الطاقة الاستشارية المتاحة.' },
        { title: 'خبرة في سوق الخليج', description: 'استهداف مباشر للطلب المؤسسي في السعودية والإمارات ومصر.' },
      ],
    },
    ctaSection: {
      headline: 'أبرم عقود استشارات تقنية عالية القيمة.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لممارستك الاستشارية.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/fintech': {
    title: 'التقنية المالية FinTech | إنسورس',
    name: 'التقنية المالية FinTech',
    breadcrumb: 'القطاعات / 10',
    hero: {
      headline: 'استقطب مزيداً من حسابات المؤسسات لمنصتك المالية.',
      description:
        'نمو موجه يصل إلى قيادات الإدارات المالية والمصرفية في المنطقة.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'مبيعات التقنية المالية تتطلب الدقة والامتثال والثقة.',
      description:
        'المدراء الماليون يطلبون جدوى أعمال واضحة، وأماناً عالياً، وتأهيلاً مسبقاً منضبطاً.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'استقطاب B2B يضع الامتثال والوضوح المالي في المقدمة.',
      items: [
        { title: 'تحديد القيادات المالية C-Suite', description: 'التحقق من المدراء الماليين ورؤساء الخزينة ومسؤولي الامتثال.' },
        { title: 'تواصل قائم على القيمة والامتثال', description: 'التركيز على خفض الرسوم وتسريع التسويات وحماية المعاملات.' },
        { title: 'أنظمة تأهيل SDR متقدمة', description: 'التحقق من حجم المعاملات وجاهزية التكامل التقني.' },
        { title: 'تكامل مباشر مع الـ CRM', description: 'مزامنة سجلات الامتثال ومتابعة المبيعات بدقة.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحديد القطاعات المالية والشرائح المستهدفة.' },
        { title: 'التصميم', description: 'إعداد نصوص متوافقة مع اللوائح ومؤشرات العائد.' },
        { title: 'التفعيل', description: 'إطلاق فريق مدرب على المصطلحات المالية والمصرفية.' },
        { title: 'التحسين', description: 'تطوير معدلات الحجز مع المؤسسات المالية.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'ثقافة أمن البيانات', description: 'سرية تامة وحماية للبيانات في كافة مراحل المبيعات.' },
        { title: 'باقات مرنة', description: 'مستويات اشتراك متوقعة تنمو مع أهداف الإيرادات.' },
        { title: 'وصول إلى مراكز المال الخليجية', description: 'انتشار في أسواق السعودية ومصر والإمارات.' },
      ],
    },
    ctaSection: {
      headline: 'وسّع مبيعات منصتك المالية للشركات.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لقطاع FinTech.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/logistics-technology': {
    title: 'تقنيات النقل واللوجستيات | إنسورس',
    name: 'تقنيات النقل واللوجستيات',
    breadcrumb: 'القطاعات / 11',
    hero: {
      headline: 'احجز مزيداً من العروض مع مشغلي سلاسل الإمداد الكبار.',
      description:
        'ضع برمجيات اللوجستيات، والتوصيل للميل الأخير، وإدارة المستودعات أمام قادة التشغيل.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'مدراء التشغيل لا يملكون وقتاً للعروض التسويقية الإنشائية.',
      description:
        'يجب أن يعالج التواصل فوراً تكاليف الوقود والتوزيع وتخطيط المسارات ودقة التسليم.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'تواصل مباشر بلغة مدراء الأساطيل والمستودعات.',
      items: [
        { title: 'استهداف قادة التشغيل وسلاسل الإمداد', description: 'بيانات موثقة لمدراء الأساطيل وسلاسل التوريد والنقل.' },
        { title: 'كتابة رسائل بعوائد تشغيلية ملموسة', description: 'التركيز على توفير الوقود وكفاءة المسارات وسرعة التوصيل.' },
        { title: 'متابعة متعددة القنوات', description: 'تنسيق البريد ولينكدإن والمكالمات والواتساب.' },
        { title: 'مواعيد مؤهلة بمعيار BANT', description: 'مشترون لديهم تحديات تشغيلية قائمة وميزانية اعتماد.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحليل أحجام الأساطيل والمستودعات في السوق.' },
        { title: 'التصميم', description: 'صياغة رسائل ترتبط بأرقام التشغيل اليومية.' },
        { title: 'التفعيل', description: 'تشغيل فريق متفهم لأولويات قطاع النقل.' },
        { title: 'التحسين', description: 'رفع نسبة تحويل الحوارات إلى عروض حية.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'فهم أولويات سلاسل الإمداد', description: 'فرق مدربة على لغة التشغيل واللوجستيات.' },
        { title: 'تسعير اشتراك واضح', description: 'تكلفة استحواذ عملاء متوقعة ومضبوطة.' },
        { title: 'سياق إقليمي دقيق', description: 'استهداف مراكز النقل واللوجستيات في مصر والخليج.' },
      ],
    },
    ctaSection: {
      headline: 'سرّع مبيعات تقنيات اللوجستيات لديك.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لقطاع النقل وسلاسل الإمداد.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
  '/industries/software-development': {
    title: 'شركات تطوير البرمجيات | إنسورس',
    name: 'شركات تطوير البرمجيات',
    breadcrumb: 'القطاعات / 12',
    hero: {
      headline: 'فُز بمشاريع تطوير برمجيات طويلة الأجل وعالية القيمة.',
      description:
        'تواصل مع مدراء المنتجات والـ CTOs والمؤسسين الباحثين عن فرق تطوير هندسية محترفة.',
      ctaText: 'ابنِ خط مبيعاتك',
    },
    frictionPoint: {
      headline: 'هل تعاني شركتك البرمجية من تذبذب المشاريع؟',
      description:
        'الاعتماد على التوصيات الشخصية ومنصات العمل الحر يجعل تدفق المشاريع الكبرى غير مستقر.',
    },
    solutionsGrid: {
      headline: 'كيف تحل إنسورس هذا التحدي',
      subtitle: 'بناء تدفق مستمر من عقود التطوير والتكامل المؤسسية.',
      items: [
        { title: 'تحديد الـ CTOs ومدراء المنتجات', description: 'رصد الشركات الممولة والفرق التي تتوسع هندسياً.' },
        { title: 'صياغة عرض قيمة مخصص', description: 'تقديم شركتك كحل لتراكم المهام والتأخير ونقص الكفاءات.' },
        { title: 'تواصل استراتيجي متعدد القنوات', description: 'بناء الثقة عبر البريد المستهدف ولينكدإن والمكالمات.' },
        { title: 'فرص مشاريع مؤهلة بالكامل', description: 'متطلبات تقنية واضحة بميزانية وجدول إطلاق محدد.' },
      ],
    },
    methodSteps: {
      headline: 'كيف ننفذ ذلك',
      steps: [
        { title: 'الاستكشاف', description: 'تحديد الحزم التقنية المستهدفة ومواصفات المشاريع.' },
        { title: 'التصميم', description: 'تجهيز ملفات السوابق والرسائل الهندسية.' },
        { title: 'التفعيل', description: 'إطلاق فريق مبيعات يفهم بناء البرمجيات.' },
        { title: 'التحسين', description: 'تعزيز معدل التحويل إلى عروض فنية ومالية.' },
      ],
    },
    whyInsource: {
      headline: 'مصممة للأداء.\nوجاهزة للتوسع.',
      items: [
        { title: 'فرق مبيعات تفهم التقنية', description: 'أخصائيون متمكنون في الحديث عن الكفاءات الهندسية والتسليم.' },
        { title: 'باقات مصممة حسب الحاجة', description: 'نطاق تشغيلي وتجاري مخصص بالكامل يُحدَّد معك في جلسة تخصيص مباشرة.' },
        { title: 'مطابقة صارمة للمواصفات', description: 'لا يُحجز إلا العملاء المطابقون لحزمك التقنية وحجم مشاريعك.' },
      ],
    },
    ctaSection: {
      headline: 'أبرم مزيداً من عقود التطوير البرمجي.',
      description: 'تحدث مع إنسورس حول خطة نمو مخصصة لشركتك الهندسية.',
      buttonText: 'احجز جلسة استراتيجية',
    },
  },
};

export const AR_SEO: Record<string, LocalizedSeoEntry> = {
  '/': {
    title: 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات',
    description:
      'تبني إنسورس وتدير فرق تجربة العملاء، والدعم الفني، والمبيعات الخارجية، والتقنية عبر مصر ودول الخليج.',
    ogTitle: 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات',
    ogDescription:
      'فرق تشغيل مخصصة لتجربة العملاء الرقمية والمبيعات المؤهلة بمعيار BANT في مصر والخليج.',
  },
  '/services': {
    title: 'خدمات تجربة العملاء والنمو التجاري | إنسورس',
    description:
      'من خدمة العملاء والمبيعات الرقمية إلى الدعم الفني والتحليلات، 9 وحدات تشغيلية مصممة للأداء والتوسع.',
    ogTitle: 'خدمات تجربة العملاء والنمو التجاري | إنسورس',
    ogDescription: '9 وحدات تشغيل متخصصة لتجربة العملاء والمبيعات والدعم التقني.',
  },
  '/industries': {
    title: 'عمليات متخصصة حسب القطاع | إنسورس',
    description:
      'أطر تشغيلية وتجارب عملاء وأنظمة مبيعات مبنية لـ 12 قطاعاً سريع النمو في مصر ودول الخليج.',
    ogTitle: 'عمليات متخصصة حسب القطاع | إنسورس',
    ogDescription: 'أدلة تشغيل مخصصة عبر 12 قطاعاً في مصر ومنطقة الخليج.',
  },
  '/pricing': {
    title: 'الباقات ونماذج التعاقد | إنسورس',
    description:
      'باقات اشتراك شهرية واضحة لتوليد فرص المبيعات المؤهلة بمعيار BANT دون تكاليف توظيف داخلي.',
    ogTitle: 'الباقات ونماذج التعاقد | إنسورس',
    ogDescription: 'قارن باقات البداية والنمو والمؤسسات لاجتماعات المبيعات الشهرية.',
  },
  '/contact': {
    title: 'تواصل معنا | إنسورس',
    description:
      'تواصل مع فريق الهندسة التشغيلية في إنسورس بالقاهرة لتصميم فريق الدعم أو المبيعات المناسب لشركتك.',
    ogTitle: 'تواصل معنا | إنسورس',
    ogDescription: 'اطلب خطة تشغيل مخصصة لشركتك خلال 4 ساعات عمل.',
  },
  '/blog': {
    title: 'مدونة العمليات والنمو | إنسورس',
    description:
      'أدلة تشغيلية ومؤشرات أداء حقيقية في تجربة العملاء، والمبيعات الخارجية، وتوسع الأعمال في مصر والخليج.',
    ogTitle: 'مدونة العمليات والنمو | إنسورس',
    ogDescription: 'تقارير وأدلة ميدانية من فرق التشغيل في إنسورس.',
  },
};
