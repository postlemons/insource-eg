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
    headline: 'Let’s talk about your next project',
    description:
      'Start with a short call about your goals, your channels, or your target market. Our operations lead will reply within 3 business days.',
    emailCardLabel: 'Direct Email',
    phoneCardLabel: '',
    hqCardLabel: 'Locations',
    email: 'info@insource-eg.com',
    phone: '',
    address: 'Egypt (Operations HQ): Cairo, Egypt\nUAE: Dubai, UAE',
    regionBadge: 'Egypt · UAE · USA',
    backLabel: '← Back to Home',
    formEyebrow: 'GET IN TOUCH',
    formHeadline: 'Tell us about your operations',
    slaBadge: 'Replies within 3 business days',
    confirmBadge: 'Request Received',
    confirmHeadline: 'We have received your message.',
    confirmGreeting: 'Thank you',
    confirmBody:
      'An Insource operations lead is reviewing your details and will reach out within 3 business days.',
    fields: {
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'Tariq Al-Mansoor',
      emailLabel: 'Work Email *',
      emailPlaceholder: 'name@company.com',
      companyLabel: 'Company *',
      companyPlaceholder: 'Company or organization name',
      phoneLabel: 'Phone *',
      phonePlaceholder: '+971 / +20 / +966 ...',
      focusAreaLabel: 'Service *',
      monthlyVolumeLabel: 'What are you looking to build?',
      messageLabel: 'Project Details & Timeline',
      messagePlaceholder:
        'Target markets (Egypt, MENA, U.S.), channels, current CRM or helpdesk tools, or preferred onboarding timeline...',
    },
    serviceGroupLabel: 'Services',
    industryGroupLabel: 'Industries',
    volumeOptions: [
      'Sales',
      'Lead generation',
      'Contact center',
      'Other',
    ],
    ndaNote: 'NDAs signed with every client and team member · Restricted access · Written data protection policy.',
    submitText: 'Send Message',
    submittingText: 'Sending message...',
    errorText: 'Unable to send your message. Please check all required fields and try again.',
    validationErrorText: 'Please complete all required fields with a valid work email.',
  },
  ar: {
    pageTitle: 'تواصل معنا | إنسورس',
    briefingBadge: 'تواصل معنا',
    headline: 'لنتحدث عن مشروعك القادم',
    description:
      'ابدأ بمكالمة قصيرة حول أهدافك أو قنواتك أو السوق المستهدف. يرد عليك قائد العمليات لدينا خلال 3 أيام عمل.',
    emailCardLabel: 'البريد الإلكتروني المباشر',
    phoneCardLabel: '',
    hqCardLabel: 'المقرات والمواقع',
    email: 'info@insource-eg.com',
    phone: '',
    address: 'مصر (المقر التشغيلي): القاهرة، مصر\nالإمارات: دبي، الإمارات',
    regionBadge: 'مصر · الإمارات · أمريكا',
    backLabel: 'العودة إلى الرئيسية →',
    formEyebrow: 'تواصل مباشر',
    formHeadline: 'أخبرنا عن احتياجك التشغيلي',
    slaBadge: 'رد خلال 3 أيام عمل',
    confirmBadge: 'تم استلام طلبك',
    confirmHeadline: 'وصلتنا رسالتك بنجاح.',
    confirmGreeting: 'شكراً لك',
    confirmBody:
      'يراجع قائد العمليات في إنسورس تفاصيل طلبك حالياً وسيتواصل معك خلال 3 أيام عمل.',
    fields: {
      fullNameLabel: 'الاسم الكامل *',
      fullNamePlaceholder: 'مثال: طارق المنصور',
      emailLabel: 'بريد العمل *',
      emailPlaceholder: 'name@company.com',
      companyLabel: 'اسم الشركة *',
      companyPlaceholder: 'اسم الشركة أو المؤسسة',
      phoneLabel: 'رقم الهاتف *',
      phonePlaceholder: '+971 / +20 / +966 ...',
      focusAreaLabel: 'الخدمة *',
      monthlyVolumeLabel: 'ما الذي ترغب في بنائه؟',
      messageLabel: 'تفاصيل المشروع والجدول الزمني',
      messagePlaceholder:
        'الأسواق المستهدفة (مصر، السعودية، الإمارات، أمريكا)، القنوات، اللغات (العربية المصرية، الخليجية/السعودية، الإنجليزية B1/B2 أو C1)، أو أنظمة العمل (Maqsam، Zoho، Odoo، GoHighLevel)...',
    },
    serviceGroupLabel: 'الخدمات',
    industryGroupLabel: 'القطاعات',
    volumeOptions: [
      'المبيعات',
      'توليد العملاء المحتملين',
      'مركز الاتصال',
      'أخرى',
    ],
    ndaNote: 'اتفاقيات سرية NDA مع كل عميل وكل عضو فريق · وصول مقيد · سياسة مكتوبة لحماية البيانات.',
    submitText: 'إرسال الرسالة',
    submittingText: 'جارٍ إرسال الرسالة...',
    errorText: 'تعذر إرسال رسالتك. يرجى التحقق من جميع الحقول المطلوبة والمحاولة مجدداً.',
    validationErrorText: 'يرجى استكمال جميع الحقول المطلوبة وإدخال بريد عمل صحيح.',
  },
};
