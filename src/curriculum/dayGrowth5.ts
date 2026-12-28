// Per-day growth, Days 76–86: B1+ input at 80–110 words, written in the register the exam days test.
import type { DayGrowth } from './dayGrowth1';

export const GROWTH_5: Record<number, DayGrowth> = {
  76: {
    reading2: 'Ik had je gisteren willen bellen, maar ik ben het vergeten. Ik had je ook even een berichtje kunnen sturen. Zou je mij vandaag kunnen laten weten of het nog lukt? Ik had het namelijk graag samen met jou geregeld.',
    check: { before: 'Ik had je gisteren willen', after: ', maar ik ben het vergeten.', options: ['bellen', 'gebeld', 'belt'], answer: 'bellen', translation: 'I wanted to call you yesterday, but I forgot.' },
    listening: [
      { speaker: 'A', text: 'Had je me nog gebeld?', translation: 'Did you still call me?' },
      { speaker: 'B', text: 'Nee, ik had het willen doen, maar het is er niet van gekomen.', translation: 'No, I wanted to, but it did not happen.' },
    ],
    vocab: [{ nl: 'het is er niet van gekomen', en: 'it did not happen', ar: 'محصلش', article: null }],
  },
  77: {
    reading2: "'k Heb gisteren d'r fiets gemaakt, want ze had 't veel te druk. 't Was eigenlijk zo gebeurd. Ze zei: 'k had 't zelf moeten doen, maar ja. Nou, 't is klaar, hoor.",
    check: { before: "'k Heb gisteren", after: "fiets gemaakt.", options: ["d'r", "'t", "'s"], answer: "d'r", translation: 'I fixed her bike yesterday.' },
    listening: [
      { speaker: 'A', text: "Heb je 't al gedaan?", translation: 'Have you done it yet?' },
      { speaker: 'B', text: "Ja, 'k ben d'r klaar mee.", translation: 'Yes, I am done with it.' },
    ],
    vocab: [{ nl: 'druk', en: 'busy', ar: 'مشغول', article: null }],
  },
  78: {
    reading2: 'Nou, ik zat gisteren effe op het terras en d\'r kwam een man naar me toe. Hij zei: "Zeg maar gewoon Jan, hoor." We hebben \'t nog effe over het weer gehad en toen ging hij weg.',
    check: { before: 'We hebben', after: 'over het weer gehad.', options: ['het nog effe', 'nog effe het', 'effe nog het'], answer: 'het nog effe', translation: 'We chatted briefly about the weather.' },
    listening: [
      { speaker: 'A', text: 'Zeg maar gewoon Jan, hoor.', translation: 'Just call me Jan, you know.' },
      { speaker: 'B', text: 'Prima, doe ik.', translation: 'Fine, will do.' },
    ],
  },
  79: {
    reading2: 'In deze aflevering maken de ouders ruzie over het avondeten. Het oudste kind moet haar huiswerk maken, maar zij wil liever buiten spelen. Uiteindelijk eten zij samen en iedereen is weer rustig. De grap zit in de laatste zin.',
    check: { before: 'Het oudste kind moet haar', after: 'maken.', options: ['huiswerk', 'avondeten', 'grap'], answer: 'huiswerk', translation: 'The oldest child has to do her homework.' },
    listening: [
      { speaker: 'A', text: 'Wat gebeurt er in deze aflevering?', translation: 'What happens in this episode?' },
      { speaker: 'B', text: 'De ouders maken ruzie over het eten.', translation: 'The parents argue about dinner.' },
    ],
    vocab: [{ nl: 'aflevering', en: 'episode', ar: 'حلقة', article: 'de' }],
  },
  80: {
    reading2: 'In de brugklas is het rooster best vol: acht vakken op één dag. Sommige leerlingen hebben een proefwerk en anderen hebben alleen huiswerk. Op het schoolplein praten zij over het cijfer van de eerste week. Eén jongen zegt dat hij het vet vindt dat de docent ook grapjes maakt.',
    check: { before: 'Sommige leerlingen hebben een', after: '.', options: ['proefwerk', 'pauze', 'rooster'], answer: 'proefwerk', translation: 'Some pupils have a test.' },
    listening: [
      { speaker: 'A', text: 'Hoe was je eerste week?', translation: 'How was your first week?' },
      { speaker: 'B', text: 'Druk, maar wel leuk.', translation: 'Busy, but fun.' },
    ],
  },
  81: {
    reading2: 'De luizenmoeder is de hele week al bezig met het schoolplein. Zij wil dat de ouders samen helpen en geen roddels meer verspreiden. Toch blijft het op de ouderavond niet helemaal rustig. Zij zegt het altijd zo vriendelijk, maar iedereen snapt precies wat zij bedoelt.',
    check: { before: 'Zij wil dat de ouders samen', after: '.', options: ['helpen', 'helpt', 'geholpen'], answer: 'helpen', translation: 'She wants the parents to help together.' },
    listening: [
      { speaker: 'A', text: 'Wat vindt de luizenmoeder ervan?', translation: 'What does the school-gate mum think of it?' },
      { speaker: 'B', text: 'Zij wil dat iedereen meedoet en niet roddelt.', translation: 'She wants everyone to join in and not gossip.' },
    ],
    vocab: [{ nl: 'roddel', en: 'gossip', ar: 'كلام في الناس', article: 'de' }],
  },
  82: {
    reading2: 'Bovendien is thuiswerken goedkoper en bespaart het reistijd. Desondanks werken veel werknemers liever op kantoor, omdat zij het contact met collega\'s missen. Daarom pleit ik voor een tussenweg: twee dagen thuis en drie dagen op kantoor. Kortom, het probleem is niet thuis of niet, maar hoe vaak.',
    check: { before: 'Bovendien is thuiswerken goedkoper en bespaart het', after: '.', options: ['reistijd', 'contact', 'moeite'], answer: 'reistijd', translation: 'Moreover, working from home is cheaper and saves travel time.' },
    listening: [
      { speaker: 'A', text: 'Wat is uw standpunt?', translation: 'What is your position?' },
      { speaker: 'B', text: 'Ik ben voor een tussenweg.', translation: 'I am in favour of a middle way.' },
    ],
    vocab: [{ nl: 'pleiten voor', en: 'to argue for', ar: 'يطالب بـ', article: null }],
  },
  83: {
    reading2: 'Hoewel veel bedrijven thuiswerken toestaan, zijn zij niet verplicht om dat te blijven doen. Tenzij de afspraak in het contract staat, kan de werkgever het beleid wijzigen. Ondanks deze onzekerheid heeft tweederde van de werknemers de afgelopen twee jaar minimaal één dag thuis gewerkt.',
    check: { before: 'Wij zijn niet verplicht,', after: 'de afspraak in het contract staat.', options: ['tenzij', 'hoewel', 'ondanks'], answer: 'tenzij', translation: 'We are not obliged unless the agreement is in the contract.' },
    listening: [
      { speaker: 'A', text: 'Is de afspraak in het contract opgenomen?', translation: 'Has the agreement been included in the contract?' },
      { speaker: 'B', text: 'Nee, daar hebben wij het niet over gehad.', translation: 'No, we did not discuss it.' },
    ],
    vocab: [
      { nl: 'toestaan', en: 'to permit', ar: 'يسمح', article: null },
      { nl: 'onzekerheid', en: 'uncertainty', ar: 'عدم يقين', article: 'de' },
    ],
  },
  84: {
    reading2: 'Op het gemeentehuis is het altijd druk. Als u een nieuwe ID-kaart nodig hebt, moet u eerst online een afspraak maken. Neem een geldig paspoort en een recente pasfoto mee. Heeft u vragen over de formulieren, dan kunt u bij het loket terecht.',
    check: { before: 'Als u een nieuwe ID-kaart nodig hebt, moet', after: 'eerst een afspraak maken.', options: ['u', 'jij', 'je'], answer: 'u', translation: 'If you need a new ID card, you must make an appointment first.' },
    listening: [
      { speaker: 'A', text: 'Heb ik hiervoor een afspraak nodig?', translation: 'Do I need an appointment for this?' },
      { speaker: 'B', text: 'Ja, u moet online een afspraak maken.', translation: 'Yes, you must make an appointment online.' },
    ],
    vocab: [
      { nl: 'afspraak maken', en: 'to make an appointment', ar: 'يعمل ميعاد', article: null },
      { nl: 'pasfoto', en: 'passport photo', ar: 'صورة شخصية', article: 'de' },
    ],
  },
  85: {
    reading2: 'Ik ben van mening dat iedereen minstens één vreemde taal zou moeten leren. Ten eerste vergroot het je kansen op werk. Daarnaast word je flexibeler, omdat je leert om te gaan met onzekerheid. Natuurlijk kost dat tijd en energie; desondanks vind ik de investering de moeite waard. Kortom, taal leren is geen luxe, maar een sleutel.',
    check: { before: 'Ten eerste vergroot het je kansen op', after: '.', options: ['werk', 'taal', 'tijd'], answer: 'werk', translation: 'Firstly, it increases your chances of work.' },
    listening: [
      { speaker: 'A', text: 'Wat is uw voornaamste argument?', translation: 'What is your main argument?' },
      { speaker: 'B', text: 'Dat je door een taal meer kansen hebt.', translation: 'That a language gives you more opportunities.' },
    ],
    vocab: [
      { nl: 'daarnaast', en: 'besides that', ar: 'وكمان', article: null },
      { nl: 'investering', en: 'investment', ar: 'استثمار', article: 'de' },
    ],
  },
  86: {
    reading2: 'Sommigen zeggen dat thuiswerken lui maakt, maar daar ben ik het niet mee eens. Ik begrijp dat argument wel, maar het bewijs ervoor ontbreekt. Mijn tegenargument is simpel: het gaat niet om waar je werkt, maar om wat je oplevert. Daarom zou ik eerder pleiten voor heldere afspraken dan voor een verbod.',
    check: { before: 'Mijn tegenargument is', after: '.', options: ['simpel', 'simpeler', 'simpelst'], answer: 'simpel', translation: 'My counterargument is simple.' },
    listening: [
      { speaker: 'A', text: 'Wat zegt u daarop?', translation: 'What do you say to that?' },
      { speaker: 'B', text: 'Dat ik het deels eens ben, maar dat het bewijs ontbreekt.', translation: 'That I partly agree, but that the evidence is missing.' },
    ],
    vocab: [{ nl: 'bewijs', en: 'evidence', ar: 'دليل', article: 'het' }],
  },
};
