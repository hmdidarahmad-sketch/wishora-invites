import { LanguageCode } from '../types/wishora';

export interface Translations {
  nav: {
    templates: string;
    layers: string;
    categories: string;
    dashboard: string;
    admin: string;
    signIn: string;
    createCard: string;
    signOut: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    quickPreviewLabel: string;
    quickPreviewHint: string;
    bridePlaceholder: string;
    groomPlaceholder: string;
    customizeThisName: string;
  };
  sections: {
    showcaseTitle: string;
    showcaseDesc: string;
    featuredTitle: string;
    featuredDesc: string;
    categoriesTitle: string;
    categoriesDesc: string;
    howItWorksTitle: string;
    pricingTitle: string;
    pricingDesc: string;
    faqTitle: string;
    referenceTitle: string;
    referenceDesc: string;
    viewAllTemplates: string;
  };
  howItWorks: {
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
  };
  pricing: {
    notice: string;
    freeName: string;
    freeAudience: string;
    premiumName: string;
    premiumAudience: string;
    proName: string;
    proAudience: string;
    currentPlan: string;
    comingSoon: string;
  };
  customizer: {
    title: string;
    tabContent: string;
    tabDesign: string;
    tabAnimation: string;
    saveDraft: string;
    publishCard: string;
    saving: string;
    publishing: string;
    openShareModal: string;
    signInToSave: string;
    uploadPhoto: string;
    removePhoto: string;
    photoHint: string;
  };
  player: {
    openInvitation: string;
    play: string;
    pause: string;
    replay: string;
    scene: string;
    rsvpNow: string;
    openMap: string;
    days: string;
    hours: string;
    mins: string;
    secs: string;
  };
  dashboard: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    createFirst: string;
    myCards: string;
    published: string;
    drafts: string;
    favorites: string;
    settings: string;
    rsvps: string;
    edit: string;
    viewLive: string;
    delete: string;
    unpublish: string;
    copyLink: string;
    copied: string;
  };
  common: {
    free: string;
    premium: string;
    pro: string;
    searchPlaceholder: string;
    allCategories: string;
    customize: string;
    preview: string;
    loading: string;
    close: string;
    back: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    nav: {
      templates: 'Templates',
      layers: 'Layer Studio',
      categories: 'Categories',
      dashboard: 'Dashboard',
      admin: 'Admin',
      signIn: 'Sign In',
      createCard: 'Create Card',
      signOut: 'Sign Out',
    },
    hero: {
      eyebrow: 'Luxury Digital Invitations & Celebration Experiences',
      headline: 'Every Moment Deserves a Beautiful Wish.',
      subheadline:
        'Design animated video-style invitations with 3D envelope reveals, editable SVG layers, and refined English, Bengali, and Arabic typography — then publish a unique link your guests open instantly.',
      primaryCta: 'Explore Templates',
      secondaryCta: 'Personalize Live Card',
      quickPreviewLabel: 'Try your names on this animated invitation',
      quickPreviewHint: 'Type any names below to replace the card text instantly — no baked-in names.',
      bridePlaceholder: 'First Name',
      groomPlaceholder: 'Second Name',
      customizeThisName: 'Open in Full Customizer',
    },
    sections: {
      showcaseTitle: 'Personalized Video-Style Reveals',
      showcaseDesc:
        'Inspired by luxury satin double-gates, wax-sealed envelopes, and laser-cut lace Nikah arches — every text line, date, and photo adapts dynamically to your names.',
      featuredTitle: 'Featured Collections',
      featuredDesc: 'Reusable, database-ready templates built on text-free luxury artwork.',
      categoriesTitle: 'Explore Celebration Categories',
      categoriesDesc: 'Structured for 20 celebration types across Bangladesh and international audiences.',
      howItWorksTitle: 'How Wishora Works',
      pricingTitle: 'Plans & Future Monetization',
      pricingDesc:
        'Phase 1 launches with the Free tier active. Payment integration for Bangladesh and international methods will follow backend verification.',
      faqTitle: 'Frequently Asked Questions',
      referenceTitle: 'Reference Style Library',
      referenceDesc: 'Original uploaded inspiration videos and suites mapped to clean, editable Wishora templates.',
      viewAllTemplates: 'View All Templates',
    },
    howItWorks: {
      step1Title: '01. Select a Reusable Template',
      step1Desc: 'Pick from pearl double-gates, wax-sealed envelopes, velvet arches, lace Nikah frames, or emerald celebration cards.',
      step2Title: '02. Personalize Names & Layers',
      step2Desc: 'Enter your names, Bengali or Arabic messages, event date, venue, photo, and customize colors and reveal animations.',
      step3Title: '03. Publish & Share One Link',
      step3Desc: 'Generate a unique URL with QR code, WhatsApp and Facebook sharing, and live guest RSVP collection.',
    },
    pricing: {
      notice: 'Online payments are not active in Phase 1. Enjoy creating and publishing cards on the Free tier.',
      freeName: 'Free',
      freeAudience: 'For personal wishes and getting started',
      premiumName: 'Premium',
      premiumAudience: 'For weddings, Nikah suites, and milestone events',
      proName: 'Pro',
      proAudience: 'For planners, families, and frequent hosts',
      currentPlan: 'Active in Phase 1',
      comingSoon: 'Payments Coming in Phase 6',
    },
    customizer: {
      title: 'Template Customizer',
      tabContent: 'Details',
      tabDesign: 'Design',
      tabAnimation: 'Motion',
      saveDraft: 'Save Draft',
      publishCard: 'Publish Link',
      saving: 'Saving...',
      publishing: 'Publishing...',
      openShareModal: 'Share & QR',
      signInToSave: 'Sign in with Google to save & publish',
      uploadPhoto: 'Upload Couple / Event Photo',
      removePhoto: 'Remove Photo',
      photoHint: 'Resized automatically for fast loading on mobile.',
    },
    player: {
      openInvitation: 'Open Invitation',
      play: 'Play',
      pause: 'Pause',
      replay: 'Replay',
      scene: 'Scene',
      rsvpNow: 'Send RSVP',
      openMap: 'View Location Map',
      days: 'Days',
      hours: 'Hours',
      mins: 'Mins',
      secs: 'Secs',
    },
    dashboard: {
      title: 'Personal Dashboard',
      emptyTitle: 'No saved cards yet',
      emptyDesc: 'Choose any Wishora template, personalize it with your names and event details, and publish your first digital invitation.',
      createFirst: 'Create Your First Card',
      myCards: 'My Cards',
      published: 'Published',
      drafts: 'Drafts',
      favorites: 'Favorites',
      settings: 'Account',
      rsvps: 'RSVPs',
      edit: 'Edit',
      viewLive: 'View Live',
      delete: 'Delete',
      unpublish: 'Unpublish',
      copyLink: 'Copy Link',
      copied: 'Copied',
    },
    common: {
      free: 'Free',
      premium: 'Premium',
      pro: 'Pro',
      searchPlaceholder: 'Search templates, weddings, Eid, birthday...',
      allCategories: 'All Categories',
      customize: 'Customize',
      preview: 'Preview',
      loading: 'Loading...',
      close: 'Close',
      back: 'Back',
    },
  },
  bn: {
    nav: {
      templates: 'টেমপ্লেট',
      layers: 'লেয়ার স্টুডিও',
      categories: 'ক্যাটাগরি',
      dashboard: 'ড্যাশবোর্ড',
      admin: 'অ্যাডমিন',
      signIn: 'সাইন ইন',
      createCard: 'কার্ড তৈরি করুন',
      signOut: 'সাইন আউট',
    },
    hero: {
      eyebrow: 'লাক্সারি ডিজিটাল আমন্ত্রণ ও শুভেচ্ছা প্ল্যাটফর্ম',
      headline: 'প্রতিটি সুন্দর মুহূর্তের জন্য একটি অনন্য শুভেচ্ছা।',
      subheadline:
        'থ্রিডি এনভেলপ খোলা, এডিটেবল SVG লেয়ার এবং বাংলা, ইংরেজি ও আরবি টাইপোগ্রাফিতে নিজের নাম বসিয়ে তৈরি করুন ভিডিও-স্টাইল ডিজিটাল আমন্ত্রণপত্র — এবং একটি ইউনিক লিংকে সবার সাথে শেয়ার করুন।',
      primaryCta: 'টেমপ্লেট দেখুন',
      secondaryCta: 'লাইভ কার্ড সাজান',
      quickPreviewLabel: 'এখানেই আপনার নাম বসিয়ে প্রিভিউ দেখুন',
      quickPreviewHint: 'নিচের ঘরে নাম লিখুন — সাথে সাথেই কার্ডের ভেতরে আপনার নাম চলে আসবে।',
      bridePlaceholder: 'প্রথম নাম',
      groomPlaceholder: 'দ্বিতীয় নাম',
      customizeThisName: 'সম্পূর্ণ কাস্টমাইজারে খুলুন',
    },
    sections: {
      showcaseTitle: 'নিজের নামে ভিডিও-স্টাইল অ্যানিমেটেড কার্ড',
      showcaseDesc:
        'সিল্ক ডাবল-গেট, ওয়াক্স-সিল এনভেলপ ও লেস নিকাহ আর্চের আদলে তৈরি — প্রতিটি লেখা, তারিখ ও ছবি আপনার তথ্য অনুযায়ী বদলে যাবে।',
      featuredTitle: 'নির্বাচিত কালেকশন',
      featuredDesc: 'লেখা-মুক্ত লাক্সারি ব্যাকগ্রাউন্ডে তৈরি রিউজেবল টেমপ্লেট।',
      categoriesTitle: 'সকল উৎসব ও উপলক্ষ',
      categoriesDesc: 'বাংলাদেশ ও আন্তর্জাতিক ব্যবহারকারীদের জন্য ২০টি ক্যাটাগরি।',
      howItWorksTitle: 'Wishora যেভাবে কাজ করে',
      pricingTitle: 'প্ল্যান ও সাবস্ক্রিপশন',
      pricingDesc: 'ফেজ ১-এ ফ্রি টিয়ার চালু রয়েছে। পেমেন্ট গেটওয়ে পরবর্তীতে যাচাইকৃত ব্যাকএন্ডসহ যুক্ত হবে।',
      faqTitle: 'সাধারণ জিজ্ঞাসা',
      referenceTitle: 'রেফারেন্স স্টাইল লাইব্রেরি',
      referenceDesc: 'আপনার আপলোড করা ভিডিও ও ছবির সাথে মিলিয়ে তৈরি পরিষ্কার এডিটেবল টেমপ্লেট।',
      viewAllTemplates: 'সব টেমপ্লেট দেখুন',
    },
    howItWorks: {
      step1Title: '০১. পছন্দমতো টেমপ্লেট বাছাই করুন',
      step1Desc: 'পার্ল ডাবল-গেট, ওয়াক্স এনভেলপ, বার্গান্ডি ভেলভেট আর্চ, লেস নিকাহ বা এমেরাল্ড কার্ড থেকে বেছে নিন।',
      step2Title: '০২. নিজের নাম, ছবি ও তথ্য বসান',
      step2Desc: 'নাম, তারিখ, সময়, ভেন্যু, ছবি ও আরবি ক্যালিগ্রাফি যুক্ত করুন এবং রঙ ও অ্যানিমেশন সাজান।',
      step3Title: '০৩. পাবলিশ করে লিংক শেয়ার করুন',
      step3Desc: 'ইউনিক লিংক, QR কোড, WhatsApp/Facebook শেয়ার এবং অতিথিদের RSVP গ্রহণ করুন।',
    },
    pricing: {
      notice: 'ফেজ ১-এ অনলাইন পেমেন্ট চালু নেই। এখন ফ্রি টিয়ারে কার্ড তৈরি ও পাবলিশ করতে পারবেন।',
      freeName: 'ফ্রি',
      freeAudience: 'ব্যক্তিগত শুভেচ্ছা ও শুরুর জন্য',
      premiumName: 'প্রিমিয়াম',
      premiumAudience: 'বিয়ে, নিকাহ ও বড় অনুষ্ঠানের জন্য',
      proName: 'প্রো',
      proAudience: 'ইভেন্ট প্ল্যানার ও নিয়মিত আয়োজকদের জন্য',
      currentPlan: 'ফেজ ১-এ সক্রিয়',
      comingSoon: 'পেমেন্ট ফেজ ৬-এ আসবে',
    },
    customizer: {
      title: 'টেমপ্লেট কাস্টমাইজার',
      tabContent: 'তথ্য',
      tabDesign: 'ডিজাইন',
      tabAnimation: 'অ্যানিমেশন',
      saveDraft: 'ড্রাফট সেভ',
      publishCard: 'পাবলিশ করুন',
      saving: 'সেভ হচ্ছে...',
      publishing: 'পাবলিশ হচ্ছে...',
      openShareModal: 'শেয়ার ও QR',
      signInToSave: 'সেভ ও পাবলিশ করতে Google দিয়ে সাইন ইন করুন',
      uploadPhoto: 'ছবি আপলোড করুন',
      removePhoto: 'ছবি সরান',
      photoHint: 'মোবাইলে দ্রুত লোড হওয়ার জন্য স্বয়ংক্রিয়ভাবে রিসাইজ হবে।',
    },
    player: {
      openInvitation: 'আমন্ত্রণপত্র খুলুন',
      play: 'চালু করুন',
      pause: 'থামান',
      replay: 'আবার দেখুন',
      scene: 'দৃশ্য',
      rsvpNow: 'RSVP পাঠান',
      openMap: 'ম্যাপে অবস্থান দেখুন',
      days: 'দিন',
      hours: 'ঘণ্টা',
      mins: 'মিনিট',
      secs: 'সেকেন্ড',
    },
    dashboard: {
      title: 'ব্যক্তিগত ড্যাশবোর্ড',
      emptyTitle: 'এখনো কোনো কার্ড সেভ করা হয়নি',
      emptyDesc: 'যেকোনো টেমপ্লেট বেছে নিয়ে নিজের নামে সাজান এবং প্রথম ডিজিটাল আমন্ত্রণপত্র তৈরি করুন।',
      createFirst: 'প্রথম কার্ড তৈরি করুন',
      myCards: 'আমার কার্ড',
      published: 'পাবলিশড',
      drafts: 'ড্রাফট',
      favorites: 'পছন্দ',
      settings: 'অ্যাকাউন্ট',
      rsvps: 'RSVP',
      edit: 'এডিট',
      viewLive: 'লাইভ দেখুন',
      delete: 'মুছুন',
      unpublish: 'আনপাবলিশ',
      copyLink: 'লিংক কপি',
      copied: 'কপি হয়েছে',
    },
    common: {
      free: 'ফ্রি',
      premium: 'প্রিমিয়াম',
      pro: 'প্রো',
      searchPlaceholder: 'টেমপ্লেট, বিয়ে, ঈদ, জন্মদিন খুঁজুন...',
      allCategories: 'সকল ক্যাটাগরি',
      customize: 'কাস্টমাইজ',
      preview: 'প্রিভিউ',
      loading: 'লোড হচ্ছে...',
      close: 'বন্ধ করুন',
      back: 'ফিরে যান',
    },
  },
  ar: {
    nav: {
      templates: 'القوالب',
      layers: 'استوديو الطبقات',
      categories: 'الفئات',
      dashboard: 'لوحة التحكم',
      admin: 'الإدارة',
      signIn: 'تسجيل الدخول',
      createCard: 'إنشاء بطاقة',
      signOut: 'تسجيل الخروج',
    },
    hero: {
      eyebrow: 'منصة الدعوات الرقمية الفاخرة وتجارب الاحتفال',
      headline: 'كل لحظة تستحق تهنئة جميلة.',
      subheadline:
        'صمّم دعوات رقمية متحركة تشبه الفيديو مع فتح الظرف ثلاثي الأبعاد، وطبقات SVG قابلة للتعديل، وخطوط عربية وبنغالية وإنجليزية أنيقة.',
      primaryCta: 'استكشف القوالب',
      secondaryCta: 'خصّص بطاقتك مباشرة',
      quickPreviewLabel: 'جرّب أسماءكم مباشرة على هذه الدعوة المتحركة',
      quickPreviewHint: 'اكتب أي أسماء بالأسفل لتحديث نص الدعوة فوراً.',
      bridePlaceholder: 'الاسم الأول',
      groomPlaceholder: 'الاسم الثاني',
      customizeThisName: 'فتح في المحرر الكامل',
    },
    sections: {
      showcaseTitle: 'تجارب كشف سينمائية مخصّصة',
      showcaseDesc: 'مستوحاة من الأبواب المزدوجة اللؤلؤية والأظرف المختومة بالشمع وأقواس الدانتيل الإسلامية.',
      featuredTitle: 'المجموعات المميزة',
      featuredDesc: 'قوالب قابلة لإعادة الاستخدام بخلفيات فاخرة خالية من النصوص.',
      categoriesTitle: 'استكشف فئات المناسبات',
      categoriesDesc: 'منظمة لدعم ٢٠ نوعاً من الاحتفالات للمستخدمين حول العالم.',
      howItWorksTitle: 'كيف تعمل Wishora',
      pricingTitle: 'الباقات والخطط المستقبلية',
      pricingDesc: 'تتوفر الباقة المجانية في المرحلة الأولى، وسيتم تفعيل بوابات الدفع لاحقاً بعد التحقق الخلفي.',
      faqTitle: 'الأسئلة الشائعة',
      referenceTitle: 'مكتبة الأنماط المرجعية',
      referenceDesc: 'مقاطع الفيديو والصور المرجعية المرتبطة بقوالب Wishora القابلة للتعديل.',
      viewAllTemplates: 'عرض جميع القوالب',
    },
    howItWorks: {
      step1Title: '٠١. اختر قالباً أنيقاً',
      step1Desc: 'اختر من بين الأبواب اللؤلؤية أو الظرف المختوم أو القوس العنابي أو الدانتيل الإسلامي.',
      step2Title: '٠٢. خصّص الأسماء والتفاصيل',
      step2Desc: 'أضف الأسماء والتاريخ والمكان والصورة والخط العربي والألوان والحركة.',
      step3Title: '٠٣. انشر وشارك رابطاً واحداً',
      step3Desc: 'احصل على رابط فريد ورمز QR ومشاركة عبر واتساب واستقبال تأكيدات الحضور.',
    },
    pricing: {
      notice: 'الدفع الإلكتروني غير مفعّل في المرحلة الأولى. يمكنك الإنشاء والنشر مجاناً.',
      freeName: 'مجاني',
      freeAudience: 'للتهاني الشخصية والبداية',
      premiumName: 'مميز',
      premiumAudience: 'لحفلات الزفاف والملكات والمناسبات الخاصة',
      proName: 'احترافي',
      proAudience: 'لمنظمي الحفلات والعائلات',
      currentPlan: 'مفعّل في المرحلة ١',
      comingSoon: 'الدفع في المرحلة ٦',
    },
    customizer: {
      title: 'محرر القوالب',
      tabContent: 'التفاصيل',
      tabDesign: 'التصميم',
      tabAnimation: 'الحركة',
      saveDraft: 'حفظ كمسودة',
      publishCard: 'نشر الرابط',
      saving: 'جارٍ الحفظ...',
      publishing: 'جارٍ النشر...',
      openShareModal: 'مشاركة و QR',
      signInToSave: 'سجّل الدخول بحساب Google للحفظ والنشر',
      uploadPhoto: 'رفع صورة المناسبة',
      removePhoto: 'إزالة الصورة',
      photoHint: 'يتم تغيير الحجم تلقائياً لسرعة العرض على الهاتف.',
    },
    player: {
      openInvitation: 'افتح الدعوة',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      replay: 'إعادة العرض',
      scene: 'مشهد',
      rsvpNow: 'تأكيد الحضور',
      openMap: 'عرض الموقع على الخريطة',
      days: 'أيام',
      hours: 'ساعات',
      mins: 'دقائق',
      secs: 'ثوانٍ',
    },
    dashboard: {
      title: 'لوحة التحكم الشخصية',
      emptyTitle: 'لا توجد بطاقات محفوظة بعد',
      emptyDesc: 'اختر قالباً من Wishora وخصّصه بأسماءكم وتفاصيل الحفل لنشر أول دعوة رقمية.',
      createFirst: 'أنشئ بطاقتك الأولى',
      myCards: 'بطاقاتي',
      published: 'المنشورة',
      drafts: 'المسودات',
      favorites: 'المفضلة',
      settings: 'الحساب',
      rsvps: 'تأكيدات الحضور',
      edit: 'تعديل',
      viewLive: 'عرض مباشر',
      delete: 'حذف',
      unpublish: 'إلغاء النشر',
      copyLink: 'نسخ الرابط',
      copied: 'تم النسخ',
    },
    common: {
      free: 'مجاني',
      premium: 'مميز',
      pro: 'احترافي',
      searchPlaceholder: 'ابحث عن القوالب، الزفاف، العيد، عيد الميلاد...',
      allCategories: 'جميع الفئات',
      customize: 'تخصيص',
      preview: 'معاينة',
      loading: 'جارٍ التحميل...',
      close: 'إغلاق',
      back: 'رجوع',
    },
  },
};
