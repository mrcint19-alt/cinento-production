/* 
File: app/[lang]/HomepageClient.tsx
Version: CINENTO Website PRO v3.7.3 — Server-seeded dashboard content
Updated: 2026-11-14 [Europe/Istanbul]
Status: PAGE54 BASE + CMS CONNECTED + IMAGE MANAGER ACTIVE HERO SYSTEM CONNECTED + WATCH CTA CONNECTED + JSX STRUCTURE FIXED
*/

"use client";

// Footer Manager PRO v1.0 | 2026-11-14 | baseline 5d4af80
import ManagedFooter from "../../components/ManagedFooter";
import { footerShared, footerHref, type FooterShared } from "../../lib/footer-manager";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import rtlHomepage from "../data/rtl-homepage.json";
import { heroIcon, heroLink, HERO_ICON_SYMBOL } from "../../lib/hero-cta";
import { heroDuration, heroSliderSettings, visibleHeroSlides, type HeroSlide, type HeroSliderSettings } from "../../lib/hero-slides";
import { DEFAULT_SITE_THEME, siteTheme, type SiteTheme } from "../../lib/site-theme";
import SiteHeader from "../../components/SiteHeader";

type Lang = "en" | "tr" | "fa" | "ar";
const isRtl = (lang: Lang) => lang === "fa" || lang === "ar";
const ui = {
  en: { readMore: "Read more", readLess: "Read less", serviceDetails: "View service details", hideServiceDetails: "Hide service details", menu: "Main navigation", platforms: "Products & Platforms", watch: "Watch Now", all: "All platforms", profile: "Explore profile", gallery: "CINENTO Gallery", sending: "Sending…", sent: "Your inquiry was received. Our team will review your project.", unavailable: "The form is unavailable right now. Please contact us by email.", privacy: "Your details will be sent to the CINENTO project team.", email: "Open email draft", required: "Please fill in all fields.", invalidEmail: "Enter a valid email address.", short: "Please describe your project in at least 20 characters.", translation: "Some project details are awaiting translation.", previousSlide: "Previous slide", nextSlide: "Next slide", pauseSlides: "Pause slides", playSlides: "Play slides" },
  tr: { readMore: "Devamını oku", readLess: "Daha az göster", serviceDetails: "Hizmet ayrıntılarını göster", hideServiceDetails: "Hizmet ayrıntılarını gizle", menu: "Ana menü", platforms: "Ürünler & Platformlar", watch: "İzlemeye Başla", all: "Tüm platformlar", profile: "Profili incele", gallery: "CINENTO Galeri", sending: "Gönderiliyor…", sent: "Mesajınız alındı. Ekibimiz projenizi inceleyecek.", unavailable: "Şu anda form gönderilemiyor. Lütfen e-posta ile iletişime geçin.", privacy: "Bilgileriniz CINENTO proje ekibine iletilecektir.", email: "E-posta taslağı aç", required: "Lütfen tüm alanları doldurun.", invalidEmail: "Geçerli bir e-posta adresi girin.", short: "Lütfen projenizi en az 20 karakterle açıklayın.", translation: "Bazı proje ayrıntılarının çevirisi bekleniyor.", previousSlide: "Önceki slayt", nextSlide: "Sonraki slayt", pauseSlides: "Slaytları durdur", playSlides: "Slaytları oynat" },
  fa: { readMore: "بیشتر بخوانید", readLess: "نمایش کمتر", serviceDetails: "مشاهده جزئیات خدمت", hideServiceDetails: "بستن جزئیات خدمت", menu: "منوی اصلی", platforms: "محصولات و پلتفرم‌ها", watch: "تماشای CINENTO WATCH", all: "همه پلتفرم‌ها", profile: "مشاهده معرفی", gallery: "گالری CINENTO", sending: "در حال ارسال…", sent: "درخواست شما دریافت شد. تیم ما پروژه را بررسی می‌کند.", unavailable: "فرم موقتاً در دسترس نیست. لطفاً از راه ایمیل تماس بگیرید.", privacy: "اطلاعات شما به تیم پروژه CINENTO ارسال می‌شود.", email: "بازکردن پیش‌نویس ایمیل", required: "لطفاً همه فیلدها را تکمیل کنید.", invalidEmail: "یک نشانی ایمیل معتبر وارد کنید.", short: "لطفاً پروژه را در دست‌کم ۲۰ نویسه توضیح دهید.", translation: "ترجمه برخی اطلاعات پروژه‌ها هنوز ثبت نشده است.", previousSlide: "اسلاید قبلی", nextSlide: "اسلاید بعدی", pauseSlides: "توقف اسلایدها", playSlides: "پخش اسلایدها" },
  ar: { readMore: "اقرأ المزيد", readLess: "عرض أقل", serviceDetails: "عرض تفاصيل الخدمة", hideServiceDetails: "إخفاء تفاصيل الخدمة", menu: "القائمة الرئيسية", platforms: "المنتجات والمنصات", watch: "شاهد CINENTO WATCH", all: "جميع المنصات", profile: "استكشف الملف", gallery: "معرض CINENTO", sending: "جارٍ الإرسال…", sent: "وصل طلبك. سيراجع فريقنا مشروعك.", unavailable: "النموذج غير متاح حالياً. يرجى التواصل عبر البريد الإلكتروني.", privacy: "ستُرسل بياناتك إلى فريق مشاريع CINENTO.", email: "فتح مسودة البريد", required: "يرجى ملء جميع الحقول.", invalidEmail: "يرجى إدخال بريد إلكتروني صالح.", short: "يرجى وصف مشروعك في ٢٠ حرفاً على الأقل.", translation: "ترجمة بعض تفاصيل المشاريع قيد الإعداد.", previousSlide: "الشريحة السابقة", nextSlide: "الشريحة التالية", pauseSlides: "إيقاف الشرائح", playSlides: "تشغيل الشرائح" },
} as const;

type NavItem = { label: string; href: string };
type PlatformItem = { title: string; description: string };
type JournalItem = { title: string; description: string };
type ServiceItem = { id?: string; title: string; description: string; shortDescription?: string; fullDescription?: string; status?: string };
function serviceCardSummary(item: ServiceItem): string {
  return item.shortDescription?.trim() || item.description;
}
function serviceDetailText(item: ServiceItem): string {
  return item.fullDescription?.trim() || item.description;
}
function serviceHasDistinctDetail(item: ServiceItem): boolean {
  const detail = serviceDetailText(item).trim();
  return Boolean(detail) && detail !== serviceCardSummary(item).trim();
}
type ProjectItem = { id?: string; title: string; role: string; status: string; description: string; image?: string };
type FeaturedProgram = {
  id: string;
  name: string;
  mark: string;
  category: string;
  cover_url?: string | null;
  icon_url?: string | null;
  logo_url?: string | null;
  copy?: Partial<Record<Lang, { description?: string }>>;
};

type ContactContent = {
  title: string;
  subtitle: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  messagePlaceholder: string;
  buttonLabel: string;
  whatsappLabel: string;
};

type PageContent = {
  brand: string;
  nav: NavItem[];
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    primaryCtaHref?: string;
    secondaryCta: string;
    secondaryCtaHref?: string;
    primaryCtaVisible?: boolean;
    secondaryCtaVisible?: boolean;
    primaryCtaIcon?: string;
    secondaryCtaIcon?: string;
    slides?: HeroSlide[];
    cardTitle: string;
    cardSubtitle: string;
  };
  whatWeDo: { title: string; items: string[] };
  services: { title: string; subtitle: string; items: ServiceItem[] };
  featuredProjects: { title: string; subtitle: string; items: ProjectItem[] };
  process: { title: string; subtitle: string; steps: ServiceItem[] };
  whyCinento: { title: string; items: string[] };
  ecosystem: { title: string; subtitle: string };
  platforms: PlatformItem[];
  gallery: { title: string; subtitle: string; items: string[]; images?: string[] };
  journalSection: { title: string };
  journal: JournalItem[];
  contact: ContactContent;
  footer: {
    brandLine: string;
    contactTitle: string;
    followTitle: string;
    rights: string;
    location?: string;
    email?: string;
    whatsappNumber?: string;
    whatsappText?: string;
    websiteLabel?: string;
    social?: { instagram?: string; linkedin?: string; website?: string };
  };
};

type DynamicHomepageContent = Partial<PageContent> & {
  heroTitle?: string;
  heroSubtitle?: string;
  buttonPrimary?: string;
  buttonSecondary?: string;
};

type UploadedImages = {
  hero: string[];
  gallery: string[];
  projects: string[];
  active: { hero: string; gallery: string; projects: string };
};


const BASE_CONTENT: Record<"en" | "tr", PageContent> = {
  en: {
    brand: "CINENTO",
    nav: [
      { label: "Home", href: "#home" },
      { label: "About", href: "#about" },
      { label: "Gallery", href: "#gallery" },
      { label: "Journal", href: "#journal" },
      { label: "Contact", href: "#contact" },
    ],
    hero: {
      eyebrow: "CINENTO",
      title: "From Idea to International Film Market",
      description:
        "CINENTO is a next-generation film development platform connecting storytelling, financing, and distribution into one unified cinematic ecosystem.",
      primaryCta: "Watch Now",
      secondaryCta: "Start Project",
      cardTitle: "CINENTO",
      cardSubtitle: "Cinematic Development for the International Market",
    },
    whatWeDo: {
      title: "What We Do",
      items: ["Film & Series Development", "Co-Production Strategy", "Investor Packaging"],
    },
    services: { title: "How We Help", subtitle: "Focused support for projects moving from a promising idea to a professional presentation.", items: [
      { title: "Story & Screenplay Development", description: "Shape the concept, characters, structure and screenplay for film or series." },
      { title: "Pitch & Investor Materials", description: "Prepare a clear pitch deck, project dossier and presentation materials." },
      { title: "Production & Co-Production Strategy", description: "Define the production path, potential partners and international positioning." },
    ] },
    featuredProjects: { title: "Selected Projects", subtitle: "A closer look at CINENTO's film and series work.", items: [] },
    process: { title: "Work With CINENTO", subtitle: "A clear path from first conversation to a presentation-ready project.", steps: [
      { title: "Share your idea", description: "Tell us the format, story and current stage of your project." },
      { title: "Define the development plan", description: "We review the material and agree on the right scope of work." },
      { title: "Build the package", description: "Develop the story and presentation materials for the next conversation." },
    ] },
    whyCinento: {
      title: "Why CINENTO",
      items: ["Turkey–GCC Bridge", "Creative + Financial Integration", "Scalable Media System", "Investor-Ready Output"],
    },
    ecosystem: {
      title: "CINENTO Ecosystem",
      subtitle:
        "A connected structure designed to combine creative development, project intake, business growth, and future-facing distribution under one brand ecosystem.",
    },
    platforms: [
      { title: "CINENTO AI Studio", description: "Professional cinematic development system for screenplay generation, story architecture, and investor-ready packaging." },
      { title: "Outreach CRM", description: "Lead management, project tracking, and business development system for CINENTO partnerships and growth." },
      { title: "CINENTO Academy", description: "Training programs, workshops, and structured learning for creators and industry professionals." },
      { title: "CINENTO TV", description: "Distribution platform for showcasing projects and curated cinematic content." },
    ],
    gallery: {
      title: "CINENTO Gallery",
      subtitle: "Selected visual frames designed to strengthen CINENTO’s cinematic identity, brand presence, and professional presentation.",
      items: ["Cinematic brand frame", "Development environment", "Investor-ready presentation mood"],
      images: ["/images/gallery/gallery-1.jpg", "/images/gallery/gallery-2.jpg", "/images/gallery/gallery-3.jpg"],
    },
    journalSection: { title: "CINENTO Journal" },
    journal: [
      { title: "Why strong film projects fail before reaching the market", description: "Development gaps and weak positioning often damage otherwise promising projects." },
      { title: "Investor-ready storytelling changes project value", description: "The way a project is packaged and presented directly shapes professional interest." },
      { title: "Building a media ecosystem beyond one project", description: "Long-term value comes from systems, not only single productions." },
    ],
    contact: {
      title: "Start Your Project",
      subtitle: "Tell us about your project and begin the first step toward development, packaging, and international positioning.",
      namePlaceholder: "Name / Company",
      emailPlaceholder: "Email",
      messagePlaceholder: "Tell us about your project...",
      buttonLabel: "Submit Project",
      whatsappLabel: "WhatsApp",
    },
    footer: {
      brandLine: "From Idea to International Film Market",
      contactTitle: "Contact",
      followTitle: "Follow",
      rights: "© 2026 CINENTO. All rights reserved.",
      social: { instagram: "https://instagram.com/cinento", linkedin: "https://linkedin.com/company/cinento", website: "https://cinento.net" },
    },
  },
  tr: {
    brand: "CINENTO",
    nav: [
      { label: "Ana Sayfa", href: "#home" },
      { label: "Hakkında", href: "#about" },
      { label: "Galeri", href: "#gallery" },
      { label: "Journal", href: "#journal" },
      { label: "İletişim", href: "#contact" },
    ],
    hero: {
      eyebrow: "CINENTO",
      title: "Fikirden Uluslararası Film Pazarına",
      description: "CINENTO; hikâye geliştirme, finansman ve dağıtımı tek bir sinematik ekosistemde birleştiren yeni nesil bir film geliştirme platformudur.",
      primaryCta: "İzlemeye Başla",
      secondaryCta: "Projeni Başlat",
      cardTitle: "CINENTO",
      cardSubtitle: "Uluslararası Pazar İçin Sinematik Geliştirme",
    },
    whatWeDo: { title: "Ne Yapıyoruz", items: ["Film ve Dizi Geliştirme", "Ortak Yapım Stratejisi", "Yatırımcı Paketleme"] },
    services: { title: "Nasıl Yardımcı Oluyoruz", subtitle: "Fikirden profesyonel sunuma uzanan film ve dizi projeleri için odaklı destek.", items: [
      { title: "Hikâye ve Senaryo Geliştirme", description: "Film veya dizi fikrini, karakterlerini, yapısını ve senaryosunu geliştirme." },
      { title: "Pitch ve Yatırımcı Dosyası", description: "Proje dosyası, pitch deck ve profesyonel sunum materyalleri hazırlama." },
      { title: "Yapım ve Ortak Yapım Stratejisi", description: "Yapım yolunu, olası ortakları ve uluslararası konumlandırmayı belirleme." },
    ] },
    featuredProjects: { title: "Seçili Projeler", subtitle: "CINENTO'nun film ve dizi çalışmalarından seçmeler.", items: [] },
    process: { title: "CINENTO ile Çalışın", subtitle: "İlk görüşmeden sunuma hazır projeye uzanan net bir yol.", steps: [
      { title: "Fikrinizi paylaşın", description: "Projenizin türünü, hikâyesini ve mevcut aşamasını anlatın." },
      { title: "Geliştirme planını belirleyin", description: "Materyali inceleyip çalışma kapsamını birlikte netleştirelim." },
      { title: "Proje dosyasını hazırlayın", description: "Hikâyeyi ve bir sonraki görüşme için sunum materyallerini geliştirelim." },
    ] },
    whyCinento: { title: "Neden CINENTO", items: ["Türkiye–Körfez Köprüsü", "Yaratıcı + Finansal Entegrasyon", "Ölçeklenebilir Medya Sistemi", "Yatırımcıya Hazır Çıktı"] },
    ecosystem: { title: "CINENTO Ekosistemi", subtitle: "Yaratıcı geliştirme, proje kabulü, iş büyümesi ve geleceğe dönük dağıtımı tek bir marka sistemi altında birleştiren bağlantılı bir yapı." },
    platforms: [
      { title: "CINENTO AI Studio", description: "Senaryo üretimi, hikâye mimarisi ve yatırımcıya hazır paketleme için profesyonel sinematik geliştirme sistemi." },
      { title: "Outreach CRM", description: "CINENTO ortaklıkları ve büyümesi için lead yönetimi, proje takibi ve iş geliştirme sistemi." },
      { title: "CINENTO Academy", description: "Yaratıcılar ve sektör profesyonelleri için eğitim programları, atölyeler ve yapılandırılmış öğrenme." },
      { title: "CINENTO TV", description: "Projeleri ve seçilmiş sinematik içerikleri sunmaya yönelik dağıtım platformu." },
    ],
    gallery: {
      title: "CINENTO Galeri",
      subtitle: "CINENTO’nun sinematik kimliğini, marka görünürlüğünü ve profesyonel sunum gücünü destekleyen seçilmiş görseller.",
      items: ["Sinematik marka karesi", "Geliştirme ortamı", "Yatırımcı sunum atmosferi"],
      images: ["/images/gallery/gallery-1.jpg", "/images/gallery/gallery-2.jpg", "/images/gallery/gallery-3.jpg"],
    },
    journalSection: { title: "CINENTO Journal" },
    journal: [
      { title: "Güçlü film projeleri neden pazara ulaşmadan zayıflar", description: "Geliştirme eksikleri ve zayıf konumlandırma, umut veren projeleri bile zedeleyebilir." },
      { title: "Yatırımcıya hazır hikâye anlatımı proje değerini değiştirir", description: "Bir projenin nasıl paketlendiği ve sunulduğu, profesyonel ilgiyi doğrudan etkiler." },
      { title: "Tek projeden öte bir medya ekosistemi kurmak", description: "Uzun vadeli değer sadece tekil yapımlardan değil, sistemlerden doğar." },
    ],
    contact: {
      title: "Projenizi Başlatın",
      subtitle: "Bize projenizi anlatın ve geliştirme, paketleme ve uluslararası konumlandırmanın ilk adımını başlatın.",
      namePlaceholder: "İsim / Şirket",
      emailPlaceholder: "E-posta",
      messagePlaceholder: "Projenizi anlatın...",
      buttonLabel: "Projeyi Gönder",
      whatsappLabel: "WhatsApp",
    },
    footer: {
      brandLine: "Fikirden Uluslararası Film Pazarına",
      contactTitle: "İletişim",
      followTitle: "Takip Et",
      rights: "© 2026 CINENTO. Tüm hakları saklıdır.",
      social: { instagram: "https://instagram.com/cinento", linkedin: "https://linkedin.com/company/cinento", website: "https://cinento.net" },
    },
  },
};

const CONTENT: Record<Lang, PageContent> = {
  ...BASE_CONTENT,
  fa: { ...BASE_CONTENT.en, ...rtlHomepage.fa, gallery: { ...BASE_CONTENT.en.gallery, ...rtlHomepage.fa.gallery }, footer: { ...BASE_CONTENT.en.footer, ...rtlHomepage.fa.footer } } as PageContent,
  ar: { ...BASE_CONTENT.en, ...rtlHomepage.ar, gallery: { ...BASE_CONTENT.en.gallery, ...rtlHomepage.ar.gallery }, footer: { ...BASE_CONTENT.en.footer, ...rtlHomepage.ar.footer } } as PageContent,
};

function mergeHomepageContent(fallback: PageContent, dynamic?: DynamicHomepageContent | null): PageContent {
  if (!dynamic) return fallback;
  return {
    ...fallback,
    ...dynamic,
    nav: dynamic.nav || fallback.nav,
    hero: {
      ...fallback.hero,
      ...(dynamic.hero || {}),
      title: dynamic.heroTitle || dynamic.hero?.title || fallback.hero.title,
      description: dynamic.heroSubtitle || dynamic.hero?.description || fallback.hero.description,
      primaryCta: dynamic.buttonPrimary || dynamic.hero?.primaryCta || fallback.hero.primaryCta,
      secondaryCta: dynamic.buttonSecondary || dynamic.hero?.secondaryCta || fallback.hero.secondaryCta,
    },
    whatWeDo: { ...fallback.whatWeDo, ...(dynamic.whatWeDo || {}), items: dynamic.whatWeDo?.items || fallback.whatWeDo.items },
    services: { ...fallback.services, ...(dynamic.services || {}), items: dynamic.services?.items || fallback.services.items },
    featuredProjects: { ...fallback.featuredProjects, ...(dynamic.featuredProjects || {}), items: dynamic.featuredProjects?.items || fallback.featuredProjects.items },
    process: { ...fallback.process, ...(dynamic.process || {}), steps: dynamic.process?.steps || fallback.process.steps },
    whyCinento: { ...fallback.whyCinento, ...(dynamic.whyCinento || {}), items: dynamic.whyCinento?.items || fallback.whyCinento.items },
    ecosystem: { ...fallback.ecosystem, ...(dynamic.ecosystem || {}) },
    platforms: dynamic.platforms || fallback.platforms,
    gallery: { ...fallback.gallery, ...(dynamic.gallery || {}), items: dynamic.gallery?.items || fallback.gallery.items, images: dynamic.gallery?.images || fallback.gallery.images },
    journalSection: { ...fallback.journalSection, ...(dynamic.journalSection || {}) },
    journal: dynamic.journal || fallback.journal,
    contact: { ...fallback.contact, ...(dynamic.contact || {}) },
    footer: { ...fallback.footer, ...(dynamic.footer || {}) },
  };
}

type HomepagePayload = Partial<Record<Lang, DynamicHomepageContent>> & { theme?: unknown; footerShared?: Partial<FooterShared>; heroSlider?: unknown; navigation?: unknown };
function selectHomepageContent(data: HomepagePayload | null, lang: Lang): { content: DynamicHomepageContent | null; needsTranslation: boolean } {
  if (!data) return { content: null, needsTranslation: false };
  const selected = data?.[lang] || null;
  const englishProjects = data?.en?.featuredProjects?.items;
  const translatedProjects: ProjectItem[] = Array.isArray(selected?.featuredProjects?.items) ? selected.featuredProjects.items : [];
  const hasEnglishProjects = Array.isArray(englishProjects) && englishProjects.some((item: ProjectItem) => item?.title?.trim());
  let needsTranslation = false;
  const pending = { en: "Translation pending", tr: "Çeviri bekleniyor", fa: "در انتظار ترجمه", ar: "الترجمة قيد الإعداد" }[lang];
  const mergedProjects: ProjectItem[] = lang !== "en" && hasEnglishProjects
    ? englishProjects.map((item: ProjectItem, index: number) => {
        const translation = translatedProjects.find((candidate) => candidate.id === (item.id || `project-${index + 1}`))
          || (!translatedProjects.some(candidate => candidate.id) ? translatedProjects[index] : undefined);
        if (item.title?.trim() && (!translation?.title?.trim() || !translation?.role?.trim() || !translation?.status?.trim() || !translation?.description?.trim())) needsTranslation = true;
        return {
          ...item,
          title: translation?.title?.trim() || pending,
          role: translation?.role?.trim() || "",
          status: translation?.status?.trim() || pending,
          description: translation?.description?.trim() || pending,
          image: item.image, // Artwork is shared across languages.
        };
      })
    : translatedProjects;
  return { needsTranslation, content: lang !== "en" && hasEnglishProjects ? {
    ...selected,
    featuredProjects: {
      title: selected?.featuredProjects?.title || CONTENT[lang].featuredProjects.title,
      subtitle: selected?.featuredProjects?.subtitle || CONTENT[lang].featuredProjects.subtitle,
      items: mergedProjects,
    },
    footer: { ...data?.en?.footer, ...CONTENT[lang].footer, ...selected?.footer },
  } : selected };
}

export default function HomepageClient({ lang, initialData, initialImages, initialPrograms, advisor }: {
  lang: Lang; initialData: HomepagePayload | null; initialImages: UploadedImages | null; initialPrograms: FeaturedProgram[] | null;
  advisor?: React.ReactNode;
}) {

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr";
  }, [lang]);

  const [dynamicContent, setDynamicContent] = useState<DynamicHomepageContent | null>(() => selectHomepageContent(initialData, lang).content);
  const [sharedFooter, setSharedFooter] = useState<FooterShared>(() => footerShared(initialData ? { ...initialData.footerShared, officialAddress: initialData.footerShared?.officialAddress || initialData.en?.footer?.location || "" } : null));
  const [theme, setTheme] = useState<SiteTheme>(() => siteTheme(initialData?.theme));
  const [showEnglishProjectDetails, setShowEnglishProjectDetails] = useState(() => selectHomepageContent(initialData, lang).needsTranslation);
  const [featuredPrograms, setFeaturedPrograms] = useState<FeaturedProgram[]>(() => (initialPrograms ?? []).filter(program => typeof program.id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(program.id)).slice(0, 6));
  const [uploadedImages, setUploadedImages] = useState<UploadedImages>(initialImages ?? { hero: [], gallery: [], projects: [], active: { hero: "", gallery: "", projects: "" } });
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [slidesPaused, setSlidesPaused] = useState(false);
  const [slideInteraction, setSlideInteraction] = useState(false);
  const [sliderSettings, setSliderSettings] = useState<HeroSliderSettings>(heroSliderSettings(initialData?.heroSlider));
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  const content = useMemo(() => mergeHomepageContent(CONTENT[lang], dynamicContent), [lang, dynamicContent]);
  const programCategories: Record<string, Record<Lang, string>> = {
    intelligence: { en: "Intelligence", tr: "Yapay zekâ", fa: "هوش مصنوعی", ar: "الذكاء الاصطناعي" },
    media: { en: "Film & media", tr: "Sinema ve medya", fa: "فیلم و رسانه", ar: "السينما والإعلام" },
    business: { en: "Business", tr: "İş yönetimi", fa: "کسب‌وکار", ar: "الأعمال" },
    connectivity: { en: "Connectivity", tr: "Bağlantı", fa: "ارتباطات", ar: "الاتصالات" },
  };
  const heroSlides = visibleHeroSlides(content.hero.slides);
  const currentSlide = heroSlides.length ? heroSlides[activeSlideIndex % heroSlides.length] : null;
  const primaryHeroLink = heroLink(currentSlide?.primaryCtaHref ?? content.hero.primaryCtaHref, lang, "watch");
  const secondaryHeroLink = heroLink(currentSlide?.secondaryCtaHref ?? content.hero.secondaryCtaHref, lang, "/platforms");
  const primaryHeroIcon = heroIcon(content.hero.primaryCtaIcon ?? "arrow");
  const secondaryHeroIcon = heroIcon(content.hero.secondaryCtaIcon ?? "arrow");
  useEffect(() => {
    if (heroSlides.length < 2 || !sliderSettings.autoplay || slidesPaused || slideInteraction || reducedMotion) return;
    const timer = window.setTimeout(() => setActiveSlideIndex(index => (index + 1) % heroSlides.length), heroDuration(currentSlide?.durationMs, sliderSettings.intervalMs));
    return () => window.clearTimeout(timer);
  }, [heroSlides.length, currentSlide?.id, currentSlide?.durationMs, sliderSettings.autoplay, sliderSettings.intervalMs, slidesPaused, slideInteraction, reducedMotion]);

  const activeHeroImage = useMemo(() => {
    const activeHero = uploadedImages.active.hero;
    if (activeHero && !brokenImages[activeHero]) return activeHero;
    const validHeroImages = uploadedImages.hero.filter((image) => !brokenImages[image]);
    return validHeroImages.length > 0 ? validHeroImages[0] : null;
  }, [uploadedImages.active.hero, uploadedImages.hero, brokenImages]);
  const displayHeroImage = currentSlide?.image && !brokenImages[currentSlide.image] ? currentSlide.image : activeHeroImage;

  const activeGalleryImages = useMemo(() => {
    const uploadedGallery = uploadedImages.gallery.filter((image) => !brokenImages[image]);
    if (uploadedGallery.length > 0) return uploadedGallery;
    return (content.gallery.images || []).filter((image) => !brokenImages[image]);
  }, [uploadedImages.gallery, content.gallery.images, brokenImages]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [inquiryState, setInquiryState] = useState<"idle" | "sent" | "unavailable">("idle");
  const whatsappNumber = content.footer.whatsappNumber?.replace(/\D/g, "") || "";
  const contactEmail = content.footer.email?.trim() || "cinento.tv@gmail.com";

  useEffect(() => {
    if (initialData) return;
    let isActive = true;
    fetch("/api/content/homepage", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!isActive) return;
        setTheme(siteTheme(data?.theme));
        setSharedFooter(footerShared({ ...data?.footerShared, officialAddress: data?.footerShared?.officialAddress || data?.en?.footer?.location || "" }));
        setSliderSettings(heroSliderSettings(data?.heroSlider));
        const selected = selectHomepageContent(data, lang);
        setShowEnglishProjectDetails(selected.needsTranslation);
        setDynamicContent(selected.content);
      })
      .catch(() => {
        if (isActive) { setDynamicContent(null); setShowEnglishProjectDetails(false); setTheme(DEFAULT_SITE_THEME); }
      });
    return () => {
      isActive = false;
    };
  }, [lang, initialData]);

  useEffect(() => {
    let isActive = true;
    if (initialImages) return;
    fetch("/api/admin/images", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!isActive) return;
        if (data?.success && data.images) {
          setUploadedImages({
            hero: Array.isArray(data.images.hero) ? data.images.hero : [],
            gallery: Array.isArray(data.images.gallery) ? data.images.gallery : [],
            projects: Array.isArray(data.images.projects) ? data.images.projects : [],
            active: { hero: data.active?.hero || "", gallery: data.active?.gallery || "", projects: data.active?.projects || "" },
          });
        }
      })
      .catch(() => {
        if (isActive) setUploadedImages({ hero: [], gallery: [], projects: [], active: { hero: "", gallery: "", projects: "" } });
      });
    return () => {
      isActive = false;
    };
  }, [initialImages]);

  useEffect(() => {
    if (initialPrograms) return;
    const controller = new AbortController();
    fetch("/api/programs", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (Array.isArray(data?.programs)) {
          setFeaturedPrograms(data.programs.filter((program: FeaturedProgram) =>
            typeof program.id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(program.id)
          ).slice(0, 6));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [initialPrograms]);

  const mailBody = useMemo(() => {
    return `${content.contact.title}\n\n${content.contact.namePlaceholder}: ${name}\n${content.contact.emailPlaceholder}: ${email}\n\n${message}`;
  }, [content, name, email, message]);

  function handleImageError(src: string) {
    setBrokenImages((current) => ({ ...current, [src]: true }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      alert(ui[lang].required);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      alert(ui[lang].invalidEmail);
      return;
    }
    if (message.trim().length < 20) {
      alert(ui[lang].short);
      return;
    }
    setSubmitting(true);
    setInquiryState("idle");
    try {
      const response = await fetch("/api/project-inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, message, language: lang, website: "" }) });
      if (!response.ok) throw new Error("Inquiry could not be saved");
      setInquiryState("sent");
      setName(""); setEmail(""); setMessage("");
    } catch {
      setInquiryState("unavailable");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main lang={lang} dir={isRtl(lang) ? "rtl" : "ltr"} className="site-theme min-h-screen text-white" style={{ "--site-background": theme.background, "--site-surface": theme.surface, "--site-accent": theme.accent } as CSSProperties}>
      <SiteHeader brand={content.brand} initialContent={initialData} />

      <section id="home" className="relative isolate overflow-hidden border-b border-white/5 bg-[radial-gradient(ellipse_at_78%_25%,rgba(166,120,43,.15),transparent_42%)]">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,transparent_49.9%,rgba(212,175,55,.07)_50%,transparent_50.1%)]" />
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center md:py-28 lg:gap-20">
        <div className="flex flex-col justify-center">
          <div className="mb-7 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.35em] text-[var(--site-accent)]"><span className="h-px w-10 bg-[var(--site-accent)]" />{content.hero.eyebrow}</div>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-tight md:text-6xl lg:text-7xl">{content.hero.title}</h1>
          <p className="mt-7 max-w-xl border-s border-[var(--site-accent)]/60 ps-5 text-base leading-8 text-neutral-300">{content.hero.description}</p>

          <div className="mt-8 flex flex-wrap gap-4">
            {(currentSlide?.primaryCtaVisible ?? content.hero.primaryCtaVisible) !== false && <a href={primaryHeroLink.href} target={primaryHeroLink.external ? "_blank" : undefined} rel={primaryHeroLink.external ? "noopener noreferrer" : undefined} className="inline-flex items-center gap-2 rounded-xl bg-[var(--site-accent)] px-6 py-3 font-semibold text-black transition hover:opacity-90">
              {primaryHeroIcon !== "none" && <span aria-hidden="true">{HERO_ICON_SYMBOL[primaryHeroIcon]}</span>}{currentSlide?.primaryCta?.trim() || content.hero.primaryCta}
            </a>}
            {(currentSlide?.secondaryCtaVisible ?? content.hero.secondaryCtaVisible) !== false && <a href={secondaryHeroLink.href} target={secondaryHeroLink.external ? "_blank" : undefined} rel={secondaryHeroLink.external ? "noopener noreferrer" : undefined} className="inline-flex items-center gap-2 rounded-xl border border-[var(--site-accent)] px-6 py-3 font-semibold text-[var(--site-accent)] transition hover:bg-[var(--site-accent)] hover:text-black">
              {secondaryHeroIcon !== "none" && <span aria-hidden="true">{HERO_ICON_SYMBOL[secondaryHeroIcon]}</span>}{currentSlide?.secondaryCta?.trim() || content.hero.secondaryCta}
            </a>}
          </div>
        </div>

        <div className="flex items-center">
          <div className="relative w-full border border-[var(--site-accent)]/30 site-surface p-2 shadow-[0_35px_100px_rgba(0,0,0,.65)] sm:p-3">
            <div className="relative min-h-[430px] overflow-hidden site-hero-visual p-8 sm:min-h-[520px]">
              {displayHeroImage && (
                <>
                  <div key={displayHeroImage + (currentSlide?.id ?? "fallback")} className={`site-hero-enter ${sliderSettings.transition === "slide" ? "site-hero-slide" : ""}`} style={{ animationDuration: `${sliderSettings.transitionMs}ms` }}><Image src={displayHeroImage} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" unoptimized={displayHeroImage.startsWith("https://")} onError={() => handleImageError(displayHeroImage)} className="object-cover opacity-65" /></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                </>
              )}
              <div className="relative z-10 flex min-h-[366px] flex-col justify-between sm:min-h-[456px]" onMouseEnter={() => setSlideInteraction(true)} onMouseLeave={() => setSlideInteraction(false)} onFocusCapture={() => setSlideInteraction(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSlideInteraction(false); }}>
                <div className="flex items-start justify-between gap-4 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--site-accent)]"><span>{currentSlide?.title || content.hero.cardTitle}</span><span aria-hidden="true">✦</span></div>
                <div>
                  <div className="max-w-sm border-t border-white/40 pt-5 text-2xl font-semibold leading-snug text-white sm:text-3xl">{currentSlide?.subtitle || content.hero.cardSubtitle}</div>
                  {heroSlides.length > 1 && <div className="mt-5 flex items-center gap-2 text-sm text-white" role="group" aria-label={content.hero.title}>
                    <button type="button" aria-label={ui[lang].previousSlide} onClick={() => setActiveSlideIndex(index => (index - 1 + heroSlides.length) % heroSlides.length)} className="grid min-h-10 min-w-10 place-items-center border border-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-accent)]">‹</button>
                    <span className="px-2 tabular-nums" aria-live="off"><bdi dir="ltr">{activeSlideIndex % heroSlides.length + 1} / {heroSlides.length}</bdi></span>
                    <button type="button" aria-label={ui[lang].nextSlide} onClick={() => setActiveSlideIndex(index => (index + 1) % heroSlides.length)} className="grid min-h-10 min-w-10 place-items-center border border-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-accent)]">›</button>
                    {sliderSettings.autoplay && <button type="button" aria-label={slidesPaused ? ui[lang].playSlides : ui[lang].pauseSlides} aria-pressed={slidesPaused} onClick={() => setSlidesPaused(value => !value)} className="grid min-h-10 min-w-10 place-items-center border border-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-accent)]">{slidesPaused ? "▶" : "Ⅱ"}</button>}
                  </div>}
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="mb-6 text-2xl font-semibold text-[var(--site-accent)]">{content.whatWeDo.title}</h2>
        <div className={`grid gap-6 ${content.whatWeDo.items.length === 1 ? "grid-cols-1" : content.whatWeDo.items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
          {content.whatWeDo.items.map((item, index) => (
            <div key={`${index}-${item}`} className="rounded-2xl border border-[var(--site-accent)]/15 site-surface p-6 text-white shadow-lg transition hover:border-[var(--site-accent)]/40">
              <div className="mb-8 text-xs font-semibold tracking-[0.25em] text-[var(--site-accent)]">{String(index + 1).padStart(2, "0")}</div>
              <div className={`border-t border-white/10 pt-5 text-lg font-medium leading-7 ${content.whatWeDo.items.length === 1 ? "max-w-4xl" : ""}`}>{item}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/5 site-band py-20" aria-labelledby="services-title">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 max-w-4xl">
            <div className="mb-4 h-px w-14 bg-[var(--site-accent)]" />
            <h2 id="services-title" className="text-3xl font-semibold md:text-4xl">{content.services.title}</h2>
            {content.services.subtitle.length > 360 ? <details className="group mt-4">
              <summary className="cursor-pointer list-none rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-accent)] [&::-webkit-details-marker]:hidden">
                <p className="line-clamp-4 whitespace-pre-line break-words text-base leading-8 text-neutral-300 group-open:line-clamp-none">{content.services.subtitle}</p>
                <span className="mt-3 inline-block text-sm font-medium text-[var(--site-accent)]"><span className="group-open:hidden">{ui[lang].readMore} +</span><span className="hidden group-open:inline">{ui[lang].readLess} −</span></span>
              </summary>
            </details> : <p className="mt-4 whitespace-pre-line break-words text-base leading-8 text-neutral-300">{content.services.subtitle}</p>}
          </div>
          <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
            {content.services.items.filter(item => item.title.trim() && item.status !== "archived").map((item, index, visibleServices) => (
              <article key={item.id || `${item.title}-${index}`} className="min-w-0 self-start rounded-xl border border-white/10 site-surface p-6 transition hover:border-[var(--site-accent)]/50">
                {serviceHasDistinctDetail(item) || serviceCardSummary(item).length > 240 ? <details className="group">
                  <summary className="cursor-pointer list-none rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-accent)] [&::-webkit-details-marker]:hidden">
                    <div className="mb-6 text-sm tracking-[0.15em] text-[var(--site-accent)]"><bdi dir="ltr">{String(index + 1).padStart(2, "0")} / {String(visibleServices.length).padStart(2, "0")}</bdi></div>
                    <h3 className="break-words text-xl font-semibold leading-7">{item.title}</h3><p className="mt-4 line-clamp-4 whitespace-pre-line break-words text-base leading-7 text-neutral-300 group-open:line-clamp-none">{serviceCardSummary(item)}</p>
                    <span className="mt-5 inline-block text-sm font-medium text-[var(--site-accent)]"><span className="group-open:hidden">{ui[lang].serviceDetails} +</span><span className="hidden group-open:inline">{ui[lang].hideServiceDetails} −</span></span>
                  </summary>
                  {serviceHasDistinctDetail(item) && <p className="mt-5 border-t border-white/10 pt-5 text-base leading-7 whitespace-pre-line break-words text-neutral-300">{serviceDetailText(item)}</p>}
                </details> : <div>
                  <div className="mb-6 text-sm tracking-[0.15em] text-[var(--site-accent)]"><bdi dir="ltr">{String(index + 1).padStart(2, "0")} / {String(visibleServices.length).padStart(2, "0")}</bdi></div>
                  <h3 className="break-words text-xl font-semibold leading-7">{item.title}</h3><p className="mt-4 whitespace-pre-line break-words text-base leading-7 text-neutral-300">{serviceCardSummary(item)}</p>
                </div>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="mb-6 text-2xl font-semibold text-[var(--site-accent)]">{content.whyCinento.title}</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {content.whyCinento.items.map((item) => (
            <div key={item} className="rounded-2xl border border-white/10 site-surface p-6 text-neutral-200">{item}</div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/5 site-band py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div><div className="mb-4 h-px w-14 bg-[var(--site-accent)]" /><h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{content.ecosystem.title}</h2><p className="mt-4 max-w-3xl leading-8 text-neutral-400">{content.ecosystem.subtitle}</p></div>
            <a href={`/${lang}/platforms`} className="inline-flex min-h-11 items-center gap-3 border-b border-[var(--site-accent)] pb-2 text-sm font-semibold text-[var(--site-accent)] transition hover:text-white">{ui[lang].all}<span aria-hidden="true">↗</span></a>
          </div>
          {featuredPrograms.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredPrograms.map((program, index) => (
                <a key={program.id} href={`/${lang}/platforms/${program.id}`} className="group overflow-hidden border border-white/10 site-surface transition hover:border-[var(--site-accent)]/60 hover:bg-[#191919]">
                  <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#2d2b27,#101010_70%)]">
                    {program.cover_url && !brokenImages[program.cover_url] && <Image src={program.cover_url} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" unoptimized={program.cover_url.startsWith("https://")} onError={() => handleImageError(program.cover_url!)} className="object-cover opacity-80 transition duration-500 group-hover:scale-105" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-transparent to-black/10" />
                    {(!program.cover_url || brokenImages[program.cover_url]) && (program.icon_url && !brokenImages[program.icon_url] ? <Image src={program.icon_url} alt="" width={64} height={64} unoptimized={program.icon_url.startsWith("https://")} onError={() => handleImageError(program.icon_url!)} className="relative z-10 h-16 w-16 object-contain drop-shadow-xl" /> : <span className="relative z-10 border border-[var(--site-accent)]/60 bg-black/60 px-4 py-3 text-xl font-semibold text-[var(--site-accent)]">{program.mark}</span>)}
                  </div>
                  <div className="p-6"><div className="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[var(--site-accent)]"><span>{programCategories[program.category]?.[lang] ?? program.category}</span><span>{String(index + 1).padStart(2, "0")}</span></div><h3 className="text-xl font-semibold text-white">{program.name}</h3><p className="mt-3 min-h-20 text-sm leading-7 text-neutral-400">{program.copy?.[lang]?.description || ui[lang].translation}</p><div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-sm font-medium text-[var(--site-accent)]"><span>{ui[lang].profile}</span><span aria-hidden="true" className="transition group-hover:translate-x-1">↗</span></div></div>
                </a>
              ))}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">{content.platforms.map((item) => <div key={item.title} className="border border-[var(--site-accent)]/15 site-surface p-6"><h3 className="mb-3 text-lg font-semibold text-white">{item.title}</h3><p className="text-sm leading-7 text-neutral-400">{item.description}</p></div>)}</div>
          )}
        </div>
      </section>

      {content.featuredProjects.items.some(item => item.title.trim()) && (
        <section className="mx-auto max-w-7xl px-6 py-20" aria-labelledby="projects-title">
          <div className="mb-10 max-w-3xl"><div className="mb-4 h-px w-14 bg-[var(--site-accent)]" /><h2 id="projects-title" className="text-3xl font-semibold md:text-4xl">{content.featuredProjects.title}</h2><p className="mt-4 leading-8 text-neutral-400">{content.featuredProjects.subtitle}</p>{showEnglishProjectDetails && <p className="mt-3 text-sm text-[var(--site-accent)]">{ui[lang].translation}</p>}</div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {content.featuredProjects.items.filter(item => item.title.trim()).map((item, index) => {
              const rawImage = item.image?.trim() || "";
              const image = rawImage.startsWith("/") && !rawImage.startsWith("//") || /^https:\/\/[^\s]+$/i.test(rawImage) ? rawImage : "";
              return <article key={`${item.title}-${index}`} className="overflow-hidden border border-white/10 site-surface">
                <div className="relative h-56 bg-[radial-gradient(circle_at_60%_25%,#373022,#111_70%)]">
                  {image && !brokenImages[image] ? <Image src={image} alt={item.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" unoptimized={image.startsWith("https://")} onError={() => handleImageError(image)} className="object-cover" /> : <div className="flex h-full items-center justify-center text-4xl tracking-[0.3em] text-[var(--site-accent)]/45">CINENTO</div>}
                </div>
                <div className="p-6"><div className="mb-3 text-xs uppercase tracking-[0.18em] text-[var(--site-accent)]">{item.status}</div><h3 className="text-xl font-semibold">{item.title}</h3>{item.role && <p className="mt-3 text-sm text-[var(--site-accent)]">{item.role}</p>}<p className="mt-4 text-sm leading-7 text-neutral-400">{item.description}</p></div>
              </article>;
            })}
          </div>
        </section>
      )}

      <section id="gallery" className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="mb-4 text-2xl font-semibold text-[var(--site-accent)]">{content.gallery.title || ui[lang].gallery}</h2>
        <p className="mb-8 max-w-4xl text-neutral-400 leading-8">{content.gallery.subtitle}</p>
        {activeGalleryImages.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {activeGalleryImages.map((image, index) => {
              const label = content.gallery.items[index] || `Gallery ${index + 1}`;
              return (
                <div key={`${image}-${index}`} className="group overflow-hidden rounded-2xl border border-white/10 site-surface shadow-lg">
                  <div className="relative h-56 w-full overflow-hidden">
                    <Image src={image} alt={label} fill sizes="(min-width: 768px) 33vw, 100vw" unoptimized={image.startsWith("https://")} onError={() => handleImageError(image)} className="object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5"><span className="text-sm font-medium text-neutral-100">{label}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {content.gallery.items.map((item) => (
              <div key={item} className="flex h-48 items-end rounded-2xl border border-white/10 bg-gradient-to-br from-[#1a1a1a] via-[#101010] to-[#050505] p-5 shadow-lg">
                <span className="text-sm font-medium text-neutral-200">{item}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="journal" className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="mb-6 text-2xl font-semibold text-[var(--site-accent)]">{content.journalSection.title}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {content.journal.map((item) => (
            <div key={item.title} className="rounded-2xl border border-[var(--site-accent)]/15 site-surface p-6 shadow-lg">
              <div className="mb-3 text-lg font-medium leading-7 text-white">{item.title}</div>
              <div className="text-sm leading-7 text-neutral-400">{item.description}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/5 site-band py-20" aria-labelledby="process-title">
        <div className="mx-auto max-w-7xl px-6"><div className="mb-10 max-w-3xl"><div className="mb-4 h-px w-14 bg-[var(--site-accent)]" /><h2 id="process-title" className="text-3xl font-semibold md:text-4xl">{content.process.title}</h2><p className="mt-4 leading-8 text-neutral-400">{content.process.subtitle}</p></div>
          <div className="grid gap-5 md:grid-cols-3">{content.process.steps.filter(step => step.title.trim()).map((step, index) => <div key={`${step.title}-${index}`} className="border-t border-[var(--site-accent)]/60 pt-6"><div className="mb-7 text-4xl font-light text-[var(--site-accent)]/60">{String(index + 1).padStart(2, "0")}</div><h3 className="text-xl font-semibold">{step.title}</h3><p className="mt-3 text-sm leading-7 text-neutral-400">{step.description}</p></div>)}</div>
          <a href="#contact" className="mt-10 inline-flex rounded-xl bg-[var(--site-accent)] px-6 py-3 font-semibold text-black transition hover:opacity-90">{content.hero.primaryCtaHref === "#contact" ? content.hero.primaryCta : content.contact.title}</a>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-4xl px-6 py-16">
        <div className="rounded-3xl border border-[var(--site-accent)]/20 site-surface p-8 shadow-2xl md:p-10">
          <h2 className="mb-3 text-3xl font-bold text-[var(--site-accent)]">{content.contact.title}</h2>
          <p className="mb-8 text-neutral-400 leading-8">{content.contact.subtitle}</p>
          {advisor}
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block" htmlFor="project-name">{content.contact.namePlaceholder}</label>
            <input id="project-name" name="name" required autoComplete="name" minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder={content.contact.namePlaceholder} style={{ backgroundColor: theme.surface, color: "#fff" }} className="w-full rounded-xl border border-[var(--site-accent)]/20 px-4 py-3 placeholder-neutral-500 outline-none transition focus:border-[var(--site-accent)] focus:ring-1 focus:ring-[var(--site-accent)]" />
            <label className="block" htmlFor="project-email">{content.contact.emailPlaceholder}</label>
            <input id="project-email" name="email" type="email" required autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={content.contact.emailPlaceholder} style={{ backgroundColor: theme.surface, color: "#fff" }} className="w-full rounded-xl border border-[var(--site-accent)]/20 px-4 py-3 placeholder-neutral-500 outline-none transition focus:border-[var(--site-accent)] focus:ring-1 focus:ring-[var(--site-accent)]" />
            <label className="block" htmlFor="project-message">{content.contact.messagePlaceholder}</label>
            <textarea id="project-message" name="message" required minLength={20} maxLength={4000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={content.contact.messagePlaceholder} style={{ backgroundColor: theme.surface, color: "#fff" }} className="h-36 w-full rounded-xl border border-[var(--site-accent)]/20 px-4 py-3 placeholder-neutral-500 outline-none transition focus:border-[var(--site-accent)] focus:ring-1 focus:ring-[var(--site-accent)]" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
            <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[var(--site-accent)] py-3 font-semibold text-black transition hover:opacity-90 disabled:opacity-60">{submitting ? ui[lang].sending : lang === "en" && (content.contact.buttonLabel === "Prepare message" || content.contact.buttonLabel === "Submit Project") ? "Send project inquiry" : lang === "tr" && content.contact.buttonLabel === "Mesaj hazırla" ? "Proje talebini gönder" : content.contact.buttonLabel}</button>
            <div role="status" aria-live="polite" className="text-sm text-neutral-300">{inquiryState === "sent" ? ui[lang].sent : inquiryState === "unavailable" ? ui[lang].unavailable : ui[lang].privacy}</div>
            {inquiryState === "unavailable" && <a href={`mailto:${contactEmail}?subject=${encodeURIComponent(content.contact.title)}&body=${encodeURIComponent(mailBody)}`} className="inline-block border-b border-[var(--site-accent)] pb-1 text-sm text-[var(--site-accent)]">{ui[lang].email}</a>}
          </form>
        </div>
      </section>

      {sharedFooter.enabled ? <ManagedFooter settings={sharedFooter} copy={content.footer} brand={content.brand} whatsappLabel={content.contact.whatsappLabel} locale={lang} /> : <footer lang={lang} dir={isRtl(lang) ? "rtl" : "ltr"} className="border-t border-white/10 site-band">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
          <div>
            <div className="mb-3 text-lg font-bold text-white">{content.brand}</div>
            <div className="text-sm leading-7 text-neutral-400">{content.footer.brandLine}</div>
          </div>
          <div>
            <div className="mb-3 font-semibold text-white">{content.footer.contactTitle}</div>
            <div className="space-y-2 text-sm text-neutral-400">
              <div className="whitespace-pre-line"><bdi dir="auto">{sharedFooter.officialAddress || "Istanbul, Turkey"}</bdi></div>
              <a href={`mailto:${contactEmail}`} className="block hover:text-[var(--site-accent)]">{contactEmail}</a>
              {footerHref("whatsapp", whatsappNumber) && <a href={footerHref("whatsapp", whatsappNumber)!} target="_blank" className="block hover:text-[var(--site-accent)]" rel="noreferrer">{content.footer.whatsappText?.trim() || content.contact.whatsappLabel}</a>}
            </div>
          </div>
          <div>
            <div className="mb-3 font-semibold text-white">{content.footer.followTitle}</div>
            <div className="space-y-2 text-sm text-neutral-400">
              <a href={content.footer.social?.instagram || "https://instagram.com/cinento"} target="_blank" rel="noopener noreferrer" className="block hover:text-[var(--site-accent)]">Instagram</a>
              <a href={content.footer.social?.linkedin || "https://linkedin.com/company/cinento"} target="_blank" rel="noopener noreferrer" className="block hover:text-[var(--site-accent)]">LinkedIn</a>
              <a href={content.footer.social?.website || "https://cinento.net"} target="_blank" rel="noopener noreferrer" className="block hover:text-[var(--site-accent)]">Website</a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-neutral-500">{content.footer.rights}</div>
      </footer>}
    </main>
  );
}



