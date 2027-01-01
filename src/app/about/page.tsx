import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Eye, Handshake, Leaf, Lightbulb, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import "./about.css";

export const metadata: Metadata = {
  title: "من نحن | LocalBrico",
  description: "تعرفوا على LocalBrico، المنصة الرقمية التي تربط أصحاب المعدات بمن يبحث عن كرائها في المغرب.",
};

const offers = [
  "نشر إعلانات المعدات والآلات المتاحة للكراء.",
  "البحث عن المعدات حسب النوع والموقع.",
  "التواصل بين أصحاب المعدات والمكتَرِين.",
  "الاطلاع على تفاصيل المعدات والأسعار وشروط الكراء.",
  "تسهيل إبرام اتفاقيات الكراء بين الطرفين.",
  "توفير إمكانية توثيق اتفاقيات الكراء إلكترونياً وفق الآليات القانونية المعتمدة.",
  "متابعة عمليات الكراء وإدارة الطلبات.",
];

const values = [
  ["الثقة", "تعزيز الشفافية والوضوح بين المستخدمين.", ShieldCheck],
  ["السهولة", "توفير تجربة استخدام بسيطة وسريعة.", Handshake],
  ["الشفافية", "عرض المعلومات والأسعار وشروط الكراء بوضوح.", Eye],
  ["الابتكار", "استخدام التكنولوجيا لتطوير سوق كراء المعدات.", Lightbulb],
  ["الاستدامة", "تشجيع الاستغلال الأفضل للمعدات وتقليل الشراء غير الضروري.", Leaf],
] as const;

export default function AboutPage() {
  return <SiteShell>
    <div dir="rtl" lang="ar" className="about-page mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 sm:pt-8 lg:px-8">
      <section className="about-hero grid overflow-hidden rounded-[28px] border border-stone-200 shadow-[0_18px_52px_-35px_rgba(20,39,27,.45)] lg:min-h-[490px] lg:grid-cols-2">
        <div className="about-hero-visual relative order-2 min-h-[270px] overflow-hidden sm:min-h-[360px] lg:order-1 lg:min-h-full">
          <Image src="/how-to-rent/handover.webp" alt="تسليم معدة بين صاحبها والمكتري" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-center"/>
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0f2c20]/60 via-transparent to-transparent"/>
          <div className="absolute bottom-5 right-5 flex items-center gap-3 text-white sm:bottom-7 sm:right-7">
            <span className="h-8 w-1 rounded-full bg-[#f07822]"/>
            <span className="text-xs font-bold tracking-wide">كراء موثوق · معدات كتخدم أكثر</span>
          </div>
        </div>
        <div className="about-hero-copy order-1 flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:order-2 lg:px-14 lg:py-14">
          <div className="about-logo-plaque mb-8 w-fit rounded-2xl border border-white bg-white px-5 py-3 shadow-[0_5px_0_#dce4dc,0_13px_25px_rgba(17,48,31,.16)] sm:px-7 sm:py-4">
            <Image src="/logo.png" alt="LocalBrico" width={260} height={69} priority className="h-auto w-[190px] sm:w-[230px]"/>
          </div>
          <p className="text-xs font-black tracking-[.12em] text-[#df6c1b]">من نحن · منصة مغربية</p>
          <h1 className="mt-3 text-4xl font-black leading-tight tracking-tight text-[#123c2b] sm:text-5xl">نربط بين من يملك المعدات ومن يحتاج إليها</h1>
          <p className="mt-5 max-w-xl text-sm leading-8 text-stone-700 sm:text-base sm:leading-9">مرحباً بكم في LocalBrico، منصتكم الرقمية المتخصصة في كراء المعدات والآلات والأدوات بمختلف أنواعها.</p>
          <Link href="/equipment" className="mt-7 inline-flex min-h-12 w-fit items-center gap-3 border-b-2 border-[#ef7b22] pb-1 text-sm font-black text-[#123c2b] transition hover:gap-4">
            اكتشف المعدات <ArrowLeft className="h-4 w-4 text-[#df6c1b]"/>
          </Link>
        </div>
      </section>

      <section className="about-story mx-auto mt-16 grid max-w-6xl gap-6 border-b border-stone-200 pb-14 sm:mt-20 sm:grid-cols-[.72fr_1.28fr] sm:gap-12 sm:pb-20">
        <div><p className="text-xs font-black tracking-[.12em] text-[#df6c1b]">الحكاية من البداية</p><h2 className="mt-3 text-3xl font-black leading-snug text-[#123c2b] sm:text-4xl">فكرة بسيطة،<br/>وفائدة للطرفين</h2></div>
        <div className="space-y-5 text-base leading-9 text-stone-700">
          <p>انطلقت فكرة LocalBrico من مبدأ بسيط: لماذا يضطر الأشخاص والشركات إلى شراء معدات باهظة الثمن لا يحتاجون إليها إلا لفترة محدودة، بينما توجد معدات أخرى غير مستغلة لدى أصحابها؟</p>
          <p>من هنا جاءت فكرتنا لإنشاء مساحة رقمية تجمع بين أصحاب المعدات والأشخاص والشركات الباحثين عن كرائها، بطريقة سهلة ومرنة.</p>
        </div>
      </section>

      <section className="about-pillars mx-auto grid max-w-6xl gap-4 py-14 sm:grid-cols-2 sm:gap-6 sm:py-20">
        <article className="about-pillar">
          <span className="about-pillar-icon"><Eye className="h-5 w-5"/></span>
          <p className="text-xs font-black tracking-[.12em] text-[#df6c1b]">رؤيتنا</p>
          <h2 className="mt-3 text-2xl font-black text-[#123c2b]">نمو يواكب احتياجات السوق</h2>
          <p className="mt-4 text-sm leading-8 text-stone-700">أن نصبح منصة رائدة في مجال كراء المعدات والآلات، وأن نساهم في تطوير ثقافة المشاركة والاستغلال الأمثل للموارد، من خلال حلول رقمية مبتكرة تواكب احتياجات الأفراد والمهنيين والشركات.</p>
        </article>
        <article className="about-pillar">
          <span className="about-pillar-icon"><Handshake className="h-5 w-5"/></span>
          <p className="text-xs font-black tracking-[.12em] text-[#df6c1b]">رسالتنا</p>
          <h2 className="mt-3 text-2xl font-black text-[#123c2b]">وصول أسهل واستفادة أكبر</h2>
          <p className="mt-4 text-sm leading-8 text-stone-700">تسهيل الوصول إلى المعدات والأدوات دون الحاجة إلى شرائها، وتمكين أصحابها من الاستفادة منها وتحقيق دخل إضافي، مع توفير تجربة استخدام منظمة وشفافة للطرفين.</p>
        </article>
      </section>

      <section className="about-services px-5 py-10 sm:rounded-[28px] sm:px-9 sm:py-12 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-5">
          <div><p className="text-xs font-black tracking-[.12em] text-[#df6c1b]">خدمات المنصة</p><h2 className="mt-2 text-3xl font-black text-[#123c2b]">ماذا نقدم؟</h2></div>
          <span className="text-sm font-semibold text-stone-500">من البحث حتى تنظيم الكراء</span>
        </div>
        <ol className="about-service-list mt-2 grid gap-x-12 md:grid-cols-2">
          {offers.map((text, index) => <li key={text} className="about-service flex gap-4 border-b border-stone-200 py-4 last:border-0 md:[&:nth-last-child(2)]:border-0">
            <span className="min-w-8 pt-0.5 text-xs font-black tabular-nums text-[#e47724]">0{index + 1}</span>
            <p className="text-sm font-semibold leading-7 text-stone-800">{text}</p>
          </li>)}
        </ol>
      </section>

      <section className="about-process mx-auto mt-16 max-w-6xl sm:mt-20">
        <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-xs font-black tracking-[.12em] text-[#df6c1b]">خطوات بسيطة</p><h2 className="mt-2 text-3xl font-black text-[#123c2b]">كيف تعمل منصتنا؟</h2></div><ArrowUpLeft className="hidden h-8 w-8 text-[#e47724] sm:block"/></div>
        <div className="about-steps grid border-y border-stone-200 md:grid-cols-3 md:divide-x md:divide-x-reverse md:divide-stone-200">
          {[
            { number: "01", title: "لصاحب المعدات", text: "يمكنه إنشاء حساب ونشر معداتِه مع الصور والوصف والسعر وشروط الكراء، ليتمكن المهتمون من الاطلاع عليها والتواصل معه." },
            { number: "02", title: "للمكتري", text: "يمكنه البحث عن المعدات التي يحتاج إليها، ومقارنة الخيارات المتاحة، ثم التواصل مع صاحب المعدة والاتفاق على تفاصيل الكراء." },
            { number: "03", title: "إتمام عملية الكراء", text: "بعد الاتفاق، يمكن للطرفين توثيق شروط العملية من خلال عقد كراء إلكتروني، مع إمكانية الاحتفاظ بنسخة منه وفق النظام المتاح بالمنصة." },
          ].map(step => <article key={step.number} className="about-step py-6 md:px-6 md:py-7 first:md:pr-0 last:md:pl-0">
            <span className="font-mono text-sm font-bold text-[#e47724]">{step.number}</span>
            <h3 className="mt-3 text-lg font-black text-[#123c2b]">{step.title}</h3>
            <p className="mt-3 text-sm leading-7 text-stone-600">{step.text}</p>
          </article>)}
        </div>
      </section>

      <section className="about-values mx-auto mt-16 max-w-6xl sm:mt-20">
        <div className="grid gap-8 sm:grid-cols-[.72fr_1.28fr] sm:gap-12">
          <div><p className="text-xs font-black tracking-[.12em] text-[#df6c1b]">ما يجمعنا</p><h2 className="mt-2 text-3xl font-black text-[#123c2b]">قيمنا</h2></div>
          <div className="divide-y divide-stone-200 border-y border-stone-200">
            {values.map(([title, text, Icon], index) => <div key={title} className="about-value grid gap-2 py-4 sm:grid-cols-[42px_120px_1fr] sm:items-center">
              <span className="about-value-icon"><Icon className="h-4 w-4"/></span><h3 className="font-black text-[#123c2b]">{title}</h3><p className="text-sm leading-7 text-stone-600">{text}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="about-role mx-auto mt-16 grid max-w-6xl gap-5 border-t border-stone-200 pt-10 sm:mt-20 sm:grid-cols-[.72fr_1.28fr] sm:gap-12 sm:pt-14">
        <h2 className="text-2xl font-black text-[#123c2b]">دور LocalBrico</h2>
        <div className="space-y-4 text-sm leading-8 text-stone-700">
          <p>تعمل LocalBrico كمنصة رقمية للوساطة والربط بين أصحاب المعدات والمكتَرِين، ولا تعتبر مالكة للمعدات المعروضة ولا طرفاً أصلياً في اتفاق الكراء المبرم بين المستخدمين، إلا إذا نص اتفاق مستقل على خلاف ذلك.</p>
          <p>وتبقى مسؤولية الاتفاق على شروط الكراء وتسليم المعدات واسترجاعها والالتزامات الناشئة عن العقد وفقاً لما يتفق عليه الطرفان والقوانين المعمول بها.</p>
        </div>
      </section>

      <section className="about-community mt-16 flex flex-col justify-between gap-6 rounded-[26px] px-6 py-8 text-white sm:mt-20 sm:flex-row sm:items-center sm:px-10 sm:py-10">
        <div><p className="text-xs font-black tracking-[.12em] text-orange-300">LocalBrico · المغرب</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">انضم إلى مجتمع LocalBrico</h2><p className="mt-3 max-w-3xl text-sm leading-8 text-white/80">سواء كنت تمتلك معدات ترغب في استثمارها، أو تبحث عن أدوات وآلات لإنجاز مشروعك، فإن LocalBrico تمنحك مساحة للعثور على الفرصة المناسبة.</p><p className="mt-3 font-bold text-white">LocalBrico – استأجر ما تحتاج، واستثمر ما تملك.</p></div>
        <Link href="/equipment" className="inline-flex min-h-12 shrink-0 items-center gap-3 border-b border-orange-300 text-sm font-black text-white transition hover:text-orange-200">تصفح المعدات <ArrowLeft className="h-4 w-4 text-orange-300"/></Link>
      </section>
    </div>
  </SiteShell>;
}
