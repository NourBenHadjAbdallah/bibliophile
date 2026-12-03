// Field definitions for the admin dashboard. Used by the dashboard (to draw forms) and by the
// API (to validate what it saves). Keep in step with src/content.config.ts.

export type FieldType =
  | 'string' | 'text' | 'markdown' | 'date' | 'datetime' | 'select' | 'boolean'
  | 'image' | 'tags' | 'gallery' | 'sources';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  options?: { value: string; label: string }[];
  default?: unknown;
  dir?: 'rtl' | 'ltr';
  /** Must be an https:// link (or empty). */
  url?: boolean;
}

export interface CollectionDef {
  name: string;
  label: string;
  singular: string;
  /** Folder (from the project root) holding one .md file per entry. */
  dir: string;
  /** false = fixed entries (no create / delete). */
  canCreate: boolean;
  titleField: string;
  dateField?: string;
  fields: Field[];
}

export const COLLECTIONS: CollectionDef[] = [
  {
    name: 'articles',
    label: 'المقالات',
    singular: 'مقال',
    dir: 'src/content/articles',
    canCreate: true,
    titleField: 'title',
    dateField: 'date',
    fields: [
      { name: 'title', label: 'العنوان', type: 'string', required: true },
      { name: 'date', label: 'التاريخ', type: 'date', required: true },
      { name: 'author', label: 'الكاتب(ة)', type: 'string', hint: 'الاسم فقط (مثلاً: سلمى بن علي). يظهر في آخر المقال كتوقيع «— بقلم سلمى بن علي».' },
      {
        name: 'lang', label: 'لغة المقال', type: 'select', default: 'ar',
        options: [{ value: 'ar', label: 'العربية' }, { value: 'fr', label: 'Français' }],
      },
      { name: 'excerpt', label: 'ملخّص قصير', type: 'text', hint: 'يظهر في قائمة المقالات' },
      { name: 'cover', label: 'صورة الغلاف', type: 'image' },
      { name: 'tags', label: 'كلمات مفتاحية', type: 'tags', hint: 'افصلوا بينها بفاصلة' },
      { name: 'draft', label: 'مسودّة (لا تُنشر بعد)', type: 'boolean' },
      { name: 'body', label: 'نصّ المقال', type: 'markdown' },
    ],
  },
  {
    name: 'events',
    label: 'اللقاءات',
    singular: 'لقاء',
    dir: 'src/content/events',
    canCreate: true,
    titleField: 'title_ar',
    dateField: 'date',
    fields: [
      { name: 'title_ar', label: 'عنوان اللقاء', type: 'string', required: true },
      { name: 'title_fr', label: 'Titre (français — اختياري)', type: 'string', dir: 'ltr' },
      { name: 'date', label: 'الموعد', type: 'datetime', required: true, hint: 'إذا كانت الساعة غير معروفة اتركوها 00:00' },
      {
        name: 'date_precision', label: 'دقّة التاريخ', type: 'select', default: 'day',
        options: [{ value: 'day', label: 'اليوم معروف' }, { value: 'month', label: 'الشهر فقط' }],
      },
      {
        name: 'type', label: 'نوع النشاط', type: 'select', default: 'reading',
        options: [
          { value: 'reading', label: 'أيام القراءة / جلسة قراءة' },
          { value: 'poetry', label: 'لقاء / أمسية شعرية' },
          { value: 'author', label: 'لقاء مع كاتب / مترجم' },
          { value: 'lecture', label: 'حوار أدبي / محاضرة' },
          { value: 'fair', label: 'معرض الكتاب' },
          { value: 'cinema', label: 'عرض سينمائي (ليالي السينما)' },
          { value: 'camping', label: 'تخييم' },
          { value: 'other', label: 'نشاط آخر' },
        ],
      },
      { name: 'location_ar', label: 'المكان', type: 'string' },
      { name: 'location_fr', label: 'Lieu (français — اختياري)', type: 'string', dir: 'ltr' },
      { name: 'guests_ar', label: 'الضيوف', type: 'string' },
      { name: 'guests_fr', label: 'Invités (français — اختياري)', type: 'string', dir: 'ltr' },
      { name: 'partners_ar', label: 'الشركاء', type: 'string' },
      { name: 'partners_fr', label: 'Partenaires (français — اختياري)', type: 'string', dir: 'ltr' },
      { name: 'summary_ar', label: 'ملخّص قصير', type: 'text' },
      { name: 'summary_fr', label: 'Résumé (français — اختياري)', type: 'text', dir: 'ltr' },
      { name: 'cover', label: 'صورة الغلاف / الملصق', type: 'image' },
      { name: 'gallery', label: 'صور اللقاء', type: 'gallery', hint: 'أضيفوا الصور بعد انعقاد اللقاء' },
      { name: 'sources', label: 'المصادر', type: 'sources', hint: 'رابط الإعلان الرسمي أو المقال الصحفي' },
      { name: 'draft', label: 'مسودّة (لا تُنشر بعد)', type: 'boolean' },
      { name: 'body', label: 'وصف اللقاء', type: 'markdown' },
      { name: 'description_fr', label: 'Description (français — اختياري)', type: 'markdown', dir: 'ltr' },
    ],
  },
  {
    name: 'pages',
    label: 'صفحات الموقع',
    singular: 'صفحة',
    dir: 'src/content/pages',
    canCreate: false,
    titleField: 'title',
    fields: [
      { name: 'title', label: 'العنوان', type: 'string', required: true },
      { name: 'pending', label: 'نصّ مقترح في انتظار مصادقة الجمعية', type: 'boolean' },
      { name: 'body', label: 'النصّ', type: 'markdown' },
    ],
  },
];

export const SETTINGS_FILE = 'src/data/site.json';
export const SETTINGS_FIELDS: Field[] = [
  { name: 'instagram', label: 'رابط إنستغرام', type: 'string', dir: 'ltr', required: true, url: true },
  {
    name: 'join_form', label: 'رابط استمارة الانخراط (Google Forms)', type: 'string', dir: 'ltr', url: true,
    hint: 'يظهر زرّ «استمارة الانخراط» في صفحة «انضمّ إلينا». اتركوه فارغاً لإخفاء الزرّ.',
  },
  { name: 'email', label: 'البريد الإلكتروني', type: 'string', dir: 'ltr' },
  { name: 'facebook', label: 'رابط صفحة فيسبوك', type: 'string', dir: 'ltr', url: true, hint: 'اتركوه فارغاً لإخفائه من الموقع.' },
  { name: 'linkedin', label: 'رابط صفحة لينكدإن', type: 'string', dir: 'ltr', url: true, hint: 'اتركوه فارغاً إلى حين إنشاء الصفحة.' },
  { name: 'phone', label: 'الهاتف', type: 'string', dir: 'ltr' },
  { name: 'address_ar', label: 'العنوان', type: 'string' },
  { name: 'address_fr', label: 'Adresse (français)', type: 'string', dir: 'ltr' },
  { name: 'meeting_note_ar', label: 'ملاحظة عن مكان اللقاءات المعتاد', type: 'text' },
  { name: 'meeting_note_fr', label: 'Note sur le lieu habituel (français)', type: 'text', dir: 'ltr' },
];

export const UPLOAD_DIR = 'public/uploads';

export const getCollectionDef = (name: string) => COLLECTIONS.find((c) => c.name === name);

/** Entry ids become file names: only latin letters, digits and dashes. */
export const ID_RE = /^[a-z0-9][a-z0-9-]{0,80}$/i;
