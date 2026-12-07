/**
 * ============================================================================
 * CONTACT US PAGE CONTENT (`/contact` and `/ar/contact`)
 * ============================================================================
 * Edit contact email, phone, address, form field labels, placeholders,
 * validation messages, and confirmation text here.
 * ============================================================================
 */

import type { Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';

export const CONTACT_CONTENT: Record<Locale, UiDictionary['contact']> = {
  en: {
    pageTitle: 'Contact Us | Insource',
    briefingBadge: 'CONTACT US',
    headline: 'Let’s scope your operations together',
    description:
      'Whether you are scaling customer care, launching an outbound B2B sales team, or organizing your CRM stack, share your brief and our operations lead will reply within 1 business day.',
    emailCardLabel: 'Direct Email',
    phoneCardLabel: 'Phone & WhatsApp',
    hqCardLabel: 'Egypt Headquarters',
    email: 'Bassant.Mohamed@insource-eg.com',
    phone: '+20 1029644933',
    address: '4 Emad El Din Kamel, Awel Abbas, Nasr City, Cairo, Egypt',
    regionBadge: 'Egypt · MENA & U.S.',
    backLabel: '← Back to Home',
    formEyebrow: 'GET IN TOUCH',
    formHeadline: 'Tell us about your operations',
    slaBadge: 'Replies within 1 business day',
    confirmBadge: 'Request Received',
    confirmHeadline: 'We have received your message.',
    confirmGreeting: 'Thank you',
    confirmBody:
      'An Insource operations lead is reviewing your details and will reach out within 1 business day.',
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
  ar: {
    pageTitle: 'تواصل معنا | إنسورس',
    briefingBadge: 'تواصل معنا',
    headline: 'لنبني معاً فريق التشغيل المناسب لنموك',
    description:
      'سواء كنت توسّع خدمة العملاء، أو تطلق فريق مبيعات خارجية للشركات، أو ترتّب منظومة الـ CRM لديك—شاركنا احتياجك وسيرد عليك قائد العمليات لدينا خلال يوم عمل واحد.',
    emailCardLabel: 'البريد الإلكتروني المباشر',
    phoneCardLabel: 'الهاتف وواتساب',
    hqCardLabel: 'المقر الرئيسي في مصر',
    email: 'Bassant.Mohamed@insource-eg.com',
    phone: '+20 1029644933',
    address: '4 عماد الدين كامل، أول عباس، مدينة نصر، القاهرة، مصر',
    regionBadge: 'مصر · الشرق الأوسط وأمريكا',
    backLabel: 'العودة إلى الرئيسية →',
    formEyebrow: 'تواصل مباشر',
    formHeadline: 'أخبرنا عن احتياجك التشغيلي',
    slaBadge: 'رد خلال يوم عمل واحد',
    confirmBadge: 'تم استلام طلبك',
    confirmHeadline: 'وصلتنا رسالتك بنجاح.',
    confirmGreeting: 'شكراً لك',
    confirmBody:
      'يراجع قائد العمليات في إنسورس تفاصيل طلبك حالياً وسيتواصل معك خلال يوم عمل واحد.',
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
};
