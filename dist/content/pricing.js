"use strict";
/**
 * ============================================================================
 * PRICING PAGE CONTENT (`/pricing` and `/ar/pricing`)
 * ============================================================================
 * Edit custom pricing headline, selling points, scope markers, inquiry form
 * options, and pricing FAQs cleanly in one place.
 * ============================================================================
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRICING_UI = exports.PRICING_PAGE = void 0;
exports.PRICING_PAGE = {
    en: {
        eyebrow: 'CUSTOM PRICING',
        headlineHtml: 'Pricing built around your <em class="font-serif italic font-normal text-[#233927] dark:text-[#95eb4b]">operations.</em>',
        description: 'Every engagement is priced through a customized proposal scoped around your channel volume, sales targets, coverage hours, and languages. Tell us what you are building and we will put together a clear, tailored proposal.',
        sellingPoints: [
            'Contact center across phone, live chat, WhatsApp, email, and social media in Egyptian Arabic, Gulf/Saudi Arabic, English B1/B2, and C1',
            'Sales and lead generation held to a clear "What counts as a result" standard agreed before launch',
            'Direct operation on Maqsam, Zoho, Odoo, and GoHighLevel with full call recording',
            'Live dashboards plus daily, weekly, monthly, and quarterly reports with QA scorecards',
            'NDAs signed with every client and team member, restricted access, and a written data protection policy',
        ],
        markers: [
            { value: '3 Business Days', label: 'Direct operations lead response' },
            { value: 'NDAs & Policy', label: 'Restricted access & written data protection' },
        ],
        formTitle: 'Scope your custom plan',
        formSubtitle: 'Tell us your goals and an operations lead will reply within 3 business days.',
        inquiryType: 'Custom Pricing Inquiry',
        focusLabel: 'What are you looking to scale? *',
        focusOptions: [
            { value: 'Sales', label: 'Sales' },
            { value: 'Lead generation', label: 'Lead generation' },
            { value: 'Contact center', label: 'Contact center' },
            { value: 'Other', label: 'Other' },
        ],
        messageLabel: 'Brief notes (optional)',
        messagePlaceholder: 'Target markets, rough seat count, channels, languages, or onboarding timeline...',
        submitLabel: 'Get Custom Pricing',
        submittingLabel: 'Sending request...',
        faqEyebrow: 'WE CAN HELP',
        faqHeading: 'Frequently Asked Questions',
        faqEmailPrompt: 'Have a specific question? Reach us directly at',
        faqs: [
            {
                q: 'How is custom pricing calculated?',
                a: 'Every engagement is priced through a customized proposal based on seat count, shift coverage, languages (Egyptian Arabic, Gulf/Saudi Arabic, English B1/B2, or C1), and channel scope. You get a full, managed team without building one yourself.',
            },
            {
                q: 'How long is the scoping call and who should join?',
                a: 'Plan for 25 minutes with our operations lead to walk through your channels, tools (Maqsam, Zoho, Odoo, or GoHighLevel), and KPIs. Bringing a founder, Head of Sales, or CX lead helps us map an accurate scope right away.',
            },
            {
                q: 'Is there a long-term lock-in or commitment?',
                a: 'No. We work against clear result standards and give you room to add agents or channels as your volume grows rather than locking you into rigid multi-year minimums.',
            },
            {
                q: 'Can we combine sales, lead generation, and contact center in one plan?',
                a: 'Yes. Many partners start with a single team and add adjacent roles under one operations lead, live dashboards, and unified QA scorecards.',
            },
            {
                q: 'How does your launch process work?',
                a: 'We follow five clear steps: Discovery, Setup, Training, Go-live, and QA & reporting—covering channels, tools (Maqsam, Zoho, Odoo, GoHighLevel), product and tone training, supervised launch, and live dashboards plus daily, weekly, monthly, and quarterly reports.',
            },
            {
                q: 'What if I just want a rough estimate before booking a call?',
                a: 'Drop your rough volume, channels, or target markets into the form above. We will send back a clear scope range and answer your questions by email first, with zero pressure.',
            },
        ],
    },
    ar: {
        eyebrow: 'تسعير مخصص',
        headlineHtml: 'تسعير مصمّم على مقاس <span class="text-[#233927] dark:text-[#95eb4b]">عملياتك</span>',
        description: 'يُحدَّد السعر لكل مشروع عبر عرض مخصص وفق حجم التفاعلات وأهداف المبيعات وساعات التغطية واللغات المطلوبة. شاركنا احتياجك لنجهّز لك عرضاً واضحاً ومباشراً.',
        sellingPoints: [
            'مركز اتصال عبر الهاتف والدردشة وواتساب والبريد والتواصل الاجتماعي بالعربية المصرية، والخليجية/السعودية، والإنجليزية B1/B2 وC1',
            'مبيعات وتوليد عملاء محتملين وفق معيار واضح لما يُحتسب كنتيجة يتم الاتفاق عليه قبل البدء',
            'تشغيل مباشر على Maqsam وZoho وOdoo وGoHighLevel مع تسجيل كامل للمكالمات',
            'لوحات متابعة حية بالإضافة إلى تقارير يومية وأسبوعية وشهرية وربع سنوية وبطاقات تقييم QA',
            'اتفاقيات سرية NDA مع كل عميل وكل عضو فريق، ووصول مقيد، وسياسة مكتوبة لحماية البيانات',
        ],
        markers: [
            { value: '3 أيام عمل', label: 'رد مباشر من قائد العمليات' },
            { value: 'سرية وحماية', label: 'اتفاقيات NDA ووصول مقيد وسياسة مكتوبة' },
        ],
        formTitle: 'حدّد نطاق خطتك المخصصة',
        formSubtitle: 'شاركنا أهدافك وسيرد عليك قائد العمليات خلال 3 أيام عمل.',
        inquiryType: 'طلب تسعير مخصص',
        focusLabel: 'ما الذي تريد بناءه أو توسيعه؟ *',
        focusOptions: [
            { value: 'Sales', label: 'المبيعات' },
            { value: 'Lead generation', label: 'توليد العملاء المحتملين' },
            { value: 'Contact center', label: 'مركز الاتصال' },
            { value: 'Other', label: 'أخرى' },
        ],
        messageLabel: 'تفاصيل إضافية (اختياري)',
        messagePlaceholder: 'الأسواق المستهدفة، ساعات التغطية، اللغات، أو عدد المقاعد التقريبي...',
        submitLabel: 'اطلب تسعيراً مخصصاً',
        submittingLabel: 'جارٍ إرسال الطلب...',
        faqEyebrow: 'يمكننا مساعدتك',
        faqHeading: 'الأسئلة الشائعة',
        faqEmailPrompt: 'هل لديك سؤال محدد؟ راسلنا مباشرة على',
        faqs: [
            {
                q: 'كيف يتم احتساب التكلفة في الخطة المخصصة؟',
                a: 'يتم تسعير كل مشروع عبر عرض مخصص يعتمد على عدد المقاعد، وساعات التغطية، واللغات (العربية المصرية، الخليجية/السعودية، الإنجليزية B1/B2 أو C1)، ونطاق القنوات. تحصل على فريق متكامل مُدار دون بنائه بنفسك.',
            },
            {
                q: 'كم تستغرق جلسة تحديد النطاق ومن يفضّل حضوره؟',
                a: 'تستغرق المكالمة نحو 25 دقيقة مع قائد العمليات لدينا لمراجعة قنواتك وأدواتك (Maqsam أو Zoho أو Odoo أو GoHighLevel) ومؤشرات الأداء. يُفضَّل حضور المؤسس أو مدير العمليات أو مدير المبيعات.',
            },
            {
                q: 'هل يوجد التزام تعاقدي طويل الأجل؟',
                a: 'لا. نعمل وفق معايير واضحة للنتائج ونمنحك مرونة إضافة وكلاء أو قنوات جديدة مع نمو حجم عملك دون عقود مقيدة لعدة سنوات.',
            },
            {
                q: 'هل يمكن دمج المبيعات وتوليد العملاء ومركز الاتصال في خطة واحدة؟',
                a: 'نعم. يبدأ العديد من عملائنا بفريق واحد ثم يضيفون أدواراً مساندة تحت إدارة حساب موحدة، ولوحات متابعة حية، ومعايير جودة QA مشتركة.',
            },
            {
                q: 'كيف تسير خطوات الإطلاق والتشغيل؟',
                a: 'نتبع خمس خطوات واضحة: الاكتشاف، الإعداد، التدريب، الإطلاق الفعلي، ومراقبة الجودة والتقارير—تشمل تهيئة الأدوات (Maqsam وZoho وOdoo وGoHighLevel)، وتدريب الوكلاء، ولوحات المتابعة الحية والتقارير اليومية والأسبوعية والشهرية والربع سنوية.',
            },
            {
                q: 'ماذا لو أردت معرفة نطاق تقريبي للتكلفة قبل الالتزام؟',
                a: 'أرسل لنا القنوات المطلوبة وعدد المقاعد التقريبي عبر النموذج أعلاه، وسنشاركك نطاقاً شفافاً وتصوراً أولياً عبر البريد دون أي ضغط للتعاقد.',
            },
        ],
    },
};
/* ============================================================================
 * STRUCTURED METADATA FOR SEO / ADMIN CMS COMPATIBILITY
 * ============================================================================ */
exports.PRICING_UI = {
    en: {
        pageTitle: 'Custom Operational Pricing | Insource',
        heroEyebrow: 'TAILORED ENGAGEMENT MODEL',
        heroHeadline: 'A CUSTOM OPERATIONAL PLAN TAILORED TO YOUR NEEDS',
        heroDescription: 'Every engagement is priced through a customized proposal scoped around your goals, channels, languages, and target market.',
        heroCtaText: 'CONTACT US FOR DETAILS',
        sectionHeadline: 'TAILORED PLAN · ZERO COOKIE-CUTTER TIERS',
        sectionDescription: 'Combine Sales, Lead generation, and Contact center operations in a single custom engagement scoped directly with our operations leads.',
        popularBadge: 'Tailored Plan',
        period: 'Custom Scope & Pricing',
        ctaText: 'CONTACT US FOR DETAILS',
        bottomHeadline: 'CONTACT US TO CONFIGURE YOUR TAILORED PLAN.',
        tiers: [
            {
                number: 'PLAN 01',
                name: 'Sales & Outreach',
                price: 'CUSTOM',
                period: 'TAILORED SCOPE',
                quota: '',
                features: [
                    'AI-assisted lead lists, cold email, cold calls, LinkedIn, WhatsApp, and appointment setting',
                    'Clear "What counts as a result" standard for every qualified meeting',
                    'Tracked on Zoho, Odoo, and GoHighLevel with live dashboards and full reports',
                ],
                recommended: true,
                ctaText: 'CONTACT US FOR DETAILS',
                ctaHref: '/contact',
            },
            {
                number: 'PLAN 02',
                name: 'Lead Generation',
                price: 'CUSTOM',
                period: 'TAILORED SCOPE',
                quota: '',
                features: [
                    'Qualified leads and live warm transfers for the US market (Solar, Real estate, Roofing, ACA, SSDI)',
                    'Prospects screened against your criteria and handed over live or with full notes',
                    'Recorded calls on Maqsam, QA scorecards, and daily, weekly, monthly, and quarterly reports',
                ],
                recommended: false,
                ctaText: 'CONTACT US FOR DETAILS',
                ctaHref: '/contact',
            },
            {
                number: 'PLAN 03',
                name: 'Contact Center',
                price: 'CUSTOM',
                period: 'TAILORED SCOPE',
                quota: '',
                features: [
                    'Phone, live chat, WhatsApp, email & ticketing, and social media support',
                    'Egyptian Arabic, Gulf/Saudi Arabic, English B1/B2, and English C1',
                    'NDAs, restricted access, written data protection policy, and live dashboards + full reporting',
                ],
                recommended: false,
                ctaText: 'CONTACT US FOR DETAILS',
                ctaHref: '/contact',
            },
        ],
    },
    ar: {
        pageTitle: 'خطط التشغيل المخصصة | إنسورس',
        heroEyebrow: 'نموذج تعاقد مرن ومخصص',
        heroHeadline: 'خطة تشغيلية مخصصة بالكامل لاحتياجات شركتك',
        heroDescription: 'يُحدَّد السعر لكل مشروع عبر عرض مخصص مصمم وفق أهدافك وقنواتك واللغات والأسواق المستهدفة.',
        heroCtaText: 'تواصل معنا للتفاصيل',
        sectionHeadline: 'خطة واحدة مخصصة — دون باقات جاهزة',
        sectionDescription: 'ادمج المبيعات وتوليد العملاء المحتملين ومركز الاتصال في خطة واحدة مرنة يتم تفصيلها مباشرة مع قادة التشغيل لدينا.',
        popularBadge: 'خطة مخصصة',
        period: 'نطاق وتسعير حسب الطلب',
        ctaText: 'تواصل معنا للتفاصيل',
        bottomHeadline: 'تواصل معنا الآن لتفصيل خطتك المخصصة.',
        tiers: [
            {
                number: 'خطة 01',
                name: 'المبيعات والتواصل الخارجي',
                price: 'مخصصة',
                period: 'نطاق مرن',
                quota: '',
                features: [
                    'قوائم عملاء مدعومة بالذكاء الاصطناعي، وبريد بارد، ومكالمات، ولينكدإن، وواتساب، وحجز مواعيد',
                    'معيار واضح لما يُحتسب كنتيجة لكل اجتماع مؤهل قبل البدء',
                    'متابعة عبر Zoho وOdoo وGoHighLevel مع لوحات حية وتقارير يومية وأسبوعية وشهرية وربع سنوية',
                ],
                recommended: true,
                ctaText: 'تواصل معنا للتفاصيل',
                ctaHref: '/ar/contact',
            },
            {
                number: 'خطة 02',
                name: 'توليد العملاء المحتملين',
                price: 'مخصصة',
                period: 'نطاق مرن',
                quota: '',
                features: [
                    'عملاء مؤهلون وتحويلات مباشرة للسوق الأمريكي (الطاقة الشمسية، العقارات، الأسقف، ACA، SSDI)',
                    'فحص العملاء وفق معاييرك وتسليمهم مباشرة أو بملاحظات كاملة',
                    'تسجيل المكالمات عبر Maqsam، وبطاقات QA، وتقارير يومية وأسبوعية وشهرية وربع سنوية',
                ],
                recommended: false,
                ctaText: 'تواصل معنا للتفاصيل',
                ctaHref: '/ar/contact',
            },
            {
                number: 'خطة 03',
                name: 'مركز الاتصال',
                price: 'مخصصة',
                period: 'نطاق مرن',
                quota: '',
                features: [
                    'دعم عبر الهاتف والدردشة الحية وواتساب والبريد والتذاكر والتواصل الاجتماعي',
                    'العربية المصرية، والعربية الخليجية/السعودية، والإنجليزية B1/B2 وC1',
                    'اتفاقيات سرية NDA، ووصول مقيد، وسياسة مكتوبة لحماية البيانات، ولوحات وتقارير شاملة',
                ],
                recommended: false,
                ctaText: 'تواصل معنا للتفاصيل',
                ctaHref: '/ar/contact',
            },
        ],
    },
};
//# sourceMappingURL=pricing.js.map