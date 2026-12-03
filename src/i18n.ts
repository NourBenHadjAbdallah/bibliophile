export type Lang = 'ar' | 'fr';

export const LANGS: Lang[] = ['ar', 'fr'];

/** URL prefix: Arabic is the default language at the site root, French lives under /fr. */
export const prefix = (lang: Lang) => (lang === 'ar' ? '' : '/fr');

/** Build a link inside the site for a language: url('fr', '/articles') -> /fr/articles */
export const url = (lang: Lang, path = '/') => {
  const p = prefix(lang) + (path === '/' ? '' : path);
  return p === '' ? '/' : p;
};

export const dir = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');

// Names and descriptions follow "Biblio_Association_Knowledge_Base.docx".
// The French name is a working translation until the association confirms an official one.
const dict = {
  ar: {
    siteName: 'جمعية عشّاق الكتب بسوسة',
    siteNameShort: 'عشّاق الكتب',
    siteLatin: 'Bibliophiles Sousse',
    nav_home: 'الرئيسية',
    nav_articles: 'المقالات',
    nav_events: 'اللقاءات',
    nav_about: 'عن الجمعية',
    nav_join: 'انضمّ إلينا',
    menu: 'القائمة',
    otherLang: 'Français',
    hero_title: 'نقرأ معاً،',
    hero_subtitle: 'ونلتقي حول الكتاب',
    hero_text:
      'جمعية عشّاق الكتب بسوسة تجمع القرّاء حول متعة القراءة وتبادل الأفكار. من لقاءات القراءة الشهرية إلى الحوارات الأدبية واللقاءات مع الكتّاب والمترجمين، تفتح الجمعية مساحة للتعارف والاكتشاف والنقاش حول الكتب.',
    meta_city: 'سوسة، تونس',
    meta_formats: 'قراءة · حوارات أدبية · شعر · ترجمة',
    hero_cta_events: 'اللقاءات',
    hero_cta_join: 'انضمّ إلينا',
    formats_title: 'ما نفعله',
    who_more: 'عن الجمعية',
    next_event: 'اللقاء القادم',
    last_event: 'آخر لقاء',
    no_upcoming: 'لا يوجد لقاء معلن حالياً. تابعوا حساب الجمعية على إنستغرام لمعرفة الموعد القادم.',
    latest_articles: 'أحدث المقالات',
    all_articles: 'كل المقالات',
    all_events: 'كل اللقاءات',
    details: 'تفاصيل اللقاء',
    upcoming: 'لقاءات قادمة',
    past: 'أرشيف اللقاءات',
    no_past: 'لا توجد لقاءات سابقة بعد.',
    photos: 'صور من اللقاء',
    where: 'المكان',
    when: 'الموعد',
    guests: 'الضيوف',
    partners: 'بالشراكة مع',
    sources: 'المصادر',
    by: 'بقلم',
    back_articles: 'المقالات',
    back_events: 'اللقاءات',
    no_articles: 'لا توجد مقالات بهذه اللغة بعد.',
    articles_intro: 'قراءات ومراجعات وانطباعات يكتبها أعضاء الجمعية.',
    events_intro: 'لقاءات القراءة، الحوارات الأدبية، الأمسيات الشعرية واللقاءات مع الكتّاب والمترجمين.',
    join_title: 'انضمّ إلينا',
    join_intro:
      'لمعرفة طريقة الانخراط ومواعيد اللقاءات القادمة، تابعوا حساب الجمعية على إنستغرام وراسلوها مباشرة.',
    join_intro_form:
      'للانخراط في الجمعية، عمّروا استمارة الانخراط. ولمعرفة مواعيد اللقاءات القادمة، تابعوا حساب الجمعية على إنستغرام.',
    join_form_cta: 'استمارة الانخراط',
    join_form_note: 'استمارة على Google Forms، تُفتح في صفحة جديدة.',
    instagram_cta: 'تابعونا على إنستغرام',
    contact_title: 'التواصل',
    email: 'البريد الإلكتروني',
    phone: 'الهاتف',
    sample_banner: 'محتوى تجريبي للعرض فقط — يُستبدل بمحتوى الجمعية الحقيقي.',
    footer_rights: 'جمعية عشّاق الكتب بسوسة',
    editors: 'دخول المحرّرين',
    tba: 'يُحدَّد لاحقاً',
    type_reading: 'أيام القراءة',
    type_poetry: 'لقاء شعري',
    type_author: 'لقاء مع كاتب / مترجم',
    type_lecture: 'حوار أدبي',
    type_fair: 'معرض الكتاب',
    type_cinema: 'ليالي السينما والأدب',
    type_camping: 'تخييم',
    type_other: 'نشاط',
    translation_missing: 'تفاصيل هذا اللقاء متوفّرة بالعربية.',
    scroll_hint: 'اسحب لمشاهدة المزيد',
  },
  fr: {
    siteName: 'Bibliophiles Sousse',
    siteNameShort: 'Bibliophiles',
    siteLatin: 'Association des Amoureux des Livres de Sousse',
    nav_home: 'Accueil',
    nav_articles: 'Articles',
    nav_events: 'Rencontres',
    nav_about: "L'association",
    nav_join: 'Nous rejoindre',
    menu: 'Menu',
    otherLang: 'العربية',
    hero_title: 'Lire ensemble,',
    hero_subtitle: 'se retrouver autour du livre',
    hero_text:
      "L'Association des Amoureux des Livres de Sousse réunit des lecteurs autour du partage des lectures, de l'échange d'idées et de la découverte. À travers des rencontres de lecture, des conversations littéraires et des échanges avec des écrivains et des traducteurs, elle fait vivre un espace de curiosité et de dialogue.",
    meta_city: 'Sousse, Tunisie',
    meta_formats: 'Lecture · Conversations · Poésie · Traduction',
    hero_cta_events: 'Rencontres',
    hero_cta_join: 'Nous rejoindre',
    formats_title: 'Ce que nous faisons',
    who_more: "L'association",
    next_event: 'Prochaine rencontre',
    last_event: 'Dernière rencontre',
    no_upcoming: "Aucune rencontre annoncée pour le moment. Suivez l'association sur Instagram pour la prochaine date.",
    latest_articles: 'Derniers articles',
    all_articles: 'Tous les articles',
    all_events: 'Toutes les rencontres',
    details: 'Voir la rencontre',
    upcoming: 'Rencontres à venir',
    past: 'Archives',
    no_past: 'Pas encore de rencontres passées.',
    photos: 'Photos de la rencontre',
    where: 'Lieu',
    when: 'Date',
    guests: 'Invités',
    partners: 'En partenariat avec',
    sources: 'Sources',
    by: 'Par',
    back_articles: 'Articles',
    back_events: 'Rencontres',
    no_articles: "Pas encore d'articles en français.",
    articles_intro: 'Lectures, critiques et impressions écrites par les membres.',
    events_intro: 'Rencontres de lecture, conversations littéraires, poésie et échanges avec des écrivains et des traducteurs.',
    join_title: 'Nous rejoindre',
    join_intro:
      "Pour adhérer et connaître les prochaines rencontres, suivez l'association sur Instagram et écrivez-lui directement.",
    join_intro_form:
      "Pour adhérer, remplissez le formulaire d'adhésion. Pour connaître les prochaines rencontres, suivez l'association sur Instagram.",
    join_form_cta: "Formulaire d'adhésion",
    join_form_note: "Formulaire Google Forms, s'ouvre dans un nouvel onglet.",
    instagram_cta: 'Suivez-nous sur Instagram',
    contact_title: 'Contact',
    email: 'E-mail',
    phone: 'Téléphone',
    sample_banner: "Contenu d'exemple — à remplacer par le vrai contenu de l'association.",
    footer_rights: 'Association des Amoureux des Livres de Sousse',
    editors: 'Espace éditeurs',
    tba: 'À préciser',
    type_reading: 'Journées de lecture',
    type_poetry: 'Rencontre poétique',
    type_author: 'Rencontre avec un auteur / traducteur',
    type_lecture: 'Conversation littéraire',
    type_fair: 'Salon du livre',
    type_cinema: 'Nuits du cinéma et de la littérature',
    type_camping: 'Camping',
    type_other: 'Activité',
    translation_missing: 'Le détail de cette rencontre est disponible en arabe.',
    scroll_hint: 'Faites défiler',
  },
} as const;

export type Key = keyof (typeof dict)['ar'];

export const t = (lang: Lang, key: Key) => dict[lang][key] ?? dict.ar[key];

/** precision 'month' shows only month + year, for events whose exact day is not confirmed. */
export const formatDate = (lang: Lang, d: Date, withTime = false, precision: 'day' | 'month' = 'day') =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-TN' : 'fr-FR', {
    ...(precision === 'day' ? { day: 'numeric' } : {}),
    month: 'long',
    year: 'numeric',
    ...(withTime && precision === 'day' ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' as const } : {}),
    timeZone: 'Africa/Tunis',
  }).format(d);
