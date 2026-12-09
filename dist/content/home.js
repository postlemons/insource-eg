"use strict";
/**
 * ============================================================================
 * HOMEPAGE CONTENT (`/` and `/ar`)
 * ============================================================================
 * Sections are ordered top-to-bottom exactly as they appear on the Home page:
 *   01. HOME_HERO                — Full-screen hero banner & CTAs
 *   02. HOME_METRICS             — 4 staircase trust numbers (8+, 200+, 4, 100%)
 *   03. HOME_PILLARS             — The 4 interactive pillars after the hero
 *   04. HOME_INDUSTRIES          — 12 scrolling industry framework cards
 *   05. HOME_LEAD_GEN            — 7-stage Lead Gen Engine workflow
 *   06. HOME_QUALIFICATION_SLA   — Qualification Charter (Not a Lead vs. Qualified)
 *   07. HOME_ROADMAP             — 4-phase Implementation Roadmap
 *   08. HOME_ABOUT_TEASER        — Egypt-based operators About teaser above footer
 * ============================================================================
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.HOME_COMPANY_META = exports.HOME_ABOUT_TEASER = exports.HOME_ROADMAP = exports.HOME_QUALIFICATION_SLA = exports.HOME_LEAD_GEN = exports.HOME_INDUSTRIES = exports.HOME_PILLARS = exports.HOME_METRICS = exports.HOME_HERO = void 0;
/* ============================================================================
 * 01 // HERO SECTION
 * ============================================================================ */
exports.HOME_HERO = {
    en: {
        pageTitle: 'Insource | Customer Experience, Sales & Growth Operations',
        eyebrow: 'From World-Class Customer Care to High-Margin Sales Pipelines.',
        headline: 'WE BUILD THE OPERATIONS THAT FUEL YOUR SCALE.',
        description: 'Insource integrates Digital CX & Customer Care, Sales & Growth, and Strategy & Tech into a single, cohesive engine.',
        primaryCtaText: 'TALK TO AN OPERATIONS EXPERT',
        primaryCtaHref: '/contact',
        secondaryCtaText: 'Request a Custom Plan →',
        secondaryCtaHref: '/pricing',
        imageSrc: '/images/brand-hero.webp',
        imageAlt: 'Insource operations team',
        videoSrc: '/images/hero-video.webm',
        scrollAria: 'Scroll down to explore',
        scrollLabel: 'EXPLORE',
    },
    ar: {
        pageTitle: 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات',
        eyebrow: 'من خدمة عملاء احترافية إلى مبيعات B2B مستمرة.',
        headline: 'نبني فرق التشغيل التي تدفع نمو شركتك.',
        description: 'تدمج إنسورس تجربة وخدمة العملاء الرقمية، ومبيعات الشركات، والتقنية في وحدة تشغيل واحدة مترابطة.',
        primaryCtaText: 'تحدث مع خبير تشغيل',
        primaryCtaHref: '/ar/contact',
        secondaryCtaText: 'اطلب خطة مخصصة ←',
        secondaryCtaHref: '/ar/pricing',
        imageSrc: '/images/brand-hero.webp',
        imageAlt: 'فريق العمليات التشغيلية في إنسورس',
        videoSrc: '/images/hero-video.webm',
        scrollAria: 'انتقل للأسفل لاستكشاف المزيد',
        scrollLabel: 'استكشف',
    },
};
/* ============================================================================
 * 02 // TRUST METRICS BAR (4 Staircase Numbers + Synced in About Teaser)
 * ============================================================================ */
exports.HOME_METRICS = {
    en: {
        items: [
            {
                value: 8,
                suffix: '+',
                rawValue: '8+',
                label: 'Years of CX & Outbound Leadership',
                indexTag: '01 / LEADERSHIP',
            },
            {
                value: 200,
                suffix: '+',
                rawValue: '200+',
                label: 'Agents, SDRs & Tech Strategists',
                indexTag: '02 / TALENT',
            },
            {
                value: 4,
                suffix: '',
                rawValue: '4',
                label: 'Operational Sites Across Egypt & GCC',
                indexTag: '03 / SITES',
            },
            {
                value: 100,
                suffix: '%',
                rawValue: '100%',
                label: 'Enterprise Security Standards',
                indexTag: '04 / SECURITY',
            },
        ],
    },
    ar: {
        items: [
            {
                value: 8,
                suffix: '+',
                rawValue: '8+',
                label: 'سنوات خبرة في تجربة العملاء والمبيعات الخارجية',
                indexTag: '01 / الخبرة',
            },
            {
                value: 200,
                suffix: '+',
                rawValue: '200+',
                label: 'متخصصاً في الدعم والمبيعات والتقنية',
                indexTag: '02 / الفريق',
            },
            {
                value: 4,
                suffix: '',
                rawValue: '4',
                label: 'مراكز تشغيلية في مصر ودول الخليج',
                indexTag: '03 / المراكز',
            },
            {
                value: 100,
                suffix: '%',
                rawValue: '100%',
                label: 'معايير أمان البيانات المؤسسية',
                indexTag: '04 / الأمان',
            },
        ],
    },
};
/* ============================================================================
 * 03 // THE 4 PILLARS AFTER THE HERO ("Built for Operational Scale")
 * Edit titles, descriptions, links, and left/right showcase images right here!
 * ============================================================================ */
exports.HOME_PILLARS = {
    en: {
        eyebrow: 'SERVICES',
        headline: 'Built for Operational Scale',
        description: 'From omnichannel customer care to structured B2B outbound outreach, deploy dedicated teams from Egypt aligned to your tools and KPIs.',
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
                description: 'Bilingual EN / AR support across voice, chat, email, WhatsApp, and social care—scoped to your coverage hours with structured QA scorecards.',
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
                description: 'Dedicated outbound SDR teams running multi-channel research, outreach, and appointment setting vetted against your agreed ICP criteria.',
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
                description: 'CRM setup, clean contact data hygiene, routing workflows, and structured QA governance built around your existing tools.',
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
                description: 'Account-based enterprise outreach, ICP account research, and decision-maker appointment setting across MENA and the U.S.',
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
    ar: {
        eyebrow: 'الخدمات',
        headline: 'منظومات مصممة للتشغيل واسع النطاق',
        description: 'من خدمة العملاء متعددة القنوات إلى فرق المبيعات الخارجية B2B، نشغّل فرقاً مخصصة من مصر متوافقة مع أدواتك وأهدافك.',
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
                description: 'دعم ثنائي اللغة بالعربية والإنجليزية عبر الصوت والدردشة وواتساب والبريد والتواصل الاجتماعي وفق ساعات التغطية المطلوبة ومعايير جودة واضحة.',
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
                description: 'فرق SDR مخصصة للتواصل الخارجي والبحث وجدولة اجتماعات مؤهلة وفق شروط العميل المثالي المتفق عليها.',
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
                description: 'تجهيز أنظمة الـ CRM، وتنظيف قواعد البيانات، وبناء مسارات التوجيه وحوكمة الجودة بما يتكامل مع أدواتك الحالية.',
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
                description: 'تواصل مؤسسي قائم على الحسابات المستهدفة، وأبحاث العملاء المثاليين، وحجز اجتماعات مع صناع القرار في الشرق الأوسط والسوق الأمريكي.',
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
};
/* ============================================================================
 * 04 // INDUSTRIES CAROUSEL (12 Sector Cards on Homepage)
 * ============================================================================ */
exports.HOME_INDUSTRIES = {
    en: {
        eyebrow: 'INDUSTRIES',
        headline: 'TAILORED FRAMEWORKS FOR HIGH-GROWTH SECTORS',
        description: 'Operational flows, outreach models, and customer journeys built around the realities of your vertical.',
        showMore: 'Show more',
        showLess: 'Show less',
        exploreCta: 'EXPLORE',
        allCtaText: 'EXPLORE ALL INDUSTRIES',
        allCtaHref: '/industries',
        hubTitle: 'Industry-Specific Operations | Insource',
        hubHeroHeadline: 'DEEP EXPERTISE ACROSS HIGH-GROWTH SECTORS',
        hubHeroDescription: 'Operational frameworks, customer journeys, and growth systems shaped around the realities of your market.',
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
                description: 'Structured patient coordination, appointment booking, and reminder follow-ups for clinics and care providers.',
                badge: 'PATIENT BOOKING & CARE',
                nodeLabel: 'Patient Care Desk',
            },
            {
                slug: 'medtech-digital-health',
                title: 'MEDTECH & DIGITAL HEALTH',
                subtitleTag: 'Patient device & onboarding support',
                description: 'Patient device onboarding, guided setup, and structured escalation workflows for health technology teams.',
                badge: 'PATIENT DEVICE SUPPORT',
                nodeLabel: 'Device Helpdesk',
            },
            {
                slug: 'telecom-contact-centers',
                title: 'TELECOM & CONTACT CENTERS',
                subtitleTag: 'Scalable customer communications',
                description: 'Expand voice and chat handling capacity, manage seasonal overflow, and track QA across channels.',
                badge: 'OMNICHANNEL VOICE & QUEUE OPS',
                nodeLabel: 'Omnichannel Router',
            },
            {
                slug: 'b2b-tech-software',
                title: 'B2B TECH & SOFTWARE',
                subtitleTag: 'Qualified enterprise pipeline',
                description: 'BANT-qualified outbound pipeline development for technical organizations expanding across MENA and the U.S.',
                badge: 'BANT OUTBOUND PIPELINE',
                nodeLabel: 'Outbound Pipeline',
            },
            {
                slug: 'saas',
                title: 'SAAS',
                subtitleTag: 'Outbound & retention operations',
                description: 'Dedicated sales development and customer lifecycle support connecting your team with qualified software buyers.',
                badge: 'GROWTH & RETENTION OPS',
                nodeLabel: 'Lifecycle Ops',
            },
            {
                slug: 'erp-systems',
                title: 'ERP SYSTEMS',
                subtitleTag: 'Enterprise buyer outreach',
                description: 'Qualified consultative meetings and account follow-up for ERP providers navigating complex B2B sales cycles.',
                badge: 'CRM ↔ ERP WORKFLOW OPS',
                nodeLabel: 'ERP Support & Ops',
            },
            {
                slug: 'ai-cloud-services',
                title: 'AI & CLOUD SERVICES',
                subtitleTag: 'Cloud & technical operations',
                description: 'Connect with technical buyers and support tiered customer triage for cloud and AI service providers.',
                badge: 'CLOUD & TECHNICAL OPS',
                nodeLabel: 'Cloud Ops Desk',
            },
            {
                slug: 'cybersecurity-agencies',
                title: 'CYBERSECURITY AGENCIES',
                subtitleTag: 'CISO & security leader outreach',
                description: 'NDA-first outbound consultations connecting cybersecurity teams with CISOs, CIOs, and IT leaders.',
                badge: 'ACCESS-CONTROLLED GTM & OPS',
                nodeLabel: 'Security Triage Desk',
            },
            {
                slug: 'it-consulting',
                title: 'IT CONSULTING',
                subtitleTag: 'Digital transformation outreach',
                description: 'Structured outbound outreach and account coordination for IT consultancies pursuing enterprise modernization projects.',
                badge: 'ACCOUNT & DELIVERY SUPPORT',
                nodeLabel: 'Delivery Pod',
            },
            {
                slug: 'fintech',
                title: 'FINTECH',
                subtitleTag: 'Client onboarding & care',
                description: 'Onboarding queues, document verification support, and targeted B2B outreach for financial platforms.',
                badge: 'CLIENT ONBOARDING & CARE',
                nodeLabel: 'Client Support Desk',
            },
            {
                slug: 'logistics-technology',
                title: 'LOGISTICS TECHNOLOGY',
                subtitleTag: 'Dispatch & carrier support',
                description: 'Put logistics, last-mile, and warehouse platforms in front of operations leaders while supporting dispatch queues.',
                badge: 'DISPATCH & CARRIER SUPPORT',
                nodeLabel: 'Dispatch Support',
            },
            {
                slug: 'software-development',
                title: 'SOFTWARE DEVELOPMENT',
                subtitleTag: 'Engineering & product pipeline',
                description: 'Connect with product owners, CTOs, and founders evaluating dedicated software development partners.',
                badge: 'PRODUCT & QA SUPPORT',
                nodeLabel: 'Release Support',
            },
        ],
    },
    ar: {
        eyebrow: 'القطاعات',
        headline: 'أطر تشغيل متخصصة للقطاعات سريعة النمو',
        description: 'مسارات تشغيل ونماذج تواصل وتجارب عملاء مصممة وفق طبيعة قطاعك ومتطلبات السوق.',
        showMore: 'عرض المزيد',
        showLess: 'عرض أقل',
        exploreCta: 'استكشف',
        allCtaText: 'استكشف جميع القطاعات',
        allCtaHref: '/ar/industries',
        hubTitle: 'عمليات متخصصة حسب القطاع | إنسورس',
        hubHeroHeadline: 'خبرة تنفيذية عميقة عبر القطاعات عالية النمو',
        hubHeroDescription: 'أطر تشغيلية، وتجارب عملاء، وأنظمة مبيعات مبنية على تحديات وواقع سوقك الفعلي.',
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
                description: 'إرشاد وتفعيل أجهزة المرضى، والدعم المستمر، ومسارات التصعيد المنظمة لفرق التقنية الطبية.',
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
};
/* ============================================================================
 * 05 // LEAD GEN ENGINE (7-Stage Revenue Workflow)
 * ============================================================================ */
exports.HOME_LEAD_GEN = {
    en: {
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
                description: 'Deep total addressable market (TAM) mapping, buying-intent signal tracking, and sector benchmarking before outreach begins.',
            },
            {
                number: '02',
                title: 'ICP & ACCOUNT SETUP',
                description: 'Firmographic, technographic, and revenue-tier filtering to lock in a verified, high-propensity target account list.',
            },
            {
                number: '03',
                title: 'DECISION-MAKER MAPPING',
                description: 'Multi-threaded stakeholder discovery across C-suite, VP, and budget-holding buyers with verified direct contact paths.',
            },
            {
                number: '04',
                title: 'PERSONALIZED OUTREACH',
                description: 'Contextual, pain-led messaging engineered around each prospect’s operational triggers—zero generic blast sequences.',
            },
            {
                number: '05',
                title: 'MULTI-CHANNEL NURTURE',
                description: 'Synchronized touchpoints across executive email, LinkedIn, and direct voice outreach to convert cold prospects into active conversations.',
            },
            {
                number: '06',
                title: 'BANT QUALIFICATION',
                description: 'Rigorous live discovery auditing Budget, Authority, Need, and Timeline so unvetted inquiries are filtered out.',
            },
            {
                number: '07',
                title: 'MEETING DELIVERY',
                description: 'Warm calendar handoff complete with a pre-call intelligence brief, stakeholder notes, and confirmed decision-maker attendance.',
            },
        ],
    },
    ar: {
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
                description: 'رسم خريطة السوق القابل للاستحواذ ورصد إشارات الشراء ومعايير القطاع قبل بدء أي تواصل.',
            },
            {
                number: '02',
                title: 'إعداد الحسابات والعميل المثالي',
                description: 'تصفية الشركات حسب الحجم والتقنيات المستخدمة والنطاق المالي لتثبيت قائمة حسابات عالية الاحتمالية.',
            },
            {
                number: '03',
                title: 'تحديد أصحاب القرار',
                description: 'الوصول متعدد المسارات إلى الإدارة العليا ونواب الرؤساء وأصحاب الميزانيات ببيانات اتصال موثقة.',
            },
            {
                number: '04',
                title: 'تواصل مخصص لكل عميل',
                description: 'صياغة رسائل تستند إلى التحدي التشغيلي الفعلي لكل شركة دون إرسال قوالب عشوائية.',
            },
            {
                number: '05',
                title: 'متابعة متعددة القنوات',
                description: 'تنسيق نقاط الاتصال عبر البريد التنفيذي ولينكدإن والمكالمات المباشرة لتحويل التفاعل إلى حوار جاد.',
            },
            {
                number: '06',
                title: 'التأهيل وفق معيار BANT',
                description: 'مكالمات فحص دقيقة للتحقق من الميزانية والصلاحية والاحتياج والجدول الزمني واستبعاد غير المؤهلين.',
            },
            {
                number: '07',
                title: 'تسليم الاجتماع المؤكد',
                description: 'تثبيت الموعد على تقويم فريقك مرفقاً بملف تعريفي شامل وتأكيد حضور صاحب القرار.',
            },
        ],
    },
};
/* ============================================================================
 * 06 // QUALIFICATION SLA CHARTER (Not a Lead vs. Qualified Opportunity)
 * ============================================================================ */
exports.HOME_QUALIFICATION_SLA = {
    en: {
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
    ar: {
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
};
/* ============================================================================
 * 07 // IMPLEMENTATION ROADMAP (4 Phases)
 * ============================================================================ */
exports.HOME_ROADMAP = {
    en: {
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
    ar: {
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
};
/* ============================================================================
 * 08 // HOMEPAGE ABOUT TEASER (Above Pre-Footer CTA)
 * ============================================================================ */
exports.HOME_ABOUT_TEASER = {
    en: {
        headlinePrefix: 'The Egypt-based operators running the ',
        headlineItalic: 'pipeline',
        headlineSuffix: ' behind the work.',
        headlineAr: '',
        body: 'We operate from Egypt as a dedicated extension for B2B teams across MENA and the United States—built around clear playbooks, daily supervision, and transparent weekly QA.',
        ctaText: 'About Insource',
        imageSrc: '/images/editorial/about-insource-reach.webp',
        imageAlt: 'Golden-hour view over Historic Cairo domes, minarets, and modern skyline in Egypt',
        photoCaption: 'Historic Cairo skyline at golden hour, Egypt',
    },
    ar: {
        headlinePrefix: '',
        headlineItalic: '',
        headlineSuffix: '',
        headlineAr: 'فرق تشغيلية من مصر تدير المبيعات وتجربة العملاء بملكية كاملة كل يوم.',
        body: 'نعمل من مصر كامتداد فعلي لفرق الشركات في الشرق الأوسط والسوق الأمريكي—بأدلة عمل واضحة، وإشراف يومي، ومراجعة جودة أسبوعية شفافة.',
        ctaText: 'تعرّف على إنسورس',
        imageSrc: '/images/editorial/about-insource-reach.webp',
        imageAlt: 'منظر بانورامي لأفق القاهرة التاريخية ومآذن مسجد السلطان حسن في مصر',
        photoCaption: 'أفق القاهرة التاريخية عند الغروب، مصر',
    },
};
/* ============================================================================
 * CMS / SHARED COMPANY COPY (Used by Admin CMS schema)
 * ============================================================================ */
exports.HOME_COMPANY_META = {
    en: {
        sectionHeadline: 'OPERATIONAL RIGOR BUILT FOR STEADY SCALE',
        sectionDescription: 'Explore our foundation in Egypt, structured workflows, and delivery governance.',
        card1: {
            badge: 'ABOUT US',
            headline: 'WHO IS\nINSOURCE',
            description: "We bring dedicated talent, structured workflows, and daily operational discipline directly into our clients' teams. Integration, not delegation.",
            stats: [
                { value: '8+', label: 'Years of CX & Outbound Leadership' },
                { value: '200+', label: 'Agents, SDRs & Tech Strategists' },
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
            description: 'We invest in coaching our teams because stronger operators deliver steadier outcomes. CRM structure and AI-assisted research enhance execution without replacing human accountability.',
            stats: [
                { value: '4', label: 'Operational Sites Across Egypt & GCC' },
                { value: '100%', label: 'Enterprise Security Standards' },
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
            description: 'Integrate dedicated teams directly into your CRM, helpdesk, and reporting workflows. Backed by documented SLA charters, recurring QA reviews, and transparent weekly reporting.',
            stats: [
                { value: 'BANT', label: 'Structured Qualification' },
                { value: 'Weekly', label: 'QA & Reporting Cadence' },
            ],
            primaryCta: 'Book A Strategy Session',
            secondaryCta: 'Explore Capabilities',
            commitments: [
                {
                    title: 'Agreed Response SLAs',
                    description: 'Omnichannel support scoped around your coverage hours across voice, chat, email, and WhatsApp.',
                },
                {
                    title: 'BANT-Qualified Handoffs',
                    description: 'Sales meetings vetted against your agreed budget, authority, need, and timeline criteria.',
                },
                {
                    title: 'Structured Delivery Governance',
                    description: 'Dedicated team leads and recurring QA audits without adding internal management overhead.',
                },
            ],
        },
    },
    ar: {
        sectionHeadline: 'انضباط تشغيلي مصمم للنمو المستقر',
        sectionDescription: 'اكتشف ركائز تأسيسنا في مصر، ومسارات العمل المنظمة، ومعايير الحوكمة اليومية.',
        card1: {
            badge: 'من نحن',
            headline: 'من هي\nإنسورس',
            description: 'ندمج الكوادر المتخصصة والأنظمة ومسارات العمل المنظمة مباشرة داخل البنية التشغيلية لعملائنا. تكامل فعلي وليس مجرد تفويض.',
            stats: [
                { value: '8+', label: 'سنوات خبرة في تجربة العملاء والمبيعات' },
                { value: '200+', label: 'متخصصاً في الدعم والمبيعات والتقنية' },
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
            description: 'نستثمر في تدريب كوادرنا لأن الفريق المنظم يحقق نتائج أكثر استقراراً. نستخدم هيكلة الـ CRM والأبحاث المدعومة بالبيانات لتعزيز التنفيذ مع الحفاظ على المساءلة البشرية.',
            stats: [
                { value: '4', label: 'مراكز تشغيلية في مصر ودول الخليج' },
                { value: '100%', label: 'معايير أمان البيانات المؤسسية' },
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
            description: 'ادمج فرق تشغيل مخصصة مباشرة مع أنظمة الـ CRM ومراكز الدعم لديك، وفق ميثاق SLA موثق، ومراجعات جودة دورية، وتقارير أسبوعية شفافة.',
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
};
//# sourceMappingURL=home.js.map