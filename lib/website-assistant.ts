// WP-03.2: preview-only conversational guidance. No network, AI provider, conversation storage or CRM.
import {advisorCopy,advisorLocales,type AdvisorLocale} from "./website-advisor";
export const assistantSettingsKey="cinento.preview.assistant.settings.v1";
export const topics=["story","pitch","production","talent","platforms"] as const;
export type Topic=typeof topics[number];
export type AssistantSettings={enabled:boolean;side:"left"|"right";color:"gold"|"blue"|"light";icon:"chat"|"spark";labels:Record<AdvisorLocale,{button:string;welcome:string}>;topics:Topic[]};
export const palette={gold:{background:"#f5c518",foreground:"#141414"},blue:{background:"#8ec5ff",foreground:"#102033"},light:{background:"#f5f5f5",foreground:"#171717"}};
type Copy={button:string;welcome:string;title:string;notice:string;prompt:string;send:string;close:string;reset:string;unknown:string;multiple:string;pricing:string;contact:string;contactLink:string;advisorLink:string;platformLink:string;platformReply:string;next:string;stagePrompt:string;stages:readonly string[];settings:string;local:string;enabled:string;side:string;left:string;right:string;color:string;colors:readonly string[];icon:string;icons:readonly string[];buttonLabel:string;welcomeLabel:string;available:string;save:string;saved:string;failed:string;defaults:string;preview:string;max:string;greeting:string};
export const assistantCopy:Record<AdvisorLocale,Copy>={
 en:{button:"How can I help?",welcome:"Hello! Welcome to CINENTO. How can I help with your project?",title:"CINENTO project assistant",notice:"Preview · rule-based guidance, not live AI. Do not enter personal or confidential data. Chat is not saved or sent.",prompt:"Type your question…",send:"Send",close:"Close",reset:"Start over",unknown:"I can help with CINENTO's film and media services. Please choose a topic below or ask about your project. Other requests need human review.",multiple:"Your question relates to several areas. Which should we discuss first?",pricing:"Prices, funding, availability and contracts are not confirmed by this preview. Please ask the CINENTO team for a project-specific review.",contact:"You can review the existing project inquiry form. This chat does not send any request.",contactLink:"Existing project inquiry form",advisorLink:"Prepare a project brief",platformLink:"Explore products & platforms",platformReply:"CINENTO lists its digital products and platforms on the existing catalog. Explore the product profiles and ask the team to confirm access or availability.",next:"The CINENTO team must confirm scope and availability.",stagePrompt:"What stage is your project at?",stages:["Idea / concept","In development","Ready for review","Not sure"],settings:"Website assistant settings",local:"Preview only · settings are saved in this browser, not published for all visitors. Conversations are never stored.",enabled:"Show assistant",side:"Position",left:"Left",right:"Right",color:"Button color",colors:["Gold","Blue","Light"],icon:"Button icon",icons:["Chat","Sparkle"],buttonLabel:"Button text",welcomeLabel:"Welcome message",available:"Enabled guidance topics",save:"Apply in this browser",saved:"Settings saved in this browser.",failed:"Settings could not be saved. Check browser storage.",defaults:"Restore defaults",preview:"Open website preview",max:"This preview conversation is full. Start over to continue.",greeting:"Hello! What can I help you with at CINENTO?"},
 tr:{button:"Nasıl yardımcı olabilirim?",welcome:"Merhaba! CINENTO'ya hoş geldiniz. Projeniz için nasıl yardımcı olabilirim?",title:"CINENTO proje danışmanı",notice:"Ön izleme · kural tabanlı rehber; canlı yapay zekâ değil. Kişisel veya gizli veri girmeyin. Sohbet kaydedilmez veya gönderilmez.",prompt:"Sorunuzu yazın…",send:"Gönder",close:"Kapat",reset:"Yeniden başla",unknown:"CINENTO'nun film ve medya hizmetlerinde yardımcı olabilirim. Aşağıdan bir konu seçin veya projenizi sorun. Diğer talepler ekip incelemesi gerektirir.",multiple:"Sorunuz birkaç alanı kapsıyor. Önce hangisini görüşelim?",pricing:"Fiyat, finansman, uygunluk ve sözleşmeler bu ön izlemede doğrulanmaz. Projeye özel inceleme için CINENTO ekibine danışın.",contact:"Mevcut proje başvuru formunu inceleyebilirsiniz. Bu sohbet talep göndermez.",contactLink:"Mevcut proje başvuru formu",advisorLink:"Proje özeti hazırla",platformLink:"Ürün ve platformları incele",platformReply:"CINENTO dijital ürün ve platformlarını mevcut katalogda listeler. Profilleri inceleyin; erişim ve uygunluk için ekibe danışın.",next:"Kapsam ve uygunluk CINENTO ekibi tarafından teyit edilmelidir.",stagePrompt:"Projeniz hangi aşamada?",stages:["Fikir / konsept","Geliştirme aşamasında","İncelemeye hazır","Emin değilim"],settings:"Web sitesi danışman ayarları",local:"Yalnızca ön izleme · ayarlar bu tarayıcıda saklanır; tüm ziyaretçiler için yayınlanmaz. Sohbet saklanmaz.",enabled:"Danışmanı göster",side:"Konum",left:"Sol",right:"Sağ",color:"Düğme rengi",colors:["Altın","Mavi","Açık"],icon:"Düğme simgesi",icons:["Sohbet","Yıldız"],buttonLabel:"Düğme metni",welcomeLabel:"Karşılama mesajı",available:"Etkin rehberlik konuları",save:"Bu tarayıcıda uygula",saved:"Ayarlar bu tarayıcıda kaydedildi.",failed:"Ayarlar kaydedilemedi. Tarayıcı depolamasını kontrol edin.",defaults:"Varsayılana dön",preview:"Web sitesi ön izlemesi",max:"Ön izleme sohbeti doldu. Devam etmek için yeniden başlayın.",greeting:"Merhaba! CINENTO'da size nasıl yardımcı olabilirim?"},
 fa:{button:"چه کمکی می‌توانم انجام دهم؟",welcome:"سلام، به CINENTO خوش آمدید. برای پروژه شما چه کمکی می‌توانم انجام دهم؟",title:"مشاور پروژه CINENTO",notice:"پیش‌نمایش · راهنمای قاعده‌محور، نه هوش مصنوعی زنده. اطلاعات شخصی یا محرمانه وارد نکنید. گفت‌وگو ذخیره یا ارسال نمی‌شود.",prompt:"سؤال خود را بنویسید…",send:"ارسال",close:"بستن",reset:"شروع دوباره",unknown:"می‌توانم درباره خدمات فیلم و رسانه CINENTO راهنمایی کنم. یکی از موضوعات را انتخاب کنید یا درباره پروژه بپرسید. سایر درخواست‌ها نیازمند بررسی انسانی هستند.",multiple:"سؤال شما به چند حوزه مربوط است. ابتدا کدام را بررسی کنیم؟",pricing:"قیمت، تأمین سرمایه، ظرفیت و قرارداد در این پیش‌نمایش تأیید نمی‌شوند. برای بررسی اختصاصی پروژه با تیم CINENTO مشورت کنید.",contact:"می‌توانید فرم فعلی درخواست پروژه را بررسی کنید. این گفت‌وگو هیچ درخواستی ارسال نمی‌کند.",contactLink:"فرم فعلی درخواست پروژه",advisorLink:"تهیه پیش‌نویس درخواست",platformLink:"مشاهده محصولات و پلتفرم‌ها",platformReply:"محصولات و پلتفرم‌های دیجیتال CINENTO در کاتالوگ فعلی معرفی شده‌اند. مشخصات را ببینید و امکان دسترسی یا ارائه خدمت را از تیم استعلام کنید.",next:"دامنه همکاری و امکان ارائه خدمت نیازمند تأیید تیم CINENTO است.",stagePrompt:"پروژه شما در چه مرحله‌ای است؟",stages:["ایده و طرح اولیه","در حال توسعه","آماده بررسی","نامشخص"],settings:"تنظیمات مشاور سایت",local:"فقط پیش‌نمایش · تنظیمات در همین مرورگر ذخیره می‌شوند؛ برای همه بازدیدکنندگان منتشر نمی‌شوند. گفت‌وگو ذخیره نمی‌شود.",enabled:"نمایش مشاور",side:"محل نمایش",left:"چپ",right:"راست",color:"رنگ دکمه",colors:["طلایی","آبی","روشن"],icon:"آیکون دکمه",icons:["گفت‌وگو","ستاره"],buttonLabel:"متن دکمه",welcomeLabel:"پیام خوشامدگویی",available:"موضوعات فعال راهنمایی",save:"اعمال در همین مرورگر",saved:"تنظیمات در همین مرورگر ذخیره شد.",failed:"تنظیمات ذخیره نشد. دسترسی حافظه مرورگر را بررسی کنید.",defaults:"بازگشت به پیش‌فرض",preview:"باز کردن پیش‌نمایش سایت",max:"ظرفیت گفت‌وگوی آزمایشی پر شده است. برای ادامه از ابتدا شروع کنید.",greeting:"سلام! درباره کدام خدمت CINENTO می‌توانم راهنمایی کنم؟"},
 ar:{button:"كيف يمكنني مساعدتك؟",welcome:"مرحباً بك في CINENTO. كيف يمكنني مساعدتك في مشروعك؟",title:"مستشار مشاريع CINENTO",notice:"معاينة · إرشاد قائم على القواعد وليس ذكاءً اصطناعياً حياً. لا تدخل بيانات شخصية أو سرية. لا تحفظ المحادثة ولا ترسل.",prompt:"اكتب سؤالك…",send:"إرسال",close:"إغلاق",reset:"ابدأ من جديد",unknown:"يمكنني إرشادك بشأن خدمات السينما والإعلام في CINENTO. اختر موضوعاً أو اسأل عن مشروعك. الطلبات الأخرى تحتاج مراجعة بشرية.",multiple:"يتعلق سؤالك بعدة مجالات. أيها نناقش أولاً؟",pricing:"لا تؤكد هذه المعاينة الأسعار أو التمويل أو التوفر أو العقود. اطلب من فريق CINENTO مراجعة خاصة بالمشروع.",contact:"يمكنك مراجعة نموذج طلب المشروع الحالي. لا ترسل هذه المحادثة أي طلب.",contactLink:"نموذج طلب المشروع الحالي",advisorLink:"إعداد مسودة المشروع",platformLink:"استكشف المنتجات والمنصات",platformReply:"تعرض CINENTO منتجاتها ومنصاتها الرقمية في الكتالوج الحالي. راجع الملفات واطلب من الفريق تأكيد الوصول أو التوفر.",next:"يجب أن يؤكد فريق CINENTO نطاق العمل وتوفره.",stagePrompt:"في أي مرحلة مشروعك؟",stages:["فكرة أولية","قيد التطوير","جاهز للمراجعة","غير محدد"],settings:"إعدادات مستشار الموقع",local:"للمعاينة فقط · تحفظ الإعدادات في هذا المتصفح، ولا تنشر لكل الزوار. لا تحفظ المحادثات.",enabled:"إظهار المستشار",side:"الموضع",left:"يسار",right:"يمين",color:"لون الزر",colors:["ذهبي","أزرق","فاتح"],icon:"رمز الزر",icons:["محادثة","نجمة"],buttonLabel:"نص الزر",welcomeLabel:"رسالة الترحيب",available:"موضوعات الإرشاد المفعلة",save:"تطبيق في هذا المتصفح",saved:"حفظت الإعدادات في هذا المتصفح.",failed:"تعذر حفظ الإعدادات. تحقق من تخزين المتصفح.",defaults:"استعادة الافتراضي",preview:"فتح معاينة الموقع",max:"امتلأت المحادثة التجريبية. ابدأ من جديد للمتابعة.",greeting:"مرحباً! كيف أساعدك بشأن خدمات CINENTO؟"}
};
export function defaultAssistantSettings():AssistantSettings{
 return {enabled:true,side:"left",color:"gold",icon:"chat",labels:Object.fromEntries(advisorLocales.map(l=>[l,{button:assistantCopy[l].button,welcome:assistantCopy[l].welcome}])) as AssistantSettings["labels"],topics:[...topics]};
}
export function validateSettings(raw:unknown):AssistantSettings{
 const d=defaultAssistantSettings();
 if(!raw||typeof raw!=="object")return d;
 const r=raw as Partial<AssistantSettings>;
 if(typeof r.enabled==="boolean")d.enabled=r.enabled;
 if(r.side==="left"||r.side==="right")d.side=r.side;
 if(r.color==="gold"||r.color==="blue"||r.color==="light")d.color=r.color;
 if(r.icon==="chat"||r.icon==="spark")d.icon=r.icon;
 if(Array.isArray(r.topics))d.topics=topics.filter(x=>r.topics!.includes(x));
 for(const l of advisorLocales){
  const x=r.labels?.[l];
  if(typeof x?.button==="string"&&x.button.trim())d.labels[l].button=x.button.trim().slice(0,72);
  if(typeof x?.welcome==="string"&&x.welcome.trim())d.labels[l].welcome=x.welcome.trim().slice(0,240);
 }
 return d;
}
export function parseAssistantSettings(raw:string|null){try{return validateSettings(raw?JSON.parse(raw):null);}catch{return defaultAssistantSettings();}}
export function publicLocale(path:string):AdvisorLocale|null{
 const m=path.match(/^\/(en|tr|fa|ar)(?:\/(?:about|gallery|journal|contact|platforms(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?))?\/?$/);
 return m?m[1] as AdvisorLocale:null;
}
export function topicLabel(l:AdvisorLocale,t:Topic){
 return t==="platforms"?assistantCopy[l].platformLink:advisorCopy[l].purposeLabels[topics.indexOf(t)];
}
const normalize=(s:string)=>s.toLocaleLowerCase("en").replace(/ı/g,"i").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\u064b-\u065f\u0670]/g,"").replace(/\u200c/g," ").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
const keywords:Record<Topic,string[]>={
 story:["screenplay","script","story","writing","senaryo","hikaye","فیلمنامه","داستان","سناریو","سیناریو","سيناريو","قصة","القصة"],
 pitch:["pitch","investor","dossier","investment","fundrais","yatirim","sunum","سرمایه","پرونده","پیچ دک","استثمار","مستثمر","عرض تقديمي"],
 production:["production","co-produc","co produc","film making","yapim","produksiyon","ortak yapim","تولید","ساخت فیلم","فیلم بساز","همکاری","مشارکت","تولید مشترک","فیلم مشترک","إنتاج","انتاج","الإنتاج","شراكة","تعاون"],
 talent:["casting","actor","actress","training","academy","oyuncu","egitim","akademi","بازیگر","بازیگری","آموزش","اکادمی","آکادمی","ممثل","تمثيل","تدريب","أكاديمية"],
 platforms:["platform","cinento watch","digital","software","app","dijital","uygulama","پلتفرم","نرم افزار","دیجیتال","منصة","منصات","رقمية","تطبيق"]
};
const match=(s:string,words:string[])=>words.some(w=>s.includes(normalize(w)));
export type Reply={text:string;topic:Topic|null;action?:"contact"|"advisor"|"platforms";askStage?:boolean};
export function topicReply(l:AdvisorLocale,t:Topic,enabled:Topic[]):Reply{
 const c=assistantCopy[l];
 if(!enabled.includes(t))return {text:c.unknown,topic:null};
 if(t==="platforms")return {text:c.platformReply,topic:null,action:"platforms"};
 const index=topics.indexOf(t),a=advisorCopy[l];
 return {text:a.serviceLabels[index]+": "+a.recommendations[index]+" "+c.next+(t==="talent"?"":" "+c.stagePrompt),topic:t==="talent"?null:t,action:t==="talent"?"contact":"advisor",askStage:t!=="talent"};
}
export function stageReply(l:AdvisorLocale,t:Topic|null,index:number,enabled:Topic[]):Reply{
 if(!t||!enabled.includes(t)||t==="talent"||t==="platforms"||!Number.isInteger(index)||index<0||index>3)return {text:assistantCopy[l].unknown,topic:null};
 return {text:advisorCopy[l].preparation[index]+" "+assistantCopy[l].next,topic:null,action:"advisor"};
}
export function answerQuestion(l:AdvisorLocale,raw:string,context:Topic|null,enabled:Topic[]):Reply{
 const c=assistantCopy[l],s=normalize(raw.slice(0,500));
 if(!s)return {text:c.unknown,topic:null};
 if(match(s,["price","cost","budget","quote","fee","fiyat","maliyet","ucret","bütçe","قیمت","هزینه","بودجه","تعرفه","سعر","تكلفة","ميزانية","تمويل"]))return {text:c.pricing,topic:null,action:"contact"};
 if(match(s,["contact","email","phone","request form","iletisim","e-posta","telefon","تماس","ایمیل","شماره تلفن","فرم درخواست","تواصل","بريد","هاتف","نموذج طلب"]))return {text:c.contact,topic:null,action:"contact"};
 const found=topics.filter(t=>enabled.includes(t)&&match(s,keywords[t]));
 if(found.length>1)return {text:c.multiple,topic:null};
 if(found.length===1)return topicReply(l,found[0],enabled);
 if(context&&enabled.includes(context)){
  const stageWords=[["idea","concept","fikir","ایده","طرح اولیه","فكرة"],["development","developing","gelistirme","در حال توسعه","قید التطویر","قيد التطوير"],["ready","hazir","آماده","جاهز"],["not sure","emin degil","نامشخص","مطمن نیستم","غير محدد"]];
  const i=stageWords.findIndex(words=>match(s,words));
  if(i>=0)return stageReply(l,context,i,enabled);
 }
 if(["hi","hello","hey","merhaba","selam","سلام","درود","مرحبا","السلام علیکم"].map(normalize).includes(s))return {text:c.greeting,topic:null};
 return {text:c.unknown,topic:null};
}
