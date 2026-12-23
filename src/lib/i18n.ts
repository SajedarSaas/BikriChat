import { LocaleCode } from "./types";

export interface LocaleConfig {
  code: LocaleCode;
  label: string;
  nativeName: string;
  dir: "ltr" | "rtl";
}

export const LOCALES: LocaleConfig[] = [
  { code: "en", label: "EN", nativeName: "English", dir: "ltr" },
  { code: "tr", label: "TR", nativeName: "Türkçe", dir: "ltr" },
  { code: "ar", label: "AR", nativeName: "العربية", dir: "rtl" },
  { code: "de", label: "DE", nativeName: "Deutsch", dir: "ltr" },
  { code: "es", label: "ES", nativeName: "Español", dir: "ltr" },
  { code: "pt-BR", label: "PT-BR", nativeName: "Português (BR)", dir: "ltr" },
  { code: "fr", label: "FR", nativeName: "Français", dir: "ltr" },
  { code: "it", label: "IT", nativeName: "Italiano", dir: "ltr" },
  { code: "ru", label: "RU", nativeName: "Русский", dir: "ltr" },
  { code: "id", label: "ID", nativeName: "Bahasa Indonesia", dir: "ltr" },
];

export interface Dictionary {
  nav: {
    whatsapp: string;
    onsite: string;
    industries: string;
    tools: string;
    partnership: string;
    about: string;
    contact: string;
    login: string;
    register: string;
    dashboard: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trialNote: string;
  };
  sections: {
    journeyTitle: string;
    journeySubtitle: string;
    whatsappTitle: string;
    whatsappSubtitle: string;
    onsiteTitle: string;
    onsiteSubtitle: string;
    industriesTitle: string;
    industriesSubtitle: string;
    dashboardTitle: string;
    dashboardSubtitle: string;
    contactTitle: string;
    contactSubtitle: string;
    faqTitle: string;
    blogTitle: string;
    storiesTitle: string;
  };
  common: {
    exploreModule: string;
    startTrial: string;
    viewAll: string;
    noDataYet: string;
    learnMore: string;
  };
  appNav: {
    dashboard: string;
    stores: string;
    whatsapp: string;
    widgets: string;
    customers: string;
    consent: string;
    billing: string;
    settings: string;
    partner: string;
    admin: string;
    signOut: string;
  };
}

const EN: Dictionary = {
  nav: {
    whatsapp: "Social & WhatsApp",
    onsite: "On-site",
    industries: "Industries",
    tools: "Free Tools",
    partnership: "Become a Partner",
    about: "About",
    contact: "Contact",
    login: "Log in",
    register: "Start Free Trial",
    dashboard: "Dashboard",
  },
  hero: {
    badge: "Facebook, Instagram & WhatsApp Automation + On-Site Suite",
    title: "Turn Facebook, Instagram, WhatsApp & Storefront Visitors Into Repeat Sales",
    subtitle:
      "Automate cart recovery, order tracking, shipping updates, chat flows, and high-converting on-site widgets from one multi-tenant platform. Activate only the modules your store needs.",
    primaryCta: "Start 14-Day Free Trial",
    secondaryCta: "Explore All Solutions",
    trialNote: "Per-module subscriptions · 14-day free trial per module · Async storefront snippet",
  },
  sections: {
    journeyTitle: "Automated 6-Step Customer Journey",
    journeySubtitle: "From first welcome voucher to post-delivery review and repeat recommendations.",
    whatsappTitle: "Facebook, Instagram & WhatsApp Automation",
    whatsappSubtitle: "13 purpose-built e-commerce messaging modules across Messenger, Instagram DM, and WhatsApp with templates, quiet hours, and attribution.",
    onsiteTitle: "On-Site Conversion Widgets",
    onsiteSubtitle: "Lightweight asynchronous JavaScript widgets engineered to convert store traffic without slowing pages.",
    industriesTitle: "Built for Every Commerce Vertical",
    industriesSubtitle: "Tailored automation playbooks across 12 e-commerce and service industries.",
    dashboardTitle: "Unified Attribution & Module Control",
    dashboardSubtitle: "Track revenue attribution, message delivery, customer segments, and consent logs in one workspace.",
    contactTitle: "Talk to Our Growth Team",
    contactSubtitle: "Have questions about modules, multi-store setups, or enterprise onboarding? Send us a message.",
    faqTitle: "Frequently Asked Questions",
    blogTitle: "Latest Articles & Guides",
    storiesTitle: "Customer Stories",
  },
  common: {
    exploreModule: "Explore module",
    startTrial: "Start 14-day trial",
    viewAll: "View all",
    noDataYet: "No data published yet.",
    learnMore: "Learn more",
  },
  appNav: {
    dashboard: "Dashboard",
    stores: "Stores & Setup",
    whatsapp: "Messenger, IG & WA",
    widgets: "On-Site Widgets",
    customers: "Customers & Segments",
    consent: "Consent & Compliance",
    billing: "Billing & Trials",
    settings: "Settings & Team",
    partner: "Partner Portal",
    admin: "Super-Admin Console",
    signOut: "Sign out",
  },
};

const TR: Dictionary = {
  ...EN,
  appNav: {
    dashboard: "Kontrol Paneli",
    stores: "Mağazalar & Kurulum",
    whatsapp: "WhatsApp Modülleri",
    widgets: "Site İçi Araçlar",
    customers: "Müşteriler & Segmentler",
    consent: "İzin & Uyumluluk",
    billing: "Faturalandırma",
    settings: "Ayarlar & Ekip",
    partner: "İş Ortağı Portalı",
    admin: "Süper Yönetici",
    signOut: "Çıkış Yap",
  },
  nav: {
    whatsapp: "WhatsApp",
    onsite: "Site İçi",
    industries: "Sektörler",
    tools: "Ücretsiz Araçlar",
    partnership: "İş Ortağı Ol",
    about: "Hakkımızda",
    contact: "İletişim",
    login: "Giriş Yap",
    register: "Ücretsiz Dene",
    dashboard: "Panel",
  },
  hero: {
    badge: "WhatsApp Pazarlama Otomasyonu & Site İçi Dönüşüm Platformu",
    title: "WhatsApp ve Site İçi Ziyaretçileri Tekrarlayan E-Ticaret Satışlarına Dönüştürün",
    subtitle:
      "Sepet kurtarma, sipariş takibi, kargo güncellemeleri, sohbet akışları ve site içi dönüşüm araçlarını tek platformdan yönetin.",
    primaryCta: "14 Gün Ücretsiz Başla",
    secondaryCta: "Tüm Çözümleri İncele",
    trialNote: "Modül bazlı abonelik · Her modülde 14 gün deneme · Asenkron JavaScript kodu",
  },
  sections: {
    ...EN.sections,
    journeyTitle: "Otomatik 6 Adımlı Müşteri Yolculuğu",
    whatsappTitle: "WhatsApp Pazarlama Otomasyonu",
    onsiteTitle: "Site İçi Dönüşüm Araçları",
    industriesTitle: "Her Sektöre Özel Çözümler",
    contactTitle: "Ekibimizle İletişime Geçin",
    faqTitle: "Sıkça Sorulan Sorular",
  },
};

const AR: Dictionary = {
  ...EN,
  appNav: {
    dashboard: "لوحة التحكم",
    stores: "المتاجر والإعداد",
    whatsapp: "وحدات واتساب",
    widgets: "أدوات الموقع",
    customers: "العملاء والشرائح",
    consent: "الموافقات والامتثال",
    billing: "الفواتير والتجارب",
    settings: "الإعدادات والفريق",
    partner: "بوابة الشركاء",
    admin: "لوحة المشرف",
    signOut: "تسجيل الخروج",
  },
  nav: {
    whatsapp: "واتساب",
    onsite: "أدوات الموقع",
    industries: "القطاعات",
    tools: "أدوات مجانية",
    partnership: "كن شريكاً",
    about: "من نحن",
    contact: "اتصل بنا",
    login: "تسجيل الدخول",
    register: "ابدأ التجربة المجانية",
    dashboard: "لوحة التحكم",
  },
  hero: {
    badge: "أتمتة تسويق واتساب وأدوات التحويل داخل المتجر",
    title: "حوّل رسائل واتساب وزوار متجرك إلى مبيعات متكررة",
    subtitle:
      "أتمت استرداد السلال المتروكة، تتبع الطلبات، تحديثات الشحن، وتدفقات المحادثة مع أدوات تفاعلية خفيفة لمتجرك.",
    primaryCta: "ابدأ تجربة مجانية لمدة 14 يوماً",
    secondaryCta: "استكشف جميع الحلول",
    trialNote: "اشتراك لكل وحدة · تجربة 14 يوماً لكل وحدة · كود JavaScript غير متزامن",
  },
  sections: {
    ...EN.sections,
    journeyTitle: "رحلة العميل المؤتمتة من 6 خطوات",
    whatsappTitle: "أتمتة تسويق واتساب",
    onsiteTitle: "أدوات التحويل داخل المتجر",
    industriesTitle: "حلول مخصصة لـ 12 قطاعاً تجارياً",
    contactTitle: "تواصل مع فريقنا",
    faqTitle: "الأسئلة الشائعة",
    blogTitle: "أحدث المقالات",
    storiesTitle: "قصص العملاء",
  },
  common: {
    exploreModule: "استكشف الوحدة",
    startTrial: "ابدأ تجربة 14 يوماً",
    viewAll: "عرض الكل",
    noDataYet: "لا توجد بيانات منشورة بعد.",
    learnMore: "اعرف المزيد",
  },
};

const DE: Dictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    onsite: "On-Site",
    industries: "Branchen",
    tools: "Kostenlose Tools",
    partnership: "Partner werden",
    about: "Über uns",
    contact: "Kontakt",
    login: "Anmelden",
    register: "Kostenlos testen",
  },
  hero: {
    ...EN.hero,
    title: "Verwandeln Sie WhatsApp & Shop-Besucher in wiederkehrende Verkäufe",
    primaryCta: "14 Tage kostenlos testen",
    secondaryCta: "Alle Lösungen ansehen",
  },
};

const ES: Dictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    onsite: "En el sitio",
    industries: "Industrias",
    tools: "Herramientas",
    partnership: "Ser Socio",
    about: "Nosotros",
    contact: "Contacto",
    login: "Iniciar sesión",
    register: "Prueba gratuita",
  },
  hero: {
    ...EN.hero,
    title: "Convierte WhatsApp y visitantes en ventas recurrentes de e-commerce",
    primaryCta: "Iniciar prueba de 14 días",
    secondaryCta: "Explorar soluciones",
  },
};

const PT_BR: Dictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    onsite: "No site",
    industries: "Segmentos",
    tools: "Ferramentas",
    partnership: "Seja Parceiro",
    about: "Sobre",
    contact: "Contato",
    login: "Entrar",
    register: "Teste grátis",
  },
  hero: {
    ...EN.hero,
    title: "Transforme WhatsApp e visitantes em vendas recorrentes no e-commerce",
    primaryCta: "Começar teste de 14 dias",
    secondaryCta: "Explorar soluções",
  },
};

const FR: Dictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    onsite: "Sur site",
    industries: "Secteurs",
    tools: "Outils gratuits",
    partnership: "Devenir partenaire",
    about: "À propos",
    contact: "Contact",
    login: "Connexion",
    register: "Essai gratuit",
  },
  hero: {
    ...EN.hero,
    title: "Transformez WhatsApp et vos visiteurs en ventes e-commerce récurrentes",
    primaryCta: "Démarrer l'essai 14 jours",
    secondaryCta: "Explorer les solutions",
  },
};

const IT: Dictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    onsite: "Sul sito",
    industries: "Settori",
    tools: "Strumenti gratuiti",
    partnership: "Diventa Partner",
    about: "Chi siamo",
    contact: "Contatti",
    login: "Accedi",
    register: "Prova gratuita",
  },
  hero: {
    ...EN.hero,
    title: "Trasforma WhatsApp e visitatori in vendite e-commerce ricorrenti",
    primaryCta: "Inizia prova di 14 giorni",
    secondaryCta: "Esplora soluzioni",
  },
};

const RU: Dictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    onsite: "На сайте",
    industries: "Отрасли",
    tools: "Инструменты",
    partnership: "Партнёрам",
    about: "О нас",
    contact: "Контакты",
    login: "Войти",
    register: "Начать триал",
  },
  hero: {
    ...EN.hero,
    title: "Превратите WhatsApp и посетителей сайта в повторные продажи",
    primaryCta: "Начать 14-дневный триал",
    secondaryCta: "Все решения",
  },
};

const ID: Dictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    onsite: "Di Situs",
    industries: "Industri",
    tools: "Alat Gratis",
    partnership: "Jadi Mitra",
    about: "Tentang",
    contact: "Kontak",
    login: "Masuk",
    register: "Coba Gratis",
  },
  hero: {
    ...EN.hero,
    title: "Ubah WhatsApp & Pengunjung Toko Menjadi Penjualan Berulang",
    primaryCta: "Mulai Uji Coba 14 Hari",
    secondaryCta: "Lihat Semua Solusi",
  },
};

export const DICTIONARIES: Record<LocaleCode, Dictionary> = {
  en: EN,
  tr: TR,
  ar: AR,
  de: DE,
  es: ES,
  "pt-BR": PT_BR,
  fr: FR,
  it: IT,
  ru: RU,
  id: ID,
};

export function getLocaleConfig(code: string | undefined): LocaleConfig {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}
