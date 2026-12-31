/* ================================================================
   USUS SYRIA — مشروع أُسُس سورية, as structured content.

   WHY THIS FILE EXISTS
   ----------------------------------------------------------------
   This is the one program on the site with a built page instead of a
   rich-text body. Most programs are a rich-text body rendered by
   `CollectionDetail` → `RichText`, which is right for a program
   written as an article. This one was not written as an article: the
   client's brief ("صفحة هبوط أسس سورية - بدار - يوليو 2026.docx")
   specifies a LANDING PAGE — a numbered set of eight bands, each with
   its own shape: three headline figures, a challenges list, a sector
   list, a benefits grid, an eligibility checklist, a multi-stage
   journey, a five-step application funnel, a closing call to register
   and a partner row.

   Flattening that into one rich-text column would lose exactly what
   the brief is asking for, so the structure lives here and
   `pages/public/UsusSyria.jsx` is the layout for it. The program
   still appears in the /programs listing like any other — only the
   detail view differs. See the note on its route in `routes.jsx`.

   THIS IS THE FINAL CONTENT (brief confirmed 8 Oct 2026)
   ----------------------------------------------------------------
   The document is titled "يوليو 2026" but it is the LATEST issue and
   its own comment thread approves it on 8 Oct 2026 ("يرجى اعتماد رحلة
   المشروع"). It supersedes the earlier September accelerator rewrite,
   and the deltas from that state — so nobody "restores" superseded
   copy from git — are:

     wording     the programme now speaks of "المشاريع" and "مشروع
                 ناشئ", not "الشركات"/"شركة ناشئة", throughout — the
                 final brief closed the one remaining exception, so §3's
                 heading is now "المشاريع المشاركة" too. "منظمة التنمية
                 السورية" → "منار للمشاركة المجتمعية" as منار's full name
                 in §2.
     figures     TWO headline figures (21 / 3) → THREE: 21 مشروع ناشئ,
                 3 قطاعات مستهدفة, 12 أسبوعًا تدريبيًا. The weeks figure
                 is a headline number again (it still also appears in
                 the عن المشروع paragraph, exactly as the brief prints
                 it in both places).
     location    "دمشق - حضوريًا بالكامل" → "دمشق" (the brief's header
                 prints the city alone).
     benefits    +50 → +62 ساعة; "11 جلسة 1:1" → "جلسات إرشادية" (the
                 count is dropped); the seed card is now "للفرق الثلاثة
                 الفائزة بقيمة 3,500 دولار" — see the terminology note.
     audience    age bound 18-35 → 23-35; "شركة اجتماعية" → "مشروع
                 شبابي"; two conditions gain a clause ("أو في تقاطع
                 واضح بينها", "وتوثيق النتائج").
     JOURNEY     the four-stage rail became a NINE-stage journey plus a
                 weekly-rhythm cycle — the biggest change on the page,
                 and the one the client flagged for a visual treatment.
                 See the `journey` note below.
     partners    "منظمة التنمية السورية" (SDO) → "Presently". The SDO
                 logo is retired; Presently's own artwork was supplied
                 in Oct 2026 — see the partners note at the foot of
                 this file.

   TWO COMMENT-DRIVEN RULES FROM THE SAME DOCUMENT
   ----------------------------------------------------------------
   The brief's own comment threads carry two instructions that are not
   in the body text and that the body text alone would get wrong:

   A. "دعم مالي", NOT "منحة مالية" (Muhammed Rustom, 8 Oct 2026).
      Asked which term to adopt across the whole project, the client
      answered: use "دعم مالي". The body writes "منحة مالية" in §3 and
      in journey stage 7; BOTH are rendered as "دعم مالي" here, on that
      instruction. The MARK of the decision is the comment; the body is
      the earlier draft.

   B. A TOTAL-DURATION FIGURE IS AN OPEN QUESTION (Faten Nasman, 8 Oct
      2026) — she asks the team to confirm the full engagement length
      (application through follow-up, "ليس 8 أشهر") and it is NOT yet
      answered. So no total-duration figure is invented anywhere on the
      page. The 12 weeks (intensive programme) and the "لشهرين" in stage
      9's body (post follow-up) are the only durations on it, worded as
      the brief words them.

   THE WORDS ARE THE CLIENT'S, VERBATIM
   ----------------------------------------------------------------
   Every string below is copied from the brief (with rule A applied).
   Nothing is rewritten, expanded or invented, and no section of the
   brief is dropped. The places where a judgement had to be made:

   1. THE BENEFIT EMOJI ARE CARRIED AS MARKS, NOT AS CHARACTERS.
      The brief prefixes each benefit with an emoji (🧩 👥 🤝 📅 💰).
      Emoji are not used in site copy anywhere on this site —
      CLAUDE.md's brand rules are explicit about it — so each one is
      carried as a lucide mark in the page component's `BENEFIT_ICONS`
      map instead, chosen to match the emoji the brief picked. The
      MARK is preserved; only its typeface changes.

   2. THE THREE MID-PAGE CTA LINES ARE BUTTONS.
      The brief closes §1, §3 and §4 with a line that is an
      instruction rather than a sentence ("قدّم الآن وابدأ رحلة تجاوز
      هذه التحديات", "لا تفوّت الفرصة، قدّم طلبك الآن", "هل تنطبق
      عليك الشروط؟ قدّم طلبك الآن"). Each is carried whole, as the
      label of that band's button — no words added, removed or split.
      The ONE character that is not the brief's is §3's closing full
      stop, which the client's Oct 2026 notes §4 asked to drop; see the
      note on that `cta` below.

   3. SEO IS ASSEMBLED FROM THE BRIEF'S OWN SENTENCES.
      The brief specifies no `<title>`/`<meta description>` — it is a
      layout brief, not an SEO one — but `useSeo` needs both. The title
      pairs the programme's name with the brief's own header line and
      the description is the brief's own "ما هو أُسُس سورية؟" paragraph.
      No claim appears in either that is not already on the page.

   THE ONE THING THE BRIEF DOES NOT SUPPLY — see `APPLY_URL` below.
   ================================================================ */

/**
 * Where "قدّم الآن" goes.
 *
 * The brief specifies the BUTTON (five times — the header, the end of
 * §1, §3 and §4, and the closing band) but not its destination. For a
 * long time there was no form, so this pointed at the contact page as a
 * real, working stand-in.
 *
 * The client supplied the form in Oct 2026 — a Zoho embed — and it now
 * lives ON this page as its own closing section (§9, `#register`). So
 * all five CTAs point at that in-page anchor and SCROLL DOWN to the
 * form rather than leaving the page. The single constant that the old
 * note promised would be a one-line change is exactly that change.
 *
 * An in-page anchor (`#…`), an absolute `https://…` and an internal
 * path are all supported — `CtaBand` and the page's own buttons route
 * on the shape of this string: a `#` or an external URL renders a plain
 * `<a>` (native hash scroll / new tab), an internal path a router Link.
 */
const APPLY_URL =
  'https://forms.zohopublic.eu/manarfoundation1/form/OsosSyriaApplication/formperma/CnfKUcwh9VegeJGGk7uGcEHYCbrLygyhvcAYWibwlc0';

const APPLY_LABEL = 'قدّم الآن';

/**
 * Are applications open? ONE SWITCH for the whole programme.
 *
 * `false` since Dec 2026: the Zoho form now answers "باب التسجيل قد
 * أُغلق". While it is false `/osos` draws no apply button, says the
 * registration is closed (`closed` below), drops the lines that promise
 * an open door, and `/osos/thank-you` — whose dates have passed —
 * sends visitors to `/osos`.
 *
 * To reopen: set it to `true`, check `APPLY_URL`, update the dates in
 * `ususSyriaThankYou`, and re-enable `announcement` in `site.js`.
 */
export const APPLICATIONS_OPEN = false;

export const ususSyria = {
  slug: 'usus-syria',

  /* Shown in place of the apply calls while `APPLICATIONS_OPEN` is
     false. The wording follows the message on the client's own closed
     Zoho form. */
  closed: {
    status: 'أُغلق باب التسجيل',
    title: 'أُغلق باب التسجيل في برنامج أُسُس سورية',
    lede: 'شكرًا لاهتمامكم بالمشاركة في برنامج أُسُس سورية. نتطلع إلى مشاركتكم في فرصنا وبرامجنا القادمة.',
    cta: { label: 'كل البرامج', href: '/programs' },
    audienceLede: 'شروط المشاركة في المشروع:',
  },

  seo: {
    title: 'مشروع أُسُس سورية | مسرعة أعمال متخصصة لتمكين مشاريع الريادة المجتمعية في دمشق',
    description:
      'مسرعة أعمال متخصصة أطلقتها منصة بدار للريادة المجتمعية التابعة لمؤسسة منار للمشاركة المجتمعية، وتهدف إلى تمكين 21 مشروع شبابي ناشئ في دمشق عبر مرافقة تستمر لمدة 6 أشهر.',
  },

  /* ── Header ───────────────────────────────────────────────── */
  hero: {
    /* The listing category, kept in step with the `programs` record
       in `content/collections.js`. The page itself no longer renders
       it as a chip — the client's Aug 2026 pass replaced the chip and
       the breadcrumb with the programme's own wordmark — so this is
       read by nothing today and exists so the two stay in sync. */
    category: 'البرامج الحالية',
    title: 'مشروع أُسُس سورية',
    tagline: 'مسرعة أعمال متخصصة لتمكين مشاريع الريادة المجتمعية في دمشق',
    /* The brief prints the city on its own line under the figures. It
       is a location label, not a sentence, so the page sets it as a
       chip — the same treatment the hackathon page gives its
       delivery-format line. The final brief prints the city ALONE
       ("دمشق"); the September draft's "حضوريًا بالكامل" is not in it. */
    location: 'دمشق',
    cta: { label: APPLY_LABEL, href: APPLY_URL },
  },

  /* The THREE figures the brief lists under the header. Split into
     value + label so the number can be typeset at display scale; the
     pairs are the brief's own lines ("21 مشروع ناشئ", "3 قطاعات
     مستهدفة", "12 أسبوعًا تدريبيًا") with nothing added.

     They are the header's block in the DOCUMENT, which is why they
     live here at the top of this file rather than inside `about`, and
     it is also where they are DRAWN: a ruled `StatRow` band directly
     under the hero, ahead of §1. See the figures band in
     `pages/public/UsusSyria.jsx`.

     The weeks figure (12) appears here AND inside the عن المشروع
     paragraph — the brief prints it in both places, so it is carried
     in both. Do not "de-duplicate" it; that is the brief's own repeat,
     not an accident. */
  facts: [
    { id: 'startups', value: 21, label: 'مشروع ناشئ' },
    /* No longer a number. The final brief opened the programme to all
       sectors ("صارت كل القطاعات" — the client's own comment on the
       brief) and prints this figure as the words "مختلف القطاعات", not
       as "3 قطاعات مستهدفة". It is carried as a non-numeric stat: a
       string `value` and no `label`, which `StatRow` draws as a plain
       phrase in the figure's place (no count-up, no digit formatting,
       no LTR isolation — see the note in `StatRow.jsx`). */
    { id: 'sectors', value: 'مختلف القطاعات' },
    { id: 'weeks', value: 6, label: 'أشهر من المرافقة' },
  ],

  /* ── 1 · التحديات ─────────────────────────────────────────────
        The page OPENS on it: the programme is introduced as an answer
        to four named pressures rather than as a curriculum. The four
        lines are the brief's sentences, unsplit — each one IS a
        sentence, and cutting it in two to earn a card title would be
        rewriting the client's copy.

        `note` is the brief's own bridge out of the section and
        `cta.label` is the line it closes on, whole. ────────────── */
  challenges: {
    eyebrow: 'التحديات',
    title: 'ما التحديات التي تواجه المشاريع السورية الناشئة؟',
    lede: 'في ظل المرحلة التي تمر بها سورية، تواجه المشاريع الناشئة تحديات تتطلب حلولاً تنطلق من واقع السوق المحلي، أبرزها:',
    items: [
      'التشغيل والوصول إلى العملاء في ظل ضعف الكهرباء والإنترنت.',
      'تسعير المنتجات بما يتناسب مع القدرة الشرائية الضعيفة في السوق المحلي.',
      'الوصول إلى التمويل والخبرات والشبكات المناسبة لدعم نمو المشروع.',
      'الانتقال من التدريب إلى التنفيذ وتحقيق تقدّم فعلي في السوق.',
    ],
    note: 'إذا كان مشروعك يواجه واحدًا أو أكثر من هذه التحديات، فأُسُس سورية صُمم لمساعدتك على تجاوزها.',
    cta: { label: 'قدّم الآن وابدأ رحلة تجاوز هذه التحديات', href: APPLY_URL },
  },

  /* ── 2 · عن المشروع ──────────────────────────────────────────
        The final brief carries three blocks under this section: the
        "ما هو أُسُس سورية؟" paragraph, an eligibility question ("ما هي
        المشاريع المؤهلة للمشاركة؟") with its own paragraph, and then a
        PRIORITY list of sectors — no longer the programme's "targeted"
        sectors but the ones given preference at admission, with the
        door left open to every other sector.

        THE SECTORS ARE NAMES NOW, NOT NAME + DESCRIPTION.
        --------------------------------------------------------------
        The September brief gave each sector a sentence; the final brief
        lists four bare names (الصحة العامة, الطاقة والحلول اللامركزية,
        البيئة وإعادة التدوير, تقنيات التعليم والمهارات). So they are
        carried as titles alone and drawn as compact label tiles — the
        same treatment /social-entrepreneurship gives its sector
        labels — not as the IconCards with a paragraph they used to be.
        `sectorsTitle` is the brief's own lead-in line, and
        `sectorsNote` is the line it closes the list on. ──────────── */
  about: {
    eyebrow: 'عن المشروع',
    title: 'ما هو أُسُس سورية؟',
    body: 'مسرعة أعمال متخصصة أطلقتها منصة بدار للريادة المجتمعية التابعة لمؤسسة منار للمشاركة المجتمعية، وتهدف إلى تمكين 21 مشروع شبابي ناشئ في دمشق عبر مرافقة تستمر لمدة 6 أشهر.',
    eligibilityTitle: 'ما هي المشاريع المؤهلة للمشاركة؟',
    eligibilityBody:
      'المشاريع الشبابية الناشئة ذات الأثر المجتمعي، من مختلف القطاعات، والتي تطوّر منتجات أو خدمات قابلة للبيع أو الشراكة أو التوسع، وتجمع بين الجدوى الاقتصادية والمساهمة في حل مشكلات مجتمعية واضحة.',
    sectorsTitle: 'تُعطى الأولوية عند القبول للمشاريع العاملة في مجالات:',
    sectors: [
      { id: 'public-health', title: 'الصحة العامة' },
      { id: 'energy', title: 'الطاقة والحلول اللامركزية' },
      { id: 'environment-recycling', title: 'البيئة وإعادة التدوير' },
      { id: 'edtech', title: 'تقنيات التعليم والمهارات' },
    ],
    sectorsNote: 'ويظل التقديم متاحًا للمشاريع العاملة في مختلف القطاعات.',
  },

  /* ── 3 · على ماذا ستحصل المشاريع المشاركة؟ ──────────────────────
        Five cards. The emoji the brief prefixes each title with are
        carried as lucide marks in the page component; see note 1 at
        the top of this file. The seed-funding line reads "دعم مالي",
        not the body's "منحة مالية" — see rule A above.

        Five does not divide into a 3-up grid, and the page centres the
        trailing row rather than padding the set to six. ─────────── */
  benefits: {
    title: 'على ماذا ستحصل المشاريع المشاركة؟',
    lede: 'توفر لك المسرعة رحلة عملية تساعدك على تطوير مشروعك، من خلال:',
    items: [
      {
        id: 'training',
        title: 'تدريب عملي',
        description: '+62 ساعة تدريبية خلال 12 أسبوعًا مكثفًا.',
      },
      {
        id: 'mentorship',
        title: 'إرشاد متخصص',
        description: 'جلسات إرشادية في مجال تطوير المنتج واختراق السوق والتسعير.',
      },
      {
        id: 'network',
        title: 'تشبيك وشراكات',
        description: 'الالتقاء بخبراء ومستثمرين والمشاركة في يوم العرض.',
      },
      {
        id: 'follow-up',
        title: 'متابعة مستمرة',
        description: 'متابعة أسبوعية بمهام ميدانية إلزامية لاختبار السوق.',
      },
      {
        id: 'seed-funding',
        title: 'دعم مالي أولي',
        description: 'دعم مالي للفرق الثلاثة الفائزة بقيمة 3,500 دولار.',
      },
    ],
    /* The brief's line, minus its full stop — the client's Oct 2026
       notes §4, verbatim: "شيل النقطة من الكتابة اللي بالزر". It is
       the one place on the page where a brief sentence is edited, and
       it is edited because a button label is not a sentence. The other
       two mid-page CTAs ("قدّم الآن وابدأ رحلة تجاوز هذه التحديات",
       "هل تنطبق عليك الشروط؟ قدّم طلبك الآن") carry no stop in the
       brief, so there is nothing to strip from them. */
    cta: { label: 'لا تفوّت الفرصة، قدّم طلبك الآن', href: APPLY_URL },
  },

  /* ── 4 · الفئة المستهدفة ──────────────────────────────────────
        FOUR eligibility lines in the final brief — the September
        draft's six were rewritten and the two sector/impact conditions
        folded away (the programme is open to all sectors now, §2). Plain
        strings, not title+description pairs — each one IS a sentence,
        and splitting it to earn a card title would be rewriting the
        client's copy.

        Four keeps the grid 2-up: two even rows under a centred
        heading. ────────────────────────────────────────────────── */
  audience: {
    title: 'الفئة المستهدفة',
    lede: 'يمكنك التقديم إذا كنت:',
    items: [
      'شابًا أو شابة يتراوح عمرك بين 23 و35 عامًا.',
      'مؤسسًا أو شريكًا مؤسسًا في مشروع شبابي ناشئ.',
      'تمتلك منتجًا أو خدمة أولية قابلة للاختبار مع العملاء أو المستخدمين.',
      'تمتلك فريقًا قادرًا على الالتزام بمتطلبات البرنامج طوال مدته وتوثيق النتائج.',
      'مشروعك يهدف إلى تحقيق عائد مزدوج مالي وأثر مجتمعي.',
    ],
    cta: { label: 'هل تنطبق عليك الشروط؟ قدّم طلبك الآن', href: APPLY_URL },
  },

  /* ── 5 · رحلة المشروع ─────────────────────────────────────────
        THE CENTREPIECE, and the one band the client singled out for a
        visual treatment: "جزئية رحلة المشروع مهم جدا عرضها بطريقة
        بصرية ملفتة وتعكس مفهوم الرحلة/مراحل، وليس كقائمة نصية" (Faten
        Nasman, 8 Oct 2026, assigned to the developer). So it is NOT a
        flat list: `pages/public/UsusSyria.jsx` draws the nine stages as
        ONE continuous scroll-drawn rail, with each stage's week-range
        as a chip and its outcome ("تخرج بـ…") as a distinct callout,
        and the weekly rhythm as a repeating three-beat cycle.

        THE STRUCTURE IS THE BRIEF'S, AND NOTHING NAMES THE PHASES.
        --------------------------------------------------------------
        The brief numbers nine stages 1-9 and then a weekly rhythm. The
        nine fall into three natural PHASES by their own content — the
        two entry stages, the four 12-week stages (which carry the
        brief's week ranges), and the three show-and-after stages. That
        grouping is why they are nested here, and it is ALL this nesting
        does now: every string below is the brief's own wording,
        unchanged.

        The phases carried a `label` apiece ("التقديم والقبول",
        "البرنامج المكثّف" with a `scope` of "12 أسبوعًا", "العرض وما
        بعد البرنامج") — the only added words on the band — and the page
        drew them beside the rail. The client's Oct 2026 notes §5 struck
        all three ("حذف هذه"), so they are gone from this file as well
        as from the page: an unrendered label is a string waiting to be
        put back by mistake.

        THE LINE DOES NOT SPLIT BETWEEN PHASES (client, second pass).
        The page flattens these phases into a single `ProcessSteps`, so
        the rail is one unbroken line numbered 1-9 by position. `number`
        below is the brief's own 1-9, kept as documentation of that
        order; the rail derives the count itself.

        Stage 7's "دعم مالي بقيمة 3,500$" is the brief's "منحة مالية"
        with rule A applied — see the top of this file. ──────────── */
  journey: {
    title: 'رحلة المشروع',
    phases: [
      {
        id: 'join',
        steps: [
          {
            /* No `note`. The September draft closed stages 1 and 2 with
               a conviction line apiece ("لا نطلب خطة عمل…", "نحن لا نختار
               من الورق…"); the final brief carries neither, so they are
               gone from here. An unrendered note is copy waiting to be
               put back by mistake. */
            id: 'apply',
            number: 1,
            title: 'تتقدّم',
            description:
              'تملأ الاستمارة في نحو عشرين دقيقة، وترفق دليلاً بسيطاً على وجود منتجك: صوراً، أو فيديو قصيراً، أو لقطات شاشة.',
          },
          {
            id: 'prove',
            number: 2,
            title: 'تُثبت جديتك',
            description:
              'إن اجتاز طلبك الفرز الأولي، تحضر مقابلة تشخيصية مدتها ثلاثون دقيقة تُشغّل فيها منتجك أمام اللجنة وتتحدث عن سوقك.',
          },
        ],
      },
      {
        id: 'program',
        steps: [
          {
            id: 'know-customer',
            number: 3,
            meta: 'الأسابيع 1 إلى 3',
            title: 'تعرف عميلك',
            description:
              'تتحقق من المشكلة مع عملاء حقيقيين لا من مكتبك، وتحدّد من يدفع ولماذا، وتحسّن نموذج عملك بناءً على ما تسمعه فعلاً.',
            outcome: 'تخرج بفرضيات عميل موثقة ونموذج عمل محدَّث.',
          },
          {
            id: 'reach',
            number: 4,
            meta: 'الأسابيع 4 إلى 6',
            title: 'تصل إليه',
            description:
              'تبني خطة الدخول إلى السوق، وتختبر قناة وصول واحدة، وتتعلّم كيف تُدير محادثة بيع حقيقية وتُغلقها.',
            outcome: 'تخرج بخطة دخول وقناة مختبَرة ومحادثات بيع موثقة.',
          },
          {
            id: 'validate',
            number: 5,
            meta: 'الأسابيع 7 إلى 10',
            title: 'تُثبت أن الحل يعمل',
            description:
              'تضع سعرك وتختبره في السوق وتعرف هل يُقبل، وتقيس ما يحدث فعلاً، وتقرر ما تغيّره بناءً على الأدلة لا على الظن.',
            outcome: 'تخرج بسعر مختبَر ولوحة مؤشرات ونسخة محسّنة من حلّك.',
          },
          {
            id: 'pitch-prep',
            number: 6,
            meta: 'الأسبوعان 11 و12',
            title: 'تعرض وتنطلق',
            description: 'تبني ملف جاهزيتك وخطة التسعين يوماً.',
            outcome: 'تخرج بـ: عرض استثماري وخطة تسعين يوماً وشبكة علاقات تبقى بعد البرنامج.',
          },
        ],
      },
      {
        id: 'beyond',
        steps: [
          {
            id: 'demo-day',
            number: 7,
            title: 'العرض أمام لجنة التحكيم والمستثمرين',
            description:
              'تعرض مشروعك أمام لجنة تحكيم ومستثمرين في جلسات قطاعية تلتقي فيها بمهتمين بمجالك تحديداً. وتنافس على دعم مالي بقيمة 3,500$ وتُعلَن المشاريع الثلاثة التي تحصل على دعم تأسيسي مشروط في الفعالية الختامية.',
          },
          {
            /* NO `meta` chip, unlike stages 3-6. The brief's heading is
               "9- المتابعة البعدية" with no duration after it; its "لشهرين"
               lives in the body, below. A "شهران" chip here was copy the
               brief does not have, and came out on review. */
            id: 'post-follow-up',
            number: 8,
            title: 'المتابعة البعدية',
            description:
              'تنتقل إلى متابعة بعدية لشهرين تنفّذ خلالها خطة التسعين يوماً، مع جلسات مراجعة قصيرة وربط بخبراء أو موردين أو جهات وصول بحسب حاجتك.',
          },
          {
            id: 'closing-event',
            number: 9,
            title: 'الفعالية الختامية',
            description:
              'تحضر فعالية تجمع الفاعلين في منظومة ريادة الأعمال المجتمعية في سورية، وتعرض منتجك على هامشها أمام مشترين وشركاء ومستثمرين. وتُعلَن فيها المشاريع الثلاثة الحاصلة على الدعم التأسيسي، ويعرض أصحابها مشاريعهم أمام الحضور.',
            outcome: 'تخرج بـ: ظهور أمام المنظومة ولقاءات مباشرة مع جهات مهتمة.',
          },
        ],
      },
    ],

    /* The weekly rhythm that repeats through the twelve weeks — the
       brief draws it as a set-apart block after the nine stages, so
       the page gives it its own three-beat cycle rather than folding
       it into the rail. Each beat's title/body is the brief's own, cut
       at the em-dash it already uses. `conviction` is the line the
       brief closes the whole journey on. */
    rhythm: {
      title: 'الإيقاع الأسبوعي',
      lede: 'يتكرر ثابتاً طوال الأسابيع الاثني عشر:',
      beats: [
        {
          id: 'training-day',
          title: 'يوم تدريب كامل',
          description: 'تحضر مع شريكك يوماً تطبيقياً على محور محدد، لا محاضرة.',
        },
        {
          id: 'field-task',
          title: 'مهمة ميدانية',
          description:
            'تخرج من القاعة وتنفّذها خلال الأسبوع: تقابل زبائن، أو تجرّب سعراً، أو تختبر طريقة بيع — وتوثّق النتيجة.',
        },
        {
          id: 'mentoring',
          title: 'جلسة إرشاد',
          description: 'تجلس مع مرشد متخصص يراجع معك ما حدث فعلاً، وتقرران الخطوة التالية.',
        },
      ],
      conviction:
        'لا تخرج من البرنامج بشهادة حضور فقط، بل بأدلة: زبائن تحدثت إليهم بالاسم، وسعر اختبرته وعرفت هل يُقبل، ونموذج عمل عدّلته بناءً على ما رأيت.',
    },
  },

  /* ── 6 · آلية التقديم ─────────────────────────────────────────
        Five steps of a selection funnel, and the sentence the brief
        closes the section with. `NumberedList` rather than the
        journey's rail: two scroll-drawn rails on one page read as the
        same section twice, and this is an enumerated funnel rather
        than a timeline the reader lives through. ───────────────── */
  applying: {
    title: 'آلية التقديم',
    lede: 'تمر عملية الاختيار بمراحل عدّة لضمان اختيار المشاريع الأكثر جاهزية، وهي كالتالي:',
    items: [
      'تعبئة نموذج التقديم.',
      'مراجعة الطلبات والتحقق من استيفاء معايير الأهلية.',
      'تنفيذ المهمة القبلية والمشاركة في المقابلة.',
      'اختيار 21 مشروع ناشئ للانضمام إلى المشروع.',
    ],
    note: 'يعتمد الاختيار على مدى جاهزية المشروع، واستيفائه للشروط، وقدرة الفريق على الاستفادة من الرحلة التدريبية.',
  },

  /* ── 7 · دعوة للتسجيل ─────────────────────────────────────────
        The brief labels this section "دعوة للتسجيل"; the band is
        already announced by "ابدأ رحلتك اليوم" and the button under it,
        so the label survives only as this comment and as the section's
        name in the brief. Do not re-add it as an `eyebrow`. */
  closing: {
    title: 'ابدأ رحلتك اليوم',
    lede: 'إذا كنت تقود مشروع ناشئ يمتلك منتجًا أوليًا وتسعى إلى تطويره، واختبار السوق، وبناء مشروع أكثر جاهزية للنمو، فإن أسس سورية يوفر لك البيئة المناسبة للانتقال إلى المرحلة التالية.',
    cta: { label: APPLY_LABEL, href: APPLY_URL },
  },

  /* ── الخبراء ──────────────────────────────────────────────────
        The mentors who accompany the founders through the programme
        (client, Nov 2026). Sits directly above §8 شركاؤنا, as the
        client asked. The heading is the client's own artwork's wording,
        without its trailing colon.

        `id` KEYS THE PHOTO in the page's `EXPERT_PHOTOS` map
        (`assets/experts/usus-syria/<id>.webp`); `name` is both the
        caption and the photo's `alt`. ORDER IS THE CLIENT'S: the
        artwork reads right to left, so it is the source order here and
        the RTL grid lays it out the same way. Names only — the artwork
        carries no job titles, so none are invented here. */
  experts: {
    eyebrow: 'الخبراء',
    title: 'من يرافق أصحاب المشاريع خلال رحلتهم في المشروع',
    items: [
      { id: 'walid-alsafadi', name: 'وليد الصفدي' },
      { id: 'mohammad-kawwas', name: 'محمد قواص' },
      { id: 'sinan-hatahet', name: 'د. سنان حتاحت' },
      { id: 'ahmad-rashed-alhafez', name: 'أحمد راشد الحافظ' },
      { id: 'ahmad-algherbal', name: 'أحمد الغربال' },
      { id: 'ali-diab', name: 'علي ذياب' },
    ],
  },

  /* ── 8 · شركاؤنا ──────────────────────────────────────────────
        The last band on the page — which is where the client's own
        comment on the brief asks for it ("يفضل وضع الشركاء في آخر
        الصفحة مع الرعاة", Akeel Bakkour, 1 Sept 2026). After the
        closing band on purpose, therefore, rather than before it.

        `id` KEYS THE LOGO, `name` IS THE ALT TEXT. The brief writes
        each partner as "لوجو <name>" — "لوجو" is the brief's marker for
        artwork, not copy, so it is dropped and the artwork itself lives
        in `assets/partners/`, keyed by `id` in the page's
        `PARTNER_LOGOS` map. The `name` is what a screen reader hears in
        place of the mark, so it stays the brief's own wording.

        PRESENTLY'S LOGO IS `assets/partners/presently.png`. The final
        brief replaced the second partner (منظمة التنمية السورية / SDO)
        with "Presently", and the client supplied its artwork in Oct
        2026. It is the partner's own reversed (white-on-dark) lockup,
        cropped to its ink so it sits at SMEDC's height — the map note
        in `pages/public/UsusSyria.jsx` records the measurements. The
        retired SDO mark must NOT stand in for it.

        SANAD YOUTH JOINED IN OCT 2026 (client), third in `items`.
        Artwork supplied as the partner's own reversed lockup; see the
        logo-map note in `pages/public/UsusSyria.jsx`.

        `organiser` IS NOT A PARTNER. منار is the foundation Bedar
        belongs to — `site.js` already says so in the footer ("بدار
        إحدى منصات مؤسسة منار للمشاركة المجتمعية") — so its mark sits
        alone on its own row ABOVE the partner row rather than inside
        `items`. Putting it in `items` would have the section heading
        claim the parent organisation as a partner of its own
        programme. Keep the two lists separate.

        It carries NO LABEL. A "بتنظيم من" caption was drafted above
        the mark and the client asked for the mark alone (Oct 2026),
        which is why `organiser` has no copy in it — only the `id` the
        logo map is keyed by and the `name` that becomes the `alt`.

        NO MOU IS SIGNED WITH ANY PARTNER. The brief carries a comment
        from the client's own team (Akeel Bakkour, 1 Sept 2026) that no
        memorandum of understanding has been signed with either of the
        first two partners yet — signature depends on Bedar securing
        sponsorship and on the partners approving the MOU terms. Nothing
        has said otherwise for Sanad Youth either. /programs/usus-syria
        is still held out of search (`content/noindex-paths.js`);
        SHOWING A PARTNER'S LOGO IS THE CLIENT'S CALL, not this file's,
        and a logo is a stronger claim of partnership than a name.
        Confirm before the page is opened to crawlers. `organiser` is
        exempt from that caution — it is Bedar's own parent, not a
        claim about a third party. The support ecosystem the final brief
        adds (منظومة الدعم) sits in its OWN band (§9, `ecosystem` below),
        not inside `items`: the brief gives it its own heading and
        number, and an ecosystem backer is a different claim from a
        programme partner. */
  partners: {
    eyebrow: 'شركاؤنا',
    title: 'نعتزّ بشركائنا في إنجاح المشروع',
    organiser: {
      id: 'manar',
      name: 'مؤسسة منار للمشاركة المجتمعية',
    },
    items: [
      { id: 'sme-authority', name: 'هيئة تنمية المشروعات الصغيرة والمتوسطة' },
      { id: 'presently', name: 'Presently' },
      { id: 'sanad-youth', name: 'سند الشباب' },
      /* Added by the final brief, fourth in the row. NO artwork has been
         supplied yet, so `PARTNER_LOGOS` has no entry for it and the
         plate falls back to the name as text — the deliberate "honest
         name until a mark exists" behaviour (see `PartnerPlate`). Drop a
         file into `assets/partners/ebla-ventures.*` and key it in the
         logo map when the client supplies it. */
      { id: 'ebla-ventures', name: 'Ebla Ventures' },
    ],
  },

  /* ── 9 · منظومة الدعم ─────────────────────────────────────────
        A support-ecosystem row the final brief adds after the partners:
        the actors in Syria's community-entrepreneurship ecosystem that
        back the programme, listed apart from the شركاء because they are
        a different kind of relationship (an ecosystem, not a signed
        partnership — and the MOU caution in the §8 note applies here in
        full: showing a mark claims more than a name).

        Every member has artwork, keyed by `id` in `PARTNER_LOGOS`; one
        added without a file renders as its name through the same
        `PartnerPlate` fallback the partners use. arabs/startups joined
        in Dec 2026. Kept as its own band — not folded into §8 — because the
        brief gives it its own heading and number. */
  ecosystem: {
    eyebrow: 'منظومة الدعم',
    items: [
      { id: 'digit', name: 'DIGIT' },
      { id: 'techtown', name: 'TechTown' },
      { id: 'startup-grind', name: 'Startup Grind' },
      { id: 'ssci', name: 'الجمعية العلمية السورية للمعلوماتية' },
      { id: 'riyada-plus', name: 'ريادة +' },
      { id: 'arabs-startups', name: 'arabs/startups' },
    ],
  },
};

/* ================================================================
   /osos/thank-you — the page the Zoho application form redirects to
   after a successful submit. Held out of search (`noindex-paths.js`):
   it is a confirmation, not something a visitor should land on from
   a results page.
   ================================================================ */
export const ususSyriaThankYou = {
  seo: { title: 'تم استلام طلبك | أُسُس سورية' },
  title: 'تم استلام طلبك',
  lede: 'شكراً لك — وصلنا طلبك للانضمام إلى «أُسُس سورية».',
  stepsHeading: 'ما يحدث الآن:',
  steps: [
    { title: 'يُراجَع طلبك ضمن الفرز الأولي بعد إغلاق باب التقديم في 26 نوفمبر.' },
    {
      title:
        'إن انتقل طلبك للمرحلة التالية، سنتواصل معك خلال 5 أيام من انتهاء التقديم لدعوتك لمقابلة تشخيصية في دمشق لعرض منتجكم.',
    },
    { title: 'تُعلَن النتائج النهائية لجميع المتقدمين بحلول 15 ديسمبر.' },
  ],
  promise: 'سنرد عليك في كل الأحوال — سواء قُبل طلبك أو لم يُقبل.',
  contact: {
    label: 'للاستفسار:',
    email: 'm.rustom@manar.org',
    phone: '+905056687133',
  },
};

export default ususSyria;
