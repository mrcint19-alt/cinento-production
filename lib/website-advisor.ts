// WP-03.1: deterministic, local-only project guidance. No model or persistence.
export const advisorLocales = ["en","tr","fa","ar"] as const;
export type AdvisorLocale = typeof advisorLocales[number];
export const purposes = ["story","pitch","production","talent","other"] as const;
export const stages = ["idea","development","ready","unsure"] as const;
export const markets = ["turkiye","europe","gcc","other","unsure"] as const;
export type AdvisorInput = {purpose:typeof purposes[number];stage:typeof stages[number];market:typeof markets[number];language:AdvisorLocale};
export const languageNames = {en:"English",tr:"Türkçe",fa:"فارسی",ar:"العربية"};
type Copy = {
 title:string; notice:string; purpose:string; stage:string; market:string; language:string; choose:string;
 purposeLabels:readonly string[]; stageLabels:readonly string[]; marketLabels:readonly string[];
 generate:string; reset:string; recommendation:string; draft:string; next:string; copy:string; copied:string; copyFailed:string;
 serviceLabels:readonly string[]; recommendations:readonly string[]; preparation:readonly string[];
};
export const advisorCopy:Record<AdvisorLocale,Copy> = {
 en:{
 title:"Project advisor · Preview",notice:"Guided rules, not live AI. Use sample choices only. Nothing is saved, sent or added to CRM.",
 purpose:"What do you need?",stage:"Project stage",market:"Target market",language:"Preferred contact language",choose:"Select…",
 purposeLabels:["Story / screenplay development","Pitch / investor materials","Production / international co-production","Talent / casting or training inquiry","Other / not sure"],
 stageLabels:["Idea / concept","In development","Ready for partner review","Not sure"],marketLabels:["Türkiye","Europe","Gulf countries","Other market","Not decided"],
 generate:"Prepare a project brief",reset:"Reset",recommendation:"Suggested path",draft:"Draft project brief (not submitted)",next:"Review the draft before using the existing project inquiry form. Availability and scope require human confirmation.",
 copy:"Copy draft",copied:"Draft copied.",copyFailed:"Copy unavailable; select and copy the draft manually.",
 serviceLabels:["Story & screenplay development","Pitch & investor materials","Production & co-production strategy","Manual review: talent / training inquiry","Manual review: clarify your needs"],
 recommendations:["Develop the concept, characters and screenplay structure.","Prepare a project dossier and pitch materials for review.","Discuss production scope, possible partners and international positioning.","Ask the CINENTO team to confirm casting or training options.","Ask the CINENTO team to identify a suitable service."],
 preparation:["Prepare a short concept or logline.","Prepare the current synopsis, draft and outstanding needs.","Prepare an available project dossier and proposed collaboration scope.","Describe the project's current status for review."]
 },
 tr:{
 title:"Proje danışmanı · Ön izleme",notice:"Kural tabanlı rehber, canlı yapay zekâ değil. Yalnızca örnek seçimler yapın. Kayıt, gönderim veya CRM aktarımı yoktur.",
 purpose:"Neye ihtiyacınız var?",stage:"Proje aşaması",market:"Hedef pazar",language:"Tercih edilen iletişim dili",choose:"Seçin…",
 purposeLabels:["Hikâye / senaryo geliştirme","Pitch / yatırımcı sunumu","Yapım / uluslararası ortak yapım","Oyuncu seçimi veya eğitim talebi","Diğer / emin değilim"],
 stageLabels:["Fikir / konsept","Geliştirme aşamasında","Ortak incelemesine hazır","Emin değilim"],marketLabels:["Türkiye","Avrupa","Körfez ülkeleri","Diğer pazar","Belirlenmedi"],
 generate:"Proje özeti hazırla",reset:"Sıfırla",recommendation:"Önerilen yol",draft:"Proje özeti taslağı (gönderilmedi)",next:"Mevcut proje başvuru formunu kullanmadan önce taslağı inceleyin. Uygunluk ve kapsam ekip onayı gerektirir.",
 copy:"Taslağı kopyala",copied:"Taslak kopyalandı.",copyFailed:"Kopyalama kullanılamıyor; metni seçerek kopyalayın.",
 serviceLabels:["Hikâye ve senaryo geliştirme","Pitch ve yatırımcı materyalleri","Yapım ve ortak yapım stratejisi","Ekip incelemesi: oyuncu / eğitim talebi","Ekip incelemesi: ihtiyacınızı netleştirin"],
 recommendations:["Konsepti, karakterleri ve senaryo yapısını geliştirin.","İnceleme için proje dosyası ve sunum materyalleri hazırlayın.","Yapım kapsamını, olası ortakları ve uluslararası konumlandırmayı görüşün.","Oyuncu seçimi veya eğitim seçeneklerini CINENTO ekibine teyit ettirin.","Uygun hizmeti belirlemek için CINENTO ekibine danışın."],
 preparation:["Kısa bir konsept veya logline hazırlayın.","Mevcut sinopsis, taslak ve ihtiyaçları hazırlayın.","Mevcut proje dosyası ve önerilen iş birliği kapsamını hazırlayın.","İnceleme için projenin mevcut durumunu açıklayın."]
 },
 fa:{
 title:"مشاور پروژه · پیش‌نمایش",notice:"راهنمای قاعده‌محور، نه هوش مصنوعی زنده. فقط گزینه‌های نمونه را انتخاب کنید. هیچ داده‌ای ذخیره، ارسال یا وارد CRM نمی‌شود.",
 purpose:"چه خدمتی نیاز دارید؟",stage:"مرحله پروژه",market:"بازار هدف",language:"زبان ترجیحی ارتباط",choose:"انتخاب کنید…",
 purposeLabels:["توسعه داستان و فیلمنامه","پرونده معرفی و جذب سرمایه‌گذار","تولید و تولید مشترک بین‌المللی","درخواست انتخاب بازیگر یا آموزش","سایر موارد / مطمئن نیستم"],
 stageLabels:["ایده و طرح اولیه","در حال توسعه","آماده بررسی شریک همکاری","نامشخص"],marketLabels:["ترکیه","اروپا","کشورهای خلیج فارس","بازار دیگر","هنوز مشخص نیست"],
 generate:"تهیه خلاصه درخواست پروژه",reset:"بازنشانی",recommendation:"مسیر پیشنهادی",draft:"پیش‌نویس درخواست (ارسال نشده)",next:"پیش از استفاده از فرم فعلی درخواست پروژه، پیش‌نویس را بررسی کنید. امکان ارائه خدمت و دامنه آن نیازمند تأیید تیم است.",
 copy:"کپی پیش‌نویس",copied:"پیش‌نویس کپی شد.",copyFailed:"کپی خودکار ممکن نیست؛ متن را انتخاب و دستی کپی کنید.",
 serviceLabels:["توسعه داستان و فیلمنامه","پرونده معرفی و سرمایه‌گذاری","راهبرد تولید و مشارکت","بررسی انسانی: درخواست بازیگر یا آموزش","بررسی انسانی: تعیین نیاز"],
 recommendations:["ایده، شخصیت‌ها و ساختار فیلمنامه را توسعه دهید.","پرونده پروژه و مواد ارائه به سرمایه‌گذار را برای بررسی آماده کنید.","درباره دامنه تولید، شرکای احتمالی و موقعیت بین‌المللی گفت‌وگو کنید.","امکان انتخاب بازیگر یا آموزش را از تیم CINENTO استعلام کنید.","برای تعیین خدمت مناسب با تیم CINENTO مشورت کنید."],
 preparation:["یک خلاصه ایده یا لاگ‌لاین آماده کنید.","خلاصه داستان، پیش‌نویس و نیازهای باقی‌مانده را آماده کنید.","پرونده موجود پروژه و دامنه همکاری پیشنهادی را آماده کنید.","وضعیت فعلی پروژه را برای بررسی مشخص کنید."]
 },
 ar:{
 title:"مستشار المشروع · معاينة",notice:"إرشاد قائم على القواعد وليس ذكاءً اصطناعياً حياً. استخدم خيارات تجريبية فقط. لا حفظ أو إرسال أو نقل إلى CRM.",
 purpose:"ما الخدمة التي تحتاجها؟",stage:"مرحلة المشروع",market:"السوق المستهدف",language:"لغة التواصل المفضلة",choose:"اختر…",
 purposeLabels:["تطوير القصة والسيناريو","ملف العرض ومواد المستثمرين","الإنتاج والإنتاج المشترك الدولي","استفسار عن اختيار الممثلين أو التدريب","أخرى / غير متأكد"],
 stageLabels:["فكرة أولية","قيد التطوير","جاهز لمراجعة الشركاء","غير محدد"],marketLabels:["تركيا","أوروبا","دول الخليج","سوق آخر","غير محدد"],
 generate:"إعداد موجز المشروع",reset:"إعادة تعيين",recommendation:"المسار المقترح",draft:"مسودة طلب المشروع (لم ترسل)",next:"راجع المسودة قبل استخدام نموذج طلب المشروع الحالي. يتطلب التوفر والنطاق تأكيد الفريق.",
 copy:"نسخ المسودة",copied:"تم نسخ المسودة.",copyFailed:"النسخ غير متاح؛ حدد النص وانسخه يدوياً.",
 serviceLabels:["تطوير القصة والسيناريو","ملف المشروع وعرض المستثمرين","استراتيجية الإنتاج المشترك","مراجعة الفريق: اختيار الممثلين أو التدريب","مراجعة الفريق: تحديد الاحتياج"],
 recommendations:["طوّر الفكرة والشخصيات وبنية السيناريو.","جهّز ملف المشروع ومواد العرض للمراجعة.","ناقش نطاق الإنتاج والشركاء المحتملين والتموضع الدولي.","اطلب من فريق CINENTO تأكيد خيارات اختيار الممثلين أو التدريب.","استشر فريق CINENTO لتحديد الخدمة المناسبة."],
 preparation:["جهّز فكرة مختصرة أو جملة تعريفية.","جهّز الملخص الحالي والمسودة والاحتياجات المتبقية.","جهّز ملف المشروع المتاح ونطاق التعاون المقترح.","حدد الوضع الحالي للمشروع للمراجعة."]
 }
};
export function advisorEnabled(env: string|undefined, nodeEnv: string|undefined, local: string|undefined) {
 return env==="preview" || (nodeEnv==="development" && local==="1" && !env);
}
export function buildAdvisorBrief(locale:AdvisorLocale,input:AdvisorInput) {
 const p=purposes.indexOf(input.purpose),s=stages.indexOf(input.stage),m=markets.indexOf(input.market);
 if(p<0||s<0||m<0||!advisorLocales.includes(input.language)||!advisorLocales.includes(locale)) return null;
 const t=advisorCopy[locale];
 const service=t.serviceLabels[p],recommendation=t.recommendations[p],preparation=t.preparation[s];
 const draft=[t.purpose+": "+t.purposeLabels[p],t.stage+": "+t.stageLabels[s],t.market+": "+t.marketLabels[m],t.language+": "+languageNames[input.language],t.recommendation+": "+service,recommendation,preparation].join("\n");
 return {service,recommendation,preparation,draft,manualReview:p>=3};
}
