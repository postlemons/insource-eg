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
exports.HOME_COMPANY_META = exports.HOME_ABOUT_TEASER = exports.HOME_PARTNERS_GROUPED = exports.HOME_CASE_STUDIES = exports.HOME_ROADMAP = exports.HOME_QUALIFICATION_SLA = exports.HOME_LEAD_GEN = exports.HOME_INDUSTRIES = exports.HOME_PILLARS = exports.HOME_METRICS = exports.HOME_HERO = void 0;
/* ============================================================================
 * 01 // HERO SECTION
 * ============================================================================ */
exports.HOME_HERO = {
    en: {
        pageTitle: 'Insource | Contact Center & Sales Outsourcing',
        eyebrow: 'Every conversation counts.',
        headline: 'Outsource it. Keep the results.',
        description: 'Insource is a contact center and sales outsourcing company. We run your sales outreach, lead generation, and customer conversations, so you get the results without the burden.',
        primaryCtaText: 'TALK TO AN OPERATIONS EXPERT',
        primaryCtaHref: '/contact',
        secondaryCtaText: 'Request a Custom Plan →',
        secondaryCtaHref: '/pricing',
        imageSrc: '/images/brand-hero.webp',
        imageAlt: 'Insource operations team',
        videoSrc: '/images/hero-video.mp4',
        scrollAria: 'Scroll down to explore',
        scrollLabel: 'EXPLORE',
    },
    ar: {
        pageTitle: 'إنسورس | تعهيد مراكز الاتصال والمبيعات',
        eyebrow: 'كل محادثة تصنع فرقاً.',
        headline: 'تعهّد بها. واحتفظ بالنتائج.',
        description: 'إنسورس شركة متخصصة في تعهيد مراكز الاتصال والمبيعات. ندير تواصل المبيعات، وتوليد العملاء المحتملين، ومحادثات عملائك لتحقق النتائج دون أعباء التأسيس.',
        primaryCtaText: 'تحدث مع خبير تشغيل',
        primaryCtaHref: '/ar/contact',
        secondaryCtaText: 'اطلب خطة مخصصة ←',
        secondaryCtaHref: '/ar/pricing',
        imageSrc: '/images/brand-hero.webp',
        imageAlt: 'فريق العمليات التشغيلية في إنسورس',
        videoSrc: '/images/hero-video.mp4',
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
                value: 9,
                suffix: '+',
                rawValue: '9+',
                label: 'Years in the Market',
                indexTag: '01 / LEADERSHIP',
            },
            {
                value: 200,
                suffix: '+',
                rawValue: '200+',
                label: 'Agents Trained and Deployed',
                indexTag: '02 / TALENT',
            },
            {
                value: 4,
                suffix: '',
                rawValue: '4',
                label: 'Markets Served: Egypt, Saudi Arabia, UAE & US',
                indexTag: '03 / MARKETS',
            },
            {
                value: 0,
                suffix: '',
                rawValue: 'NDA',
                label: 'NDAs, Restricted Access & Written Data Protection Policy',
                indexTag: '04 / DATA PROTECTION',
            },
        ],
    },
    ar: {
        items: [
            {
                value: 9,
                suffix: '+',
                rawValue: '9+',
                label: 'سنوات خبرة في السوق',
                indexTag: '01 / الخبرة',
            },
            {
                value: 200,
                suffix: '+',
                rawValue: '200+',
                label: 'وكيلاً تم تدريبهم ونشرهم',
                indexTag: '02 / الفريق',
            },
            {
                value: 4,
                suffix: '',
                rawValue: '4',
                label: 'أسواق نخدمها: مصر، السعودية، الإمارات وأمريكا',
                indexTag: '03 / الأسواق',
            },
            {
                value: 0,
                suffix: '',
                rawValue: 'NDA',
                label: 'اتفاقيات سرية، وصول مقيد، وسياسة مكتوبة لحماية البيانات',
                indexTag: '04 / حماية البيانات',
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
        description: 'Contact center and sales outsourcing across Egypt, Saudi Arabia, the UAE, and the US—aligned to Maqsam, Zoho, Odoo, and GoHighLevel.',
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
                title: 'Sales & Outreach',
                badge: '20 Meetings in Month One',
                description: 'AI-assisted lead lists, cold email, cold calls, LinkedIn, WhatsApp, and appointment setting with decision makers—delivering 20 meetings in the first month for a B2B SaaS entering Saudi Arabia.',
                statVal: '20',
                statLabel: 'Meetings in Month One',
                statVal2: 'CRM',
                statLabel2: 'Zoho, Odoo & GoHighLevel',
                href: '/services/sales-growth',
                leftImg: '/images/showcase-sales-growth-left.webp',
                leftAlt: 'Sales Pipeline and Revenue Growth Analytics',
                rightImg: '/images/showcase-sales-growth-right.webp',
                rightAlt: 'High-Growth Sales and Revenue Strategy Team',
            },
            {
                number: '02',
                title: 'Lead Generation',
                badge: 'Up to 300 Warm Transfers / Day',
                description: 'Qualified leads and live warm transfers for the US market across Solar, Real estate, Roofing, ACA, and SSDI—delivering up to 300 qualified warm transfers a day for US law firms.',
                statVal: '300/day',
                statLabel: 'Qualified Warm Transfers',
                statVal2: 'US Market',
                statLabel2: 'Solar, Real Estate, Roofing, ACA, SSDI',
                href: '/services/lead-generation',
                leftImg: '/images/showcase-digital-cx-right.webp',
                leftAlt: 'US Lead Generation and Warm Transfers Team',
                rightImg: '/images/showcase-customer-care-left.webp',
                rightAlt: 'Live Qualification and Transfer Operations',
            },
            {
                number: '03',
                title: 'Contact Center',
                badge: 'Up to 500 Bookings / Month',
                description: 'Customer support across phone, live chat, WhatsApp, email, and social media in Egyptian Arabic, Gulf/Saudi Arabic, English B1/B2, and C1—delivering up to 500 bookings a month for a Saudi dental and dermatology center.',
                statVal: '500/mo',
                statLabel: 'Bookings Delivered',
                statVal2: '4 Dialects',
                statLabel2: 'EG, Gulf/Saudi AR, EN B1/B2 & C1',
                href: '/services/digital-cx',
                leftImg: '/images/showcase-digital-cx-left.webp',
                leftAlt: 'Contact Center Operations',
                rightImg: '/images/showcase-customer-care-right.webp',
                rightAlt: 'Customer Care Team',
            },
            {
                number: '04',
                title: 'Strategy & Tech',
                badge: 'CRM & Workflow Ops',
                description: 'CRM setup on Zoho, Odoo, and GoHighLevel, cloud dialer setup on Maqsam, clean contact data hygiene, routing workflows, and live dashboards plus daily, weekly, monthly, and quarterly reports.',
                statVal: 'CRM',
                statLabel: 'Workflow Architecture',
                statVal2: 'Live',
                statLabel2: 'Dashboards & Reports',
                href: '/services/strategy-tech',
                leftImg: '/images/showcase-strategy-tech-left.webp',
                leftAlt: 'Strategy and Technology Infrastructure',
                rightImg: '/images/showcase-strategy-tech-right.webp',
                rightAlt: 'Systems Architecture and Software Engineering',
            },
        ],
    },
    ar: {
        eyebrow: 'الخدمات',
        headline: 'منظومات مصممة للتشغيل واسع النطاق',
        description: 'تعهيد مراكز الاتصال والمبيعات عبر مصر والسعودية والإمارات والولايات المتحدة.',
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
                title: 'المبيعات والتواصل الخارجي',
                badge: '20 اجتماعاً في الشهر الأول',
                description: 'قوائم عملاء مدعومة بالذكاء الاصطناعي، وبريد بارد، ومكالمات، ولينكدإن، وواتساب، وحجز اجتماعات مع صناع القرار—بنتائج وصلت إلى 20 اجتماعاً في الشهر الأول لشركة SaaS تدخل السوق السعودي.',
                statVal: '20',
                statLabel: 'اجتماعاً في الشهر الأول',
                statVal2: 'CRM',
                statLabel2: 'Zoho وOdoo وGoHighLevel',
                href: '/ar/services/sales-growth',
                leftImg: '/images/showcase-sales-growth-left.webp',
                leftAlt: 'تحليلات المبيعات ونمو الإيرادات',
                rightImg: '/images/showcase-sales-growth-right.webp',
                rightAlt: 'فريق استراتيجية المبيعات والنمو',
            },
            {
                number: '02',
                title: 'توليد العملاء المحتملين',
                badge: 'حتى 300 تحويل مباشر يومياً',
                description: 'عملاء محتملون مؤهلون وتحويلات مباشرة (Warm Transfers) للسوق الأمريكي في الطاقة الشمسية، والعقارات، والأسقف (Roofing)، وACA، وSSDI—بمعدل يصل إلى 300 تحويل مؤهل يومياً لمكاتب محاماة أمريكية.',
                statVal: '300/يوم',
                statLabel: 'تحويل مباشر مؤهل',
                statVal2: 'السوق الأمريكي',
                statLabel2: 'الطاقة الشمسية، العقارات، Roofing، ACA، SSDI',
                href: '/ar/services/lead-generation',
                leftImg: '/images/showcase-digital-cx-right.webp',
                leftAlt: 'فريق توليد العملاء والتحويلات المباشرة للسوق الأمريكي',
                rightImg: '/images/showcase-customer-care-left.webp',
                rightAlt: 'عمليات التأهيل والتحويل الفوري',
            },
            {
                number: '03',
                title: 'مركز الاتصال',
                badge: 'حتى 500 حجز شهرياً',
                description: 'دعم العملاء عبر الهاتف، والدردشة الحية، وواتساب، والبريد، والتواصل الاجتماعي بالعربية المصرية، والخليجية/السعودية، والإنجليزية B1/B2 وC1—بنتائج وصلت إلى 500 حجز شهرياً لمركز طبي في السعودية.',
                statVal: '500/شهر',
                statLabel: 'حجز مؤكد شهرياً',
                statVal2: '4 مستويات لغوية',
                statLabel2: 'مصرية، خليجية/سعودية، إنجليزية B1/B2 وC1',
                href: '/ar/services/digital-cx',
                leftImg: '/images/showcase-digital-cx-left.webp',
                leftAlt: 'عمليات مركز الاتصال وخدمة العملاء',
                rightImg: '/images/showcase-customer-care-right.webp',
                rightAlt: 'فريق رعاية وتجربة العملاء',
            },
            {
                number: '04',
                title: 'الاستراتيجية والتقنية',
                badge: 'هيكلة CRM وسير العمل',
                description: 'تجهيز أنظمة الـ CRM (Zoho وOdoo وGoHighLevel) والاتصال السحابي (Maqsam)، وتنظيف قواعد البيانات، ومسارات التوجيه، ولوحات المتابعة الحية والتقارير اليومية والأسبوعية والشهرية والربع سنوية.',
                statVal: 'CRM',
                statLabel: 'بنية سير العمل',
                statVal2: 'حية',
                statLabel2: 'لوحات وتقارير دورية',
                href: '/ar/services/strategy-tech',
                leftImg: '/images/showcase-strategy-tech-left.webp',
                leftAlt: 'البنية التقنية والاستراتيجية',
                rightImg: '/images/showcase-strategy-tech-right.webp',
                rightAlt: 'هندسة الأنظمة والبرمجيات',
            },
        ],
    },
};
/* ============================================================================
 * 04 // INDUSTRIES CAROUSEL (12 Sector Cards on Homepage)
 * ============================================================================ */
exports.HOME_INDUSTRIES = {
    en: {
        eyebrow: 'INDUSTRIES WE SERVE',
        headline: 'Industries we serve across MENA & the US',
        description: 'Operational flows, outreach models, and customer journeys built around the realities of the industries we serve.',
        showMore: 'Show more',
        showLess: 'Show less',
        exploreCta: 'EXPLORE',
        allCtaText: 'EXPLORE ALL INDUSTRIES',
        allCtaHref: '/industries',
        hubTitle: 'Industry-Specific Operations | Insource',
        hubHeroHeadline: 'Deep expertise across high-growth sectors',
        hubHeroDescription: 'Operational frameworks, customer journeys, and growth systems shaped around the realities of your market.',
        hubHeroImage: '/images/healthcare.webp',
        hubHeroImageAlt: 'Healthcare & Medical Aesthetics operations',
        hubPrimaryCta: 'Book A Strategy Session',
        hubSecondaryCta: 'Browse Sectors',
        hubIntroHeading: 'Choose where you want to grow.',
        hubHeroStats: [
            { value: '12 Verticals', label: 'Domain-Native Playbooks' },
            { value: 'MENA & US', label: 'Regional & U.S. Operations' },
        ],
        items: [
            {
                slug: 'healthcare-medical-aesthetics',
                title: 'Healthcare & Medical Aesthetics',
                subtitleTag: 'Patient booking & retention',
                description: 'Structured patient coordination, appointment booking, and reminder follow-ups for clinics and care providers.',
                badge: 'PATIENT BOOKING & CARE',
                nodeLabel: 'Patient Care Desk',
            },
            {
                slug: 'medtech-digital-health',
                title: 'MedTech & Digital Health',
                subtitleTag: 'Patient device & onboarding support',
                description: 'Patient device onboarding, guided setup, and structured escalation workflows for health technology teams.',
                badge: 'PATIENT DEVICE SUPPORT',
                nodeLabel: 'Device Helpdesk',
            },
            {
                slug: 'telecom-contact-centers',
                title: 'Telecom & Contact Centers',
                subtitleTag: 'Scalable customer communications',
                description: 'Expand voice and chat handling capacity, manage seasonal overflow, and track QA across channels.',
                badge: 'VOICE & QUEUE OPS',
                nodeLabel: 'Multi-Channel Router',
            },
            {
                slug: 'b2b-tech-software',
                title: 'B2B Tech & Software',
                subtitleTag: 'Qualified enterprise pipeline',
                description: 'Qualified outbound pipeline development for technical organizations expanding across MENA and the U.S.',
                badge: 'QUALIFIED OUTBOUND PIPELINE',
                nodeLabel: 'Outbound Pipeline',
            },
            {
                slug: 'saas',
                title: 'SaaS',
                subtitleTag: 'Outbound & retention operations',
                description: 'Dedicated sales development and customer lifecycle support connecting your team with qualified software buyers.',
                badge: 'GROWTH & RETENTION OPS',
                nodeLabel: 'Lifecycle Ops',
            },
            {
                slug: 'erp-systems',
                title: 'ERP Systems',
                subtitleTag: 'Enterprise buyer outreach',
                description: 'Qualified consultative meetings and account follow-up for ERP providers navigating complex B2B sales cycles.',
                badge: 'CRM ↔ ERP WORKFLOW OPS',
                nodeLabel: 'ERP Support & Ops',
            },
            {
                slug: 'ai-cloud-services',
                title: 'AI & Cloud Services',
                subtitleTag: 'Cloud & technical operations',
                description: 'Connect with technical buyers and support tiered customer triage for cloud and AI service providers.',
                badge: 'CLOUD & TECHNICAL OPS',
                nodeLabel: 'Cloud Ops Desk',
            },
            {
                slug: 'cybersecurity-agencies',
                title: 'Cybersecurity Agencies',
                subtitleTag: 'CISO & security leader outreach',
                description: 'NDA-first outbound consultations connecting cybersecurity teams with CISOs, CIOs, and IT leaders.',
                badge: 'ACCESS-CONTROLLED GTM & OPS',
                nodeLabel: 'Security Triage Desk',
            },
            {
                slug: 'it-consulting',
                title: 'IT Consulting',
                subtitleTag: 'Digital transformation outreach',
                description: 'Structured outbound outreach and account coordination for IT consultancies pursuing enterprise modernization projects.',
                badge: 'ACCOUNT & DELIVERY SUPPORT',
                nodeLabel: 'Delivery Pod',
            },
            {
                slug: 'fintech',
                title: 'FinTech',
                subtitleTag: 'Client onboarding & care',
                description: 'Onboarding queues, document verification support, and targeted B2B outreach for financial platforms.',
                badge: 'CLIENT ONBOARDING & CARE',
                nodeLabel: 'Client Support Desk',
            },
            {
                slug: 'logistics-technology',
                title: 'Logistics Technology',
                subtitleTag: 'Dispatch & carrier support',
                description: 'Put logistics, last-mile, and warehouse platforms in front of operations leaders while supporting dispatch queues.',
                badge: 'DISPATCH & CARRIER SUPPORT',
                nodeLabel: 'Dispatch Support',
            },
            {
                slug: 'software-development',
                title: 'Software Development',
                subtitleTag: 'Engineering & product pipeline',
                description: 'Connect with product owners, CTOs, and founders evaluating dedicated software development partners.',
                badge: 'PRODUCT & QA SUPPORT',
                nodeLabel: 'Release Support',
            },
        ],
    },
    ar: {
        eyebrow: 'القطاعات التي نخدمها',
        headline: 'القطاعات التي نخدمها في الشرق الأوسط وأمريكا',
        description: 'مسارات تشغيل ونماذج تواصل وتجارب عملاء مصممة وفق طبيعة القطاعات التي نخدمها ومتطلبات السوق.',
        showMore: 'عرض المزيد',
        showLess: 'عرض أقل',
        exploreCta: 'استكشف',
        allCtaText: 'استكشف جميع القطاعات',
        allCtaHref: '/ar/industries',
        hubTitle: 'عمليات متخصصة حسب القطاع | إنسورس',
        hubHeroHeadline: 'خبرة تنفيذية عميقة عبر القطاعات التي نخدمها',
        hubHeroDescription: 'أطر تشغيلية، وتجارب عملاء، وأنظمة مبيعات مبنية على تحديات وواقع سوقك الفعلي.',
        hubHeroImage: '/images/healthcare.webp',
        hubHeroImageAlt: 'عمليات قطاع الرعاية الصحية والعيادات',
        hubPrimaryCta: 'احجز جلسة استراتيجية',
        hubSecondaryCta: 'تصفح القطاعات',
        hubIntroHeading: 'اختر القطاع الذي تستهدف النمو فيه.',
        hubHeroStats: [
            { value: '12 قطاعاً', label: 'القطاعات التي نخدمها' },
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
                description: 'بناء فرص مبيعات مؤهلة لشركات التقنية المتوسعة في الشرق الأوسط والسوق الأمريكي.',
                badge: 'خط مبيعات مؤهل للشركات',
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
        headline: 'How our lead gen engine works',
        description: 'A structured seven-stage revenue model built to create predictable pipeline.',
        ctaText: 'BUILD YOUR PIPELINE',
        bottomHeadline: 'Build an operation that performs from day one.',
        stages: [
            {
                number: '01',
                title: 'Market Intelligence',
                description: 'Deep total addressable market (TAM) mapping, buying-intent signal tracking, and sector benchmarking before outreach begins.',
            },
            {
                number: '02',
                title: 'ICP & Account Setup',
                description: 'Firmographic, technographic, and revenue-tier filtering to lock in a verified, high-propensity target account list.',
            },
            {
                number: '03',
                title: 'Decision-Maker Mapping',
                description: 'Multi-threaded stakeholder discovery across C-suite, VP, and budget-holding buyers with verified direct contact paths.',
            },
            {
                number: '04',
                title: 'Personalized Outreach',
                description: 'Contextual, pain-led messaging engineered around each prospect’s operational triggers—zero generic blast sequences.',
            },
            {
                number: '05',
                title: 'Multi-Channel Nurture',
                description: 'Synchronized touchpoints across executive email, LinkedIn, and direct voice outreach to convert cold prospects into active conversations.',
            },
            {
                number: '06',
                title: 'Result Qualification',
                description: 'Live screening against your agreed standard: confirms real need, fit, and readiness to talk so only qualified prospects count.',
            },
            {
                number: '07',
                title: 'Meeting Delivery',
                description: 'Warm calendar handoff or live warm transfer with full notes, synced directly in Zoho, Odoo, or GoHighLevel.',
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
                title: 'التأهيل وفق معيار النتيجة',
                description: 'فحص مباشر وفق المعيار المتفق عليه قبل البدء للتأكد من ملاءمة العميل وجاهزيته للتحدث الآن.',
            },
            {
                number: '07',
                title: 'تسليم الاجتماع أو التحويل المباشر',
                description: 'تثبيت الاجتماع أو تحويل العميل مباشرة لفريقك مع ملاحظات كاملة مسجلة في Zoho أو Odoo أو GoHighLevel.',
            },
        ],
    },
};
/* ============================================================================
 * 06 // QUALIFICATION SLA CHARTER ("What counts as a result")
 * ============================================================================ */
exports.HOME_QUALIFICATION_SLA = {
    en: {
        eyebrow: 'OUR STANDARD',
        headline: 'What counts as a result',
        description: 'Every service has a clear standard, agreed with you before we start. We only count what meets it.',
        negativeTitle: 'What does not count',
        negativeItems: [
            'Unverified contacts or prospects who do not know your business before the call',
            'Prospects outside your qualifying criteria or not ready to talk',
            'Unlogged interactions or calls handled outside your tone and policies',
            'Leads handed over without live transfer or complete notes',
        ],
        positiveTitle: 'What counts as a result at Insource',
        positiveItems: [
            'Sales (Qualified meeting): Knows your business before the call, wants to learn more about your offer, and fits your target and can buy',
            'Lead generation (Qualified lead): Meets your qualifying criteria, is interested and ready to talk now, and is handed to your team live or with full notes',
            'Customer service (Well-handled interaction): Answered in your tone and policies, logged in your system, and scored by our QA team',
            'Tracked transparently on Maqsam, Zoho, Odoo, and GoHighLevel with recorded calls and live dashboards',
        ],
    },
    ar: {
        eyebrow: 'معيارنا',
        headline: 'ما يُحتسب كنتيجة فعلية',
        description: 'لكل خدمة معيار واضح نتفق عليه معك قبل البدء، ولا نحتسب إلا ما يطابقه بالكامل.',
        negativeTitle: 'ما لا يُحتسب كنتيجة',
        negativeItems: [
            'جهات اتصال غير موثقة أو عملاء لا يعرفون نشاطك قبل المكالمة',
            'عملاء خارج معايير التأهيل المتفق عليها أو غير جاهزين للتحدث الآن',
            'محادثات غير مسجلة في نظامك أو لا تلتزم بنبرة علامتك وسياساتك',
            'فرص تُسلَّم دون تحويل مباشر أو ملاحظات كاملة لفريقك',
        ],
        positiveTitle: 'ما يُحتسب كنتيجة في إنسورس',
        positiveItems: [
            'المبيعات (اجتماع مؤهل): يعرف نشاطك قبل المكالمة، ويرغب في معرفة المزيد عن عرضك، ويناسب فئتك المستهدفة وقادر على الشراء',
            'توليد العملاء (عميل مؤهل): يطابق معايير التأهيل لديك، ومهتم وجاهز للتحدث الآن، ويُسلَّم لفريقك مباشرة أو بملاحظات كاملة',
            'خدمة العملاء (تفاعل مُدار باحتراف): يُجاب عليه بنبرة علامتك وسياساتك، ويُسجَّل في نظامك، ويُقيَّم عبر فريق الجودة QA',
            'متابعة شفافة عبر Maqsam وZoho وOdoo وGoHighLevel مع تسجيل المكالمات ولوحات متابعة حية',
        ],
    },
};
/* ============================================================================
 * 07 // IMPLEMENTATION ROADMAP (4 Phases)
 * ============================================================================ */
exports.HOME_ROADMAP = {
    en: {
        headline: 'How we work',
        description: 'Discovery, Setup, Training, Go-live, and QA & reporting—a clear process from day one.',
        ctaText: 'START A PARTNERSHIP',
        phases: [
            {
                number: '01',
                phaseLabel: 'PHASE 01',
                title: 'Discovery',
                description: 'We map your channels, volumes, hours, KPIs, offer, market, and ICP before anything launches.',
            },
            {
                number: '02',
                phaseLabel: 'PHASE 02',
                title: 'Setup & Training',
                description: 'Tools (Maqsam, Zoho, Odoo, GoHighLevel), scripts, workflows, and team are put in place—then agents learn your product, policies, and tone.',
            },
            {
                number: '03',
                phaseLabel: 'PHASE 03',
                title: 'Go-Live',
                description: 'The team starts outreach and launches on your channels with close daily supervision.',
            },
            {
                number: '04',
                phaseLabel: 'PHASE 04',
                title: 'QA & Reporting',
                description: 'Scored interactions, coaching loop, calibration with you, live dashboards, plus daily, weekly, monthly, and quarterly reports.',
            },
        ],
    },
    ar: {
        headline: 'كيف نعمل',
        description: 'الاكتشاف، الإعداد، التدريب، الإطلاق الفعلي، ومراقبة الجودة والتقارير—منهجية واضحة منذ اليوم الأول.',
        ctaText: 'ابدأ شراكتك التشغيلية',
        phases: [
            {
                number: '01',
                phaseLabel: 'المرحلة 01',
                title: 'الاكتشاف',
                description: 'نحدد قنواتك، وحجم التفاعلات، وساعات العمل، ومؤشرات الأداء، وعرضك التجاري، والعميل المثالي ICP.',
            },
            {
                number: '02',
                phaseLabel: 'المرحلة 02',
                title: 'الإعداد والتدريب',
                description: 'نجهز الأدوات (Maqsam وZoho وOdoo وGoHighLevel) والنصوص ومسارات العمل والفريق، ثم يتدرب الوكلاء على منتجك وسياساتك ونبرتك.',
            },
            {
                number: '03',
                phaseLabel: 'المرحلة 03',
                title: 'الإطلاق الفعلي',
                description: 'يبدأ الفريق التواصل والتشغيل على قنواتك تحت إشراف مباشر ومكثف.',
            },
            {
                number: '04',
                phaseLabel: 'المرحلة 04',
                title: 'مراقبة الجودة والتقارير',
                description: 'تقييم المكالمات، والتدريب المستمر، وجلسات المعايرة معك، ولوحات متابعة حية مع تقارير يومية وأسبوعية وشهرية وربع سنوية.',
            },
        ],
    },
};
/* ============================================================================
 * 08 // HOMEPAGE CASE STUDIES ("Results we have delivered")
 * ============================================================================ */
exports.HOME_CASE_STUDIES = {
    en: {
        eyebrow: 'CASE STUDIES',
        headline: 'Results we have delivered',
        description: 'Measured outcomes across B2B SaaS market entry, healthcare booking, and US lead generation.',
        items: [
            {
                tag: 'B2B SAAS · MARKET ENTRY',
                title: 'A software company entering the Saudi market',
                challengeLabel: 'CHALLENGE',
                challenge: 'A B2B SaaS company wanted to enter Saudi Arabia without building a local sales team.',
                whatWeDidLabel: 'WHAT WE DID',
                whatWeDid: 'Built a custom ICP, trained a dedicated team on the product and the client’s tone, then reached the right decision makers.',
                metricValue: '20',
                metricLabel: 'meetings with decision makers in the first month',
            },
            {
                tag: 'HEALTHCARE · SAUDI ARABIA',
                title: 'A medical center for dental and dermatology care',
                challengeLabel: 'CHALLENGE',
                challenge: 'The center was getting leads from social media and needed a team to turn them into appointments.',
                whatWeDidLabel: 'WHAT WE DID',
                whatWeDid: 'Worked every lead from the social media campaigns, qualified it and booked it with the right doctor.',
                metricValue: 'Up to 500',
                metricLabel: 'bookings a month',
            },
            {
                tag: 'LEAD GENERATION · US',
                title: 'Qualified SSDI leads for US law firms',
                challengeLabel: 'CHALLENGE',
                challenge: 'US law firms handling Social Security Disability (SSDI) claims needed a steady flow of qualified claimants.',
                whatWeDidLabel: 'WHAT WE DID',
                whatWeDid: 'Screened prospects against each firm’s criteria and transferred qualified ones live to the firm’s intake team.',
                metricValue: 'Up to 300',
                metricLabel: 'qualified warm transfers a day',
            },
        ],
        verticalsLabel: 'US LEAD GENERATION VERTICALS',
        verticals: ['Solar', 'Real estate', 'Roofing', 'ACA', 'SSDI'],
    },
    ar: {
        eyebrow: 'دراسات حالة',
        headline: 'نتائج حققناها لعملائنا',
        description: 'نتائج تشغيلية مثبتة في دخول السوق السعودي، وحجوزات العيادات، وتوليد العملاء في السوق الأمريكي.',
        items: [
            {
                tag: 'شركات SaaS · دخول سوق جديد',
                title: 'شركة برمجيات تدخل السوق السعودي',
                challengeLabel: 'التحدي',
                challenge: 'أرادت شركة B2B SaaS دخول السوق السعودي دون تأسيس فريق مبيعات محلي.',
                whatWeDidLabel: 'ما قمنا به',
                whatWeDid: 'بنينا ملف العميل المثالي ICP، ودرّبنا فريقاً مخصصاً على المنتج ونبرة العلامة، ثم وصلنا إلى صناع القرار المناسبين.',
                metricValue: '20',
                metricLabel: 'اجتماعاً مع صناع القرار في الشهر الأول',
            },
            {
                tag: 'الرعاية الصحية · السعودية',
                title: 'مركز طبي لطب الأسنان والجلدية',
                challengeLabel: 'التحدي',
                challenge: 'كان المركز يستقبل استفسارات من التواصل الاجتماعي ويحتاج فريقاً لتحويلها إلى مواعيد مؤكدة.',
                whatWeDidLabel: 'ما قمنا به',
                whatWeDid: 'تابعنا كل عميل من حملات التواصل الاجتماعي، وأهّلناه، وحجزنا موعده مع الطبيب المناسب.',
                metricValue: 'حتى 500',
                metricLabel: 'حجز شهرياً',
            },
            {
                tag: 'توليد العملاء · أمريكا',
                title: 'عملاء SSDI مؤهلون لمكاتب محاماة أمريكية',
                challengeLabel: 'التحدي',
                challenge: 'احتاجت مكاتب محاماة أمريكية متخصصة في مطالبات الإعاقة (SSDI) إلى تدفق مستمر من الحالات المؤهلة.',
                whatWeDidLabel: 'ما قمنا به',
                whatWeDid: 'فحصنا المتقدمين وفق معايير كل مكتب وحوّلنا المؤهلين منهم مباشرة على الخط لفريق الاستقبال بالمكتب.',
                metricValue: 'حتى 300',
                metricLabel: 'تحويل مباشر مؤهل يومياً',
            },
        ],
        verticalsLabel: 'قطاعات توليد العملاء في السوق الأمريكي',
        verticals: ['الطاقة الشمسية (Solar)', 'العقارات (Real estate)', 'الأسقف (Roofing)', 'ACA', 'SSDI'],
    },
};
/* ============================================================================
 * 09 // HOMEPAGE GROUPED PARTNER LOGOS ("Companies we have worked with")
 * ============================================================================ */
const EXHIBITIONS_LOGOS = [
    { name: 'Afro Plast', logo: '/images/partners/afro-plast.png' },
    { name: 'North Africa Plast', logo: '/images/partners/north-africa-plast.png' },
    { name: 'Vision Fairs', logo: '/images/partners/vision-fairs.png' },
    { name: 'Business Plus Fairs', logo: '/images/partners/business-plus-fairs.png' },
    { name: 'ACG-ITF', logo: '/images/partners/acg-itf.png' },
    { name: 'EGY Beauty Africa', logo: '/images/partners/egy-beauty-africa.png' },
    { name: 'AquaEnergy Expo', logo: '/images/partners/aquaenergy-expo.png' },
    { name: 'Stone Africa', logo: '/images/partners/stone-africa.png' },
];
const TECH_SERVICES_LOGOS = [
    { name: 'BeWell', logo: '/images/partners/bewell.png' },
    { name: 'Izdaher', logo: '/images/partners/izdaher.png' },
    { name: 'Anzemah', logo: '/images/partners/anzemah.png' },
    { name: 'EVA Agriculture', logo: '/images/partners/eva-agriculture.png' },
    { name: 'Spix', logo: '/images/partners/spix.png' },
];
exports.HOME_PARTNERS_GROUPED = {
    en: {
        eyebrow: 'EXPERIENCE',
        headline: 'Success Partners',
        description: 'Trusted by exhibition organizers, technology firms, healthcare centers, and service leaders across MENA and the US.',
        ariaLabel: 'Success partners',
        groups: [
            { title: 'Exhibitions and events', logos: EXHIBITIONS_LOGOS },
            { title: 'Technology, services and industry', logos: TECH_SERVICES_LOGOS },
        ],
        alsoServedLabel: 'Also served',
        alsoServed: [
            'US healthcare providers',
            'US law firms',
            'Saudi medical center',
            'US solar companies',
            'US real estate companies',
            'US roofing companies',
        ],
    },
    ar: {
        eyebrow: 'خبراتنا',
        headline: 'شركاء النجاح',
        description: 'نعمل مع منظمي المعارض، وشركات التقنية، والمراكز الطبية، ورواد الخدمات عبر الشرق الأوسط والولايات المتحدة.',
        ariaLabel: 'شركاء النجاح',
        groups: [
            { title: 'المعارض والفعاليات', logos: EXHIBITIONS_LOGOS },
            { title: 'التقنية والخدمات والصناعة', logos: TECH_SERVICES_LOGOS },
        ],
        alsoServedLabel: 'قطاعات أخرى خدمناها',
        alsoServed: [
            'مزودو الرعاية الصحية في أمريكا',
            'مكاتب محاماة أمريكية',
            'مركز طبي في السعودية',
            'شركات الطاقة الشمسية في أمريكا',
            'شركات العقارات في أمريكا',
            'شركات الأسقف (Roofing) في أمريكا',
        ],
    },
};
/* ============================================================================
 * 10 // HOMEPAGE ABOUT TEASER (Above Pre-Footer CTA)
 * ============================================================================ */
exports.HOME_ABOUT_TEASER = {
    en: {
        headlinePrefix: 'A full team, not a ',
        headlineItalic: 'single',
        headlineSuffix: ' hire.',
        headlineAr: '',
        body: 'Insource is a contact center and sales outsourcing company with 9+ years of operations across Egypt, Saudi Arabia, the UAE, and the US—with live dashboards plus daily, weekly, monthly, and quarterly reports.',
        ctaText: 'About Insource',
        profileDownloadText: 'Download company profile',
        profileDownloadHref: '/insource-company-profile.pdf',
        imageSrc: '/images/editorial/about-insource-reach.webp',
        imageAlt: 'Golden-hour view over Historic Cairo domes, minarets, and modern skyline in Egypt',
        photoCaption: 'Historic Cairo skyline at golden hour, Egypt',
    },
    ar: {
        headlinePrefix: '',
        headlineItalic: '',
        headlineSuffix: '',
        headlineAr: 'فريق متكامل، وليس مجرد موظف واحد.',
        body: 'إنسورس شركة متخصصة في تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات عبر مصر والسعودية والإمارات وأمريكا—مع لوحات متابعة حية وتقارير يومية وأسبوعية وشهرية وربع سنوية.',
        ctaText: 'تعرّف على إنسورس',
        profileDownloadText: 'تحميل الملف التعريفي للشركة',
        profileDownloadHref: '/insource-company-profile.pdf',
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
        sectionDescription: 'Contact center and sales outsourcing with 9+ years of operations across MENA and the US.',
        card1: {
            badge: 'ABOUT US',
            headline: 'WHO IS\nINSOURCE',
            description: 'Insource is a contact center and sales outsourcing company with 9+ years of operations across MENA and the US.',
            stats: [
                { value: '9+', label: 'Years in the Market' },
                { value: '200+', label: 'Agents Trained and Deployed' },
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
            description: 'We invest in onboarding training, QA scorecards, a coaching loop, and calibration with you—backed by Maqsam, Zoho, Odoo, and GoHighLevel.',
            stats: [
                { value: '4', label: 'Markets Served: Egypt, Saudi Arabia, UAE & US' },
                { value: 'NDA', label: 'NDAs, Restricted Access & Written Policy' },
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
            description: 'Integrate dedicated teams on Maqsam, Zoho, Odoo, and GoHighLevel—backed by clear result standards, QA scorecards, and live dashboards plus daily, weekly, monthly, and quarterly reports.',
            stats: [
                { value: 'QA', label: 'Clear Result Standard' },
                { value: 'Live', label: 'Dashboards & Reports' },
            ],
            primaryCta: 'Book A Strategy Session',
            secondaryCta: 'Explore Capabilities',
            commitments: [
                {
                    title: 'Multilingual Contact Center',
                    description: 'Egyptian Arabic, Gulf/Saudi Arabic, English B1/B2, and C1 across phone, live chat, WhatsApp, email, and social media.',
                },
                {
                    title: 'Clear Result Standard',
                    description: 'Every meeting, lead, and customer interaction is counted only when it meets the standard agreed with you before we start.',
                },
                {
                    title: 'Data Protection Rules',
                    description: 'Signed NDAs with every client and team member, restricted project-only access, and a documented data protection policy.',
                },
            ],
        },
    },
    ar: {
        sectionHeadline: 'انضباط تشغيلي مصمم للنمو المستقر',
        sectionDescription: 'تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات في الشرق الأوسط والسوق الأمريكي.',
        card1: {
            badge: 'من نحن',
            headline: 'من هي\nإنسورس',
            description: 'إنسورس شركة متخصصة في تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات في الشرق الأوسط وأمريكا.',
            stats: [
                { value: '9+', label: 'سنوات خبرة في السوق' },
                { value: '200+', label: 'وكيلاً تم تدريبهم ونشرهم' },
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
            description: 'نستثمر في التدريب التأسيسي وبطاقات تقييم الجودة QA وحلقات التوجيه وجلسات المعايرة معك، بدعم من Maqsam وZoho وOdoo وGoHighLevel.',
            stats: [
                { value: '4', label: 'أسواق نخدمها: مصر، السعودية، الإمارات وأمريكا' },
                { value: 'NDA', label: 'اتفاقيات سرية، وصول مقيد، وسياسة مكتوبة' },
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
            description: 'ادمج فرق تشغيل مخصصة عبر Maqsam وZoho وOdoo وGoHighLevel مع معيار واضح لما يُحتسب كنتيجة، ولوحات متابعة حية وتقارير يومية وأسبوعية وشهرية وربع سنوية.',
            stats: [
                { value: 'QA', label: 'معيار واضح للنتيجة' },
                { value: 'حية', label: 'لوحات وتقارير دورية' },
            ],
            primaryCta: 'احجز جلسة استراتيجية',
            secondaryCta: 'استكشف القدرات',
            commitments: [
                {
                    title: 'مركز اتصال متعدد اللهجات واللغات',
                    description: 'العربية المصرية، والعربية الخليجية/السعودية، والإنجليزية B1/B2 وC1 عبر الهاتف والدردشة وواتساب والبريد والتواصل الاجتماعي.',
                },
                {
                    title: 'معيار واضح لما يُحتسب كنتيجة',
                    description: 'لا نحتسب أي اجتماع أو عميل محتمل أو تفاعل إلا عند مطابقته للمعيار المتفق عليه معك قبل البدء.',
                },
                {
                    title: 'قواعد واضحة لحماية البيانات',
                    description: 'اتفاقيات سرية NDA مع كل عميل وكل عضو فريق، ووصول مقيد بفريق المشروع فقط، وسياسة مكتوبة لحماية البيانات.',
                },
            ],
        },
    },
};
//# sourceMappingURL=home.js.map