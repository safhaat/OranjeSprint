// Per-day growth, Days 41–60: A2 → B1 input. Paragraphs run 45–85 words and reuse the target
// structure twice, so the reading is the first exposure and the check is the first recall.
import type { DayGrowth } from './dayGrowth1';

export const GROWTH_3: Record<number, DayGrowth> = {
  41: {
    reading2: 'Er is iets wat ik niet begrijp. Er staan hier drie dozen, maar er zit niets in. Ik heb er gisteren nog naar gekeken. Er wordt gezegd dat de verhuizing morgen begint, dus ik moet er nu iets aan doen.',
    check: { before: 'Er', after: 'hier drie dozen.', options: ['staan', 'staat', 'zijn'], answer: 'staan', translation: 'There are three boxes here.' },
    listening: [
      { speaker: 'A', text: 'Is er nog iets wat u niet begrijpt?', translation: 'Is there anything else you do not understand?' },
      { speaker: 'B', text: 'Ja, er is iets waar ik geen antwoord op heb.', translation: 'Yes, there is something I have no answer to.' },
    ],
    vocab: [
      { nl: 'doos', en: 'box', ar: 'كرتونة', article: 'de' },
      { nl: 'terugverwijzen', en: 'to refer back', ar: 'يرجع يشير', article: null },
    ],
  },
  42: {
    reading2: 'De vrouw die naast mij woont, werkt in het ziekenhuis dat vorig jaar is gebouwd. Zij heeft een zoon die in Utrecht studeert. De buurt die wij samen delen, is erg rustig. Ik ken niemand die hier langer woont dan zij.',
    check: { before: 'De buurt', after: 'wij samen delen, is rustig.', options: ['die', 'dat', 'wat'], answer: 'die', translation: 'The neighbourhood that we share is quiet.' },
    listening: [
      { speaker: 'A', text: 'Wie is die man die daar staat?', translation: 'Who is that man standing there?' },
      { speaker: 'B', text: 'Dat is de leraar die mijn dochter les geeft.', translation: 'That is the teacher who teaches my daughter.' },
    ],
    vocab: [{ nl: 'delen', en: 'to share', ar: 'يشارك', article: null }],
  },
  43: {
    reading2: 'Ik had verwacht dat alles wat wij hadden afgesproken op tijd klaar zou zijn. Dat is niet gebeurd. Wat mij het meest verbaast, is dat niemand iets heeft gezegd. Ik weet niet waarover ik mij het meest moet ergeren.',
    check: { before: 'Alles', after: 'wij hadden afgesproken, was klaar.', options: ['wat', 'die', 'dat'], answer: 'wat', translation: 'Everything we had agreed on was ready.' },
    listening: [
      { speaker: 'A', text: 'Waar ben je het meest tevreden over?', translation: 'What are you most satisfied with?' },
      { speaker: 'B', text: 'Over alles wat we samen hebben geregeld.', translation: 'About everything we arranged together.' },
    ],
    vocab: [{ nl: 'verbazen', en: 'to surprise', ar: 'يفاجئ', article: null }],
  },
  44: {
    reading2: 'De collega met wie ik samenwerk, is al twintig jaar in dienst. Het project waaraan wij werken, loopt nog tot december. De klanten over wie wij ons zorgen maakten, hebben niets geklaagd. Dat is iets waarop ik trots ben.',
    check: { before: 'De collega', after: 'ik samenwerk, is al lang in dienst.', options: ['met wie', 'die', 'waarmee'], answer: 'met wie', translation: 'The colleague I work with has been employed for a long time.' },
    listening: [
      { speaker: 'A', text: 'Met wie werk je samen?', translation: 'Who do you work with?' },
      { speaker: 'B', text: 'Met een collega die ik al jaren ken.', translation: 'With a colleague I have known for years.' },
    ],
    vocab: [
      { nl: 'klant', en: 'customer', ar: 'عميل', article: 'de' },
      { nl: 'in dienst', en: 'employed', ar: 'على الشغل', article: null },
    ],
  },
  45: {
    reading2: 'De aannemer die de keuken zou verbouwen, belde om te zeggen dat hij later begint. Ik heb hem gevraagd of dat invloed heeft op de prijs. Hij zei dat het niet meer kost, omdat hij het werk sneller kan doen dan hij dacht.',
    check: { before: 'De aannemer', after: 'de keuken zou verbouwen, belde.', options: ['die', 'dat', 'wat'], answer: 'die', translation: 'The contractor who would renovate the kitchen called.' },
    listening: [
      { speaker: 'A', text: 'Wanneer begint de verbouwing dan?', translation: 'When does the renovation start then?' },
      { speaker: 'B', text: 'Als het materiaal binnen is.', translation: 'When the materials have arrived.' },
    ],
    vocab: [
      { nl: 'materiaal', en: 'material', ar: 'خامات', article: 'het' },
      { nl: 'invloed', en: 'influence', ar: 'تأثير', article: 'de' },
    ],
  },
  46: {
    reading2: 'Het resultaat waar wij zo lang op hebben gewacht, is er eindelijk. De mensen die het project hebben gedaan, zijn trots op wat zij hebben bereikt. Ik ben blij dat alles wat wij hadden gepland, ook echt gelukt is.',
    check: { before: 'De mensen', after: 'het project deden, zijn trots.', options: ['die', 'dat', 'wat'], answer: 'die', translation: 'The people who did the project are proud.' },
    listening: [
      { speaker: 'A', text: 'Is alles gelukt?', translation: 'Did everything work out?' },
      { speaker: 'B', text: 'Ja, alles wat we wilden, is gelukt.', translation: 'Yes, everything we wanted has worked out.' },
    ],
    vocab: [{ nl: 'bereiken', en: 'to achieve', ar: 'يوصل لـ', article: null }],
  },
  47: {
    reading2: 'De straat wordt volgende week opnieuw geasfalteerd. Eerst wordt de oude laag weggehaald en daarna wordt er nieuw asfalt gelegd. Tijdens de werkzaamheden wordt de weg afgesloten. Bewoners worden per brief geïnformeerd.',
    check: { before: 'De straat', after: 'volgende week geasfalteerd.', options: ['wordt', 'is', 'worden'], answer: 'wordt', translation: 'The street will be resurfaced next week.' },
    listening: [
      { speaker: 'A', text: 'Wanneer wordt de weg afgesloten?', translation: 'When will the road be closed?' },
      { speaker: 'B', text: 'Van maandag tot vrijdag wordt er gewerkt.', translation: 'Work is being done from Monday to Friday.' },
    ],
    vocab: [
      { nl: 'asfalt', en: 'asphalt', ar: 'أسفلت', article: 'het' },
      { nl: 'afsluiten', en: 'to close off', ar: 'يقفل', article: null },
    ],
  },
  48: {
    reading2: 'De bibliotheek is vorig jaar gerenoveerd. Het gebouw is nu volledig geopend voor publiek. De computers zijn vervangen en de leeszaal is uitgebreid. Alleen de hoofdingang is nog gesloten, omdat daar gewerkt wordt.',
    check: { before: 'Het gebouw is nu volledig', after: '.', options: ['geopend', 'openen', 'opent'], answer: 'geopend', translation: 'The building is now fully open.' },
    listening: [
      { speaker: 'A', text: 'Is de bibliotheek al open?', translation: 'Is the library open yet?' },
      { speaker: 'B', text: 'Ja, de hoofdingang is alleen nog dicht.', translation: 'Yes, only the main entrance is still closed.' },
    ],
    vocab: [
      { nl: 'publiek', en: 'public', ar: 'الجمهور', article: 'het' },
      { nl: 'leeszaal', en: 'reading room', ar: 'قاعة القراءة', article: 'de' },
    ],
  },
  49: {
    reading2: 'Het formulier moet vandaag worden ingeleverd, anders kan de aanvraag niet worden behandeld. De documenten moeten worden ondertekend en er moet een kopie worden meegestuurd. Als er iets ontbreekt, kan de aanvraag worden afgekeurd.',
    check: { before: 'Het formulier moet vandaag worden', after: '.', options: ['ingeleverd', 'inleveren', 'levert'], answer: 'ingeleverd', translation: 'The form must be handed in today.' },
    listening: [
      { speaker: 'A', text: 'Moet het formulier vandaag worden ingeleverd?', translation: 'Does the form have to be submitted today?' },
      { speaker: 'B', text: 'Ja, en het moet ook worden ondertekend.', translation: 'Yes, and it must also be signed.' },
    ],
    vocab: [
      { nl: 'document', en: 'document', ar: 'مستند', article: 'het' },
      { nl: 'kopie', en: 'copy', ar: 'نسخة', article: 'de' },
      { nl: 'ontbreken', en: 'to be missing', ar: 'ناقص', article: null },
    ],
  },
  50: {
    reading2: 'Het pakket is gisteren verstuurd, maar het is nog niet bezorgd. Volgens de website wordt het vandaag geleverd. De brief die ik vorige week stuurde, is al wel aangekomen. Ik hoop dat het pakket niet wordt teruggestuurd.',
    check: { before: 'Het pakket is gisteren', after: '.', options: ['verstuurd', 'versturen', 'stuurt'], answer: 'verstuurd', translation: 'The parcel was sent yesterday.' },
    listening: [
      { speaker: 'A', text: 'Is het pakket al bezorgd?', translation: 'Has the parcel been delivered yet?' },
      { speaker: 'B', text: 'Nee, het wordt vandaag bezorgd.', translation: 'No, it is being delivered today.' },
    ],
    vocab: [{ nl: 'leveren', en: 'to deliver', ar: 'يوصّل', article: null }],
  },
  51: {
    reading2: 'In de fabriek wordt elke ochtend gecontroleerd of de machines veilig zijn. Als er een probleem wordt gevonden, wordt de productie tijdelijk gestopt. Vorig jaar is er een ongeluk gebeurd, maar sindsdien zijn de regels aangescherpt.',
    check: { before: 'Elke ochtend wordt er', after: 'of de machines veilig zijn.', options: ['gecontroleerd', 'controleren', 'controleert'], answer: 'gecontroleerd', translation: 'Every morning it is checked whether the machines are safe.' },
    listening: [
      { speaker: 'A', text: 'Wat gebeurt er als er een probleem is?', translation: 'What happens if there is a problem?' },
      { speaker: 'B', text: 'Dan wordt de productie gestopt.', translation: 'Then production is stopped.' },
    ],
    vocab: [{ nl: 'aanscherpen', en: 'to tighten (rules)', ar: 'يشدّد', article: null }],
  },
  52: {
    reading2: 'Ik ga naar de supermarkt om brood en melk te kopen. Daarna ga ik naar de apotheek om mijn medicijnen op te halen. Ik heb een lijstje gemaakt om niets te vergeten. Om tijd te besparen, doe ik alles op één route.',
    check: { before: 'Ik ga naar de winkel om brood', after: '.', options: ['te kopen', 'kopen', 'gekocht'], answer: 'te kopen', translation: 'I go to the shop to buy bread.' },
    listening: [
      { speaker: 'A', text: 'Waarom ga je nu al weg?', translation: 'Why are you leaving already?' },
      { speaker: 'B', text: 'Om de file voor te zijn.', translation: 'To beat the traffic.' },
    ],
    vocab: [{ nl: 'apotheek', en: 'pharmacy', ar: 'صيدلية', article: 'de' }],
  },
  53: {
    reading2: 'Ik ben vergeten om de huisarts te bellen. Ik was van plan om het gisteren te doen, maar ik had geen tijd. Nu probeer ik het opnieuw. Ik hoop dat ik nog een afspraak kan maken voor deze week.',
    check: { before: 'Ik ben vergeten om de huisarts', after: '.', options: ['te bellen', 'bellen', 'gebeld'], answer: 'te bellen', translation: 'I forgot to call the GP.' },
    listening: [
      { speaker: 'A', text: 'Ben je de afspraak vergeten?', translation: 'Did you forget the appointment?' },
      { speaker: 'B', text: 'Ja, ik ben vergeten om het te noteren.', translation: 'Yes, I forgot to write it down.' },
    ],
    vocab: [{ nl: 'van plan zijn', en: 'to intend', ar: 'ناوي', article: null }],
  },
  54: {
    reading2: 'Op het terras zit een vrouw te lezen. Naast haar staat een man te wachten. Binnen zit iemand achter de computer te werken. Wij zitten hier alleen maar te kijken en te praten.',
    check: { before: 'Zij zit een boek', after: '.', options: ['te lezen', 'lezen', 'gelezen'], answer: 'te lezen', translation: 'She is reading a book.' },
    listening: [
      { speaker: 'A', text: 'Wat zit je te doen?', translation: 'What are you doing?' },
      { speaker: 'B', text: 'Ik zit gewoon wat te kijken.', translation: 'I am just watching.' },
    ],
  },
  55: {
    reading2: 'Ik ben de hele dag bezig geweest met het zoeken naar een woning. Ik heb op internet gekeken en ik heb met een makelaar gebeld. Morgen ga ik twee huizen bekijken. Ik hoop dat er snel iets vrij is.',
    check: { before: 'Ik ben bezig met het', after: 'naar een woning.', options: ['zoeken', 'zoek', 'gezocht'], answer: 'zoeken', translation: 'I am busy looking for a home.' },
    listening: [
      { speaker: 'A', text: 'Ben je nog bezig met de verhuizing?', translation: 'Are you still busy with the move?' },
      { speaker: 'B', text: 'Ja, ik ben de hele week al aan het zoeken.', translation: 'Yes, I have been looking all week.' },
    ],
    vocab: [{ nl: 'vrijkomen', en: 'to become available', ar: 'يفضى', article: null }],
  },
  56: {
    reading2: 'Mijn fiets is kapot en ik laat hem morgen repareren. Ik heb de fietsenmaker gevraagd of hij ook mijn remmen kan controleren. later deze week laat ik ook mijn keukenraam vervangen. Ik heb gelukkig nog garantie op het raam.',
    check: { before: 'Ik laat mijn fiets', after: '.', options: ['repareren', 'gerepareerd', 'repareert'], answer: 'repareren', translation: 'I am having my bike repaired.' },
    listening: [
      { speaker: 'A', text: 'Wat laat u repareren?', translation: 'What are you having repaired?' },
      { speaker: 'B', text: 'Ik laat de ketting en de remmen maken.', translation: 'I am having the chain and brakes fixed.' },
    ],
    vocab: [
      { nl: 'fietsenmaker', en: 'bike mechanic', ar: 'صنايعي عجل', article: 'de' },
      { nl: 'rem', en: 'brake', ar: 'فرامل', article: 'de' },
    ],
  },
  57: {
    reading2: 'Zou u mij misschien kunnen helpen? Ik zoek de ingang van het gemeentehuis. Zou het mogelijk zijn om vandaag nog een afspraak te maken? Ik zou het erg op prijs stellen als u even mee wilt kijken.',
    check: { before: 'Zou u mij misschien kunnen', after: '?', options: ['helpen', 'geholpen', 'helpt'], answer: 'helpen', translation: 'Could you perhaps help me?' },
    listening: [
      { speaker: 'A', text: 'Zou u dit willen herhalen?', translation: 'Could you repeat that?' },
      { speaker: 'B', text: 'Natuurlijk, ik zal het langzamer zeggen.', translation: 'Of course, I will say it more slowly.' },
    ],
    vocab: [{ nl: 'gemeentehuis', en: 'town hall', ar: 'البلدية', article: 'het' }],
  },
  58: {
    reading2: 'Als ik meer tijd had, zou ik elke dag een half uur willen lezen. Als ik in een ander land woonde, zou ik waarschijnlijk de taal sneller leren. Maar als ik niet elke dag oefen, zou ik alles weer vergeten.',
    check: { before: 'Als ik meer tijd had,', after: 'ik elke dag lezen.', options: ['zou', 'zouden', 'zal'], answer: 'zou', translation: 'If I had more time, I would read every day.' },
    listening: [
      { speaker: 'A', text: 'Wat zou je doen als je rijk was?', translation: 'What would you do if you were rich?' },
      { speaker: 'B', text: 'Ik zou een jaar door Europa reizen.', translation: 'I would travel through Europe for a year.' },
    ],
  },
  59: {
    reading2: 'Ik voel mij vandaag niet zo goed. Ik heb mij gisteren vergist in de tijd en ik heb te weinig geslapen. Ik moet mij vandaag even rustig houden. Morgen meld ik mij ziek als het niet beter is.',
    check: { before: 'Ik heb mij gisteren', after: 'in de tijd.', options: ['vergist', 'vergissen', 'vergis'], answer: 'vergist', translation: 'I was mistaken about the time yesterday.' },
    listening: [
      { speaker: 'A', text: 'Voel je je al beter?', translation: 'Are you feeling better yet?' },
      { speaker: 'B', text: 'Ik voel me nog een beetje zwak, maar het gaat.', translation: 'I still feel a bit weak, but it is going okay.' },
    ],
  },
  60: {
    reading2: 'Wij kennen elkaar al tien jaar en wij bellen elkaar bijna elke dag. Vorige week hebben wij ruzie gehad, maar wij hebben het samen uitgepraat. Nu helpen wij elkaar weer met van alles en nog wat.',
    check: { before: 'Wij kennen', after: 'al tien jaar.', options: ['elkaar', 'ons', 'onszelf'], answer: 'elkaar', translation: 'We have known each other for ten years.' },
    listening: [
      { speaker: 'A', text: 'Hebben jullie het uitgepraat?', translation: 'Did you talk it out?' },
      { speaker: 'B', text: 'Ja, we hebben elkaar alles uitgelegd.', translation: 'Yes, we explained everything to each other.' },
    ],
    vocab: [{ nl: 'uitpraten', en: 'to talk out', ar: 'يتكلم لحد ما يتفاهم', article: null }],
  },
};
