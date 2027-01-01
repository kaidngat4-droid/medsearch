/**
 * ============================================================
 * MedSearch Yemen - app.js (Final Production Version)
 * ============================================================
 * محرك البحث الطبي العالمي - النسخة النهائية مع جميع التحسينات
 * 
 * @version     4.0.0
 * @author      Dr. Salah Al-Ahdal
 * @email       salahalahdal43@gmail.com
 * @phone       +967 711 129 611
 * @location    الجمهورية اليمنية
 * @license     All Rights Reserved
 * ============================================================
 */

// ═══════════════════════════════════════════════════════════
// 1. الإعدادات والثوابت
// ═══════════════════════════════════════════════════════════

const APP_NAME = 'MedSearch Yemen';
const APP_SHORT_NAME = 'MedSearch';
const APP_VERSION = '4.0.0';
const DB_NAME = 'MedSearchDB';
const DB_VERSION = 1;
const THEME_KEY = 'medsearch_theme';
const INSTALL_DISMISSED_KEY = 'medsearch_install_dismissed';
const QR_HISTORY_KEY = 'medsearch_qr_history';

// مصادر تحميل ZXing (رئيسي واحتياطي)
const ZXING_CDN_PRIMARY = 'https://unpkg.com/@zxing/browser@0.1.5/umd/index.min.js';
const ZXING_CDN_FALLBACK = 'https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/index.min.js';

// ═══════════════════════════════════════════════════════════
// 2. مصادر البحث الموحدة
// ═══════════════════════════════════════════════════════════

const SEARCH_SOURCES = [
    {
        name: 'Google',
        desc: 'البحث الشامل',
        icon: '\u{1F50D}',
        color: '#4285f4',
        key: 'google',
        url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q + ' medical')}`
    },
    {
        name: 'PubMed',
        desc: '+35 مليون مقالة',
        icon: '\u{1F4C4}',
        color: '#e53935',
        key: 'pubmed',
        url: (q) => `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q)}`
    },
    {
        name: 'WHO',
        desc: 'منظمة الصحة العالمية',
        icon: '\u{1F30D}',
        color: '#43a047',
        key: 'who',
        url: (q) => `https://www.who.int/search?query=${encodeURIComponent(q)}`
    },
    {
        name: 'Mayo Clinic',
        desc: 'موسوعة طبية',
        icon: '\u{1F3E5}',
        color: '#ff6f00',
        key: 'mayo',
        url: (q) => `https://www.mayoclinic.org/search/search-results?q=${encodeURIComponent(q)}`
    },
    {
        name: 'WebMD',
        desc: 'صحة وأدوية',
        icon: '\u{1F4BB}',
        color: '#00acc1',
        key: 'webmd',
        url: (q) => `https://www.webmd.com/search?query=${encodeURIComponent(q)}`
    },
    {
        name: 'Medscape',
        desc: 'أخبار طبية',
        icon: '\u{1F4F0}',
        color: '#5e35b1',
        key: 'medscape',
        url: (q) => `https://www.google.com/search?q=${encodeURIComponent('site:medscape.com ' + q)}`
    },
    {
        name: 'Drugs.com',
        desc: 'مرجع شامل للأدوية والتداخلات الدوائية',
        icon: '\u{1F48A}',
        color: '#00897b',
        key: 'drugs',
        url: (q) => `https://www.drugs.com/search.php?searchterm=${encodeURIComponent(q)}`
    },
    {
        name: 'NHS',
        desc: 'خدمات بريطانية',
        icon: '\u{1F1EC}\u{1F1E7}',
        color: '#005eb8',
        key: 'nhs',
        url: (q) => `https://www.nhs.uk/search/?q=${encodeURIComponent(q)}`
    }
];

// ═══════════════════════════════════════════════════════════
// 3. قاعدة البيانات الطبية
// ═══════════════════════════════════════════════════════════

const MEDICAL_DB = {
    pharmacology: {
        name: 'قاموس علم الأدوية',
        icon: '\u{1F48A}',
        color: 'warning',
        desc: 'أدوية | جرعات | تفاعلات | آثار جانبية | موانع | تصنيف | آلية عمل',
        stats: ['جرعات', 'تفاعلات', 'موانع'],
        data: [
            { id: 2, name: 'أموكسيسيلين', nameEn: 'Amoxicillin', category: 'مضاد حيوي (بنسلين)', dose: '500 ملغ كل 8 ساعات أو 875 ملغ كل 12 ساعة (للبالغين)', maxDose: '3000 ملغ/اليوم', sideEffects: 'إسهال، غثيان، طفح جلدي، حساسية', interactions: 'ميثوتريكسات، وارفارين، حبوب منع الحمل', contraindications: 'حساسية البنسلين، تاريخ التهاب كبدي من الدواء', pregnancy: 'يُعد آمناً عموماً؛ استشر الطبيب', form: 'كبسولات، شراب، حقن', mechanism: 'تثبيط بناء جدار الخلية البكتيرية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Amoxicillin' },
            { id: 3, name: 'ميترونيدازول', nameEn: 'Metronidazole', category: 'مضاد حيوي / مضاد طفيليات', dose: '500 ملغ كل 8 ساعات (للعدوى الشديدة) أو 250 ملغ كل 8 ساعات (للعدوى البسيطة)', maxDose: '2000 ملغ/اليوم', sideEffects: 'طعم معدني، غثيان، صداع، إطالة QT نادرة', interactions: 'الكحول (تفاعل خطير)، وارفارين', contraindications: 'الحمل (الثلث الأول)، أمراض الجهاز العصبي', pregnancy: 'يتجنب في الثلث الأول', form: 'أقراص، جل، تحاميل، حقن', mechanism: 'تدمير الحمض النووي للكائنات الدقيقة', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Metronidazole' },
            { id: 4, name: 'أوميبرازول', nameEn: 'Omeprazole', category: 'مثبط مضخة البروتون', dose: '20-40 ملغ يومياً', maxDose: '80 ملغ/اليوم', sideEffects: 'صداع، إسهال، إمساك', interactions: 'كلوبيدوقرل، كيتوكونازول، ميثوتريكسات', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم عند الحاجة وبإشراف الطبيب', form: 'كبسولات، حقن', mechanism: 'تثبيط مضخة البروتون في المعدة', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Omeprazole' },
            { id: 6, name: 'سيتالوبرام', nameEn: 'Citalopram', category: 'مضاد اكتئاب (SSRI)', dose: '20 ملغ يومياً', maxDose: '40 ملغ/اليوم', sideEffects: 'غثيان، صداع، أرق، تعرق', interactions: 'مثبطات MAO، أدوية إطالة QT، تريبتانات', contraindications: 'استخدام مع مثبطات MAO، فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب', mechanism: 'تثبيط إعادة امتصاص السيروتونين', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Citalopram' },
            { id: 7, name: 'ميتفورمين', nameEn: 'Metformin', category: 'مضاد سكري (بيغوانيد)', dose: '500-1000 ملغ مرتين يومياً', maxDose: '2550 ملغ/اليوم', sideEffects: 'إسهال، غثيان، طعم معدني، فقدان شهية', interactions: 'الكحول، مواد التباين، اليود المشع', contraindications: 'فشل كلوي، حماض لاكتيكي', pregnancy: 'يُعد آمناً عموماً؛ استشر الطبيب', form: 'أقراص، شراب', mechanism: 'تقليل إنتاج الجلوكوز في الكبد', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Metformin' },
            { id: 8, name: 'أتورفاستاتين', nameEn: 'Atorvastatin', category: 'خافض للدهون (ستاتين)', dose: '10-20 ملغ (جرعة ابتدائية) إلى 80 ملغ يومياً (الحد الأقصى)', maxDose: '80 ملغ/اليوم', sideEffects: 'ألم عضلي، صداع، اضطراب كبدي، ارتفاع إنزيمات الكبد', interactions: 'كلاريثروميسين، جريب فروت، سيكلوسبورين', contraindications: 'مرض كبدي نشط، حمل', pregnancy: 'ممنوع في الحمل', form: 'أقراص', mechanism: 'تثبيط إنزيم HMG-CoA ريدكتاز', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Atorvastatin' },
            { id: 9, name: 'ليفوثيروكسين', nameEn: 'Levothyroxine', category: 'هرمون الغدة الدرقية', dose: '25-200 ميكروغرام يومياً (يجب تناولها على معدة فارغة)', maxDose: 'حسب الحالة', sideEffects: 'خفقان، أرق، فقدان وزن، عصبية، رعاش، عدم انتظام ضربات القلب', interactions: 'الحديد، الكالسيوم، مضادات الحموضة، سوكرالفات', contraindications: 'فرط نشاط الغدة الدرقية غير المعالج', pregnancy: 'يُستخدم في الحمل مع متابعة الجرعة طبياً', form: 'أقراص', mechanism: 'بديل لهرمون T4', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Levothyroxine' },
            { id: 10, name: 'لوسارتان', nameEn: 'Losartan', category: 'مضاد ضغط (ARB)', dose: '50 ملغ يومياً', maxDose: '100 ملغ/اليوم', sideEffects: 'دوار، فرط بوتاسيوم', interactions: 'مضادات الالتهاب، مكملات البوتاسيوم', contraindications: 'الحمل، تضيق الشريان الكلوي', pregnancy: 'ممنوع في الحمل', form: 'أقراص', mechanism: 'حصر مستقبلات أنجيوتنسين II', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Losartan' },
            { id: 11, name: 'ديكلوفيناك', nameEn: 'Diclofenac', category: 'مضاد التهاب غير ستيرويدي', dose: 'للبالغين: 75-150 ملغ يومياً مقسمة على 2-3 جرعات بعد وجبة أو وجبة خفيفة', maxDose: '150 ملغ/اليوم', sideEffects: 'ألم بطن، غثيان، طفح؛ مع الاستخدام الطويل أو الجرعات العالية: قرحة المعدة', interactions: 'لا يُجمع مع الأسبرين أو الإيبوبروفين أو النابروكسين دون استشارة الطبيب؛ لا مشكلة مع الباراسيتامول', contraindications: 'فرط الحساسية للدواء أو لمضادات الالتهاب، نوبات الربو الشديدة، قرحة أو نزيف هضمي، فشل القلب أو مرض قلبي وعائي', pregnancy: 'يُتجنب بعد الأسبوع 20 من الحمل، وممنوع في الثلث الأخير', form: 'أقراص، كبسولات، تحاميل، جل، لصقات، حقن', mechanism: 'تثبيط إنزيمات COX', source: 'NHS (diclofenac)، آخر مراجعة للصفحة: أغسطس 2024' },
            { id: 12, name: 'جليكلازيد', nameEn: 'Gliclazide', category: 'خافض سكر فموي (سلفونيل يوريا)', dose: 'للبالغين: 40-80 ملغ يومياً في البداية وتُعدَّل حسب الاستجابة؛ ما فوق 160 ملغ يُقسَّم على جرعتين مع الوجبات', maxDose: '320 ملغ/اليوم (أقراص عادية)؛ 120 ملغ/اليوم (الممتدة المفعول)', sideEffects: 'هبوط السكر، زيادة الوزن', interactions: 'وارفارين (قد يزيد تأثيره)، الكحول، مضادات الالتهاب (قد تحتاج تعديل الجرعة)', contraindications: 'السكري من النوع 1، الحماض الكيتوني السكري، قصور الكبد أو الكلى الشديد', pregnancy: 'غير مناسب في الحمل', form: 'أقراص عادية، أقراص ممتدة المفعول', mechanism: 'تحفيز إفراز الإنسولين من البنكرياس', source: 'NHS (gliclazide)؛ SmPC على medicines.org.uk' },
            { id: 13, name: 'باراسيتامول', nameEn: 'Paracetamol', category: 'مسكن ألم / خافض حرارة', dose: '500-1000 ملغ كل 4-6 ساعات', maxDose: '4000 ملغ/اليوم', sideEffects: 'غثيان، طفح جلدي، نادراً سمية كبدية', interactions: 'الكحول يزيد سمية الكبد، مضادات التخثر', contraindications: 'أمراض الكبد الحادة، فرط الحساسية', pregnancy: 'يُعد آمناً نسبياً؛ استشر الطبيب', form: 'أقراص، شراب، تحاميل، حقن', mechanism: 'تثبيط COX في الجهاز العصبي المركزي', source: 'https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02' },
            { id: 14, name: 'إيبوبروفين', nameEn: 'Ibuprofen', category: 'مضاد التهاب غير ستيرويدي (NSAID)', dose: '400-800 ملغ كل 6-8 ساعات', maxDose: '1200 ملغ/اليوم (بدون وصفة)، 2400 ملغ بإشراف طبي', sideEffects: 'آلام معدة، قرحة، نزيف هضمي، ارتفاع ضغط', interactions: 'أسبرين، وارفارين، كورتيزون، أدوية الضغط', contraindications: 'قرحة المعدة، فشل كلوي، الثلث الثالث من الحمل', pregnancy: 'يُتجنب، خصوصاً بعد الأسبوع 20', form: 'أقراص، شراب، جل، تحاميل', mechanism: 'تثبيط COX-1 و COX-2', source: 'https://www.nhs.uk/medicines/ibuprofen-for-adults/' },
            { id: 16, name: 'أسبرين (حمض أسيتيل ساليسيليك)', nameEn: 'Aspirin', category: 'مسكن / مضاد التهاب / مضاد تجمع صفائح', dose: '75-100 ملغ يومياً (للوقاية)، 300-900 ملغ (للتسكين)', maxDose: '3000 ملغ/اليوم (مسكن)', sideEffects: 'نزيف معدي، طنين، حساسية', interactions: 'وارفارين، إيبوبروفين، كورتيزون', contraindications: 'قرحة المعدة، الأطفال (متلازمة راي)، نزيف نشط', pregnancy: 'يُتجنب في الثلث الثالث', form: 'أقراص', mechanism: 'تثبيط COX-1 بشكل غير عكسي', source: 'https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02'},
            { id: 18, name: 'أموكسيسيلين + كلافولانيك أسيد', nameEn: 'Amoxicillin/Clavulanic Acid', category: 'مضاد حيوي (بنسلين + مثبط بيتالاكتاماز)', dose: '625 ملغ كل 8 ساعات أو 1000 ملغ كل 12 ساعة', maxDose: '2000 ملغ/اليوم (حسب الجرعات المذكورة)', sideEffects: 'إسهال، غثيان، التهاب كبدي نادر', interactions: 'ميثوتريكسات، وارفارين', contraindications: 'حساسية البنسلين، تاريخ اليرقان الكبدي المرتبط بالدواء', pregnancy: 'يُستخدم عند الحاجة', form: 'أقراص، شراب، حقن', mechanism: 'تثبيط جدار الخلية + تثبيط إنزيم البيتالاكتاماز', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Amoxicillin%2FClavulanic%20Acid' },
            { id: 19, name: 'أزيثروميسين', nameEn: 'Azithromycin', category: 'مضاد حيوي (ماكروليد)', dose: '500 ملغ يومياً لمدة 3 أيام', maxDose: '500 ملغ/اليوم', sideEffects: 'غثيان، إسهال، ألم بطن', interactions: 'مضادات الحموضة، وارفارين، أدوية القلب', contraindications: 'حساسية الماكروليد، تاريخ يرقان صفراوي أو خلل كبدي مع الدواء، إطالة QT', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب، حقن', mechanism: 'تثبيط تخليق البروتين البكتيري', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Azithromycin' },
            { id: 20, name: 'كلاريثروميسين', nameEn: 'Clarithromycin', category: 'مضاد حيوي (ماكروليد)', dose: '500 ملغ كل 12 ساعة', maxDose: '1000 ملغ/اليوم', sideEffects: 'طعم معدني، إسهال، صداع، إطالة QT', interactions: 'ستاتين، وارفارين، كولشيسين', contraindications: 'حساسية الماكروليد، استخدام مع ستاتين، تاريخ إطالة QT', pregnancy: 'يُتجنب في الثلث الأول', form: 'أقراص، شراب', mechanism: 'تثبيط تخليق البروتين البكتيري', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Clarithromycin' },
            { id: 21, name: 'سيفيكسيم', nameEn: 'Cefixime', category: 'مضاد حيوي (سيفالوسبورين الجيل الثالث)', dose: '400 ملغ يومياً', maxDose: '400 ملغ/اليوم', sideEffects: 'إسهال، غثيان، ألم بطن', interactions: 'وارفارين، مضادات الحموضة', contraindications: 'حساسية السيفالوسبورين', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب', mechanism: 'تثبيط بناء جدار الخلية البكتيرية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Cefixime' },
            { id: 22, name: 'سيبروفلوكساسين', nameEn: 'Ciprofloxacin', category: 'مضاد حيوي (كينولون)', dose: '500-750 ملغ كل 12 ساعة (حسب شدة العدوى)', maxDose: '1500 ملغ/اليوم', sideEffects: 'غثيان، إسهال، التهاب أوتار', interactions: 'مضادات الحموضة، وارفارين، كافيين', contraindications: 'الحمل، الأطفال، تاريخ التهاب أوتار', pregnancy: 'يُتجنب', form: 'أقراص، حقن، قطرة', mechanism: 'تثبيط إنزيم DNA gyrase', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Ciprofloxacin' },
            { id: 24, name: 'دوكسيسايكلين', nameEn: 'Doxycycline', category: 'مضاد حيوي (تتراسيكلين)', dose: '100 ملغ كل 12 ساعة', maxDose: '200 ملغ/اليوم', sideEffects: 'حساسية للشمس، التهاب مريء، غثيان', interactions: 'مضادات الحموضة، حبوب منع الحمل، وارفارين', contraindications: 'الحمل، الأطفال تحت 8 سنوات', pregnancy: 'ممنوع', form: 'كبسولات، أقراص', mechanism: 'تثبيط تخليق البروتين البكتيري', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Doxycycline' },
            { id: 26, name: 'إيزوميبرازول', nameEn: 'Esomeprazole', category: 'مثبط مضخة البروتون', dose: '20-40 ملغ يومياً', maxDose: '80 ملغ/اليوم', sideEffects: 'صداع، إسهال، غثيان', interactions: 'كلوبيدوقرل، كيتوكونازول', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم عند الحاجة', form: 'أقراص، حقن', mechanism: 'تثبيط مضخة البروتون', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Esomeprazole' },
            { id: 27, name: 'بانتوبرازول', nameEn: 'Pantoprazole', category: 'مثبط مضخة البروتون', dose: '40 ملغ يومياً', maxDose: '80 ملغ/اليوم', sideEffects: 'صداع، إسهال', interactions: 'ميثوتريكسات، كيتوكونازول', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'أقراص، حقن', mechanism: 'تثبيط مضخة البروتون', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Pantoprazole' },
            { id: 28, name: 'ميتوكلوبراميد', nameEn: 'Metoclopramide', category: 'مضاد قيء / محفز حركة الأمعاء', dose: '10 ملغ كل 8 ساعات', maxDose: '30 ملغ/اليوم', sideEffects: 'نعاس، تململ، تشنجات عضلية', interactions: 'أدوية الجهاز العصبي، ليفودوبا', contraindications: 'انسداد معوي، ورم القواتم', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب، حقن', mechanism: 'مضاد لدوبامين D2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Metoclopramide' },
            { id: 29, name: 'أوندانسيترون', nameEn: 'Ondansetron', category: 'مضاد قيء', dose: '4-8 ملغ كل 8-12 ساعة', maxDose: '24 ملغ/اليوم (فموي)؛ الجرعة الوريدية الواحدة لا تتجاوز 16 ملغ', sideEffects: 'صداع، إمساك، إطالة QT', interactions: 'أدوية إطالة QT، سيروتونين', contraindications: 'فرط الحساسية، استخدام مع أبومورفين', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب، حقن', mechanism: 'مضاد لمستقبلات 5-HT3', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Ondansetron' },
            { id: 30, name: 'لوبيراميد', nameEn: 'Loperamide', category: 'مضاد إسهال', dose: '2 ملغ بعد كل براز رخو', maxDose: '8 ملغ/اليوم', sideEffects: 'إمساك، انتفاخ، دوار', interactions: 'أدوية إطالة QT، ريتونافير', contraindications: 'التهاب القولون التقرحي، إسهال دموي', pregnancy: 'يُستخدم بحذر', form: 'كبسولات، أقراص', mechanism: 'مضاد لمستقبلات الأفيون في الأمعاء', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Loperamide' },
            { id: 31, name: 'سيميثيكون', nameEn: 'Simethicone', category: 'مضاد انتفاخ', dose: '40-125 ملغ بعد الوجبات', maxDose: '500 ملغ/اليوم', sideEffects: 'نادراً غثيان', interactions: 'لا توجد تفاعلات هامة', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'أقراص، شراب', mechanism: 'تقليل التوتر السطحي للغازات', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Simethicone' },
            { id: 32, name: 'مضادات الحموضة (هيدروكسيد الألومنيوم والمغنيسيوم)', nameEn: 'Aluminum/Magnesium Hydroxide', category: 'مضاد حموضة', dose: '10-20 مل كل 4-6 ساعات', maxDose: '80 مل/اليوم', sideEffects: 'إمساك، إسهال', interactions: 'تقليل امتصاص المضادات الحيوية والحديد', contraindications: 'الفشل الكلوي', pregnancy: 'آمن', form: 'شراب، أقراص قابلة للمضغ', mechanism: 'معادلة حمض المعدة', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Aluminum%2FMagnesium%20Hydroxide' },
            { id: 33, name: 'فاموتيدين', nameEn: 'Famotidine', category: 'مضاد مستقبلات H2', dose: '20-40 ملغ يومياً', maxDose: '40 ملغ/اليوم', sideEffects: 'صداع، دوار، إمساك', interactions: 'لا توجد تفاعلات هامة', contraindications: 'فرط الحساسية', pregnancy: 'آمن نسبياً', form: 'أقراص، حقن', mechanism: 'حجب مستقبلات الهيستامين H2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Famotidine' },
            { id: 35, name: 'فلوكستين', nameEn: 'Fluoxetine', category: 'مضاد اكتئاب (SSRI)', dose: '20 ملغ يومياً', maxDose: '60 ملغ/اليوم', sideEffects: 'غثيان، أرق، قلق', interactions: 'مثبطات MAO، ترامادول', contraindications: 'استخدام مع مثبطات MAO', pregnancy: 'يُستخدم بحذر', form: 'كبسولات، شراب', mechanism: 'تثبيط إعادة امتصاص السيروتونين', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Fluoxetine' },
            { id: 36, name: 'سيرترالين', nameEn: 'Sertraline', category: 'مضاد اكتئاب (SSRI)', dose: '50 ملغ يومياً', maxDose: '200 ملغ/اليوم', sideEffects: 'إسهال، غثيان، أرق', interactions: 'مثبطات MAO، وارفارين', contraindications: 'استخدام مع مثبطات MAO', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'تثبيط إعادة امتصاص السيروتونين', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Sertraline' },
            { id: 37, name: 'أميتريبتيلين', nameEn: 'Amitriptyline', category: 'مضاد اكتئاب ثلاثي الحلقات', dose: '25-150 ملغ يومياً', maxDose: '150 ملغ/اليوم', sideEffects: 'جفاف فم، إمساك، نعاس', interactions: 'مثبطات MAO، أدوية القلب', contraindications: 'احتشاء قلبي حديث، جلوكوما', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'تثبيط إعادة امتصاص السيروتونين والنورإبينفرين', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Amitriptyline' },
            { id: 40, name: 'جليمبيريد', nameEn: 'Glimepiride', category: 'مضاد سكري (سلفونيل يوريا)', dose: '1-4 ملغ يومياً', maxDose: '8 ملغ/اليوم', sideEffects: 'نقص سكر الدم، غثيان', interactions: 'الكحول، مضادات الفطريات', contraindications: 'سكري نوع 1، فشل كلوي', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تحفيز إفراز الإنسولين', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Glimepiride' },
            { id: 42, name: 'فالسارتان', nameEn: 'Valsartan', category: 'مضاد ضغط (ARB)', dose: '80-160 ملغ يومياً', maxDose: '320 ملغ/اليوم', sideEffects: 'دوار، صداع', interactions: 'مضادات الالتهاب، مكملات البوتاسيوم', contraindications: 'الحمل، فشل كبدي شديد', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'حجب مستقبلات الأنجيوتنسين II', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Valsartan' },
            { id: 43, name: 'أملوديبين', nameEn: 'Amlodipine', category: 'مضاد ضغط (حاصر قنوات الكالسيوم)', dose: '5-10 ملغ يومياً', maxDose: '10 ملغ/اليوم', sideEffects: 'تورم الكاحل، صداع', interactions: 'ستاتين، مضادات الفطريات', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'حجب قنوات الكالسيوم', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Amlodipine' },
            { id: 44, name: 'نيفيديبين', nameEn: 'Nifedipine', category: 'مضاد ضغط (حاصر قنوات الكالسيوم)', dose: '30-60 ملغ يومياً', maxDose: '120 ملغ/اليوم', sideEffects: 'صداع، احمرار، تورم', interactions: 'أدوية الضغط، جريب فروت', contraindications: 'صدمة قلبية، حمل', pregnancy: 'يُستخدم بحذر', form: 'أقراص، كبسولات', mechanism: 'حجب قنوات الكالسيوم', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Nifedipine' },
            { id: 46, name: 'سيمفاستاتين', nameEn: 'Simvastatin', category: 'خافض للدهون (ستاتين)', dose: '10-40 ملغ يومياً', maxDose: '40 ملغ/اليوم', sideEffects: 'ألم عضلي، غثيان', interactions: 'كلاريثروميسين، إيتراكونازول', contraindications: 'مرض كبدي نشط، حمل', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تثبيط إنزيم HMG-CoA reductase', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Simvastatin' },
            { id: 48, name: 'كارفيمازول', nameEn: 'Carbimazole', category: 'مضاد الغدة الدرقية', dose: '15-40 ملغ يومياً', maxDose: '60 ملغ/اليوم', sideEffects: 'طفح، ألم مفاصل، ندرة محببات', interactions: 'وارفارين، أدوية نقص الكريات', contraindications: 'ندرة محببات، حمل', pregnancy: 'ممنوع (يُستخدم بديل)', form: 'أقراص', mechanism: 'تثبيط تخليق هرمون الغدة', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Carbimazole' },
            { id: 49, name: 'سالبوتامول (فنتولين)', nameEn: 'Salbutamol (Albuterol)', category: 'موسع شعب (ناهض بيتا-2)', dose: '1-2 بخة كل 4-6 ساعات', maxDose: '12 بخة/اليوم', sideEffects: 'رجفة، خفقان، صداع', interactions: 'حاصرات بيتا، مدرات البول', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'بخاخ، محلول استنشاق، أقراص', mechanism: 'تحفيز مستقبلات بيتا-2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Salbutamol%20(Albuterol)' },
            { id: 50, name: 'بوديسونيد', nameEn: 'Budesonide', category: 'كورتيزون استنشاقي', dose: '200-800 ميكروغرام يومياً', maxDose: '1600 ميكروغرام/اليوم', sideEffects: 'بحّة صوت، التهاب فم', interactions: 'كيتوكونازول', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'بخاخ، محلول استنشاق', mechanism: 'مضاد التهاب ستيرويدي', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Budesonide' },
            { id: 51, name: 'مونتيلوكاست', nameEn: 'Montelukast', category: 'مضاد لوكوترين', dose: '10 ملغ يومياً (للبالغين)', maxDose: '10 ملغ/اليوم', sideEffects: 'صداع، ألم بطن، تغيرات مزاجية', interactions: 'لا توجد تفاعلات هامة', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'أقراص، أقراص مضغ', mechanism: 'حجب مستقبلات لوكوترين', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Montelukast' },
            { id: 52, name: 'سيتريزين', nameEn: 'Cetirizine', category: 'مضاد هيستامين', dose: '10 ملغ يومياً', maxDose: '10 ملغ/اليوم', sideEffects: 'نعاس، جفاف فم', interactions: 'الكحول، أدوية الجهاز العصبي', contraindications: 'فرط الحساسية، فشل كلوي شديد', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب', mechanism: 'حجب مستقبلات H1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Cetirizine' },
            { id: 53, name: 'لوراتادين', nameEn: 'Loratadine', category: 'مضاد هيستامين', dose: '10 ملغ يومياً', maxDose: '10 ملغ/اليوم', sideEffects: 'صداع، جفاف فم', interactions: 'لا توجد تفاعلات هامة', contraindications: 'فرط الحساسية', pregnancy: 'آمن نسبياً', form: 'أقراص، شراب', mechanism: 'حجب مستقبلات H1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Loratadine' },
            { id: 54, name: 'ديفينهيدرامين', nameEn: 'Diphenhydramine', category: 'مضاد هيستامين (الجيل الأول)', dose: '25-50 ملغ كل 6 ساعات', maxDose: '300 ملغ/اليوم', sideEffects: 'نعاس شديد، جفاف فم', interactions: 'الكحول، أدوية الجهاز العصبي', contraindications: 'الجلوكوما، تضخم البروستاتا', pregnancy: 'يُستخدم بحذر', form: 'كبسولات، شراب، حقن', mechanism: 'حجب مستقبلات H1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Diphenhydramine' },
            { id: 55, name: 'كلورفينيرامين', nameEn: 'Chlorpheniramine', category: 'مضاد هيستامين (الجيل الأول)', dose: '4 ملغ كل 4-6 ساعات', maxDose: '24 ملغ/اليوم', sideEffects: 'نعاس، جفاف فم', interactions: 'الكحول، أدوية الجهاز العصبي', contraindications: 'الجلوكوما، تضخم البروستاتا', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب', mechanism: 'حجب مستقبلات H1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Chlorpheniramine' },
            { id: 56, name: 'فيتامين د3 (كوليكالسيفيرول)', nameEn: 'Vitamin D3 (Cholecalciferol)', category: 'فيتامين', dose: '1000-2000 وحدة دولية يومياً', maxDose: '4000 وحدة دولية/اليوم', sideEffects: 'فرط كالسيوم (بجرعات عالية)', interactions: 'مدرات البول الثيازيدية', contraindications: 'فرط كالسيوم الدم', pregnancy: 'آمن بالجرعات الموصى بها', form: 'كبسولات، قطرات، أمبولات', mechanism: 'تنظيم امتصاص الكالسيوم', source: 'https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02' },
            { id: 57, name: 'حمض الفوليك', nameEn: 'Folic Acid', category: 'فيتامين', dose: '400 ميكروغرام يومياً (للحامل)', maxDose: '5 ملغ/اليوم (بإشراف)', sideEffects: 'نادراً اضطراب معوي', interactions: 'ميثوتريكسات', contraindications: 'فرط الحساسية', pregnancy: 'آمن (ضروري)', form: 'أقراص', mechanism: 'مساعد في تخليق الحمض النووي', source: 'https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02' },
            { id: 58, name: 'كبريتات الحديدوز', nameEn: 'Ferrous Sulfate', category: 'مكمل حديد', dose: '200 ملغ (65 ملغ حديد عنصري) 1-3 مرات يومياً', maxDose: '3 أقراص/اليوم', sideEffects: 'إمساك، براز أسود، غثيان', interactions: 'مضادات الحموضة، الشاي، الكالسيوم', contraindications: 'فرط حديد الدم', pregnancy: 'آمن (ضروري)', form: 'أقراص، شراب', mechanism: 'تعويض نقص الحديد', source: 'https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02' },
            { id: 59, name: 'أموكسيسيلين (جرعة أطفال)', nameEn: 'Amoxicillin (Pediatric)', category: 'مضاد حيوي (بنسلين) - أطفال', dose: '20-40 ملغ/كغ/يوم مقسمة كل 8 ساعات', maxDose: '3000 ملغ/اليوم', sideEffects: 'إسهال، طفح جلدي', interactions: 'ميثوتريكسات', contraindications: 'حساسية البنسلين', pregnancy: 'لا ينطبق', form: 'شراب معلق', mechanism: 'تثبيط جدار الخلية البكتيرية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Amoxicillin%20(Pediatric)' },
            { id: 60, name: 'باراسيتامول (جرعة أطفال)', nameEn: 'Paracetamol (Pediatric)', category: 'مسكن / خافض حرارة - أطفال', dose: '10-15 ملغ/كغ كل 4-6 ساعات', maxDose: '60 ملغ/كغ/اليوم', sideEffects: 'غثيان، طفح', interactions: 'الكحول', contraindications: 'أمراض الكبد', pregnancy: 'لا ينطبق', form: 'شراب، تحاميل', mechanism: 'تثبيط COX مركزي', source: 'https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02' },
            { id: 61, name: 'إيبوبروفين (جرعة أطفال)', nameEn: 'Ibuprofen (Pediatric)', category: 'مضاد التهاب - أطفال', dose: '5-10 ملغ/كغ كل 6-8 ساعات', maxDose: '40 ملغ/كغ/اليوم', sideEffects: 'ألم معدة', interactions: 'أسبرين', contraindications: 'قرحة، فشل كلوي', pregnancy: 'لا ينطبق', form: 'شراب معلق', mechanism: 'تثبيط COX', source: 'https://www.nhs.uk/medicines/ibuprofen-for-children/' },
            { id: 62, name: 'سيتريزين (جرعة أطفال)', nameEn: 'Cetirizine (Pediatric)', category: 'مضاد هيستامين - أطفال', dose: '2.5-5 ملغ يومياً (حسب العمر)', maxDose: '10 ملغ/اليوم', sideEffects: 'نعاس', interactions: 'لا توجد تفاعلات هامة', contraindications: 'فرط الحساسية', pregnancy: 'لا ينطبق', form: 'شراب، قطرات', mechanism: 'حجب H1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Cetirizine%20(Pediatric)' },
            { id: 63, name: 'أوميبرازول (جرعة أطفال)', nameEn: 'Omeprazole (Pediatric)', category: 'مثبط مضخة البروتون - أطفال', dose: '0.7-1.5 ملغ/كغ يومياً', maxDose: '40 ملغ/اليوم', sideEffects: 'صداع، إسهال', interactions: 'كلوبيدوقرل', contraindications: 'فرط الحساسية', pregnancy: 'لا ينطبق', form: 'كبسولات، شراب', mechanism: 'تثبيط مضخة البروتون', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Omeprazole%20(Pediatric)' },
            { id: 64, name: 'ميتفورمين (جرعة أطفال)', nameEn: 'Metformin (Pediatric)', category: 'مضاد سكري - أطفال', dose: '500 ملغ مرتين يومياً', maxDose: '2000 ملغ/اليوم', sideEffects: 'إسهال، غثيان', interactions: 'الكحول', contraindications: 'فشل كلوي', pregnancy: 'لا ينطبق', form: 'أقراص', mechanism: 'تقليل إنتاج الجلوكوز', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Metformin%20(Pediatric)' },
            { id: 65, name: 'سالبوتامول (جرعة أطفال)', nameEn: 'Salbutamol (Pediatric)', category: 'موسع شعب - أطفال', dose: '1-2 بخة كل 4-6 ساعات', maxDose: '12 بخة/اليوم', sideEffects: 'رجفة', interactions: 'حاصرات بيتا', contraindications: 'فرط الحساسية', pregnancy: 'لا ينطبق', form: 'بخاخ مع غرفة استنشاق', mechanism: 'تحفيز بيتا-2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Salbutamol%20(Pediatric)' },
            { id: 66, name: 'ميتوبرولول', nameEn: 'Metoprolol', category: 'حاصر مستقبلات بيتا', dose: '25-100 ملغ يومياً (Tartrate) أو 47.5-190 ملغ يومياً (Succinate)', maxDose: '200 ملغ/اليوم', sideEffects: 'تعب، دوار، برودة الأطراف، بطء القلب', interactions: 'حاصرات الكالسيوم، مضادات الاكتئاب', contraindications: 'الربو الشديد، بطء القلب', pregnancy: 'يُستخدم بحذر', form: 'أقراص، حقن', mechanism: 'حجب مستقبلات بيتا-1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Metoprolol' },
            { id: 67, name: 'أتينولول', nameEn: 'Atenolol', category: 'حاصر مستقبلات بيتا', dose: '25-100 ملغ يومياً', maxDose: '100 ملغ/اليوم', sideEffects: 'تعب، برودة الأطراف', interactions: 'حاصرات الكالسيوم', contraindications: 'بطء القلب، الربو', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'حجب مستقبلات بيتا-1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Atenolol' },
            { id: 68, name: 'بيسوبرولول', nameEn: 'Bisoprolol', category: 'حاصر مستقبلات بيتا', dose: '2.5-10 ملغ يومياً', maxDose: '10 ملغ/اليوم', sideEffects: 'تعب، دوار', interactions: 'حاصرات الكالسيوم', contraindications: 'بطء القلب، الصدمة', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'حجب مستقبلات بيتا-1', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Bisoprolol' },
            { id: 69, name: 'كارفيديلول', nameEn: 'Carvedilol', category: 'حاصر مستقبلات بيتا وألفا', dose: '3.125-25 ملغ مرتين يومياً', maxDose: '50 ملغ/اليوم', sideEffects: 'دوار، تعب، انخفاض ضغط', interactions: 'مضادات السكري، حاصرات الكالسيوم', contraindications: 'الربو، فشل كبدي', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'حجب بيتا وألفا', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Carvedilol' },
            { id: 70, name: 'إنالابريل', nameEn: 'Enalapril', category: 'مثبط الإنزيم المحول للأنجيوتنسين (ACEI)', dose: '5-20 ملغ يومياً', maxDose: '40 ملغ/اليوم', sideEffects: 'سعال جاف، دوار', interactions: 'مدرات البول، مكملات البوتاسيوم', contraindications: 'الحمل، تضيق الشريان الكلوي', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تثبيط ACE', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Enalapril' },
            { id: 71, name: 'ليزينوبريل', nameEn: 'Lisinopril', category: 'مثبط الإنزيم المحول للأنجيوتنسين (ACEI)', dose: '5-40 ملغ يومياً', maxDose: '40 ملغ/اليوم', sideEffects: 'سعال جاف، دوار', interactions: 'مدرات البول، مكملات البوتاسيوم', contraindications: 'الحمل، تاريخ وذمة وعائية', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تثبيط ACE', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Lisinopril' },
            { id: 72, name: 'راميبريل', nameEn: 'Ramipril', category: 'مثبط الإنزيم المحول للأنجيوتنسين (ACEI)', dose: '2.5-10 ملغ يومياً', maxDose: '10 ملغ/اليوم', sideEffects: 'سعال جاف، دوار', interactions: 'مدرات البول', contraindications: 'الحمل، تضيق الشريان الكلوي', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تثبيط ACE', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Ramipril' },
            { id: 73, name: 'هيدروكلوروثيازيد', nameEn: 'Hydrochlorothiazide', category: 'مدر بولي (ثيازيد)', dose: '12.5-25 ملغ يومياً', maxDose: '50 ملغ/اليوم', sideEffects: 'جفاف، نقص بوتاسيوم', interactions: 'الليثيوم، مضادات الالتهاب', contraindications: 'الفشل الكلوي الشديد', pregnancy: 'يُتجنب', form: 'أقراص', mechanism: 'تثبيط إعادة امتصاص الصوديوم', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Hydrochlorothiazide' },
            { id: 74, name: 'فوروسيميد', nameEn: 'Furosemide', category: 'مدر بولي (عروي)', dose: '20-40 ملغ يومياً', maxDose: '600 ملغ/اليوم', sideEffects: 'جفاف، نقص بوتاسيوم، دوار', interactions: 'الليثيوم، مضادات الالتهاب، أدوية سامة للكلى (يجب مراقبة البوتاسيوم)', contraindications: 'الفشل الكلوي، الجفاف', pregnancy: 'يُستخدم بحذر', form: 'أقراص، حقن', mechanism: 'تثبيط حلقة هنلي', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Furosemide' },
            { id: 75, name: 'سبيرونولاكتون', nameEn: 'Spironolactone', category: 'مدر بولي حافظ للبوتاسيوم', dose: '25-100 ملغ يومياً', maxDose: '400 ملغ/اليوم', sideEffects: 'فرط بوتاسيوم، تضخم الثدي، اضطراب الدورة الشهرية', interactions: 'مكملات البوتاسيوم، ACEI', contraindications: 'فرط بوتاسيوم الدم، فشل كلوي', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'مضاد للألدوستيرون', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Spironolactone' },
            { id: 76, name: 'نيتروغليسرين', nameEn: 'Nitroglycerin', category: 'موسع للأوعية (نترات)', dose: '0.4-0.6 ملغ تحت اللسان عند الحاجة', maxDose: '3 جرعات/15 دقيقة', sideEffects: 'صداع، دوار، هبوط ضغط', interactions: 'مثبطات PDE5 (فياغرا)', contraindications: 'هبوط ضغط شديد، استخدام مع فياغرا', pregnancy: 'يُستخدم بحذر', form: 'أقراص تحت اللسان، بخاخ، حقن', mechanism: 'إطلاق أكسيد النيتريك', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Nitroglycerin' },
            { id: 77, name: 'أيزوسوربيد دينترات', nameEn: 'Isosorbide Dinitrate', category: 'موسع للأوعية (نترات)', dose: '5-20 ملغ مرتين يومياً', maxDose: '120 ملغ/اليوم', sideEffects: 'صداع، دوار', interactions: 'مثبطات PDE5', contraindications: 'هبوط ضغط شديد', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'إطلاق أكسيد النيتريك', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Isosorbide%20Dinitrate' },
            { id: 78, name: 'ديجوكسين', nameEn: 'Digoxin', category: 'مقوي للقلب (جليكوزيد)', dose: '0.125-0.25 ملغ يومياً', maxDose: '0.25 ملغ/اليوم', sideEffects: 'غثيان، اضطراب رؤية، بطء قلب', interactions: 'مدرات البول، أملوديبين', contraindications: 'رجفان بطيني', pregnancy: 'آمن نسبياً', form: 'أقراص، حقن', mechanism: 'تثبيط مضخة الصوديوم-بوتاسيوم', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Digoxin' },
            { id: 79, name: 'أميودارون', nameEn: 'Amiodarone', category: 'مضاد لاضطراب نظم القلب', dose: '200 ملغ يومياً (صيانة)', maxDose: '400 ملغ/اليوم', sideEffects: 'اضطراب الغدة الدرقية، تليف رئوي، التهاب كبد', interactions: 'وارفارين، ديجوكسين', contraindications: 'اضطراب الغدة الدرقية، مرض رئوي', pregnancy: 'ممنوع', form: 'أقراص، حقن', mechanism: 'إطالة فترة العمل', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Amiodarone' },
            { id: 80, name: 'أسبرين (جرعة وقاية قلبية)', nameEn: 'Aspirin (Cardio)', category: 'مضاد تجمع صفائح', dose: '75-100 ملغ يومياً', maxDose: '100 ملغ/اليوم', sideEffects: 'نزيف معدي', interactions: 'وارفارين، مضادات الالتهاب', contraindications: 'قرحة نشطة، نزيف', pregnancy: 'يُتجنب في الثلث الثالث', form: 'أقراص', mechanism: 'تثبيط COX-1', source: 'https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02', nameEn: 'Acetylsalicylic Acid (Cardio)'},
            { id: 81, name: 'كلوبيدوقرل', nameEn: 'Clopidogrel', category: 'مضاد تجمع صفائح', dose: '75 ملغ يومياً', maxDose: '75 ملغ/اليوم', sideEffects: 'نزيف، كدمات', interactions: 'أوميبرازول، وارفارين', contraindications: 'نزيف نشط', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'تثبيط مستقبلات P2Y12', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Clopidogrel' },
            { id: 82, name: 'وارفارين', nameEn: 'Warfarin', category: 'مضاد تخثر', dose: '2-10 ملغ يومياً (حسب INR)', maxDose: 'حسب التحاليل', sideEffects: 'نزيف', interactions: 'العديد من الأدوية (المضادات الحيوية، مسكنات NSAIDs، مضادات الفطريات) - يجب مراقبة INR', contraindications: 'نزيف نشط، الحمل', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تثبيط فيتامين K', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Warfarin' },
            { id: 83, name: 'إينوكسابارين', nameEn: 'Enoxaparin', category: 'مضاد تخثر (هيبارين منخفض الوزن)', dose: '40 ملغ تحت الجلد يومياً (وقاية)', maxDose: '1 ملغ/كغ كل 12 ساعة', sideEffects: 'نزيف، كدمات', interactions: 'وارفارين، مضادات الالتهاب', contraindications: 'نزيف نشط، فشل كلوي شديد', pregnancy: 'يُستخدم بحذر', form: 'حقن', mechanism: 'تثبيط العامل Xa', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Enoxaparin' },
            { id: 84, name: 'أتورفاستاتين (جرعة عالية)', nameEn: 'Atorvastatin (High Dose)', category: 'خافض للدهون (ستاتين)', dose: '40-80 ملغ يومياً', maxDose: '80 ملغ/اليوم', sideEffects: 'ألم عضلي، اضطراب كبدي', interactions: 'كلاريثروميسين', contraindications: 'مرض كبدي نشط', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تثبيط HMG-CoA', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Atorvastatin%20(High%20Dose)' },
            { id: 85, name: 'روزوفاستاتين', nameEn: 'Rosuvastatin', category: 'خافض للدهون (ستاتين)', dose: '5-20 ملغ يومياً', maxDose: '40 ملغ/اليوم', sideEffects: 'ألم عضلي، صداع', interactions: 'كلاريثروميسين', contraindications: 'مرض كبدي نشط، حمل', pregnancy: 'ممنوع', form: 'أقراص', mechanism: 'تثبيط HMG-CoA', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Rosuvastatin' },
            { id: 86, name: 'إيزيتيميب', nameEn: 'Ezetimibe', category: 'خافض للدهون', dose: '10 ملغ يومياً', maxDose: '10 ملغ/اليوم', sideEffects: 'إسهال، ألم عضلي', interactions: 'ستاتين', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'تثبيط امتصاص الكوليسترول', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Ezetimibe' },
            { id: 87, name: 'إنسولين جلارجين', nameEn: 'Insulin Glargine', category: 'إنسولين طويل المفعول', dose: 'حسب الحاجة (عادة 10 وحدات أو 0.2 وحدة/كغ)', maxDose: 'حسب الاستجابة', sideEffects: 'نقص سكر الدم، زيادة وزن', interactions: 'أدوية خفض السكر', contraindications: 'نقص سكر الدم', pregnancy: 'آمن', form: 'حقن', mechanism: 'تنظيم امتصاص الجلوكوز', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Insulin%20Glargine' },
            { id: 88, name: 'إنسولين أسبارت', nameEn: 'Insulin Aspart', category: 'إنسولين سريع المفعول', dose: 'حسب الحاجة (قبل الوجبات)', maxDose: 'حسب الاستجابة', sideEffects: 'نقص سكر الدم', interactions: 'أدوية خفض السكر', contraindications: 'نقص سكر الدم', pregnancy: 'آمن', form: 'حقن', mechanism: 'تنظيم امتصاص الجلوكوز', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Insulin%20Aspart' },
            { id: 89, name: 'سيتاجليبتين', nameEn: 'Sitagliptin', category: 'مضاد سكري (مثبط DPP-4)', dose: '100 ملغ يومياً', maxDose: '100 ملغ/اليوم', sideEffects: 'صداع، التهاب أنف', interactions: 'سلفونيل يوريا', contraindications: 'فشل كلوي شديد', pregnancy: 'يُستخدم بحذر', form: 'أقراص', mechanism: 'تثبيط DPP-4', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Sitagliptin' },
            { id: 90, name: 'إمباغليفلوزين', nameEn: 'Empagliflozin', category: 'مضاد سكري (مثبط SGLT2)', dose: '10-25 ملغ يومياً', maxDose: '25 ملغ/اليوم', sideEffects: 'التهابات مسالك بولية، جفاف', interactions: 'مدرات البول', contraindications: 'فشل كلوي شديد', pregnancy: 'يُتجنب', form: 'أقراص', mechanism: 'تثبيط SGLT2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Empagliflozin' },
            { id: 91, name: 'بيوغليتازون', nameEn: 'Pioglitazone', category: 'مضاد سكري (ثيازوليدينديون)', dose: '15-30 ملغ يومياً', maxDose: '45 ملغ/اليوم', sideEffects: 'زيادة وزن، احتباس سوائل', interactions: 'إنسولين', contraindications: 'فشل قلبي', pregnancy: 'يُتجنب', form: 'أقراص', mechanism: 'تحفيز PPAR-gamma', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Pioglitazone' },
            { id: 92, name: 'ميتفورمين XR', nameEn: 'Metformin XR', category: 'مضاد سكري (بيغوانيد ممتد المفعول)', dose: '500-2000 ملغ مرة يومياً', maxDose: '2000 ملغ/اليوم', sideEffects: 'إسهال، غثيان', interactions: 'الكحول', contraindications: 'فشل كلوي', pregnancy: 'يُستخدم بحذر', form: 'أقراص ممتدة', mechanism: 'تقليل إنتاج الجلوكوز', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Metformin%20XR' },
            { id: 93, name: 'سالبوتامول + إبراتروبيوم', nameEn: 'Salbutamol/Ipratropium', category: 'موسع شعب مركب', dose: '1-2 بخة كل 6 ساعات', maxDose: '12 بخة/اليوم', sideEffects: 'رجفة، جفاف فم', interactions: 'حاصرات بيتا', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'بخاخ', mechanism: 'موسع شعب مركب', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Salbutamol%2FIpratropium' },
            { id: 94, name: 'فورموتيرول', nameEn: 'Formoterol', category: 'موسع شعب طويل المفعول', dose: '12 ميكروغرام مرتين يومياً', maxDose: '24 ميكروغرام/اليوم', sideEffects: 'رجفة، خفقان', interactions: 'حاصرات بيتا', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'بخاخ، كبسولات استنشاق', mechanism: 'تحفيز بيتا-2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Formoterol' },
            { id: 95, name: 'سالميتيرول', nameEn: 'Salmeterol', category: 'موسع شعب طويل المفعول', dose: '50 ميكروغرام مرتين يومياً', maxDose: '100 ميكروغرام/اليوم', sideEffects: 'رجفة، صداع', interactions: 'حاصرات بيتا', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'بخاخ', mechanism: 'تحفيز بيتا-2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Salmeterol' },
            { id: 96, name: 'تيوتروبيوم', nameEn: 'Tiotropium', category: 'موسع شعب (مضاد كوليني طويل المفعول)', dose: '18 ميكروغرام يومياً', maxDose: '18 ميكروغرام/اليوم', sideEffects: 'جفاف فم، التهاب حلق', interactions: 'مضادات الكولين', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'بخاخ', mechanism: 'حجب مستقبلات M3', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Tiotropium' },
            { id: 97, name: 'فلوتيكازون', nameEn: 'Fluticasone', category: 'كورتيزون استنشاقي', dose: '100-500 ميكروغرام مرتين يومياً', maxDose: '1000 ميكروغرام/اليوم', sideEffects: 'بحّة صوت، التهاب فم', interactions: 'كيتوكونازول', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'بخاخ', mechanism: 'مضاد التهاب ستيرويدي', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Fluticasone' },
            { id: 98, name: 'بريدنيزولون', nameEn: 'Prednisolone', category: 'كورتيزون جهازي', dose: '5-60 ملغ يومياً', maxDose: '60 ملغ/اليوم', sideEffects: 'زيادة وزن، ارتفاع سكر، هشاشة عظام', interactions: 'مضادات الالتهاب، أدوية السكري', contraindications: 'عدوى فطرية جهازية', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب', mechanism: 'مضاد التهاب ستيرويدي', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Prednisolone' },
            { id: 99, name: 'ديكساميثازون', nameEn: 'Dexamethasone', category: 'كورتيزون جهازي', dose: '0.5-10 ملغ يومياً', maxDose: '10 ملغ/اليوم', sideEffects: 'ارتفاع سكر، اضطراب نوم', interactions: 'مضادات الالتهاب', contraindications: 'عدوى فطرية جهازية', pregnancy: 'يُستخدم بحذر', form: 'أقراص، حقن', mechanism: 'مضاد التهاب ستيرويدي', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Dexamethasone' },
            { id: 100, name: 'أموكسيسيلين (جرعة عالية)', nameEn: 'Amoxicillin (High Dose)', category: 'مضاد حيوي (بنسلين)', dose: '1 غرام كل 8 ساعات', maxDose: '3 غرام/اليوم', sideEffects: 'إسهال، طفح', interactions: 'ميثوتريكسات', contraindications: 'حساسية البنسلين', pregnancy: 'آمن نسبياً', form: 'أقراص', mechanism: 'تثبيط جدار الخلية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Amoxicillin%20(High%20Dose)' },
            { id: 101, name: 'سيفترياكسون', nameEn: 'Ceftriaxone', category: 'مضاد حيوي (سيفالوسبورين الجيل الثالث)', dose: '1-2 غرام يومياً', maxDose: '4 غرام/اليوم', sideEffects: 'إسهال، ألم في موقع الحقن', interactions: 'الكالسيوم (في حديثي الولادة)', contraindications: 'حساسية السيفالوسبورين', pregnancy: 'آمن نسبياً', form: 'حقن', mechanism: 'تثبيط جدار الخلية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Ceftriaxone' },
            { id: 102, name: 'ليفوفلوكساسين', nameEn: 'Levofloxacin', category: 'مضاد حيوي (كينولون)', dose: '500-750 ملغ يومياً', maxDose: '750 ملغ/اليوم', sideEffects: 'غثيان، التهاب أوتار', interactions: 'مضادات الحموضة، وارفارين', contraindications: 'الحمل، الأطفال', pregnancy: 'ممنوع', form: 'أقراص، حقن', mechanism: 'تثبيط DNA gyrase', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Levofloxacin' },
            { id: 103, name: 'ميروبينيم', nameEn: 'Meropenem', category: 'مضاد حيوي (كاربابينيم)', dose: '500 ملغ - 1 غرام كل 8 ساعات', maxDose: '6 غرام/اليوم', sideEffects: 'إسهال، غثيان', interactions: 'فالبروات', contraindications: 'حساسية الكاربابينيم', pregnancy: 'يُستخدم بحذر', form: 'حقن', mechanism: 'تثبيط جدار الخلية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Meropenem' },
            { id: 104, name: 'فانكومايسين', nameEn: 'Vancomycin', category: 'مضاد حيوي (جليكوببتيد)', dose: '15-20 ملغ/كغ كل 8-12 ساعة', maxDose: 'حسب التركيز', sideEffects: 'تلف كلوي، احمرار الوجه', interactions: 'أدوية سامة للكلى', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'حقن', mechanism: 'تثبيط جدار الخلية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Vancomycin' },
            { id: 105, name: 'كلوتريمازول', nameEn: 'Clotrimazole', category: 'مضاد فطري', dose: 'مرهم: مرتين يومياً، تحاميل: مرة يومياً', maxDose: 'حسب الشكل الدوائي', sideEffects: 'حرقان موضعي', interactions: 'لا توجد تفاعلات هامة', contraindications: 'فرط الحساسية', pregnancy: 'آمن', form: 'كريم، تحاميل', mechanism: 'تدمير غشاء الفطريات', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Clotrimazole' },
            { id: 106, name: 'فلوكونازول', nameEn: 'Fluconazole', category: 'مضاد فطري', dose: '150 ملغ جرعة واحدة (للفطريات المهبلية)', maxDose: '400 ملغ/اليوم', sideEffects: 'غثيان، صداع، طفح', interactions: 'وارفارين، ستاتين', contraindications: 'الحمل', pregnancy: 'يُتجنب؛ الجرعة الواحدة 150 ملغ خطرها منخفض، أما الجرعات العالية أو المتكررة فممنوعة', form: 'كبسولات، شراب، حقن', mechanism: 'تثبيط إنزيم الفطريات', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Fluconazole' },
            { id: 107, name: 'أسيكلوفير', nameEn: 'Acyclovir', category: 'مضاد فيروسات', dose: '200-400 ملغ حتى 5 مرات يومياً حسب الحالة؛ 800 ملغ × 5 مرات للهربس النطاقي', maxDose: '4000 ملغ/اليوم للهربس النطاقي فقط (800 ملغ × 5 مرات)؛ نحو 1000-1200 ملغ/اليوم لبقية الحالات', sideEffects: 'غثيان، صداع', interactions: 'بروبينسيد', contraindications: 'فرط الحساسية', pregnancy: 'آمن نسبياً', form: 'أقراص، كريم، حقن', mechanism: 'تثبيط تكاثر الفيروس', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Acyclovir' },
            { id: 108, name: 'أوسيلتاميفير', nameEn: 'Oseltamivir', category: 'مضاد فيروسات (إنفلونزا)', dose: '75 ملغ مرتين يومياً لمدة 5 أيام', maxDose: '150 ملغ/اليوم', sideEffects: 'غثيان، قيء', interactions: 'لا توجد تفاعلات هامة', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'كبسولات، شراب', mechanism: 'تثبيط إنزيم النيورامينيداز', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Oseltamivir' },
            { id: 109, name: 'أوميبرازول (حقن)', nameEn: 'Omeprazole (IV)', category: 'مثبط مضخة البروتون', dose: '40 ملغ مرة يومياً', maxDose: '80 ملغ/اليوم', sideEffects: 'صداع، إسهال', interactions: 'كلوبيدوقرل', contraindications: 'فرط الحساسية', pregnancy: 'يُستخدم عند الحاجة', form: 'حقن', mechanism: 'تثبيط مضخة البروتون', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Omeprazole%20(IV)' },
            { id: 110, name: 'ميتوكلوبراميد (حقن)', nameEn: 'Metoclopramide (IV)', category: 'مضاد قيء', dose: '10 ملغ كل 8 ساعات', maxDose: '30 ملغ/اليوم', sideEffects: 'نعاس، تململ', interactions: 'أدوية الجهاز العصبي', contraindications: 'انسداد معوي', pregnancy: 'يُستخدم بحذر', form: 'حقن', mechanism: 'مضاد لدوبامين D2', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Metoclopramide%20(IV)' },
            { id: 111, name: 'هايدروكورتيزون', nameEn: 'Hydrocortisone', category: 'كورتيزون', dose: '100 ملغ كل 6-8 ساعات (حقن)', maxDose: 'حسب الحالة', sideEffects: 'ارتفاع سكر، احتباس سوائل', interactions: 'مضادات الالتهاب', contraindications: 'عدوى فطرية جهازية', pregnancy: 'يُستخدم بحذر', form: 'كريم، حقن', mechanism: 'مضاد التهاب ستيرويدي', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Hydrocortisone' },
            { id: 112, name: 'أدرينالين (إبينفرين)', nameEn: 'Adrenaline (Epinephrine)', category: 'محفز للقلب / مضاد تحسس', dose: '0.3-0.5 ملغ عضلياً (للحساسية المفرطة)', maxDose: 'حسب الحالة', sideEffects: 'خفقان، رجفة، ارتفاع ضغط', interactions: 'حاصرات بيتا', contraindications: 'لا يوجد مانع مطلق في الحساسية المفرطة', pregnancy: 'آمن (للحالات الطارئة)', form: 'حقن، بخاخ', mechanism: 'تحفيز ألفا وبيتا', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Adrenaline%20(Epinephrine)' },
            { id: 113, name: 'تامسولوسين', nameEn: 'Tamsulosin', category: 'حاصر ألفا-1 (تضخم البروستات)', dose: '0.4 ملغ يومياً بعد نفس الوجبة', maxDose: '0.8 ملغ/اليوم', sideEffects: 'دوخة، هبوط ضغط انتصابي، قذف راجع، انسداد أنف', interactions: 'مثبطات CYP3A4/2D6 القوية (كيتوكونازول، باروكسيتين)، مثبطات PDE5، حاصرات ألفا أخرى', contraindications: 'فرط الحساسية؛ حذر قبل جراحة الساد (متلازمة القزحية المرتخية)', pregnancy: 'غير مخصص للنساء', form: 'كبسولات ممتدة المفعول', mechanism: 'حجب مستقبلات ألفا-1A في البروستات وعنق المثانة', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Tamsulosin' },
            { id: 114, name: 'إسيتالوبرام', nameEn: 'Escitalopram', category: 'مثبط انتقائي لإعادة امتصاص السيروتونين (SSRI)', dose: '10 ملغ يومياً', maxDose: '20 ملغ/اليوم', sideEffects: 'غثيان، أرق، خلل جنسي، إطالة QT (تعتمد على الجرعة)', interactions: 'مثبطات MAO، أدوية سيروتونينية أخرى، مضادات التخثر وNSAIDs (نزف)، أدوية تطيل QT', contraindications: 'استخدام مثبطات MAO، بيموزيد، فرط الحساسية', pregnancy: 'يُستخدم بحذر', form: 'أقراص، محلول', mechanism: 'تثبيط إعادة امتصاص السيروتونين', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Escitalopram' },
            { id: 115, name: 'كليندامايسين', nameEn: 'Clindamycin', category: 'مضاد حيوي (لينكوساميد)', dose: '150-450 ملغ كل 6-8 ساعات فموياً', maxDose: '1800 ملغ/اليوم فموياً', sideEffects: 'إسهال، التهاب القولون بالمطثية العسيرة، غثيان، طفح', interactions: 'حاصرات عصبية عضلية، إريثروميسين (تضاد)', contraindications: 'حساسية للكليندامايسين أو لينكوميسين', pregnancy: 'يُستخدم بحذر', form: 'كبسولات، حقن، موضعي', mechanism: 'تثبيط تخليق البروتين البكتيري (وحدة 50S)', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Clindamycin' },
            { id: 116, name: 'ليفوسيتريزين', nameEn: 'Levocetirizine', category: 'مضاد هيستامين (الجيل الثاني)', dose: '5 ملغ مساءً مرة يومياً', maxDose: '5 ملغ/اليوم', sideEffects: 'نعاس، تعب، جفاف فم', interactions: 'الكحول، مثبطات الجهاز العصبي، ريتونافير، ثيوفيلين', contraindications: 'فرط الحساسية، فشل كلوي نهائي (CrCl أقل من 10)', pregnancy: 'يُستخدم بحذر', form: 'أقراص، شراب', mechanism: 'حجب مستقبلات H1 الطرفية', source: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Levocetirizine' },
            { id: 117, name: 'أرتيميثر + لوميفانترين', nameEn: 'Artemether/Lumefantrine', category: 'مضاد ملاريا (أرتيميسينين مركّب ACT)', dose: 'ثلاثة أيام بست جرعات: عند التشخيص ثم بعد 8 و24 و36 و48 و60 ساعة من الجرعة الأولى. حسب الوزن لكل جرعة (قرص 20/120 ملغ): 5-14 كغ قرص، 15-24 كغ قرصان، 25-34 كغ ثلاثة، 35 كغ فأكثر أربعة أقراص. تؤخذ مع طعام أو مشروب دهني', maxDose: 'دورة واحدة من ست جرعات؛ لا تكرر دون تقييم طبي', sideEffects: 'صداع، دوخة، ألم بطن، قيء، فقدان شهية، خفقان، آلام مفاصل وعضلات', interactions: 'محرّضات ومثبطات CYP3A4 القوية (ريفامبيسين، كيتوكونازول)، أدوية تطيل QT، بعض أدوية الإيدز', contraindications: 'فرط الحساسية، الملاريا الشديدة (يُعطى الأرتيسونات الوريدي أولاً)، إطالة QT أو اضطراب نظم قلبي خطير', pregnancy: 'توصي منظمة الصحة العالمية بمركبات الأرتيميسينين عند الحاجة في مراحل الحمل؛ راجع الإرشاد الوطني', form: 'أقراص 20/120 ملغ', mechanism: 'مشتق الأرتيميسينين يقتل الطفيل بسرعة واللوميفانترين يقضي على المتبقي ببطء', source: 'WHO Guidelines for malaria (العلاج بـ ACT)' },
            { id: 118, name: 'كبريتات الزنك', nameEn: 'Zinc Sulfate', category: 'مكمل معدني / علاج مساعد للإسهال', dose: 'إسهال الأطفال: 20 ملغ زنك عنصري يومياً لمدة 10-14 يوماً للأطفال من 6 أشهر فأكثر، و10 ملغ يومياً للرضع دون 6 أشهر', maxDose: '20 ملغ زنك عنصري/اليوم في علاج الإسهال', sideEffects: 'غثيان، قيء، طعم معدني، ألم بطن', interactions: 'ينقص امتصاص الكينولونات والتتراسيكلينات ويتنافس مع الحديد والنحاس؛ تُفصل الجرعات بساعتين', contraindications: 'فرط الحساسية', pregnancy: 'الجرعة المذكورة للأطفال؛ في الحمل تُراجع جرعة المكملات مع الطبيب', form: 'أقراص قابلة للذوبان 20 ملغ، شراب', mechanism: 'يرمم بطانة الأمعاء ويقلل مدة الإسهال وشدته وتكراره', source: 'WHO/UNICEF: Clinical management of acute diarrhoea' },
            { id: 119, name: 'أملاح الإماهة الفموية', nameEn: 'Oral Rehydration Salts (ORS)', category: 'محلول إماهة فموي (منخفض الأسمولية)', dose: 'يُذاب الكيس في الكمية المكتوبة على العبوة من ماء نظيف. بعد كل براز مائي: دون سنتين 50-100 مل، من 2 إلى 10 سنوات 100-200 مل، وللأكبر حسب الرغبة. في الجفاف المتوسط: نحو 75 مل/كغ خلال 4 ساعات مع إعادة التقييم', maxDose: 'لا حد ثابت؛ حسب درجة الجفاف والتقييم السريري', sideEffects: 'قيء عابر (يُعاد ببطء بعد 10 دقائق)، نادراً فرط صوديوم عند التحضير بتركيز خاطئ', interactions: 'لا توجد تفاعلات هامة', contraindications: 'الجفاف الشديد مع صدمة أو عدم القدرة على الشرب (سوائل وريدية)، انسداد معوي', pregnancy: 'آمن', form: 'مسحوق أكياس', mechanism: 'امتصاص الصوديوم المرتبط بالجلوكوز يسحب الماء عبر جدار الأمعاء', source: 'WHO: Oral rehydration salts / Diarrhoea treatment guidelines' },
            { id: 120, name: 'نيتروفيورانتوين', nameEn: 'Nitrofurantoin', category: 'مضاد حيوي (مطهر بولي)', dose: 'التهاب المثانة غير المعقد للبالغين: 100 ملغ ممتد المفعول مرتين يومياً، أو 50 ملغ أربع مرات يومياً، لمدة 3 أيام للنساء، مع الطعام', maxDose: '200 ملغ/اليوم', sideEffects: 'غثيان، فقدان شهية، صداع، تلون البول بالبني؛ نادراً التهاب رئوي واعتلال أعصاب مع الاستعمال الطويل', interactions: 'مضادات الحموضة المحتوية على المغنيسيوم تقلل الامتصاص، الكينولونات (تضاد)، بروبينسيد', contraindications: 'ضعف الكلى (يُتجنب عند eGFR أقل من 45 إلا بتقدير الطبيب)، نقص G6PD، الرضع دون 3 أشهر، فرط الحساسية', pregnancy: 'يُتجنب عند الولادة (الأسابيع 38-42) ويُستخدم قبلها عند الحاجة بحذر', form: 'كبسولات 50 و100 ملغ، شراب', mechanism: 'يتحول داخل البكتيريا إلى مركبات تتلف الحمض النووي والريبوسومات', source: 'NHS: nitrofurantoin ؛ NICE NG109 (التهاب المسالك البولية السفلية)' },
            { id: 121, name: 'كولشيسين', nameEn: 'Colchicine', category: 'مضاد نقرس (مضاد التهاب)', dose: 'نوبة النقرس الحادة للبالغين: 0.5 ملغ مرتين إلى أربع مرات يومياً حسب الإرشاد، أو جرعة تحميل 1 ملغ ثم 0.5 ملغ بعد ساعة (EULAR). وقاية عند بدء خافضات اليوريك: 0.5 ملغ مرة إلى مرتين يومياً', maxDose: 'لا تتجاوز الحد الأقصى في النشرة؛ هامش الأمان ضيق وقد يحدث تسمم مميت عند الإفراط، ويُخفض الحد في القصور الكلوي والكبدي', sideEffects: 'إسهال، غثيان، قيء، ألم بطن؛ وهي أول علامات التسمم فيُوقف الدواء فوراً', interactions: 'كلاريثروميسين، إريثروميسين، كيتوكونازول، سيكلوسبورين، الستاتينات (خطر اعتلال عضلي)، عصير الجريب فروت', contraindications: 'قصور كلوي أو كبدي شديد، اضطرابات دموية، فرط الحساسية؛ تُخفض الجرعة في القصور الخفيف والمتوسط', pregnancy: 'يمكن استعماله عند الحاجة بعد مناقشة المخاطر والفوائد مع الطبيب', form: 'أقراص 500 ميكروغرام', mechanism: 'يثبط الأنيبيبات الدقيقة وحركة العدلات فيخفف الالتهاب في المفصل', source: 'NHS: https://www.nhs.uk/medicines/colchicine/ ؛ SmPC: https://www.medicines.org.uk/emc/product/14362/smpc ؛ EULAR' },
            { id: 122, name: 'ألوبيورينول', nameEn: 'Allopurinol', category: 'خافض حمض اليوريك (مثبط زانثين أوكسيداز)', dose: 'وقاية النقرس: البدء بجرعة منخفضة 50-100 ملغ يومياً وزيادتها 50-100 ملغ كل 4 أسابيع حتى بلوغ حمض اليوريك الهدف (أقل من 300 ميكرومول/لتر)؛ لا يُوقف أثناء النوبة الحادة', maxDose: '900 ملغ/اليوم عند eGFR فوق 50؛ ويُخفض حسب الكلى: eGFR 20-50 نحو 200-300 ملغ، و10-20 نحو 100-200 ملغ، وأقل من 10 نحو 100 ملغ يومياً أو يوماً بعد يوم', sideEffects: 'طفح جلدي (قد يكون خطيراً كمتلازمة ستيفنز-جونسون)، غثيان، نوبات نقرس عند بدء العلاج', interactions: 'آزاثيوبرين وميركابتوبورين (يُخفض الحد بشدة)، أمبيسيلين وأموكسيسيلين (طفح)، وارفارين', contraindications: 'فرط الحساسية أو تاريخ طفح شديد مع الدواء؛ حذر في القصور الكلوي والكبدي؛ خطر أعلى لتفاعلات الجلد مع HLA-B*58:01', pregnancy: 'يُستخدم عند الحاجة بحذر وتحت إشراف الطبيب', form: 'أقراص 100 و300 ملغ', mechanism: 'تثبيط إنزيم زانثين أوكسيداز فينخفض إنتاج حمض اليوريك', source: 'إرشادات NHS Scotland للنقرس (BSR): https://rightdecisions.scot.nhs.uk/dgrefhelp-nhs-dumfries-galloway/rheumatology/gout' },
            { id: 123, name: 'ألبيندازول', nameEn: 'Albendazole', category: 'مضاد ديدان', dose: 'الديدان المعوية (الأسكارس والأنكلستوما والمسلكة): 400 ملغ جرعة واحدة للبالغين والأطفال من سنتين فأكثر، و200 ملغ للأطفال من 12 إلى 23 شهراً (برامج WHO)', maxDose: '400 ملغ جرعة واحدة لهذا الاستعمال؛ الاستطبابات الأخرى (كالأكياس العدارية) بجرعات وإشراف مختلفين', sideEffects: 'ألم بطن، غثيان، صداع، دوخة؛ ارتفاع إنزيمات الكبد مع الاستخدام المطوّل', interactions: 'سيميتيدين وديكساميثازون وبرازيكوانتيل ترفع مستوى المستقلب الفعال؛ الطعام الدسم يزيد الامتصاص', contraindications: 'فرط الحساسية، الحمل (خاصة الثلث الأول)', pregnancy: 'يُتجنب في الثلث الأول ويُستخدم لاحقاً عند الضرورة بتقدير الطبيب', form: 'أقراص 400 ملغ مضغ، معلق', mechanism: 'يثبط تكوّن الأنيبيبات الدقيقة في الطفيل فيمنع امتصاصه للجلوكوز', source: 'WHO: Guideline on preventive chemotherapy for soil-transmitted helminthiases' },
            { id: 124, name: 'ميثيل دوبا', nameEn: 'Methyldopa', category: 'خافض ضغط (ناهض ألفا-2 مركزي)', dose: 'ارتفاع الضغط في الحمل: 250 ملغ مرتين إلى ثلاث مرات يومياً، وتُزاد تدريجياً كل يومين أو أكثر حسب الاستجابة', maxDose: '3000 ملغ/اليوم', sideEffects: 'نعاس، جفاف فم، دوخة، اكتئاب، هبوط ضغط انتصابي، اضطراب وظائف الكبد', interactions: 'الليثيوم (سمية)، مضادات الاكتئاب ثلاثية الحلقات، حاصرات ألفا، الحديد (ينقص الامتصاص)، ليفودوبا', contraindications: 'أمراض الكبد النشطة، اكتئاب شديد، ورم القواتم، تاريخ فقر دم انحلالي مرتبط بالدواء، بورفيريا', pregnancy: 'من الخيارات المعتمدة لارتفاع الضغط أثناء الحمل؛ راجع الإرشاد المحلي', form: 'أقراص 250 ملغ', mechanism: 'ناهض مركزي لمستقبلات ألفا-2 يقلل التدفق الودّي', source: 'BNF: Methyldopa ؛ NICE NG133 (ارتفاع الضغط في الحمل)' },
            { id: 125, name: 'سيفالكسين', nameEn: 'Cefalexin', category: 'مضاد حيوي (سيفالوسبورين - الجيل الأول)', dose: 'البالغون: 1-4 غ/اليوم مقسمة؛ معظم العدوى تستجيب لـ 500 ملغ كل 8 ساعات. عدوى الجلد والأنسجة الرخوة والتهاب البلعوم العقدي والتهاب المسالك البولية البسيط: 250 ملغ كل 6 ساعات أو 500 ملغ كل 12 ساعة. الأطفال: 25-50 ملغ/كغ/اليوم مقسمة، وتضاعف في العدوى الشديدة؛ التهاب الأذن الوسطى: 75-100 ملغ/كغ/اليوم على 4 جرعات. تخفض الجرعة في القصور الكلوي الواضح، ولا تتجاوز 500 ملغ/اليوم لمرضى الغسيل الكلوي', maxDose: '4 غ/اليوم فموياً (ما فوقه يتطلب سيفالوسبورين حقني)', sideEffects: 'إسهال، غثيان، قيء، ألم بطني، طفح، التهاب القولون الغشائي الكاذب', interactions: 'ميتفورمين (يرفع تركيزه)، بروبينيسيد (يرفع تركيز سيفالكسين)، أدوية تزيد السمية الكلوية: أمينوغليكوزيدات، فانكومايسين، أمفوتيريسين، مدرات العروة مثل فوروسيميد', contraindications: 'فرط الحساسية للسيفالوسبورينات أو مكونات المستحضر؛ حذر مع حساسية البنسلين', pregnancy: 'يستخدم بحذر في الحمل والرضاعة بعد استشارة الطبيب', form: 'كبسولات، أقراص، شراب', mechanism: 'تثبيط بناء جدار الخلية البكتيرية', source: 'https://www.medicines.org.uk/emc/product/554/smpc' },
            { id: 126, name: 'فلوكلوكساسيلين', nameEn: 'Flucloxacillin', category: 'مضاد حيوي (بنسلين مقاوم للبنسليناز)', dose: 'البالغون: 250 ملغ أربع مرات يومياً، تضاعف في العدوى الشديدة. الأطفال 2-10 سنوات: 125 ملغ أربع مرات؛ دون سنتين: 62.5 ملغ أربع مرات. تصفية الكرياتينين دون 10 مل/دقيقة: تخفض الجرعة أو تباعد (بحد أقصى للبالغين 1 غ كل 8-12 ساعة). يؤخذ قبل الأكل بساعة أو بعده بساعتين مع كوب ماء كامل (250 مل) ولا يستلقي المريض بعده مباشرة', maxDose: 'التهاب العظم والنقي/التهاب الشغاف: حتى 8 غ/اليوم مقسمة كل 6-8 ساعات', sideEffects: 'اضطرابات هضمية، طفح؛ نادراً: تأق، التهاب كبد ويرقان ركودي (قد يتأخر حتى شهرين، والخطر أعلى فوق 50 سنة)، متلازمة ستيفنز جونسون؛ نقص بوتاسيوم قد يكون خطيراً بالجرعات العالية', interactions: 'باراسيتامول (خطر الحماض الاستقلابي عالي الفجوة الأنيونية HAGMA)', contraindications: 'حساسية البيتا لاكتام؛ تاريخ يرقان أو خلل كبدي بسبب فلوكلوكساسيلين', pregnancy: 'في الحمل والرضاعة: عند رجحان الفائدة على الخطر', form: 'كبسولات، شراب، حقن', mechanism: 'تثبيط بناء جدار الخلية البكتيرية؛ مقاوم لإنزيم البنسليناز العنقودي', source: 'https://www.medicines.org.uk/emc/product/12636/smpc' },
            { id: 127, name: 'ميبيندازول', nameEn: 'Mebendazole', category: 'طارد للديدان (بنزيميدازول)', dose: 'الدبوسية: 100 ملغ جرعة واحدة، وتكرر بعد أسبوعين عند الشك بعودة العدوى. الإسكارس والسوطية والشصية: 100 ملغ مرتين يومياً لمدة 3 أيام (من عمر سنتين). الأقراص تمضغ أو تبلع كاملة، وتسحق للطفل الصغير', maxDose: '200 ملغ/اليوم لهذه الاستطبابات', sideEffects: 'ألم بطني، إسهال، غازات؛ نادراً: تشنجات، قلة العدلات، التهاب كبد، تأق، متلازمة ستيفنز جونسون/انحلال البشرة السمي', interactions: 'ميترونيدازول (تجنب الجمع: خطر متلازمة ستيفنز جونسون/انحلال البشرة السمي)، سيميتيدين (يرفع تركيز ميبيندازول)', contraindications: 'فرط الحساسية؛ لا يستخدم دون سنة؛ من 1-2 سنة فقط إذا رجحت الفائدة', pregnancy: 'مضاد استطباب في الحمل؛ يستخدم بحذر أثناء الرضاعة', form: 'أقراص 100 ملغ، معلق 100 ملغ/5 مل', mechanism: 'يمنع امتصاص الديدان للغلوكوز', source: 'https://www.medicines.org.uk/emc/product/975/smpc' },
            { id: 128, name: 'برازيكوانتيل', nameEn: 'Praziquantel', category: 'طارد للديدان (المثقوبات والشريطية)', dose: 'البلهارسيا: 40 ملغ/كغ جرعة واحدة. داء الشريطيات: 10 ملغ/كغ جرعة واحدة. مثقوبات الكبد (كلونوركيس وأوبيستوركيس فقط): 25 ملغ/كغ ثلاث مرات يومياً 2-3 أيام. مثقوبات الرئة: 25 ملغ/كغ ثلاث مرات يومياً 3 أيام. لا يعالج المتورقة الكبدية (Fasciola). يبلع دون مضغ مع وجبة، إلا في داء الشريطيات: بعد الأكل بساعتين على الأقل وقبل الوجبة التالية بـ30 دقيقة. لم تثبت سلامته دون سنة', maxDose: 'تحسب حسب الوزن والاستطباب', sideEffects: 'صداع، دوخة، ألم بطني، غثيان، قيء، شرى، تعب، نعاس، إسهال، حمى؛ نادراً جداً: تشنجات، اضطراب نظم القلب', interactions: 'محفزات CYP450 المتوسطة (إيفافيرينز، فينيتوين، فينوباربيتال، كاربامازيبين، ديكساميثازون): لا ينصح بها. مثبطات ترفع تركيزه (سيميتيدين، كيتوكونازول، إيتراكونازول، إريثرومايسين، ريتونافير)، كلوروكين (قد يخفض تركيزه)، عصير الجريب فروت يوم الجرعة', contraindications: 'فرط الحساسية؛ داء الكيسات المذنبة العيني؛ المحفزات القوية لـ CYP450 مثل ريفامبيسين. حذر في الصرع أو إصابة الجهاز العصبي وأمراض نظم القلب والقصور الكبدي المتوسط أو الشديد', pregnancy: 'الحمل: يمكن استخدامه بعد الثلث الأول (توصية WHO)؛ الرضاعة: يوقف الإرضاع يوم العلاج و72 ساعة بعده', form: 'أقراص 600 ملغ', mechanism: 'يزيد نفاذية غشاء الدودة للكالسيوم فيشلها', source: 'https://extranet.who.int/prequal/sites/default/files/whopar_files/NT013part4v1.pdf' },
            { id: 129, name: 'لاكتولوز', nameEn: 'Lactulose', category: 'ملين أسموزي', dose: 'الإمساك: البالغون واليافعون بدءاً 15-45 مل يومياً ثم 15-30 مل. الأطفال 7-14 سنة: بدءاً 15 مل ثم 10-15 مل. 1-6 سنوات: 5-10 مل. دون سنة: حتى 5 مل. الاعتلال الدماغي الكبدي (بالغون فقط): 30-45 مل 3-4 مرات يومياً وتعدل للوصول إلى 2-3 برازات لينة يومياً. ملينات الأطفال تحت إشراف طبي', maxDose: 'تعدل حسب الاستجابة', sideEffects: 'غازات، انتفاخ، ألم بطني، إسهال واضطراب الشوارد بالجرعات العالية', interactions: 'لا تداخلات مهمة مثبتة؛ حذر مع المدرات بسبب خطر اضطراب الشوارد عند الإسهال', contraindications: 'فرط الحساسية، الغالاكتوزيميا، انسداد الجهاز الهضمي، انثقابه أو خطر انثقابه', pregnancy: 'يمكن استخدامه أثناء الحمل والرضاعة', form: 'محلول فموي 3.335 غ/5 مل', mechanism: 'يسحب الماء إلى القولون ويحمض محتواه فيقلل امتصاص الأمونيا', source: 'https://www.medicines.org.uk/emc/product/14902/smpc' },
            { id: 130, name: 'هيوسين بوتيل بروميد', nameEn: 'Hyoscine Butylbromide', category: 'مضاد تشنج (مضاد مسكاريني)', dose: 'البالغون (أقراص): قرصان (20 ملغ) أربع مرات يومياً. القولون العصبي: بدءاً 10 ملغ ثلاث مرات، يمكن زيادتها إلى 20 ملغ أربع مرات. الأطفال 6-12 سنة: 10 ملغ ثلاث مرات. (الجرعات للأقراص)', maxDose: 'الحد الأقصى للجرعة اليومية من الحقن: 100 ملغ (5 أمبولات)', sideEffects: 'جفاف الفم، تسرع القلب، شرى وحكة، تعرق غير طبيعي؛ نادراً احتباس البول؛ تأق (تكرار غير معروف)', interactions: 'مضادات الاكتئاب ثلاثية ورباعية الحلقات، مضادات الهيستامين، كينيدين، أمانتادين، مضادات الذهان، ديسوبيراميد، مضادات الكولين الأخرى (تيوتروبيوم، إبراتروبيوم، أتروبين)، ميتوكلوبراميد (يقلل تأثير كلا الدواءين على الجهاز الهضمي)، منبهات بيتا (تزيد تسرع القلب)', contraindications: 'الوهن العضلي الوبيل، الزرق ضيق الزاوية، انسداد أو تضيق ميكانيكي بالأمعاء، العلوص، تضخم القولون', pregnancy: 'لا ينصح به أثناء الحمل والرضاعة', form: 'أقراص 10 ملغ', mechanism: 'يحصر المستقبلات المسكارينية في العضلات الملساء', source: 'https://www.medicines.org.uk/emc/product/1775/smpc' },
            { id: 131, name: 'حمض الترانيكساميك', nameEn: 'Tranexamic Acid', category: 'مضاد انحلال الفيبرين', dose: 'غزارة الطمث: 1 غ (قرصان 500 ملغ) ثلاث مرات يومياً حتى 4 أيام، ولا يبدأ قبل بدء النزف. القصور الكلوي الخفيف إلى المتوسط: كرياتينين 120-249 مكمول/ل: 15 ملغ/كغ مرتين يومياً؛ 250-500: 15 ملغ/كغ مرة يومياً. لا خبرة سريرية في غزارة الطمث دون 15 سنة', maxDose: '4 غ/اليوم لغزارة الطمث (8 أقراص)', sideEffects: 'غثيان، قيء، إسهال، اضطراب رؤية الألوان (أوقف الدواء)، خثار، تشنجات، تفاعلات تحسسية', interactions: 'حالّات الخثرة (تأثير متعاكس)؛ موانع الحمل الفموية (حذر: زيادة خطر الخثار)', contraindications: 'مرض انصمامي خثاري فعال أو تاريخ خثار وريدي أو شرياني، قصور كلوي شديد، تاريخ اختلاجات، انحلال الفيبرين التالي لاعتلال التخثر الاستهلاكي، فرط الحساسية. لا يستخدم في النزف غير المنتظم قبل معرفة سببه', pregnancy: 'استشر الطبيب قبل الاستخدام', form: 'أقراص 500 ملغ، حقن 100 ملغ/مل (وريدياً فقط)', mechanism: 'يمنع تحول البلازمينوجين إلى بلازمين', source: 'https://www.medicines.org.uk/emc/product/14622/smpc' },
            { id: 132, name: 'موبيروسين (موضعي جلدي)', nameEn: 'Mupirocin', category: 'مضاد حيوي موضعي', dose: 'مرهم 2% على المنطقة المصابة 2-3 مرات يومياً حتى 10 أيام (من عمر 4 أسابيع). يمكن تغطية المنطقة بضمادة', maxDose: 'لا تتجاوز مدة 10 أيام', sideEffects: 'حرقة، حكة، احمرار، جفاف موضعي؛ نادراً تحسس شديد', interactions: 'لا توجد تداخلات دوائية معروفة؛ لا يخلط مع مستحضرات أخرى', contraindications: 'فرط الحساسية؛ لا يستخدم في العين أو الأنف أو مع القثاطر الوريدية المركزية؛ حذر من امتصاص البولي إيثيلين غليكول من الجروح الواسعة مع القصور الكلوي المتوسط أو الشديد', pregnancy: 'عند رجحان الفائدة على الخطر', form: 'مرهم 2%', mechanism: 'يثبط إنزيم isoleucyl-tRNA synthetase', source: 'https://www.medicines.org.uk/emc/product/100907/smpc' },
        ]
    },
    diseases: {
        name: 'قاموس الأمراض',
        icon: '\u{1F9A0}',
        color: 'danger',
        desc: 'أمراض | أعراض | تشخيص | علاج | مضاعفات | وقاية',
        stats: ['أعراض', 'علاج', 'وقاية'],
        data: [
            { id: 1, name: 'السكري نوع 2', nameEn: 'Type 2 Diabetes', category: 'الغدد الصماء', symptoms: 'عطش، كثرة تبول، تعب، جوع، ضبابية رؤية', causes: 'مقاومة الإنسولين، سمنة، وراثة، قلة النشاط', diagnosis: 'سكر صائم >126، HbA1c >6.5%', treatment: 'ميتفورمين، نظام غذائي، رياضة، إنسولين', complications: 'أمراض قلب، فشل كلوي، عمى، بتر', prevention: 'وزن صحي، رياضة، غذاء متوازن' },
            { id: 2, name: 'ارتفاع ضغط الدم', nameEn: 'Hypertension', category: 'القلب والشرايين', symptoms: 'غالباً لا أعراض، صداع، دوخة، نزيف أنفي', causes: 'وراثة، ملح زائد، سمنة، تدخين، إجهاد', diagnosis: 'ضغط >140/90 ملم زئبقي (متوسط 3 قراءات)', treatment: 'مدرات، محصرات بيتا، مثبطات ACE', complications: 'جلطة، نزيف دماغي، فشل كلوي، قصور قلب', prevention: 'تقليل الملح، رياضة، وزن صحي، ترك التدخين' },
            { id: 3, name: 'الربو', nameEn: 'Asthma', category: 'الجهاز التنفسي', symptoms: 'صفير، ضيق تنفس، سعال، شعور بضيق الصدر', causes: 'حساسية، وراثة، تلوث، عدوى تنفسية', diagnosis: 'قياس التنفس (Spirometry)، اختبار الحساسية', treatment: 'بخاخات موسعة، كورتيزون استنشاقي، مضادات اللوكوترايين', complications: 'نوبات حادة، فشل تنفسي، تغيرات رئوية دائمة', prevention: 'تجنب المحفزات، لقاح الإنفلونزا' },
            { id: 4, name: 'فقر الدم', nameEn: 'Anemia', category: 'الدم', symptoms: 'تعب، شحوب، دوخة، ضيق تنفس، سرعة نبض', causes: 'نقص حديد، نقص B12، نزيف، أمراض مزمنة', diagnosis: 'Hb <13 (رجال) <12 (نساء)، Ferritin', treatment: 'حديد فموي/حقن، B12، علاج السبب', complications: 'فشل قلب، ضعف مناعة، تأخر نمو', prevention: 'غذاء غني بالحديد، فيتامينات' },
            { id: 5, name: 'التهاب المسالك البولية', nameEn: 'Urinary Tract Infection (UTI)', category: 'المسالك البولية', symptoms: 'حرقة تبول، تكرار وإلحاح، ألم أسفل البطن، بول عكر أو دموي؛ حمى وألم خاصرة إن وصلت للكلية', causes: 'بكتيريا الإشريكية القولونية (E. coli) غالباً، بكتيريا أخرى، القسطرة البولية', diagnosis: 'تحليل بول، زرع بول', treatment: 'مضادات حيوية حسب الزرع والإرشادات المحلية (مثل نيتروفيورانتوين في التهاب المثانة غير المعقد، وسيفترياكسون في الحالات الشديدة)، سوائل', complications: 'التهاب الحويضة والكلية، إنتان (تسمم دموي)، التكرار', prevention: 'شرب الماء، النظافة الشخصية، التبول بعد الجماع، علاج السكري' },
            { id: 6, name: 'التهاب الكبد الوبائي B', nameEn: 'Hepatitis B', category: 'الجهاز الهضمي', symptoms: 'إرهاق، غثيان، يرقان، بول داكن، ألم بطن', causes: 'فيروس التهاب الكبد B (HBV)', diagnosis: 'HBsAg، Anti-HBc، PCR HBV', treatment: 'تينوفوفير، إنتيفير، مراقبة دورية', complications: 'تليف الكبد، سرطان الكبد', prevention: 'لقاح، دم آمن، تجنب الإبر المشتركة' },
            { id: 7, name: 'الكوليرا', nameEn: 'Cholera', category: 'الأمراض المعدية', symptoms: 'إسهال مائي غزير (شبيه بماء الأرز)، قيء، عطش، تقلصات الساقين، جفاف سريع', causes: 'عدوى بكتيريا ضمة الكوليرا عبر مياه أو أغذية ملوثة', diagnosis: 'زرع البراز، اختبار تشخيص سريع، تقييم درجة الجفاف سريرياً', treatment: 'محلول الإماهة الفموي، سوائل وريدية في الجفاف الشديد، مضاد حيوي في الحالات الشديدة، زنك للأطفال', complications: 'صدمة نقص الحجم، فشل كلوي، هبوط السكر، الوفاة إن لم يُعالج بسرعة', prevention: 'مياه شرب آمنة، صرف صحي، غسل اليدين، سلامة الغذاء، لقاح فموي في مناطق الوباء' },
            { id: 8, name: 'الملاريا', nameEn: 'Malaria', category: 'الأمراض المعدية', symptoms: 'حمى وقشعريرة وتعرق، صداع، آلام عضلية، غثيان، تعب', causes: 'طفيليات المتصورة (Plasmodium) تنتقل بلدغة أنثى بعوضة الأنوفيلس', diagnosis: 'فحص الدم المجهري (فيلم سميك ورقيق)، اختبار التشخيص السريع RDT', treatment: 'علاجات الأرتيميسينين المركبة ACT حسب النوع المسبب وإرشادات الجهات الصحية، البريماكين لمنع نكس النوع الثالثي (P. vivax) بعد فحص نقص G6PD، والأرتيسونات الوريدي للملاريا الشديدة', complications: 'ملاريا دماغية، فقر دم شديد، فشل كلوي، ضائقة تنفسية، خطر أعلى للحوامل والأطفال', prevention: 'ناموسيات معالجة، رش المنازل، التخلص من المياه الراكدة، وقاية دوائية للمعرضين حسب الإرشادات' },
            { id: 9, name: 'حمى الضنك', nameEn: 'Dengue Fever', category: 'الأمراض المعدية', symptoms: 'حمى مفاجئة مرتفعة، صداع وألم خلف العينين، آلام عضلات ومفاصل، طفح، غثيان', causes: 'فيروس الضنك ينتقل بلدغة بعوضة الزاعجة (Aedes)', diagnosis: 'اختبار NS1 وPCR في الأيام الأولى، أجسام مضادة، تعداد الصفائح', treatment: 'لا علاج نوعي؛ سوائل وراحة، باراسيتامول للحمى، تجنب الأسبرين والإيبوبروفين، مراقبة في المستشفى عند علامات الإنذار', complications: 'حمى الضنك الشديدة: نزيف، صدمة، تسرب بلازما؛ علامات الإنذار: ألم بطن شديد، قيء مستمر، نزيف لثة، خمول', prevention: 'مكافحة البعوض، إفراغ المياه الراكدة، طارد الحشرات، الناموسيات' },
            { id: 10, name: 'السل الرئوي', nameEn: 'Pulmonary Tuberculosis', category: 'الأمراض المعدية', symptoms: 'سعال أكثر من أسبوعين، بلغم قد يحوي دماً، حمى خفيفة، تعرق ليلي، فقدان وزن', causes: 'المتفطرة السلية (Mycobacterium tuberculosis) تنتقل عبر الهواء', diagnosis: 'فحص البلغم المجهري، Xpert MTB/RIF، زرع، أشعة الصدر', treatment: 'أدوية متعددة (إيزونيازيد، ريفامبيسين، بيرازيناميد، إيثامبوتول) لنحو 6 أشهر تحت إشراف مباشر', complications: 'انتشار خارج الرئة، مقاومة الأدوية، تلف الرئة', prevention: 'لقاح BCG للأطفال، فحص المخالطين، إكمال العلاج، تهوية جيدة' },
            { id: 11, name: 'حمى التيفوئيد', nameEn: 'Typhoid Fever', category: 'الأمراض المعدية', symptoms: 'حمى متصاعدة، صداع، ألم بطن، إمساك أو إسهال، طفح وردي، تعب', causes: 'بكتيريا السالمونيلا التيفية عبر مياه وأغذية ملوثة', diagnosis: 'زرع الدم أو البراز (اختبار ويدال محدود الدقة)', treatment: 'مضادات حيوية حسب الحساسية (المقاومة في ازدياد)، سوائل، راحة', complications: 'ثقب الأمعاء، نزيف معوي، حالة الناقل المزمن', prevention: 'مياه آمنة، نظافة اليدين، سلامة الغذاء، لقاح التيفوئيد' },
            { id: 12, name: 'الحصبة', nameEn: 'Measles', category: 'الأمراض المعدية', symptoms: 'حمى عالية، سعال، سيلان أنف، احمرار العينين، بقع كوبليك في الفم، طفح يبدأ من الوجه', causes: 'فيروس الحصبة شديد العدوى عبر الهواء', diagnosis: 'سريري، أجسام IgM، PCR', treatment: 'لا علاج نوعي؛ علاج داعم وفيتامين أ حسب توصيات منظمة الصحة، علاج المضاعفات', complications: 'التهاب رئوي، إسهال، التهاب الدماغ، عمى، سوء تغذية، وفاة', prevention: 'لقاح الحصبة بجرعتين' },
            { id: 13, name: 'شلل الأطفال', nameEn: 'Poliomyelitis', category: 'الأمراض المعدية', symptoms: 'غالباً بلا أعراض؛ حمى، صداع، قيء، تيبس الرقبة، شلل رخو حاد غير متناظر', causes: 'فيروس شلل الأطفال ينتقل بالطريق البرازي الفموي', diagnosis: 'فحص عينة براز، ترصد الشلل الرخو الحاد', treatment: 'لا علاج شافٍ؛ رعاية داعمة وعلاج طبيعي', complications: 'شلل دائم، شلل عضلات التنفس، وفاة', prevention: 'التطعيم الكامل (OPV وIPV) والحملات، الترصد، النظافة' },
            { id: 14, name: 'التهاب الكبد A', nameEn: 'Hepatitis A', category: 'أمراض الكبد', symptoms: 'إرهاق، غثيان، ألم بطن، حمى، يرقان، بول داكن', causes: 'فيروس HAV عبر مياه وأغذية ملوثة', diagnosis: 'أجسام anti-HAV IgM، وظائف الكبد', treatment: 'علاج داعم: راحة وسوائل وتجنب الكحول والأدوية الضارة بالكبد', complications: 'نادراً فشل كبدي حاد', prevention: 'لقاح، غسل اليدين، مياه وأغذية آمنة' },
            { id: 15, name: 'التهاب الكبد C', nameEn: 'Hepatitis C', category: 'أمراض الكبد', symptoms: 'غالباً صامت؛ إرهاق، يرقان أحياناً', causes: 'فيروس HCV عبر الدم الملوث وإبر مشتركة', diagnosis: 'أجسام anti-HCV ثم HCV RNA', treatment: 'مضادات فيروسية مباشرة لمدة 8-12 أسبوعاً تشفي أغلب المرضى', complications: 'تليف الكبد، سرطان الكبد', prevention: 'لا يوجد لقاح؛ تجنب مشاركة الإبر، فحص الدم المنقول، تعقيم الأدوات' },
            { id: 16, name: 'فيروس نقص المناعة البشرية', nameEn: 'HIV/AIDS', category: 'الأمراض المعدية', symptoms: 'أعراض شبيهة بالإنفلونزا في البداية، تضخم عقد، فقدان وزن، عدوى متكررة', causes: 'فيروس HIV عبر الدم، الاتصال الجنسي، من الأم للطفل', diagnosis: 'فحص مستضد/جسم مضاد، PCR، تأكيد وفق الخوارزمية الوطنية', treatment: 'علاج مضاد للفيروسات القهقرية مدى الحياة يمنع التطور والانتقال', complications: 'الإيدز، عدوى انتهازية، أورام', prevention: 'فحص الدم، الواقي، علاج الحوامل، إبر معقمة، علاج وقائي PrEP حسب الإرشادات' },
            { id: 17, name: 'الإنفلونزا الموسمية', nameEn: 'Seasonal Influenza', category: 'الجهاز التنفسي', symptoms: 'حمى مفاجئة، سعال جاف، ألم حلق، آلام عضلات، صداع، إرهاق', causes: 'فيروسات الإنفلونزا A وB', diagnosis: 'سريري، اختبار سريع، PCR', treatment: 'راحة وسوائل وخافض حرارة؛ أوسيلتاميفير مبكراً للحالات الشديدة أو عالية الخطورة', complications: 'التهاب رئوي، تفاقم الأمراض المزمنة', prevention: 'لقاح سنوي، غسل اليدين، تغطية السعال' },
            { id: 18, name: 'الالتهاب الرئوي', nameEn: 'Pneumonia', category: 'الجهاز التنفسي', symptoms: 'سعال ببلغم، حمى، ضيق تنفس، ألم صدر، تسارع التنفس', causes: 'بكتيريا (كالمكورات الرئوية)، فيروسات، فطريات', diagnosis: 'فحص سريري، أشعة الصدر، تعداد الدم، تشبع الأكسجين', treatment: 'مضادات حيوية في الالتهاب البكتيري حسب العمر والإرشادات (الأموكسيسيلين خيار أول شائع عند الأطفال)، أكسجين، سوائل', complications: 'انصباب جنبي، خراج، فشل تنفسي، إنتان', prevention: 'لقاحات المكورات الرئوية والمستدمية، رضاعة طبيعية، تغذية جيدة، تجنب الدخان' },
            { id: 19, name: 'الإسهال الحاد عند الأطفال', nameEn: 'Acute Childhood Diarrhea', category: 'الجهاز الهضمي', symptoms: 'براز مائي متكرر، قيء، عطش، جفاف، عيون غائرة', causes: 'فيروس الروتا، بكتيريا، طفيليات، مياه وأغذية ملوثة', diagnosis: 'تقييم الجفاف سريرياً، فحص البراز عند وجود دم', treatment: 'محلول الإماهة الفموي، زنك 20 ملغ يومياً 10-14 يوماً (10 ملغ للرضع دون 6 أشهر)، مواصلة الرضاعة والتغذية، المضاد الحيوي فقط عند دم في البراز أو الكوليرا', complications: 'جفاف شديد، سوء تغذية، فشل كلوي', prevention: 'لقاح الروتا، رضاعة طبيعية، مياه آمنة، غسل اليدين' },
            { id: 20, name: 'سوء التغذية الحاد', nameEn: 'Severe Acute Malnutrition', category: 'التغذية', symptoms: 'هزال شديد، وذمة القدمين (كواشيوركور)، ضعف النمو، محيط منتصف العضد أقل من 11.5 سم لدى الأطفال 6-59 شهراً', causes: 'نقص الغذاء، العدوى المتكررة، الفقر، الصراع والنزوح', diagnosis: 'قياس الوزن والطول ومحيط منتصف العضد، فحص الوذمة', treatment: 'أغذية علاجية جاهزة RUTF، حليب علاجي في المستشفى، علاج العدوى، متابعة النمو', complications: 'عدوى شديدة، هبوط السكر والحرارة، تأخر نمو دائم، وفاة', prevention: 'رضاعة طبيعية حصرية 6 أشهر، تغذية تكميلية، علاج الإسهال، دعم الأمن الغذائي' },
            { id: 21, name: 'السكري نوع 1', nameEn: 'Type 1 Diabetes', category: 'الغدد الصماء', symptoms: 'عطش، كثرة تبول، فقدان وزن، تعب، غثيان، رائحة أسيتون', causes: 'مناعة ذاتية تدمر خلايا بيتا في البنكرياس', diagnosis: 'سكر صائم 126 ملغ/دل فأكثر، HbA1c 6.5% فأكثر، أجسام مضادة ذاتية، كيتونات', treatment: 'إنسولين مدى الحياة، قياس السكر، عد الكربوهيدرات، تثقيف المريض', complications: 'الحماض الكيتوني، هبوط السكر، اعتلال الكلى والشبكية والأعصاب', prevention: 'لا وقاية معروفة؛ التشخيص المبكر لتفادي الحماض الكيتوني' },
            { id: 22, name: 'احتشاء عضلة القلب', nameEn: 'Myocardial Infarction', category: 'القلب والشرايين', symptoms: 'ألم أو ضغط في الصدر يمتد للذراع أو الفك، ضيق تنفس، تعرق بارد، غثيان؛ قد يكون صامتاً عند السكريين', causes: 'انسداد شريان تاجي بجلطة فوق لويحة تصلبية', diagnosis: 'تخطيط القلب ECG، التروبونين، تصوير الشرايين', treatment: 'طوارئ: أسبرين، فتح الشريان بالقسطرة أو مذيبات الجلطة، ثم أدوية وقائية', complications: 'اضطراب نظم، قصور القلب، صدمة قلبية، وفاة مفاجئة', prevention: 'ضبط الضغط والسكر والكوليسترول، ترك التدخين، رياضة، غذاء صحي' },
            { id: 23, name: 'السكتة الدماغية', nameEn: 'Stroke', category: 'الجهاز العصبي', symptoms: 'ضعف أو تدلي في الوجه، ضعف الذراع، صعوبة الكلام، فقد رؤية مفاجئ، دوار شديد', causes: 'انسداد شريان دماغي (الأكثر شيوعاً) أو نزيف دماغي', diagnosis: 'تصوير مقطعي أو رنين فوراً، ECG، تحاليل', treatment: 'طوارئ: مذيب الجلطة خلال 4.5 ساعات في الحالات المناسبة، سحب الجلطة، علاج النزف، تأهيل', complications: 'إعاقة حركية أو كلامية، تكرار السكتة، وفاة', prevention: 'ضبط الضغط والسكر، ترك التدخين، علاج الرجفان الأذيني، نشاط بدني' },
            { id: 24, name: 'قصور القلب', nameEn: 'Heart Failure', category: 'القلب والشرايين', symptoms: 'ضيق نفس عند الجهد أو الاستلقاء، تورم القدمين، إرهاق، زيادة وزن سريعة', causes: 'ارتفاع الضغط، مرض الشرايين التاجية، اعتلال عضلة القلب، أمراض الصمامات', diagnosis: 'إيكو القلب، BNP، تخطيط القلب، أشعة الصدر', treatment: 'في انخفاض الكسر القذفي: مثبطات ACE أو ARNI، حاصرات بيتا، مضادات الألدوستيرون (سبيرونولاكتون)، ومثبطات SGLT2 (دابا/إمبا-غليفلوزين)؛ مدرات لتخفيف الاحتقان، تقليل الملح', complications: 'تراكم سوائل الرئة، اضطراب نظم، فشل كلوي', prevention: 'علاج الضغط والسكر والشرايين، تقليل الملح، ترك التدخين' },
            { id: 25, name: 'مرض الكلى المزمن', nameEn: 'Chronic Kidney Disease', category: 'المسالك البولية', symptoms: 'غالباً صامت؛ تورم، إرهاق، غثيان، حكة، قلة تبول', causes: 'السكري، ارتفاع الضغط، التهاب الكبيبات، الانسداد، الإفراط في مسكنات NSAIDs', diagnosis: 'eGFR أقل من 60 أو ألبومين في البول لأكثر من 3 أشهر، كرياتينين، سونار', treatment: 'علاج السبب، ACEI أو ARB، تجنب NSAIDs، ضبط الضغط والسكر، غسيل أو زرع في المرحلة الأخيرة', complications: 'فقر دم، اضطراب أملاح وعظام، قصور قلب، فشل كلوي نهائي', prevention: 'ضبط السكري والضغط، تجنب الأدوية الضارة بالكلى، فحص دوري للمعرضين' },
            { id: 26, name: 'القرحة الهضمية', nameEn: 'Peptic Ulcer Disease', category: 'الجهاز الهضمي', symptoms: 'حرقة بأعلى البطن، ألم يتغير مع الأكل، انتفاخ، غثيان، براز أسود عند النزف', causes: 'جرثومة هيليكوباكتر بيلوري، مضادات الالتهاب غير الستيرويدية', diagnosis: 'منظار علوي، اختبار الزفير أو مستضد البراز للجرثومة', treatment: 'مثبطات مضخة البروتون مع علاج استئصال الجرثومة بمضادات حيوية، إيقاف NSAIDs', complications: 'نزيف، ثقب، انسداد المخرج', prevention: 'علاج الجرثومة، تجنب NSAIDs غير الضرورية، ترك التدخين' },
            { id: 27, name: 'الارتجاع المعدي المريئي', nameEn: 'GERD', category: 'الجهاز الهضمي', symptoms: 'حرقة خلف القص، ارتجاع حمضي، سعال مزمن، بحة صوت', causes: 'ضعف العاصرة المريئية السفلية، سمنة، فتق حجابي، وجبات كبيرة', diagnosis: 'تشخيص سريري، منظار، قياس pH المريء عند الحاجة', treatment: 'تعديل نمط الحياة، مضادات الحموضة، مثبطات مضخة البروتون', complications: 'التهاب المريء، تضيق، مريء باريت', prevention: 'تقليل الوزن، وجبات صغيرة، عدم الاستلقاء بعد الأكل، ترك التدخين' },
            { id: 28, name: 'التهاب الزائدة الدودية', nameEn: 'Appendicitis', category: 'الجهاز الهضمي', symptoms: 'ألم حول السرة ينتقل لأسفل البطن الأيمن، غثيان، قيء، حمى خفيفة، فقدان شهية', causes: 'انسداد تجويف الزائدة الدودية', diagnosis: 'فحص سريري، تعداد الدم، سونار أو أشعة مقطعية', treatment: 'جراحة استئصال الزائدة مع مضادات حيوية', complications: 'انثقاب، خراج، التهاب البريتوان', prevention: 'لا وقاية محددة؛ المراجعة المبكرة عند ألم البطن المتزايد' },
            { id: 29, name: 'حصى الكلى', nameEn: 'Kidney Stones', category: 'المسالك البولية', symptoms: 'مغص كلوي شديد في الخاصرة يمتد للأربية، دم في البول، غثيان، حرقة تبول', causes: 'قلة شرب الماء، أملاح الكالسيوم والأوكسالات واليوريك، عدوى، وراثة', diagnosis: 'تحليل بول، أشعة مقطعية دون صبغة أو سونار', treatment: 'مسكنات، سوائل، حاصرات ألفا لتسهيل الإخراج، تفتيت بالموجات أو المنظار عند الحاجة', complications: 'انسداد، عدوى، تلف كلوي', prevention: 'شرب كمية كافية من الماء لإنتاج بول 2 لتر فأكثر يومياً، تقليل الملح' },
            { id: 31, name: 'سرطان الثدي', nameEn: 'Breast Cancer', category: 'الأورام', symptoms: 'كتلة في الثدي، تغير الشكل أو الجلد، إفراز من الحلمة، انسحاب الحلمة', causes: 'العمر، وراثة (BRCA)، هرمونات، سمنة، كحول', diagnosis: 'فحص سريري، ماموغرام وسونار، خزعة، مستقبلات هرمونية وHER2', treatment: 'جراحة، إشعاع، علاج كيماوي، هرموني، مستهدف حسب المرحلة', complications: 'انتشار للعظام والكبد والرئة والدماغ', prevention: 'فحص الثدي ذاتياً وسريرياً، ماموغرام حسب العمر، نشاط بدني، تقليل الكحول، رضاعة طبيعية' },
            { id: 32, name: 'الصرع', nameEn: 'Epilepsy', category: 'الجهاز العصبي', symptoms: 'نوبات تشنجية أو غياب وعي، حركات لا إرادية، تحديق، ارتباك بعد النوبة', causes: 'وراثة، إصابة دماغية، سكتة، عدوى، أورام، أو غير معروف', diagnosis: 'تخطيط الدماغ EEG، رنين مغناطيسي، تحاليل', treatment: 'مضادات الصرع حسب نوع النوبة (مع حذر خاص من الفالبروات عند النساء في سن الإنجاب)', complications: 'حالة صرعية، إصابات أثناء النوبة، تأثير على الحياة اليومية', prevention: 'الوقاية من إصابات الرأس، علاج العدوى الدماغية، النوم الكافي، الالتزام بالدواء' },
            { id: 33, name: 'الاكتئاب', nameEn: 'Major Depression', category: 'الصحة النفسية', symptoms: 'حزن مستمر أسبوعين فأكثر، فقدان الاهتمام، تغير النوم والشهية، تعب، شعور بالذنب، أفكار موت', causes: 'عوامل بيولوجية ونفسية واجتماعية متداخلة', diagnosis: 'تقييم سريري، استبيان PHQ-9، استبعاد أسباب عضوية كالدرقية ونقص B12', treatment: 'علاج نفسي معرفي سلوكي، مضادات اكتئاب، دعم اجتماعي', complications: 'انتحار، تدهور الأداء والعلاقات؛ عند وجود أفكار انتحار يجب طلب مساعدة عاجلة', prevention: 'دعم اجتماعي، نشاط بدني، علاج مبكر' },
            { id: 34, name: 'قصور الغدة الدرقية', nameEn: 'Hypothyroidism', category: 'الغدد الصماء', symptoms: 'تعب، زيادة وزن، عدم تحمل البرد، إمساك، جفاف الجلد، تساقط الشعر، بطء النبض', causes: 'التهاب هاشيموتو، نقص اليود، استئصال الغدة أو علاجها بالإشعاع', diagnosis: 'TSH مرتفع مع FT4 منخفض', treatment: 'ليفوثيروكسين يومياً على معدة فارغة مع متابعة TSH', complications: 'تضخم الغدة، عقم، كوليسترول مرتفع، غيبوبة وذمة مخاطية', prevention: 'ملح معالج باليود، فحص حديثي الولادة' },
            { id: 35, name: 'فرط نشاط الغدة الدرقية', nameEn: 'Hyperthyroidism', category: 'الغدد الصماء', symptoms: 'خفقان، فقدان وزن رغم الشهية، تعرق، رجفة، قلق، عدم تحمل الحر', causes: 'مرض غريفز، عقيدات سامة، التهاب الغدة', diagnosis: 'TSH منخفض مع FT4 وFT3 مرتفعين، أجسام مضادة، مسح', treatment: 'مضادات الدرق (ميثيمازول)، حاصرات بيتا للأعراض، يود مشع أو جراحة', complications: 'رجفان أذيني، هشاشة عظام، عاصفة درقية', prevention: 'لا وقاية محددة؛ التشخيص المبكر' },
            { id: 36, name: 'تسمم الحمل', nameEn: 'Preeclampsia', category: 'النساء والتوليد', symptoms: 'ضغط 140/90 فأكثر بعد الأسبوع 20، بروتين في البول، صداع شديد، اضطراب الرؤية، تورم مفاجئ، ألم أعلى البطن', causes: 'خلل في تكوّن المشيمة؛ عوامل الخطر: أول حمل، ضغط، سكري، سمنة، توأم', diagnosis: 'قياس الضغط، بروتين البول، وظائف الكبد والكلى، الصفائح', treatment: 'مراقبة، خافضات ضغط آمنة للحمل، كبريتات المغنيسيوم لمنع التشنج، والولادة هي العلاج الشافي بتوقيت مناسب', complications: 'تشنجات (الإكلامبسيا)، متلازمة HELLP، انفكاك المشيمة، ولادة مبكرة', prevention: 'متابعة الحمل، أسبرين منخفض الجرعة للمعرضات للخطر بتوجيه الطبيب، كالسيوم حيث يقل تناوله' },
            { id: 37, name: 'الجرب', nameEn: 'Scabies', category: 'الأمراض الجلدية', symptoms: 'حكة شديدة ليلاً، طفح وأنفاق جلدية بين الأصابع والمعصم والخصر', causes: 'عثة الجرب Sarcoptes scabiei بالتلامس المباشر', diagnosis: 'فحص سريري، مجهري لكشط الجلد', treatment: 'كريم بيرميثرين 5% لكل الجسم أو إيفرمكتين فموي، علاج المخالطين، غسل الملابس بماء ساخن', complications: 'عدوى بكتيرية ثانوية، التهاب كلية بعد المكورات العقدية', prevention: 'النظافة، علاج المخالطين، عدم تبادل الملابس' },
            { id: 38, name: 'الليشمانيا', nameEn: 'Leishmaniasis', category: 'الأمراض المعدية', symptoms: 'الجلدية: قرحة جلدية مزمنة؛ الحشوية: حمى، تضخم الطحال والكبد، فقر دم، نقص وزن', causes: 'طفيليات الليشمانيا بلدغة ذبابة الرمل', diagnosis: 'مسحة أو خزعة، اختبار rK39، PCR', treatment: 'أدوية متخصصة (أمفوتريسين ليبوزومال، مركبات الأنتيمون) تحت إشراف طبي', complications: 'ندبات مشوهة، فشل نخاع، وفاة في الحشوية دون علاج', prevention: 'مكافحة ذبابة الرمل، ناموسيات معالجة، علاج المرضى مبكراً' },
            { id: 39, name: 'البلهارسيا', nameEn: 'Schistosomiasis', category: 'الأمراض المعدية', symptoms: 'حكة بعد ملامسة الماء، بول دموي، ألم بطن، إسهال دموي', causes: 'ديدان Schistosoma من القواقع في المياه العذبة الملوثة', diagnosis: 'بيض الطفيل في البول أو البراز، أجسام مضادة', treatment: 'برازيكوانتيل', complications: 'تليف الكبد، ارتفاع الضغط البابي، سرطان المثانة، فقر دم', prevention: 'تجنب السباحة في المياه الراكدة، صرف صحي، علاج جماعي' },
            { id: 40, name: 'الحمى المالطية', nameEn: 'Brucellosis', category: 'الأمراض المعدية', symptoms: 'حمى متموجة، تعرق ليلي، آلام مفاصل وعضلات، تعب، فقدان وزن', causes: 'بكتيريا بروسيلا من حليب غير مبستر ولحوم نيئة أو مخالطة حيوانات مصابة', diagnosis: 'زرع الدم، اختبارات الأجسام المضادة (رايت، روز بنغال)', treatment: 'دوكسيسيكلين مع ريفامبيسين أو ستربتوميسين لعدة أسابيع حسب الإرشادات', complications: 'التهاب مفاصل وعظام، التهاب شغاف القلب، التهاب الخصية', prevention: 'بسترة الحليب، تطعيم الماشية، حماية العاملين مع الحيوانات' },
            { id: 41, name: 'الدفتيريا (الخناق)', nameEn: 'Diphtheria', category: 'الأمراض المعدية', symptoms: 'ألم حلق، حمى خفيفة، غشاء رمادي سميك على اللوزتين والحلق، تورم الرقبة، صعوبة تنفس', causes: 'بكتيريا Corynebacterium diphtheriae وسمّها', diagnosis: 'مسحة حلق وزرع، سريري', treatment: 'مضاد سم الخناق مع مضاد حيوي (إريثروميسين أو بنسلين)، عزل المريض', complications: 'انسداد المجرى الهوائي، التهاب عضلة القلب، التهاب الأعصاب', prevention: 'لقاح DTP/الخماسي والجرعات المعززة' },
            { id: 42, name: 'السعال الديكي', nameEn: 'Pertussis', category: 'الأمراض المعدية', symptoms: 'سعال نوبي متواصل مع شهقة، قيء بعد السعال، توقف تنفس عند الرضع', causes: 'بكتيريا Bordetella pertussis', diagnosis: 'PCR، زرع', treatment: 'ماكروليدات (أزيثرومايسين) مبكراً، دعم، إدخال الرضع للمستشفى', complications: 'التهاب رئوي، تشنجات، تلف دماغي، وفاة الرضع', prevention: 'لقاح DTP، تطعيم الحوامل' },
            { id: 43, name: 'الكزاز', nameEn: 'Tetanus', category: 'الأمراض المعدية', symptoms: 'تيبس الفك والعضلات، تشنجات مؤلمة، صعوبة بلع، حمى وتعرق', causes: 'سموم بكتيريا Clostridium tetani عبر جرح ملوث أو حبل سري غير معقم', diagnosis: 'تشخيص سريري', treatment: 'غلوبولين مناعي للكزاز، تنظيف الجرح، مضاد حيوي، مهدئات، رعاية مركزة', complications: 'اختناق، التهاب رئوي، وفاة', prevention: 'لقاح الكزاز ومعززه كل 10 سنوات، ولادة نظيفة' },
            { id: 44, name: 'التهاب السحايا', nameEn: 'Meningitis', category: 'الجهاز العصبي', symptoms: 'حمى، صداع شديد، تيبس الرقبة، رهاب الضوء، قيء، ارتباك، طفح لا يختفي بالضغط، انتفاخ اليافوخ عند الرضع', causes: 'بكتيريا (المكورات السحائية والرئوية والمستدمية) أو فيروسات', diagnosis: 'بزل قطني، زرع الدم، تصوير', treatment: 'طوارئ: مضادات حيوية وريدية فوراً دون انتظار النتائج، كورتيزون حسب الحالة، دعم', complications: 'صمم، تلف دماغي، صرع، وفاة', prevention: 'لقاحات المكورات والمستدمية، وقاية دوائية للمخالطين' },
            { id: 45, name: 'جدري الماء (الحماق)', nameEn: 'Chickenpox', category: 'الأمراض المعدية', symptoms: 'حمى، طفح حويصلي حاك على مراحل، تعب', causes: 'فيروس الحماق النطاقي VZV', diagnosis: 'تشخيص سريري، PCR عند الحاجة', treatment: 'علاج داعم، باراسيتامول (تجنب الأسبرين)، أسيكلوفير للمعرضين للخطر', complications: 'عدوى جلدية، التهاب رئوي، التهاب دماغ، الهربس النطاقي لاحقاً', prevention: 'لقاح بجرعتين، عزل المصاب' },
            { id: 46, name: 'كوفيد-19', nameEn: 'COVID-19', category: 'الجهاز التنفسي', symptoms: 'حمى، سعال، فقدان الشم والتذوق، ألم حلق، ضيق نفس، إرهاق، أو بلا أعراض', causes: 'فيروس SARS-CoV-2', diagnosis: 'PCR أو اختبار مستضد سريع', treatment: 'علاج داعم؛ مضادات فيروسات للمعرضين لخطر عالٍ حسب الإرشادات؛ أكسجين وكورتيزون في الشديد', complications: 'التهاب رئوي، ضائقة تنفسية، جلطات، أعراض مستمرة بعد الشفاء', prevention: 'لقاح، تهوية، كمامة عند الحاجة، غسل اليدين' },
            { id: 47, name: 'الصداع النصفي', nameEn: 'Migraine', category: 'الجهاز العصبي', symptoms: 'صداع نابض غالباً في جانب واحد، غثيان، حساسية للضوء والصوت، هالة بصرية قد تسبقه', causes: 'وراثة ومحفزات (قلة النوم، إجهاد، هرمونات، أطعمة معينة)', diagnosis: 'تشخيص سريري؛ التصوير عند علامات الخطر فقط', treatment: 'مسكنات (إيبوبروفين، باراسيتامول) وتريبتانات في النوبة، علاج وقائي عند التكرار', complications: 'صداع مزمن، حالة صداع نصفي مستمرة', prevention: 'تجنب المحفزات، نوم منتظم، ترطيب جيد' },
            { id: 48, name: 'هشاشة العظام', nameEn: 'Osteoporosis', category: 'العظام والمفاصل', symptoms: 'صامتة غالباً؛ كسور بسيطة (الورك، الفقرات، المعصم)، انحناء الظهر، نقص الطول', causes: 'انقطاع الطمث، نقص الكالسيوم وفيتامين د، تقدم العمر، كورتيزون طويل، تدخين', diagnosis: 'قياس كثافة العظام DEXA (T-score -2.5 فأقل)', treatment: 'كالسيوم وفيتامين د، بيسفوسفونات، رياضة حاملة للوزن', complications: 'كسور الورك والفقرات والإعاقة', prevention: 'غذاء غني بالكالسيوم، تعرض للشمس، رياضة، ترك التدخين' },
            { id: 49, name: 'النقرس', nameEn: 'Gout', category: 'العظام والمفاصل', symptoms: 'ألم مفاجئ شديد واحمرار وتورم في مفصل (غالباً إصبع القدم الكبير) وغالباً ليلاً', causes: 'ارتفاع حمض اليوريك، لحوم حمراء، كحول، مدرات، قصور كلوي', diagnosis: 'حمض اليوريك، بلورات في سائل المفصل', treatment: 'النوبة: NSAIDs أو كولشيسين أو كورتيزون؛ الوقاية: ألوبيورينول عند تكرار النوبات', complications: 'حصى كلوية، ترسبات (توفي)، تلف المفاصل', prevention: 'وزن صحي، تقليل الكحول واللحوم الحمراء، شرب الماء' },
            { id: 50, name: 'التهاب المفاصل الروماتويدي', nameEn: 'Rheumatoid Arthritis', category: 'العظام والمفاصل', symptoms: 'ألم وتيبس صباحي طويل في مفاصل صغيرة متناظرة، تورم، إرهاق', causes: 'مناعة ذاتية، وراثة، تدخين', diagnosis: 'RF، anti-CCP، ESR وCRP، أشعة المفاصل', treatment: 'ميثوتريكسات وDMARDs، أدوية بيولوجية، مسكنات، علاج طبيعي', complications: 'تشوه المفاصل، التهاب الرئة والأوعية، أمراض القلب', prevention: 'ترك التدخين، التشخيص والعلاج المبكران' },
            { id: 51, name: 'فقر الدم المنجلي', nameEn: 'Sickle Cell Disease', category: 'أمراض الدم', symptoms: 'نوبات ألم، فقر دم، اصفرار، عدوى متكررة، تورم اليدين والقدمين عند الأطفال', causes: 'طفرة وراثية متنحية في جين الهيموغلوبين بيتا (HbS)', diagnosis: 'تفريد الهيموغلوبين، الفحص عند الولادة', treatment: 'هيدروكسي يوريا، سوائل وتسكين، بنسلين ولقاحات وقائية للأطفال، نقل دم، زرع نخاع', complications: 'سكتة، متلازمة صدرية حادة، احتجاز طحالي، فشل كلوي', prevention: 'فحص ما قبل الزواج والمشورة الوراثية' },
            { id: 52, name: 'الثلاسيميا', nameEn: 'Thalassemia', category: 'أمراض الدم', symptoms: 'شحوب، تعب، يرقان، تضخم الطحال، تشوه عظام الوجه، تأخر النمو', causes: 'طفرات وراثية في جينات الغلوبين', diagnosis: 'تعداد الدم (MCV منخفض)، تفريد الهيموغلوبين، تحليل وراثي', treatment: 'نقل دم منتظم مع علاج إزالة الحديد، زرع نخاع في حالات مختارة', complications: 'فرط حديد، قصور قلب، ترقق العظام', prevention: 'فحص ما قبل الزواج والمشورة الوراثية' },
            { id: 53, name: 'داء الانسداد الرئوي المزمن', nameEn: 'COPD', category: 'الجهاز التنفسي', symptoms: 'سعال مزمن، بلغم، ضيق نفس متزايد، صفير', causes: 'التدخين، دخان الطبخ بالوقود الحيوي، تلوث الهواء، غبار مهني', diagnosis: 'قياس التنفس (نسبة FEV1/FVC أقل من 0.7 بعد الموسع)', treatment: 'ترك التدخين، موسعات قصبية، كورتيزون استنشاقي أحياناً، أكسجين منزلي عند الحاجة، لقاحات', complications: 'نوبات تفاقم حادة، فشل تنفسي، قلب رئوي', prevention: 'ترك التدخين، تهوية المطبخ، لقاح الإنفلونزا والمكورات الرئوية' },
            { id: 54, name: 'تضخم البروستات الحميد', nameEn: 'Benign Prostatic Hyperplasia (BPH)', category: 'المسالك البولية', symptoms: 'ضعف وتقطع تيار البول، تأخر بدء التبول، كثرة التبول خاصة ليلاً، إلحاح بولي، الإحساس بعدم تفريغ المثانة كاملاً، تنقيط بعد التبول؛ وقد يحدث احتباس بولي حاد', causes: 'تضخم غير سرطاني في غدة البروستات مرتبط بالتقدم في العمر وبتأثير الهرمونات الذكرية؛ عوامل الخطر: العمر فوق 50 سنة، الوراثة، السمنة', diagnosis: 'التاريخ المرضي ومقياس الأعراض IPSS، الفحص الشرجي للبروستات، تحليل بول، كرياتينين، سونار المسالك البولية وقياس البول المتبقي، قياس تدفق البول؛ وPSA بعد استشارة المريض لاستبعاد سرطان البروستات', treatment: 'الأعراض الخفيفة: مراقبة وتعديل نمط الحياة (تقليل السوائل مساءً والكافيين والكحول). المتوسطة إلى الشديدة: حاصرات ألفا-1 (تامسولوسين) لتخفيف الأعراض سريعاً، ومثبطات 5-ألفا ريدكتاز (فيناستيرايد، دوتاستيرايد) لتصغير البروستات الكبيرة، ويمكن الجمع بينهما. الجراحة (استئصال البروستات عبر الإحليل TURP أو بالليزر) عند الاحتباس المتكرر أو حصى المثانة أو العدوى المتكررة أو تأثر الكلى أو فشل العلاج الدوائي', complications: 'احتباس بولي حاد، التهابات مسالك بولية متكررة، حصى المثانة، دم في البول، استسقاء الكلية وفشل كلوي مزمن', prevention: 'لا وقاية مؤكدة؛ وزن صحي ونشاط بدني، والمراجعة المبكرة عند ظهور الأعراض' },
        ]
    },
    tissues: {
        name: 'قاموس الأنسجة والخلايا',
        icon: '\u{1F52C}',
        color: 'purple',
        desc: 'أنسجة | خلايا | أعضاء | تشريح | وظائف | أنواع | تركيب',
        stats: ['أنسجة', 'خلايا', 'أعضاء'],
        data: [
            { id: 1, name: 'النسيج الطلائي', nameEn: 'Epithelial Tissue', category: 'الأنسجة الأساسية', location: 'الجلد، بطانة الأعضاء، الغدد، الأنابيب', structure: 'خلايا متراصة، غشاء قاعدي، قليلة مادة بين خلوية', function: 'حماية، إفراز، امتصاص، حس، ترشيح', types: 'حرشفي، مكعب، عمادي، انتقالي، حشوي', cells: 'خلايا كيراتينية، خلايا كأسية، خلايا قاعدية' },
            { id: 2, name: 'النسيج الضام', nameEn: 'Connective Tissue', category: 'الأنسجة الأساسية', location: 'جميع أنحاء الجسم، بين الأعضاء', structure: 'خلايا متفرقة، مادة بين خلوية غنية، ألياف', function: 'دعم، ربط، حماية، تخزين، نقل', types: 'رخو، كثيف، دهني، غضروفي، عظمي، دموي، لمفي', cells: 'أرومات ليفية، خلايا دهنية، خلايا دم' },
            { id: 3, name: 'النسيج العضلي', nameEn: 'Muscle Tissue', category: 'الأنسجة الأساسية', location: 'العضلات، القلب، الأعضاء المجوفة', structure: 'ألياف طويلة، أكتين وميوسين، ساركوميرات', function: 'الحركة، الانقباض، ضخ الدم، هضم', types: 'هيكلي (إرادي)، قلبي، أملس (لا إرادي)', cells: 'خلايا عضلية، خلايا قلبية' },
            { id: 4, name: 'النسيج العصبي', nameEn: 'Nervous Tissue', category: 'الأنسجة الأساسية', location: 'الدماغ، النخاع الشوكي، الأعصاب', structure: 'خلايا عصبية (عصبونات)، خلايا دبقية', function: 'نقل الإشارات، معالجة المعلومات، تحكم', types: 'حسية، حركية، رابطة', cells: 'عصبونات، خلايا شوان، خلايا نجمية' },
            { id: 5, name: 'الغضروف الهياليني', nameEn: 'Hyaline Cartilage', category: 'الأنسجة الضامة المتخصصة', location: 'أطراف العظام، الأنف، القصبة الهوائية، الحنجرة', structure: 'خلايا غضروفية في حفر، مادة أساسية زجاجية', function: 'تقليل الاحتكاك، امتصاص الصدمات، دعم', types: 'هياليني، ليفي، مرن', cells: 'خلايا غضروفية (Chondrocytes)' }
        ]
    },
    labs: {
        name: 'قاموس المختبرات',
        icon: '\u{1F9EA}',
        color: 'info',
        desc: 'تحاليل | قيم طبيعية | تفسير | دواعي | عينة',
        stats: ['قيم طبيعية', 'طريقة', 'تفسير'],
        data: [
            { id: 1, name: 'تعداد الدم الكامل', nameEn: 'CBC', category: 'تحاليل الدم', normalValues: 'WBC: 4500-11000/µL، Hb: 13-18 (رجال)، 12-16 (نساء) غ/دل، PLT: 150-400 ألف/µL (تقريبي للبالغين، ويختلف حسب المختبر والارتفاع عن البحر)', specimen: 'دم كامل (EDTA)', preparation: 'لا يحتاج صيام', turnaround: '1-2 ساعة', indications: 'فحص روتيني، فقر دم، عدوى، نزيف', source: 'https://medlineplus.gov/ency/article/003642.htm' },
            { id: 2, name: 'سكر الدم الصائم', nameEn: 'FBS', category: 'تحاليل السكر', normalValues: '70-99 ملغ/دل (3.9-5.5 mmol/L) طبيعي، 100-125 (5.6-6.9) ما قبل السكري، 126 (7.0) فأكثر: سكري غالباً ويلزم تأكيده', specimen: 'دم (مصل)', preparation: 'صيام 8-12 ساعة', turnaround: '1 ساعة', indications: 'تشخيص ومتابعة السكري، فحص روتيني', source: 'https://medlineplus.gov/ency/article/003482.htm' },
            { id: 3, name: 'وظائف الكبد', nameEn: 'LFT', category: 'تحاليل الكبد', normalValues: 'ALT: 7-55 وحدة/ل، AST: 8-48 وحدة/ل، ALP: 40-129 وحدة/ل، Bilirubin الكلي: 0.1-1.2 ملغ/دل (للرجال البالغين غالباً، وتختلف قليلاً للنساء والأطفال وبين المختبرات)', specimen: 'دم (مصل)', preparation: 'لا يحتاج صيام', turnaround: '2-4 ساعات', indications: 'أمراض الكبد، يرقان، مراقبة الأدوية', source: 'https://www.mayoclinic.org/tests-procedures/liver-function-tests/about/pyc-20394595' },
            { id: 4, name: 'وظائف الكلى', nameEn: 'RFT', category: 'تحاليل الكلى', normalValues: 'Creatinine: 0.7-1.3 ملغ/دل (رجال)، 0.6-1.1 (نساء)، BUN: 6-24 ملغ/دل، eGFR: 90 فأكثر طبيعي (أقل من 60 لمدة 3 أشهر يشير غالباً إلى مرض كلوي مزمن)', specimen: 'دم (مصل)', preparation: 'لا يحتاج صيام', turnaround: '2-4 ساعات', indications: 'فشل كلوي، مرض السكري، ضغط دم', source: 'https://medlineplus.gov/ency/article/003475.htm' },
            { id: 5, name: 'الدهون في الدم', nameEn: 'Lipid Profile', category: 'تحاليل الدهون', normalValues: 'Cholesterol الكلي: أقل من 200 ملغ/دل، LDL: أقل من 100، HDL: 40 فأكثر (رجال)، 50 فأكثر (نساء)، TG: أقل من 150 (القيم المستهدفة تختلف حسب الخطورة القلبية)', specimen: 'دم (مصل)', preparation: 'صيام 12 ساعة', turnaround: '2-4 ساعات', indications: 'تقييم خطر القلب، مراقبة العلاج', source: 'https://medlineplus.gov/lab-tests/cholesterol-levels/' },
            { id: 6, name: 'تخثر الدم', nameEn: 'Coagulation Profile', category: 'تحاليل التخثر', normalValues: 'PT: 11-13.5 ثانية، INR: 0.8-1.1 (المستهدف 2-3 غالباً لمرضى الوارفارين)، aPTT: 25-35 ثانية (تختلف حسب الكاشف والمختبر)', specimen: 'دم (سيترات)', preparation: 'لا يحتاج صيام', turnaround: '1-2 ساعة', indications: 'قبل العمليات، مراقبة الوارفارين، نزيف', source: 'https://medlineplus.gov/ency/article/003652.htm' },
            { id: 7, name: 'السكر التراكمي', nameEn: 'HbA1c', category: 'تحاليل السكر', normalValues: 'أقل من 5.7% طبيعي، 5.7-6.4% ما قبل السكري، 6.5% فأكثر سكري (يلزم تأكيده)', specimen: 'دم', preparation: 'لا يحتاج صيام', turnaround: 'خلال يوم', indications: 'تشخيص ومتابعة السكري، وقد يتأثر بفقر الدم وأمراض الكلى والثلاسيميا', source: 'https://medlineplus.gov/ency/article/003640.htm' },
            { id: 8, name: 'الهرمون المنبه للدرقية', nameEn: 'TSH', category: 'تحاليل الغدد', normalValues: '0.5-5 µU/mL', specimen: 'دم (مصل)', preparation: 'لا يحتاج صيام، أخبر الطبيب إن كنت تتناول البيوتين', turnaround: 'خلال يوم', indications: 'اضطرابات الغدة الدرقية ومتابعة علاجها', source: 'https://medlineplus.gov/ency/article/003684.htm' },
            { id: 9, name: 'البروتين المتفاعل C', nameEn: 'CRP', category: 'تحاليل الالتهاب', normalValues: '0.8-1.0 ملغ/دل أو أقل (8-10 ملغ/ل)', specimen: 'دم (مصل)', preparation: 'لا يحتاج صيام', turnaround: '1-2 ساعة', indications: 'الكشف عن الالتهاب والعدوى ومتابعتها', source: 'https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/' },
            { id: 10, name: 'سرعة الترسيب', nameEn: 'ESR', category: 'تحاليل الالتهاب', normalValues: 'رجال: أقل من 15 (تحت 50 سنة)، أقل من 20 (فوق 50). نساء: أقل من 20 (تحت 50)، أقل من 30 (فوق 50) ملم/ساعة', specimen: 'دم كامل', preparation: 'لا يحتاج صيام', turnaround: '1-2 ساعة', indications: 'مؤشر غير نوعي للالتهاب', source: 'https://medlineplus.gov/ency/article/003638.htm' },
            { id: 11, name: 'الصوديوم', nameEn: 'Sodium', category: 'الشوارد', normalValues: '135-145 mEq/L', specimen: 'دم (مصل)', preparation: 'راجع الأدوية مع الطبيب', turnaround: '1-2 ساعة', indications: 'الجفاف، أمراض الكلى، متابعة السوائل والمدرات', source: 'https://medlineplus.gov/ency/article/003481.htm' },
            { id: 12, name: 'البوتاسيوم', nameEn: 'Potassium', category: 'الشوارد', normalValues: '3.7-5.2 mEq/L', specimen: 'دم (مصل)', preparation: 'راجع الأدوية مع الطبيب', turnaround: '1-2 ساعة', indications: 'أمراض الكلى والقلب، متابعة المدرات', source: 'https://medlineplus.gov/ency/article/003484.htm' },
            { id: 13, name: 'الكالسيوم الكلي', nameEn: 'Calcium', category: 'الشوارد', normalValues: '8.8-10.3 ملغ/دل (2.20-2.58 mmol/L)', specimen: 'دم (مصل)', preparation: 'راجع الأدوية والمكملات مع الطبيب', turnaround: '1-2 ساعة', indications: 'أمراض العظام والغدد جارات الدرقية والكلى', source: 'https://medlineplus.gov/ency/article/003477.htm' },
            { id: 14, name: 'حمض اليوريك', nameEn: 'Uric Acid', category: 'تحاليل الكلى', normalValues: 'رجال: 4.0-8.6 ملغ/دل، نساء: 3.0-7.1 ملغ/دل (هدف علاج النقرس أقل من 6 أو 5)', specimen: 'دم (مصل)', preparation: 'قد يُطلب صيام 4 ساعات', turnaround: '2-4 ساعات', indications: 'النقرس وحصوات الكلى ومتابعة العلاج الكيميائي', source: 'https://medlineplus.gov/ency/article/003476.htm' },
            { id: 15, name: 'الفيريتين', nameEn: 'Ferritin', category: 'تحاليل الدم', normalValues: 'رجال: 30-400، نساء: 13-150 نانوغرام/مل', specimen: 'دم (مصل)', preparation: 'قد يُطلب صيام 12 ساعة صباحاً', turnaround: 'خلال يوم', indications: 'تقييم مخزون الحديد، ويرتفع أيضاً مع الالتهاب', source: 'https://medlineplus.gov/ency/article/003490.htm' }
        ]
    }
};

// ═══════════════════════════════════════════════════════════
// 4. الحالة العامة
// ═══════════════════════════════════════════════════════════

let currentTheme = 'light';
let currentDictionary = null;
let currentLetter = 'all';
let dictionarySearchResults = [];
let dictionarySearchActive = false;
let lastQuery = '';
let deferredPrompt = null;
let installDismissed = false;
let wakeLock = null;
let recognition = null;
let qrStream = null;
let qrScanInterval = null;
let qrControls = null;
let torchOn = false;
let db = null;
let toastTimeout = null;
let zxingLoaded = false;

// ═══════════════════════════════════════════════════════════
// 5. التهيئة الرئيسية
// ═══════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    setTheme(savedTheme);
    initServiceWorker();
    initOfflineDetection();
    initInstallPrompt();
    initScrollEffects();
    initRippleEffect();
    initSpeechRecognition();
    initIndexedDB();
    initBadging();
    initKeyboardShortcuts();
    populateGlobalSources();
    populateHomeSources();
    populateDictionaryCards();
    printConsoleSignature();
}

// ═══════════════════════════════════════════════════════════
// 6. Service Worker
// ═══════════════════════════════════════════════════════════

function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('./sw.js')
        .then((reg) => console.log(`[SW] Registered: ${reg.scope}`))
        .catch((err) => console.warn('[SW] Registration failed:', err));
}

// ═══════════════════════════════════════════════════════════
// 7. التنقل بين الصفحات
// ═══════════════════════════════════════════════════════════

const PAGE_MAP = { home: 'homePage', dictionaries: 'dictionariesPage', native: 'nativePage' };
/* MEDICAL-REFS-START */
// أُضيف بواسطة add-diseases.js — يمكن تخصيص مراجع مرض بعينه بإضافة الحقل refs: [{ label: 'WHO', url: 'https://...' }]
const MEDICAL_DISCLAIMER = 'المعلومات الواردة في هذا التطبيق للمعرفة والتثقيف الصحي فقط، ولا تغني عن التشخيص أو الفحص السريري أو استشارة الطبيب المختص. لا تبدأ أي علاج أو توقفه أو تغيّر جرعته دون مراجعة الطبيب أو الصيدلي. في الحالات الطارئة توجّه فوراً إلى أقرب منشأة صحية.';

function medicalDisclaimerHTML() {
    return '<div class="medical-disclaimer" role="note" style="margin:12px 0;padding:10px 12px;border-radius:10px;border:1px solid rgba(245,158,11,.5);background:rgba(245,158,11,.1);font-size:.85rem;line-height:1.7">\u26A0\uFE0F ' + escapeHtml(MEDICAL_DISCLAIMER) + '</div>';
}

function diseaseRefs(item) {
    if (item && Array.isArray(item.refs) && item.refs.length) return item.refs;
    const term = String((item && (item.nameEn || item.name)) || '');
    const mk = function (label, site) {
        return { label: label, url: 'https://www.google.com/search?q=' + encodeURIComponent('site:' + site + ' ' + term).replace(/'/g, '%27') };
    };
    return [mk('WHO', 'who.int'), mk('CDC', 'cdc.gov'), mk('NHS', 'nhs.uk'), mk('Mayo Clinic', 'mayoclinic.org')];
}

function diseaseRefsHTML(item) {
    const btns = diseaseRefs(item).map(function (r) {
        return '<button class="result-btn" data-url="' + escapeHtml(r.url) + '" onclick="event.stopPropagation();openInNewTab(this.dataset.url)"><span>\u{1F517}</span> ' + escapeHtml(r.label) + '</button>';
    }).join('');
    return '<div class="item-refs" style="margin-top:12px"><div style="font-weight:700;margin-bottom:6px">\u{1F4DA} مصادر للمراجعة والاستزادة</div><div class="result-actions" style="flex-wrap:wrap">' + btns + '</div></div>';
}

function sourceNameFromUrl(url) {
    var h = '';
    try { h = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'فتح المرجع'; }
    var known = {
        'who.int': 'WHO', 'cdc.gov': 'CDC', 'nhs.uk': 'NHS',
        'mayoclinic.org': 'Mayo Clinic', 'fda.gov': 'FDA', 'ema.europa.eu': 'EMA',
        'nih.gov': 'NIH', 'medlineplus.gov': 'MedlinePlus', 'drugs.com': 'Drugs.com',
        'webmd.com': 'WebMD', 'medscape.com': 'Medscape', 'bnf.nice.org.uk': 'BNF'
    };
    for (var d in known) { if (h === d || h.endsWith('.' + d)) return known[d]; }
    return h;
}

function sourceLinkHTML(url) {
    if (!/^https?:\/\//i.test(url)) return escapeHtml(url);
    return '<button class="result-btn" data-url="' + escapeHtml(url) +
        '" onclick="event.stopPropagation();openInNewTab(this.dataset.url)">' +
        '<span>\u{1F517}</span> ' + escapeHtml(sourceNameFromUrl(url)) + '</button>';
}
/* MEDICAL-REFS-END */

const NAV_INDEX = { home: 0, dictionaries: 1, pharmacology: 2, diseases: 3, tissues: 4, labs: 5, native: 6 };

function showPage(page) {
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.style.opacity = '';
    });
    const pageId = PAGE_MAP[page];
    if (pageId) {
        const pageEl = document.getElementById(pageId);
        if (pageEl) pageEl.classList.add('active');
    }
    updateActiveNav(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const externalPanel = document.getElementById('externalResultsPanel');
    if (externalPanel) externalPanel.classList.remove('active');
}

function updateActiveNav(page) {
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const navLinks = document.querySelectorAll('.nav-link');
    const idx = NAV_INDEX[page];
    if (idx !== undefined && navLinks[idx]) navLinks[idx].classList.add('active');
}

function showDictionary(type) {
    currentDictionary = type;
    const dict = MEDICAL_DB[type];
    if (!dict) return;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const detailPage = document.getElementById('dictionaryDetailPage');
    if (detailPage) detailPage.classList.add('active');
    updateActiveNav(type);
    currentLetter = 'all';
    dictionarySearchResults = [];
    dictionarySearchActive = false;
    renderDictionaryPage(dict, type);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ═══════════════════════════════════════════════════════════
// 8. تعبئة الواجهة
// ═══════════════════════════════════════════════════════════

function populateHomeSources() {
    const container = document.getElementById('homeSourceGrid');
    if (!container) return;
    container.innerHTML = SEARCH_SOURCES.map(s =>
        `<button class="source-btn" onclick="searchDirect('${s.key}')">${s.icon} ${s.name}</button>`
    ).join('');
}

function populateDictionaryCards() {
    const homeGrid = document.getElementById('homeDictionaryGrid');
    const dictPageGrid = document.getElementById('dictPageGrid');
    const cardHTML = Object.entries(MEDICAL_DB).map(([key, dict]) => {
        const statsHTML = dict.stats.map(s => `<span class="dictionary-stat">${s}</span>`).join('');
        return `
        <div class="dictionary-card ${key}" onclick="showDictionary('${key}')">
            <div class="dictionary-icon">${dict.icon}</div>
            <div class="dictionary-name">${dict.name}</div>
            <div class="dictionary-desc">المتوفر الآن: ${dict.data.length} | ${dict.desc}</div>
            <div class="dictionary-stats">${statsHTML}</div>
        </div>`;
    }).join('');
    if (homeGrid) homeGrid.innerHTML = cardHTML;
    if (dictPageGrid) dictPageGrid.innerHTML = cardHTML;
}

function populateGlobalSources() {
    const container = document.getElementById('globalSourcesGrid');
    if (!container) return;
    const globalSources = [
        { name: 'WHO', desc: 'منظمة الصحة العالمية', icon: '\u{1F30D}', color: '#43a047', url: 'https://www.who.int/' },
        { name: 'PubMed', desc: '+35 مليون مقالة علمية', icon: '\u{1F4C4}', color: '#e53935', url: 'https://pubmed.ncbi.nlm.nih.gov/' },
        { name: 'Mayo Clinic', desc: 'موسوعة طبية شاملة', icon: '\u{1F3E5}', color: '#ff6f00', url: 'https://www.mayoclinic.org/' },
        { name: 'WebMD', desc: 'صحة وأدوية وأعراض', icon: '\u{1F4BB}', color: '#00acc1', url: 'https://www.webmd.com/' },
        { name: 'Medscape', desc: 'أخبار طبية وتعليم', icon: '\u{1F4F0}', color: '#5e35b1', url: 'https://www.medscape.com/' },
        { name: 'Drugs.com', desc: 'مرجع شامل للأدوية والتداخلات الدوائية', icon: '\u{1F48A}', color: '#00897b', url: 'https://www.drugs.com/' },
        { name: 'NHS', desc: 'الخدمات الصحية البريطانية', icon: '\u{1F1EC}\u{1F1E7}', color: '#005eb8', url: 'https://www.nhs.uk/' },
        { name: 'DailyMed', desc: 'نشرات أدوية FDA', icon: '\u{1F4CB}', color: '#1565c0', url: 'https://dailymed.nlm.nih.gov/' }
    ];
    container.innerHTML = globalSources.map(s => `
        <div class="external-source-card" onclick="openInNewTab('${s.url}')">
            <div class="external-source-icon" style="background:${s.color}20;color:${s.color}">${s.icon}</div>
            <div class="external-source-info">
                <div class="external-source-name">${s.name}</div>
                <div class="external-source-desc">${s.desc}</div>
            </div>
            <div class="external-source-arrow">\u{1F517}</div>
        </div>
    `).join('');
}

// ═══════════════════════════════════════════════════════════
// 9. عرض القواميس
// ═══════════════════════════════════════════════════════════

const ARABIC_LETTERS = ['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي'];
const COLOR_MAP = { pharmacology: 'pharma', diseases: 'disease', tissues: 'tissue', labs: 'lab' };
const LABEL_MAP = {
    category: 'التصنيف', dose: 'الجرعة', maxDose: 'الجرعة القصوى', sideEffects: 'الآثار الجانبية',
    interactions: 'التداخلات الدوائية', contraindications: 'موانع الاستعمال', pregnancy: 'الحمل والرضاعة',
    form: 'الشكل الدوائي', mechanism: 'آلية العمل', symptoms: 'الأعراض', causes: 'الأسباب',
    treatment: 'العلاج', complications: 'المضاعفات', prevention: 'الوقاية', location: 'الموقع',
    structure: 'التركيب', function: 'الوظيفة', types: 'الأنواع', cells: 'الخلايا',
    normalValues: 'القيم الطبيعية', specimen: 'العينة', preparation: 'التحضير',
    turnaround: 'مدة التحليل', indications: 'دواعي الاستعمال', diagnosis: 'التشخيص', source: 'المرجع'
};

function renderDictionaryPage(dict, type) {
    const container = document.getElementById('dictionaryDetailContent');
    if (!container) return;
    container.innerHTML = `
        <div style="text-align:center;margin-bottom:28px">
            <div style="font-family:var(--font-display);font-size:clamp(1.8rem,4vw,2.5rem);font-weight:900;color:var(--primary);margin-bottom:8px">${dict.icon} ${dict.name}</div>
            <div style="font-size:14px;color:var(--text-secondary)">${dict.data.length} عنصر طبي - ابحث محلياً أو في المصادر العالمية</div>
        </div>
        <div class="dictionary-search-box">
            <input type="text" class="dictionary-search-input" id="dictSearchInput" 
                placeholder="ابحث في ${dict.name}..." 
                onkeypress="if(event.key==='Enter')searchInDictionary('${type}')" 
                autocomplete="off" inputmode="search" aria-label="البحث في ${dict.name}">
            <button class="dictionary-search-btn" onclick="searchInDictionary('${type}')" aria-label="بحث">
                <span>\u{1F50D}</span><span>بحث</span>
            </button>
        </div>
        <div class="alphabet-nav">
            <button class="alphabet-btn active" onclick="currentLetter='all';renderFilteredResults('${type}');updateActiveBtn(this)">الكل</button>
            ${ARABIC_LETTERS.map(l => `<button class="alphabet-btn" onclick="currentLetter='${l}';renderFilteredResults('${type}');updateActiveBtn(this)">${l}</button>`).join('')}
        </div>
        <div id="filteredResultsContainer"></div>
        <div style="margin-top:24px;text-align:center;padding:20px;background:var(--primary-light);border-radius:var(--radius);border:1px solid rgba(13,115,119,0.1)">
            <div style="font-weight:800;color:var(--primary);margin-bottom:12px;font-size:15px">\u{1F310} لم تجد ما تبحث عنه؟ ابحث في المصادر العالمية:</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
                <button class="result-btn google" onclick="searchGlobal('google')">\u{1F50D} Google</button>
                <button class="result-btn pubmed" onclick="searchGlobal('pubmed')">\u{1F4C4} PubMed</button>
                <button class="result-btn who" onclick="searchGlobal('who')">\u{1F30D} WHO</button>
                <button class="result-btn mayo" onclick="searchGlobal('mayo')">\u{1F3E5} Mayo Clinic</button>
                <button class="result-btn webmd" onclick="searchGlobal('webmd')">\u{1F4BB} WebMD</button>
                <button class="result-btn medscape" onclick="searchGlobal('medscape')">\u{1F4F0} Medscape</button>
            </div>
        </div>`;
    renderFilteredResults(type);
}

function updateActiveBtn(btn) {
    if (!btn || !btn.parentElement) return;
    btn.parentElement.querySelectorAll('.alphabet-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function renderFilteredResults(type) {
    const dict = MEDICAL_DB[type];
    if (!dict) return;
    let data = dict.data;
    if (currentLetter !== 'all') data = data.filter(item => normalizeArabic(item.name).startsWith(normalizeArabic(currentLetter)));
    if (dictionarySearchActive) data = dictionarySearchResults;
    const container = document.getElementById('filteredResultsContainer');
    if (!container) return;
    if (data.length === 0) {
        container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">\u{1F50D}</div><div class="empty-state-title">لا توجد نتائج</div><div class="empty-state-desc">جرب البحث في المصادر العالمية أدناه</div></div>`;
        return;
    }
    container.innerHTML = data.map((item, index) => renderDictionaryItem(item, type, index)).join('');
}

function renderDictionaryItem(item, type, index) {
    const color = COLOR_MAP[type] || 'pharma';
    const dictIcon = MEDICAL_DB[type]?.icon || '\u{1F4CB}';
    let detailsHTML = '';
    if (type === 'pharmacology') {
        detailsHTML = `<div class="result-details"><div class="detail-item"><div class="detail-label">التصنيف</div><div class="detail-value">${escapeHtml(item.category)}</div></div><div class="detail-item"><div class="detail-label">الجرعة</div><div class="detail-value">${escapeHtml(item.dose)}</div></div><div class="detail-item"><div class="detail-label">الآثار الجانبية</div><div class="detail-value">${escapeHtml(item.sideEffects)}</div></div></div>`;
    } else if (type === 'diseases') {
        detailsHTML = `<div class="result-details"><div class="detail-item"><div class="detail-label">الأعراض</div><div class="detail-value">${escapeHtml(item.symptoms)}</div></div><div class="detail-item"><div class="detail-label">الأسباب</div><div class="detail-value">${escapeHtml(item.causes)}</div></div></div>`;
    } else {
        detailsHTML = `<div class="result-details"><div class="detail-item"><div class="detail-label">الموقع/القيم</div><div class="detail-value">${escapeHtml(item.location || item.normalValues)}</div></div></div>`;
    }
    const searchTerm = encodeURIComponent((item.nameEn || item.name) + ' medical');
    return `<div class="dictionary-result-card" onclick="showItemDetail('${type}', ${item.id})" style="animation:fadeInUp 0.4s ease ${index * 0.05}s both"><div class="result-header"><div class="result-icon ${color}">${dictIcon}</div><div><div class="result-title">${escapeHtml(item.name)}</div><div class="result-subtitle">${escapeHtml(item.nameEn)}</div></div></div>${detailsHTML}<div class="result-actions"><button class="result-btn" onclick="event.stopPropagation();showItemDetail('${type}', ${item.id})"><span>\u{1F4CB}</span> تفاصيل</button>${favButtonHTML(type, item.id)}<button class="result-btn google" onclick="event.stopPropagation();openInNewTab('https://www.google.com/search?q=${searchTerm}')"><span>\u{1F50D}</span> Google</button><button class="result-btn pubmed" onclick="event.stopPropagation();openInNewTab('https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(item.nameEn || item.name)}')"><span>\u{1F4C4}</span> PubMed</button></div></div>`;
}

function searchInDictionary(type) {
    const input = document.getElementById('dictSearchInput');
    if (!input) return;
    const query = input.value.trim();
    if (!query) { dictionarySearchResults = []; dictionarySearchActive = false; renderFilteredResults(type); return; }
    const dict = MEDICAL_DB[type];
    if (!dict) return;
    const lowerQuery = query.toLowerCase();
    dictionarySearchActive = true;
    const nq = normalizeArabic(query);
    dictionarySearchResults = dict.data.filter(item => normalizeArabic(Object.values(item).join(' ')).includes(nq));
    renderFilteredResults(type);
}

function showItemDetail(type, id) {
    const dict = MEDICAL_DB[type];
    if (!dict) return;
    const item = dict.data.find(i => i.id === id);
    if (!item) return;
    let detailsHTML = '';
    for (const [key, value] of Object.entries(item)) {
        if (['id', 'name', 'nameEn', 'refs'].includes(key) || !value) continue;
        if (key === 'source' && /^https?:\/\//i.test(String(value))) {
            detailsHTML += `<div style="padding:12px;background:var(--bg-secondary);border-radius:10px;margin-bottom:8px;border:1px solid var(--border-light)"><div style="font-size:.8rem;color:var(--text-secondary);margin-bottom:8px">${LABEL_MAP.source}</div>${sourceLinkHTML(String(value))}</div>`;
            continue;
        }
        detailsHTML += `<div style="padding:12px;background:var(--bg-secondary);border-radius:10px;margin-bottom:8px;border:1px solid var(--border-light);transition:var(--transition-fast)" onmouseover="this.style.borderColor='var(--primary)';this.style.transform='translateX(-4px)'" onmouseout="this.style.borderColor='var(--border-light)';this.style.transform='translateX(0)'"><div style="font-size:11px;color:var(--text-tertiary);font-weight:800;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">${LABEL_MAP[key] || key}</div><div style="font-size:14px;color:var(--text);font-weight:600;line-height:1.6">${escapeHtml(value)}</div></div>`;
    }
    const searchTerm = encodeURIComponent((item.nameEn || item.name) + ' medical');
    const modalBody = document.getElementById('modalBody');
    if (modalBody) {
        modalBody.innerHTML = `<div style="text-align:center;margin-bottom:24px"><div style="font-size:48px;margin-bottom:8px">${dict.icon}</div><h2 style="font-family:var(--font-display);font-size:24px;color:var(--text);margin:8px 0">${escapeHtml(item.name)}</h2><p style="color:var(--text-tertiary);font-size:14px">${escapeHtml(item.nameEn)}</p></div>${detailsHTML}${typeof medicalDisclaimerHTML === 'function' ? medicalDisclaimerHTML() : ''}${type === 'diseases' && typeof diseaseRefsHTML === 'function' ? diseaseRefsHTML(item) : ''}<div style="text-align:center;margin-top:24px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="result-btn google" onclick="openInNewTab('https://www.google.com/search?q=${searchTerm}')">\u{1F50D} Google</button><button class="result-btn pubmed" onclick="openInNewTab('https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(item.nameEn || item.name)}')">\u{1F4C4} PubMed</button><button class="result-btn" onclick="closeModal()">\u{2715} إغلاق</button></div>`;
    }
    document.getElementById('detailModal')?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('detailModal')?.classList.remove('active');
    document.body.style.overflow = '';
}

// ═══════════════════════════════════════════════════════════
// 10. البحث العالمي
// ═══════════════════════════════════════════════════════════

function performGlobalSearch() {
    const input = document.getElementById('globalSearchInput');
    if (!input) return;
    const query = input.value.trim();
    if (!query) { showToast('الرجاء كتابة كلمة البحث'); return; }
    lastQuery = query;
    const panel = document.getElementById('externalResultsPanel');
    const content = document.getElementById('externalResultsContent');
    const display = document.getElementById('searchQueryDisplay');
    if (!panel || !content) return;
    if (display) display.textContent = query;
    content.innerHTML = SEARCH_SOURCES.map((s, i) => `
        <div class="external-source-card" onclick="openSearchSource('${s.key}')" style="animation:fadeInUp 0.3s ease ${i * 0.05}s both">
            <div class="external-source-icon" style="background:${s.color}20;color:${s.color}">${s.icon}</div>
            <div class="external-source-info"><div class="external-source-name">${s.name}</div><div class="external-source-desc">${s.desc}</div></div>
            <div class="external-source-arrow">\u{1F517}</div>
        </div>
    `).join('');
    panel.classList.add('active');
    setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
}

function getQuery() {
    const input = document.getElementById('globalSearchInput');
    return input ? input.value.trim() : (lastQuery || '');
}

function openInNewTab(url) {
    if (!url) return;
    try { window.open(url, '_blank', 'noopener,noreferrer'); } catch (e) { window.location.href = url; }
}

function searchDirect(sourceKey) {
    const q = getQuery();
    if (!q) { showToast('اكتب كلمة البحث أولاً'); return; }
    const source = SEARCH_SOURCES.find(s => s.key === sourceKey);
    if (source) openInNewTab(source.url(q));
}

function searchGlobal(source) {
    const dictInput = document.getElementById('dictSearchInput');
    const globalInput = document.getElementById('globalSearchInput');
    const q = (dictInput ? dictInput.value.trim() : '') || (globalInput ? globalInput.value.trim() : '') || lastQuery || '';
    if (!q) { showToast('اكتب كلمة البحث أولاً'); return; }
    searchDirect(source);
}

// ═══════════════════════════════════════════════════════════
// 11. QR & Barcode Scanner – دعم متعدد المصادر + BarcodeDetector
// ═══════════════════════════════════════════════════════════

async function loadZXing() {
    if (window.ZXing && window.ZXing.BrowserMultiFormatReader) return window.ZXing;
    const urls = ['lib/zxing-library.min.js', 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'];
    for (const url of urls) {
        try {
            await new Promise((resolve, reject) => {
                const sc = document.createElement('script');
                sc.src = url; sc.async = true;
                sc.onload = resolve; sc.onerror = reject;
                document.head.appendChild(sc);
            });
            if (window.ZXing && window.ZXing.BrowserMultiFormatReader) return window.ZXing;
        } catch (e) { console.warn('[QR] فشل تحميل', url); }
    }
    throw new Error('تعذر تحميل ZXing');
}

async function supportsBarcodeDetector() {
    if (!('BarcodeDetector' in window)) return false;
    try {
        const formats = await BarcodeDetector.getSupportedFormats();
        return formats.length > 0;
    } catch {
        return false;
    }
}

// ---- ضبط المسح (عدّل هنا عند الحاجة) ----
const QR_FORMATS = ['qr_code', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'data_matrix', 'itf', 'code_39', 'codabar', 'code_93'];
const QR_SCAN_INTERVAL_MS = 90;      // BarcodeDetector: ~11 مسحة/ثانية
const QR_ZXING_INTERVAL_MS = 200;    // ZXing: ~5 مسحات/ثانية
const QR_MAX_DETECT_ERRORS = 5;      // أخطاء متتالية قبل التحويل إلى ZXing
const QR_NATIVE_TIMEOUT_MS = 10000;  // بلا أي قراءة خلال هذه المدة: نحوّل إلى ZXing
const QR_VIDEO_CONSTRAINTS = { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } };

let qrSession = 0; // يتغير عند كل فتح/إغلاق، لإلغاء المحاولات القديمة

function stopQRStream() {
    if (qrStream) { try { qrStream.getTracks().forEach(t => t.stop()); } catch (e) {} qrStream = null; }
}

async function applyContinuousFocus(stream) {
    try {
        const track = stream && stream.getVideoTracks && stream.getVideoTracks()[0];
        const caps = track && track.getCapabilities ? track.getCapabilities() : {};
        if (caps.focusMode && caps.focusMode.includes('continuous')) {
            await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
        }
    } catch (e) { /* غير مدعوم، نكمل */ }
}

// 1) المسار الأسرع: BarcodeDetector الأصلي في المتصفح
async function startWithBarcodeDetector(overlay, video, session) {
    if (!(await supportsBarcodeDetector())) return false;
    let stream = null;
    // true تعني: أُلغيت هذه المحاولة، لا تفتح ZXing
    const cancelled = () => {
        if (session === qrSession) return false;
        if (stream) stream.getTracks().forEach(t => t.stop());
        return true;
    };
    try {
        const supported = await BarcodeDetector.getSupportedFormats();
        const formats = QR_FORMATS.filter(f => supported.includes(f));
        if (!formats.length) return false;
        const detector = new BarcodeDetector({ formats });

        stream = await navigator.mediaDevices.getUserMedia(QR_VIDEO_CONSTRAINTS);
        if (cancelled()) return true;
        qrStream = stream;
        await applyContinuousFocus(stream);
        video.srcObject = stream;
        await video.play();
        if (cancelled()) return true;
        overlay.classList.add('active');
        updateNativeStatus('qrStatus', '\u{1F50D} يبحث...');
        showToast('\u{1F4F7} وجه الكاميرا نحو QR أو Barcode');

        let stopped = false, switching = false, timer = null, fallbackTimer = null, errs = 0;
        const stopLoop = () => { stopped = true; clearTimeout(timer); clearTimeout(fallbackTimer); };

        const switchToZXing = async (silent) => {
            if (stopped || switching) return;
            switching = true;
            try { await loadZXing(); } catch (e) {
                // المكتبة غير متاحة: عند انتهاء المهلة فقط نُبقي الماسح الأصلي يعمل
                if (silent) { switching = false; return; }
            }
            if (stopped || session !== qrSession) return;
            console.warn('[QR] التحويل إلى ZXing:', silent ? 'لا توجد قراءة' : 'أخطاء متكررة');
            stopLoop();
            stopQRStream();
            video.srcObject = null;
            torchOn = false;
            if (!(await startWithZXing(overlay, video, session)) && session === qrSession) {
                stopQRScanner();
                updateNativeStatus('qrStatus', '\u{274C} غير مدعوم');
                showToast('\u{274C} تعذر تشغيل المسح على هذا الجهاز.');
            }
        };

        const scanLoop = async () => {
            if (stopped || !overlay.classList.contains('active')) return;
            try {
                if (video.readyState >= 2) {
                    const codes = await detector.detect(video);
                    if (stopped) return; // أُغلق الماسح أثناء القراءة
                    errs = 0;
                    if (codes.length > 0) {
                        clearTimeout(fallbackTimer); // الماسح الأصلي يعمل
                        handleQRResult(codes[0].rawValue, codes[0].format);
                        // إن تجاهل المعالج النتيجة وبقي الماسح مفتوحاً نواصل المسح
                        if (!stopped && overlay.classList.contains('active')) timer = setTimeout(scanLoop, 600);
                        return;
                    }
                }
            } catch (e) {
                // بعض الأجهزة تُعلن الدعم ثم يفشل detect فعلياً: نحوّل إلى ZXing
                if (!stopped && ++errs >= QR_MAX_DETECT_ERRORS) switchToZXing(false);
            }
            if (!stopped) timer = setTimeout(scanLoop, QR_SCAN_INTERVAL_MS);
        };

        qrControls = { stop: () => { stopLoop(); overlay.classList.remove('active'); } };
        // وأجهزة أخرى تعيد نتيجة فارغة دائماً دون خطأ
        fallbackTimer = setTimeout(() => switchToZXing(true), QR_NATIVE_TIMEOUT_MS);
        scanLoop();
        return true;
    } catch (err) {
        if (cancelled()) return true;
        console.error('[QR] BarcodeDetector failed:', err);
        stopQRStream();
        return false;
    }
}

// 2) الاحتياطي: ZXing مع حصر الصيغ ودقة أعلى
async function startWithZXing(overlay, video, session) {
    let Z, reader = null;
    try { Z = await loadZXing(); } catch (err) {
        console.warn('[QR] ZXing غير متاح');
        return false;
    }
    if (session !== qrSession) return true;
    try {
        const F = Z.BarcodeFormat, H = Z.DecodeHintType;
        const hints = new Map();
        hints.set(H.POSSIBLE_FORMATS, [F.QR_CODE, F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.CODE_128, F.DATA_MATRIX, F.ITF, F.CODE_39, F.CODABAR, F.CODE_93]);
        // لا تُفعّل TRY_HARDER: في هذه النسخة من المكتبة يمنع أي قراءة من فيديو الكاميرا
        reader = new Z.BrowserMultiFormatReader(hints, QR_ZXING_INTERVAL_MS);
        const onResult = (result) => {
            if (result && session === qrSession) {
                let fmt = 'QR';
                try { const f = result.getBarcodeFormat(); fmt = (Z.BarcodeFormat && Z.BarcodeFormat[f]) || String(f); } catch (e) {}
                handleQRResult(result.getText(), fmt);
            }
        };

        overlay.classList.add('active');
        updateNativeStatus('qrStatus', '\u{1F50D} يبحث...');
        showToast('\u{1F4F7} وجه الكاميرا نحو QR أو Barcode');

        qrControls = { stop: () => { try { reader.reset(); } catch (e) {} } };

        if (typeof reader.decodeFromConstraints === 'function') {
            await reader.decodeFromConstraints(QR_VIDEO_CONSTRAINTS, video, onResult);
        } else {
            const devices = await reader.listVideoInputDevices();
            const back = devices.find(d => /back|environment|rear/i.test(d.label));
            const deviceId = back ? back.deviceId : (devices[devices.length - 1]?.deviceId || undefined);
            await reader.decodeFromVideoDevice(deviceId, video, onResult);
        }
        // أُغلق الماسح أثناء فتح الكاميرا: أوقفها
        if (session !== qrSession) { reader.reset(); return true; }
        qrStream = video.srcObject;
        applyContinuousFocus(qrStream);
        return true;
    } catch (err) {
        if (reader) { try { reader.reset(); } catch (e) {} }
        if (session !== qrSession) return true;
        console.error('[QR] ZXing start failed:', err);
        stopQRStream();
        return false;
    }
}

async function startQRScanner() {
    const overlay = document.getElementById('qrScannerOverlay');
    const video = document.getElementById('qrVideo');
    if (!overlay || !video) return;

    torchOn = false;
    updateNativeStatus('qrStatus', 'جارٍ التحميل...');
    if (qrControls) { try { qrControls.stop(); } catch (e) {} qrControls = null; }
    stopQRStream();
    const session = ++qrSession;
    _lastQR = { d: '', t: 0 }; // فتح جديد: لا نتجاهل المنتج السابق

    if (await startWithBarcodeDetector(overlay, video, session)) return;
    if (session !== qrSession) return;
    if (await startWithZXing(overlay, video, session)) return;
    if (session !== qrSession) return;

    updateNativeStatus('qrStatus', '\u{274C} غير مدعوم');
    showToast('\u{274C} تعذر تشغيل المسح. تأكد من إذن الكاميرا ومن الاتصال بالإنترنت.');
    overlay.classList.remove('active');
}

function stopQRScanner() {
    const overlay = document.getElementById('qrScannerOverlay');
    const video = document.getElementById('qrVideo');

    qrSession++;
    if (qrControls) { try { qrControls.stop(); } catch(e){} qrControls = null; }
    if (qrStream) { qrStream.getTracks().forEach(track => track.stop()); qrStream = null; }
    if (overlay) overlay.classList.remove('active');
    if (video) video.srcObject = null;

    torchOn = false;
    QR_VIDEO_CONSTRAINTS.video.facingMode.ideal = 'environment';
    updateNativeStatus('qrStatus', 'جاهز');
}

let _lastQR = { d: '', t: 0 };
function handleQRResult(data, format) {
    if (_lastQR.d === data && Date.now() - _lastQR.t < 3000) return;
    _lastQR = { d: data, t: Date.now() };
    stopQRScanner(); // يوقف الكاميرا فعلياً وليس الطبقة فقط
    if (navigator.vibrate) navigator.vibrate([50, 30, 100]);
    saveQRHistory(data, format);

    const isURL = data.startsWith('http://') || data.startsWith('https://');
    const isEmail = data.startsWith('mailto:');
    const isTel = data.startsWith('tel:');
    const formatName = format || 'QR Code';

    if (isURL) {
        showToast(`\u{1F517} تم العثور على رابط (${formatName})`);
        setTimeout(() => {
            if (confirm(`فتح الرابط؟\n${data.substring(0, 100)}${data.length > 100 ? '...' : ''}`)) {
                openInNewTab(data);
            } else {
                copyToClipboard(data);
            }
        }, 300);
    } else if (isEmail) {
        copyToClipboard(data);
        showToast(`\u{1F4E7} بريد إلكتروني تم نسخه`);
    } else if (isTel) {
        copyToClipboard(data.replace('tel:', ''));
        showToast(`\u{1F4DE} رقم هاتف تم نسخه`);
    } else {
        copyToClipboard(data);
        showToast(`\u{2705} ${formatName} تم نسخه: ${data.substring(0, 30)}${data.length > 30 ? '...' : ''}`);
    }
    updateNativeStatus('qrStatus', '\u{2705} تم القراءة');
}


async function switchCamera() {
    const fm = QR_VIDEO_CONSTRAINTS.video.facingMode;
    const next = fm.ideal === 'environment' ? 'user' : 'environment';
    stopQRScanner();            // يعيد الاتجاه إلى الخلفية
    fm.ideal = next;            // ثم نطبّق الاتجاه الجديد
    setTimeout(() => startQRScanner(), 300);
}

function saveQRHistory(data, format) {
    try {
        const history = JSON.parse(localStorage.getItem(QR_HISTORY_KEY) || '[]');
        history.unshift({ data: data.substring(0, 500), format: format || 'QR', timestamp: new Date().toISOString(), id: Date.now() });
        localStorage.setItem(QR_HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
    } catch (e) { /* silent */ }
}

function showQRHistory() {
    try {
        const history = JSON.parse(localStorage.getItem(QR_HISTORY_KEY) || '[]');
        if (history.length === 0) { showToast('\u{1F4ED} لا يوجد سجل مسح'); return; }
        let html = '<div style="max-height:300px;overflow-y:auto;">';
        history.slice(0, 10).forEach((item, idx) => {
            const date = new Date(item.timestamp).toLocaleString('ar-SA');
            const shortData = item.data.substring(0, 40) + (item.data.length > 40 ? '...' : '');
            html += `<div style="padding:8px;border-bottom:1px solid var(--border);cursor:pointer;" onclick="copyQRHistoryItem(${idx})">`;
            html += `<div style="font-size:11px;color:var(--text-tertiary)">${escapeHtml(item.format)} | ${date}</div>`;
            html += `<div style="font-size:13px;font-weight:600">${escapeHtml(shortData)}</div>`;
            html += `</div>`;
        });
        html += '</div>';
        const modalBody = document.getElementById('modalBody');
        if (modalBody) {
            modalBody.innerHTML = `<h3 style="margin-bottom:16px">\u{1F4DC} سجل المسح (${history.length})</h3>${html}<div style="text-align:center;margin-top:16px"><button class="result-btn" onclick="clearQRHistory();closeModal()">\u{1F5D1}\u{FE0F} مسح السجل</button><button class="result-btn" onclick="closeModal()">إغلاق</button></div>`;
        }
        document.getElementById('detailModal')?.classList.add('active');
    } catch (e) { showToast('\u{274C} خطأ في قراءة السجل'); }
}

function clearQRHistory() {
    localStorage.removeItem(QR_HISTORY_KEY);
    showToast('\u{1F5D1}\u{FE0F} تم مسح السجل');
}

// ═══════════════════════════════════════════════════════════
// 12. البحث الصوتي
// ═══════════════════════════════════════════════════════════

function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        updateNativeStatus('voiceStatus', 'غير مدعوم');
        return;
    }
    recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        const searchInput = document.getElementById('globalSearchInput');
        if (searchInput) searchInput.value = transcript;
        if (searchInput && searchInput.offsetParent === null && typeof showPage === 'function') {
            showPage('home');
            setTimeout(() => {
                const si = document.getElementById('globalSearchInput');
                if (si) { si.value = transcript; si.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            }, 200);
        }
        const voiceBtn = document.getElementById('voiceSearchBtn');
        if (voiceBtn) voiceBtn.classList.remove('listening');
        updateNativeStatus('voiceStatus', 'تم التعرف');
        showToast(`\u{1F3A4} تم التعرف: ${transcript}`);
        performGlobalSearch();
    };

    recognition.onerror = (e) => {
        const voiceBtn = document.getElementById('voiceSearchBtn');
        if (voiceBtn) voiceBtn.classList.remove('listening');
        const errorMsg = e.error === 'not-allowed' ? 'تم رفض الميكروفون' : 
                        e.error === 'no-speech' ? 'لم يتم اكتشاف كلام' : 'خطأ في التعرف';
        updateNativeStatus('voiceStatus', 'خطأ');
        showToast(`\u{274C} ${errorMsg}`);
    };

    recognition.onend = () => {
        const voiceBtn = document.getElementById('voiceSearchBtn');
        if (voiceBtn) voiceBtn.classList.remove('listening');
    };
}

function startVoiceSearch() {
    if (!recognition) {
        showToast('\u{274C} التعرف الصوتي غير مدعوم');
        updateNativeStatus('voiceStatus', 'غير مدعوم');
        return;
    }
    const voiceBtn = document.getElementById('voiceSearchBtn');
    if (voiceBtn) voiceBtn.classList.add('listening');
    updateNativeStatus('voiceStatus', 'يستمع...');
    try {
        recognition.start();
        showToast('\u{1F3A4} استمع الآن... تحدث بوضوح');
    } catch (e) {
        if (voiceBtn) voiceBtn.classList.remove('listening');
        updateNativeStatus('voiceStatus', 'خطأ');
        showToast('\u{274C} خطأ في بدء الاستماع');
    }
}

// ═══════════════════════════════════════════════════════════
// 13. Web Share
// ═══════════════════════════════════════════════════════════

async function shareApp() {
    const shareData = {
        title: `${APP_NAME} - محرك البحث الطبي العالمي`,
        text: `تطبيق ${APP_NAME} - قواميس طبية مختصرة ومصادر عالمية`,
        url: window.location.href
    };
    if (navigator.share) {
        try {
            await navigator.share(shareData);
            showToast('\u{2705} تمت المشاركة بنجاح');
            updateNativeStatus('shareStatus', 'تمت');
        } catch (err) {
            if (err.name !== 'AbortError') showToast('\u{274C} خطأ في المشاركة');
        }
    } else {
        copyToClipboard(window.location.href);
        showToast('\u{1F4CB} تم نسخ الرابط');
        updateNativeStatus('shareStatus', 'تم النسخ');
    }
}

// ═══════════════════════════════════════════════════════════
// 14. Clipboard
// ═══════════════════════════════════════════════════════════

async function copyToClipboard(text) {
    const content = text || `${APP_NAME}: https://medsearch-app.netlify.app/`;
    try {
        await navigator.clipboard.writeText(content);
        showToast('\u{1F4CB} تم النسخ إلى الحافظة');
        updateNativeStatus('clipboardStatus', 'تم النسخ');
    } catch (err) {
        try {
            const textarea = document.createElement('textarea');
            textarea.value = content;
            textarea.style.cssText = 'position:fixed;opacity:0;';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showToast('\u{1F4CB} تم النسخ');
            updateNativeStatus('clipboardStatus', 'تم النسخ');
        } catch (e) {
            showToast('\u{274C} فشل النسخ');
            updateNativeStatus('clipboardStatus', 'فشل');
        }
    }
}



// ═══════════════════════════════════════════════════════════
// 16. Battery API
// ═══════════════════════════════════════════════════════════


// ═══════════════════════════════════════════════════════════
// 17. Network Info
// ═══════════════════════════════════════════════════════════

function getNetworkInfo() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const isOnline = navigator.onLine;
    let info = `\u{1F4F6} معلومات الشبكة:\nمتصل: ${isOnline ? 'نعم \u{2705}' : 'لا \u{274C}'}`;
    if (conn) {
        info += `\nنوع الاتصال: ${conn.effectiveType || 'غير معروف'}`;
        info += `\nسرعة التنزيل: ${(conn.downlink || 0).toFixed(1)} Mbps`;
        info += `\nRTT: ${conn.rtt || 0} ms`;
        info += `\nتوفير البيانات: ${conn.saveData ? 'مفعل' : 'معطل'}`;
    }
    // عرض النتيجة في نافذة منبثقة (Toast) بدلاً من مكان مخفي
    showToast(info.replace(/\n/g, ' | '));
    updateNativeStatus('networkStatus', conn ? (conn.effectiveType || 'متصل') : (isOnline ? 'متصل' : 'غير متصل'));
}

// ═══════════════════════════════════════════════════════════
// 18. Vibration
// ═══════════════════════════════════════════════════════════


// ═══════════════════════════════════════════════════════════
// 19. Wake Lock
// ═══════════════════════════════════════════════════════════

async function requestWakeLock() {
    if (!('wakeLock' in navigator)) {
        showToast('\u{274C} Wake Lock غير مدعوم');
        updateNativeStatus('wakeStatus', 'غير مدعوم');
        return;
    }
    try {
        wakeLock = await navigator.wakeLock.request('screen');
        showToast('\u{1F512} الشاشة ستبقى نشطة');
        updateNativeStatus('wakeStatus', 'مفعل');
        wakeLock.addEventListener('release', () => {
            updateNativeStatus('wakeStatus', 'مطلق');
            wakeLock = null;
        });
    } catch (err) {
        showToast(`\u{274C} خطأ في Wake Lock: ${err.message || ''}`);
        updateNativeStatus('wakeStatus', 'خطأ');
    }
}

// ═══════════════════════════════════════════════════════════
// 20. Fullscreen
// ═══════════════════════════════════════════════════════════

function requestFullscreen() {
    const elem = document.documentElement;
    try {
        if (elem.requestFullscreen) elem.requestFullscreen();
        else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
        else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
        else {
            showToast('\u{274C} ملء الشاشة غير مدعوم');
            updateNativeStatus('fullscreenStatus', 'غير مدعوم');
            return;
        }
        showToast('\u{26F6} وضع ملء الشاشة');
        updateNativeStatus('fullscreenStatus', 'مفعل');
    } catch (e) {
        showToast('\u{274C} خطأ في ملء الشاشة');
        updateNativeStatus('fullscreenStatus', 'خطأ');
    }
}

// ═══════════════════════════════════════════════════════════
// 21. Orientation Lock
// ═══════════════════════════════════════════════════════════

function lockOrientation() {
    if (screen.orientation?.lock) {
        screen.orientation.lock('portrait')
            .then(() => {
                showToast('\u{1F504} تم تثبيت الاتجاه العمودي');
                updateNativeStatus('orientationStatus', 'مثبت');
            })
            .catch(() => {
                showToast('\u{274C} لا يمكن تثبيت الاتجاه');
                updateNativeStatus('orientationStatus', 'خطأ');
            });
    } else if (screen.lockOrientation) {
        try {
            screen.lockOrientation('portrait');
            showToast('\u{1F504} تم تثبيت الاتجاه العمودي');
            updateNativeStatus('orientationStatus', 'مثبت');
        } catch (e) {
            showToast('\u{274C} لا يمكن تثبيت الاتجاه');
            updateNativeStatus('orientationStatus', 'خطأ');
        }
    } else {
        showToast('\u{274C} تثبيت الاتجاه غير مدعوم');
        updateNativeStatus('orientationStatus', 'غير مدعوم');
    }
}

// ═══════════════════════════════════════════════════════════
// 22. Push Notifications
// ═══════════════════════════════════════════════════════════


// ═══════════════════════════════════════════════════════════
// 23. Native Output Helper
// ═══════════════════════════════════════════════════════════

function showNativeOutput(text) {
    const output = document.getElementById('nativeOutput');
    if (output) {
        output.textContent = text;
        output.style.display = 'block';
        output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function updateNativeStatus(elementId, text) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = text;
}

// ═══════════════════════════════════════════════════════════
// 24. IndexedDB
// ═══════════════════════════════════════════════════════════

function initIndexedDB() {
    if (!window.indexedDB) {
        console.warn('IndexedDB not supported');
        return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => console.warn('[DB] Open error');
    request.onsuccess = (e) => {
        db = e.target.result;
        console.log('[DB] Ready');
    };
    request.onupgradeneeded = (e) => {
        const database = e.target.result;
        if (!database.objectStoreNames.contains('searches')) {
            database.createObjectStore('searches', { keyPath: 'id', autoIncrement: true });
        }
        if (!database.objectStoreNames.contains('favorites')) {
            database.createObjectStore('favorites', { keyPath: 'id', autoIncrement: true });
        }
    };
}





// ═══════════════════════════════════════════════════════════
// 25. PWA Install
// ═══════════════════════════════════════════════════════════

function initInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        if (!installDismissed && !localStorage.getItem(INSTALL_DISMISSED_KEY)) {
            setTimeout(() => {
                const banner = document.getElementById('installBanner');
                if (banner) banner.classList.add('show');
            }, 3000);
        }
    });
    if (window.matchMedia('(display-mode: standalone)').matches) {
        installDismissed = true;
        localStorage.setItem(INSTALL_DISMISSED_KEY, 'true');
    }
}

function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(choice => {
            if (choice.outcome === 'accepted') {
                showToast('\u{2705} تم تثبيت التطبيق بنجاح');
                dismissInstall();
            } else {
                showToast('\u{274C} تم إلغاء التثبيت');
            }
            deferredPrompt = null;
        });
    } else {
        showToast('\u{1F4F2} أضف الصفحة إلى الشاشة الرئيسية من قائمة المتصفح');
    }
    closePwaSheet();
}

function dismissInstall() {
    installDismissed = true;
    localStorage.setItem(INSTALL_DISMISSED_KEY, 'true');
    const banner = document.getElementById('installBanner');
    if (banner) banner.classList.remove('show');
}

function showPwaSheet() {
    document.getElementById('pwaOverlay')?.classList.add('show');
    document.getElementById('pwaSheet')?.classList.add('show');
}

function closePwaSheet() {
    document.getElementById('pwaOverlay')?.classList.remove('show');
    document.getElementById('pwaSheet')?.classList.remove('show');
}

// ═══════════════════════════════════════════════════════════
// 26. Badging API
// ═══════════════════════════════════════════════════════════

function initBadging() {
    if ('setAppBadge' in navigator) {
        try { navigator.setAppBadge(0); } catch (e) { /* silent */ }
    }
}

// ═══════════════════════════════════════════════════════════
// 27. Offline Detection
// ═══════════════════════════════════════════════════════════

function initOfflineDetection() {
    const indicator = document.getElementById('offlineIndicator');
    if (!indicator) return;
    function updateStatus() {
        if (navigator.onLine) {
            indicator.classList.remove('show');
        } else {
            indicator.classList.add('show');
            showToast('\u{26A0} أنت غير متصل بالإنترنت');
        }
    }
    window.addEventListener('online', () => {
        updateStatus();
        showToast('\u{2705} تم استعادة الاتصال');
    });
    window.addEventListener('offline', updateStatus);
    updateStatus();
}

// ═══════════════════════════════════════════════════════════
// 28. Scroll Effects
// ═══════════════════════════════════════════════════════════

function initScrollEffects() {
    const header = document.getElementById('headerMain');
    const backToTop = document.getElementById('backToTop');
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                if (header) header.classList.toggle('scrolled', scrollY > 10);
                if (backToTop) backToTop.classList.toggle('show', scrollY > 400);
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

// ═══════════════════════════════════════════════════════════
// 29. Ripple Effect
// ═══════════════════════════════════════════════════════════

function initRippleEffect() {
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.icon-btn, .source-btn, .result-btn, .dictionary-search-btn, .global-search-btn, .alphabet-btn, .dictionary-card, .external-source-card, .native-btn, .native-feature-chip');
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const size = Math.max(rect.width, rect.height);
        ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px;`;
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
    });
}

// ═══════════════════════════════════════════════════════════
// 30. Keyboard Shortcuts
// ═══════════════════════════════════════════════════════════

function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.getElementById('globalSearchInput');
            if (searchInput) { searchInput.focus(); searchInput.select(); }
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            showPage('dictionaries');
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
            e.preventDefault();
            showPage('home');
        }
        if (e.key === 'Escape') {
            closeModal();
            stopQRScanner();
            closePwaSheet();
        }
    });
    document.getElementById('detailModal')?.addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
}

// ═══════════════════════════════════════════════════════════
// 31. Theme
// ═══════════════════════════════════════════════════════════

function toggleTheme() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    showToast(newTheme === 'dark' ? '\u{1F319} تم تفعيل الوضع الليلي' : '\u{2600}\u{FE0F} تم تفعيل الوضع النهاري');
}

function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0f172a' : '#0d7377');
    const msTile = document.querySelector('meta[name="msapplication-TileColor"]');
    if (msTile) msTile.setAttribute('content', theme === 'dark' ? '#0f172a' : '#0d7377');
}

// ═══════════════════════════════════════════════════════════
// 32. Toast
// ═══════════════════════════════════════════════════════════

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toastText');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('show');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 3500);
}

// ═══════════════════════════════════════════════════════════
// 33. Utilities
// ═══════════════════════════════════════════════════════════

function escapeHtml(text) {
    if (text === null || text === undefined || text === '') return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// توحيد الحروف العربية للبحث: أ/إ/آ -> ا ، ى -> ي ، ة -> ه ، وحذف التشكيل
function normalizeArabic(text) {
    return String(text === null || text === undefined ? '' : text)
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه');
}

// فتح مصدر بحث دون تمرير نص المستخدم داخل onclick
function openSearchSource(key) {
    const s = SEARCH_SOURCES.find(x => x.key === key);
    const q = lastQuery || getQuery();
    if (s && q) openInNewTab(s.url(q));
}

// نسخ عنصر من سجل QR بالفهرس بدل تمرير محتواه داخل onclick
function copyQRHistoryItem(idx) {
    try {
        const history = JSON.parse(localStorage.getItem(QR_HISTORY_KEY) || '[]');
        if (history[idx]) copyToClipboard(history[idx].data);
    } catch (e) { /* silent */ }
}

// ═══════════════════════════════════════════════════════════
// 34. Console Signature
// ═══════════════════════════════════════════════════════════

function printConsoleSignature() {
    console.log('%c\u{2695}\u{FE0F} ' + APP_NAME + ' v' + APP_VERSION, 'font-size:24px;font-weight:bold;color:#0d7377');
    console.log('%cمحرك البحث الطبي العالمي - مع ميزات أصلية للجوال', 'font-size:14px;color:#4a5568');
    console.log('%c\u{1F468}\u{200D}\u{1F52C} Dr. Salah Al-Ahdal', 'font-size:12px;color:#d4af37');
    console.log('%c\u{1F4E7} salahalahdal43@gmail.com | \u{1F4DE} 711129611 | \u{1F1FE}\u{1F1EA} الجمهورية اليمنية', 'font-size:11px;color:#64748b');
    console.log('%c\u{2705} app.js v4.0.2 - QR Scanner: ZXing + BarcodeDetector', 'font-size:12px;color:#43a047');
}

// ═══════════════════════════════════════════════════════════
// 35. Module Exports
// ═══════════════════════════════════════════════════════════

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        APP_NAME, APP_VERSION, SEARCH_SOURCES, MEDICAL_DB,
        showPage, showDictionary, performGlobalSearch,
        toggleTheme, showToast, escapeHtml
    };
}


// ===== MS103: بحث محلي في القواميس + إتاحة لوحة المفاتيح =====
(function () {
    const _origSearch = performGlobalSearch;
    window.performGlobalSearch = function () {
        _origSearch();
        const input = document.getElementById('globalSearchInput');
        const content = document.getElementById('externalResultsContent');
        const q = input ? input.value.trim() : '';
        if (!q || !content) return;
        const nq = normalizeArabic(q);
        const hits = [];
        Object.entries(MEDICAL_DB).forEach(([type, dict]) => {
            dict.data.forEach(item => {
                const hay = normalizeArabic(Object.entries(item).filter(e => e[0] !== 'id').map(e => e[1]).join(' '));
                if (hay.includes(nq)) hits.push({ type, dict, item });
            });
        });
        if (!hits.length) return;
        const cards = hits.slice(0, 8).map(h =>
            `<div class="external-source-card" onclick="showItemDetail('${h.type}', ${h.item.id})">` +
            `<div class="external-source-icon" style="background:var(--primary-light)">${h.dict.icon}</div>` +
            `<div class="external-source-info"><div class="external-source-name">${escapeHtml(h.item.name)}</div>` +
            `<div class="external-source-desc">${escapeHtml(h.item.nameEn)} · ${escapeHtml(h.dict.name)}</div></div></div>`
        ).join('');
        content.insertAdjacentHTML('afterbegin',
            `<div style="font-weight:800;margin-bottom:10px;color:var(--primary)">\u{1F4DA} نتائج في القواميس (${hits.length})</div>${cards}` +
            `<div style="font-weight:800;margin:16px 0 10px;color:var(--primary)">\u{1F310} المصادر العالمية</div>`);
    };
})();

document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target;
    if (el && el.getAttribute && el.getAttribute('role') === 'button' && el.tagName !== 'BUTTON') {
        e.preventDefault();
        el.click();
    }
});


// ═══════════════════════════════════════════════════════════
// Clinical Calculators v3 — تصميم أزرار + نافذة منبثقة
// ═══════════════════════════════════════════════════════════
function initClinicalCalculators() {
    if (document.getElementById('clinicalCalcPanel')) return;
    const anchor = document.querySelector('.native-panel');
    if (!anchor || !anchor.parentNode) return;

    const CALCS = [
        { id: 'gfr', icon: '\u{1F9EA}', shortName: 'تصفية الكرياتينين', 
          title: 'تصفية الكرياتينين (Cockcroft-Gault)', 
          fields: [ {id:'sex',label:'الجنس',type:'select',options:[['m','ذكر'],['f','أنثى']]}, {id:'age',label:'العمر (سنة)',type:'number'}, {id:'w',label:'الوزن (كغ)',type:'number'}, {id:'scr',label:'كرياتينين المصل',type:'number'}, {id:'unit',label:'الوحدة',type:'select',options:[['mg','mg/dL'],['umol','µmol/L']]} ],
          run: (v) => {
              let r;
              if (v.unit === 'mg') r = (140 - v.age) * v.w * (v.sex === 'f' ? 0.85 : 1) / (72 * v.scr);
              else r = (140 - v.age) * v.w * (v.sex === 'f' ? 1.04 : 1.23) / v.scr;
              return `التصفية المقدّرة: ${Number(r.toFixed(0))} مل/دقيقة\n\nتنبيه: تقدير تقريبي، راجع الطبيب.`;
          }
        },
        { id: 'bmi', icon: '\u{2696}\u{FE0F}', shortName: 'مؤشر كتلة الجسم', 
          title: 'مؤشر كتلة الجسم ومساحة السطح', 
          fields: [ {id:'h',label:'الطول (سم)',type:'number'}, {id:'w',label:'الوزن (كغ)',type:'number'} ],
          run: (v) => {
              const bmi = v.w / Math.pow(v.h / 100, 2);
              const bsa = Math.sqrt(v.h * v.w / 3600);
              const cat = bmi < 18.5 ? 'نحافة' : bmi < 25 ? 'وزن طبيعي' : bmi < 30 ? 'وزن زائد' : 'سمنة';
              const _r = (n, d) => Number(n.toFixed(d));
              const lowW = 18.5 * Math.pow(v.h / 100, 2);
              const highW = 24.9 * Math.pow(v.h / 100, 2);
              const rangeNote = v.w > highW ? 'وزنك أعلى من النطاق الصحي بحوالي ' + _r(v.w - highW, 1) + ' كغ.' : v.w < lowW ? 'وزنك أقل من النطاق الصحي بحوالي ' + _r(lowW - v.w, 1) + ' كغ.' : 'وزنك ضمن النطاق الصحي.';
              return `مؤشر كتلة الجسم: ${Number(bmi.toFixed(1))} (${cat})\nمساحة السطح: ${Number(bsa.toFixed(2))} م²\nالنطاق الصحي للوزن عند هذا الطول (BMI 18.5–24.9): ${_r(lowW, 1)} – ${_r(highW, 1)} كغ\n${rangeNote}\n\nتقدير تقريبي للبالغين فقط، ولا يصلح للحوامل أو الرياضيين ذوي الكتلة العضلية العالية.`;
          }
        },
        { id: 'iv', icon: '\u{1F4A7}', shortName: 'معدل التسريب', 
          title: 'معدل التسريب الوريدي', 
          fields: [ {id:'vol',label:'الحجم (مل)',type:'number'}, {id:'hrs',label:'المدة (ساعات)',type:'number'}, {id:'df',label:'معامل القطرة',type:'select',options:[['10','10'],['15','15'],['20','20'],['60','60']]} ],
          run: (v) => {
              const df = Number(v.df);
              return `المعدل: ${Number((v.vol/v.hrs).toFixed(1))} مل/ساعة\nالقطرات: ${Math.round(v.vol*df/(v.hrs*60))} قطرة/دقيقة\n\nتحقق من معامل القطرة.`;
          }
        },
        { id: 'conv', icon: '\u{1F501}', shortName: 'تحويل الوحدات', 
          title: 'تحويل وحدات التحاليل', 
          fields: [
              {id:'test',label:'التحليل',type:'select',options:[['glu','سكر الدم'],['cr','الكرياتينين'],['chol','الكوليسترول']]},
              {id:'dir',label:'الاتجاه',type:'select',options:[
                  ['si','من التقليدي \u2066(mg/dL)\u2069 إلى الدولي \u2066(mmol/L)\u2069'],
                  ['cv','من الدولي \u2066(mmol/L)\u2069 إلى التقليدي \u2066(mg/dL)\u2069']
              ]},
              {id:'val',label:'القيمة',type:'number'}
          ],
          run: (v) => {
              const C = {
                  glu:{f:18.016, mul:false, cv:'mg/dL', si:'mmol/L'},
                  cr:{f:88.4, mul:true, cv:'mg/dL', si:'µmol/L'},
                  chol:{f:38.67, mul:false, cv:'mg/dL', si:'mmol/L'}
              };
              const c = C[v.test]; let res, inUnit, outUnit;
              if (v.dir === 'si') {
                  res = c.mul ? v.val * c.f : v.val / c.f;
                  inUnit = c.cv;
                  outUnit = c.si;
              } else {
                  res = c.mul ? v.val / c.f : v.val * c.f;
                  inUnit = c.si;
                  outUnit = c.cv;
              }
              const RG = {glu:{cv:[20,1000],si:[1,55]}, cr:{cv:[0.2,25],si:[15,2200]}, chol:{cv:[50,1000],si:[1.3,26]}};
              const inKey = v.dir === 'si' ? 'cv' : 'si';
              const otKey = inKey === 'cv' ? 'si' : 'cv';
              const inR = RG[v.test][inKey], otR = RG[v.test][otKey];
              const okIn = v.val >= inR[0] && v.val <= inR[1];
              const okOt = v.val >= otR[0] && v.val <= otR[1];
              let warn = '';
              if (!okIn) {
                  if (okOt) {
                      let alt, altUnit;
                      if (otKey === 'cv') { alt = c.mul ? v.val * c.f : v.val / c.f; altUnit = c.si; }
                      else { alt = c.mul ? v.val / c.f : v.val * c.f; altUnit = c.cv; }
                      warn = '⚠️ القيمة غير معتادة بوحدة ' + c[inKey] + ' ويبدو أن الاتجاه معكوس. إن كانت القيمة بوحدة ' + c[otKey] + ' فالناتج الصحيح: ' + Number(alt.toFixed(2)) + ' ' + altUnit + '\n\n';
                  } else {
                      warn = '⚠️ القيمة أو النتيجة خارج المعقول، تأكد من القيمة والاتجاه.\n\n';
                  }
              }
              return `${warn}النتيجة: ${Number(res.toFixed(2))} ${outUnit}\n\nالمعادلة: تحويل من ${inUnit} إلى ${outUnit}\n\nقارن بالمدى المرجعي لمختبرك.`;
          }
        },
        { id: 'edd', icon: '\u{1F930}', shortName: 'تاريخ الولادة', 
          title: 'تاريخ الولادة المتوقع (نيجل)', 
          fields: [ {id:'lmp',label:'أول يوم لآخر دورة',type:'date'} ],
          run: (v) => {
              const p = v.lmp.split('-').map(Number);
              const lmp = Date.UTC(p[0], p[1] - 1, p[2]);
              const e = new Date(lmp + 280 * 86400000);
              const pad = (x) => String(x).padStart(2, '0');
              return `تاريخ الولادة: ${pad(e.getUTCDate())}/${pad(e.getUTCMonth()+1)}/${e.getUTCFullYear()}\n\nقاعدة 280 يوماً.`;
          }
        }
    ];

    const panel = document.createElement('div');
    panel.className = 'native-panel active';
    panel.id = 'clinicalCalcPanel';

    const title = document.createElement('div');
    title.className = 'native-panel-title';
    title.textContent = '\u{1F9EE} حاسبات سريرية';
    panel.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'native-grid';

    CALCS.forEach(c => {
        const btn = document.createElement('button');
        btn.className = 'native-btn';
        btn.innerHTML = `<span class="native-icon">${c.icon}</span><span class="native-label">${c.shortName}</span><span class="native-status">احسب</span>`;
        btn.onclick = () => openCalcModal(c);
        grid.appendChild(btn);
    });
    panel.appendChild(grid);
    anchor.parentNode.insertBefore(panel, anchor);

    // إضافة المودال (النافذة المنبثقة) إلى الصفحة
    if (!document.getElementById('calcModalOverlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'calcModalOverlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:10005;display:none;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(3px);';
        
        const content = document.createElement('div');
        content.id = 'calcModalContent';
        content.style.cssText = 'background:var(--bg);color:var(--text);width:100%;max-width:500px;border-radius:16px;padding:20px;max-height:90vh;overflow-y:auto;position:relative;box-shadow:0 10px 30px rgba(0,0,0,0.5);border:1px solid var(--border);';
        
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '✕';
        closeBtn.style.cssText = 'position:absolute;top:15px;left:15px;background:transparent;border:none;color:var(--text);font-size:20px;cursor:pointer;';
        closeBtn.onclick = () => overlay.style.display = 'none';
        
        content.appendChild(closeBtn);
        
        const body = document.createElement('div');
        body.id = 'calcModalBody';
        content.appendChild(body);
        
        overlay.appendChild(content);
        document.body.appendChild(overlay);
    }
}

function openCalcModal(c) {
    const overlay = document.getElementById('calcModalOverlay');
    const body = document.getElementById('calcModalBody');
    if (!overlay || !body) return;

    body.innerHTML = `<h2 style="font-family:var(--font-display);font-size:20px;margin-bottom:16px;color:var(--primary);">${c.title}</h2>`;
    
    const inputs = {};
    c.fields.forEach(f => {
        const wrapper = document.createElement('div');
        wrapper.style.marginBottom = '12px';
        
        const lab = document.createElement('label');
        lab.textContent = f.label;
        lab.style.cssText = 'display:block;font-size:14px;font-weight:bold;margin-bottom:6px;color:var(--text-secondary);';
        wrapper.appendChild(lab);

        let inp;
        if (f.type === 'select') {
            inp = document.createElement('select');
            f.options.forEach(o => {
                const op = document.createElement('option');
                op.value = o[0]; op.textContent = o[1];
                inp.appendChild(op);
            });
        } else {
            inp = document.createElement('input');
            inp.type = f.type;
            if (f.type === 'number') inp.inputMode = 'decimal';
        }
        inp.style.cssText = 'width:100%;padding:12px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-family:inherit;font-size:16px;';
        inputs[f.id] = inp;
        wrapper.appendChild(inp);
        body.appendChild(wrapper);
    });

    const calcBtn = document.createElement('button');
    calcBtn.textContent = 'احسب النتيجة';
    calcBtn.style.cssText = 'width:100%;padding:14px;border-radius:10px;background:var(--primary);color:#fff;border:none;font-size:16px;font-weight:bold;margin-top:10px;cursor:pointer;';
    
    const resultBox = document.createElement('div');
    resultBox.style.cssText = 'margin-top:16px;padding:16px;border-radius:10px;background:rgba(13,115,119,0.1);border:1px solid rgba(13,115,119,0.3);color:var(--text);font-size:15px;line-height:1.6;white-space:pre-line;display:none;';

    calcBtn.onclick = () => {
        try {
            const v = {};
            c.fields.forEach(f => {
                const raw = inputs[f.id].value;
                if (f.type === 'number') {
                    v[f.id] = Number(String(raw).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.'));
                    if (isNaN(v[f.id])) throw new Error('أدخل أرقاماً صحيحة');
                } else {
                    v[f.id] = raw;
                    if (f.type === 'date' && !raw) throw new Error('اختر التاريخ');
                }
            });
            resultBox.style.color = 'var(--text)';
            resultBox.style.borderColor = 'rgba(13,115,119,0.3)';
            resultBox.textContent = c.run(v);
        } catch (e) {
            resultBox.style.color = '#e57373';
            resultBox.style.borderColor = '#e57373';
            resultBox.textContent = '⚠️ ' + e.message;
        }
        resultBox.style.display = 'block';
    };

    body.appendChild(calcBtn);
    body.appendChild(resultBox);
    overlay.style.display = 'flex';
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initClinicalCalculators);
} else {
    initClinicalCalculators();
}

const ADV_DISCLAIMER = '⚠️ أداة دعم قرار سريري فقط، ولا تغني عن الحكم الطبي. تحقق من النتائج قبل أي قرار علاجي.';

function advNum(label, raw, min, max, integer) {
    if (raw === '' || raw === null || raw === undefined) throw new Error('أدخل قيمة: ' + label);
    const n = Number(raw);
    if (!Number.isFinite(n)) throw new Error('قيمة غير صالحة: ' + label);
    if (integer && !Number.isInteger(n)) throw new Error('يجب أن تكون القيمة عدداً صحيحاً: ' + label);
    if (n < min || n > max) throw new Error(label + ' خارج النطاق المعقول (' + min + '–' + max + ')');
    return n;
}

function advChoice(label, raw, allowed) {
    if (raw === '' || raw === null || raw === undefined || !allowed.includes(String(raw))) {
        throw new Error('اختر قيمة: ' + label);
    }
    return String(raw);
}

function advNEWS2(v) {
    const rr = advNum('معدل التنفس', v.rr, 1, 80, true);
    const spo2 = advNum('تشبع الأكسجين SpO2', v.spo2, 50, 100, true);
    const scale = advChoice('مقياس SpO2', v.scale, ['1', '2']);
    const onO2 = advChoice('أكسجين إضافي', v.onO2, ['true', 'false']) === 'true';
    const sbp = advNum('الضغط الانقباضي', v.sbp, 30, 300, true);
    const pulse = advNum('النبض', v.pulse, 10, 300, true);
    const cons = advChoice('مستوى الوعي', v.consciousness, ['A', 'C', 'V', 'P', 'U']);
    const temp = Math.round(advNum('الحرارة (°م)', v.temp, 25, 45) * 10) / 10;

    const p = {};
    p.rr = rr <= 8 ? 3 : rr <= 11 ? 1 : rr <= 20 ? 0 : rr <= 24 ? 2 : 3;
    if (scale === '1') {
        p.spo2 = spo2 <= 91 ? 3 : spo2 <= 93 ? 2 : spo2 <= 95 ? 1 : 0;
    } else if (spo2 <= 83) p.spo2 = 3;
    else if (spo2 <= 85) p.spo2 = 2;
    else if (spo2 <= 87) p.spo2 = 1;
    else if (spo2 <= 92) p.spo2 = 0;
    else if (!onO2) p.spo2 = 0;
    else p.spo2 = spo2 <= 94 ? 1 : spo2 <= 96 ? 2 : 3;
    p.o2 = onO2 ? 2 : 0;
    p.sbp = sbp <= 90 ? 3 : sbp <= 100 ? 2 : sbp <= 110 ? 1 : sbp <= 219 ? 0 : 3;
    p.pulse = pulse <= 40 ? 3 : pulse <= 50 ? 1 : pulse <= 90 ? 0 : pulse <= 110 ? 1 : pulse <= 130 ? 2 : 3;
    p.cons = cons === 'A' ? 0 : 3;
    p.temp = temp <= 35.0 ? 3 : temp <= 36.0 ? 1 : temp <= 38.0 ? 0 : temp <= 39.0 ? 1 : 2;

    const score = Object.values(p).reduce((a, b) => a + b, 0);
    const anyThree = Object.values(p).some(x => x === 3);

    let risk, resp;
    if (score >= 7) { risk = 'مرتفعة'; resp = 'استجابة طارئة: مراقبة مستمرة وتقييم عاجل من فريق ذي كفاءة في الرعاية الحرجة.'; }
    else if (score >= 5) { risk = 'متوسطة'; resp = 'استجابة عاجلة: مراجعة عاجلة من طبيب مختص بالحالات الحادة وفكّر بالتصعيد.'; }
    else if (anyThree) { risk = 'منخفضة–متوسطة'; resp = 'معيار منفرد بدرجة 3: مراجعة سريرية عاجلة في الجناح.'; }
    else if (score >= 1) { risk = 'منخفضة'; resp = 'أبلغ الممرض المسؤول وقيّم الحاجة لزيادة وتيرة المراقبة.'; }
    else { risk = 'منخفضة'; resp = 'استمر بالمراقبة الروتينية حسب سياسة المؤسسة.'; }

    const lines = ['النتيجة: ' + score + '/20', 'الخطورة: ' + risk, resp];
    if (scale === '2') lines.push('ملاحظة: المقياس 2 يُستخدم فقط بتوجيه طبيب لمن هدفه 88–92% (مثل احتباس CO₂).');
    return { score: score, risk: risk, anyThree: anyThree, lines: lines };
}

function advGCS(v) {
    const e = advNum('فتح العين', v.e, 1, 4, true);
    const vb = advNum('الاستجابة اللفظية', v.v, 1, 5, true);
    const m = advNum('الاستجابة الحركية', v.m, 1, 6, true);
    const score = e + vb + m;
    const sev = score >= 13 ? 'خفيف' : score >= 9 ? 'متوسط' : 'شديد';
    return { score: score, lines: ['المجموع: ' + score + '/15 (E' + e + ' V' + vb + ' M' + m + ')', 'التصنيف: ' + sev] };
}

function advCURB65(v) {
    const conf = advChoice('تشوش ذهني جديد', v.confusion, ['true', 'false']) === 'true';
    const unit = advChoice('وحدة اليوريا', v.ureaUnit, ['mmol', 'bun']);
    const urea = advNum('اليوريا', v.urea, 0, 500);
    const rr = advNum('معدل التنفس', v.rr, 1, 80, true);
    const sbp = advNum('الضغط الانقباضي', v.sbp, 30, 300, true);
    const dbp = advNum('الضغط الانبساطي', v.dbp, 10, 200, true);
    const age = advNum('العمر', v.age, 0, 120, true);
    const ureaHigh = unit === 'mmol' ? urea > 7 : urea > 19;
    let s = 0;
    if (conf) s++; if (ureaHigh) s++; if (rr >= 30) s++; if (sbp < 90 || dbp <= 60) s++; if (age >= 65) s++;
    let risk, sug;
    if (s <= 1) { risk = 'منخفضة'; sug = 'شدة منخفضة: العلاج المنزلي مناسب غالباً حسب الحكم السريري.'; }
    else if (s === 2) { risk = 'متوسطة'; sug = 'شدة متوسطة: فكّر بالعلاج تحت إشراف المستشفى.'; }
    else { risk = 'مرتفعة'; sug = 'شدة عالية: تنويم عاجل' + (s >= 4 ? ' وفكّر بتقييم العناية المركزة.' : '.'); }
    return { score: s, risk: risk, lines: ['النتيجة: ' + s + '/5', 'الخطورة: ' + risk, sug, 'الحكم السريري والأمراض المصاحبة والأكسجة والعوامل الاجتماعية تؤخذ بالحسبان أيضاً.'] };
}

function advCHA2DS2(v) {
    const age = advNum('العمر', v.age, 0, 120, true);
    const sex = advChoice('الجنس', v.sex, ['male', 'female']);
    let va = 0;
    if (v.chf) va++; if (v.htn) va++;
    if (age >= 75) va += 2; else if (age >= 65) va++;
    if (v.dm) va++; if (v.stroke) va += 2; if (v.vasc) va++;
    const s = va + (sex === 'female' ? 1 : 0);
    const male = sex === 'male';
    let rec;
    if (s >= (male ? 2 : 3)) rec = 'يُوصى بمضادات التخثر الفموية (ESC 2020) بعد تقييم خطر النزف.';
    else if (s === (male ? 1 : 2)) rec = 'يُنظر في مضادات التخثر الفموية (ESC 2020).';
    else rec = 'خطورة منخفضة: لا يُشار عادةً لمضادات التخثر (ESC 2020).';
    return { score: s, va: va, lines: ['CHA₂DS₂-VASc: ' + s + '/9', rec, 'CHA₂DS₂-VA (بدون الجنس، ESC 2024): ' + va + '/8'] };
}

function advHASBLED(v) {
    const age = advNum('العمر', v.age, 0, 120, true);
    let s = 0;
    ['htn', 'renal', 'liver', 'stroke', 'bleeding', 'labileINR', 'drugs', 'alcohol'].forEach(function (k) { if (v[k]) s++; });
    if (age > 65) s++;
    const risk = s >= 3 ? 'مرتفعة' : s === 2 ? 'متوسطة' : 'منخفضة';
    const lines = ['النتيجة: ' + s + '/9', 'الخطورة: ' + risk];
    if (s >= 3) lines.push('تستدعي متابعة أدق وتصحيح العوامل القابلة للتعديل؛ وليست بذاتها سبباً لمنع مضادات التخثر.');
    return { score: s, risk: risk, lines: lines };
}

function advHEART(v) {
    const h = advNum('التاريخ المرضي', v.history, 0, 2, true);
    const ecg = advNum('تخطيط القلب', v.ecg, 0, 2, true);
    const age = advNum('العمر', v.age, 0, 120, true);
    const rf = advNum('عدد عوامل الخطورة', v.riskFactors, 0, 6, true);
    const trop = advNum('التروبونين (أضعاف الحد الأعلى الطبيعي)', v.troponin, 0, 100000);
    const ath = !!v.atherosclerosis;
    let s = h + ecg;
    s += age >= 65 ? 2 : age >= 45 ? 1 : 0;
    s += (ath || rf >= 3) ? 2 : rf >= 1 ? 1 : 0;
    s += trop > 3 ? 2 : trop > 1 ? 1 : 0;
    let risk, note;
    if (s <= 3) { risk = 'منخفضة'; note = 'خطر MACE خلال 6 أسابيع نحو 1–2% في دراسات التحقق؛ يمكن التفكير بالخروج المبكر حسب المسار المحلي.'; }
    else if (s <= 6) { risk = 'متوسطة'; note = 'خطر نحو 12–17% في دراسات التحقق؛ مراقبة وفحوص إضافية.'; }
    else { risk = 'مرتفعة'; note = 'خطر نحو 50% فأكثر في دراسات التحقق؛ تنويم/استراتيجية تدخلية مبكرة حسب المسار المحلي.'; }
    return { score: s, risk: risk, lines: ['النتيجة: ' + s + '/10', 'الخطورة: ' + risk, note] };
}



// ═══════════════════════════════════════════════════════════
// Barcode Handling: بحث ذكي عن الباركود (بدون بيانات وهمية)
// ═══════════════════════════════════════════════════════════
// فهرس الباركود: رقم الباركود => id العنصر في قاموس الأدوية (pharmacology)
// أضف أرقامك هنا، مثال:  '6291234567890': 13   // باراسيتامول
// ويمكن بدلًا من ذلك إضافة الحقل barcode: ['...'] داخل العنصر نفسه.
const BARCODE_INDEX = {};

function _bcNorm(c) { return String(c == null ? '' : c).trim().replace(/^0+/, ''); }

function findDrugByBarcode(barcode) {
    const dict = MEDICAL_DB.pharmacology;
    const code = _bcNorm(barcode);
    if (!dict || !code) return null;
    for (const k of Object.keys(BARCODE_INDEX)) {
        if (_bcNorm(k) === code) {
            const hit = dict.data.find(i => i.id === BARCODE_INDEX[k]);
            if (hit) return hit;
        }
    }
    return dict.data.find(item => {
        const b = item.barcode;
        if (!b) return false;
        return (Array.isArray(b) ? b : [b]).some(x => _bcNorm(x) === code);
    }) || null;
}

// نافذة نتيجة لباركود غير موجود محليًا (زر Google بنقرة المستخدم فلا يحجبه المتصفح)
function showBarcodeResult(code, format) {
    const modalBody = document.getElementById('modalBody');
    const modal = document.getElementById('detailModal');
    if (!modalBody || !modal) { openInNewTab('https://www.google.com/search?q=' + encodeURIComponent(code)); return; }
    const fmt = String(format || 'BARCODE').toUpperCase().replace(/_/g, '-');
    modalBody.innerHTML =
        '<div style="text-align:center;margin-bottom:16px">' +
        '<div style="font-size:44px;margin-bottom:6px">\u{1F4E6}</div>' +
        '<h2 style="font-family:var(--font-display);font-size:22px;color:var(--text);margin:8px 0">تمت قراءة الباركود</h2>' +
        '<div dir="ltr" style="font-size:22px;font-weight:800;letter-spacing:1px;word-break:break-all;color:var(--primary)">' + escapeHtml(code) + '</div>' +
        '<div style="font-size:12px;color:var(--text-tertiary);margin-top:4px">' + escapeHtml(fmt) + '</div></div>' +
        '<p style="text-align:center;color:var(--text-secondary);line-height:1.8">لم يُعثر على هذا الباركود في القواميس المحلية.</p>' +
        '<div style="text-align:center;margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
        '<button class="result-btn google" data-code="' + escapeHtml(code) + '" onclick="openInNewTab(\'https://www.google.com/search?q=\' + encodeURIComponent(this.dataset.code))">\u{1F50D} بحث في Google</button>' +
        '<button class="result-btn" data-code="' + escapeHtml(code) + '" onclick="copyToClipboard(this.dataset.code)">\u{1F4CB} نسخ الرقم</button>' +
        '<button class="result-btn" onclick="closeModal()">\u{2715} إغلاق</button></div>';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

const originalHandleQRResult = handleQRResult;
window.handleQRResult = function (data, format) {
    const code = String(data == null ? '' : data).trim();
    // QR / روابط / نصوص: السلوك الأصلي (سجل + منع تكرار + تأكيد فتح الرابط)
    if (!/^\d{8,14}$/.test(code)) return originalHandleQRResult(data, format);

    // باركود منتج
    if (_lastQR.d === code && Date.now() - _lastQR.t < 3000) return;
    _lastQR = { d: code, t: Date.now() };
    stopQRScanner();
    if (navigator.vibrate) navigator.vibrate([50, 30, 100]);
    saveQRHistory(code, format);

    const drug = findDrugByBarcode(code);
    if (drug) {
        showToast('\u{2705} ' + drug.name);
        showItemDetail('pharmacology', drug.id);
    } else {
        showBarcodeResult(code, format);
    }
};


// ═══════════════════════════════════════════════════════════
// Feedback System: شاركنا التطوير
// ═══════════════════════════════════════════════════════════
function openFeedbackModal() {
    // التحقق من وجود النافذة أو إنشائها
    let overlay = document.getElementById('feedbackOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'feedbackOverlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:10006;display:none;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(3px);';
        
        const content = document.createElement('div');
        content.style.cssText = 'background:var(--bg);color:var(--text);width:100%;max-width:500px;border-radius:16px;padding:20px;position:relative;box-shadow:0 10px 30px rgba(0,0,0,0.5);border:1px solid var(--border);';
        
        content.innerHTML = `
            <button id="closeFeedbackBtn" style="position:absolute;top:15px;left:15px;background:transparent;border:none;color:var(--text);font-size:20px;cursor:pointer;">✕</button>
            <h2 style="font-family:var(--font-display);font-size:20px;margin-bottom:16px;color:var(--primary);text-align:center;">💡 شاركنا التطوير</h2>
            <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;text-align:center;">ساعدنا في تحسين التطبيق بملاحظاتك ومقترحاتك.</p>
            <textarea id="feedbackText" placeholder="اكتب ملاحظتك أو اقتراحك هنا..." style="width:100%;height:120px;padding:12px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-family:inherit;font-size:15px;resize:none;margin-bottom:16px;"></textarea>
            <div style="display:flex;gap:10px;">
                <button id="sendWhatsAppBtn" style="flex:1;padding:12px;border-radius:10px;background:#25D366;color:#fff;border:none;font-size:15px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">واتساب 💬</button>
                <button id="sendEmailBtn" style="flex:1;padding:12px;border-radius:10px;background:#ea4335;color:#fff;border:none;font-size:15px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">البريد 📧</button>
            </div>
        `;
        overlay.appendChild(content);
        document.body.appendChild(overlay);

        // ربط الأحداث
        document.getElementById('closeFeedbackBtn').onclick = () => overlay.style.display = 'none';
        
        document.getElementById('sendWhatsAppBtn').onclick = () => {
            const text = document.getElementById('feedbackText').value.trim();
            if (!text) { showToast('⚠️ يرجى كتابة ملاحظتك أولاً'); return; }
            const msg = encodeURIComponent('📝 ملاحظة من مستخدم MedSearch Yemen:\n\n' + text);
            window.open('https://wa.me/967711129611?text=' + msg, '_blank');
            overlay.style.display = 'none';
        };

        document.getElementById('sendEmailBtn').onclick = () => {
            const text = document.getElementById('feedbackText').value.trim();
            if (!text) { showToast('⚠️ يرجى كتابة ملاحظتك أولاً'); return; }
            const subject = encodeURIComponent('ملاحظة من مستخدم MedSearch Yemen');
            const body = encodeURIComponent(text);
            try { navigator.clipboard.writeText(text); } catch (e) {}
            window.location.href = 'mailto:salahalahdal43@gmail.com?subject=' + subject + '&body=' + body;
            showToast('📋 تم نسخ ملاحظتك، الصقها في البريد إن لم تظهر تلقائياً');
            overlay.style.display = 'none';
        };
    }
    overlay.style.display = 'flex';
}


// ═══════════════════════════════════════════════════════════
// Pediatric Dose Calculator (Paracetamol & Ibuprofen)
// مرجع: BNF for Children (BNFc) - يعمل كأداة مساعدة فقط
// ═══════════════════════════════════════════════════════════
function initPediatricDose() {
    const anchor = document.getElementById('clinicalCalcPanel');
    if (!anchor || document.getElementById('pediatricDosePanel')) return;

    // قاعدة بيانات الأدوية (قيم تقريبية من BNFc - يجب مراجعتها سريرياً)
    const DRUGS = {
        paracetamol: {
            name: 'باراسيتامول (Paracetamol)',
            source: 'BNF for Children',
            mgPerKgPerDose: 15,  // للفم
            maxMgPerDose: 1000,
            maxMgPerDay: 4000,
            dosesPerDay: 4,
            concentrations: { syrup120: 120, syrup250: 250 } // mg per 5mL
        },
        ibuprofen: {
            name: 'إيبوبروفين (Ibuprofen)',
            source: 'BNF for Children',
            mgPerKgPerDose: 10,
            maxMgPerDose: 400,
            maxMgPerDay: 1200,
            dosesPerDay: 3,
            concentrations: { syrup100: 100 } // mg per 5mL
        }
    };

    const panel = document.createElement('div');
    panel.className = 'native-panel active';
    panel.id = 'pediatricDosePanel';
    panel.style.marginTop = '20px';
    panel.innerHTML = '<div class="native-panel-title">💊 حاسبة جرعات الأدوية</div>';

    const grid = document.createElement('div');
    grid.className = 'native-grid';

    Object.keys(DRUGS).forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'native-btn';
        btn.innerHTML = `<span class="native-icon">💊</span><span class="native-label">${DRUGS[key].name}</span><span class="native-status">احسب الجرعة</span>`;
        
        btn.onclick = () => {
            const body = document.getElementById('calcModalBody');
            const overlay = document.getElementById('calcModalOverlay');
            if (!body || !overlay) return;
            
            body.innerHTML = `<h2 style="font-family:var(--font-display);font-size:20px;margin-bottom:16px;color:var(--primary);">${DRUGS[key].name}</h2>`;
            
            // وزن الطفل
            const wWrapper = document.createElement('div');
            wWrapper.style.marginBottom = '12px';
            wWrapper.innerHTML = `<label style="display:block;font-size:14px;font-weight:bold;margin-bottom:6px;">وزن الطفل (كغ)</label>`;
            const wInput = document.createElement('input');
            wInput.type = 'number'; wInput.step = '0.1'; wInput.min = '1';
            wInput.style.cssText = 'width:100%;padding:12px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-size:16px;';
            wWrapper.appendChild(wInput);
            body.appendChild(wWrapper);

            // التركيز
            const cWrapper = document.createElement('div');
            cWrapper.style.marginBottom = '12px';
            cWrapper.innerHTML = `<label style="display:block;font-size:14px;font-weight:bold;margin-bottom:6px;">تركيز الشراب (mg/5mL)</label>`;
            const cSelect = document.createElement('select');
            Object.keys(DRUGS[key].concentrations).forEach(conc => {
                const op = document.createElement('option');
                op.value = DRUGS[key].concentrations[conc];
                op.textContent = `${DRUGS[key].concentrations[conc]} mg/5mL`;
                cSelect.appendChild(op);
            });
            cSelect.style.cssText = 'width:100%;padding:12px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-size:16px;';
            cWrapper.appendChild(cSelect);
            body.appendChild(cWrapper);

            // زر الحساب
            const calcBtn = document.createElement('button');
            calcBtn.textContent = 'احسب الجرعة';
            calcBtn.style.cssText = 'width:100%;padding:14px;border-radius:10px;background:var(--primary);color:#fff;border:none;font-size:16px;font-weight:bold;cursor:pointer;margin-top:10px;';
            
            const out = document.createElement('div');
            out.style.cssText = 'margin-top:16px;padding:16px;border-radius:10px;background:var(--bg-tertiary);color:var(--text);white-space:pre-line;font-size:15px;display:none;line-height:1.6;';
            
            calcBtn.onclick = () => {
                try {
                    const weight = parseFloat(wInput.value);
                    const conc = parseFloat(cSelect.value);
                    if (!weight || weight < 2 || weight > 150) throw new Error('أدخل وزناً صحيحاً بين 2 و 150 كغ');
                    
                    if (key === 'ibuprofen' && weight < 5) throw new Error('الإيبوبروفين لا يُعطى عادةً دون 3 أشهر أو دون 5 كغ. راجع الطبيب أو المرجع.');
                    let dose = weight * DRUGS[key].mgPerKgPerDose;
                    let warning = '';
                    if (key === 'paracetamol' && weight < 5) warning += '⚠️ وزن أقل من 5 كغ (قد يكون العمر أقل من 3 أشهر): جرعة الباراسيتامول تختلف عادةً، راجع BNFc والطبيب قبل الإعطاء.\n';
                    if (dose > DRUGS[key].maxMgPerDose) {
                        dose = DRUGS[key].maxMgPerDose;
                        warning += '⚠️ تم تحديد الجرعة عند الحد الأقصى المسموح.\n';
                    }
                    
                    const vol = (dose / conc) * 5;
                    const daily = Math.min(dose * DRUGS[key].dosesPerDay, DRUGS[key].maxMgPerDay);
                    
                    out.style.color = 'var(--text)';
                    out.textContent = `الجرعة الواحدة: ${Number(dose.toFixed(1))} ملغ\nالحجم: ${Number(vol.toFixed(1))} مل\nالجرعات اليومية: ${DRUGS[key].dosesPerDay} مرات\nالحد الأقصى اليومي: ${Number(daily.toFixed(1))} ملغ\n${warning}\nالمرجع: ${DRUGS[key].source}\n\n⚠️ تحقق دائماً من الجرعة ونشرة الدواء قبل الإعطاء.`;
                } catch (e) {
                    out.style.color = '#e57373';
                    out.textContent = '⚠️ ' + e.message;
                }
                out.style.display = 'block';
            };
            body.appendChild(calcBtn);
            body.appendChild(out);
            overlay.style.display = 'flex';
        };
        grid.appendChild(btn);
    });

    panel.appendChild(grid);
    anchor.parentNode.insertBefore(panel, anchor.nextSibling);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPediatricDose);
} else {
    initPediatricDose();
}

// ═══════════════════════════════════════════════════════════
// BackButtonNav_v1 — زر الرجوع في الهاتف: إغلاق النافذة ← الرئيسية ← الخروج
// ═══════════════════════════════════════════════════════════
(function () {
    var HOME = 'home';
    var inView = false;
    var modalTracked = false;
    var suppress = false;
    var internal = false;

    function detailEl() { return document.getElementById('detailModal'); }
    function calcEl() { return document.getElementById('calcModalOverlay'); }
    function isDetailOpen() { var e = detailEl(); return !!(e && e.classList.contains('active')); }
    function isCalcOpen() { var e = calcEl(); return !!(e && getComputedStyle(e).display !== 'none'); }
    function qrEl() { return document.getElementById('qrScannerOverlay'); }
    function isQrOpen() { var e = qrEl(); return !!(e && e.classList.contains('active')); }
    function anyOpen() { return isDetailOpen() || isCalcOpen() || isQrOpen(); }

    function closeOverlays() {
        if (isQrOpen() && typeof window.stopQRScanner === 'function') window.stopQRScanner();
        if (isDetailOpen()) {
            if (typeof window.closeModal === 'function') window.closeModal();
            else detailEl().classList.remove('active');
            document.body.style.overflow = '';
        }
        var c = calcEl();
        if (c && isCalcOpen()) {
            if (c.style.display && c.style.display !== 'none') c.style.display = 'none';
            else c.classList.remove('active', 'open', 'show');
        }
    }

    function syncModal() {
        var open = anyOpen();
        if (open && !modalTracked) {
            modalTracked = true;
            history.pushState({ nav: 'modal' }, '');
        } else if (!open && modalTracked) {
            modalTracked = false;
            suppress = true;
            history.back();
        }
    }

    function enterView() {
        if (internal) return;
        if (modalTracked) { inView = true; return; }
        if (!inView) { inView = true; history.pushState({ nav: 'view' }, ''); }
        else history.replaceState({ nav: 'view' }, '');
    }

    function leftToHome() {
        if (internal || !inView) return;
        inView = false;
        if (!modalTracked) { suppress = true; history.back(); }
    }

    var _showPage = window.showPage;
    if (typeof _showPage === 'function') {
        window.showPage = function (page) {
            var r = _showPage.apply(this, arguments);
            if (page === HOME) leftToHome(); else enterView();
            return r;
        };
    }
    var _showDictionary = window.showDictionary;
    if (typeof _showDictionary === 'function') {
        window.showDictionary = function () {
            var r = _showDictionary.apply(this, arguments);
            enterView();
            return r;
        };
    }

    window.addEventListener('popstate', function () {
        // التحقق من وجود القائمة الجانبية المفتوحة
        var menuOverlay = document.getElementById('mainMenuOverlay');
        if (menuOverlay && menuOverlay.style.display === 'flex') {
            menuOverlay.style.display = 'none';
            return;
        }

        if (suppress) { suppress = false; return; }
        if (modalTracked) { modalTracked = false; closeOverlays(); return; }
        if (inView) {
            inView = false; internal = true;
            try { window.showPage(HOME); } finally { internal = false; }
        }
    });

    function setup() {
        history.replaceState({ nav: 'home' }, '');
        var obs = new MutationObserver(syncModal);
        [detailEl(), calcEl(), qrEl()].forEach(function (el) {
            if (el) obs.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
    else setup();
})();


// ═══════════════════════════════════════════════════════════
// ExitModal_v1 — نافذة تأكيد الخروج الأنيقة
// ═══════════════════════════════════════════════════════════
(function () {
    var WINDOW_MS = 2000;
    var armed = false;
    var timer = null;
    var _push = history.pushState.bind(history);

    function navState() { return history.state && history.state.nav; }

    history.pushState = function () {
        if (armed && navState() === 'guard') { clearTimeout(timer); _push({ nav: 'home' }, ''); }
        return _push.apply(history, arguments);
    };

    function showExitModal() {
        let modal = document.getElementById('exitConfirmModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'exitConfirmModal';
            modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:10005;display:none;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px);';
            
            modal.innerHTML = `
                <div style="background:var(--bg-card, #1e293b);width:100%;max-width:340px;border-radius:20px;padding:24px;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,0.5);border:1px solid var(--border);">
                    <div style="font-size:48px;margin-bottom:16px;">🚪</div>
                    <h2 style="font-family:var(--font-display);font-size:22px;color:#fbbf24;margin-bottom:12px;font-weight:800;">هل أنت متأكد من الخروج؟</h2>
                    <p style="color:var(--text-secondary);font-size:15px;margin-bottom:24px;line-height:1.6;">سيتم إغلاق التطبيق، وبياناتك محفوظة على جهازك.</p>
                    <div style="display:flex;gap:12px;">
                        <button id="btnStay" style="flex:1;padding:14px;border-radius:12px;background:#06b6d4;color:#fff;border:none;font-size:16px;font-weight:bold;cursor:pointer;">البقاء</button>
                        <button id="btnExit" style="flex:1;padding:14px;border-radius:12px;background:transparent;color:#f87171;border:1px solid #f87171;font-size:16px;font-weight:bold;cursor:pointer;">خروج</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            document.getElementById('btnStay').onclick = () => {
                modal.style.display = 'none';
                // نعود للأمام إلى إدخال home الموجود أصلاً (بدون دفع إدخال جديد)
                history.go(1);
            };

            document.getElementById('btnExit').onclick = () => {
                modal.style.display = 'none';
                window.__exiting = true;   // نعطّل الحارس
                // نرجع إلى أول إدخال في السجل
                var steps = history.length - 1;
                if (steps > 0) history.go(-steps);
                // محاولة إغلاق مباشرة
                setTimeout(function () { try { window.close(); } catch (e) {} }, 400);
                // إرشاد المستخدم
                setTimeout(function () {
                    var t = document.createElement('div');
                    t.textContent = 'اضغط زر الرجوع مرة أخرى للخروج';
                    t.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#1e293b;color:#fff;padding:12px 20px;border-radius:12px;z-index:10020;font-size:15px;box-shadow:0 8px 24px rgba(0,0,0,.5);';
                    document.body.appendChild(t);
                    setTimeout(function () { t.remove(); }, 3000);
                }, 600);
                setTimeout(function () { window.__exiting = false; }, 4000);
            };
        }
        modal.style.display = 'flex';
    }

    function arm() {
        if (armed) return;
        var n = navState();
        if (n && n !== 'home') return;
        armed = true;
        history.replaceState({ nav: 'guard' }, '');
    }
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) {
        document.addEventListener(ev, arm, { capture: true, passive: true });
    });

        window.addEventListener('popstate', function () {
        // إذا كانت القائمة الجانبية مفتوحة، اتركها للمستمع الآخر ليغلقها
        var menuOverlay = document.getElementById('mainMenuOverlay');
        if (menuOverlay && menuOverlay.style.display === 'flex') return;

        if (!armed || navState() !== 'guard') return;
        if (window.__exiting) return;

        showExitModal();
    });
})();


// ═══════════════════════════════════════════════════════════
// AddFavorites_v1 — المفضلة
// ═══════════════════════════════════════════════════════════
const FAV_KEY = 'medsearch_favorites';
// معرّفات حُذفت بعد دمج المكرر -> المعرّف المُبقى (حفظاً لمفضلة المستخدمين)
const FAV_ID_MAP = { pharmacology: { 17:2,23:3,25:4,34:6,38:7,45:8,47:9,41:10 }, diseases: { 30: 5 } };

function favGet() {
    try {
        const a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
        if (!Array.isArray(a)) return [];
        return a.filter(f => f && typeof f.type === 'string' && Number.isFinite(Number(f.id)))
                .map(f => ({ type: f.type, id: Number(f.id) }))
                .map(f => ({ type: f.type, id: (FAV_ID_MAP[f.type] && FAV_ID_MAP[f.type][f.id]) || f.id }))
                .filter((f, i, arr) => arr.findIndex(g => g.type === f.type && g.id === f.id) === i);
    } catch (e) { return []; }
}
function favSave(list) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
}
function favHas(type, id) {
    id = Number(id);
    return favGet().some(f => f.type === type && f.id === id);
}
function favLabel(on) {
    return on ? '<span>\u2B50</span> في المفضلة' : '<span>\u2606</span> إضافة للمفضلة';
}
function favButtonHTML(type, id) {
    const on = favHas(type, id);
    return '<button class="result-btn fav-btn' + (on ? ' fav-on' : '') + '" data-fav="' + type + ':' + id +
        '" onclick="event.stopPropagation();toggleFavorite(\'' + type + '\',' + id + ')">' + favLabel(on) + '</button>';
}
function favRefreshButtons() {
    document.querySelectorAll('.fav-btn[data-fav]').forEach(function (b) {
        const parts = b.getAttribute('data-fav').split(':');
        const on = favHas(parts[0], parts[1]);
        b.classList.toggle('fav-on', on);
        b.innerHTML = favLabel(on);
    });
}
function toggleFavorite(type, id) {
    id = Number(id);
    const list = favGet();
    const i = list.findIndex(f => f.type === type && f.id === id);
    if (i >= 0) list.splice(i, 1); else list.unshift({ type: type, id: id });
    if (!favSave(list)) {
        if (typeof showToast === 'function') showToast('تعذّر حفظ المفضلة على هذا الجهاز');
        return;
    }
    favRefreshButtons();
    if (typeof showToast === 'function') showToast(i >= 0 ? 'أُزيل من المفضلة' : '\u2B50 أُضيف إلى المفضلة');
}
function removeFavorite(type, id) {
    toggleFavorite(type, id);
    openFavorites();
}
function clearFavorites() {
    if (!favGet().length) return;
    if (!confirm('مسح كل المفضلة؟')) return;
    favSave([]);
    favRefreshButtons();
    openFavorites();
}

function openFavorites() {
    const modalBody = document.getElementById('modalBody');
    const modal = document.getElementById('detailModal');
    if (!modalBody || !modal) return;
    const list = favGet();
    const byType = {};
    let count = 0;
    list.forEach(function (f) {
        const dict = MEDICAL_DB[f.type];
        const item = dict && dict.data.find(function (i) { return i.id === f.id; });
        if (!item) return;
        (byType[f.type] = byType[f.type] || []).push(item);
        count++;
    });
    const box = 'display:flex;align-items:center;gap:8px;padding:12px;background:var(--bg-secondary);border-radius:10px;margin-bottom:8px;border:1px solid var(--border-light);';
    let html = '<div style="text-align:center;margin-bottom:20px">' +
        '<div style="font-size:44px;margin-bottom:6px">\u2B50</div>' +
        '<h2 style="font-family:var(--font-display);font-size:24px;color:var(--text);margin:8px 0">المفضلة</h2>' +
        '<p style="color:var(--text-tertiary);font-size:14px">' + count + ' عنصر</p></div>';
    if (!count) {
        html += '<p style="text-align:center;color:var(--text-secondary);line-height:1.9;padding:12px">لا توجد عناصر في المفضلة بعد.<br>اضغط \u2606 على أي دواء أو تحليل أو مرض لإضافته هنا.</p>';
    } else {
        Object.keys(MEDICAL_DB).forEach(function (type) {
            const items = byType[type];
            if (!items || !items.length) return;
            const dict = MEDICAL_DB[type];
            html += '<div style="font-weight:800;color:var(--primary);margin:14px 0 8px;font-size:14px">' + dict.icon + ' ' + escapeHtml(dict.name) + '</div>';
            items.forEach(function (item) {
                html += '<div style="' + box + '">' +
                    '<div style="flex:1;cursor:pointer" onclick="showItemDetail(\'' + type + '\',' + item.id + ')">' +
                        '<div style="font-size:15px;font-weight:700;color:var(--text)">' + escapeHtml(item.name) + '</div>' +
                        '<div style="font-size:12px;color:var(--text-tertiary)">' + escapeHtml(item.nameEn || '') + '</div>' +
                    '</div>' +
                    '<button class="result-btn" aria-label="إزالة من المفضلة" onclick="removeFavorite(\'' + type + '\',' + item.id + ')">\u2715</button>' +
                '</div>';
            });
        });
    }
    html += '<div style="text-align:center;margin-top:20px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
        (count ? '<button class="result-btn" onclick="clearFavorites()">\uD83D\uDDD1\uFE0F مسح الكل</button>' : '') +
        '<button class="result-btn" onclick="closeModal()">\u2715 إغلاق</button></div>';
    modalBody.innerHTML = html;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// إضافة زر المفضلة داخل نافذة تفاصيل أي عنصر
(function () {
    const _showItemDetail = window.showItemDetail;
    if (typeof _showItemDetail !== 'function') return;
    window.showItemDetail = function (type, id) {
        const r = _showItemDetail.apply(this, arguments);
        const modal = document.getElementById('detailModal');
        const mb = document.getElementById('modalBody');
        if (!modal || !mb || !modal.classList.contains('active')) return r;
        if (mb.querySelector('.fav-btn')) return r;
        const last = mb.lastElementChild;
        if (last && last.querySelector('button')) last.insertAdjacentHTML('afterbegin', favButtonHTML(type, id));
        return r;
    };
})();

// ═══════════════════════════════════════════════════════════
// MEDSEARCH_HISTORY_V1 - سجل البحث
// ═══════════════════════════════════════════════════════════
(function () {
    const HK = 'medsearch_search_history_v1';
    const MAX = 20;
    const inputEl = () => document.getElementById('globalSearchInput');

    function read() { try { const a = JSON.parse(localStorage.getItem(HK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
    function write(l) { try { localStorage.setItem(HK, JSON.stringify(l.slice(0, MAX))); } catch (e) {} }
    function record(q, src) {
        q = (q || '').trim();
        if (q.length < 2) return;
        const l = read().filter(x => x.q.toLowerCase() !== q.toLowerCase());
        l.unshift({ q: q, src: src || '', t: Date.now() });
        write(l);
    }
    function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    function when(t) {
        try { return new Date(t).toLocaleString('ar', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
        catch (e) { return ''; }
    }

    // التقاط البحث دون المساس بالدوال الأصلية
    ['searchDirect', 'openSearchSource'].forEach(function (name) {
        const orig = window[name];
        if (typeof orig !== 'function') return;
        window[name] = function (key) {
            try { const i = inputEl(); if (i) record(i.value, typeof key === 'string' ? key : ''); } catch (e) {}
            return orig.apply(this, arguments);
        };
    });
    const inp = inputEl();
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') record(inp.value, ''); });

    function injectStyle() {
        if (document.getElementById('mhStyle')) return;
        const s = document.createElement('style');
        s.id = 'mhStyle';
        s.textContent = `
        #mhOverlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:100000;display:flex;align-items:flex-end;justify-content:center;animation:mhFade .2s ease}
        @keyframes mhFade{from{opacity:0}to{opacity:1}}
        #mhBox{background:var(--bg,#fff);color:var(--text,inherit);width:100%;max-width:560px;max-height:80vh;border-radius:20px 20px 0 0;padding:18px 16px 22px;overflow:hidden;display:flex;flex-direction:column;direction:rtl;box-shadow:0 -8px 30px rgba(0,0,0,.35)}
        @media(min-width:700px){#mhOverlay{align-items:center}#mhBox{border-radius:20px}}
        #mhHead{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;font-weight:700;font-size:18px}
        #mhHead button{background:none;border:none;color:inherit;font-size:22px;cursor:pointer;padding:4px 8px}
        #mhList{overflow-y:auto;display:flex;flex-direction:column;gap:8px}
        .mh-item{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;border:1px solid rgba(128,128,128,.25);background:rgba(128,128,128,.08);cursor:pointer}
        .mh-item:active{background:rgba(13,115,119,.2)}
        .mh-q{flex:1;font-size:16px;word-break:break-word}
        .mh-meta{font-size:11px;opacity:.6;display:block;margin-top:2px}
        .mh-del{background:none;border:none;color:inherit;opacity:.6;font-size:18px;cursor:pointer;padding:4px 8px}
        .mh-empty{text-align:center;opacity:.7;padding:28px 8px}
        #mhClear{margin-top:12px;padding:10px;border-radius:12px;border:1px solid rgba(198,40,40,.5);background:transparent;color:#e57373;font-size:14px;cursor:pointer}
        `;
        document.head.appendChild(s);
    }

    function closeHistory() {
        const o = document.getElementById('mhOverlay');
        if (o) o.remove();
        document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') closeHistory(); }

    function render() {
        const list = document.getElementById('mhList');
        const clr = document.getElementById('mhClear');
        if (!list) return;
        const items = read();
        if (!items.length) {
            list.innerHTML = '<div class="mh-empty">لا توجد عمليات بحث محفوظة بعد.<br>سيظهر هنا ما تبحث عنه.</div>';
            if (clr) clr.style.display = 'none';
            return;
        }
        if (clr) clr.style.display = '';
        list.innerHTML = items.map(function (x, i) {
            return '<div class="mh-item" data-i="' + i + '"><div class="mh-q">' + esc(x.q) +
                '<span class="mh-meta">' + esc(when(x.t)) + (x.src ? ' • ' + esc(x.src) : '') + '</span></div>' +
                '<button class="mh-del" data-del="' + i + '" aria-label="حذف">✕</button></div>';
        }).join('');
    }

    window.openSearchHistory = function () {
        injectStyle();
        closeHistory();
        const o = document.createElement('div');
        o.id = 'mhOverlay';
        o.innerHTML = '<div id="mhBox"><div id="mhHead"><span>\u{1F558} سجل البحث</span><button id="mhClose" aria-label="إغلاق">✕</button></div>' +
            '<div id="mhList"></div><button id="mhClear">مسح السجل كله</button></div>';
        document.body.appendChild(o);
        render();
        document.addEventListener('keydown', onKey);
        o.addEventListener('click', function (e) {
            const t = e.target;
            if (t === o || t.id === 'mhClose') return closeHistory();
            if (t.id === 'mhClear') {
                if (confirm('مسح كل سجل البحث؟')) { write([]); render(); }
                return;
            }
            const del = t.closest('[data-del]');
            if (del) {
                const l = read(); l.splice(parseInt(del.getAttribute('data-del'), 10), 1); write(l); render();
                return;
            }
            const row = t.closest('.mh-item');
            if (row) {
                const it = read()[parseInt(row.getAttribute('data-i'), 10)];
                if (!it) return;
                const i = inputEl();
                if (i) { i.value = it.q; i.dispatchEvent(new Event('input', { bubbles: true })); }
                closeHistory();
                if (it.src && typeof window.searchDirect === 'function') { try { window.searchDirect(it.src); } catch (e) {} }
                else if (i) i.focus();
            }
        });
    };
})();

// ===== torch-fix: تشغيل/إطفاء الفلاش بشكل موثوق =====
async function toggleTorch() {
    const video = document.getElementById('qrVideo');
    const stream = (video && video.srcObject) || qrStream;
    const track = stream && stream.getVideoTracks && stream.getVideoTracks()[0];
    if (!track || track.readyState !== 'live') { showToast('⚠️ الكاميرا غير نشطة'); return; }

    const caps = track.getCapabilities ? track.getCapabilities() : {};
    if (!('torch' in caps)) { showToast('⚠️ الفلاش غير مدعوم في هذا المتصفح/الجهاز'); return; }

    // الحالة الحقيقية من المسار نفسه وليس من متغير قد يختل
    const settings = track.getSettings ? track.getSettings() : {};
    const next = !(settings.torch === true || (settings.torch === undefined && torchOn));

    try {
        await track.applyConstraints({ advanced: [{ torch: next }] });
    } catch (e1) {
        try {
            await track.applyConstraints({ torch: next });
        } catch (e2) {
            showToast('❌ الفلاش: ' + (e2.name || 'خطأ'));
            return;
        }
    }
    const after = track.getSettings ? track.getSettings() : {};
    torchOn = after.torch !== undefined ? after.torch === true : next;
    showToast(torchOn ? '🔦 الفلاش مفعل' : '🔦 الفلاش مطفأ');
}
