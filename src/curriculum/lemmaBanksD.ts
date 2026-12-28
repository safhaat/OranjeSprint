// Lemma bank, top-ups: fills the days whose topic needs more high-frequency words to reach
// the 8–14 new-word band, and adds the register words the exam days rely on.
import type { BankRow } from './lemmaBanksA';

export const BANK_D: BankRow[] = [
  // 26 — travel vocabulary for the school-trip story
  [26, 'reis', 'trip', 'رحلة', 'noun', 'de'],
  [26, 'kaartje', 'ticket', 'تذكرة', 'noun', 'het'],
  [26, 'route', 'route', 'مسار', 'noun', 'de'],
  [26, 'reisgenoot', 'travel companion', 'رفيق السفر', 'noun', 'de'],
  // 29 — reasons and explanations
  [29, 'verklaring', 'explanation', 'تفسير', 'noun', 'de'],
  [29, 'oorzaak', 'cause', 'سبب', 'noun', 'de'],
  // 30 — conditions
  [30, 'conditie', 'condition', 'حالة', 'noun', 'de'],
  [30, 'situatie', 'situation', 'موقف', 'noun', 'de'],
  // 31 — notifications
  [31, 'melding', 'notification', 'إشعار', 'noun', 'de'],
  [31, 'afmelding', 'cancellation notice', 'إلغاء', 'noun', 'de'],
  [31, 'bevestiging', 'confirmation', 'تأكيد', 'noun', 'de'],
  // 33 — housing types for the description task
  [33, 'flat', 'flat / apartment block', 'عمارة', 'noun', 'de'],
  [33, 'studio', 'studio flat', 'استوديو', 'noun', 'de'],
  [33, 'kamer', 'room', 'أوضة', 'noun', 'de'],
  [33, 'binnenplaats', 'courtyard', 'حوش', 'noun', 'de'],
  // 34 — price and value
  [34, 'korting', 'discount', 'خصم', 'noun', 'de'],
  [34, 'waarde', 'value', 'قيمة', 'noun', 'de'],
  // 35 — telling your own story
  [35, 'foto', 'photo', 'صورة', 'noun', 'de'],
  [35, 'dagboek', 'diary', 'مذكرة', 'noun', 'het'],
  [35, 'moment', 'moment', 'لحظة', 'noun', 'het'],
  // 36 — the room
  [36, 'zolder', 'attic', 'علّية', 'noun', 'de'],
  [36, 'kelder', 'cellar', 'قبو', 'noun', 'de'],
  // 37 — furniture positions
  [37, 'kast', 'cupboard', 'دولاب', 'noun', 'de'],
  [37, 'bank', 'sofa', 'كنبة', 'noun', 'de'],
  [37, 'plant', 'plant', 'نبتة', 'noun', 'de'],
  [37, 'lamp', 'lamp', 'لمبة', 'noun', 'de'],
  // 39 — what you worry about
  [39, 'zorg', 'care / concern', 'اهتمام', 'noun', 'de'],
  [39, 'behoefte', 'need', 'احتياج', 'noun', 'de'],
  // 40 — asking around
  [40, 'navragen', 'to enquire', 'يستفسر', 'verb'],
  [40, 'checken', 'to check', 'يتأكد', 'verb'],
  [40, 'informeren', 'to ask / inform', 'يستعلم', 'verb'],
  // 41 — the review itself
  [41, 'schema', 'scheme / grid', 'مخطط', 'noun', 'het'],
  [41, 'lijst', 'list', 'قائمة', 'noun', 'de'],
  // 42 — people around you
  [42, 'groep', 'group', 'مجموعة', 'noun', 'de'],
  [42, 'team', 'team', 'فريق', 'noun', 'het'],
  // 43 — what the story is about
  [43, 'bewering', 'claim', 'ادعاء', 'noun', 'de'],
  [43, 'uitspraak', 'statement', 'تصريح', 'noun', 'de'],
  [43, 'idee', 'idea', 'فكرة', 'noun', 'het'],
  [43, 'vraagstuk', 'issue', 'مسألة', 'noun', 'het'],
  // 44 — meeting people
  [44, 'kennismaking', 'introduction', 'تعرّف', 'noun', 'de'],
  [44, 'afspraak', 'date / appointment', 'ميعاد', 'noun', 'de'],
  [44, 'contact', 'contact', 'تواصل', 'noun', 'het'],
  // 46 — finishing well
  [46, 'bereiken', 'to achieve', 'يوصل لـ', 'verb'],
  [46, 'slagen', 'to succeed', 'ينجح', 'verb'],
  [46, 'prestatie', 'achievement', 'إنجاز', 'noun', 'de'],
  // 52 — shopping
  [52, 'aanbieding', 'special offer', 'عرض', 'noun', 'de'],
  [52, 'kassa', 'checkout', 'كاشير', 'noun', 'de'],
  // 53 — trying and deciding
  [53, 'beslissen', 'to decide', 'يقرر', 'verb'],
  [53, 'aanbieden', 'to offer', 'يقدّم', 'verb'],
  [53, 'weigeren', 'to refuse', 'يرفض', 'verb'],
  [53, 'toestemming', 'permission', 'إذن', 'noun', 'de'],
  [53, 'afspraak', 'appointment', 'ميعاد', 'noun', 'de'],
  [53, 'bereikbaar', 'reachable', 'متاح', 'adj'],
  [53, 'boodschap', 'message', 'رسالة', 'noun', 'de'],
  // 54 — sitting somewhere
  [54, 'strand', 'beach', 'شاطئ', 'noun', 'het'],
  [54, 'boek', 'book', 'كتاب', 'noun', 'het'],
  [54, 'zon', 'sun', 'شمس', 'noun', 'de'],
  [54, 'handdoek', 'towel', 'فوطة', 'noun', 'de'],
  [54, 'picknick', 'picnic', 'بيك نيك', 'noun', 'de'],
  // 56 — repairs
  [56, 'onderhoud', 'maintenance', 'صيانة', 'noun', 'het'],
  [56, 'klus', 'job / chore', 'شغلانة', 'noun', 'de'],
  [56, 'vakman', 'tradesman', 'صنايعي', 'noun', 'de'],
  // 57 — polite requests
  [57, 'gelegenheid', 'opportunity', 'فرصة', 'noun', 'de'],
  [57, 'aanbod', 'offer', 'عرض', 'noun', 'het'],
  [57, 'toestemming', 'permission', 'إذن', 'noun', 'de'],
  [57, 'geduld', 'patience', 'صبر', 'noun', 'het'],
  [57, 'begrip', 'understanding', 'تفهّم', 'noun', 'het'],
  // 60 — social plans
  [60, 'feestje', 'small party', 'حفلة صغيرة', 'noun', 'het'],
  [60, 'uitje', 'outing', 'خروجة', 'noun', 'het'],
  [60, 'barbecue', 'barbecue', 'شوي', 'noun', 'de'],
  [60, 'afspraak', 'appointment', 'ميعاد', 'noun', 'de'],
  // 61 — sorting things out
  [61, 'confrontatie', 'confrontation', 'مواجهة', 'noun', 'de'],
  [61, 'verzoening', 'reconciliation', 'تصالح', 'noun', 'de'],
  [61, 'verwijt', 'reproach', 'لوم', 'noun', 'het'],
  [61, 'begrip', 'understanding', 'تفهّم', 'noun', 'het'],
  // 62 — renting
  [62, 'huurcontract', 'lease', 'عقد إيجار', 'noun', 'het'],
  [62, 'buren', 'neighbours', 'جيران', 'noun', 'de'],
  [62, 'overlast', 'nuisance', 'إزعاج', 'noun', 'de'],
  [62, 'isolatie', 'insulation', 'عزل', 'noun', 'de'],
  // 63 — applying for work
  [63, 'solliciteren', 'to apply', 'يقدّم على وظيفة', 'verb'],
  [63, 'vacature', 'vacancy', 'وظيفة شاغرة', 'noun', 'de'],
  [63, 'werkgever', 'employer', 'صاحب العمل', 'noun', 'de'],
  [63, 'werknemer', 'employee', 'موظف', 'noun', 'de'],
  // 64 — at the doctor
  [64, 'allergie', 'allergy', 'حساسية', 'noun', 'de'],
  [64, 'verpleegkundige', 'nurse', 'ممرض', 'noun', 'de'],
  // 65 — the A2→B1 boss call
  [65, 'deadline', 'deadline', 'موعد نهائي', 'noun', 'de', true],
  [65, 'termijn', 'term / period', 'مدة', 'noun', 'de'],
  [65, 'prioriteit', 'priority', 'أولوية', 'noun', 'de', true],
  [65, 'overzicht', 'overview', 'نظرة عامة', 'noun', 'het'],
  // 66 — concession and confirmation
  [66, 'tegenspraak', 'contradiction', 'تناقض', 'noun', 'de'],
  [66, 'toegeving', 'concession', 'تنازل', 'noun', 'de'],
  // 67 — softening a request
  [67, 'geduld', 'patience', 'صبر', 'noun', 'het'],
  [67, 'haast', 'haste', 'عجلة', 'noun', 'de'],
  [67, 'spoed', 'urgency', 'استعجال', 'noun', 'de'],
  // 68 — tone words
  [68, 'intonatie', 'intonation', 'نغمة الصوت', 'noun', 'de'],
  [68, 'klemtoon', 'stress', 'تشديد', 'noun', 'de'],
  // 69 — attitude
  [69, 'houding', 'attitude', 'سلوك', 'noun', 'de'],
  [69, 'mentaliteit', 'mentality', 'عقلية', 'noun', 'de'],
  // 70 — keeping a conversation going
  [70, 'gespreksonderwerp', 'topic', 'موضوع الحديث', 'noun', 'het'],
  [70, 'luisteraar', 'listener', 'المستمع', 'noun', 'de'],
  // 71 — humour and atmosphere
  [71, 'grapje', 'little joke', 'نكتة', 'noun', 'het'],
  [71, 'sfeer', 'atmosphere', 'جو', 'noun', 'de'],
  // 72 — the modals and semi-modals that build clusters
  [72, 'hoeven', 'to need (not)', 'محتاجش', 'modal'],
  [72, 'blijken', 'to turn out', 'يتبيّن', 'verb'],
  [72, 'schijnen', 'to seem', 'يبدو', 'verb'],
  [72, 'lijken', 'to appear', 'يبان', 'verb'],
  [72, 'hopen', 'to hope', 'يتمنى', 'verb'],
  [72, 'wensen', 'to wish', 'يتمنى', 'verb'],
  [72, 'proberen', 'to try', 'يحاول', 'verb'],
  [72, 'besluiten', 'to decide', 'يقرر', 'verb'],
  [72, 'weigeren', 'to refuse', 'يرفض', 'verb'],
  // 73 — regret
  [73, 'gevolg', 'consequence', 'نتيجة', 'noun', 'het'],
  [73, 'oorzaak', 'cause', 'سبب', 'noun', 'de'],
  [73, 'verkeerd', 'wrong', 'غلط', 'adj'],
  // 74 — tradespeople
  [74, 'schilder', 'painter', 'نقّاش', 'noun', 'de'],
  [74, 'loodgieter', 'plumber', 'سبّاك', 'noun', 'de'],
  [74, 'elektricien', 'electrician', 'كهربائي', 'noun', 'de', true],
  [74, 'offerte', 'quote', 'عرض سعر', 'noun', 'de'],
  // 75 — weighing hypotheticals
  [75, 'afweging', 'consideration', 'موازنة', 'noun', 'de'],
  [75, 'inschatting', 'estimate', 'تقدير', 'noun', 'de'],
  [75, 'verwachting', 'expectation', 'توقع', 'noun', 'de'],
  [75, 'consequentie', 'consequence', 'تبعة', 'noun', 'de', true],
  [75, 'alternatief', 'alternative', 'بديل', 'noun', 'het', true],
  [75, 'dilemma', 'dilemma', 'مأزق', 'noun', 'het', true],
  // 76 — messaging
  [76, 'appen', 'to message', 'يبعت رسالة', 'verb'],
  [76, 'online', 'online', 'أونلاين', 'adj', null, true],
  [76, 'offline', 'offline', 'أوفلاين', 'adj', null, true],
  [76, 'screenshot', 'screenshot', 'سكرين شوت', 'noun', 'de', true],
  [76, 'privacy', 'privacy', 'خصوصية', 'noun', 'de', true],
  // 77 — how speech is written
  [77, 'afkorting', 'abbreviation', 'اختصار', 'noun', 'de'],
  [77, 'vraagteken', 'question mark', 'علامة استفهام', 'noun', 'het'],
  // 78 — in the pub
  [78, 'kroeg', 'pub', 'خمارة', 'noun', 'de'],
  [78, 'drankje', 'drink', 'مشروب', 'noun', 'het'],
  [78, 'snack', 'snack', 'سناك', 'noun', 'de', true],
  [78, 'ober', 'waiter', 'جرسون', 'noun', 'de'],
  // 79 — family life
  [79, 'opvoeding', 'upbringing', 'تربية', 'noun', 'de'],
  [79, 'logeerpartij', 'sleepover', 'مبيت', 'noun', 'de'],
  // 80 — school life
  [80, 'cijferlijst', 'report card', 'كشف الدرجات', 'noun', 'de'],
  [80, 'schoolplein', 'playground', 'فناء المدرسة', 'noun', 'het'],
  // 81 — the school gate
  [81, 'schoolplein', 'school yard', 'فناء المدرسة', 'noun', 'het'],
  [81, 'moeder', 'mother', 'أم', 'noun', 'de'],
  [81, 'vader', 'father', 'أب', 'noun', 'de'],
  [81, 'juf', 'teacher (f)', 'ميس', 'noun', 'de'],
  [81, 'meester', 'teacher (m)', 'أستاذ', 'noun', 'de'],
  // 82 — taking a position
  [82, 'discussie', 'discussion', 'نقاش', 'noun', 'de', true],
  [82, 'deelnemer', 'participant', 'مشارك', 'noun', 'de'],
  [82, 'voorstander', 'supporter', 'مؤيد', 'noun', 'de'],
  [82, 'tegenstander', 'opponent', 'معارض', 'noun', 'de'],
  // 83 — policy
  [83, 'beleid', 'policy', 'سياسة', 'noun', 'het'],
  [83, 'maatregel', 'measure', 'إجراء', 'noun', 'de'],
  [83, 'regeling', 'arrangement', 'نظام', 'noun', 'de'],
  // 84 — official channels
  [84, 'ambtenaar', 'civil servant', 'موظف حكومي', 'noun', 'de'],
  [84, 'digid', 'digital ID', 'هوية رقمية', 'noun', 'de', true],
  [84, 'belasting', 'tax', 'ضرايب', 'noun', 'de'],
  // 85 — essay craft
  [85, 'argumentatie', 'argumentation', 'بناء الحجة', 'noun', 'de', true],
  [85, 'alinea', 'paragraph', 'فقرة', 'noun', 'de'],
  // 86 — debating
  [86, 'debatleider', 'debate host', 'مدير المناظرة', 'noun', 'de'],
  [86, 'publiek', 'audience', 'جمهور', 'noun', 'het'],
  [86, 'microfoon', 'microphone', 'ميكروفون', 'noun', 'de', true],
  // 87 — exam reading
  [87, 'vraagstelling', 'wording of the question', 'صيغة السؤال', 'noun', 'de'],
  [87, 'alinea', 'paragraph', 'فقرة', 'noun', 'de'],
  // 88 — exam listening
  [88, 'achtergrondgeluid', 'background noise', 'ضجيج خلفي', 'noun', 'het'],
  [88, 'interview', 'interview', 'مقابلة', 'noun', 'het', true],
  [88, 'nieuwslezer', 'newsreader', 'مذيع أخبار', 'noun', 'de'],
  // 89 — exam writing
  [89, 'adres', 'address', 'عنوان', 'noun', 'het'],
  [89, 'datum', 'date', 'تاريخ', 'noun', 'de', true],
  // 90 — oral exam
  [90, 'toelichten', 'to clarify', 'يوضّح', 'verb'],
  [90, 'verduidelijken', 'to make clear', 'يبيّن', 'verb'],
  [90, 'beargumenteren', 'to argue', 'يبرّر', 'verb'],
  [90, 'afronden', 'to round off', 'يختم', 'verb'],
  [90, 'herformuleren', 'to rephrase', 'يعيد الصياغة', 'verb'],
  // Thin-day top-ups
  [16, 'opstaan', 'to get up', 'يقوم من النوم', 'verb'],
  [16, 'aankleden', 'to get dressed', 'يلبس', 'verb'],
  [16, 'meebrengen', 'to bring along', 'يجيب معاه', 'verb'],
  [16, 'terugbellen', 'to call back', 'يرجع يتصل', 'verb'],
  [53, 'voicemail', 'voicemail', 'رسالة صوتية', 'noun', 'de', true],
  [53, 'telefoontje', 'phone call', 'مكالمة', 'noun', 'het'],
  [53, 'doorverbinden', 'to put through', 'يحوّل المكالمة', 'verb'],
  [53, 'inspreken', 'to leave a voicemail', 'يسجّل رسالة', 'verb'],
  [54, 'ligstoel', 'sun lounger', 'كرسي استرخاء', 'noun', 'de'],
  [54, 'parasol', 'parasol', 'شمسية', 'noun', 'de'],
  [54, 'wandeling', 'walk', 'مشوار', 'noun', 'de'],
  [72, 'trachten', 'to endeavour', 'يحاول', 'verb'],
  [72, 'menen', 'to be of the opinion', 'يرى', 'verb'],
  [72, 'nalaten', 'to fail to', 'يتجاهل', 'verb'],
  [73, 'berouw', 'remorse', 'ندم', 'noun', 'het'],
  [73, 'nalatigheid', 'negligence', 'إهمال', 'noun', 'de'],
  [73, 'nalaten', 'to neglect', 'يتجاهل', 'verb'],
];
