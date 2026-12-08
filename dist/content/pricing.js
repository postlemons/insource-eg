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
        description: 'We scope every engagement around your actual channel volume, sales targets, coverage hours, and tools. Tell us what you are building and we will put together a clear, tailored proposal.',
        sellingPoints: [
            'Customer care across voice, chat, email, and WhatsApp scoped to your hours',
            'BANT-qualified B2B outbound meetings vetted against your agreed ICP criteria',
            'Direct integration with your CRM, helpdesk, and reporting tools',
            'Dedicated teams operating from Egypt with structured QA and weekly reporting',
            'Flexible seat counts and shift hours without rigid multi-year lock-in',
        ],
        markers: [
            { value: '1 Business Day', label: 'Direct operations lead response' },
            { value: 'Mutual NDA', label: 'Available before sharing workflows' },
        ],
        formTitle: 'Scope your custom plan',
        formSubtitle: 'Tell us your goals and an operations lead will reply within 1 business day.',
        inquiryType: 'Custom Pricing Inquiry',
        focusLabel: 'What are you looking to scale? *',
        focusOptions: [
            { value: 'Digital CX & Customer Care', label: 'Digital CX & Customer Care' },
            { value: 'Outbound B2B Sales & Lead Generation', label: 'Outbound B2B Sales & Lead Generation' },
            { value: 'Technical Support (L1–L3)', label: 'Technical Support (L1–L3)' },
            { value: 'Strategy, CRM & Back-Office BPO', label: 'Strategy, CRM & Back-Office BPO' },
            { value: 'Combined Custom Operation', label: 'Combined Multi-Team Operation' },
        ],
        messageLabel: 'Brief notes (optional)',
        messagePlaceholder: 'Target markets, rough seat count, channels, or onboarding timeline...',
        submitLabel: 'Get Custom Pricing',
        submittingLabel: 'Sending request...',
        faqEyebrow: 'WE CAN HELP',
        faqHeading: 'Frequently Asked Questions',
        faqEmailPrompt: 'Have a specific question? Reach us directly at',
        faqs: [
            {
                q: 'How is custom pricing calculated?',
                a: 'Pricing is based on active seat count, shift coverage (business hours or extended shifts aligned to your time zones), languages, and channel scope. You pay for the exact operation you need without local hiring or infrastructure overhead.',
            },
            {
                q: 'How long is the scoping call and who should join?',
                a: 'Plan for 25 minutes with our operations lead to walk through your channels, CRM stack, and KPIs. Bringing a founder, Head of Sales, or CX lead helps us map an accurate scope right away.',
            },
            {
                q: 'Is there a long-term lock-in or commitment?',
                a: 'No. We work against clear SLA targets and give you room to scale seats up or down as demand shifts rather than locking you into rigid multi-year minimums.',
            },
            {
                q: 'Can we combine customer care, outbound sales, and tech support in one plan?',
                a: 'Yes. Many partners start with a single team and add adjacent roles under one operations lead, shared reporting, and unified QA standards.',
            },
            {
                q: 'How is team onboarding and launch scheduled?',
                a: 'Onboarding timelines are scoped during discovery based on seat count, languages, and tool complexity. Setup covers specialist allocation, CRM or helpdesk integration, playbook alignment, and QA calibration.',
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
        description: 'نحدد التكلفة بناءً على حجم العمل الفعلي، وأهداف المبيعات، وساعات التغطية، والأنظمة التي تستخدمها. شاركنا احتياجك لنجهّز لك عرضاً واضحاً ومباشراً.',
        sellingPoints: [
            'خدمة عملاء عبر الهاتف والدردشة وواتساب والبريد وفق ساعات التغطية المطلوبة',
            'اجتماعات B2B مؤهلة بمعيار BANT وفق شروط العميل المثالي المتفق عليها',
            'ربط مباشر مع أنظمة الـ CRM ومراكز الدعم ولوحات التقارير لديك',
            'فرق مخصصة من مصر مع مراجعات جودة وتقارير أسبوعية منتظمة',
            'مرونة في تعديل عدد المقاعد وساعات التغطية دون التزام طويل الأجل',
        ],
        markers: [
            { value: 'يوم عمل واحد', label: 'رد مباشر من قائد العمليات' },
            { value: 'اتفاقية NDA', label: 'متاحة قبل مشاركة تفاصيل العمل' },
        ],
        formTitle: 'حدّد نطاق خطتك المخصصة',
        formSubtitle: 'شاركنا أهدافك وسيرد عليك قائد العمليات خلال يوم عمل واحد.',
        inquiryType: 'طلب تسعير مخصص',
        focusLabel: 'ما الذي تريد بناءه أو توسيعه؟ *',
        focusOptions: [
            { value: 'Digital CX & Customer Care', label: 'تجربة وخدمة العملاء الرقمية' },
            { value: 'Outbound B2B Sales & Lead Generation', label: 'المبيعات الخارجية وتوليد الفرص B2B' },
            { value: 'Technical Support (L1–L3)', label: 'الدعم الفني (L1–L3)' },
            { value: 'Strategy, CRM & Back-Office BPO', label: 'الاستراتيجية وربط الـ CRM والمكاتب الخلفية' },
            { value: 'Combined Custom Operation', label: 'فريق متكامل (أكثر من خدمة)' },
        ],
        messageLabel: 'تفاصيل إضافية (اختياري)',
        messagePlaceholder: 'الأسواق المستهدفة، ساعات التغطية، أو عدد المقاعد التقريبي...',
        submitLabel: 'اطلب تسعيراً مخصصاً',
        submittingLabel: 'جارٍ إرسال الطلب...',
        faqEyebrow: 'يمكننا مساعدتك',
        faqHeading: 'الأسئلة الشائعة',
        faqEmailPrompt: 'هل لديك سؤال محدد؟ راسلنا مباشرة على',
        faqs: [
            {
                q: 'كيف يتم احتساب التكلفة في الخطة المخصصة؟',
                a: 'نحدد التسعير بناءً على عدد المقاعد الفعلية، واللغات المطلوبة، وساعات التغطية (ساعات العمل القياسية أو الورديات الممتدة حسب منطقتك الزمنية)، ومستوى التكامل التقني. تدفع فقط مقابل الفريق الذي تحتاجه.',
            },
            {
                q: 'كم تستغرق جلسة تحديد النطاق ومن يفضّل حضوره؟',
                a: 'تستغرق المكالمة نحو 25 دقيقة مع قائد العمليات لدينا لمراجعة قنواتك وأهدافك. يُفضَّل حضور المؤسس أو مدير العمليات أو مدير المبيعات لاتخاذ قرارات واضحة حول مؤشرات الأداء.',
            },
            {
                q: 'هل يوجد التزام تعاقدي طويل الأجل؟',
                a: 'لا. نبدأ بنطاق واضح ومؤشرات أداء متفق عليها، ويمكنك زيادة المقاعد أو تعديل التخصصات مع نمو حجم عملك دون عقود مقيدة لعدة سنوات.',
            },
            {
                q: 'هل يمكن دمج خدمة العملاء مع المبيعات الخارجية في خطة واحدة؟',
                a: 'نعم. يبدأ العديد من عملائنا بفريق دعم أو مبيعات ثم يضيفون أدواراً مساندة تحت إدارة حساب موحدة وتقارير جودة مشتركة.',
            },
            {
                q: 'كيف يتم تجهيز الفريق قبل الإطلاق؟',
                a: 'يتم تحديد الجدول الزمني خلال جلسة تحديد النطاق حسب تعقيد الأدوات واللغات، ويشمل تخصيص الفريق، وربط أنظمة الـ CRM ومراكز الدعم، ومراجعة نصوص العمل ومعايير الجودة قبل البدء الفعلي.',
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
        heroDescription: 'Every company has its own ticket volume, pipeline pace, markets, and tech stack. Contact our team to scope a dedicated plan built strictly around your goals.',
        heroCtaText: 'CONTACT US FOR DETAILS',
        sectionHeadline: 'TAILORED PLAN · ZERO COOKIE-CUTTER TIERS',
        sectionDescription: 'Combine customer care, outbound revenue generation, back-office BPO, and tech enablement in a single custom engagement scoped directly with our operations leads.',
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
                    'Flexible seat mix with business-hours or extended coverage staffing',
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
                    'Dedicated SDR & data research team sized to your pipeline goals',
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
    ar: {
        pageTitle: 'خطط التشغيل المخصصة | إنسورس',
        heroEyebrow: 'نموذج تعاقد مرن ومخصص',
        heroHeadline: 'خطة تشغيلية مخصصة بالكامل لاحتياجات شركتك',
        heroDescription: 'تختلف كل شركة في حجم طلباتها وأسواقها وأنظمتها. تواصل مع فريقنا لتفصيل خطة تشغيلية مصممة خصيصاً حول أهدافك.',
        heroCtaText: 'تواصل معنا للتفاصيل',
        sectionHeadline: 'خطة واحدة مخصصة — دون باقات جاهزة',
        sectionDescription: 'ادمج خدمة العملاء، والمبيعات الخارجية، وعمليات المكاتب الخلفية، والتمكين التقني في خطة واحدة مرنة يتم تفصيلها مباشرة مع قادة التشغيل لدينا.',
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
                    'مرونة كاملة في عدد المقاعد مع تغطية بساعات العمل أو ورديات ممتدة',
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
                    'فريق SDR وأبحاث بيانات بحجم يناسب أهداف خط مبيعاتك',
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
};
//# sourceMappingURL=pricing.js.map