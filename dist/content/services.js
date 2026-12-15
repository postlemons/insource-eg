"use strict";
/**
 * ============================================================================
 * SERVICES HUB & ALL 9 SERVICE PAGES (`/services` and `/services/:slug`)
 * ============================================================================
 * Edit the Services Hub header or any of the 9 service pages (hero, matrices,
 * deep dives, 1-2-3 rails, operating specs, and FAQs) right here.
 * ============================================================================
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SERVICES_HUB_UI = void 0;
exports.getAllServiceEditorialEntries = getAllServiceEditorialEntries;
exports.getServiceEditorialBySlug = getServiceEditorialBySlug;
exports.getAllServiceSlugs = getAllServiceSlugs;
exports.SERVICES_HUB_UI = {
    en: {
        hubTitle: "Contact Center & Sales Outsourcing Services | Insource",
        hubHeroHeadline: "Dedicated teams for customer care, sales, and operations.",
        hubHeroDescription: "Operating from Egypt, we run dedicated teams across customer support, outbound sales, technical helpdesks, and back-office operations.",
        hubHeroImage: "/images/editorial/service-strategy.webp",
        hubHeroImageAlt: "Insource contact center and sales outsourcing team",
        hubPrimaryCta: "Talk to our operations team",
        hubSecondaryCta: "Browse all services",
        hubIntroHeading: "Sales, lead generation, and contact center practices.",
        exploreCta: "View service",
        hubHeroStats: [
            { value: "3 Pillars", label: "Sales, Lead Gen & Contact Center" },
            { value: "200+", label: "Agents Trained and Deployed" },
        ],
        items: [],
    },
    ar: {
        hubTitle: "خدمات المبيعات وتوليد العملاء ومراكز الاتصال | إنسورس",
        hubHeroHeadline: "عمليات متخصصة لخدمة العملاء والمبيعات والتقنية.",
        hubHeroDescription: "نعمل من مصر لبناء وتشغيل فرق مخصصة تتكامل مع أدواتك اليومية دون أعباء التأسيس الداخلي.",
        hubHeroImage: "/images/editorial/service-strategy.webp",
        hubHeroImageAlt: "فرق المبيعات ومراكز الاتصال في إنسورس",
        hubPrimaryCta: "تحدث مع فريق التشغيل",
        hubSecondaryCta: "تصفح جميع الخدمات",
        hubIntroHeading: "المبيعات، وتوليد العملاء المحتملين، ومركز الاتصال.",
        exploreCta: "عرض التفاصيل",
        hubHeroStats: [
            { value: "3 محاور", label: "المبيعات، توليد العملاء، ومركز الاتصال" },
            { value: "200+", label: "وكيلاً تم تدريبهم ونشرهم" },
        ],
        items: [],
    },
};
// Reusable clean 24x24 hairline icon paths
const ICON_AUDIT = 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4';
const ICON_STACK = 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4';
const ICON_CADENCE = 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z';
const ICON_CHAT = 'M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z';
const ICON_TARGET = 'M12 3v3m0 12v3m9-9h-3M6 12H3m15.364 0a6.364 6.364 0 11-12.728 0 6.364 6.364 0 0112.728 0z';
const ICON_SHIELD = 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z';
const ICON_TERMINAL = 'M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z';
const SERVICE_RECORDS = [
    /* ============================================================================
     * 01 // DIGITAL CX  (Layout: channel-matrix)
     * ============================================================================ */
    {
        slug: 'digital-cx',
        number: '01',
        layoutVariant: 'channel-matrix',
        heroImage: '/images/editorial/blog-omnichannel-cx.webp',
        ctaBackdropImage: '/images/editorial/service-backoffice.webp',
        en: {
            name: 'Digital CX',
            seoTitle: 'Digital CX Operations | Insource',
            seoDescription: 'Unify WhatsApp, live chat, email, and social replies inside one bilingual customer desk managed from Cairo.',
            hubSummary: 'WhatsApp, live chat, email, and social customer replies unified inside one bilingual queue.',
            heroHeadline: 'Keep WhatsApp, chat, email, and social replies inside one queue.',
            heroDescription: 'Bilingual specialists run your written customer channels from one workspace so buyers never repeat themselves across platforms.',
            heroCtaText: 'Scope your Digital CX desk',
            heroImageAlt: 'Bilingual digital customer experience specialists working together across laptops and headsets',
            matrixSection: {
                heading: 'How every written channel runs inside one desk',
                intro: 'When each platform sits in a separate inbox, simple messages get answered twice while complex tickets stall. We route every channel through shared rules and one conversation history.',
                headers: ['Channel', 'Daily Desk Scope', 'Handoff & Quality Control'],
                rows: [
                    {
                        col1: 'WhatsApp Business',
                        col2: 'Order tracking, product questions, booking links, document collection, and structured follow-ups in Arabic and English.',
                        col3: 'Synced directly into your helpdesk with full thread history so finance or operations see context immediately.',
                    },
                    {
                        col1: 'Website Live Chat',
                        col2: 'Pre-purchase guidance, checkout troubleshooting, account help, and qualification handoff for high-intent buyers.',
                        col3: 'Concurrency caps per specialist keep written replies clear and personal instead of copy-pasted macros.',
                    },
                    {
                        col1: 'Support Email Desk',
                        col2: 'Multi-step inquiries, refund reviews, invoice requests, and vendor or partner correspondence with clear status updates.',
                        col3: 'Mandatory root-cause tags on closure feed weekly product and policy briefs back to your team.',
                    },
                    {
                        col1: 'Instagram & Messenger DMs',
                        col2: 'Campaign inquiries, store availability, delivery questions, and polite redirection of public complaints into private resolution.',
                        col3: 'Matched against existing customer records to prevent duplicate tickets across email and social.',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'Operational habits that keep written queues calm',
                intro: 'Speed alone causes repeat tickets. Our Cairo supervisors pair clean routing rules with continuous conversation review.',
                items: [
                    {
                        num: '01',
                        title: 'Single customer timeline across tools',
                        description: 'Before replying, specialists see prior emails, WhatsApp threads, and order status inside Zendesk, Freshdesk, Intercom, or HubSpot. Customers never have to restate an order number three times.',
                        output: 'Output: Unified channel routing rules & contact-matching workflow',
                    },
                    {
                        num: '02',
                        title: 'Dialect-accurate tone guides',
                        description: 'Egyptian Arabic, Gulf Arabic, and plain business English each carry different expectations for warmth and formality. We write living reply libraries tailored to your audience—never robotic machine translations.',
                        output: 'Output: Bilingual tone handbook & approved scenario replies',
                    },
                    {
                        num: '03',
                        title: 'Clean internal escalations',
                        description: 'When an issue requires billing approval, warehouse verification, or engineering review, specialists attach a concise summary, customer ID, and screenshots instead of forwarding raw chat logs.',
                        output: 'Output: Escalation matrix with internal owner routing',
                    },
                    {
                        num: '04',
                        title: 'Weekly ticket-driver reporting',
                        description: 'Every closed conversation carries a structured reason tag. Each week, your operations lead reviews the top friction drivers so your team can fix recurring checkout or policy bottlenecks.',
                        output: 'Output: Weekly QA scorecard & top-driver volume summary',
                    },
                ],
            },
            capabilitiesHeading: 'Core operating pillars',
            capabilities: [
                {
                    title: 'Unified inbox operations',
                    description: 'WhatsApp Business, web chat, email, Messenger, and Instagram routed into one helpdesk view with clear ticket ownership.',
                },
                {
                    title: 'Natural Arabic and English tone',
                    description: 'Written replies calibrated to your brand voice in Egyptian Arabic, Gulf Arabic, and plain English without stiff canned scripts.',
                },
                {
                    title: 'Structured tagging and escalation',
                    description: 'Consistent issue categorization and clean internal handoffs to billing, logistics, or account managers when edge cases arise.',
                },
                {
                    title: 'Recurring ticket QA and CSAT review',
                    description: 'Sampled conversation audits, response-time visibility, and weekly summaries flagging the product or policy issues driving volume.',
                },
            ],
            processHeading: 'How we launch your Digital CX desk',
            processSteps: [
                {
                    num: '1',
                    title: 'Channel audit & queue rules',
                    description: 'We map incoming volume across chat, WhatsApp, email, and social, then define priority queues, tone guides, and escalation paths.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'Operations leads mapping channel routing rules on a whiteboard',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'Desk setup & calibration',
                    description: 'We connect your helpdesk and messaging tools, onboard bilingual specialists, and score practice tickets until replies match your standards.',
                    image: '/images/editorial/blog-bilingual-qa.webp',
                    imageAlt: 'Bilingual CX team calibrating tone guides around a desk',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'Live coverage & weekly QA',
                    description: 'Specialists manage daily queues across your agreed operating hours, backed by scored conversation audits and weekly backlog reviews.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'Specialists managing live written customer support queues',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Channels & tools',
                    value: 'WhatsApp Business, web live chat, email, Messenger, Instagram DMs; Zendesk, Freshdesk, Intercom, Front, or HubSpot Service Hub.',
                },
                {
                    label: 'Core deliverables',
                    value: 'Channel tone playbook, ticket tag taxonomy, escalation matrix, and weekly QA and volume summaries.',
                },
                {
                    label: 'Team structure',
                    value: 'Dedicated bilingual specialists supervised by a Cairo operations lead and dedicated QA reviewer.',
                },
                {
                    label: 'Coverage & cadence',
                    value: 'Business hours or extended shift blocks scoped to Egypt, GCC, or U.S. time zones, with weekly operating reviews.',
                },
            ],
            faqsHeading: 'Common questions about Digital CX',
            faqs: [
                {
                    question: 'Do we have to switch helpdesk software to work with Insource?',
                    answer: 'No. Our specialists work directly inside your existing Zendesk, Freshdesk, Intercom, Front, or HubSpot workspace. If you do not yet have a unified inbox, we can help configure one during onboarding.',
                },
                {
                    question: 'Can the same team handle both Gulf Arabic and English customers?',
                    answer: 'Yes. We match bilingual specialists to your regional mix and calibrate written replies across Gulf Arabic, Egyptian Arabic, and clear English before go-live.',
                },
                {
                    question: 'How do we review quality once the desk is live?',
                    answer: 'Every week you receive sampled conversation scores covering accuracy, tone, CRM tagging, and escalation discipline, alongside a brief summary of the top recurring customer questions.',
                },
            ],
            closingHeadline: 'Bring every written channel under one disciplined desk.',
            closingSubtitle: 'Tell us your channels, tools, and coverage hours and we will outline a clear team scope.',
            closingCtaText: 'Talk to our operations team',
        },
        ar: {
            name: 'تجربة العملاء الرقمية',
            seoTitle: 'تجربة العملاء الرقمية | إنسورس',
            seoDescription: 'توحيد ردود واتساب والدردشة المباشرة والبريد ومنصات التواصل داخل مكتب دعم ثنائي اللغة يدار من القاهرة.',
            hubSummary: 'إدارة ردود واتساب والدردشة الفورية والبريد ومنصات التواصل في مسار واحد منظم.',
            heroHeadline: 'اجعل ردود واتساب والدردشة والبريد في طابور عمل واحد.',
            heroDescription: 'يدير متخصصون ثنائيو اللغة قنواتك المكتوبة من مساحة عمل موحدة حتى لا يضطر العميل لتكرار طلبه بين المنصات.',
            heroCtaText: 'حدّد نطاق مكتب الدعم الرقمي',
            heroImageAlt: 'متخصصو تجربة العملاء الرقمية يعملون معاً على إدارة قنوات الدعم المكتوبة',
            matrixSection: {
                heading: 'كيف تعمل كل قناة مكتوبة داخل مكتب واحد',
                intro: 'عندما تتوزع الرسائل على صناديق منفصلة، تُجاب الاستفسارات البسيطة مرتين وتتأخر الحالات المهمة. نجمع القنوات تحت قواعد توجيه واحدة وسجل عميل مشترك.',
                headers: ['القناة', 'نطاق التشغيل اليومي', 'التصعيد وضبط الجودة'],
                rows: [
                    {
                        col1: 'واتساب للأعمال',
                        col2: 'تتبع الطلبات، الإجابة عن تفاصيل الخدمات، إرسال روابط الحجز، واستكمال المستندات بالعربية والإنجليزية.',
                        col3: 'ربط مباشر بنظام التذاكر حتى يرى فريق التشغيل أو المالية سياق المحادثة كاملاً دون أسئلة مكررة.',
                    },
                    {
                        col1: 'الدردشة المباشرة بالموقع',
                        col2: 'مساعدة العملاء قبل الشراء، معالجة عقبات الدفع، دعم الحسابات، وتمرير الفرص الجادة لفريق المبيعات.',
                        col3: 'ضبط سقف المحادثات المتزامنة لكل أخصائي للحفاظ على ردود واضحة ومخصصة بعيداً عن النسخ واللصق.',
                    },
                    {
                        col1: 'البريد الإلكتروني للدعم',
                        col2: 'الطلبات متعددة الخطوات، مراجعات الاسترجاع، الفواتير، ومراسلات الشركاء بتحديثات حالة منتظمة.',
                        col3: 'وسم إلزامي لسبب التواصل عند إغلاق كل تذكرة لتغذية التقرير الأسبوعي بالأسباب المتكررة.',
                    },
                    {
                        col1: 'رسائل إنستغرام وماسنجر',
                        col2: 'استفسارات الحملات، توفر المنتجات، أسئلة التوصيل، ونقل الشكاوى العامة بسلاسة إلى معالجة خاصة.',
                        col3: 'مطابقة المحادثات مع ملفات العملاء الحالية لمنع تكرار التذاكر بين البريد ومنصات التواصل.',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'عادات تشغيلية تحفظ هدوء طوابير الرسائل',
                intro: 'السرعة وحدها تولّد تذاكر مكررة. يجمع مشرفو التشغيل لدينا في القاهرة بين قواعد التوجيه الدقيقة والمراجعة المستمرة للمحادثات.',
                items: [
                    {
                        num: '01',
                        title: 'سجل واحد للعميل عبر كل الأدوات',
                        description: 'قبل إرسال أي رد، يطّلع الأخصائي على البريد السابق ورسائل واتساب وحالة الطلب داخل Zendesk أو Freshdesk أو Intercom أو HubSpot، فلا يكرر العميل رقم طلبه أكثر من مرة.',
                        output: 'المخرج: قواعد توجيه موحدة وآلية ربط لسجل العميل',
                    },
                    {
                        num: '02',
                        title: 'أدلة نبرة متوافقة مع اللهجة والسياق',
                        description: 'العربية المصرية، والعربية الخليجية، والإنجليزية العملية لكل منها طابع خاص في اللباقة والوضوح. نبني مكتبة ردود حية تلائم جمهورك بعيداً عن الترجمة الآلية الجامدة.',
                        output: 'المخرج: دليل نبرة ثنائي اللغة ومكتبة سيناريوهات معتمدة',
                    },
                    {
                        num: '03',
                        title: 'تصعيد داخلي نظيف ومختصر',
                        description: 'عندما تحتاج الحالة لاعتماد مالي أو مراجعة مستودع أو تدخل تقني، يرفع الأخصائي ملخصاً محدداً برقم العميل ولقطات الشاشة بدلاً من تمرير سجل دردشة طويل.',
                        output: 'المخرج: مصفوفة تصعيد واضحة بمسؤوليات داخلية محددة',
                    },
                    {
                        num: '04',
                        title: 'تقرير أسبوعي بأسباب التذاكر',
                        description: 'تحمل كل محادثة مغلقة تصنيفاً دقيقاً للسبب. يراجع قائد العمليات أسبوعياً أبرز نقاط الاحتكاك لتتمكن من إصلاح أسباب التكرار من جذورها.',
                        output: 'المخرج: بطاقة تقييم جودة أسبوعية وملخص أبرز أسباب التواصل',
                    },
                ],
            },
            capabilitiesHeading: 'ركائز التشغيل الأساسية',
            capabilities: [
                {
                    title: 'إدارة صندوق وارد موحد',
                    description: 'ربط واتساب للأعمال، والدردشة الفورية، والبريد، ورسائل إنستغرام وماسنجر داخل نظام تذاكر واحد بملكية واضحة لكل محادثة.',
                },
                {
                    title: 'لغة عربية وإنجليزية طبيعية',
                    description: 'ردود مكتوبة متناغمة مع نبرة علامتك التجارية باللهجة المصرية والخليجية والإنجليزية الواضحة بعيداً عن القوالب الآلية الجامدة.',
                },
                {
                    title: 'تصنيف وتصعيد منظم',
                    description: 'وسم دقيق لأسباب التواصل وتمرير منظم للحالات الخاصة إلى فرق الفوترة أو التشغيل أو مديري الحسابات.',
                },
                {
                    title: 'مراجعة جودة دورية وتحليل رضا العملاء',
                    description: 'تدقيق عينات المحادثات، ومتابعة سرعة الاستجابة، وتقارير أسبوعية توضح أكثر الأسباب تكراراً لفتح التذاكر.',
                },
            ],
            processHeading: 'كيف نطلق مكتب الدعم الرقمي لديك',
            processSteps: [
                {
                    num: '1',
                    title: 'تدقيق القنوات وقواعد التوجيه',
                    description: 'نحصر حجم الرسائل الواردة عبر واتساب والدردشة والبريد، ثم نحدد أولويات الطوابير ودليل النبرة ومسارات التصعيد.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'قادة العمليات يخططون قواعد توجيه القنوات على لوحة العمل',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'تجهيز النظام ومعايرة الفريق',
                    description: 'نربط أدوات الدعم والمراسلة، ونؤهل المتخصصين، ونقيّم سيناريوهات تجريبية حتى تطابق الردود معاييرك.',
                    image: '/images/editorial/blog-bilingual-qa.webp',
                    imageAlt: 'فريق الجودة ثنائي اللغة يراجع معايير الردود المكتوبة',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'تشغيل يومي ومراجعة أسبوعية',
                    description: 'ندير الطوابير اليومية ضمن ساعات التغطية المتفق عليها مع بطاقات تقييم جودة ومراجعة أسبوعية لحجم التذاكر.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'متخصصو تجربة العملاء يديرون المحادثات المباشرة',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'القنوات والأدوات',
                    value: 'واتساب للأعمال، الدردشة المباشرة، البريد، ماسنجر، رسائل إنستغرام؛ Zendesk أو Freshdesk أو Intercom أو Front أو HubSpot.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'دليل نبرة الردود، هيكل تصنيف التذاكر، مصفوفة التصعيد، وتقرير أسبوعي للجودة وحجم المحادثات.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'متخصصون ثنائيو اللغة مخصصون لعلامتك تحت إشراف قائد فريق ومدقق جودة في القاهرة.',
                },
                {
                    label: 'التغطية والمتابعة',
                    value: 'مناوبات مضبوطة على ساعات عملك في مصر أو الخليج أو أمريكا مع اجتماع مراجعة أسبوعي.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول تجربة العملاء الرقمية',
            faqs: [
                {
                    question: 'هل نحتاج لتغيير نظام التذاكر الحالي للعمل مع إنسورس؟',
                    answer: 'لا، يعمل فريقنا مباشرة داخل حسابك الحالي على Zendesk أو Freshdesk أو Intercom أو Front أو HubSpot. وإذا لم يكن لديك صندوق موحد بعد، نساعدك في تهيئته أثناء التأسيس.',
                },
                {
                    question: 'هل يغطي الفريق اللهجة الخليجية والإنجليزية معاً؟',
                    answer: 'نعم، نختار متخصصين يتقنون العربية الخليجية والمصرية والإنجليزية العملية، ونعاير نبرة الردود قبل بدء التشغيل الفعلي.',
                },
                {
                    question: 'كيف نتابع جودة الردود بعد الإطلاق؟',
                    answer: 'تصلك أسبوعياً نتائج مراجعة عينات المحادثات من حيث الدقة والنبرة والتصنيف والالتزام بمسار التصعيد، إلى جانب ملخص أبرز أسئلة العملاء المتكررة.',
                },
            ],
            closingHeadline: 'وحّد جميع قنواتك المكتوبة تحت فريق منظم.',
            closingSubtitle: 'شاركنا قنواتك الحالية وساعات التغطية المطلوبة وسنعد لك تصوراً تشغيلياً واضحاً.',
            closingCtaText: 'تحدث مع فريق التشغيل',
        },
    },
    /* ============================================================================
     * 02 // CUSTOMER CARE  (Layout: contrast-scenarios)
     * ============================================================================ */
    {
        slug: 'customer-care',
        number: '02',
        layoutVariant: 'contrast-scenarios',
        heroImage: '/images/editorial/service-customer-care.webp',
        ctaBackdropImage: '/images/editorial/blog-pod-launch.webp',
        en: {
            name: 'Customer Care',
            seoTitle: 'Customer Care Operations | Insource',
            seoDescription: 'Dedicated bilingual voice and ticket support teams handling inquiries, appointment booking, and follow-ups from Cairo.',
            hubSummary: 'Dedicated bilingual voice and ticket teams for inquiries, scheduling, and customer follow-up.',
            heroHeadline: 'Voice and ticket teams that resolve customer calls without long queues.',
            heroDescription: 'Dedicated bilingual agents handle inbound inquiries, appointment booking, and retention follow-ups directly under your operating standards.',
            heroCtaText: 'Scope your customer care team',
            heroImageAlt: 'Dedicated bilingual customer care leads reviewing call workflows in a glass meeting room',
            contrastSection: {
                heading: 'What changes when support stops being an afterthought',
                intro: 'When front-desk staff or account managers answer phones between other jobs, callbacks slip and customer trust erodes quietly.',
                left: {
                    heading: 'Ad-hoc internal inbox & front desk',
                    subtitle: 'Common pattern before dedicated operations',
                    points: [
                        'Walk-in guests, billing tasks, and ringing phones compete for the same person’s attention.',
                        'Missed calls stack up with no systematic callback ownership or CRM logging.',
                        'Customers repeat context every time a shift changes or a different colleague picks up.',
                        'No call-quality rubric—service tone depends entirely on who happens to be free.',
                    ],
                },
                right: {
                    heading: 'Dedicated Cairo Customer Care desk',
                    subtitle: 'Structured under your brand and standards',
                    points: [
                        'Dedicated bilingual specialists answer exclusively in your brand name across agreed shift blocks.',
                        'Every call, confirmation, and callback attempt is logged cleanly in your CRM or booking tool.',
                        'Warm shift handovers pass open escalations forward so no customer falls between shifts.',
                        'Recorded call scoring and weekly coaching keep empathy, accuracy, and policy alignment steady.',
                    ],
                },
            },
            deepDiveSection: {
                heading: 'Care workflows our Cairo teams run daily',
                intro: 'We organize voice and ticket care around the exact interactions that protect retention and calendar utilization.',
                items: [
                    {
                        num: '01',
                        title: 'Inbound voice & order inquiries',
                        description: 'Agents answer product, account, delivery, and billing questions cleanly in Arabic and English while verifying identity and updating ticket records live on the call.',
                        output: 'Output: Branded voice greeting, verification SOP & live call disposition logs',
                    },
                    {
                        num: '02',
                        title: 'Clinic & service appointment coordination',
                        description: 'For healthcare groups, specialty clinics, and appointment-driven businesses, our team books slots directly inside your calendar, runs pre-visit confirmations, and backfills cancelled times from waitlists.',
                        output: 'Output: Two-step confirmation workflow & waitlist backfill sheet',
                    },
                    {
                        num: '03',
                        title: 'Retention & renewal outreach',
                        description: 'Structured post-onboarding check-ins, upcoming renewal reminders, and calm cancellation-recovery calls surface dissatisfaction early while there is still time to solve it.',
                        output: 'Output: Churn-reason log & weekly retention call summary',
                    },
                    {
                        num: '04',
                        title: 'Complaint de-escalation & VIP routing',
                        description: 'When an issue crosses policy limits, specialists follow a clear resolution ladder—documenting the facts, calming the caller, and escalating warm to your named lead with a concise brief.',
                        output: 'Output: De-escalation guide & structured incident summary template',
                    },
                ],
            },
            capabilitiesHeading: 'What we run inside Customer Care',
            capabilities: [
                {
                    title: 'Inbound voice and ticket care',
                    description: 'Order status, account support, policy guidance, and issue resolution answered clearly in your brand name across phone and email.',
                },
                {
                    title: 'Appointment and intake coordination',
                    description: 'Scheduling, confirmation calls, rescheduling, and patient or client reminders for clinics, healthcare groups, and service businesses.',
                },
                {
                    title: 'Proactive retention follow-ups',
                    description: 'Structured onboarding check-ins, renewal reminders, and cancellation-recovery calls logged directly inside your CRM.',
                },
                {
                    title: 'Call recording audits and coaching',
                    description: 'Weekly QA scoring on empathy, accuracy, and policy adherence paired with active floor coaching by Cairo team leads.',
                },
            ],
            processHeading: 'How we launch your Customer Care team',
            processSteps: [
                {
                    num: '1',
                    title: 'Knowledge base & call flows',
                    description: 'We document FAQs, booking rules, verification steps, and sensitive escalation protocols directly with your operations team.',
                    image: '/images/editorial/service-customer-care.webp',
                    imageAlt: 'Customer care leads structuring verification steps and call flows',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'Telephony integration & role-play',
                    description: 'We plug into your cloud phone system and CRM, certify agents on bilingual scenarios, and run supervised mock queues.',
                    image: '/images/editorial/blog-healthcare-clinic.webp',
                    imageAlt: 'Patient coordination specialist confirming appointment details on phone',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'Managed shifts & weekly calibration',
                    description: 'Dedicated agents cover your scheduled hours with shift handover logs, QA scorecards, and recurring calibration reviews.',
                    image: '/images/editorial/blog-bilingual-qa.webp',
                    imageAlt: 'Team leads reviewing weekly call scorecards with specialists',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Telephony & CRM',
                    value: 'Aircall, Five9, Genesys, RingCentral, Twilio, or your cloud PBX synced with HubSpot, Salesforce, Zendesk, or booking software.',
                },
                {
                    label: 'Core deliverables',
                    value: 'Bilingual call guide, verification and escalation SOPs, QA scoring rubric, and weekly call volume and resolution reports.',
                },
                {
                    label: 'Team structure',
                    value: 'Dedicated voice and ticket specialists paired with a supervisor and QA lead based in Cairo.',
                },
                {
                    label: 'Coverage & cadence',
                    value: 'Dedicated shift blocks tailored to Egypt, GCC, or U.S. peak windows, with backup coverage planning and weekly check-ins.',
                },
            ],
            faqsHeading: 'Common questions about Customer Care',
            faqs: [
                {
                    question: 'Will customers know they are speaking with an external center?',
                    answer: 'No. Agents are dedicated to your account, trained on your policies and internal tools, and answer exclusively in your brand name using your approved greetings and tone.',
                },
                {
                    question: 'Can you schedule directly inside clinic or service booking software?',
                    answer: 'Yes. Under mutual NDA and role-scoped credentials, our care specialists book, confirm, and reschedule appointments directly inside your existing clinic or CRM calendar.',
                },
                {
                    question: 'How do you handle busy seasonal peaks or agent leave?',
                    answer: 'Every dedicated pod is supervised by a Cairo team lead with cross-trained coverage planning so annual leave or predictable seasonal spikes do not leave lines unanswered.',
                },
            ],
            closingHeadline: 'Give every caller a calm, prepared specialist.',
            closingSubtitle: 'Share your expected call volume, languages, and shift hours to scope a dedicated customer care pod.',
            closingCtaText: 'Scope your care team',
        },
        ar: {
            name: 'خدمة العملاء',
            seoTitle: 'خدمة العملاء | إنسورس',
            seoDescription: 'فرق صوت وتذاكر مخصصة ثنائية اللغة لإدارة الاستفسارات وحجوزات المواعيد ومتابعة العملاء من القاهرة.',
            hubSummary: 'فرق مخصصة للصوت والتذاكر لإدارة الاستفسارات وحجوزات المواعيد ومتابعة رضا العملاء.',
            heroHeadline: 'فرق صوت وتذاكر تحل طلبات العملاء دون طوابير انتظار طويلة.',
            heroDescription: 'يتولى متخصصون مخصصون ثنائيو اللغة المكالمات الواردة، وتنسيق المواعيد، ومتابعة الاحتفاظ بالعملاء وفق معايير تشغيلك.',
            heroCtaText: 'حدّد نطاق فريق خدمة العملاء',
            heroImageAlt: 'قادة خدمة العملاء يراجعون مسارات المكالمات والردود في غرفة اجتماعات زجاجية',
            contrastSection: {
                heading: 'ما الذي يتغير عندما تصبح خدمة العملاء وظيفة مخصصة',
                intro: 'عندما يجيب موظفو الاستقبال أو مديرو الحسابات على الهاتف بين مهام أخرى، تتراكم المكالمات الفائتة وتضعف ثقة العميل تدريجياً.',
                left: {
                    heading: 'مكتب استقبال أو بريد غير مخصص',
                    subtitle: 'الوضع المعتاد قبل تأسيس فريق رعاية مستقل',
                    points: [
                        'تزاحم المراجعين ومهام الفوترة والهاتف على نفس الموظف في أوقات الذروة.',
                        'تراكم المكالمات الفائتة دون ملكية واضحة لإعادة الاتصال أو توثيق في الـ CRM.',
                        'اضطرار العميل لشرح مشكلته من جديد عند تغيّر المناوبة أو انتقال المكالمة.',
                        'غياب بطاقة تقييم موحدة للمكالمات؛ فتتفاوت جودة الرد بحسب وقت الفراغ.',
                    ],
                },
                right: {
                    heading: 'فريق خدمة عملاء مخصص من القاهرة',
                    subtitle: 'تشغيل منظم باسم علامتك ومعاييرك',
                    points: [
                        'متخصصون ثنائيو اللغة مخصصون لعلامتك حصراً ضمن مناوبات تغطية متفق عليها.',
                        'توثيق كل مكالمة وتأكيد موعد ومحاولة إعادة اتصال مباشرة في نظام الحجز أو الـ CRM.',
                        'تسليم منظم بين المناوبات لضمان متابعة الحالات المفتوحة دون انقطاع.',
                        'مراجعة دورية للمكالمات المسجلة وتدريب مستمر للحفاظ على اللباقة ودقة السياسات.',
                    ],
                },
            },
            deepDiveSection: {
                heading: 'مسارات الرعاية التي نديرها يومياً',
                intro: 'ننظّم عمليات الصوت والتذاكر حول التفاعلات التي تحمي ولاء العملاء وتشغيل المواعيد بشكل مباشر.',
                items: [
                    {
                        num: '01',
                        title: 'المكالمات الواردة واستفسارات الطلبات',
                        description: 'يجيب الأخصائيون على أسئلة المنتجات والحسابات والتوصيل والفوترة بوضوح بالعربية والإنجليزية، مع التحقق من هوية العميل وتحديث التذكرة أثناء المكالمة.',
                        output: 'المخرج: صيغة ترحيب معتمدة، دليل تحقق، وسجل نتائج مكالمات حي',
                    },
                    {
                        num: '02',
                        title: 'تنسيق مواعيد العيادات وشركات الخدمات',
                        description: 'في المجموعات الطبية والعيادات التخصصية وشركات الخدمات، يثبت الفريق المواعيد مباشرة في جدولك، ويجري تأكيدات ما قبل الزيارة، ويعوّض الإلغاءات من قائمة الانتظار.',
                        output: 'المخرج: بروتوكول تأكيد ثنائي الخطوة وسجل تعويض قائمة الانتظار',
                    },
                    {
                        num: '03',
                        title: 'مكالمات الاحتفاظ وتجديد الاشتراكات',
                        description: 'متابعات ما بعد التفعيل، وتذكير بالتجديد، ومكالمات استيعاب طلبات الإلغاء بهدوء لاكتشاف أسباب التذمر مبكراً قبل خسارة العميل.',
                        output: 'المخرج: سجل أسباب الإلغاء وملخص أسبوعي لمكالمات الاحتفاظ',
                    },
                    {
                        num: '04',
                        title: 'احتواء الشكاوى وتصعيد كبار العملاء',
                        description: 'عندما تتجاوز الحالة صلاحيات السياسة المعتادة، يتبع الأخصائي سلم معالجة واضحاً: يوثّق الحقائق، يهدّئ العميل، ويصعّد الحالة بملخص دقيق للمسؤول المختص.',
                        output: 'المخرج: دليل احتواء الشكاوى ونموذج ملخص تصعيد منظم',
                    },
                ],
            },
            capabilitiesHeading: 'ما نديره في خدمة العملاء',
            capabilities: [
                {
                    title: 'دعم صوتي وتذاكر وارد',
                    description: 'الرد باسم علامتك التجارية على استفسارات الطلبات والحسابات والسياسات عبر الهاتف والبريد بوضوح ودقة.',
                },
                {
                    title: 'حجز المواعيد والتنسيق',
                    description: 'جدولة المواعيد، ومكالمات التأكيد، وإعادة الجدولة، وتذكير المرضى أو العملاء للعيادات والمراكز الطبية وشركات الخدمات.',
                },
                {
                    title: 'متابعة استباقية للاحتفاظ بالعملاء',
                    description: 'مكالمات ما بعد التفعيل، وتجديد الاشتراكات، ومعالجة طلبات الإلغاء مع التوثيق المباشر في نظام الـ CRM.',
                },
                {
                    title: 'تدقيق المكالمات والتدريب المستمر',
                    description: 'تقييم أسبوعي للمكالمات المسجلة من حيث اللباقة ودقة المعلومة والالتزام بالسياسات تحت إشراف قادة الفرق في القاهرة.',
                },
            ],
            processHeading: 'كيف نطلق فريق خدمة العملاء لديك',
            processSteps: [
                {
                    num: '1',
                    title: 'قاعدة المعرفة ومسارات المكالمات',
                    description: 'نوثّق الأسئلة الشائعة وقواعد الحجز وخطوات التحقق ومسارات التصعيد الحساسة مباشرة مع فريقك.',
                    image: '/images/editorial/service-customer-care.webp',
                    imageAlt: 'قادة خدمة العملاء يوثقون مسارات المكالمات وقواعد الحجز',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'ربط الهاتف والتدريب العملي',
                    description: 'نربط نظام الاتصالات السحابي والـ CRM، ونعتمد المتخصصين على سيناريوهات ثنائية اللغة ومكالمات تجريبية تحت إشراف.',
                    image: '/images/editorial/blog-healthcare-clinic.webp',
                    imageAlt: 'أخصائي تنسيق مواعيد يراجع تأكيد الحجز عبر الهاتف',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'مناوبات مدارة ومعايرة أسبوعية',
                    description: 'يدير الفريق ساعات التغطية المتفق عليها مع سجلات تسليم بين المناوبات وبطاقات جودة ومراجعة أسبوعية.',
                    image: '/images/editorial/blog-bilingual-qa.webp',
                    imageAlt: 'قادة الفريق يراجعون بطاقات تقييم المكالمات الأسبوعية',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'أنظمة الاتصال والـ CRM',
                    value: 'Aircall أو Five9 أو Genesys أو RingCentral أو Twilio أو نظامك السحابي مربوطاً مع HubSpot أو Salesforce أو برامج الحجز.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'دليل المكالمات ثنائي اللغة، إجراءات التحقق والتصعيد، بطاقة تقييم الجودة، وتقرير أسبوعي لحجم المكالمات ونسب الحل.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'أخصائيو صوت وتذاكر مخصصون لحسابك مع مشرف مناوبة ومدقق جودة في القاهرة.',
                },
                {
                    label: 'التغطية والمتابعة',
                    value: 'مناوبات مرنة تغطي ساعات الذروة في مصر أو الخليج أو أمريكا مع خطط تغطية بديلة ومراجعة أسبوعية.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول خدمة العملاء',
            faqs: [
                {
                    question: 'هل يشعر العميل أنه يتحدث إلى جهة خارجية؟',
                    answer: 'لا؛ الفريق مخصص لحسابك فقط، ومدرّب على سياساتك وأدواتك الداخلية، ويجيب باسم علامتك التجارية وفق صيغ الترحيب والنبرة المعتمدة لديك.',
                },
                {
                    question: 'هل يمكن للفريق الحجز مباشرة داخل نظام العيادة أو برنامج المواعيد؟',
                    answer: 'نعم؛ بموجب اتفاقية عدم إفصاح وصلاحيات محددة الدور، يثبت الأخصائيون المواعيد ويؤكدونها ويعيدون جدولتها مباشرة داخل نظامك.',
                },
                {
                    question: 'كيف تتعاملون مع المواسم المزدحمة أو إجازات الموظفين؟',
                    answer: 'كل وحدة تشغيلية يشرف عليها قائد فريق في القاهرة مع تخطيط مسبق للتغطية البديلة، حتى لا تتأثر خطوط الاتصال خلال الإجازات أو فترات الذروة المتوقعة.',
                },
            ],
            closingHeadline: 'امنح كل متصل أخصائياً هادئاً ومستعداً لحل طلبه.',
            closingSubtitle: 'شاركنا حجم المكالمات المتوقع واللغات وساعات العمل لنصمم لك فريق رعاية عملاء مخصص.',
            closingCtaText: 'صمّم فريق خدمة العملاء',
        },
    },
    /* ============================================================================
     * 03 // SALES & GROWTH  (Layout: cadence-anatomy)
     * ============================================================================ */
    {
        slug: 'sales-growth',
        number: '03',
        layoutVariant: 'cadence-anatomy',
        heroImage: '/images/editorial/blog-bant-sales.webp',
        secondaryImage: '/images/editorial/service-digital-sales.webp',
        ctaBackdropImage: '/images/editorial/about-insource-reach.webp',
        en: {
            name: 'Sales & Growth',
            seoTitle: 'B2B Sales & Outbound Growth | Insource',
            seoDescription: 'End-to-end B2B outbound sales teams running ICP research, multi-channel outreach, qualification, and meeting handoff across MENA and the U.S.',
            hubSummary: 'End-to-end B2B outbound teams handling ICP targeting, prospecting, qualification, and meeting handoff.',
            heroHeadline: 'Build a steady B2B pipeline without expanding internal headcount.',
            heroDescription: 'Dedicated outbound teams research target accounts, run disciplined multi-channel outreach, qualify decision-makers, and hand over briefed meetings.',
            heroCtaText: 'Plan your outbound sales team',
            heroImageAlt: 'B2B outbound sales strategists planning account sequences around a wooden conference table',
            secondaryImageAlt: 'Outbound specialists reviewing prospect qualification notes on laptop and monitor',
            cadenceSection: {
                heading: 'Anatomy of a disciplined outbound cadence',
                intro: 'Volume blasts burn your addressable market and your sender reputation. We run a four-stage cadence built around verified contacts and relevant business triggers.',
                stages: [
                    {
                        num: '01',
                        title: 'ICP & Verified Account Lists',
                        description: 'We map target industries, company sizes, geographies, and decision-maker roles, verifying emails and direct lines before a single message leaves.',
                        artifact: 'Artifact: Clean ICP account sheet & bounce-checked contact list',
                    },
                    {
                        num: '02',
                        title: 'Multi-Channel Sequencing',
                        description: 'Short, plain-language emails paired with thoughtful LinkedIn touches and structured cold calls—written around real buyer bottlenecks, never generic pitch templates.',
                        artifact: 'Artifact: Approved EN / AR messaging sequences & call openers',
                    },
                    {
                        num: '03',
                        title: 'Live Qualification & Result Check',
                        description: 'Interested prospects are screened on a live conversation to confirm they know your business, want to learn more, and fit your target before booking your team.',
                        artifact: 'Artifact: Scored qualification scorecard logged inside your CRM',
                    },
                    {
                        num: '04',
                        title: 'Pre-Call Brief & Show-Up Protection',
                        description: 'Your account executive receives a crisp pre-call brief with stack context and stated triggers, while our SDR confirms attendance ahead of the meeting.',
                        artifact: 'Artifact: CRM meeting brief + attendance confirmation flow',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'What counts as a qualified meeting before it touches your calendar',
                intro: 'Account executives lose entire weeks when SDRs are compensated for raw calendar volume. We hold every handoff to four clear verification checkpoints.',
                items: [
                    {
                        num: '01',
                        title: 'Confirmed decision-maker or active champion',
                        description: 'We verify title, team scope, and purchasing involvement so your sales leaders spend time with directors, VPs, founders, or operational owners—not uninvolved researchers.',
                        output: 'Verified: Role title, org scope & buying committee context',
                    },
                    {
                        num: '02',
                        title: 'Named operational bottleneck',
                        description: 'Every prospect booked has articulated a concrete problem your offer addresses—not polite curiosity or a generic request to send a PDF deck.',
                        output: 'Verified: Prospect’s stated challenge captured in their own words',
                    },
                    {
                        num: '03',
                        title: 'Commercial fit & realistic scope',
                        description: 'Company profile, team size, and deal fit are checked against your minimum engagement criteria before a discovery slot is reserved.',
                        output: 'Verified: Target tier alignment & current vendor or stack notes',
                    },
                    {
                        num: '04',
                        title: 'Defined evaluation timeframe',
                        description: 'We confirm when the buyer expects to evaluate options and what next steps look like after discovery, separating active pipeline from long-term nurture.',
                        output: 'Verified: Target timeline & agreed discovery agenda',
                    },
                ],
            },
            capabilitiesHeading: 'What our outbound teams own',
            capabilities: [
                {
                    title: 'ICP definition and account research',
                    description: 'Building verified prospect lists by sector, geography, company size, and decision-maker role before outreach starts.',
                },
                {
                    title: 'Multi-channel B2B outreach',
                    description: 'Coordinated email sequences, LinkedIn touches, and cold calling tailored to MENA and U.S. commercial markets.',
                },
                {
                    title: 'Structured qualification before handoff',
                    description: 'Screening prospects on need, authority, fit, and buying timeline so account executives focus on real opportunities.',
                },
                {
                    title: 'Pre-call briefs and CRM logging',
                    description: 'Every booked meeting lands inside HubSpot or Salesforce with notes on current tools, context, and next steps.',
                },
            ],
            processHeading: 'How we build and run your outbound motion',
            processSteps: [
                {
                    num: '1',
                    title: 'ICP lock & messaging playbook',
                    description: 'We align on target verticals, buyer personas, objection handling, and what counts as a qualified meeting for your sales team.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'Sales operations leaders aligning on ICP criteria and qualification rules',
                    iconPath: ICON_TARGET,
                },
                {
                    num: '2',
                    title: 'Data, domains & sequence setup',
                    description: 'We verify contact records, configure clean sending infrastructure, and calibrate outbound messaging in English and Arabic.',
                    image: '/images/editorial/blog-crm-hygiene.webp',
                    imageAlt: 'Specialists organizing CRM pipeline stages and sending infrastructure',
                    iconPath: ICON_STACK,
                },
                {
                    num: '3',
                    title: 'Daily prospecting & weekly review',
                    description: 'SDRs run daily outreach blocks while operations leads review reply rates, meeting quality, and message iteration every week.',
                    image: '/images/editorial/blog-bant-sales.webp',
                    imageAlt: 'Outbound team reviewing reply telemetry and weekly booked meetings',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Markets & languages',
                    value: 'Egypt, Saudi Arabia, UAE, wider MENA, and U.S. B2B verticals across English and Arabic.',
                },
                {
                    label: 'Core deliverables',
                    value: 'Verified prospect lists, outreach copy, qualification criteria, pre-call CRM briefs, and weekly pipeline summaries.',
                },
                {
                    label: 'Team structure',
                    value: 'Dedicated B2B SDRs managed by a Cairo sales operations lead who handles QA, coaching, and iteration.',
                },
                {
                    label: 'CRM & visibility',
                    value: 'Direct execution inside your HubSpot, Salesforce, Pipedrive, or Apollo workspace with transparent activity logs.',
                },
            ],
            faqsHeading: 'Common questions about Sales & Growth',
            faqs: [
                {
                    question: 'Do we keep ownership of the prospect lists, playbooks, and CRM data?',
                    answer: 'Yes, 100%. All outreach runs inside your CRM or dedicated workspace so every verified contact, email sequence, call note, and account insight stays your company’s permanent asset.',
                },
                {
                    question: 'Can your SDRs prospect into both MENA and U.S. time zones?',
                    answer: 'Yes. Our Cairo teams operate across MENA business hours and U.S. Eastern / Central calling windows, adapting messaging tone to each regional buying culture.',
                },
                {
                    question: 'How do you protect our primary corporate email domain during outbound?',
                    answer: 'We never blast from your primary operational domain. Outbound runs on properly authenticated secondary domains (SPF, DKIM, DMARC) with conservative daily send pacing and list verification.',
                },
            ],
            closingHeadline: 'Keep your sales calendar filled with qualified conversations.',
            closingSubtitle: 'Share your target market, deal profile, and current sales workflow to scope a dedicated outbound team.',
            closingCtaText: 'Discuss your outbound scope',
        },
        ar: {
            name: 'المبيعات والنمو',
            seoTitle: 'المبيعات وتطوير الأعمال B2B | إنسورس',
            seoDescription: 'فرق مبيعات خارجية B2B متكاملة من أبحاث السوق وتحديد العميل المثالي حتى التأهيل وحجز الاجتماعات في الشرق الأوسط وأمريكا.',
            hubSummary: 'فرق مبيعات خارجية B2B تدير البحث عن الحسابات والتواصل متعدد القنوات وتأهيل الفرص.',
            heroHeadline: 'ابنِ خط مبيعات B2B منتظماً دون أعباء التوظيف الداخلي.',
            heroDescription: 'تتولى فرق المبيعات الخارجية حصر الحسابات المستهدفة، والتواصل متعدد القنوات، وتأهيل أصحاب القرار قبل تسليم الاجتماعات لفريقك.',
            heroCtaText: 'خطط لفريق المبيعات الخارجية',
            heroImageAlt: 'فريق استراتيجيات المبيعات B2B يخطط لحملات التواصل حول طاولة العمل',
            secondaryImageAlt: 'متخصصو المبيعات يراجعون بطاقات تأهيل العملاء على الحاسوب',
            cadenceSection: {
                heading: 'تشريح حملة مبيعات خارجية منضبطة',
                intro: 'الإرسال العشوائي يستهلك سوقك المستهدف ويضر بسمعة نطاقك. نعمل بإيقاع من أربع مراحل يرتكز على بيانات موثقة ومحفزات حقيقية.',
                stages: [
                    {
                        num: '01',
                        title: 'قوائم حسابات موثقة وفق الـ ICP',
                        description: 'نحدد القطاعات وأحجام الشركات والأسواق وأصحاب القرار، ونتحقق من صحة البريد وأرقام التواصل قبل إرسال أول رسالة.',
                        artifact: 'المخرج: قائمة حسابات نظيفة ومفحوصة ضد الارتداد',
                    },
                    {
                        num: '02',
                        title: 'تواصل متسلسل متعدد القنوات',
                        description: 'رسائل بريد مختصرة وواضحة متكاملة مع تواصل مدروس على لينكدإن ومكالمات منظمة تخاطب تحدياً فعلياً بعيداً عن النصوص النمطية.',
                        artifact: 'المخرج: نصوص تواصل معتمدة بالعربية والإنجليزية وافتتاحيات مكالمات',
                    },
                    {
                        num: '03',
                        title: 'تأهيل حي وفحص الملاءمة',
                        description: 'نجري محادثة تأهيل للتحقق من صلاحية القرار، ووجود حاجة تشغيلية فعلية، والملاءمة التجارية، والجدول الزمني قبل حجز موعد فريقك.',
                        artifact: 'المخرج: بطاقة تأهيل مكتملة مسجلة داخل الـ CRM',
                    },
                    {
                        num: '04',
                        title: 'ملخص ما قبل الاجتماع وتأكيد الحضور',
                        description: 'يستلم مسؤول المبيعات ملخصاً واضحاً عن أنظمة العميل ودوافعه قبل الموعد، بينما يؤكد فريقنا الحضور لتقليل التغيب.',
                        artifact: 'المخرج: ملخص اجتماع في الـ CRM ومسار تأكيد حضور',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'ما الذي نعتبره اجتماعاً مؤهلاً قبل دخوله إلى جدولك',
                intro: 'يهدر مسؤولو المبيعات أسابيع كاملة عندما يُقاس أداء فرق الـ SDR بعدد المواعيد الخام فقط. نخضع كل تسليم لأربع نقاط تحقق واضحة.',
                items: [
                    {
                        num: '01',
                        title: 'صاحب قرار فعلي أو داعم داخلي مؤثر',
                        description: 'نتحقق من المسمى الوظيفي ونطاق المسؤولية والمشاركة في التقييم حتى يلتقي فريقك بمديرين ومؤسسين وأصحاب قرار، لا بموظفين لجمع العروض.',
                        output: 'موثّق: المسمى الوظيفي ونطاق الصلاحية وسياق لجنة الشراء',
                    },
                    {
                        num: '02',
                        title: 'تحدٍ تشغيلي واضح ومسمّى',
                        description: 'كل عميل محجوز يكون قد عبّر عن مشكلة فعلية تعالجها خدمتك، وليس مجرد فضول عابر أو طلب إرسال ملف تعريفي.',
                        output: 'موثّق: التحدي المصرّح به كما وصفه العميل',
                    },
                    {
                        num: '03',
                        title: 'ملاءمة تجارية ونطاق واقعي',
                        description: 'نراجع حجم الشركة وطبيعة الطلب مقابل الحد الأدنى المناسب لنموذج عملك قبل حجز وقت الاستكشاف.',
                        output: 'موثّق: توافق الحجم وملاحظات الأدوات أو المزودين الحاليين',
                    },
                    {
                        num: '04',
                        title: 'إطار زمني محدد للتقييم',
                        description: 'نؤكد توقيت نية التقييم والخطوة التالية المتوقعة بعد المكالمة لفصل الفرص النشطة عن المتابعة طويلة الأمد.',
                        output: 'موثّق: نافذة التقييم المستهدفة وأجندة الاجتماع المتفق عليها',
                    },
                ],
            },
            capabilitiesHeading: 'ما تتولاه فرق المبيعات الخارجية',
            capabilities: [
                {
                    title: 'تحديد العميل المثالي وبناء القوائم',
                    description: 'بناء قوائم حسابات موثقة حسب القطاع والسوق وحجم الشركة وأصحاب القرار قبل إطلاق أي حملة تواصل.',
                },
                {
                    title: 'تواصل B2B متعدد القنوات',
                    description: 'حملات منسّقة عبر البريد الإلكتروني ولينكدإن والمكالمات المباشرة بما يناسب أسواق الشرق الأوسط والسوق الأمريكي.',
                },
                {
                    title: 'تأهيل منظم قبل تسليم الاجتماع',
                    description: 'فحص الاحتياج وصلاحية القرار والملاءمة والجدول الزمني حتى يركز فريق الإغلاق لديك على فرص حقيقية.',
                },
                {
                    title: 'ملخصات ما قبل الاجتماع وتوثيق الـ CRM',
                    description: 'يصل كل اجتماع محجوز إلى HubSpot أو Salesforce مصحوباً بملاحظات عن الأدوات الحالية والسياق والخطوة التالية.',
                },
            ],
            processHeading: 'كيف نؤسس ونشغّل منظومة المبيعات الخارجية',
            processSteps: [
                {
                    num: '1',
                    title: 'اعتماد معايير الـ ICP ودليل الرسائل',
                    description: 'نتفق على القطاعات المستهدفة، وشخصيات المشترين، والرد على الاعتراضات، وشروط الاجتماع المؤهل لفريقك.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'قادة عمليات المبيعات يحددون معايير العميل المثالي وقواعد التأهيل',
                    iconPath: ICON_TARGET,
                },
                {
                    num: '2',
                    title: 'تجهيز البيانات والنطاقات والحملات',
                    description: 'نوثّق بيانات التواصل، ونجهز البنية التقنية للإرسال، ونعاير نصوص المراسلة بالعربية والإنجليزية.',
                    image: '/images/editorial/blog-crm-hygiene.webp',
                    imageAlt: 'فريق التقنية ينظّم مراحل الـ CRM وبنية الإرسال',
                    iconPath: ICON_STACK,
                },
                {
                    num: '3',
                    title: 'تواصل يومي ومراجعة أسبوعية',
                    description: 'ينفذ فريق الـ SDR التواصل اليومي بينما يراجع قائد عمليات المبيعات نسب الرد وجودة الاجتماعات أسبوعياً.',
                    image: '/images/editorial/blog-bant-sales.webp',
                    imageAlt: 'فريق المبيعات يراجع مؤشرات الرد والاجتماعات الأسبوعية',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'الأسواق واللغات',
                    value: 'مصر والسعودية والإمارات والشرق الأوسط والقطاعات المستهدفة في السوق الأمريكي بالعربية والإنجليزية.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'قوائم عملاء موثقة، نصوص الحملات، معايير التأهيل، ملخصات الـ CRM قبل الاجتماع، وتقارير خط مبيعات أسبوعية.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'أخصائيو تطوير أعمال B2B مخصصون لحسابك تحت إشراف قائد عمليات مبيعات في القاهرة يتولى الجودة والتطوير.',
                },
                {
                    label: 'الـ CRM والشفافية',
                    value: 'تنفيذ مباشر داخل حسابك في HubSpot أو Salesforce أو Pipedrive أو Apollo بسجل نشاط واضح بالكامل.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول المبيعات والنمو',
            faqs: [
                {
                    question: 'هل نحتفظ بملكية قوائم العملاء والنصوص وبيانات الـ CRM؟',
                    answer: 'نعم بالكامل؛ يجري كل العمل داخل نظام الـ CRM أو مساحة العمل الخاصة بك، لتبقى القوائم والرسائل وملاحظات المكالمات أصلاً دائماً لشركتك.',
                },
                {
                    question: 'هل يغطي الفريق كلاً من منطقة الشرق الأوسط والسوق الأمريكي؟',
                    answer: 'نعم؛ تعمل فرقنا من القاهرة وفق ساعات العمل في الشرق الأوسط ونوافذ الاتصال في السوق الأمريكي، مع مواءمة أسلوب التواصل لثقافة كل سوق.',
                },
                {
                    question: 'كيف تحمون نطاق بريد شركتنا الرئيسي أثناء الحملات الخارجية؟',
                    answer: 'لا نرسل حملات خارجية من نطاقك التشغيلي الأساسي؛ بل نستخدم نطاقات فرعية موثقة بسجلات SPF وDKIM وDMARC مع وتيرة إرسال متدرجة وفحص مستمر للقوائم.',
                },
            ],
            closingHeadline: 'حافظ على جدول مبيعاتك ممتلئاً بمحادثات مؤهلة.',
            closingSubtitle: 'شاركنا سوقك المستهدف وطبيعة صفقاتك وسنعد خطة تشغيل واضحة لفريق المبيعات الخارجية.',
            closingCtaText: 'ناقش نطاق فريق المبيعات',
        },
    },
    /* ============================================================================
     * 04 // DIGITAL SALES  (Layout: diagnostic-table)
     * ============================================================================ */
    {
        slug: 'digital-sales',
        number: '04',
        layoutVariant: 'diagnostic-table',
        heroImage: '/images/editorial/service-digital-sales.webp',
        ctaBackdropImage: '/images/editorial/service-backoffice.webp',
        en: {
            name: 'Digital Sales',
            seoTitle: 'Digital Sales & Inbound Conversion | Insource',
            seoDescription: 'Turn paid ad inquiries, WhatsApp chats, website forms, and social DMs into booked consultations and closed orders.',
            hubSummary: 'Fast bilingual response and structured follow-up that convert inbound inquiries into booked sales.',
            heroHeadline: 'Convert inbound ads, forms, and WhatsApp leads before they go cold.',
            heroDescription: 'Dedicated digital sales reps respond promptly across messaging and web channels, answer buyer questions, and guide leads to booking or checkout.',
            heroCtaText: 'Scope your digital sales desk',
            heroImageAlt: 'Digital sales specialists reviewing inbound lead threads and conversion notes together',
            matrixSection: {
                heading: 'Where inbound demand leaks—and how our desk catches it',
                intro: 'Most businesses spend aggressively on paid acquisition only to lose warm buyers inside slow DMs, unworked forms, and unanswered quotes.',
                headers: ['Leak Point', 'Why Warm Buyers Drop Off', 'How Our Digital Sales Desk Fixes It'],
                rows: [
                    {
                        col1: 'Paid Ad Forms (Meta / Google)',
                        col2: 'Leads submit during evening or busy hours and wait until the next afternoon for a generic callback.',
                        col3: 'Instant routing into our bilingual desk for prompt WhatsApp and phone outreach aligned with the exact ad offer.',
                    },
                    {
                        col1: 'WhatsApp & Social DMs',
                        col2: 'Buyers ask pricing or availability questions and get one-word replies with no next step.',
                        col3: 'Consultative written selling that clarifies fit, handles common objections, and sends direct booking or checkout links.',
                    },
                    {
                        col1: 'Sent Quotes & Proposals',
                        col2: 'Salespeople send a price list and never follow up systematically once the prospect goes quiet.',
                        col3: 'Structured multi-day follow-up cadences that check questions, offer payment clarity, and close stalled decisions.',
                    },
                    {
                        col1: 'Dormant CRM Inquiries',
                        col2: 'Hundreds of past leads sit untouched in spreadsheets after a single unanswered call.',
                        col3: 'Disciplined reactivation blocks re-engage warm contacts politely and log clean disposition outcomes.',
                    },
                ],
            },
            capabilitiesHeading: 'What our Digital Sales desk runs daily',
            capabilities: [
                {
                    title: 'Fast inbound lead response',
                    description: 'Picking up Meta, Google, website form, and WhatsApp inquiries promptly while buyer intent is still high.',
                    deliverable: 'Unified inbound queue synced to your ad & form sources',
                },
                {
                    title: 'Consultative chat-to-sale handling',
                    description: 'Answering pricing, packaging, and product fit questions naturally in Arabic and English rather than sending dead-end links.',
                    deliverable: 'Objection playbook & consultative messaging guide',
                },
                {
                    title: 'Structured follow-up cadences',
                    description: 'Consistent follow-ups on open quotes, stalled carts, and unconfirmed bookings until a clear outcome is logged.',
                    deliverable: 'CRM follow-up stages & disposition tracking',
                },
                {
                    title: 'Conversion attribution reporting',
                    description: 'Tagging lead source, objection patterns, and close reasons so your marketing spend focuses on campaigns that convert.',
                    deliverable: 'Weekly source-to-booking conversion breakdown',
                },
            ],
            processHeading: 'How we launch your Digital Sales desk',
            processSteps: [
                {
                    num: '1',
                    title: 'Lead flow & offer mapping',
                    description: 'We audit ad forms, landing pages, WhatsApp entry points, and common buyer objections to design a clean conversion path.',
                    image: '/images/editorial/service-digital-sales.webp',
                    imageAlt: 'Digital sales leads reviewing ad form routing and messaging scripts',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'CRM routing & rep calibration',
                    description: 'We connect lead sources into your CRM, train reps on consultative selling and objection handling, and test live routing.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'Bilingual reps calibrating WhatsApp and chat sales conversations',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'Active conversion & weekly feedback',
                    description: 'Reps work inbound queues daily and share weekly notes with your marketing team on lead quality and winning angles.',
                    image: '/images/editorial/about-analytics.webp',
                    imageAlt: 'Architectural view representing structured commercial performance visibility',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Lead sources & tools',
                    value: 'Meta Lead Ads, Google Ads forms, WhatsApp Business, Instagram DMs, web chat, HubSpot, Kommo, or Zoho CRM.',
                },
                {
                    label: 'Core deliverables',
                    value: 'Inbound response playbook, objection guide, CRM stage pipeline, and weekly source-to-conversion reporting.',
                },
                {
                    label: 'Team structure',
                    value: 'Dedicated bilingual inside sales reps overseen by a Cairo team lead focused on response speed and closing hygiene.',
                },
                {
                    label: 'Coverage & cadence',
                    value: 'Shift blocks matched to your campaign peak hours across Egypt, GCC, or U.S. markets, reviewed weekly.',
                },
            ],
            faqsHeading: 'Common questions about Digital Sales',
            faqs: [
                {
                    question: 'How is Digital Sales different from Customer Care?',
                    answer: 'Customer Care resolves support issues for existing buyers. Digital Sales focuses specifically on revenue conversion—handling inbound ads, pricing inquiries, quote follow-ups, and guiding new prospects to book or purchase.',
                },
                {
                    question: 'Can your team work directly alongside our media buyer or marketing agency?',
                    answer: 'Yes. Every week we pass structured feedback on which ad sets produce qualified conversations versus low-intent clicks so your media team can sharpen targeting.',
                },
                {
                    question: 'What industries benefit most from a dedicated Digital Sales desk?',
                    answer: 'Clinics, real estate, education, B2B software demos, automotive, home services, and high-ticket retail—anywhere buyers ask questions over WhatsApp, chat, or phone before committing.',
                },
            ],
            closingHeadline: 'Stop losing paid demand in slow inboxes.',
            closingSubtitle: 'Tell us where your inbound leads arrive today and we will map a focused conversion desk.',
            closingCtaText: 'Scope your digital sales desk',
        },
        ar: {
            name: 'المبيعات الرقمية',
            seoTitle: 'المبيعات الرقمية وتحويل الطلبات الواردة | إنسورس',
            seoDescription: 'تحويل استفسارات الإعلانات ورسائل واتساب ونماذج الموقع والتواصل الاجتماعي إلى حجوزات ومبيعات فعلية.',
            hubSummary: 'استجابة سريعة ومتابعة منظمة لتحويل استفسارات الإعلانات وواتساب إلى مبيعات وحجوزات.',
            heroHeadline: 'حوّل استفسارات الإعلانات وواتساب قبل أن تبرد نية الشراء.',
            heroDescription: 'يتولى ممثلو المبيعات الرقمية الرد السريع عبر قنوات المراسلة والموقع، والإجابة عن أسئلة المشتري، وتوجيهه حتى الحجز أو إتمام الشراء.',
            heroCtaText: 'حدّد نطاق مكتب المبيعات الرقمية',
            heroImageAlt: 'متخصصو المبيعات الرقمية يراجعون استفسارات العملاء ومسارات التحويل',
            matrixSection: {
                heading: 'أين يتسرب الطلب الوارد—وكيف يلتقطه مكتبنا',
                intro: 'تنفق كثير من الشركات بسخاء على الإعلانات ثم تفقد المشترين الجاهزين بسبب بطء الرسائل أو إهمال النماذج أو ترك عروض الأسعار دون متابعة.',
                headers: ['نقطة التسرب', 'لماذا يتراجع المشتري', 'كيف يعالجها مكتب المبيعات الرقمية'],
                rows: [
                    {
                        col1: 'نماذج إعلانات ميتا وجوجل',
                        col2: 'يُسجل العميل في المساء أو وقت الذروة وينتظر حتى اليوم التالي لتلقي مكالمة عامة.',
                        col3: 'توجيه فوري لمكتبنا ثنائي اللغة للتواصل السريع عبر واتساب والهاتف وفق تفاصيل العرض الإعلاني نفسه.',
                    },
                    {
                        col1: 'رسائل واتساب والتواصل الاجتماعي',
                        col2: 'يسأل العميل عن السعر أو التفاصيل فيتلقى رداً مقتضباً دون توجيه للخطوة التالية.',
                        col3: 'بيع استشاري مكتوب يوضح الملاءمة، ويعالج الاعتراضات الشائعة، ويرسل رابط الحجز أو الدفع مباشرة.',
                    },
                    {
                        col1: 'عروض الأسعار المرسلة',
                        col2: 'يُرسل عرض السعر ثم يتوقف الفريق عن المتابعة المنتظمة بمجرد انشغال العميل.',
                        col3: 'جدول متابعة هادئ على عدة أيام يجيب عن الاستفسارات ويوضح خيارات الدفع حتى حسم القرار.',
                    },
                    {
                        col1: 'العملاء القدامى في الـ CRM',
                        col2: 'تتراكم مئات الطلبات غير المستكملة في الجداول بعد محاولة اتصال واحدة لم يُجب عليها.',
                        col3: 'حملات إعادة تنشيط منظمة تعيد فتح المحادثة بلباقة وتوثّق النتيجة النهائية بدقة.',
                    },
                ],
            },
            capabilitiesHeading: 'ما ينفذه مكتب المبيعات الرقمية يومياً',
            capabilities: [
                {
                    title: 'استجابة فورية للطلبات الواردة',
                    description: 'التقاط استفسارات إعلانات ميتا وجوجل ونماذج الموقع وواتساب بينما لا يزال اهتمام المشتري في ذروته.',
                    deliverable: 'طابور وارد موحد مربوط بمصادر الإعلانات والنماذج',
                },
                {
                    title: 'بيع استشاري عبر المحادثة',
                    description: 'شرح الأسعار والباقات وملاءمة العرض بلغة عربية وإنجليزية طبيعية بدلاً من إرسال روابط صامتة.',
                    deliverable: 'دليل معالجة الاعتراضات ونصوص المحادثات البيعية',
                },
                {
                    title: 'متابعة منظمة للفرص المفتوحة',
                    description: 'جدول متابعة منتظم لعروض الأسعار والسلات المتوقفة والمواعيد غير المؤكدة حتى تسجيل نتيجة واضحة.',
                    deliverable: 'مراحل متابعة واضحة وسجل نتائج داخل الـ CRM',
                },
                {
                    title: 'تقارير تحويل وملاحظات للحملات',
                    description: 'تصنيف مصادر الطلبات وأسباب الرفض والإغلاق لتوجيه ميزانيتك التسويقية نحو الحملات الأكثر تحقيقاً للمبيعات.',
                    deliverable: 'تقرير أسبوعي لتحويل كل مصدر إعلاني إلى حجز أو بيع',
                },
            ],
            processHeading: 'كيف نطلق مكتب المبيعات الرقمية لديك',
            processSteps: [
                {
                    num: '1',
                    title: 'تحليل مسار الطلبات والعروض',
                    description: 'ندقق نماذج الإعلانات وصفحات الهبوط ونقاط دخول واتساب وأبرز اعتراضات المشترين لرسم مسار تحويل سلس.',
                    image: '/images/editorial/service-digital-sales.webp',
                    imageAlt: 'فريق المبيعات الرقمية يحلل مسار الإعلانات والردود البيعية',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'ربط الـ CRM ومعايرة الممثلين',
                    description: 'نربط مصادر الطلبات داخل نظام الـ CRM، ونؤهل الفريق على البيع الاستشاري ومعالجة الاعتراضات، ونختبر التوجيه.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'فريق ثنائي اللغة يختبر محادثات واتساب والدردشة البيعية',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'تحويل يومي وتغذية راجعة أسبوعية',
                    description: 'يعمل الفريق على الطوابير الواردة يومياً ويشارك فريق التسويق ملاحظات أسبوعية حول جودة الطلبات وزوايا الإقناع.',
                    image: '/images/editorial/about-analytics.webp',
                    imageAlt: 'رؤية تشغيلية منظمة لمؤشرات التحويل والأداء التجاري',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'مصادر الطلبات والأدوات',
                    value: 'إعلانات ميتا وجوجل، واتساب للأعمال، رسائل إنستغرام، دردشة الموقع، HubSpot أو Kommo أو Zoho CRM.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'دليل الاستجابة الواردة، دليل معالجة الاعتراضات، مراحل الـ CRM، وتقرير أسبوعي لمعدلات التحويل حسب المصدر.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'ممثلو مبيعات رقمية ثنائيو اللغة مخصصون لحسابك تحت إشراف قائد فريق في القاهرة يتابع السرعة وجودة الإغلاق.',
                },
                {
                    label: 'التغطية والمتابعة',
                    value: 'مناوبات مضبوطة على أوقات ذروة الحملات الإعلانية في مصر أو الخليج أو أمريكا مع مراجعة أسبوعية.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول المبيعات الرقمية',
            faqs: [
                {
                    question: 'ما الفرق بين المبيعات الرقمية وخدمة العملاء؟',
                    answer: 'خدمة العملاء تركز على دعم المشترين الحاليين وحل مشكلاتهم، أما المبيعات الرقمية فتركز على الإيرادات: الرد السريع على الإعلانات، وشرح الأسعار، ومتابعة العروض حتى الحجز أو الشراء.',
                },
                {
                    question: 'هل ينسّق الفريق مع مسؤول الإعلانات أو وكالة التسويق لدينا؟',
                    answer: 'نعم؛ نرسل ملاحظات أسبوعية منظمة توضح أي الحملات تجلب عملاء جادين وأيها يجلب استفسارات غير مؤهلة، مما يساعد فريق التسويق على تحسين الاستهداف.',
                },
                {
                    question: 'ما أكثر القطاعات استفادة من مكتب المبيعات الرقمية؟',
                    answer: 'العيادات والمراكز الطبية، والعقارات، والتعليم، وعروض برمجيات B2B، والسيارات، والتجارة الإلكترونية عالية القيمة—أي نشاط يسأل فيه المشتري عبر واتساب أو الدردشة قبل القرار.',
                },
            ],
            closingHeadline: 'توقف عن خسارة طلبات إعلاناتك في صناديق بطيئة.',
            closingSubtitle: 'أخبرنا أين تصل طلباتك اليوم وسنصمم لك مكتب تحويل رقمي واضح ومنضبط.',
            closingCtaText: 'صمّم مكتب المبيعات الرقمية',
        },
    },
    /* ============================================================================
     * 05 // STRATEGY & TECH  (Layout: tiered-governance)
     * ============================================================================ */
    {
        slug: 'strategy-tech',
        number: '05',
        layoutVariant: 'tiered-governance',
        heroImage: '/images/editorial/blog-crm-hygiene.webp',
        ctaBackdropImage: '/images/editorial/about-analytics.webp',
        en: {
            name: 'Strategy & Tech',
            seoTitle: 'CRM Architecture & Revenue Technology | Insource',
            seoDescription: 'CRM architecture, workflow automation, data hygiene, and sending infrastructure engineered for sales and CX operations.',
            hubSummary: 'CRM architecture, routing automation, data hygiene, and operational integrations built for your team.',
            heroHeadline: 'Make your CRM, helpdesk, and automations work as one system.',
            heroDescription: 'We clean fragmented pipelines, connect messaging and telephony tools, and document workflows your commercial and support teams can actually use.',
            heroCtaText: 'Audit your revenue & CX stack',
            heroImageAlt: 'Operations architect mapping CRM stages and system workflows on paper alongside laptops',
            tierSection: {
                heading: 'Three infrastructure layers we engineer cleanly',
                intro: 'Adding more software licenses rarely fixes operational drag. We rebuild the underlying CRM structure, tool integrations, and outbound deliverability layer so your team trusts the data.',
                pillars: [
                    {
                        tag: 'Layer 01',
                        title: 'CRM & Pipeline Architecture',
                        description: 'Stages, required properties, lead-source fields, and permissions shaped around how your team actually sells and supports.',
                        bulletPoints: [
                            'Clear entry and exit criteria for every deal and ticket stage',
                            'Deduplication rules across contacts, companies, and phone formats',
                            'Role-based dashboards without cluttered vanity fields',
                        ],
                    },
                    {
                        tag: 'Layer 02',
                        title: 'Routing & Cross-Tool Sync',
                        description: 'Reliable connections between forms, WhatsApp Business, telephony, helpdesk queues, and CRM records.',
                        bulletPoints: [
                            'Instant lead assignment by territory, language, or product line',
                            'Automated SLA alerts and stale-deal reminders for managers',
                            'Clean webhook and Zapier/Make flows with error logging',
                        ],
                    },
                    {
                        tag: 'Layer 03',
                        title: 'Deliverability & Governance',
                        description: 'Authentication hygiene and clear change documentation so integrations keep running after handoff.',
                        bulletPoints: [
                            'SPF, DKIM, and DMARC configuration for operational and outbound domains',
                            'Plain-English architecture diagrams and admin SOPs',
                            'Hands-on walkthroughs with your internal ops or sales leads',
                        ],
                    },
                ],
            },
            deepDiveSection: {
                heading: 'Concrete deliverables shipped in every engagement',
                intro: 'No vague strategy decks that sit in a folder. Every project ends with live systems, clean records, and documentation your staff can maintain.',
                items: [
                    {
                        num: '01',
                        title: 'Stack & field audit map',
                        description: 'Before touching production data, we inventory active tools, broken webhooks, redundant fields, and manual spreadsheet workarounds slowing down reps.',
                        output: 'Shipped: Written stack audit & prioritized cleanup roadmap',
                    },
                    {
                        num: '02',
                        title: 'Contact & account hygiene pass',
                        description: 'We merge duplicate contacts, normalize Arabic/English phone numbers and country codes, and archive dead records so reporting reflects real pipeline.',
                        output: 'Shipped: Deduplicated CRM database & field naming conventions',
                    },
                    {
                        num: '03',
                        title: 'Tested routing & follow-up automations',
                        description: 'Every automated trigger—from ad form ingestion to renewal alerts—is tested end-to-end with fallback notifications so nothing fails silently.',
                        output: 'Shipped: Live production automations + test verification log',
                    },
                    {
                        num: '04',
                        title: 'Admin handover & team enablement',
                        description: 'We record short walkthroughs and deliver a clear admin manual so your internal leaders understand every workflow, permission group, and report filter.',
                        output: 'Shipped: Admin SOP binder & live team training session',
                    },
                ],
            },
            capabilitiesHeading: 'Core technical capabilities',
            capabilities: [
                {
                    title: 'CRM architecture and migration',
                    description: 'Designing clean deal stages, required fields, permissions, and dashboards inside HubSpot, Salesforce, or Zoho.',
                },
                {
                    title: 'Lead routing and workflow automation',
                    description: 'Connecting forms, WhatsApp, telephony, and helpdesks so leads and tickets reach the right owner automatically.',
                },
                {
                    title: 'Data hygiene and enrichment',
                    description: 'Deduplicating records, normalizing phone and email fields, and keeping pipeline reporting trustworthy.',
                },
                {
                    title: 'Email and domain deliverability setup',
                    description: 'Configuring SPF, DKIM, DMARC, and clean sending infrastructure to protect outbound and operational inbox placement.',
                },
            ],
            processHeading: 'How we rebuild your stack',
            processSteps: [
                {
                    num: '1',
                    title: 'Stack audit & architecture map',
                    description: 'We review current tools, broken handoffs, duplicate records, and manual bottlenecks to produce a practical build plan.',
                    image: '/images/editorial/blog-crm-hygiene.webp',
                    imageAlt: 'Architecting CRM stages and integration blueprints on paper',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'Build, integration & testing',
                    description: 'We configure pipelines, automations, webhooks, and dashboards in staged steps without disrupting active sales or support.',
                    image: '/images/editorial/service-tech-support.webp',
                    imageAlt: 'Engineers configuring and testing live workflow integrations across dual screens',
                    iconPath: ICON_STACK,
                },
                {
                    num: '3',
                    title: 'Documentation & team handover',
                    description: 'We train your users, hand over clear admin documentation, and remain available for ongoing operational maintenance.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'Operations team walking through documented workflows with stakeholders',
                    iconPath: ICON_SHIELD,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Supported stack',
                    value: 'HubSpot, Salesforce, Zoho, Pipedrive, Zendesk, Freshdesk, Intercom, Zapier, Make, and custom webhook integrations.',
                },
                {
                    label: 'Core deliverables',
                    value: 'System architecture map, configured pipelines and automations, cleaned CRM fields, and admin SOP documentation.',
                },
                {
                    label: 'Team structure',
                    value: 'Revenue operations and CRM specialists working alongside your commercial, support, and IT leads.',
                },
                {
                    label: 'Engagement options',
                    value: 'Focused cleanup and implementation projects or ongoing monthly administration tied to an Insource pod.',
                },
            ],
            faqsHeading: 'Common questions about Strategy & Tech',
            faqs: [
                {
                    question: 'Can you clean up an existing HubSpot or Salesforce account without halting our team?',
                    answer: 'Yes. We stage field updates, deduplication rules, and new routing automations in careful phases so active reps and support agents keep working without downtime.',
                },
                {
                    question: 'Can we engage Strategy & Tech on its own without hiring a full support or SDR pod?',
                    answer: 'Yes. Many clients start with a focused CRM and routing cleanup project, while others pair it directly with launching a dedicated sales or customer care desk.',
                },
                {
                    question: 'Do we retain full admin ownership of every tool and automation?',
                    answer: 'Always. Everything is built inside your own workspace accounts, and we conclude every phase with documented workflows and team walkthroughs.',
                },
            ],
            closingHeadline: 'Turn messy tools into clean, reliable infrastructure.',
            closingSubtitle: 'Walk us through your current CRM and support stack and we will outline a clear implementation scope.',
            closingCtaText: 'Request a stack review',
        },
        ar: {
            name: 'الاستراتيجية والتقنية',
            seoTitle: 'هندسة أنظمة CRM وتقنية الإيرادات | إنسورس',
            seoDescription: 'تصميم وهندسة أنظمة CRM، وأتمتة مسارات العمل، وتنظيف البيانات، وتهيئة بنية الإرسال لفرق المبيعات وتجربة العملاء.',
            hubSummary: 'تصميم أنظمة CRM، وأتمتة التوجيه، وتنظيف البيانات، وربط أدوات المبيعات والدعم.',
            heroHeadline: 'اجعل أنظمة الـ CRM والدعم والأتمتة تعمل كمنظومة واحدة.',
            heroDescription: 'نعيد ترتيب مراحل المبيعات المتفرقة، ونربط قنوات المراسلة والاتصال، ونوثّق مسارات عمل واضحة يستخدمها فريقك فعلياً.',
            heroCtaText: 'اطلب تدقيق منظومتك التقنية',
            heroImageAlt: 'مهندس عمليات يرسم مراحل الـ CRM وتدفق الأنظمة بجانب الحواسيب',
            tierSection: {
                heading: 'ثلاث طبقات تقنية نعيد بناءها بوضوح',
                intro: 'إضافة اشتراكات برمجية جديدة نادراً ما تحل التشتت التشغيلي. نصلح البنية التحتية للـ CRM، والربط بين الأدوات، وبنية الإرسال لتثق فرقك بالبيانات.',
                pillars: [
                    {
                        tag: 'الطبقة 01',
                        title: 'هندسة الـ CRM ومراحل الفرص',
                        description: 'مراحل بيع وتذاكر، وحقول إلزامية، وصلاحيات مصممة على واقع عمل فريقك اليومي لا على قوالب افتراضية.',
                        bulletPoints: [
                            'معايير دخول وخروج واضحة لكل مرحلة بيع أو دعم',
                            'قواعد إزالة التكرار لجهات الاتصال والشركات وصيغ الهواتف',
                            'لوحات متابعة عملية خالية من الحقول الزائدة وغير المستخدمة',
                        ],
                    },
                    {
                        tag: 'الطبقة 02',
                        title: 'التوجيه والربط بين الأدوات',
                        description: 'ربط مستقر بين نماذج الإعلانات وواتساب للأعمال وأنظمة الهاتف وصناديق التذاكر وسجلات الـ CRM.',
                        bulletPoints: [
                            'توزيع تلقائي فوري للطلبات حسب السوق أو اللغة أو خط الخدمة',
                            'تنبيهات تلقائية للفرص الراكدة أو التذاكر القريبة من حد الاستجابة',
                            'مسارات Webhook وZapier وMake منظمة بسجل واضح للأخطاء',
                        ],
                    },
                    {
                        tag: 'الطبقة 03',
                        title: 'موثوقية الإرسال والتوثيق',
                        description: 'تهيئة سجلات الحماية وتوثيق التعديلات بوضوح حتى تستمر الأنظمة في العمل بثبات بعد التسليم.',
                        bulletPoints: [
                            'ضبط سجلات SPF وDKIM وDMARC لنطاقات التشغيل والمبيعات',
                            'مخططات ربط واضحة وأدلة تشغيل للمشرفين الداخليين',
                            'جلسات تسليم وتدريب عملية مع قادة المبيعات والعمليات لديك',
                        ],
                    },
                ],
            },
            deepDiveSection: {
                heading: 'مخرجات ملموسة في كل مشروع تقني',
                intro: 'لا نقدم عروضاً نظرية تبقى في الأدراج. ينتهي كل مشروع بأنظمة عاملة وبيانات نظيفة وتوثيق يمكن لفريقك إدارته بسهولة.',
                items: [
                    {
                        num: '01',
                        title: 'خريطة تدقيق الأنظمة والحقول',
                        description: 'قبل تعديل البيانات الحية، نحصر الأدوات الحالية والروابط المعطلة والحقول المكررة والجداول اليدوية التي تبطئ الفريق.',
                        output: 'المخرج: تقرير تدقيق تقني وخارطة إصلاح مرتبة حسب الأولوية',
                    },
                    {
                        num: '02',
                        title: 'تنظيف جهات الاتصال والحسابات',
                        description: 'ندمج السجلات المكررة، ونوحّد صيغ أرقام الهواتف ورموز الدول العربية والإنجليزية، ونؤرشف السجلات غير الصالحة لتعكس التقارير واقع خط المبيعات.',
                        output: 'المخرج: قاعدة بيانات CRM نظيفة وقواعد تسمية موحدة',
                    },
                    {
                        num: '03',
                        title: 'مسارات توجيه وأتمتة مختبرة',
                        description: 'نختبر كل مسار مؤتمت من لحظة دخول الطلب حتى تنبيهات المتابعة والتجديد، مع إشعارات بديلة حتى لا يتعطل أي ربط بصمت.',
                        output: 'المخرج: مسارات أتمتة عاملة وسجل اختبارات تحقق',
                    },
                    {
                        num: '04',
                        title: 'تسليم إداري وتدريب الفريق',
                        description: 'نوفر شرحاً مسجلاً ودليل إدارة مبسطاً يوضح لكل مسؤول كيفية قراءة التقارير وتعديل الصلاحيات دون تعقيد.',
                        output: 'المخرج: دليل إدارة الأنظمة وجلسة تدريب عملية للفريق',
                    },
                ],
            },
            capabilitiesHeading: 'القدرات التقنية الأساسية',
            capabilities: [
                {
                    title: 'تصميم ونقل أنظمة الـ CRM',
                    description: 'بناء مراحل صفقات واضحة، وحقول أساسية، وصلاحيات، ولوحات متابعة عملية على HubSpot أو Salesforce أو Zoho.',
                },
                {
                    title: 'أتمتة التوجيه ومسارات العمل',
                    description: 'ربط النماذج وواتساب وأنظمة الهاتف والتذاكر بحيث يصل كل عميل أو تذكرة للمسؤول الصحيح تلقائياً.',
                },
                {
                    title: 'تنظيف البيانات وتنظيمها',
                    description: 'إزالة التكرارات وتوحيد صيغ الأرقام والبيانات حتى تصبح تقارير المبيعات والدعم جديرة بالثقة.',
                },
                {
                    title: 'تهيئة بنية البريد وموثوقية الإرسال',
                    description: 'ضبط سجلات SPF وDKIM وDMARC وبنية النطاقات لحماية وصول رسائل المبيعات والتشغيل إلى صندوق الوارد.',
                },
            ],
            processHeading: 'كيف نعيد ترتيب منظومتك التقنية',
            processSteps: [
                {
                    num: '1',
                    title: 'تدقيق الأدوات وخريطة البنية',
                    description: 'نراجع أدواتك الحالية ونقاط الانقطاع وتكرار البيانات والعمل اليدوي لإعداد خطة تنفيذ عملية.',
                    image: '/images/editorial/blog-crm-hygiene.webp',
                    imageAlt: 'رسم خريطة مراحل الـ CRM ومسارات الربط التقني',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'البناء والربط والاختبار المرحلي',
                    description: 'نهيّئ المراحل والأتمتة والربط ولوحات المتابعة على مراحل مدروسة دون تعطيل فرق المبيعات أو الدعم.',
                    image: '/images/editorial/service-tech-support.webp',
                    imageAlt: 'مهندسون يختبرون مسارات الربط والأتمتة على شاشات العمل',
                    iconPath: ICON_STACK,
                },
                {
                    num: '3',
                    title: 'التوثيق والتسليم والمتابعة',
                    description: 'ندرب مستخدمي النظام ونسلم دليلاً إدارياً واضحاً مع إمكانية الاستمرار في الصيانة والتطوير الشهري.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'فريق العمليات يسلّم التوثيق ويشرح المسارات لقادة الحساب',
                    iconPath: ICON_SHIELD,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'الأدوات المدعومة',
                    value: 'HubSpot وSalesforce وZoho وPipedrive وZendesk وFreshdesk وIntercom وZapier وMake وواجهات الربط البرمجي.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'مخطط البنية التقنية، مراحل وأتمتة جاهزة، بيانات CRM نظيفة، ودليل إدارة موثّق للنظام.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'متخصصو عمليات إيرادات وهندسة CRM يعملون مباشرة مع قادة المبيعات والدعم وتقنية المعلومات لديك.',
                },
                {
                    label: 'نماذج التعاون',
                    value: 'مشروع تنظيف وتأسيس محدد النطاق، أو إدارة تقنية شهرية مستمرة مرتبطة بفريق تشغيل إنسورس.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول الاستراتيجية والتقنية',
            faqs: [
                {
                    question: 'هل يمكن تنظيف حساب HubSpot أو Salesforce الحالي دون إيقاف عمل الفريق؟',
                    answer: 'نعم؛ ننفذ تعديلات الحقول وقواعد إزالة التكرار ومسارات التوجيه على مراحل مدروسة حتى يستمر فريق المبيعات والدعم في العمل دون انقطاع.',
                },
                {
                    question: 'هل يمكن التعاقد على مشروع تقني مستقل دون تأسيس فريق دعم أو مبيعات؟',
                    answer: 'نعم؛ يبدأ العديد من العملاء بمشروع مستقل لإصلاح الـ CRM وأتمتة التوجيه، بينما يجمعه آخرون مباشرة مع إطلاق فريق تشغيل مخصص.',
                },
                {
                    question: 'هل تبقى الملكية الكاملة لجميع الحسابات والأتمتة لشركتنا؟',
                    answer: 'بالتأكيد؛ يُبنى كل شيء داخل حسابات شركتك الرسمية، ونختم كل مرحلة بتوثيق كامل وجلسة تسليم واضحة لفريقك.',
                },
            ],
            closingHeadline: 'حوّل الأدوات المتفرقة إلى بنية تشغيلية موثوقة.',
            closingSubtitle: 'استعرض معنا منظومة الـ CRM والدعم الحالية وسنضع خطة تنفيذ واضحة ومحددة.',
            closingCtaText: 'اطلب مراجعة الأنظمة',
        },
    },
    /* ============================================================================
     * 06 // BUSINESS STRATEGY & ANALYTICS  (Layout: contrast-scenarios)
     * ============================================================================ */
    {
        slug: 'business-strategy-analytics',
        number: '06',
        layoutVariant: 'contrast-scenarios',
        heroImage: '/images/editorial/service-strategy.webp',
        ctaBackdropImage: '/images/editorial/about-analytics.webp',
        en: {
            name: 'Business Strategy & Analytics',
            seoTitle: 'Business Strategy & Commercial Analytics | Insource',
            seoDescription: 'Commercial reporting, funnel diagnostics, KPI scorecards, and operating reviews that turn raw CRM and CX data into decisions.',
            hubSummary: 'Funnel diagnostics, KPI scorecards, and commercial reporting built from your live operational data.',
            heroHeadline: 'Turn raw CRM and support data into clear weekly decisions.',
            heroDescription: 'We build clean KPI reporting, diagnose pipeline and service bottlenecks, and run structured executive operating reviews.',
            heroCtaText: 'Scope your analytics & reporting',
            heroImageAlt: 'Overhead view of notebooks, laptops, and commercial strategy materials on a clean desk',
            contrastSection: {
                heading: 'Two decision cadences that keep leaders informed without dashboard noise',
                intro: 'Most executives drown in 40-tab spreadsheets or static BI walls that nobody opens after week two. We organize reporting around two distinct rhythms.',
                left: {
                    heading: 'Weekly Operating Pulse',
                    subtitle: 'Built for department leads & daily course correction',
                    points: [
                        'Funnel movement by stage: where inbound and outbound conversations stalled this week.',
                        'Support queue volume, backlog aging, and the top five customer friction tags.',
                        'QA audit highlights flagging coaching themes across voice, chat, and outbound.',
                        'Action list with named owners reviewed in a focused 30-minute standing call.',
                    ],
                },
                right: {
                    heading: 'Monthly Executive Review',
                    subtitle: 'Built for founders, COOs, and revenue leadership',
                    points: [
                        'Channel-by-channel acquisition efficiency, conversion velocity, and deal-loss analysis.',
                        'Retention trends, repeat-contact drivers, and staffing capacity outlook for next quarter.',
                        'Unit-economics view pairing operational effort against commercial output.',
                        'Clear strategic recommendations on budget shifts, pricing packaging, or headcount timing.',
                    ],
                },
            },
            deepDiveSection: {
                heading: 'Analytical workstreams we run inside your business',
                intro: 'Every metric ties directly back to raw CRM, helpdesk, and finance records so leadership sees the real picture—never massaged vanity summaries.',
                items: [
                    {
                        num: '01',
                        title: 'End-to-end funnel diagnostics',
                        description: 'We trace every cohort from ad click or cold touch through qualification, proposal, and close to pinpoint the exact stage where conversion leaks.',
                        output: 'Output: Stage-by-stage drop-off diagnostic & recovery priorities',
                    },
                    {
                        num: '02',
                        title: 'Single-source KPI scorecard',
                        description: 'Instead of marketing, sales, and support presenting conflicting numbers in the same meeting, we align definitions and connect one unified Looker Studio or Power BI scorecard.',
                        output: 'Output: KPI definitions dictionary + automated executive scorecard',
                    },
                    {
                        num: '03',
                        title: 'Support root-cause & cost-to-serve analysis',
                        description: 'We map which products, checkout flows, or billing policies generate the most repeat tickets—helping product and ops cut avoidable support load.',
                        output: 'Output: Contact-driver Pareto report & deflection opportunities',
                    },
                    {
                        num: '04',
                        title: 'Capacity & shift forecasting',
                        description: 'Using historical hourly and seasonal arrival patterns, we model seat requirements ahead of product launches, Ramadan/Q4 campaigns, or regional expansion.',
                        output: 'Output: Quarterly staffing & shift coverage model',
                    },
                ],
            },
            capabilitiesHeading: 'What our analytics team delivers',
            capabilities: [
                {
                    title: 'Funnel and conversion diagnostics',
                    description: 'Tracing drop-offs from first touch to closed deal across channels, territories, and campaigns.',
                },
                {
                    title: 'Unified KPI dashboards',
                    description: 'Clear weekly and monthly scorecards connecting CRM, helpdesk, and campaign data without manual spreadsheet assembly.',
                },
                {
                    title: 'Root-cause ticket and churn analysis',
                    description: 'Identifying the product, billing, or fulfillment issues driving repeat support contacts and customer cancellations.',
                },
                {
                    title: 'Operating reviews and forecasting',
                    description: 'Structured leadership reviews pairing performance numbers with concrete operational recommendations and staffing forecasts.',
                },
            ],
            processHeading: 'How we establish reliable reporting',
            processSteps: [
                {
                    num: '1',
                    title: 'Metric alignment & data audit',
                    description: 'We define the handful of KPIs that matter to leadership and verify where clean source data lives across your tools.',
                    image: '/images/editorial/service-strategy.webp',
                    imageAlt: 'Commercial analyst auditing metric definitions and reporting inputs',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'Dashboard & scorecard build',
                    description: 'We connect your CRM, helpdesk, and spreadsheets into clear, readable reporting views built for fast executive review.',
                    image: '/images/editorial/about-analytics.webp',
                    imageAlt: 'Clean architectural geometry representing structured business intelligence',
                    iconPath: ICON_CADENCE,
                },
                {
                    num: '3',
                    title: 'Weekly pulse & monthly review',
                    description: 'We deliver concise commentary each week and lead monthly reviews turning trends into specific operational adjustments.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'Leadership team reviewing monthly priorities on whiteboard',
                    iconPath: ICON_TARGET,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'BI & reporting tools',
                    value: 'Looker Studio, Power BI, Metabase, HubSpot Reporting, Salesforce Reports, and structured executive spreadsheets.',
                },
                {
                    label: 'Core deliverables',
                    value: 'KPI definitions sheet, live executive dashboards, weekly operating commentary, and monthly commercial diagnostic packs.',
                },
                {
                    label: 'Team structure',
                    value: 'Operations analysts working directly with your leadership team and Insource delivery leads.',
                },
                {
                    label: 'Cadence',
                    value: 'Weekly performance briefs and monthly strategy reviews synced to your internal leadership calendar.',
                },
            ],
            faqsHeading: 'Common questions about Business Strategy & Analytics',
            faqs: [
                {
                    question: 'What if our underlying CRM or spreadsheet data is still messy?',
                    answer: 'We start with a focused data audit before building any chart. If tagging or stage hygiene needs cleanup first, we address those definitions directly so the dashboard reflects reality.',
                },
                {
                    question: 'Do you just build dashboards and leave, or help interpret the numbers?',
                    answer: 'Both options are available, though most clients pair the live scorecard with concise weekly commentary and monthly reviews so numbers turn into concrete operational changes.',
                },
                {
                    question: 'Which BI platform should we use?',
                    answer: 'We build in whatever tool your leadership already opens—whether that is Power BI, Looker Studio, Metabase, or native HubSpot and Salesforce reporting.',
                },
            ],
            closingHeadline: 'Give leadership clean visibility without manual reporting drag.',
            closingSubtitle: 'Tell us what decisions you struggle to answer with current data and we will map a focused analytics scope.',
            closingCtaText: 'Discuss your reporting scope',
        },
        ar: {
            name: 'استراتيجية الأعمال والتحليلات',
            seoTitle: 'استراتيجية الأعمال وتحليلات الأداء | إنسورس',
            seoDescription: 'تقارير تجارية، وتشخيص لمسارات التحويل، وبطاقات مؤشرات أداء، ومراجعات تشغيلية تحوّل بيانات الـ CRM والدعم إلى قرارات واضحة.',
            hubSummary: 'تشخيص مسارات التحويل، وبطاقات مؤشرات الأداء، وتقارير تشغيلية واضحة من بياناتك الفعلية.',
            heroHeadline: 'حوّل بيانات الـ CRM والدعم إلى قرارات أسبوعية واضحة.',
            heroDescription: 'نبني تقارير مؤشرات أداء نظيفة، ونشخّص اختناقات المبيعات والخدمة، وندير مراجعات تنفيذية منتظمة.',
            heroCtaText: 'حدّد نطاق التحليلات والتقارير',
            heroImageAlt: 'مكتب تخطيط استراتيجي يضم حواسيب وملاحظات تحليلية منظمة',
            contrastSection: {
                heading: 'إيقاعان للقرار يمنحان الإدارة وضوحاً دون ضوضاء اللوحات',
                intro: 'تغرق كثير من الإدارات في جداول متشعبة أو لوحات ضخمة لا يفتحها أحد بعد الأسبوع الثاني. ننظّم التقارير حول إيقاعين واضحين ومكملين لبعضهما.',
                left: {
                    heading: 'النبض التشغيلي الأسبوعي',
                    subtitle: 'مصمم لقادة الإدارات والتصحيح السريع',
                    points: [
                        'حركة مسار المبيعات حسب المرحلة: أين توقفت المحادثات الواردة والخارجية هذا الأسبوع.',
                        'حجم طوابير الدعم، والتذاكر المتأخرة، وأبرز خمسة أسباب لتواصل العملاء.',
                        'ملخص نتائج تدقيق الجودة وتوجيهات التدريب لفرق الصوت والدردشة والمبيعات.',
                        'قائمة إجراءات محددة بمسؤولين واضحي المهام تُراجع في اجتماع أسبوعي مختصر.',
                    ],
                },
                right: {
                    heading: 'المراجعة التنفيذية الشهرية',
                    subtitle: 'مصممة للمؤسسين ومديري العمليات والقيادة التجارية',
                    points: [
                        'كفاءة قنوات الاستحواذ، وسرعة التحويل، وتحليل أسباب خسارة الفرص التجارية.',
                        'اتجاهات الاحتفاظ بالعملاء، ومسببات التواصل المتكرر، وتوقعات الطاقة الاستيعابية للربع القادم.',
                        'رؤية اقتصادية تربط الجهد التشغيلي بالمخرجات التجارية الفعلية.',
                        'توصيات عملية واضحة حول توزيع الميزانيات أو الباقات أو توقيت التوسع في الفريق.',
                    ],
                },
            },
            deepDiveSection: {
                heading: 'مسارات تحليلية ننفذها داخل نشاطك',
                intro: 'يرتبط كل مؤشر مباشرة ببيانات الـ CRM والدعم والمالية الأصلية حتى ترى القيادة الصورة الواقعية بعيداً عن الأرقام التجميلية.',
                items: [
                    {
                        num: '01',
                        title: 'تشخيص مسار التحويل من البداية للإغلاق',
                        description: 'نتتبع كل شريحة عملاء من أول إعلان أو تواصل خارجي مروراً بالتأهيل وعرض السعر حتى الإغلاق لتحديد المرحلة الدقيقة التي يتسرب فيها التحويل.',
                        output: 'المخرج: تقرير تشخيص التسرب حسب المرحلة وأولويات الإصلاح',
                    },
                    {
                        num: '02',
                        title: 'بطاقة مؤشرات أداء من مصدر واحد',
                        description: 'بدلاً من عرض أرقام متضاربة بين التسويق والمبيعات والدعم في نفس الاجتماع، نوحّد تعريفات المؤشرات داخل لوحة Looker Studio أو Power BI واحدة.',
                        output: 'المخرج: قاموس تعريف المؤشرات ولوحة تنفيذية محدثة تلقائياً',
                    },
                    {
                        num: '03',
                        title: 'تحليل أسباب التذاكر وتكلفة الخدمة',
                        description: 'نحدد المنتجات أو خطوات الدفع أو السياسات التي تولّد أعلى نسبة تواصل متكرر لمساعدة فرق المنتج والتشغيل على خفض العبء غير الضروري.',
                        output: 'المخرج: تحليل باريتو لأسباب التواصل وفرص خفض التكرار',
                    },
                    {
                        num: '04',
                        title: 'التنبؤ بالطاقة الاستيعابية والمناوبات',
                        description: 'اعتماداً على أنماط الطلب التاريخية والموسمية، نحسب احتياج المقاعد قبل إطلاق منتجات جديدة أو حملات رمضان والربع الرابع أو التوسع لأسواق إضافية.',
                        output: 'المخرج: نموذج تخطيط المقاعد وتوزيع المناوبات الربع سنوي',
                    },
                ],
            },
            capabilitiesHeading: 'ما يقدمه فريق التحليلات لدينا',
            capabilities: [
                {
                    title: 'تشخيص مسار التحويل والمبيعات',
                    description: 'تتبع نقاط التسرب من أول تفاعل حتى إغلاق الصفقة عبر القنوات والأسواق والحملات المختلفة.',
                },
                {
                    title: 'لوحات مؤشرات أداء موحدة',
                    description: 'تقارير أسبوعية وشهرية تربط بيانات الـ CRM والدعم والحملات دون تجميع يدوي مرهق في الجداول.',
                },
                {
                    title: 'تحليل أسباب التذاكر وفقدان العملاء',
                    description: 'كشف مشكلات المنتج أو الفوترة أو التوصيل التي ترفع حجم التواصل المتكرر وطلبات الإلغاء.',
                },
                {
                    title: 'مراجعات تشغيلية وتوقعات التوسع',
                    description: 'اجتماعات قيادية منظمة تربط الأرقام بتوصيات تشغيلية محددة وخطط واضحة لحجم الفريق.',
                },
            ],
            processHeading: 'كيف نبني تقارير يمكن الاعتماد عليها',
            processSteps: [
                {
                    num: '1',
                    title: 'توحيد المؤشرات وتدقيق البيانات',
                    description: 'نحدد المؤشرات الجوهرية للقيادة ونتحقق من مصادر البيانات النظيفة عبر أدواتك الحالية.',
                    image: '/images/editorial/service-strategy.webp',
                    imageAlt: 'محلل عمليات يراجع تعريفات المؤشرات ومدخلات التقارير',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '2',
                    title: 'بناء اللوحات وبطاقات الأداء',
                    description: 'نربط الـ CRM ونظام التذاكر والجداول داخل تقارير واضحة وسريعة القراءة للإدارة.',
                    image: '/images/editorial/about-analytics.webp',
                    imageAlt: 'تصميم منظم يعكس وضوح ذكاء الأعمال والتقارير التنفيذية',
                    iconPath: ICON_CADENCE,
                },
                {
                    num: '3',
                    title: 'ملخص أسبوعي ومراجعة شهرية',
                    description: 'نقدم تعليقاً تنفيذياً مختصراً كل أسبوع ونقود مراجعات شهرية تحوّل الاتجاهات إلى تعديلات ملموسة.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'فريق القيادة يراجع الأولويات الشهرية على لوحة التخطيط',
                    iconPath: ICON_TARGET,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'أدوات التقارير والتحليل',
                    value: 'Looker Studio وPower BI وMetabase وتقارير HubSpot وSalesforce وجداول المتابعة التنفيذية المنظمة.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'دليل تعريف المؤشرات، لوحات أداء حية، تعليق تشغيلي أسبوعي، وحزم تشخيص تجاري شهرية.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'محللو عمليات يعملون مباشرة مع قيادتك التنفيذية وقادة التشغيل في إنسورس.',
                },
                {
                    label: 'إيقاع المتابعة',
                    value: 'ملخصات أداء أسبوعية ومراجعات استراتيجية شهرية متناغمة مع جدول اجتماعات إدارتك.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول الاستراتيجية والتحليلات',
            faqs: [
                {
                    question: 'ماذا لو كانت بيانات الـ CRM أو الجداول لدينا غير منظمة بعد؟',
                    answer: 'نبدأ بتدقيق مركز للبيانات قبل رسم أي مؤشر. وإذا احتاجت التسميات أو المراحل إلى ضبط أولاً، نعالجها مباشرة حتى تعكس اللوحة واقع التشغيل بدقة.',
                },
                {
                    question: 'هل يقتصر العمل على بناء اللوحة أم تشمل الخدمة قراءة الأرقام وتفسيرها؟',
                    answer: 'يتوفر الخياران، ويفضل أغلب عملائنا الجمع بين اللوحة الحية والتعليق الأسبوعي والمراجعة الشهرية لتحويل المؤشرات إلى إجراءات فعلية.',
                },
                {
                    question: 'أي منصة تقارير نعتمد عليها؟',
                    answer: 'نبني التقارير على المنصة التي يفضل فريق إدارتك فتحها فعلياً، سواء Power BI أو Looker Studio أو Metabase أو التقارير المدمجة في HubSpot وSalesforce.',
                },
            ],
            closingHeadline: 'امنح إدارتك رؤية واضحة دون عناء التقارير اليدوية.',
            closingSubtitle: 'شاركنا القرارات التي يصعب حسمها بالبيانات الحالية وسنصمم لك نطاق تحليلات عملي ومركز.',
            closingCtaText: 'ناقش نطاق التقارير',
        },
    },
    /* ============================================================================
     * 07 // BACK-OFFICE BPO  (Layout: diagnostic-table)
     * ============================================================================ */
    {
        slug: 'back-office-bpo',
        number: '07',
        layoutVariant: 'diagnostic-table',
        heroImage: '/images/editorial/service-backoffice.webp',
        ctaBackdropImage: '/images/editorial/blog-pod-launch.webp',
        en: {
            name: 'Back-Office BPO',
            seoTitle: 'Back-Office Operations & BPO | Insource',
            seoDescription: 'SOP-driven back-office teams in Cairo handling order processing, data entry, verification, invoicing support, and catalog upkeep.',
            hubSummary: 'SOP-driven order processing, data verification, billing coordination, and catalog maintenance.',
            heroHeadline: 'Offload repetitive back-office workflows without losing accuracy.',
            heroDescription: 'Dedicated Cairo coordinators follow documented SOPs and dual-check audits across order admin, verification, billing ops, and data maintenance.',
            heroCtaText: 'Scope your back-office team',
            heroImageAlt: 'Sunlit glass-walled operations workspace dedicated to structured back-office coordination',
            matrixSection: {
                heading: 'Operational bottlenecks we absorb cleanly into SOPs',
                intro: 'When account managers, finance leads, or operations supervisors spend half their week reconciling spreadsheets and checking uploads, strategic work slows to a crawl.',
                headers: ['Back-Office Workflow', 'Typical Operational Drag', 'How Our Cairo Pod Runs It'],
                rows: [
                    {
                        col1: 'Order & Fulfillment Admin',
                        col2: 'Manual dispatch checks, carrier status mismatches, and refund approvals pile up after peak campaigns.',
                        col3: 'Daily queue sweeps inside your ERP or store backend with clear exception flags routed to warehouse leads.',
                    },
                    {
                        col1: 'Document & Account Verification',
                        col2: 'Client onboarding stalls while incomplete KYC files, trade licenses, or clinic forms wait for manual review.',
                        col3: 'Checklist-driven verification with polite bilingual follow-up when documents are missing or illegible.',
                    },
                    {
                        col1: 'Invoicing & Billing Reconciliation',
                        col2: 'Unmatched POs, overdue reminders, and ledger mismatches steal hours from senior finance staff.',
                        col3: 'Structured reconciliation logs, invoice prep, and scheduled payment follow-ups under dual-checker review.',
                    },
                    {
                        col1: 'Catalog, SKU & CRM Hygiene',
                        col2: 'Outdated prices, broken Arabic/English descriptions, and messy vendor records hurt conversion and reporting.',
                        col3: 'Batch catalog updates, bilingual copy QA, and recurring database audits executed against your style rules.',
                    },
                ],
            },
            capabilitiesHeading: 'Controls built into every back-office pod',
            capabilities: [
                {
                    title: 'Order and fulfillment administration',
                    description: 'Processing orders, tracking exceptions, coordinating returns, and updating ERP or e-commerce systems cleanly.',
                    deliverable: 'Daily exception queue log & fulfillment reconciliation sheet',
                },
                {
                    title: 'Data entry and record verification',
                    description: 'Structured onboarding checks, document verification, and CRM or database cleanup with clear error checks.',
                    deliverable: 'Verification checklist & daily completion ledger',
                },
                {
                    title: 'Invoicing and billing coordination',
                    description: 'Preparing invoices, matching purchase orders, logging payment confirmations, and supporting finance reconciliation.',
                    deliverable: 'Reconciliation worksheet & structured AR follow-up log',
                },
                {
                    title: 'Catalog and content upkeep',
                    description: 'Maintaining product listings, Arabic and English descriptions, pricing sheets, and supplier updates across channels.',
                    deliverable: 'Bilingual catalog QA sheet & batch upload audit',
                },
            ],
            processHeading: 'How we launch your Back-Office pod',
            processSteps: [
                {
                    num: '1',
                    title: 'SOP mapping & access controls',
                    description: 'We document step-by-step workflows, exception rules, and role-scoped system permissions under mutual NDA.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'Operations supervisor documenting step-by-step SOPs and exception rules',
                    iconPath: ICON_SHIELD,
                },
                {
                    num: '2',
                    title: 'Shadow batches & dual-checker QA',
                    description: 'Coordinators complete sample batches reviewed item-by-item by a QA checker until accuracy meets your target.',
                    image: '/images/editorial/service-backoffice.webp',
                    imageAlt: 'Back-office workspace prepared for dual-checker quality verification',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '3',
                    title: 'Daily queue runs & accuracy logs',
                    description: 'Your dedicated pod clears daily batches on schedule with transparent throughput and error-rate reporting.',
                    image: '/images/editorial/blog-pod-launch.webp',
                    imageAlt: 'Minimal glass operations corridor representing reliable daily execution',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Systems & platforms',
                    value: 'Shopify, WooCommerce, Odoo, SAP, NetSuite, Xero, QuickBooks, HubSpot, Airtable, and internal ERP portals.',
                },
                {
                    label: 'Core deliverables',
                    value: 'Written SOP binder, exception escalation checklist, daily batch logs, and weekly QA accuracy reports.',
                },
                {
                    label: 'Security & access',
                    value: 'Mutual NDA by default, role-scoped credentials, and supervised workspace discipline in Cairo.',
                },
                {
                    label: 'Team structure',
                    value: 'Dedicated back-office coordinators paired with a checker/supervisor so output never goes unchecked.',
                },
            ],
            faqsHeading: 'Common questions about Back-Office BPO',
            faqs: [
                {
                    question: 'How do you protect sensitive customer, financial, or vendor records?',
                    answer: 'Every engagement operates under mutual NDA with least-privilege, role-scoped accounts inside your own tools—no unapproved local exports or shared unmanaged spreadsheets.',
                },
                {
                    question: 'What if we do not have written SOPs yet?',
                    answer: 'That is completely normal. During week one, our operations lead shadows your current team via screen-share and drafts the step-by-step SOP binder and exception rules for your sign-off.',
                },
                {
                    question: 'How do you catch errors before records reach customers or finance?',
                    answer: 'We pair coordinators with a dedicated QA checker who audits high-impact batches (such as invoicing, pricing uploads, and onboarding verification) against your checklist before release.',
                },
            ],
            closingHeadline: 'Free your core team from high-volume admin queues.',
            closingSubtitle: 'Share the workflows taking up your staff’s week and we will design a clean, audited back-office pod.',
            closingCtaText: 'Scope your back-office pod',
        },
        ar: {
            name: 'عمليات المكتب الخلفي BPO',
            seoTitle: 'عمليات المكتب الخلفي والإسناد التشغيلي BPO | إنسورس',
            seoDescription: 'فرق مكتب خلفي في القاهرة تعمل بأدلة SOP ومراجعة مزدوجة لمعالجة الطلبات وإدخال البيانات والتدقيق ودعم الفوترة وتحديث الكتالوجات.',
            hubSummary: 'معالجة الطلبات، وتدقيق البيانات، وتنسيق الفوترة، وتحديث الكتالوجات وفق أدلة تشغيل موثقة.',
            heroHeadline: 'تخلّص من أعباء المهام المتكررة دون التفريط في الدقة.',
            heroDescription: 'يتبع منسقو المكتب الخلفي في القاهرة أدلة عمل موثقة ومراجعة مزدوجة لإدارة الطلبات والتدقيق والفوترة وصيانة البيانات.',
            heroCtaText: 'حدّد نطاق فريق المكتب الخلفي',
            heroImageAlt: 'مساحة عمل حديثة مضيئة مخصصة لتنسيق عمليات المكتب الخلفي',
            matrixSection: {
                heading: 'أعباء تشغيلية نستوعبها داخل أدلة عمل منضبطة',
                intro: 'عندما يقضي مديرو الحسابات أو المالية أو التشغيل نصف أسبوعهم في مطابقة الجداول ومراجعة الملفات، يتعطل العمل الاستراتيجي.',
                headers: ['مسار المكتب الخلفي', 'العائق التشغيلي المعتاد', 'كيف تديره وحدتنا في القاهرة'],
                rows: [
                    {
                        col1: 'إدارة الطلبات والشحن',
                        col2: 'تراكم مراجعات التوصيل وفروق حالات الشحن وطلبات الاسترجاع بعد الحملات النشطة.',
                        col3: 'تصفية يومية للطوابير داخل نظام الـ ERP أو المتجر مع رفع الاستثناءات بوضوح لمشرفي المستودع.',
                    },
                    {
                        col1: 'توثيق الملفات والتحقق من الحسابات',
                        col2: 'تعطّل تفعيل العملاء بسبب نقص مستندات التحقق أو التراخيص أو نماذج العيادات.',
                        col3: 'فحص دقيق وفق قائمة تحقق ومتابعة ثنائية اللغة لاستكمال الملفات الناقصة أو غير الواضحة.',
                    },
                    {
                        col1: 'الفوترة والمطابقة المالية المساندة',
                        col2: 'أوامر الشراء غير المطابقة ومتابعة التحصيل تستهلك ساعات قيّمة من فريق المالية.',
                        col3: 'سجلات مطابقة منظمة وإعداد فواتير وجدول متابعة تحصيل تحت مراجعة مزدوجة.',
                    },
                    {
                        col1: 'صيانة الكتالوجات وبيانات الـ CRM',
                        col2: 'الأسعار القديمة والأوصاف غير الدقيقة بالعربية والإنجليزية تضعف التحويل والتقارير.',
                        col3: 'تحديثات دفعات الكتالوج ومراجعة النصوص ثنائية اللغة وتدقيق دوري للبيانات وفق قواعدك.',
                    },
                ],
            },
            capabilitiesHeading: 'الضوابط المدمجة في كل فريق مكتب خلفي',
            capabilities: [
                {
                    title: 'إدارة الطلبات والشحن والمرتجعات',
                    description: 'معالجة الطلبات ومتابعة الاستثناءات وتنسيق المرتجعات وتحديث أنظمة المتاجر والـ ERP بدقة.',
                    deliverable: 'سجل يومي للاستثناءات ومطابقة تنفيذ الطلبات',
                },
                {
                    title: 'إدخال البيانات وتدقيق المستندات',
                    description: 'مراجعة مستندات التفعيل والتحقق من الحقول وتنظيف قواعد البيانات والـ CRM بضوابط واضحة.',
                    deliverable: 'قائمة تحقق يومية وسجل إنجاز موثق',
                },
                {
                    title: 'تنسيق الفوترة والمطابقة المالية المساندة',
                    description: 'إعداد الفواتير ومطابقة أوامر الشراء وتسجيل تأكيدات السداد ومساندة فريقك المالي.',
                    deliverable: 'سجل مطابقة منظم ومتابعة مجدولة للمستحقات',
                },
                {
                    title: 'تحديث الكتالوجات والمحتوى التشغيلي',
                    description: 'إدارة قوائم المنتجات والأوصاف بالعربية والإنجليزية وتحديثات الأسعار والموردين عبر قنواتك.',
                    deliverable: 'مراجعة جودة ثنائية اللغة وتدقيق دفعات الرفع',
                },
            ],
            processHeading: 'كيف نطلق فريق المكتب الخلفي لديك',
            processSteps: [
                {
                    num: '1',
                    title: 'توثيق الإجراءات وضوابط الصلاحيات',
                    description: 'نكتب أدلة العمل خطوة بخطوة وقواعد الاستثناءات ونضبط صلاحيات الوصول المحددة تحت اتفاقية NDA.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'مشرف عمليات يوثّق إجراءات العمل وقواعد الصلاحيات',
                    iconPath: ICON_SHIELD,
                },
                {
                    num: '2',
                    title: 'دفعات تجريبية ومراجعة مزدوجة',
                    description: 'ينفذ المنسقون عينات عملية يراجعها مدقق جودة بنداً ببند حتى تصل الدقة إلى المعيار المتفق عليه.',
                    image: '/images/editorial/service-backoffice.webp',
                    imageAlt: 'مكتب عمليات مهيأ للمراجعة المزدوجة وضبط الجودة',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '3',
                    title: 'تشغيل يومي وسجلات دقة شفافة',
                    description: 'ينجز الفريق الدفعات اليومية في موعدها مع تقارير واضحة لحجم الإنجاز ونسب الدقة.',
                    image: '/images/editorial/blog-pod-launch.webp',
                    imageAlt: 'بيئة عمل مؤسسية منظمة تعكس ثبات التنفيذ اليومي',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'الأنظمة والمنصات',
                    value: 'Shopify وWooCommerce وOdoo وSAP وNetSuite وXero وQuickBooks وHubSpot وAirtable وأنظمة الـ ERP الداخلية.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'دليل إجراءات SOP مكتوب، قائمة تصعيد الاستثناءات، سجلات الإنجاز اليومية، وتقارير دقة الجودة الأسبوعية.',
                },
                {
                    label: 'السرية والصلاحيات',
                    value: 'اتفاقية عدم إفصاح متبادلة، صلاحيات محددة حسب الدور، وبيئة عمل خاضعة للإشراف في القاهرة.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'منسقو مكتب خلفي مخصصون لحسابك مع مدقق ومشرف جودة لضمان عدم خروج أي دفعة دون مراجعة.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول عمليات المكتب الخلفي',
            faqs: [
                {
                    question: 'كيف تحمون بيانات العملاء والفواتير والموردين الحساسة؟',
                    answer: 'يعمل كل مشروع تحت اتفاقية عدم إفصاح متبادلة وبحسابات محددة الصلاحيات داخل أنظمتك مباشرة دون تصدير عشوائي أو تداول خارج بيئة العمل المعتمدة.',
                },
                {
                    question: 'ماذا لو لم تكن لدينا أدلة إجراءات SOP مكتوبة بعد؟',
                    answer: 'أمر شائع جداً؛ في الأسبوع الأول يتابع قائد العمليات طريقة عمل فريقك الحالي ويصوغ دليل الـ SOP وقواعد الاستثناءات لاعتمادها قبل التوسع.',
                },
                {
                    question: 'كيف تتجنبون الأخطاء قبل وصول البيانات للعملاء أو المالية؟',
                    answer: 'نقرن المنسقين بمدقق جودة يراجع الدفعات عالية الأهمية مثل الفواتير وتحديثات الأسعار والتحقق من الملفات وفق قائمة الفحص قبل اعتمادها.',
                },
            ],
            closingHeadline: 'فرّغ فريقك الأساسي من المهام الإدارية المتكررة.',
            closingSubtitle: 'شاركنا المسارات التي تستهلك وقت فريقك أسبوعياً وسنصمم وحدة مكتب خلفي دقيقة ومنظمة.',
            closingCtaText: 'صمّم فريق المكتب الخلفي',
        },
    },
    /* ============================================================================
     * 08 // TECHNICAL SUPPORT  (Layout: tiered-governance)
     * ============================================================================ */
    {
        slug: 'technical-support',
        number: '08',
        layoutVariant: 'tiered-governance',
        heroImage: '/images/editorial/service-tech-support.webp',
        ctaBackdropImage: '/images/editorial/about-analytics.webp',
        en: {
            name: 'Technical Support',
            seoTitle: 'Technical Support & Tiered Helpdesk | Insource',
            seoDescription: 'Tier 1 and Tier 2 technical support specialists resolving troubleshooting tickets, documenting bugs, and protecting engineering focus.',
            hubSummary: 'Tier 1 and Tier 2 technical helpdesk teams that resolve tickets and escalate cleanly to engineering.',
            heroHeadline: 'Resolve Tier 1 and Tier 2 tickets before they interrupt engineering.',
            heroDescription: 'Technically fluent bilingual specialists troubleshoot account and product issues, reproduce bugs with clean logs, and escalate structured reports.',
            heroCtaText: 'Scope your technical helpdesk',
            heroImageAlt: 'Technical support engineers analyzing logs and reproduction steps on dual monitors',
            tierSection: {
                heading: 'Clear three-tier escalation architecture',
                intro: 'When customers ping engineers directly or support forwards vague one-line tickets, sprint velocity collapses. We enforce crisp boundaries across every tier.',
                pillars: [
                    {
                        tag: 'Tier 1',
                        title: 'Triage & Guided Resolution',
                        description: 'Immediate frontline diagnosis for setup, access, billing-linked permissions, and known configuration issues.',
                        bulletPoints: [
                            'Account onboarding, SSO/login recovery, and browser/app checks',
                            'Clear bilingual walkthroughs with annotated screenshots',
                            'Tagged against your live knowledge base and known-issue tracker',
                        ],
                    },
                    {
                        tag: 'Tier 2',
                        title: 'Investigation & Bug Reproduction',
                        description: 'Hands-on technical isolation inside staging or customer logs to separate user error from genuine defects.',
                        bulletPoints: [
                            'Console logs, HAR captures, API payloads, and device/OS environment',
                            'Step-by-step reproduction inside sandbox before paging developers',
                            'Workaround delivery so customers keep operating while fixes ship',
                        ],
                    },
                    {
                        tag: 'Tier 3',
                        title: 'Structured Engineering Handoff',
                        description: 'Only verified code defects and infrastructure incidents reach your product engineers—fully documented in Jira or Linear.',
                        bulletPoints: [
                            'Severity classification, affected accounts, and reproduction video',
                            'Customer communication managed by our desk until patch release',
                            'Post-fix verification and knowledge-base article updates',
                        ],
                    },
                ],
            },
            deepDiveSection: {
                heading: 'What your engineers stop dealing with every week',
                intro: 'Senior developers are too valuable to chase missing screenshots or reset workspace roles. Our technical pods absorb the noise and hand over clean signal.',
                items: [
                    {
                        num: '01',
                        title: 'Workspace access, roles & configuration tickets',
                        description: 'Invitation issues, role mismatches, webhook URL typos, and routine app setup questions are solved directly at Tier 1 without entering the engineering Slack.',
                        output: 'Result: Routine setup resolved cleanly inside Zendesk / Intercom',
                    },
                    {
                        num: '02',
                        title: 'Unverified bug reports with zero context',
                        description: 'Instead of forwarding “the dashboard is broken,” Tier 2 verifies account ID, reproduction steps, browser console output, and timestamped API traces.',
                        output: 'Result: Developer-ready Jira or Linear issues on first pass',
                    },
                    {
                        num: '03',
                        title: 'Post-release regression triage & status updates',
                        description: 'When a release introduces an unexpected edge case, our desk groups duplicate customer reports into one parent ticket and handles proactive status updates.',
                        output: 'Result: Grouped incident tracking & calm customer comms',
                    },
                    {
                        num: '04',
                        title: 'Stale help-center documentation',
                        description: 'Every newly solved edge case turns into a bilingual help article draft so future users and new support hires benefit immediately.',
                        output: 'Result: Continuously updated EN / AR help-center drafts',
                    },
                ],
            },
            capabilitiesHeading: 'What our Technical Support pods own',
            capabilities: [
                {
                    title: 'Tier 1 triage and guided fixes',
                    description: 'Resolving onboarding, login, configuration, and routine workflow tickets quickly across Arabic and English.',
                },
                {
                    title: 'Tier 2 troubleshooting and log capture',
                    description: 'Reproducing edge cases, inspecting API or browser logs, and isolating user errors from real software defects.',
                },
                {
                    title: 'Developer-ready escalations',
                    description: 'Filing clean Jira or Linear tickets with reproduction steps, environment details, and recordings so engineers move fast.',
                },
                {
                    title: 'Living knowledge-base updates',
                    description: 'Drafting and refining help-center articles from newly solved tickets so repeat questions decline over time.',
                },
            ],
            processHeading: 'How we ramp your Technical Support pod',
            processSteps: [
                {
                    num: '1',
                    title: 'Product labs & escalation rules',
                    description: 'Our specialists learn your product in staging, map severity tiers, and align directly with your engineering leads.',
                    image: '/images/editorial/service-tech-support.webp',
                    imageAlt: 'Technical support specialists exploring staging environment and logs',
                    iconPath: ICON_TERMINAL,
                },
                {
                    num: '2',
                    title: 'Helpdesk & tracker sync',
                    description: 'We connect Zendesk, Intercom, or Freshdesk cleanly to Jira or Linear with standardized bug-report templates.',
                    image: '/images/editorial/blog-crm-hygiene.webp',
                    imageAlt: 'Mapping helpdesk to Jira escalation fields and templates',
                    iconPath: ICON_STACK,
                },
                {
                    num: '3',
                    title: 'Live support & product feedback loop',
                    description: 'Specialists handle daily technical queues and share weekly summaries of top user friction and recurring bugs.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'Support team handling daily technical queues collaboratively',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Helpdesk & dev tools',
                    value: 'Zendesk, Intercom, Freshdesk, Jira Service Management, Linear, GitHub Issues, Postman, and internal admin consoles.',
                },
                {
                    label: 'Core deliverables',
                    value: 'Tier 1/2 troubleshooting runbooks, Jira escalation templates, help-center article drafts, and weekly bug-trend summaries.',
                },
                {
                    label: 'Team structure',
                    value: 'Technically trained bilingual support specialists led by a technical QA reviewer and Cairo operations lead.',
                },
                {
                    label: 'Coverage & cadence',
                    value: 'Dedicated shift blocks tailored to SaaS, FinTech, ERP, and software products serving MENA and U.S. users.',
                },
            ],
            faqsHeading: 'Common questions about Technical Support',
            faqs: [
                {
                    question: 'How technical are the specialists assigned to a Tier 1/2 pod?',
                    answer: 'We staff technical support with specialists comfortable reading API payloads, browser dev tools, webhook logs, and SaaS admin panels—not generic scripted call-center agents.',
                },
                {
                    question: 'How do you train on complex B2B software or ERP products?',
                    answer: 'We use sandbox environments, product walkthroughs with your engineers, and past ticket archives to certify specialists before they handle live customer queues.',
                },
                {
                    question: 'Do you work inside Jira, Linear, or Slack with our engineering team?',
                    answer: 'Yes. Verified Tier 3 escalations are filed directly into your Jira or Linear board with a structured template and optional Slack alert for high-severity incidents.',
                },
            ],
            closingHeadline: 'Protect your engineering team’s focus while keeping users supported.',
            closingSubtitle: 'Share your product stack, helpdesk, and ticket mix to scope a dedicated technical support pod.',
            closingCtaText: 'Scope your technical desk',
        },
        ar: {
            name: 'الدعم الفني المتخصص',
            seoTitle: 'الدعم الفني ومكاتب المساعدة متعددة المستويات | إنسورس',
            seoDescription: 'فرق دعم فني للمستوى الأول والثاني تحل الأعطال وتوثّق الأخطاء التقنية بسجلات واضحة وتحمي تركيز فريق الهندسة.',
            hubSummary: 'فرق دعم فني للمستوى الأول والثاني تحل التذاكر وتصعّد الأعطال الموثقة بنظافة لفريق الهندسة.',
            heroHeadline: 'احسم تذاكر المستوى الأول والثاني قبل أن تقاطع فريق الهندسة.',
            heroDescription: 'يعالج متخصصون تقنيون ثنائيو اللغة مشكلات الحساب والمنتج، ويعيدون إنتاج الأعطال بسجلات دقيقة، ويرفعون تقارير منظمة للمطورين.',
            heroCtaText: 'حدّد نطاق مكتب الدعم الفني',
            heroImageAlt: 'مهندسو الدعم الفني يفحصون سجلات الأخطاء وخطوات إعادة الإنتاج على شاشات مزدوجة',
            tierSection: {
                heading: 'هيكلة تصعيد واضحة من ثلاث طبقات',
                intro: 'عندما يتواصل العملاء مع المطورين مباشرة أو تُرفع تذاكر غامضة من سطر واحد، يتباطأ التطوير. نفرض حدوداً واضحة بين كل مستوى.',
                pillars: [
                    {
                        tag: 'المستوى 1',
                        title: 'الفرز والحل الموجَّه',
                        description: 'تشخيص فوري في الخط الأمامي لمشكلات الإعداد، والصلاحيات، وتسجيل الدخول، والإعدادات المعروفة.',
                        bulletPoints: [
                            'تفعيل الحسابات، واستعادة الدخول، وفحص المتصفح والتطبيق',
                            'شرح واضح بالعربية والإنجليزية مع لقطات شاشة مشروحة',
                            'تصنيف مرتبط بقاعدة المعرفة وسجل الأعطال المعروفة',
                        ],
                    },
                    {
                        tag: 'المستوى 2',
                        title: 'التقصي وإعادة إنتاج العطل',
                        description: 'عزل تقني عملي عبر بيئة التجارب أو السجلات لفصل خطأ الاستخدام عن الخلل البرمجي الفعلي.',
                        bulletPoints: [
                            'سجلات المتصفح، وملفات HAR، وحمولات الـ API، وتفاصيل الجهاز والنظام',
                            'إعادة إنتاج خطوة بخطوة قبل إشراك أي مطور',
                            'تقديم حل بديل مؤقت ليواصل العميل عمله حتى صدور الإصلاح',
                        ],
                    },
                    {
                        tag: 'المستوى 3',
                        title: 'تصعيد منظم لفريق الهندسة',
                        description: 'لا تصل لفريق التطوير إلا الأعطال البرمجية المؤكدة ومشكلات البنية التحتية موثقة بالكامل في Jira أو Linear.',
                        bulletPoints: [
                            'تحديد مستوى الأهمية والحسابات المتأثرة وفيديو إعادة الإنتاج',
                            'إدارة التواصل مع العميل عبر مكتبنا حتى طرح التحديث',
                            'التحقق بعد الإصلاح وتحديث مقالات مركز المساعدة',
                        ],
                    },
                ],
            },
            deepDiveSection: {
                heading: 'ما يتوقف مهندسوك عن الانشغال به كل أسبوع',
                intro: 'وقت المطورين أثمن من ملاحقة لقطات الشاشة الناقصة أو تعديل صلاحيات الحسابات. تمتص فرقنا التقنية الضوضاء وتسلّم إشارات نظيفة.',
                items: [
                    {
                        num: '01',
                        title: 'تذاكر الصلاحيات والإعدادات اليومية',
                        description: 'مشكلات الدعوات، وتعارض الصلاحيات، وأخطاء روابط الـ Webhook، وإعدادات الحساب تُحل مباشرة في المستوى الأول دون دخول قنوات الهندسة.',
                        output: 'النتيجة: حل الإعدادات الروتينية بالكامل داخل Zendesk أو Intercom',
                    },
                    {
                        num: '02',
                        title: 'بلاغات الأعطال الغامضة دون تفاصيل',
                        description: 'بدلاً من تمرير عبارة «اللوحة لا تعمل»، يجمع المستوى الثاني رقم الحساب وخطوات التكرار وسجل المتصفح وتوقيت طلبات الـ API.',
                        output: 'النتيجة: تذاكر Jira أو Linear جاهزة للعمل الهندسي من أول مرة',
                    },
                    {
                        num: '03',
                        title: 'فرز أعطال ما بعد الإطلاق وتحديثات الحالة',
                        description: 'عندما يظهر خلل غير متوقع بعد تحديث جديد، يجمع مكتبنا البلاغات المكررة تحت تذكرة رئيسية واحدة ويدير تحديثات العملاء بهدوء.',
                        output: 'النتيجة: تتبع موحد للحوادث وتواصل منظم مع المتأثرين',
                    },
                    {
                        num: '04',
                        title: 'تقادم مقالات مركز المساعدة',
                        description: 'كل حالة جديدة تُحل تتحول إلى مسودة مقال ثنائي اللغة ليستفيد منها المستخدمون وأعضاء الفريق مستقبلاً.',
                        output: 'النتيجة: مسودات محدثة باستمرار لمركز المساعدة بالعربية والإنجليزية',
                    },
                ],
            },
            capabilitiesHeading: 'ما يتولاه فريق الدعم الفني لدينا',
            capabilities: [
                {
                    title: 'فرز وحلول المستوى الأول',
                    description: 'معالجة تذاكر التفعيل والدخول والإعدادات والاستخدام اليومي بسرعة بالعربية والإنجليزية.',
                },
                {
                    title: 'استكشاف أعطال المستوى الثاني وجمع السجلات',
                    description: 'إعادة إنتاج الحالات المعقدة وفحص سجلات المتصفح أو واجهات البرمجة لفصل أخطاء الاستخدام عن الأعطال البرمجية.',
                },
                {
                    title: 'تصعيد تقني جاهز للمطورين',
                    description: 'فتح تذاكر Jira أو Linear مرتبة تتضمن خطوات التكرار وبيئة التشغيل وتسجيل الشاشة لتسريع الإصلاح.',
                },
                {
                    title: 'تحديث مستمر لقاعدة المعرفة',
                    description: 'صياغة وتحديث مقالات المساعدة بناءً على التذاكر الجديدة لتقليص تكرار الأسئلة التقنية.',
                },
            ],
            processHeading: 'كيف نؤهّل فريق الدعم الفني لديك',
            processSteps: [
                {
                    num: '1',
                    title: 'مختبرات المنتج وقواعد التصعيد',
                    description: 'يتدرب المتخصصون على بيئة التجارب لديك، ويعتمدون مستويات الأهمية والتصعيد مباشرة مع قادة الهندسة.',
                    image: '/images/editorial/service-tech-support.webp',
                    imageAlt: 'متخصصو الدعم الفني يتدربون على بيئة التجارب وفحص السجلات',
                    iconPath: ICON_TERMINAL,
                },
                {
                    num: '2',
                    title: 'مزامنة مكتب المساعدة ونظام التتبع',
                    description: 'نربط Zendesk أو Intercom أو Freshdesk مع Jira أو Linear وفق قوالب موحدة لتقارير الأعطال.',
                    image: '/images/editorial/blog-crm-hygiene.webp',
                    imageAlt: 'تخطيط حقول التصعيد بين مكتب المساعدة ونظام تتبع الأعطال',
                    iconPath: ICON_STACK,
                },
                {
                    num: '3',
                    title: 'دعم يومي وتغذية راجعة للمنتج',
                    description: 'يدير الفريق الطوابير التقنية يومياً ويشارك ملخصاً أسبوعياً بأكثر العقبات والأعطال تكراراً.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'فريق الدعم يتعاون في إدارة التذاكر التقنية اليومية',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'أدوات الدعم والتطوير',
                    value: 'Zendesk وIntercom وFreshdesk وJira Service Management وLinear وGitHub Issues وPostman ولوحات الإدارة الداخلية.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'أدلة استكشاف أعطال المستوى 1 و2، قوالب تصعيد Jira، مسودات مركز المساعدة، وتقارير الأعطال المتكررة أسبوعياً.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'متخصصو دعم فني ثنائيو اللغة بقيادة مدقق جودة تقني وقائد عمليات في القاهرة.',
                },
                {
                    label: 'التغطية والمتابعة',
                    value: 'مناوبات مخصصة لشركات البرمجيات وSaaS والتقنية المالية وERP التي تخدم مستخدمي المنطقة وأمريكا.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول الدعم الفني',
            faqs: [
                {
                    question: 'ما المستوى التقني للمتخصصين في فرق المستوى الأول والثاني؟',
                    answer: 'نعيّن متخصصين يجيدون التعامل مع طلبات الـ API وأدوات مطوري المتصفح وسجلات الـ Webhook ولوحات إدارة منصات SaaS، وليس مجرد قراء نصوص جاهزة.',
                },
                {
                    question: 'كيف يتدرب الفريق على أنظمة B2B أو ERP المعقدة؟',
                    answer: 'نعتمد على بيئات التجارب (Sandbox) وجلسات الشرح المباشر مع مهندسيك وأرشيف التذاكر السابقة لاعتماد الفريق قبل استلام الطابور الحي.',
                },
                {
                    question: 'هل يعمل الفريق مباشرة داخل Jira وLinear وSlack مع مطورينا؟',
                    answer: 'نعم؛ تُسجَّل تصعيدات المستوى الثالث المؤكدة مباشرة داخل Jira أو Linear بقالب موحد مع تنبيه اختياري على Slack للحالات عالية الأهمية.',
                },
            ],
            closingHeadline: 'احمِ تركيز فريق الهندسة وحافظ على دعم مستخدميك.',
            closingSubtitle: 'شاركنا تفاصيل منتجك ونظام التذاكر ونوعية الاستفسارات التقنية لنصمم فريق دعم مناسباً.',
            closingCtaText: 'صمّم فريق الدعم الفني',
        },
    },
    /* ============================================================================
     * 09 // SOCIAL MEDIA & BRAND CARE  (Layout: channel-matrix)
     * ============================================================================ */
    {
        slug: 'social-media-brand-care',
        number: '09',
        layoutVariant: 'channel-matrix',
        heroImage: '/images/editorial/service-social-care.webp',
        ctaBackdropImage: '/images/editorial/service-customer-care.webp',
        en: {
            name: 'Social Media & Brand Care',
            seoTitle: 'Social Media Moderation & Brand Care | Insource',
            seoDescription: 'Bilingual social moderation, comment and DM care, sentiment monitoring, and crisis escalation across MENA and global platforms.',
            hubSummary: 'Bilingual comment moderation, DM replies, sentiment monitoring, and crisis escalation across social channels.',
            heroHeadline: 'Protect your brand across comments, mentions, and direct messages.',
            heroDescription: 'Bilingual moderators answer public inquiries, resolve visible complaints calmly, remove spam, and escalate brand risks before they spread.',
            heroCtaText: 'Scope your brand care team',
            heroImageAlt: 'Brand care specialists reviewing community tone guidelines and campaign discussions',
            matrixSection: {
                heading: 'Platform-by-platform moderation rules',
                intro: 'Every social platform carries its own pace, comment culture, and public visibility risk. Our moderators adapt tone and workflow to each channel while keeping one consistent brand voice.',
                headers: ['Platform', 'Public & DM Care Scope', 'Risk & Escalation Guardrail'],
                rows: [
                    {
                        col1: 'Instagram & Facebook',
                        col2: 'Ad-comment replies, product/pricing questions, DM routing to sales or care, and hiding spam or scam links.',
                        col3: 'Visible service complaints acknowledged calmly in public and moved smoothly into private resolution.',
                    },
                    {
                        col1: 'TikTok',
                        col2: 'Fast, culturally fluent Arabic and English replies during viral spikes or creator campaign launches.',
                        col3: 'Surge monitoring flags misleading comments or sudden negative clusters to your brand lead early.',
                    },
                    {
                        col1: 'LinkedIn',
                        col2: 'Polished executive-grade replies to B2B comments, partnership inquiries, and recruitment questions.',
                        col3: 'Warm commercial comments captured directly into CRM for your business development team.',
                    },
                    {
                        col1: 'X (Twitter)',
                        col2: 'Real-time handling of public mentions, outage questions, and direct customer care threads.',
                        col3: 'Pre-approved holding statements and instant escalation path to PR or operations leads.',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'How we handle public sentiment and escalation without panic',
                intro: 'Deleting genuine complaints backfires, while ignoring ad comments burns acquisition spend. Our four-step brand care discipline balances warmth with judgment.',
                items: [
                    {
                        num: '01',
                        title: 'Campaign-synced moderation briefs',
                        description: 'Before a major offer, product drop, or influencer campaign goes live, our desk reviews terms, eligibility, and tricky edge cases so comment replies never contradict your ads.',
                        output: 'Output: Pre-campaign Q&A sheet & pinned comment playbook',
                    },
                    {
                        num: '02',
                        title: 'Calm public-to-private de-escalation',
                        description: 'When an unhappy customer comments publicly, moderators reply with measured empathy, avoid defensive arguments, and guide the case into DM or helpdesk resolution with full tracking.',
                        output: 'Output: Public-to-private de-escalation matrix',
                    },
                    {
                        num: '03',
                        title: 'Spam & impersonation hygiene',
                        description: 'Competitor links, bot replies, fake giveaway accounts, and abusive comments are cleared systematically under your moderation policy so your comment sections stay trustworthy.',
                        output: 'Output: Clear hide/delete policy & impersonation alert log',
                    },
                    {
                        num: '04',
                        title: 'Weekly community pulse & insight digest',
                        description: 'Beyond clearing queues, moderators capture recurring questions, creative reactions, and emerging sentiment shifts so marketing and product hear the real voice of the market.',
                        output: 'Output: Weekly sentiment & campaign feedback digest',
                    },
                ],
            },
            capabilitiesHeading: 'What our Brand Care desk manages',
            capabilities: [
                {
                    title: 'Active comment and ad moderation',
                    description: 'Answering questions on organic posts and paid ads, removing spam, and keeping comment sections welcoming and accurate.',
                },
                {
                    title: 'Direct message care and routing',
                    description: 'Handling routine inquiries in DMs and passing hot sales leads or complex support tickets cleanly to the right desk.',
                },
                {
                    title: 'Crisis detection and escalation',
                    description: 'Spotting sudden spikes in negative comments or public complaints early and alerting your PR or operations lead immediately.',
                },
                {
                    title: 'Weekly sentiment and campaign feedback',
                    description: 'Summarizing recurring community questions, product reactions, and ad-comment trends back to your marketing team.',
                },
            ],
            processHeading: 'How we launch Social Media & Brand Care',
            processSteps: [
                {
                    num: '1',
                    title: 'Voice guide & risk thresholds',
                    description: 'We document approved tone, hide/delete rules, sensitive topics, and escalation contacts across every active platform.',
                    image: '/images/editorial/service-social-care.webp',
                    imageAlt: 'Community leads aligning on voice guidelines and moderation rules',
                    iconPath: ICON_SHIELD,
                },
                {
                    num: '2',
                    title: 'Moderation tool & campaign sync',
                    description: 'We plug into Sprout Social, Sprinklr, Emplifi, or native Meta Business Suite and sync with upcoming marketing calendars.',
                    image: '/images/editorial/blog-bilingual-qa.webp',
                    imageAlt: 'Bilingual moderators reviewing campaign reply scenarios together',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'Daily coverage & sentiment digest',
                    description: 'Moderators monitor channels across your shift windows and deliver weekly community insight summaries.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'Specialists managing active social threads and community sentiment',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating scope & deliverables',
            scopeSpecs: [
                {
                    label: 'Platforms & tools',
                    value: 'Instagram, Facebook, TikTok, LinkedIn, X, YouTube; Meta Business Suite, Sprout Social, Sprinklr, Hootsuite, or Agorapulse.',
                },
                {
                    label: 'Core deliverables',
                    value: 'Brand voice and moderation matrix, crisis escalation protocol, campaign Q&A sheets, and weekly sentiment digests.',
                },
                {
                    label: 'Team structure',
                    value: 'Culturally fluent Arabic and English moderators supervised by a Cairo CX lead.',
                },
                {
                    label: 'Coverage & cadence',
                    value: 'Scheduled daily moderation blocks aligned to campaign launches and regional peak traffic across MENA and U.S. time zones.',
                },
            ],
            faqsHeading: 'Common questions about Social Media & Brand Care',
            faqs: [
                {
                    question: 'Do you create social posts or focus on moderation and community care?',
                    answer: 'Our core focus here is community care, ad-comment conversion, DM handling, and reputation protection—working smoothly alongside your internal creative team or social agency.',
                },
                {
                    question: 'Can moderators handle both Egyptian and Gulf Arabic nuances?',
                    answer: 'Yes. We match moderators to your primary audience dialects and calibrate playful versus formal brand tones before touching a single public thread.',
                },
                {
                    question: 'What happens if a public issue or PR spike starts outside standard office hours?',
                    answer: 'During onboarding we define severity tiers, approved holding responses, and direct alert contacts so genuine brand risks reach your leadership immediately rather than waiting until morning.',
                },
            ],
            closingHeadline: 'Keep every public thread responsive, human, and on-brand.',
            closingSubtitle: 'Share your active social platforms and campaign schedule to scope a dedicated moderation desk.',
            closingCtaText: 'Scope your brand care desk',
        },
        ar: {
            name: 'رعاية العلامة ومنصات التواصل',
            seoTitle: 'إدارة التعليقات ورعاية العلامة التجارية | إنسورس',
            seoDescription: 'إشراف ثنائي اللغة على التعليقات والرسائل الخاصة، ومتابعة مشاعر الجمهور، وبروتوكولات التصعيد عبر منصات التواصل.',
            hubSummary: 'إدارة التعليقات والرسائل الخاصة، ومراقبة انطباع الجمهور، والتصعيد المبكر عبر منصات التواصل.',
            heroHeadline: 'احمِ صورة علامتك عبر التعليقات والإشارات والرسائل الخاصة.',
            heroDescription: 'يجيب مشرفون ثنائيو اللغة على استفسارات الجمهور، ويعالجون الشكاوى العلنية بهدوء، ويزيلون المحتوى المزعج، ويصعّدون أي مخاطر قبل انتشارها.',
            heroCtaText: 'حدّد نطاق فريق رعاية العلامة',
            heroImageAlt: 'متخصصو رعاية العلامة يراجعون دليل النبرة وتفاعلات الحملات',
            matrixSection: {
                heading: 'قواعد إشراف مخصصة لكل منصة تواصل',
                intro: 'لكل منصة إيقاعها وثقافة تعليقاتها ومستوى حساسيتها العلنية. يكيّف مشرفونا النبرة ومسار العمل لكل منصة مع الحفاظ على صوت واحد لعلامتك.',
                headers: ['المنصة', 'نطاق العناية بالتعليقات والرسائل', 'ضوابط المخاطر والتصعيد'],
                rows: [
                    {
                        col1: 'إنستغرام وفيسبوك',
                        col2: 'الرد على تعليقات الإعلانات، وأسئلة المنتجات والأسعار، وتوجيه الرسائل الخاصة، وإخفاء الروابط المزعجة أو الاحتيالية.',
                        col3: 'استيعاب الشكاوى العلنية بهدوء ولباقة مع نقلها بسلاسة لمعالجة خاصة وموثقة.',
                    },
                    {
                        col1: 'تيك توك',
                        col2: 'ردود سريعة متقنة للثقافة المحلية بالعربية والإنجليزية أثناء رواج المحتوى أو حملات صناع المحتوى.',
                        col3: 'رصد فوري لأي موجة تعليقات مضللة أو سلبية وإبلاغ قائد علامتك مبكراً.',
                    },
                    {
                        col1: 'لينكدإن',
                        col2: 'ردود مهنية رصينة على تعليقات قطاع الأعمال، واستفسارات الشراكات، وأسئلة التوظيف.',
                        col3: 'التقاط التعليقات التجارية الجادة وتسجيلها مباشرة في الـ CRM لفريق تطوير الأعمال.',
                    },
                    {
                        col1: 'منصة X (تويتر)',
                        col2: 'معالجة فورية للإشارات العلنية، وأسئلة الأعطال، وسلاسل خدمة العملاء المباشرة.',
                        col3: 'نصوص احتواء معتمدة مسبقاً ومسار تنبيه مباشر لفريق العلاقات العامة أو التشغيل.',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'كيف ندير انطباع الجمهور والتصعيد بهدوء واتزان',
                intro: 'حذف الشكاوى الحقيقية يأتي بنتيجة عكسية، وإهمال تعليقات الإعلانات يهدر ميزانية التسويق. نعمل وفق أربع خطوات تجمع بين اللباقة وحسن التقدير.',
                items: [
                    {
                        num: '01',
                        title: 'مزامنة مسبقة مع كل حملة إعلانية',
                        description: 'قبل إطلاق أي عرض أو حملة جديدة، يراجع مكتبنا الشروط والتفاصيل والحالات الخاصة حتى لا تتعارض الردود مع ما يظهر في إعلاناتك.',
                        output: 'المخرج: ورقة أسئلة وأجوبة للحملة ودليل تعليقات مثبتة',
                    },
                    {
                        num: '02',
                        title: 'تهدئة علنية ونقل سلس للحل الخاص',
                        description: 'عندما يعلق عميل غاضب علناً، يرد المشرف بتعاطف متزن دون جدال دفاعي، ويوجّه الحالة إلى الرسائل الخاصة أو مكتب التذاكر بمتابعة واضحة.',
                        output: 'المخرج: مصفوفة التحويل من العلني إلى الخاص',
                    },
                    {
                        num: '03',
                        title: 'تنظيف المحتوى المزعج والحسابات المنتحلة',
                        description: 'تُزال روابط المنافسين وحسابات المسابقات الوهمية والتعليقات المسيئة بانتظام وفق سياستك المعتمدة لتبقى مساحة التعليقات موثوقة.',
                        output: 'المخرج: سياسة إخفاء وحذف واضحة وسجل تنبيه بالانتحال',
                    },
                    {
                        num: '04',
                        title: 'ملخص أسبوعي لنبض المجتمع',
                        description: 'إلى جانب تصفية الطوابير، يوثّق المشرفون الأسئلة المتكررة وتفاعل الجمهور مع الإعلانات لتسمع فرق التسويق والمنتج صوت السوق الحقيقي.',
                        output: 'المخرج: تقرير أسبوعي لانطباعات الجمهور وملاحظات الحملات',
                    },
                ],
            },
            capabilitiesHeading: 'ما يديره مكتب رعاية العلامة',
            capabilities: [
                {
                    title: 'إدارة التعليقات وحملات الإعلانات',
                    description: 'الرد على أسئلة المنشورات والإعلانات الممولة وإزالة المحتوى المزعج والحفاظ على تفاعل منظم ودقيق.',
                },
                {
                    title: 'إدارة الرسائل الخاصة والتوجيه',
                    description: 'معالجة الاستفسارات اليومية في الرسائل الخاصة وتمرير الفرص البيعية أو التذاكر المعقدة للفريق المختص.',
                },
                {
                    title: 'رصد الأزمات والتصعيد المبكر',
                    description: 'التقاط أي ارتفاع مفاجئ في التعليقات السلبية أو الشكاوى العلنية وإبلاغ فريق العلاقات العامة أو العمليات فوراً.',
                },
                {
                    title: 'ملخص أسبوعي لانطباع الجمهور',
                    description: 'تلخيص الأسئلة المتكررة وردود الفعل على المنتجات والإعلانات ومشاركتها مع فريق التسويق لديك.',
                },
            ],
            processHeading: 'كيف نطلق خدمة رعاية العلامة لديك',
            processSteps: [
                {
                    num: '1',
                    title: 'دليل النبرة وحدود المخاطر',
                    description: 'نوثّق أسلوب الرد المعتمد وقواعد الإخفاء والحذف والموضوعات الحساسة وجهات التصعيد لكل منصة.',
                    image: '/images/editorial/service-social-care.webp',
                    imageAlt: 'قادة المجتمع يحددون دليل النبرة وقواعد الإشراف',
                    iconPath: ICON_SHIELD,
                },
                {
                    num: '2',
                    title: 'ربط أدوات الإشراف ومزامنة الحملات',
                    description: 'نعمل داخل Sprout Social أو Sprinklr أو Emplifi أو Meta Business Suite بالتنسيق مع جدول حملاتك القادمة.',
                    image: '/images/editorial/blog-bilingual-qa.webp',
                    imageAlt: 'مشرفون ثنائيو اللغة يراجعون سيناريوهات الرد على الحملات',
                    iconPath: ICON_CHAT,
                },
                {
                    num: '3',
                    title: 'تغطية يومية وتقرير انطباع أسبوعي',
                    description: 'يراقب المشرفون القنوات طوال مناوبات التغطية ويقدمون ملخصاً أسبوعياً بملاحظات الجمهور.',
                    image: '/images/editorial/blog-omnichannel-cx.webp',
                    imageAlt: 'فريق الإشراف يتابع التعليقات ونبض الجمهور اليومي',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'نطاق التشغيل والمخرجات',
            scopeSpecs: [
                {
                    label: 'المنصات والأدوات',
                    value: 'إنستغرام، فيسبوك، تيك توك، لينكدإن، X، يوتيوب؛ Meta Business Suite أو Sprout Social أو Sprinklr أو Hootsuite أو Agorapulse.',
                },
                {
                    label: 'المخرجات الأساسية',
                    value: 'دليل النبرة ومصفوفة الإشراف، بروتوكول تصعيد الأزمات، أوراق أسئلة الحملات، وتقارير انطباع أسبوعية.',
                },
                {
                    label: 'هيكل الفريق',
                    value: 'مشرفو مجتمع متقنون للهجات العربية والإنجليزية تحت إشراف قائد تجربة عملاء في القاهرة.',
                },
                {
                    label: 'التغطية والمتابعة',
                    value: 'مناوبات إشراف يومية متوافقة مع إطلاق الحملات وساعات الذروة في أسواق المنطقة وأمريكا.',
                },
            ],
            faqsHeading: 'أسئلة شائعة حول رعاية العلامة ومنصات التواصل',
            faqs: [
                {
                    question: 'هل تشمل الخدمة تصميم المنشورات أم تركز على الإشراف ورعاية المجتمع؟',
                    answer: 'نركز هنا على رعاية المجتمع، والرد على تعليقات الإعلانات، وإدارة الرسائل الخاصة، وحماية سمعة العلامة بالتكامل السلس مع فريقك الإبداعي أو وكالة التسويق.',
                },
                {
                    question: 'هل يتقن المشرفون الفروق بين اللهجة المصرية والخليجية؟',
                    answer: 'نعم؛ نختار مشرفين متقنين للهجات جمهورك الرئيسي ونعاير مستوى الرسمية أو الود في النبرة قبل التعامل مع أي تعليق عام.',
                },
                {
                    question: 'ماذا يحدث عند ظهور أزمة علنية خارج ساعات الدوام المعتادة؟',
                    answer: 'نحدد أثناء التأسيس مستويات الخطورة ونصوص الاحتواء المعتمدة وجهات التنبيه المباشرة حتى تصل المخاطر الجادة لقيادتك فوراً.',
                },
            ],
            closingHeadline: 'اجعل كل تفاعل علني مع علامتك سريعاً ومتزناً وإنسانياً.',
            closingSubtitle: 'شاركنا منصاتك النشطة وجدول حملاتك لنصمم لك مكتب إشراف ورعاية مخصصاً.',
            closingCtaText: 'صمّم مكتب رعاية العلامة',
        },
    },
    /* ============================================================================
     * 10 // LEAD GENERATION (WARM TRANSFERS)  (Layout: cadence-anatomy)
     * ============================================================================ */
    {
        slug: 'lead-generation',
        number: '10',
        layoutVariant: 'cadence-anatomy',
        heroImage: '/images/editorial/service-digital-sales.webp',
        ctaBackdropImage: '/images/editorial/service-sales-growth.webp',
        en: {
            name: 'Lead Generation',
            seoTitle: 'Lead Generation & US Warm Transfers | Insource',
            seoDescription: 'Qualified leads and live warm transfers for the US market across Solar, Real estate, Roofing, ACA, and SSDI—up to 300 qualified warm transfers a day.',
            hubSummary: 'Qualified leads and live warm transfers for the US market across Solar, Real estate, Roofing, ACA, and SSDI.',
            heroHeadline: 'Qualified leads and live warm transfers for the US market.',
            heroDescription: 'We screen prospects against your exact qualifying criteria and hand interested, ready-to-talk leads live to your intake or closing team—delivering up to 300 qualified warm transfers a day for US law firms.',
            heroCtaText: 'Scope your Lead Generation team',
            heroImageAlt: 'Insource lead generation and live warm transfer specialists',
            cadenceSection: {
                heading: 'How every lead is screened before it reaches your team',
                intro: 'Every service has a clear standard, agreed with you before we start. We only count leads that meet your criteria and are ready to talk now.',
                stages: [
                    {
                        num: '01',
                        title: 'Discovery & Qualifying Criteria',
                        description: 'We map your vertical (Solar, Real estate, Roofing, ACA, or SSDI), target geography, qualifying questions, and intake hours before launching.',
                        artifact: 'Artifact: Written qualifying criteria & transfer scorecard',
                    },
                    {
                        num: '02',
                        title: 'Setup on Maqsam & Your CRM',
                        description: 'Cloud dialer (Maqsam), call recording, scripts, and direct logging into Zoho, Odoo, or GoHighLevel are configured under signed NDAs and restricted access.',
                        artifact: 'Artifact: Configured dialer, CRM fields & call recording',
                    },
                    {
                        num: '03',
                        title: 'Agent Training & Tone Calibration',
                        description: 'English B1/B2 and C1 agents are trained on your script, qualifying rules, and brand tone before taking live calls.',
                        artifact: 'Artifact: Certified agents verified on live mock transfers',
                    },
                    {
                        num: '04',
                        title: 'Live Screening & Warm Transfer',
                        description: 'Prospects are verified against your criteria and handed directly to your team live on the call—or delivered with full notes when preferred.',
                        artifact: 'Artifact: Live warm transfers + complete CRM call notes',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'What counts as a qualified lead',
                intro: 'We hold every warm transfer and delivered lead to three clear rules agreed with you before launch.',
                items: [
                    {
                        num: '01',
                        title: 'Meets your qualifying criteria',
                        description: 'Every prospect is screened against the exact eligibility, property, coverage, or claim requirements your team needs before transfer.',
                        output: 'Verified: Full qualifying checklist completed on call',
                    },
                    {
                        num: '02',
                        title: 'Interested and ready to talk now',
                        description: 'No cold drops or confused callbacks—prospects confirm active interest and readiness to speak with your specialist before the live handoff.',
                        output: 'Verified: Confirmed live intent and warm introduction',
                    },
                    {
                        num: '03',
                        title: 'Handed to your team live or with full notes',
                        description: 'Transferred seamlessly to your intake line or logged directly in Zoho, Odoo, or GoHighLevel with complete context and recorded audio.',
                        output: 'Verified: Live transfer + CRM record + call recording',
                    },
                ],
            },
            capabilitiesHeading: 'US verticals and operational coverage',
            capabilities: [
                {
                    title: 'Solar',
                    description: 'Homeowner screening, utility and roof eligibility checks, and live warm transfers for residential and commercial solar providers.',
                    deliverable: 'Qualified solar leads & live transfers',
                },
                {
                    title: 'Real estate',
                    description: 'Motivated seller and buyer screening, property context capture, and live transfers for US real estate teams.',
                    deliverable: 'Screened real estate leads with full notes',
                },
                {
                    title: 'Roofing',
                    description: 'Homeowner qualification and estimate scheduling for US roofing contractors.',
                    deliverable: 'Qualified roofing appointments & transfers',
                },
                {
                    title: 'ACA & SSDI',
                    description: 'Structured screening for Affordable Care Act (ACA) inquiries and Social Security Disability (SSDI) claimants—delivering up to 300 qualified warm transfers a day for US law firms.',
                    deliverable: 'High-volume compliant warm transfers',
                },
            ],
            processHeading: 'Discovery, Setup, Training, Go-live, QA and reporting',
            processSteps: [
                {
                    num: '01',
                    title: 'Discovery & Setup',
                    description: 'We lock in your qualifying criteria, transfer hours, Maqsam dialer setup, and Zoho, Odoo, or GoHighLevel logging under signed NDAs and restricted access.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'Campaign discovery and setup',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '02',
                    title: 'Training & Go-live',
                    description: 'Agents are trained on your script, policies, and tone, then go live on your campaigns with close daily supervision.',
                    image: '/images/editorial/service-digital-sales.webp',
                    imageAlt: 'Lead generation agents in live operation',
                    iconPath: ICON_TARGET,
                },
                {
                    num: '03',
                    title: 'QA and reporting',
                    description: 'Every call is recorded and scored against agreed QA scorecards, backed by coaching, calibration with you, live dashboards, and daily, weekly, monthly, and quarterly reports.',
                    image: '/images/editorial/about-analytics.webp',
                    imageAlt: 'Live dashboards and QA reporting',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'Operating specifications',
            scopeSpecs: [
                { label: 'US Verticals', value: 'Solar, Real estate, Roofing, ACA, SSDI' },
                { label: 'Proven Volume', value: 'Up to 300 qualified warm transfers a day (US SSDI law firms)' },
                { label: 'Languages', value: 'English B1/B2 and English C1 (plus Egyptian & Gulf/Saudi Arabic)' },
                { label: 'Tools & CRM', value: 'Maqsam cloud dialer · Zoho, Odoo & GoHighLevel' },
                { label: 'Reporting', value: 'Live dashboards + daily, weekly, monthly & quarterly reports' },
                { label: 'Data Protection', value: 'NDAs, restricted project access & written data protection policy' },
            ],
            faqsHeading: 'Lead generation questions',
            faqs: [
                {
                    question: 'Which US verticals do you run lead generation and warm transfers for?',
                    answer: 'We run qualified lead generation and live warm transfers across five US verticals: Solar, Real estate, Roofing, ACA, and SSDI.',
                },
                {
                    question: 'How do you make sure transfers actually meet our criteria?',
                    answer: 'Before launch we agree on your exact qualifying standard. Every call is recorded on Maqsam, scored by our QA team, and calibrated with you regularly—we only count leads that meet the agreed standard.',
                },
                {
                    question: 'How do we track daily transfer volume and quality?',
                    answer: 'You get live dashboards plus daily, weekly, monthly, and quarterly reports, with every lead and call note logged in Zoho, Odoo, or GoHighLevel.',
                },
            ],
            closingHeadline: 'Get qualified warm transfers without building an internal call floor.',
            closingSubtitle: 'Share your vertical, qualifying criteria, and daily transfer targets—we will build a customized proposal.',
            closingCtaText: 'Scope your Lead Generation team',
        },
        ar: {
            name: 'توليد العملاء المحتملين',
            seoTitle: 'توليد العملاء المحتملين والتحويلات المباشرة للسوق الأمريكي | إنسورس',
            seoDescription: 'عملاء محتملون مؤهلون وتحويلات مباشرة (Warm Transfers) للسوق الأمريكي في الطاقة الشمسية والعقارات والأسقف وACA وSSDI—بمعدل يصل إلى 300 تحويل مؤهل يومياً.',
            hubSummary: 'عملاء محتملون مؤهلون وتحويلات مباشرة للسوق الأمريكي في الطاقة الشمسية، والعقارات، والأسقف (Roofing)، وACA، وSSDI.',
            heroHeadline: 'عملاء محتملون مؤهلون وتحويلات مباشرة للسوق الأمريكي.',
            heroDescription: 'نفحص العملاء وفق معايير التأهيل الدقيقة لديك ونحوّل المهتمين والجاهزين للتحدث مباشرة إلى فريقك—بنتائج وصلت إلى 300 تحويل مباشر مؤهل يومياً لمكاتب محاماة أمريكية.',
            heroCtaText: 'صمّم فريق توليد العملاء',
            heroImageAlt: 'فريق توليد العملاء والتحويلات المباشرة في إنسورس',
            cadenceSection: {
                heading: 'كيف نؤهل كل عميل قبل وصوله إلى فريقك',
                intro: 'لكل خدمة معيار واضح نتفق عليه قبل البدء. لا نحتسب إلا العميل الذي يطابق معاييرك وجاهز للتحدث الآن.',
                stages: [
                    {
                        num: '01',
                        title: 'الاكتشاف ومعايير التأهيل',
                        description: 'نحدد قطاعك (الطاقة الشمسية، العقارات، الأسقف، ACA أو SSDI) والنطاق الجغرافي وأسئلة الفحص وساعات التحويل قبل البدء.',
                        artifact: 'المخرج: وثيقة معايير التأهيل وبطاقة التحويل',
                    },
                    {
                        num: '02',
                        title: 'الإعداد على Maqsam ونظام الـ CRM',
                        description: 'تهيئة نظام الاتصال السحابي مقسم (Maqsam) وتسجيل المكالمات والنصوص والربط مع Zoho أو Odoo أو GoHighLevel تحت اتفاقيات سرية NDA ووصول مقيد.',
                        artifact: 'المخرج: إعداد الاتصال والـ CRM وتسجيل المكالمات',
                    },
                    {
                        num: '03',
                        title: 'تدريب الوكلاء ومعايرة النبرة',
                        description: 'يتدرب وكلاء الإنجليزية بمستويات B1/B2 وC1 على النصوص وقواعد الفحص ونبرة علامتك قبل الإطلاق الفعلي.',
                        artifact: 'المخرج: وكلاء معتمدون بعد اختبارات تحويل عملية',
                    },
                    {
                        num: '04',
                        title: 'الفحص والتحويل المباشر',
                        description: 'يُفحص العميل وفق معاييرك ويُحوَّل مباشرة على الخط لفريقك أو يُسلَّم بملاحظات كاملة حسب اختيارك.',
                        artifact: 'المخرج: تحويلات مباشرة + ملاحظات كاملة في الـ CRM',
                    },
                ],
            },
            deepDiveSection: {
                heading: 'ما يُحتسب كعميل محتمل مؤهل',
                intro: 'نلتزم بثلاث قواعد واضحة متفق عليها معك قبل البدء في كل تحويل مباشر أو عميل مُسلَّم.',
                items: [
                    {
                        num: '01',
                        title: 'يطابق معايير التأهيل لديك',
                        description: 'يتم التحقق من كل شروط الأهلية والبيانات المطلوبة لقطاعك قبل إجراء أي تحويل.',
                        output: 'موثق: استكمال قائمة الفحص بالكامل أثناء المكالمة',
                    },
                    {
                        num: '02',
                        title: 'مهتم وجاهز للتحدث الآن',
                        description: 'لا تحويلات باردة أو عملاء غير مستعدين؛ يؤكد العميل اهتمامه واستعداده للتحدث مع فريقك قبل التحويل المباشر.',
                        output: 'موثق: تأكيد الاهتمام وتقديم تمهيدي مباشر',
                    },
                    {
                        num: '03',
                        title: 'يُسلَّم لفريقك مباشرة أو بملاحظات كاملة',
                        description: 'تحويل سلس إلى خط الاستقبال لديك أو تسجيل مباشر في Zoho أو Odoo أو GoHighLevel مع كامل السياق وتسجيل المكالمة.',
                        output: 'موثق: تحويل مباشر + سجل CRM + تسجيل صوتي',
                    },
                ],
            },
            capabilitiesHeading: 'القطاعات الأمريكية التي نخدمها',
            capabilities: [
                {
                    title: 'الطاقة الشمسية (Solar)',
                    description: 'فحص ملاك المنازل والتحقق من أهلية العقار والفاتورة مع تحويلات مباشرة لشركات الطاقة الشمسية.',
                    deliverable: 'عملاء طاقة شمسية مؤهلون وتحويلات مباشرة',
                },
                {
                    title: 'العقارات (Real estate)',
                    description: 'تأهيل البائعين والمشترين الجادين وتوثيق تفاصيل العقار وتحويلهم مباشرة لفرق العقارات الأمريكية.',
                    deliverable: 'عملاء عقارات مؤهلون بملاحظات كاملة',
                },
                {
                    title: 'الأسقف (Roofing)',
                    description: 'تأهيل ملاك المنازل وحجز مواعيد المعاينة والتسعير لشركات الأسقف في أمريكا.',
                    deliverable: 'مواعيد وتحويلات مؤهلة لقطاع الأسقف',
                },
                {
                    title: 'ACA وSSDI',
                    description: 'فحص منظم لطلبات ACA ومطالبات الإعاقة SSDI—بنتائج تصل إلى 300 تحويل مباشر مؤهل يومياً لمكاتب المحاماة الأمريكية.',
                    deliverable: 'تحويلات مباشرة عالية الحجم وفق المعايير',
                },
            ],
            processHeading: 'الاكتشاف، الإعداد، التدريب، الإطلاق الفعلي، ومراقبة الجودة والتقارير',
            processSteps: [
                {
                    num: '01',
                    title: 'الاكتشاف والإعداد',
                    description: 'نحدد معايير التأهيل وساعات التحويل ونجهز Maqsam وZoho أو Odoo أو GoHighLevel تحت اتفاقيات سرية NDA ووصول مقيد.',
                    image: '/images/editorial/about-ownership.webp',
                    imageAlt: 'الاكتشاف والإعداد لحملات توليد العملاء',
                    iconPath: ICON_AUDIT,
                },
                {
                    num: '02',
                    title: 'التدريب والإطلاق الفعلي',
                    description: 'يتدرب الوكلاء على النصوص والسياسات ونبرة العلامة ثم يبدؤون التشغيل الفعلي تحت إشراف يومي مباشر.',
                    image: '/images/editorial/service-digital-sales.webp',
                    imageAlt: 'وكلاء توليد العملاء أثناء التشغيل الفعلي',
                    iconPath: ICON_TARGET,
                },
                {
                    num: '03',
                    title: 'مراقبة الجودة والتقارير',
                    description: 'تسجيل كل مكالمة وتقييمها ببطاقات QA مع جلسات توجيه ومعايرة دورية معك، ولوحات متابعة حية وتقارير يومية وأسبوعية وشهرية وربع سنوية.',
                    image: '/images/editorial/about-analytics.webp',
                    imageAlt: 'لوحات المتابعة الحية وتقارير الجودة',
                    iconPath: ICON_CADENCE,
                },
            ],
            scopeHeading: 'مواصفات التشغيل',
            scopeSpecs: [
                { label: 'القطاعات الأمريكية', value: 'الطاقة الشمسية، العقارات، الأسقف (Roofing)، ACA، SSDI' },
                { label: 'حجم مثبت', value: 'حتى 300 تحويل مباشر مؤهل يومياً (مكاتب محاماة SSDI أمريكية)' },
                { label: 'اللغات', value: 'الإنجليزية B1/B2 وC1 (بالإضافة للعربية المصرية والخليجية/السعودية)' },
                { label: 'الأدوات والـ CRM', value: 'مقسم Maqsam السحابي · Zoho وOdoo وGoHighLevel' },
                { label: 'التقارير', value: 'لوحات متابعة حية + تقارير يومية وأسبوعية وشهرية وربع سنوية' },
                { label: 'حماية البيانات', value: 'اتفاقيات سرية NDA، وصول مقيد بالمشروع، وسياسة مكتوبة لحماية البيانات' },
            ],
            faqsHeading: 'أسئلة شائعة حول توليد العملاء',
            faqs: [
                {
                    question: 'ما القطاعات الأمريكية التي تقدمون لها توليد العملاء والتحويلات المباشرة؟',
                    answer: 'نقدم توليد العملاء المؤهلين والتحويلات المباشرة عبر خمسة قطاعات أمريكية: الطاقة الشمسية (Solar)، العقارات (Real estate)، الأسقف (Roofing)، ACA، وSSDI.',
                },
                {
                    question: 'كيف تضمنون مطابقة التحويلات لمعاييرنا؟',
                    answer: 'نتفق معك قبل البدء على معيار واضح لما يُحتسب كعميل مؤهل، وتُسجَّل كل مكالمة على Maqsam وتُقيَّم عبر فريق الجودة QA مع جلسات معايرة دورية معك.',
                },
                {
                    question: 'كيف نتابع حجم التحويلات وجودتها يومياً؟',
                    answer: 'تحصل على لوحات متابعة حية بالإضافة إلى تقارير يومية وأسبوعية وشهرية وربع سنوية، مع توثيق كل عميل ومكالمة في Zoho أو Odoo أو GoHighLevel.',
                },
            ],
            closingHeadline: 'احصل على تحويلات مباشرة مؤهلة دون بناء مركز اتصال داخلي.',
            closingSubtitle: 'شاركنا قطاعك ومعايير التأهيل وحجم التحويلات اليومي المطلوب لنجهز لك عرضاً مخصصاً.',
            closingCtaText: 'صمّم فريق توليد العملاء',
        },
    },
];
function materializeEntry(record, locale) {
    const localized = locale === 'ar' ? record.ar : record.en;
    return {
        slug: record.slug,
        number: record.number,
        layoutVariant: record.layoutVariant,
        heroImage: record.heroImage,
        ...(record.secondaryImage ? { secondaryImage: record.secondaryImage } : {}),
        ctaBackdropImage: record.ctaBackdropImage,
        ...localized,
    };
}
function getAllServiceEditorialEntries(locale = 'en') {
    return SERVICE_RECORDS.map((record) => materializeEntry(record, locale));
}
function getServiceEditorialBySlug(slug, locale = 'en') {
    const clean = slug.trim().toLowerCase();
    const match = SERVICE_RECORDS.find((record) => record.slug === clean);
    return match ? materializeEntry(match, locale) : null;
}
function getAllServiceSlugs() {
    return SERVICE_RECORDS.map((record) => record.slug);
}
exports.SERVICES_HUB_UI.en.items = SERVICE_RECORDS.map((r) => ({
    slug: r.slug,
    title: r.en.name,
    description: r.en.hubSummary,
}));
exports.SERVICES_HUB_UI.ar.items = SERVICE_RECORDS.map((r) => ({
    slug: r.slug,
    title: r.ar.name,
    description: r.ar.hubSummary,
}));
//# sourceMappingURL=services.js.map