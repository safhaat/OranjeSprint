// Per-day growth, Days 6–20: a second reading paragraph, a third reading check and two extra
// listening turns per day. Every paragraph recycles that day's own grammar.
import type { Article } from '../types';

export interface DayGrowth {
  reading2: string;
  check: { before: string; after: string; options: string[]; answer: string; translation?: string };
  listening: { speaker: 'A' | 'B'; text: string; translation: string }[];
  vocab?: { nl: string; en: string; ar: string; article?: Article | null }[];
}

export const GROWTH_1: Record<number, DayGrowth> = {
  6: {
    reading2: 'De volgende dag zie ik Pieter weer. Hij vertelt dat hij in het ziekenhuis werkt en dat hij graag in Utrecht woont. Ik vraag of hij kinderen heeft. Hij zegt nee, maar hij heeft wel een hond.',
    check: { before: 'Ik vraag of hij', after: 'heeft.', options: ['kinderen', 'honden', 'fietsen'], answer: 'kinderen', translation: 'I ask whether he has children.' },
    listening: [
      { speaker: 'A', text: 'Woont u hier lang?', translation: 'Have you lived here long?' },
      { speaker: 'B', text: 'Nee, pas twee maanden.', translation: 'No, only two months.' },
    ],
  },
  7: {
    reading2: 'In de keuken staat een oude tafel. Het licht komt door het grote raam. De stoelen zijn van hout en de vloer is koud. Boven is nog een kleine kamer met een bed.',
    check: { before: 'Het licht komt door het grote', after: '.', options: ['raam', 'tafel', 'bed'], answer: 'raam', translation: 'The light comes through the big window.' },
    listening: [
      { speaker: 'A', text: 'Is de keuken groot?', translation: 'Is the kitchen big?' },
      { speaker: 'B', text: 'Nee, maar hij is wel licht.', translation: 'No, but it is light.' },
    ],
  },
  8: {
    reading2: 'Ik koop ook een klein broodje voor mijn buurvrouw. Het broodje is nog warm. Op de markt zie ik een meisje met een mand vol appels. Zij verkoopt ook bloemen.',
    check: { before: 'Ik koop een klein', after: 'voor mijn buurvrouw.', options: ['broodje', 'huisje', 'kopje'], answer: 'broodje', translation: 'I buy a small roll for my neighbour.' },
    listening: [
      { speaker: 'A', text: 'Heeft u een tasje?', translation: 'Do you have a bag?' },
      { speaker: 'B', text: 'Ja, dat kost tien cent.', translation: 'Yes, that costs ten cents.' },
    ],
    vocab: [{ nl: 'mand', en: 'basket', ar: 'سلة', article: 'de' }],
  },
  9: {
    reading2: 'Om vijf uur ben ik klaar met werken. Ik ga naar huis en kook rijst met groenten. Daarna bel ik mijn zus. Zij komt om half acht met de bus.',
    check: { before: 'Ik bel mijn zus', after: 'ik thuis ben.', options: ['wanneer', 'waarom', 'hoeveel'], answer: 'wanneer', translation: 'I call my sister when I am home.' },
    listening: [
      { speaker: 'A', text: 'Hoe laat begint de film?', translation: 'What time does the film start?' },
      { speaker: 'B', text: 'Om kwart over acht.', translation: 'At a quarter past eight.' },
    ],
    vocab: [{ nl: 'rijst', en: 'rice', ar: 'رز', article: 'de' }],
  },
  10: {
    reading2: 'Vandaag drink ik koffie op het terras. Morgen neem ik thee. In de winter drink ik warme melk. Maar op zondag drink ik altijd water.',
    check: { before: 'Morgen', after: 'ik thee.', options: ['neem', 'nemen', 'neemt'], answer: 'neem', translation: 'Tomorrow I will have tea.' },
    listening: [
      { speaker: 'A', text: 'Wat drink je in de ochtend?', translation: 'What do you drink in the morning?' },
      { speaker: 'B', text: 'Koffie, maar na het eten thee.', translation: 'Coffee, but tea after the meal.' },
    ],
  },
  11: {
    reading2: 'Gisteren ging ik met de fiets naar het centrum. Ik ging eerst naar de markt, daarna naar de bank en toen naar huis. Ik was moe, maar het was een leuke dag.',
    check: { before: 'Ik ging eerst naar de markt,', after: 'naar de bank.', options: ['daarna', 'omdat', 'hoewel'], answer: 'daarna', translation: 'I went to the market first, then to the bank.' },
    listening: [
      { speaker: 'A', text: 'Hoe ga je naar je werk?', translation: 'How do you get to work?' },
      { speaker: 'B', text: 'Met de trein, en dan tien minuten lopen.', translation: 'By train, then a ten-minute walk.' },
    ],
  },
  12: {
    reading2: 'Ik heb vandaag geen tijd, maar ik heb wel een uur in de avond. Ik ga niet naar de sportschool, want ik ben een beetje ziek. Ik drink geen koffie, maar thee met honing.',
    check: { before: 'Ik heb vandaag', after: 'tijd.', options: ['geen', 'niet', 'niks'], answer: 'geen', translation: 'I have no time today.' },
    listening: [
      { speaker: 'A', text: 'Wil je een koekje?', translation: 'Do you want a biscuit?' },
      { speaker: 'B', text: 'Nee, dank je. Ik eet geen suiker.', translation: 'No, thanks. I do not eat sugar.' },
    ],
    vocab: [{ nl: 'honing', en: 'honey', ar: 'عسل', article: 'de' }],
  },
  13: {
    reading2: 'Morgen moet ik vroeg werken, maar ik wil eerst nog sporten. Ik kan om zeven uur naar de sportschool. Daarna moet ik met de bus naar kantoor.',
    check: { before: 'Ik', after: 'om zeven uur naar de sportschool.', options: ['kan', 'moet', 'wil'], answer: 'kan', translation: 'I can go to the gym at seven.' },
    listening: [
      { speaker: 'A', text: 'Kun je vandaag overwerken?', translation: 'Can you work overtime today?' },
      { speaker: 'B', text: 'Nee, ik moet om zes uur thuis zijn.', translation: 'No, I have to be home at six.' },
    ],
    vocab: [{ nl: 'overwerken', en: 'to work overtime', ar: 'يشتغل وقت إضافي', article: null }],
  },
  14: {
    reading2: 'Mag ik u iets vragen? Hoe laat is het spreekuur? Mijn zoontje moet naar de dokter. Hij hoeft niet dringend, maar hij heeft wel koorts.',
    check: { before: 'Mag ik', after: 'iets vragen?', options: ['u', 'jou', 'ik'], answer: 'u', translation: 'May I ask you something?' },
    listening: [
      { speaker: 'A', text: 'Mag ik hier zitten?', translation: 'May I sit here?' },
      { speaker: 'B', text: 'Ja, natuurlijk. De stoel is vrij.', translation: 'Yes, of course. The chair is free.' },
    ],
    vocab: [{ nl: 'zoontje', en: 'little son', ar: 'ابنه الصغير', article: 'het' }],
  },
  15: {
    reading2: 'Mijn naam is Lina. Ik ben achtentwintig jaar en ik kom uit Caïro. Ik woon nu in Rotterdam met mijn man. Ik werk in een winkel en ik leer Nederlands. In het weekend loop ik graag door de stad.',
    check: { before: 'Ik', after: 'nu in Rotterdam.', options: ['woon', 'woont', 'woonde'], answer: 'woon', translation: 'I now live in Rotterdam.' },
    listening: [
      { speaker: 'A', text: 'Hoe heet je?', translation: 'What is your name?' },
      { speaker: 'B', text: 'Ik heet Lina. En jij?', translation: 'My name is Lina. And you?' },
    ],
    vocab: [{ nl: 'achtentwintig', en: 'twenty-eight', ar: 'تمانيتة وعشرين', article: null }],
  },
  16: {
    reading2: 'Ik bel mijn moeder op en zij neemt meteen op. Ik vertel haar dat ik zaterdag langskom. Zij zegt dat zij taart maakt. Ik hang op en ga terug naar mijn werk.',
    check: { before: 'Ik bel mijn moeder', after: '.', options: ['op', 'uit', 'af'], answer: 'op', translation: 'I call my mother.' },
    listening: [
      { speaker: 'A', text: 'Bel je me vanavond op?', translation: 'Will you call me tonight?' },
      { speaker: 'B', text: 'Ja, na het eten.', translation: 'Yes, after dinner.' },
    ],
    vocab: [{ nl: 'taart', en: 'cake', ar: 'تورتة', article: 'de' }],
  },
  17: {
    reading2: 'Mijn ochtend begint om half zeven. Ik sta op, kleed me aan en maak koffie. Dan breng ik de kinderen naar school. Om negen uur zit ik achter mijn bureau.',
    check: { before: 'Ik', after: 'om half zeven op.', options: ['sta', 'stand', 'opsta'], answer: 'sta', translation: 'I get up at half past six.' },
    listening: [
      { speaker: 'A', text: 'Hoe laat staat hij op?', translation: 'What time does he get up?' },
      { speaker: 'B', text: 'Hij staat om zes uur op.', translation: 'He gets up at six.' },
    ],
    vocab: [{ nl: 'bureau', en: 'desk', ar: 'مكتب', article: 'het' }],
  },
  18: {
    reading2: 'Vanavond kom ik bij je langs met een cadeau. Ik neem ook mijn zus mee. Wij eten samen en praten over de vakantie. Ik breng je daarna naar het station.',
    check: { before: 'Ik breng je', after: 'naar het station.', options: ['daarna', 'omdat', 'eerder'], answer: 'daarna', translation: 'I will take you to the station afterwards.' },
    listening: [
      { speaker: 'A', text: 'Kom je vanavond mee?', translation: 'Are you coming along tonight?' },
      { speaker: 'B', text: 'Ja hoor, ik haal je om zeven uur op.', translation: 'Sure, I will pick you up at seven.' },
    ],
    vocab: [{ nl: 'vakantie', en: 'holiday', ar: 'إجازة', article: 'de' }],
  },
  19: {
    reading2: 'Ik kan vanavond niet komen, omdat ik moet werken. Ik bel mijn vriendin op om het af te zeggen. Zij vindt het jammer, maar zij begrijpt het. Morgen spreken wij samen af.',
    check: { before: 'Ik kan niet komen, omdat ik', after: 'werken.', options: ['moet', 'moeten', 'ben'], answer: 'moet', translation: 'I cannot come because I have to work.' },
    listening: [
      { speaker: 'A', text: 'Waarom kom je niet?', translation: 'Why are you not coming?' },
      { speaker: 'B', text: 'Omdat ik eerst mijn zus moet ophalen.', translation: 'Because I have to pick up my sister first.' },
    ],
    vocab: [{ nl: 'jammer', en: 'a pity', ar: 'يا خسارة', article: null }],
  },
  20: {
    reading2: 'Ik heb gisteren mijn kamer geverfd. Eerst heb ik alles leeggemaakt, daarna heb ik de muren geschilderd. Het heeft de hele dag geduurd en nu ben ik moe.',
    check: { before: 'Ik heb mijn kamer', after: '.', options: ['geverfd', 'verven', 'verf'], answer: 'geverfd', translation: 'I painted my room.' },
    listening: [
      { speaker: 'A', text: 'Wat heb je gedaan?', translation: 'What have you done?' },
      { speaker: 'B', text: 'Ik heb de boodschappen gedaan.', translation: 'I did the shopping.' },
    ],
    vocab: [{ nl: 'schilderen', en: 'to paint', ar: 'يدهن', article: null }],
  },
};
