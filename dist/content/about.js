"use strict";
/**
 * ============================================================================
 * ABOUT US PAGE CONTENT (`/about` and `/ar/about`)
 * ============================================================================
 * Edit hero copy, 1-2-3 differentiators, 12 partner logos, U.S. verticals,
 * and the 5-step pinned approach right here — zero HTML hunting!
 * ============================================================================
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ABOUT_PAGE = exports.SUCCESS_PARTNERS = void 0;
exports.SUCCESS_PARTNERS = [
    { name: 'EGY Beauty Africa', logo: '/images/partners/egy-beauty-africa.png' },
    { name: 'Anzemah', logo: '/images/partners/anzemah.png' },
    { name: 'EVA Agriculture', logo: '/images/partners/eva-agriculture.png' },
    { name: 'ACG-ITF', logo: '/images/partners/acg-itf.png' },
    { name: 'Vision Fairs', logo: '/images/partners/vision-fairs.png' },
    { name: 'Business Plus Fairs', logo: '/images/partners/business-plus-fairs.png' },
    { name: 'BeWell', logo: '/images/partners/bewell.png' },
    { name: 'Afro Plast', logo: '/images/partners/afro-plast.png' },
    { name: 'Stone Africa', logo: '/images/partners/stone-africa.png' },
    { name: 'AquaEnergy Expo', logo: '/images/partners/aquaenergy-expo.png' },
    { name: 'North Africa Plast', logo: '/images/partners/north-africa-plast.png' },
    { name: 'Izdaher', logo: '/images/partners/izdaher.png' },
];
exports.ABOUT_PAGE = {
    en: {
        pageTitle: 'About Us & Success Partners | Insource',
        hero: {
            headlineHtml: 'Operational teams built for <em class="font-serif italic font-light">steady</em> commercial growth.',
            description: 'Based in Egypt, Insource runs dedicated outbound sales, appointment setting, and customer operations across MENA and the United States—backed by 8+ years of leadership and 200+ specialists.',
            ctaText: 'Talk to our team',
            imageSrc: '/images/editorial/blog-pod-launch.webp',
            imageAlt: 'Minimal sunlit glass office corridor reflecting modern enterprise operations',
            pillStart: '4 Operational Sites Across Egypt & GCC',
            pillEnd: '200+ Specialists · 100% Enterprise Security',
        },
        apartHeadingHtml: 'Built around ownership, clarity, and <em class="font-serif italic font-light">international</em> reach.',
        apartAriaLabel: 'What sets Insource apart',
        differentiators: [
            {
                num: '1',
                title: 'End-to-end ownership',
                description: 'We run the outbound cycle from ICP research and multi-channel outreach through appointment setting and agreed KPI reviews.',
                image: '/images/editorial/about-ownership.webp',
                imageAlt: 'Operations and outbound planning team mapping a campaign board',
                iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
            },
            {
                num: '2',
                title: 'Structured data & reporting',
                description: 'Disciplined CRM hygiene, AI-assisted account research, and clear weekly reporting keep pipeline visibility grounded in reality.',
                image: '/images/editorial/about-analytics.webp',
                imageAlt: 'Minimal glass corporate towers representing structured reporting architecture',
                iconPath: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
            },
            {
                num: '3',
                title: 'Egypt base, MENA & U.S. reach',
                description: 'Operating across 4 operational sites in Egypt and the GCC, our 200+ specialists run B2B operations across MENA alongside dedicated campaigns in the U.S. market.',
                image: '/images/editorial/about-insource-reach.webp',
                imageAlt: 'Historic Cairo skyline at golden hour in Egypt',
                iconPath: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
            },
        ],
        partnersHeading: 'Organizations we have partnered with.',
        partnersSubtitle: 'Industrial exhibitions, healthcare providers, enterprise technology, and regional B2B leaders.',
        partnersAriaLabel: 'Success partner logos',
        usHeading: 'Proven execution in the U.S. market.',
        usSubtitle: 'Alongside our MENA operations, our teams run targeted appointment setting and outbound sales programs across four U.S. verticals.',
        usVerticals: [
            {
                title: 'Solar energy',
                description: 'Structured outreach and consultation booking for residential and commercial solar providers.',
            },
            {
                title: 'Healthcare',
                description: 'Patient intake coordination, appointment booking, and follow-up calls for clinics.',
            },
            {
                title: 'Housing & property',
                description: 'Prospect qualification and consultation scheduling for real estate and brokerage teams.',
            },
            {
                title: 'Home improvement',
                description: 'Outbound homeowner outreach and in-home estimate booking for remodeling contractors.',
            },
        ],
        approachHeading: 'Five disciplined steps from alignment to daily execution.',
        approachSubtitle: 'Every engagement follows written playbooks, supervised calibration, and weekly visibility rather than ad-hoc outsourcing.',
        approachStageLabel: 'Current stage',
        approachSteps: [
            {
                num: '01',
                title: 'Discovery & alignment',
                description: 'We review your offer, target customer profile, brand tone, and qualification criteria before launching so outreach and replies stay focused from day one.',
                output: 'Output: Written scope charter, ICP rules, and voice guardrails',
            },
            {
                num: '02',
                title: 'Operational blueprint',
                description: 'We map messaging playbooks, objection responses, escalation paths, and required CRM or helpdesk fields directly around the tools your team already uses.',
                output: 'Output: Playbooks, ticket/call dispositions, and escalation tree',
            },
            {
                num: '03',
                title: 'Team setup & calibration',
                description: 'We assign dedicated specialists calibrated to your sector and shift hours, then run scored roleplay calls and sandbox tickets before going live.',
                output: 'Output: Certified specialists verified on live workflows',
            },
            {
                num: '04',
                title: 'Daily execution & QA',
                description: 'Daily outbound or customer care execution runs under active team leads in Egypt with recurring quality audits on call recordings, written replies, and CRM notes.',
                output: 'Output: Managed daily coverage and recurring QA scorecards',
            },
            {
                num: '05',
                title: 'Weekly reporting & iteration',
                description: 'Structured weekly reports surface conversion trends, recurring buyer objections, and ticket root causes so messaging and staffing improve steadily over time.',
                output: 'Output: Weekly review cadence and iterative playbook updates',
            },
        ],
    },
    ar: {
        pageTitle: 'من نحن وشركاء النجاح | إنسورس',
        hero: {
            headlineHtml: 'فرق تشغيلية من مصر تُدير المبيعات وتجربة العملاء بانضباط يومي.',
            description: 'تعمل إنسورس من مصر كشريك تشغيلي للشركات في الشرق الأوسط والسوق الأمريكي—بخبرة تمتد لأكثر من 8 سنوات وفريق يضم أكثر من 200 متخصص عبر 4 مراكز تشغيلية.',
            ctaText: 'تحدث مع فريقنا',
            imageSrc: '/images/editorial/blog-pod-launch.webp',
            imageAlt: 'ممر عمل حديث يعكس بيئة التشغيل المؤسسية في إنسورس',
            pillStart: '4 مراكز تشغيلية في مصر ودول الخليج',
            pillEnd: 'أكثر من 200 متخصص · معايير أمان مؤسسية 100%',
        },
        apartHeadingHtml: 'مبنية على الملكية، ووضوح البيانات، والانتشار الدولي.',
        apartAriaLabel: 'ما يميز إنسورس',
        differentiators: [
            {
                num: '1',
                title: 'الملكية الكاملة لدورة المبيعات',
                description: 'ندير مسار المبيعات من أبحاث العميل المثالي والتواصل متعدد القنوات حتى حجز الاجتماعات ومراجعة مؤشرات الأداء المتفق عليها.',
                image: '/images/editorial/about-ownership.webp',
                imageAlt: 'فريق المبيعات والتخطيط التشغيلي يناقش مسار العمل',
                iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
            },
            {
                num: '2',
                title: 'بيانات منظمة وتقارير واضحة',
                description: 'نحافظ على نظافة مراحل الـ CRM ونجمع بين الأبحاث المساندة والتقارير الأسبوعية حتى ترى أين يتحرك خط المبيعات فعلياً.',
                image: '/images/editorial/about-analytics.webp',
                imageAlt: 'عمارة مكاتب أعمال حديثة تعكس الانضباط الهيكلي في التقارير',
                iconPath: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
            },
            {
                num: '3',
                title: 'تغطية إقليمية وأمريكية من مصر',
                description: 'نعمل عبر 4 مراكز تشغيلية في مصر ودول الخليج لدعم الشركات في المنطقة إلى جانب حملات مبيعات خارجية مخصصة في السوق الأمريكي.',
                image: '/images/editorial/about-insource-reach.webp',
                imageAlt: 'أفق القاهرة التاريخية في مصر',
                iconPath: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
            },
        ],
        partnersHeading: 'جهات وشركات تعاونّا معها في المنطقة.',
        partnersSubtitle: 'المعارض الصناعية الدولية، والرعاية الصحية، وتقنية الأعمال، والشركات الإقليمية.',
        partnersAriaLabel: 'شعارات شركاء النجاح',
        usHeading: 'خبرة تنفيذية مباشرة في السوق الأمريكي.',
        usSubtitle: 'إلى جانب عملياتنا في الشرق الأوسط، تدير فرقنا حملات مبيعات وحجز مواعيد متخصصة عبر أربعة قطاعات في الولايات المتحدة.',
        usVerticals: [
            {
                title: 'الطاقة الشمسية',
                description: 'تواصل منظم وحجز مواعيد استشارات لمزودي أنظمة الطاقة الشمسية.',
            },
            {
                title: 'الرعاية الصحية',
                description: 'تنسيق استقبال المرضى وحجز المواعيد والمتابعة الدورية للعيادات.',
            },
            {
                title: 'العقارات والإسكان',
                description: 'تأهيل المشترين والمستثمرين وجدولة المعاينات والمكالمات المباشرة.',
            },
            {
                title: 'تحسين المنازل',
                description: 'حملات استقطاب وحجز مواعيد معاينة لشركات المقاولات والتطوير المنزلي.',
            },
        ],
        approachHeading: 'خمس خطوات عملية من تحديد النطاق إلى التشغيل اليومي.',
        approachSubtitle: 'لا نعتمد على تسليم عشوائي أو وعود عامة؛ كل فريق يعمل وفق دليل واضح وتدريب مسبق ومراجعة أسبوعية.',
        approachStageLabel: 'المرحلة الحالية',
        approachSteps: [
            {
                num: '01',
                title: 'الاكتشاف والمواءمة',
                description: 'نراجع عرضك التجاري والجمهور المستهدف ونبرة التواصل ومعايير التأهيل قبل بدء أي نشاط، حتى نمنع أي تشتت في الرسائل أو استهداف غير دقيق.',
                output: 'المخرج: وثيقة النطاق ومعايير التأهيل ونبرة العلامة',
            },
            {
                num: '02',
                title: 'التخطيط التشغيلي وبناء الأدلة',
                description: 'نوثق أدلة العمل ونصوص المكالمات والردود ومسارات التصعيد وهيكل الحقول داخل الـ CRM أو مكتب المساعدة بما يطابق أدواتك اليومية.',
                output: 'المخرج: دليل التشغيل ونصوص المحادثات ومصفوفة التصعيد',
            },
            {
                num: '03',
                title: 'تشكيل ومعايرة الفريق',
                description: 'نخصص فرقاً متمرسة متوافقة مع طبيعة قطاعك وساعات التغطية المطلوبة، ثم نجري اختبارات عملية ومكالمات تجريبية مقيمة قبل الإطلاق.',
                output: 'المخرج: فريق معتمد جاهز على أنظمتك الفعلية',
            },
            {
                num: '04',
                title: 'التنفيذ اليومي ومراقبة الجودة',
                description: 'نطلق التشغيل اليومي تحت إشراف مباشر من قادة الفرق في مصر مع تقييم دوري لعينات المكالمات والتذاكر والتزام كامل بتوثيق السجلات.',
                output: 'المخرج: تشغيل يومي منضبط وبطاقات تقييم جودة مستمرة',
            },
            {
                num: '05',
                title: 'التقارير الأسبوعية والتحسين المستمر',
                description: 'نشارك تقارير أسبوعية شفافة توضح نشاط التواصل وأسباب الاعتراضات ونقاط الاختناق، ثم نعدّل النصوص أو التوجيه بناءً على ما يظهر في السوق فعلياً.',
                output: 'المخرج: اجتماع مراجعة أسبوعي وتحديثات عملية للرسائل والأداء',
            },
        ],
    },
};
//# sourceMappingURL=about.js.map