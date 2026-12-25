/* ==========================================================================
   BATCOMPUTER PLANNER — Bilingual Arabic / English Dictionary (i18n)
   © 2026 Kareem Hesham
   ========================================================================== */

(function (global) {
  'use strict';

  const DICT = {
    ar: {
      nav_day: 'اليوم',
      nav_week: 'الأسبوع',
      nav_diet: 'النظام الغذائي',
      nav_calories: 'المساعد الذكي',
      day_add_block: 'موعد جديد',
      day_hours_prefix: 'إجمالي ساعات الجدول:',
      day_quick_title: 'حاجات عليا النهاردة',
      day_quick_placeholder: 'اكتب مهمة سريعة (مثلاً: أراجع درس / أجهز شنطة الجيم)...',
      day_quick_add: 'إضافة',
      day_complete_title: 'تم إنجاز يومك بالكامل',
      day_complete_sub: 'ممتاز — كل المواعيد والمهام اتقفلت 100%.',

      week_badge: 'التخطيط التفاعلي للأسبوع',
      week_title: 'جدول الأسبوع بالكامل',
      week_lead: 'اضغط على أي يوم، اكتب الحاجات اللي عليك جواه وعدّلها براحتك — وكل تغيير هيتحدث في صفحة اليوم تلقائياً.',
      week_overall_lbl: 'إنجاز الأسبوع الكلي',

      diet_badge: 'خطة الوجبات والترطيب',
      diet_title: 'النظام الغذائي',
      diet_lead: 'تحكّم كامل في وجباتك اليومية بعيداً عن مهام الشغل والمذاكرة — أضف وعدّل وجباتك وتابع البروتين والسعرات والمياه.',
      diet_protein_lbl: 'البروتين المكتمل',
      diet_cal_lbl: 'السعرات المكتملة',
      diet_water_lbl: 'شرب المياه',
      diet_add_meal: 'إضافة وجبة',
      diet_reset_checks: 'تصفير علامات اليوم',

      chat_badge: 'المساعد الشخصي الذكي',
      chat_title: 'المساعد الذكي',
      chat_lead: 'دردش في أي موضوع، خد رأيي في قراراتك وشغلك ومذاكرتك، أو صوّر أي طبق لحساب سعراته فوراً.',
      chat_history_btn: 'السجل',
      chat_new_btn: 'محادثة جديدة',
      chat_history_title: 'سجل المحادثات',
      chat_placeholder: 'اتكلم معايا في أي موضوع، خد رأيي، أو صوّر طبقك لحساب سعراته...',
      chat_attach_title: 'صورة جاهزة للإرسال',
      chat_attach_sub: 'اكتب سؤالك أو اضغط إرسال لتحليل الصورة أو حساب السعرات',
      chat_welcome: 'تقدر تدردش معايا في أي موضوع في الدنيا — تاخد رأيي في شغلك أو مذاكرتك أو يومك، تسألني في أي مجال، أو تصوّر طبقك تحت وهحسبلك السعرات والبروتين فوراً.',
      chat_chip_1: 'تنظيم وقتي وتركيزي',
      chat_chip_2: '3 بيضات + 70 جم شوفان',
      chat_chip_3: 'نصيحة وتحفيز لأهدافي',

      alarm_add_mode: 'إضافة منبه جديد',
      alarm_cancel: 'إلغاء التعديل',
      alarm_label_ph: 'عنوان المنبه (مثلاً: صحيان / تمرين / ميعاد مهم)',
      alarm_repeat: 'تكرار يومياً',
      alarm_days_lbl: 'أو اختر أيام محددة في الأسبوع:',
      alarm_date_lbl: 'أو تاريخ محدد (اختياري):',
      alarm_save: 'حفظ المنبه',
      sw_lap: 'لفة',
      sw_reset: 'تصفير',

      clock_tab_alarms: 'المنبهات',
      clock_tab_timer: 'المؤقت',
      clock_tab_stopwatch: 'ساعة إيقاف',
      clock_settings_title: 'إعدادات الساعة والمنبه',
      clock_tz_label: 'توقيت البلد (لو مسافر أو حابب تغير التوقيت)',
      clock_sound_label: 'صوت المنبهات والمؤقت',
      clock_upload_tone: 'صوت أو فيديو من جهازي (MP3 / MP4 / MOV)',
      clock_preview: 'تجربة',
      clock_done: 'تم',
      timer_style_batman: 'باتمان',
      timer_style_pixel: 'بيكسل',
      timer_style_flip: 'Flip عمودي',
      timer_style_minimal: 'نبض هادئ',
      timer_fullscreen: 'ملء الشاشة',
      timer_hours: 'ساعات',
      timer_mins: 'دقائق',
      timer_secs: 'ثواني',
      timer_name_lbl: 'اسم المؤقت (اختياري)',
      timer_name_ph: 'مثلاً: راحة بين المجموعات / مذاكرة',
      timer_start: 'ابدأ',
      timer_pause: 'إيقاف مؤقت',
      timer_reset: 'إعادة',

      cal_title: 'التقويم والمناسبات',
      cal_lead: 'حدد أيام المناسبات وأعياد الميلاد والامتحانات في السنة كلها مع عد تنازلي تلقائي وتقويم هجري وميلادي.',
      cal_today: 'اليوم',
      cal_year: 'السنة',
      cal_month: 'الشهر',
      cal_add: 'مناسبة',
      cal_add_day: 'إضافة لهذا اليوم',
      cal_search_ph: 'ابحث عن أي مناسبة أو تاريخ في السنة...',
      cal_upcoming_title: 'العد التنازلي للمناسبات القادمة',

      set_badge: 'لوحة التحكم والتخصيص',
      set_title: 'إعدادات النظام',
      set_back: 'رجوع للرئيسية',
      set_lead: 'خصّص هويتك، لغة التطبيق، الثيم والأبطال، والمزامنة السحابية بين أجهزتك.',
      set_id_title: 'الهوية الشخصية',
      set_id_sub: 'الاسم اللي بيظهر في الترحيب فوق (WELCOME MASTER ...)',
      set_save: 'حفظ',
      set_lang_title: 'اللغة والمظهر (الثيمات)',
      set_lang_sub: 'اختر لغة التطبيق والثيم المفضل ليك (داكن، نهاري فاتح، أو أبطال خارقين)',
      set_lang_label: 'لغة الواجهة',
      set_theme_label: 'ثيم التطبيق',
      theme_batman: 'باتمان',
      theme_light: 'نهاري هادئ',
      theme_spiderman: 'سبايدرمان',
      theme_ironman: 'آيرون مان',
      theme_wonderwoman: 'وندر وومان',
      theme_emerald: 'جرين لانترن',
      theme_royal: 'بلاك بانثر',
      set_auto_reset_note: 'يتم تصفير علامات الأسبوع تلقائياً مع بداية كل أسبوع جديد (يوم السبت) وتصفير وجبات ومياه اليوم تلقائياً كل صباح.',
      footer_note: 'محفوظ تلقائياً • اختصار N لإضافة موعد',
      pwa_banner_title: 'ثبّت التطبيق على جهازك',
      pwa_banner_desc: 'افتحه بضغطة واحدة من الشاشة الرئيسية بشاشة كاملة بدون شريط المتصفح.',
      pwa_ios_step1: '1. اضغط زر المشاركة (⬆) في Safari',
      pwa_ios_step2: '2. اختر «إضافة إلى الشاشة الرئيسية»',
      pwa_banner_install: 'تثبيت التطبيق الآن',
      pwa_banner_later: 'لاحقاً',
      set_cloud_title: 'المزامنة السحابية وتثبيت التطبيق',
      set_cloud_sub: 'بياناتك محفوظة تلقائياً في قاعدة بيانات Supabase — انسخ الكود لتشغيل نفس جدولك على الآيفون والكمبيوتر',
      set_sync_code_lbl: 'كود المزامنة الخاص بك (لربط أجهزتك معاً)',
      set_copy: 'نسخ',
      set_link_lbl: 'عندك كود من جهاز تاني؟ الصقه هنا للربط فوراً',
      set_link_btn: 'ربط الجهاز',
      set_install_title: 'تحميل التطبيق على جهازك',
      set_install_sub: 'تثبيته على الآيفون أو الأندرويد أو الكمبيوتر',
      set_backup_title: 'النسخ الاحتياطي والبيانات',
      set_backup_sub: 'احفظ جدولك ونظامك الغذائي أو استرجع نسخة محفوظة سابقاً',
      set_export_title: 'تحميل نسخة احتياطية',
      set_export_sub: 'حفظ جدولك ونظامك ومنبهاتك في ملف',
      set_import_title: 'استرجاع نسخة احتياطية',
      set_import_sub: 'تحميل ملف محفوظ سابقاً',
      set_danger_title: 'مسح البيانات',
      set_danger_sub: 'للبدء من صفحة بيضاء بالكامل (مع الاحتفاظ باسمك وإعداداتك)',
      set_clear_title: 'مسح الكل والبدء من الصفر',
      set_clear_sub: 'حذف المواعيد والوجبات والمنبهات الحالية',

      days: { sat: 'السبت', sun: 'الأحد', mon: 'الاثنين', tue: 'الثلاثاء', wed: 'الأربعاء', thu: 'الخميس', fri: 'الجمعة' },
      daysShort: ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'],
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
    },
    en: {
      nav_day: 'Today',
      nav_week: 'Week',
      nav_diet: 'Diet Plan',
      nav_calories: 'AI Assistant',
      day_add_block: 'New Block',
      day_hours_prefix: 'Scheduled hours:',
      day_quick_title: 'Quick Tasks Today',
      day_quick_placeholder: 'Add a quick task (e.g. review notes / pack gym bag)...',
      day_quick_add: 'Add',
      day_complete_title: 'Mission Complete — 100%',
      day_complete_sub: 'Great work — every scheduled block and task is checked off.',

      week_badge: 'INTERACTIVE WEEKLY PLANNER',
      week_title: 'Full Weekly Schedule',
      week_lead: 'Tap any day to add, edit, or check off items — every update syncs automatically to Today.',
      week_overall_lbl: 'Weekly Progress',

      diet_badge: 'MEALS & HYDRATION TRACKER',
      diet_title: 'Diet Plan',
      diet_lead: 'Manage your daily meals separately from work & study tasks — track protein, calories, and water.',
      diet_protein_lbl: 'Protein Eaten',
      diet_cal_lbl: 'Calories Eaten',
      diet_water_lbl: 'Water Intake',
      diet_add_meal: 'Add Meal',
      diet_reset_checks: 'Reset Today',

      chat_badge: 'PERSONAL AI ASSISTANT',
      chat_title: 'AI Assistant',
      chat_lead: 'Chat about anything — get advice, plan your day, ask questions, or snap any dish photo to estimate calories.',
      chat_history_btn: 'History',
      chat_new_btn: 'New Chat',
      chat_history_title: 'Chat History',
      chat_placeholder: 'Ask me anything, get advice, or attach a meal photo...',
      chat_attach_title: 'Photo ready to send',
      chat_attach_sub: 'Type your question or hit send to analyze the photo',
      chat_welcome: 'Chat with me about anything — work, study, life advice, planning, or tap the Camera / Photo icon below to analyze any dish and calculate calories & protein.',
      chat_chip_1: 'Organize my day & focus',
      chat_chip_2: '3 eggs + 70g oats',
      chat_chip_3: 'Advice & motivation',

      alarm_add_mode: 'Add New Alarm',
      alarm_cancel: 'Cancel Edit',
      alarm_label_ph: 'Alarm title (e.g. Wake up / Gym / Meeting)',
      alarm_repeat: 'Repeat daily',
      alarm_days_lbl: 'Or pick specific weekdays:',
      alarm_date_lbl: 'Or pick a specific date (optional):',
      alarm_save: 'Save Alarm',
      sw_lap: 'Lap',
      sw_reset: 'Reset',

      clock_tab_alarms: 'Alarms',
      clock_tab_timer: 'Timer',
      clock_tab_stopwatch: 'Stopwatch',
      clock_settings_title: 'Clock & Alarm Settings',
      clock_tz_label: 'Country / Timezone (switch anytime when traveling)',
      clock_sound_label: 'Alarm & Timer Ringtone',
      clock_upload_tone: 'Audio or Video from Device (MP3 / MP4 / MOV)',
      clock_preview: 'Preview',
      clock_done: 'Done',
      timer_style_batman: 'Batman',
      timer_style_pixel: 'Pixel',
      timer_style_flip: 'Vertical Flip',
      timer_style_minimal: 'Calm Pulse',
      timer_fullscreen: 'Fullscreen',
      timer_hours: 'Hours',
      timer_mins: 'Minutes',
      timer_secs: 'Seconds',
      timer_name_lbl: 'Timer Label (optional)',
      timer_name_ph: 'e.g. Rest set / Deep focus',
      timer_start: 'Start',
      timer_pause: 'Pause',
      timer_reset: 'Reset',

      cal_title: 'Calendar & Occasions',
      cal_lead: 'Mark birthdays, exams, trips, and special dates across the year with live countdowns and Hijri dates.',
      cal_today: 'Today',
      cal_year: 'Year',
      cal_month: 'Month',
      cal_add: 'Event',
      cal_add_day: 'Add to Day',
      cal_search_ph: 'Search any occasion or date in the year...',
      cal_upcoming_title: 'Upcoming Occasions Countdown',

      set_badge: 'CONTROL PANEL & PERSONALIZATION',
      set_title: 'System Settings',
      set_back: 'Back Home',
      set_lead: 'Customize your name, language, app theme & hero emblem, and cross-device cloud sync.',
      set_id_title: 'Personal Identity',
      set_id_sub: 'Your name shown in the top greeting (WELCOME MASTER ...)',
      set_save: 'Save',
      set_lang_title: 'Language & App Themes',
      set_lang_sub: 'Switch between Arabic & English and pick your favorite look (Dark, Clean Light, or Superheroes)',
      set_lang_label: 'App Language',
      set_theme_label: 'App Theme',
      theme_batman: 'Batman',
      theme_light: 'Clean Light',
      theme_spiderman: 'Spider-Man',
      theme_ironman: 'Iron Man',
      theme_wonderwoman: 'Wonder Woman',
      theme_emerald: 'Green Lantern',
      theme_royal: 'Black Panther',
      set_auto_reset_note: 'Weekly checkmarks auto-reset every Saturday morning, and daily meals & water reset automatically each morning.',
      footer_note: 'Auto-saved • Press N to add a block',
      pwa_banner_title: 'Install App on Your Device',
      pwa_banner_desc: 'Launch directly from your Home Screen in full-screen app mode.',
      pwa_ios_step1: '1. Tap the Share button in Safari',
      pwa_ios_step2: '2. Tap "Add to Home Screen"',
      pwa_banner_install: 'Install App Now',
      pwa_banner_later: 'Later',
      set_cloud_title: 'Cloud Sync & App Install',
      set_cloud_sub: 'Your data auto-syncs to Supabase PostgreSQL — copy your Sync Code to link your iPhone and PC.',
      set_sync_code_lbl: 'Your Personal Sync Code',
      set_copy: 'Copy',
      set_link_lbl: 'Have a code from another device? Paste it here to link',
      set_link_btn: 'Link Device',
      set_install_title: 'Install App on Your Device',
      set_install_sub: 'Add to iPhone, Android, or Desktop Home Screen',
      set_backup_title: 'Backup & Data',
      set_backup_sub: 'Export a local JSON backup or restore a saved file',
      set_export_title: 'Export Backup File',
      set_export_sub: 'Download your schedule, diet, alarms & events',
      set_import_title: 'Restore Backup File',
      set_import_sub: 'Load a previously saved JSON file',
      set_danger_title: 'Reset Data',
      set_danger_sub: 'Start from a clean slate (keeps your name & theme)',
      set_clear_title: 'Clear All & Start Fresh',
      set_clear_sub: 'Delete current schedule, meals, and alarms',

      days: { sat: 'Saturday', sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday' },
      daysShort: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    }
  };

  function getLang(settings) {
    return settings && settings.language === 'en' ? 'en' : 'ar';
  }

  function t(lang, key) {
    const pack = DICT[lang] || DICT.ar;
    return pack[key] !== undefined ? pack[key] : (DICT.ar[key] || key);
  }

  function applyDomI18n(lang) {
    const isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'ar';
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    document.body.classList.toggle('lang-en', isEn);
    document.body.classList.toggle('lang-ar', !isEn);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(lang, el.dataset.i18n);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const val = t(lang, el.dataset.i18nPh);
      if (typeof val === 'string') el.setAttribute('placeholder', val);
    });
  }

  global.PlannerI18n = {
    DICT,
    getLang,
    t,
    applyDomI18n
  };
})(window);
