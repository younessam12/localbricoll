import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Building2, CalendarCheck2, CircleDollarSign, FileCheck2, Handshake, MapPin, MessageCircle, PackageCheck, Search, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "من نحن | LocalBrico",
  description: "تعرفوا على LocalBrico، المنصة الرقمية التي تربط أصحاب المعدات بمن يبحث عن كرائها في المغرب.",
};

const offers = [
  { icon: PackageCheck, text: "نشر إعلانات المعدات والآلات المتاحة للكراء." },
  { icon: Search, text: "البحث عن المعدات حسب النوع والموقع." },
  { icon: MessageCircle, text: "التواصل بين أصحاب المعدات والمكتَرِين." },
  { icon: CircleDollarSign, text: "الاطلاع على تفاصيل المعدات والأسعار وشروط الكراء." },
  { icon: Handshake, text: "تسهيل إبرام اتفاقيات الكراء بين الطرفين." },
  { icon: FileCheck2, text: "توفير إمكانية توثيق اتفاقيات الكراء إلكترونياً وفق الآليات القانونية المعتمدة." },
  { icon: CalendarCheck2, text: "متابعة عمليات الكراء وإدارة الطلبات." },
];

const values = [
  { icon: ShieldCheck, title: "الثقة", text: "تعزيز الشفافية والوضوح بين المستخدمين." },
  { icon: Sparkles, title: "السهولة", text: "توفير تجربة استخدام بسيطة وسريعة." },
  { icon: BadgeCheck, title: "الشفافية", text: "عرض المعلومات والأسعار وشروط الكراء بوضوح." },
  { icon: Wrench, title: "الابتكار", text: "استخدام التكنولوجيا لتطوير سوق كراء المعدات." },
  { icon: Building2, title: "الاستدامة", text: "تشجيع الاستغلال الأفضل للمعدات وتقليل الشراء غير الضروري." },
];

function AboutBrandMark() {
  return <svg className="about-brand-mark" viewBox="0 0 260 260" role="img" aria-label="رمز LocalBrico ثلاثي الأبعاد">
    <defs>
      <linearGradient id="mark-top" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f9fff8"/><stop offset="1" stopColor="#b9d8c5"/></linearGradient>
      <linearGradient id="mark-front" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#28744e"/><stop offset="1" stopColor="#0d3826"/></linearGradient>
      <linearGradient id="mark-side" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4812c"/><stop offset="1" stopColor="#c64e0e"/></linearGradient>
      <linearGradient id="mark-metal" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#c9d7cf"/></linearGradient>
      <filter id="mark-shadow" x="-30%" y="-25%" width="160%" height="170%"><feDropShadow dx="0" dy="16" stdDeviation="12" floodColor="#062417" floodOpacity=".3"/></filter>
    </defs>
    <ellipse cx="132" cy="232" rx="90" ry="16" fill="#072b1d" opacity=".23"/>
    <g filter="url(#mark-shadow)" transform="rotate(-5 130 125)">
      <path d="M130 24 220 76v104l-90 52-90-52V76Z" fill="#092d1e" transform="translate(0 9)"/>
      <path d="m130 24 90 52-90 52-90-52Z" fill="url(#mark-top)" stroke="#d9e8de" strokeWidth="2"/>
      <path d="M40 76 130 128v104l-90-52Z" fill="url(#mark-front)" stroke="#0c3926" strokeWidth="2"/>
      <path d="m130 128 90-52v104l-90 52Z" fill="url(#mark-side)" stroke="#bd4e11" strokeWidth="2"/>
      <path d="m54 80 76-44 76 44-76 44Z" fill="none" stroke="#fff" strokeOpacity=".62" strokeWidth="2"/>
      <path d="m57 91 66 38v82l-66-38Z" fill="#fff" fillOpacity=".08"/>
      <path d="m73 126 57-35 57 35v8l-57-35-57 35Z" fill="#f5822b"/>
      <path d="M82 132v45l48 28v-45Z" fill="url(#mark-metal)"/>
      <path d="M130 160v45l48-28v-45Z" fill="#e6eee8"/>
      <path d="M101 149v-18l29-18 29 18v18" fill="none" stroke="#17603d" strokeWidth="8" strokeLinejoin="round"/>
      <path d="M130 128v54" stroke="#17603d" strokeWidth="7" strokeLinecap="round"/>
      <path d="M145 151c2-8 9-13 17-13l-8 8 5 6 10-2c-1 8-7 14-15 14l-12 14-8-7 13-13c-2-2-3-4-2-7Z" fill="#f36b21" stroke="#bf4c12" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M48 80 130 32l82 48" fill="none" stroke="#fff" strokeOpacity=".72" strokeWidth="3" strokeLinecap="round"/>
    </g>
  </svg>;
}

export default function AboutPage() {
  return <SiteShell>
    <div dir="rtl" lang="ar" className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      <section className="relative isolate overflow-hidden rounded-[30px] bg-[#103d2b] px-6 py-9 text-white shadow-[0_24px_70px_-36px_rgba(10,50,31,.65)] sm:px-10 sm:py-12 lg:px-16 lg:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-28 -z-10 h-80 w-80 rounded-full bg-[#ef7b22]/20 blur-3xl"/>
        <div className="grid items-center gap-5 md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_360px]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-emerald-50"><Building2 className="h-4 w-4 text-orange-300"/>LocalBrico · المغرب</span>
            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">من نحن</h1>
            <p className="mt-4 max-w-2xl text-xl font-bold leading-relaxed text-white/90 sm:text-2xl">نربط بين من يملك المعدات ومن يحتاج إليها</p>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/80 sm:text-base sm:leading-8">مرحباً بكم في LocalBrico، منصتكم الرقمية المتخصصة في كراء المعدات والآلات والأدوات بمختلف أنواعها.</p>
          </div>
          <div className="mx-auto w-full max-w-[250px] md:max-w-[300px] lg:max-w-[350px]"><AboutBrandMark/></div>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-5xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:mt-14 sm:p-9 lg:p-11">
        <p className="text-lg font-black leading-9 text-zinc-900 sm:text-xl sm:leading-10">انطلقت فكرة LocalBrico من مبدأ بسيط: لماذا يضطر الأشخاص والشركات إلى شراء معدات باهظة الثمن لا يحتاجون إليها إلا لفترة محدودة، بينما توجد معدات أخرى غير مستغلة لدى أصحابها؟</p>
        <p className="mt-5 text-base leading-8 text-stone-600">من هنا جاءت فكرتنا لإنشاء مساحة رقمية تجمع بين أصحاب المعدات والأشخاص والشركات الباحثين عن كرائها، بطريقة سهلة ومرنة.</p>
      </section>

      <section className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2">
        <article className="rounded-3xl border border-[#dce8df] bg-[#f4f8f4] p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[.14em] text-[#e47724]">رؤيتنا</p>
          <h2 className="mt-3 text-2xl font-black text-[#123c2b]">نمو يواكب احتياجات السوق</h2>
          <p className="mt-4 text-sm leading-8 text-stone-700">أن نصبح منصة رائدة في مجال كراء المعدات والآلات، وأن نساهم في تطوير ثقافة المشاركة والاستغلال الأمثل للموارد، من خلال حلول رقمية مبتكرة تواكب احتياجات الأفراد والمهنيين والشركات.</p>
        </article>
        <article className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-black uppercase tracking-[.14em] text-[#e47724]">رسالتنا</p>
          <h2 className="mt-3 text-2xl font-black text-[#123c2b]">وصول أسهل واستفادة أكبر</h2>
          <p className="mt-4 text-sm leading-8 text-stone-700">تسهيل الوصول إلى المعدات والأدوات دون الحاجة إلى شرائها، وتمكين أصحابها من الاستفادة منها وتحقيق دخل إضافي، مع توفير تجربة استخدام منظمة وشفافة للطرفين.</p>
        </article>
      </section>

      <section className="mt-12 sm:mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div><p className="text-xs font-black text-[#e47724]">خدمات المنصة</p><h2 className="mt-2 text-3xl font-black text-zinc-900">ماذا نقدم؟</h2></div>
          <span className="hidden rounded-full bg-stone-100 px-4 py-2 text-xs font-bold text-stone-600 sm:inline-flex">من البحث حتى تنظيم الكراء</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map(({ icon: Icon, text }, index) => <article key={text} className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#edf5ef] text-[#17543a]"><Icon className="h-5 w-5"/></span>
            <div><span className="text-[10px] font-black text-[#e47724]">0{index + 1}</span><p className="mt-1 text-sm font-bold leading-7 text-zinc-800">{text}</p></div>
          </article>)}
        </div>
      </section>

      <section className="mt-12 rounded-[28px] bg-[#f6f7f4] p-6 sm:mt-16 sm:p-9">
        <p className="text-xs font-black text-[#e47724]">خطوات بسيطة</p>
        <h2 className="mt-2 text-3xl font-black text-zinc-900">كيف تعمل منصتنا؟</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            { number: "01", title: "لصاحب المعدات", text: "يمكنه إنشاء حساب ونشر معداتِه مع الصور والوصف والسعر وشروط الكراء، ليتمكن المهتمون من الاطلاع عليها والتواصل معه." },
            { number: "02", title: "للمكتري", text: "يمكنه البحث عن المعدات التي يحتاج إليها، ومقارنة الخيارات المتاحة، ثم التواصل مع صاحب المعدة والاتفاق على تفاصيل الكراء." },
            { number: "03", title: "إتمام عملية الكراء", text: "بعد الاتفاق، يمكن للطرفين توثيق شروط العملية من خلال عقد كراء إلكتروني، مع إمكانية الاحتفاظ بنسخة منه وفق النظام المتاح بالمنصة." },
          ].map((step) => <article key={step.number} className="rounded-2xl border border-white bg-white p-5 shadow-sm sm:p-6">
            <span className="text-3xl font-black text-[#e47724]/70">{step.number}</span>
            <h3 className="mt-3 text-lg font-black text-[#123c2b]">{step.title}</h3>
            <p className="mt-3 text-sm leading-7 text-stone-600">{step.text}</p>
          </article>)}
        </div>
      </section>

      <section className="mt-12 sm:mt-16">
        <p className="text-xs font-black text-[#e47724]">ما يجمعنا</p>
        <h2 className="mt-2 text-3xl font-black text-zinc-900">قيمنا</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {values.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <Icon className="h-6 w-6 text-[#e47724]"/>
            <h3 className="mt-4 font-black text-[#123c2b]">{title}</h3>
            <p className="mt-2 text-sm leading-7 text-stone-600">{text}</p>
          </article>)}
        </div>
      </section>

      <section className="mt-12 rounded-3xl border border-stone-200 bg-white p-6 sm:mt-16 sm:p-9">
        <h2 className="text-2xl font-black text-[#123c2b]">دور LocalBrico</h2>
        <p className="mt-4 text-sm leading-8 text-stone-700">تعمل LocalBrico كمنصة رقمية للوساطة والربط بين أصحاب المعدات والمكتَرِين، ولا تعتبر مالكة للمعدات المعروضة ولا طرفاً أصلياً في اتفاق الكراء المبرم بين المستخدمين، إلا إذا نص اتفاق مستقل على خلاف ذلك.</p>
        <p className="mt-3 text-sm leading-8 text-stone-700">وتبقى مسؤولية الاتفاق على شروط الكراء وتسليم المعدات واسترجاعها والالتزامات الناشئة عن العقد وفقاً لما يتفق عليه الطرفان والقوانين المعمول بها.</p>
      </section>

      <section className="relative mt-12 overflow-hidden rounded-[28px] bg-[#123c2b] p-6 text-white shadow-lg sm:mt-16 sm:p-9 lg:p-12">
        <div aria-hidden="true" className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-[#ef7b22]/20 blur-3xl"/>
        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div><h2 className="text-2xl font-black sm:text-3xl">انضم إلى مجتمع LocalBrico</h2><p className="mt-3 max-w-3xl text-sm leading-8 text-white/80">سواء كنت تمتلك معدات ترغب في استثمارها، أو تبحث عن أدوات وآلات لإنجاز مشروعك، فإن LocalBrico تمنحك مساحة للعثور على الفرصة المناسبة.</p><p className="mt-4 font-black text-orange-200">LocalBrico – استأجر ما تحتاج، واستثمر ما تملك.</p></div>
          <Link href="/equipment" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#ef7b22] px-5 text-sm font-black text-white transition hover:bg-[#d96917]"><MapPin className="h-4 w-4"/>تصفح المعدات</Link>
        </div>
      </section>
    </div>
  </SiteShell>;
}
