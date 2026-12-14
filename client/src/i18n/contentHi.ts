import { ActivityPayload, LanguageCode, TopicDefinition } from '../../../shared/types';

// Natural, warm, child-friendly Hindi translations for all subjects, topics, stories, and activities
const HI_EXACT: Record<string, string> = {
  // Subjects
  'Maths': 'गणित (Maths)',
  'English': 'अंग्रेज़ी (English)',
  'General Knowledge': 'सामान्य ज्ञान (GK)',
  'Environmental Studies (EVS)': 'पर्यावरण अध्ययन (EVS)',
  'Numbers, counting, shapes & puzzles': 'संख्याएँ, गिनती, आकार और पहेलियाँ',
  'Letters A–Z, sounds, words & reading': 'अक्षर A–Z, ध्वनियाँ, शब्द और पढ़ना',
  'Animals, helpers, transport & safety': 'जानवर, मददगार, यातायात और सुरक्षा',
  'Plants, nature, hygiene & Earth care': 'पौधे, प्रकृति, स्वच्छता और धरती की देखभाल',

  // Topic Titles & Descriptions
  'Counting & Numbers (1–100)': 'गिनती और संख्याएँ (1–100)',
  'Count yummy fruits, friendly animals, and recognize numbers 1 to 100.': 'मीठे फल, प्यारे जानवर गिनें और 1 से 100 तक संख्याएँ पहचानें।',
  'Visual Addition': 'चित्रों के साथ जोड़ना (Addition)',
  'Put apples and toys together to see how many there are in total.': 'सेब और खिलौने साथ रखकर गिनें कि कुल कितने हुए।',
  'Visual Subtraction': 'चित्रों के साथ घटाना (Subtraction)',
  'Take away objects gently and see how many remain.': 'कुछ चीज़ें धीरे से हटाएं और देखें कितनी बची हैं।',
  'Equal Groups & Multiplication': 'बराबर समूह और गुणा (Multiplication)',
  'Learn multiplication by counting equal groups of treats and stars.': 'बराबर समूहों में तारे और कुकीज़ गिनकर गुणा सीखें।',
  'Shapes, Size & Sorting': 'आकार, नाप और छँटाई',
  'Spot circles, squares, and triangles in everyday objects and compare sizes.': 'रोज़ की चीज़ों में गोला, चौकोर और त्रिकोण पहचानें तथा बड़ा-छोटा समझें।',
  'Patterns, Measurement & Everyday Maths': 'पैटर्न, माप और रोज़ का गणित',
  'Complete fun color patterns, compare length, and use maths in daily life.': 'रंग और फल के पैटर्न पूरे करें, लंबाई नापें और रोज़ का गणित सीखें।',
  'Alphabet A–Z & Phonics': 'अक्षर A–Z और ध्वनियाँ',
  'Tap letters to hear their sounds, match uppercase & lowercase, and explore A–Z!': 'अक्षर दबाकर उनकी आवाज़ सुनें और बड़े-छोटे अक्षर मिलाएं!',
  'Vowels, Consonants & Spelling': 'स्वर (Vowels), व्यंजन और वर्तनी',
  'Discover the 5 friendly vowels (A, E, I, O, U) and build simple 3-letter words.': 'पाँच स्वर (A, E, I, O, U) जानें और आसान शब्द बनाएं।',
  'Picture Vocabulary: Colors, Animals & Objects': 'चित्र शब्दकोश: रंग, जानवर और वस्तुएँ',
  'Learn everyday words for colors, animals, fruits, vegetables, and body parts.': 'रंग, जानवर, फल, सब्ज़ियाँ और शरीर के अंगों के शब्द सीखें।',
  'Simple Sentences & Reading': 'आसान वाक्य और पढ़ना',
  'Put words together to express feelings, read short sentences, and communicate.': 'शब्दों को जोड़कर छोटे वाक्य बनाएं और बातचीत सीखें।',
  'Animals, Birds, Weather & Seasons': 'जानवर, पक्षी, मौसम और ऋतुएँ',
  'Meet animals and their sounds, colorful birds, and changing weather & seasons.': 'जानवरों की आवाज़ें, रंग-बिरंगे पक्षी और मौसम के बारे में जानें।',
  'Transport, Home Objects & Senses': 'यातायात, घर की चीज़ें और इंद्रियाँ',
  'Explore buses, trains, family members, household items, and our five senses.': 'बस, नाव, हवाई जहाज़, घर की वस्तुएँ और इंद्रियाँ सीखें।',
  'Community Helpers, Habits & Safety': 'समुदाय के मददगार, अच्छी आदतें और सुरक्षा',
  'Learn who helps us when we are sick, good habits, and staying safe every day.': 'बीमार होने पर कौन मदद करता है, अच्छी आदतें और सुरक्षा नियम जानें।',
  'Plants, Parts of a Plant & Water': 'पौधे, पौधे के भाग और पानी',
  'Discover roots, stem, leaves, and flowers, and learn why water keeps everything alive.': 'जड़, तना, पत्तियाँ और फूल पहचानें तथा पानी का महत्व समझें।',
  'Recycling, Living Things & Road Safety': 'रीसाइक्लिंग, सजीव वस्तुएँ और सड़क सुरक्षा',
  'Sort wet and dry waste bins, spot living things, and learn traffic light safety.': 'गीला-सूखा कचरा अलग करें, सजीव वस्तुएँ पहचानें और ट्रैफ़िक नियम सीखें।',
  'Hygiene, Healthy Habits & Daily Life Skills': 'स्वच्छता, स्वस्थ आदतें और दैनिक जीवन कौशल',
  'Practice brushing teeth, washing hands, eating healthy foods, and keeping tidy.': 'दाँत साफ़ करना, हाथ धोना, पौष्टिक भोजन और सफ़ाई की आदतें सीखें।',
  'Habitats, Family, Body & Sky': 'आवास, दिन-रात और हमारी पाँच इंद्रियाँ',
  'Match animals to their homes, explore day and night, and learn our five senses.': 'जानवरों के घर, दिन-रात का आकाश और हमारी इंद्रियाँ पहचानें।',

  // Story & Activity Titles / Instructions / Prompts / Hints / Encouragements
  'Counting Three Red Apples': 'तीन लाल सेब गिनें',
  'Look at the three shiny red apples! Let us count together slowly: One, two, three apples!': 'तीन चमकदार लाल सेब देखें! आइए धीरे-धीरे साथ गिनें: एक, दो, तीन सेब!',
  '1, 2, 3 shiny red apples!': '1, 2, 3 चमकदार लाल सेब!',
  'Six Happy Ducks in the Pond': 'तालाब में छह खुश बत्तखें',
  'Now look at the pond! Let us count the yellow ducks from left to right: One, two, three, four, five, six ducks!': 'अब तालाब देखें! बाएँ से दाएँ पीली बत्तखें गिनें: एक, दो, तीन, चार, पाँच, छह बत्तखें!',
  '1, 2, 3, 4, 5, 6 happy ducks!': '1, 2, 3, 4, 5, 6 प्यारी बत्तखें!',
  'Counting by Tens up to 100': '10 के समूह में 100 तक गिनती',
  'Four baskets of ten berries make ten, twenty, thirty, forty! And on the number line after seventy-nine comes eighty, all the way to one hundred!': 'दस-दस बेरी की चार टोकरियाँ दस, बीस, तीस, चालीस होती हैं! और 79 के बाद 80 आता है!',
  '4 tens = 40! After 79 comes 80!': '4 दहाई = 40! 79 के बाद 80 आता है!',
  'Count the Apples': 'सेब गिनें',
  'Tap each apple to count them, then pick the matching number.': 'हर सेब को छूकर गिनें, फिर सही संख्या चुनें।',
  'Point slowly to each apple: 1, 2, 3!': 'हर सेब पर धीरे से उंगली रखें: 1, 2, 3!',
  'Wonderful counting! Three bright red apples!': 'बहुत बढ़िया गिनती! तीन लाल सेब!',
  'Count the Happy Ducks': 'खुश बत्तखें गिनें',
  'Count all the yellow ducks in the pond. How many ducks do you see?': 'तालाब में सभी पीली बत्तखें गिनें। कितनी बत्तखें हैं?',
  'Count from left to right: 1, 2, 3, 4, 5, 6.': 'बाएँ से दाएँ गिनें: 1, 2, 3, 4, 5, 6।',
  'Great job! Six happy ducks!': 'शाबाश! छह प्यारी बत्तखें!',
  'Two Apples on the Table': 'मेज़ पर दो सेब',
  'We start with two sweet apples on the table.': 'मेज़ पर दो मीठे सेब रखे हैं।',
  'Start with 2 apples.': 'शुरुआत में 2 सेब।',
  'Three More Apples Join!': 'तीन और सेब आ गए!',
  'Now we add three more apples! Addition means putting groups together.': 'अब हम तीन और सेब जोड़ते हैं! जोड़ने का मतलब समूहों को मिलाना है।',
  '2 apples + 3 more apples.': '2 सेब + 3 और सेब।',
  'Count Them All Together': 'सबको साथ गिनें',
  'Let us count them all: one, two, three, four, five! Two plus three equals five.': 'आइए सबको गिनें: एक, दो, तीन, चार, पाँच! दो और तीन मिलाकर पाँच होते हैं।',
  '2 + 3 = 5 apples!': '2 + 3 = 5 सेब!',
  '1 Apple + 2 Apples': '1 सेब + 2 सेब',
  'We have 1 apple and add 2 more apples. How many apples are there now?': 'हमारे पास 1 सेब है और 2 सेब और मिलाए। अब कितने सेब हैं?',
  'Tap the apples to count: 1, then 2, 3!': 'सेब छूकर गिनें: 1, फिर 2, 3!',
  'Yay! 1 plus 2 makes 3 apples!': 'वाह! 1 और 2 मिलकर 3 सेब हुए!',
  '2 Apples + 3 Apples': '2 सेब + 3 सेब',
  'Look at 2 apples and 3 more apples joining. How many apples are there now?': '2 सेब और 3 और सेब मिले। अब कुल कितने सेब हैं?',
  'Start at 2 and count 3 more: 3, 4, 5.': '2 से आगे 3 गिनें: 3, 4, 5।',
  'Great job! 2 + 3 = 5 apples!': 'बहुत अच्छे! 2 + 3 = 5 सेब!',

  // Alphabet & English
  'A is for Apple': 'A से Apple (सेब)',
  'Look at the letter A. A makes the ah sound. A is for a bright red Apple!': 'अक्षर A देखें। A की आवाज़ होती है ऐ। A से Apple यानी लाल सेब!',
  'A — "ah" — A for Apple!': 'A — "ऐ" — A से Apple!',
  'B for Ball, C for Cat': 'B से Ball, C से Cat',
  'B makes the buh sound for Ball! C makes the kuh sound for Cat!': 'B की आवाज़ ब होती है Ball के लिए! C की आवाज़ क होती है Cat के लिए!',
  'B for Ball, C for Cat.': 'B से Ball (गेंद), C से Cat (बिल्ली)।',
  'Big and Small Letters': 'बड़े और छोटे अक्षर',
  'Every letter has a big uppercase twin and a small lowercase twin, like Big A and little a.': 'हर अक्षर का एक बड़ा रूप और एक छोटा रूप होता है, जैसे बड़ा A और छोटा a।',
  'Uppercase A and lowercase a are twins!': 'बड़ा A और छोटा a जुड़वाँ हैं!',
  'Animated Alphabet Cards (A–F)': 'एनिमेटेड अक्षर कार्ड (A–F)',
  'Tap any letter card to hear its sound, then tap the picture that starts with A.': 'किसी भी अक्षर को सुनने के लिए दबाएं, फिर A से शुरू होने वाला चित्र चुनें।',
  'A is for... Apple!': 'A से... Apple (सेब)!',
  'Wonderful! A is for Apple!': 'शाबाश! A से Apple!',

  // GK Doctor example
  'Kind Helpers in Our Town': 'हमारे शहर के प्यारे मददगार',
  'A Doctor checks our heartbeat and helps us feel better when we are sick. A Teacher helps us learn at school. A Farmer grows fresh fruits and vegetables!': 'डॉक्टर बीमार होने पर हमारी देखभाल करते हैं। शिक्षक स्कूल में पढ़ाते हैं। किसान ताज़े फल और सब्ज़ियाँ उगाते हैं!',
  'Doctors, Teachers, and Farmers help our community!': 'डॉक्टर, शिक्षक और किसान हमारी मदद करते हैं!',
  'Who Helps Us When We Are Sick?': 'जब हम बीमार होते हैं तो कौन मदद करता है?',
  'Look at the pictures of a doctor, a teacher, and a farmer. Who helps us when we are sick?': 'डॉक्टर, शिक्षक और किसान के चित्र देखें। बीमार होने पर हमारी मदद कौन करता है?',
  'Who helps us when we are sick?': 'जब हम बीमार होते हैं तो कौन मदद करता है?',
  'Doctor': 'डॉक्टर (Doctor)',
  'Teacher': 'शिक्षक (Teacher)',
  'Farmer': 'किसान (Farmer)',
  'Yes! A Doctor helps us when we are sick!': 'जी हाँ! बीमार होने पर डॉक्टर हमारी मदद करते हैं!',
  'A Doctor cares for us and gives medicine when we feel sick.': 'जब हम बीमार होते हैं तो डॉक्टर हमारी देखभाल करते हैं और दवाई देते हैं।',

  // EVS Plant Parts & Recycling & Road Safety
  'How a Plant Grows': 'पौधा कैसे बढ़ता है',
  'This is a plant. Plants need water and sunlight to grow tall and strong!': 'यह एक पौधा है। पौधों को बढ़ने के लिए पानी और धूप की ज़रूरत होती है!',
  'Plants need water and sunlight to grow.': 'पौधों को बढ़ने के लिए पानी और धूप चाहिए।',
  'Four Main Parts of a Plant': 'पौधे के चार मुख्य भाग',
  'Roots drink water under the soil. The stem holds the plant up. Green leaves catch sunlight. Flowers make pretty petals!': 'जड़ मिट्टी से पानी पीती है। तना पौधे को सीधा रखता है। हरी पत्तियाँ धूप लेती हैं। फूल सुंदर पंखुड़ियाँ बनाते हैं!',
  'Roots, Stem, Leaves, and Flower.': 'जड़, तना, पत्तियाँ और फूल।',
  'Find the Leaves on the Plant': 'पौधे की पत्तियाँ पहचानें',
  'This is a plant. Plants need water and sunlight to grow. Tap the green LEAVES on the plant!': 'यह एक पौधा है। पौधों को बढ़ने के लिए पानी और धूप चाहिए। पौधे की हरी पत्तियों पर टैप करें!',
  'Tap the LEAVES of the plant!': 'पौधे की पत्तियों (Leaves) पर टैप करें!',
  'Look at the green leaf shapes growing on the sides of the stem.': 'तने के दोनों तरफ उगी हरी पत्तियों को देखें।',
  'Great job! Leaves soak up warm sunlight to make food for the plant!': 'शाबाश! पत्तियाँ धूप लेकर पौधे के लिए भोजन बनाती हैं!',
  'Tap the ROOTS of the plant!': 'पौधे की जड़ों (Roots) पर टैप करें!',
  'Tap the FLOWER of the plant!': 'पौधे के फूल (Flower) पर टैप करें!',
  'Wet and Dry Waste Bins': 'गीला और सूखा कचरा डिब्बा',
  'Green bins are for wet food waste like banana peels. Blue bins are for dry recyclable waste like paper and plastic bottles!': 'हरा डिब्बा केले के छिलके जैसे गीले कचरे के लिए है। नीला डिब्बा कागज़ और बोतल जैसे सूखे कचरे के लिए है!',
  'Green Bin = Wet Waste, Blue Bin = Dry Waste.': 'हरा डिब्बा = गीला कचरा, नीला डिब्बा = सूखा कचरा।',
  'Sort Wet and Dry Waste Bins': 'गीला और सूखा कचरा अलग करें',
  'Help keep our Earth clean! Put food peels in the Green Wet Bin and paper or bottles in the Blue Dry Bin.': 'धरती को साफ़ रखें! छिलके हरे गीले डिब्बे में और कागज़-बोतल नीले सूखे डिब्बे में डालें।',
  'Drop each item into the Green (Wet) or Blue (Dry) bin.': 'हर वस्तु को हरे (गीले) या नीले (सूखे) डिब्बे में डालें।',
  'Traffic Light Rules': 'ट्रैफ़िक लाइट के नियम',
  'Red light says STOP. Yellow light says WAIT safely. Green light says GO when the road is clear!': 'लाल बत्ती कहती है रुकें। पीली बत्ती कहती है प्रतीक्षा करें। हरी बत्ती कहती है रास्ता साफ़ होने पर चलें!',
  'Red = Stop, Yellow = Wait, Green = Go.': 'लाल = रुकें, पीली = प्रतीक्षा, हरी = चलें।',
  'Traffic Light Road Safety': 'ट्रैफ़िक लाइट सड़क सुरक्षा',
  'When the traffic light is RED, what does it mean?': 'जब ट्रैफ़िक लाइट लाल होती है, तो इसका क्या मतलब है?',
  'STOP safely': 'सुरक्षित रुकें (STOP)',
  'Run fast': 'तेज़ भागें',
  'Safe choice! Red means STOP!': 'सही चुनाव! लाल बत्ती का मतलब रुकना है!',
};

const ITEM_NOUNS_HI: Record<string, string> = {
  apples: 'सेब',
  ducks: 'बत्तखें',
  cookies: 'कुकीज़',
  birds: 'पक्षी',
  stars: 'तारे',
  balloons: 'गुब्बारे',
};

const WORD_FALLBACK: Array<[RegExp, string]> = [
  [/^Level (\d+): Beginner$/i, 'स्तर $1: शुरुआती'],
  [/^Level (\d+): Foundation$/i, 'स्तर $1: आधारभूत'],
  [/^Level (\d+): Developing$/i, 'स्तर $1: विकासशील'],
  [/^Level (\d+): Intermediate$/i, 'स्तर $1: मध्यम'],
  [/^Level (\d+): Advanced$/i, 'स्तर $1: उन्नत'],
  [/^Level (\d+)$/i, 'स्तर $1'],
  [/^How many (.+) are left\?$/i, 'अब कितने $1 बचे हैं?'],
  [/^How many (.+) are there\?$/i, 'यहाँ कुल कितने $1 हैं?'],
];

export function localizeText(text: string, lang: LanguageCode): string {
  if (lang !== 'hi' || !text) return text;
  if (HI_EXACT[text]) return HI_EXACT[text];
  for (const [pattern, replacement] of WORD_FALLBACK) {
    if (pattern.test(text)) {
      return text.replace(pattern, (_m, g1) =>
        replacement.replace('$1', ITEM_NOUNS_HI[String(g1).toLowerCase()] || g1)
      );
    }
  }
  return text;
}

export function localizeTopic(topic: TopicDefinition, lang: LanguageCode): TopicDefinition {
  if (lang !== 'hi') return topic;
  return {
    ...topic,
    title: localizeText(topic.title, lang),
    shortDescription: localizeText(topic.shortDescription, lang),
    storySteps: topic.storySteps.map((s) => ({
      ...s,
      title: localizeText(s.title, lang),
      narration: localizeText(s.narration, lang),
      caption: localizeText(s.caption, lang),
    })),
    activities: topic.activities.map((a) => localizeActivity(a, lang)),
  };
}

export function localizeActivity(activity: ActivityPayload, lang: LanguageCode): ActivityPayload {
  if (lang !== 'hi') return activity;
  return {
    ...activity,
    title: localizeText(activity.title, lang),
    instructionAudio: localizeText(activity.instructionAudio, lang),
    hintText: localizeText(activity.hintText, lang),
    encouragementText: localizeText(activity.encouragementText, lang),
    quizConfig: activity.quizConfig
      ? {
          ...activity.quizConfig,
          question: localizeText(activity.quizConfig.question, lang),
          explanation: localizeText(activity.quizConfig.explanation, lang),
          options: activity.quizConfig.options.map((o) => ({
            ...o,
            label: localizeText(o.label, lang),
          })),
        }
      : undefined,
    dragSortConfig: activity.dragSortConfig
      ? {
          ...activity.dragSortConfig,
          prompt: localizeText(activity.dragSortConfig.prompt, lang),
          zones: activity.dragSortConfig.zones.map((z) => ({
            ...z,
            label: localizeText(z.label, lang),
          })),
          items: activity.dragSortConfig.items.map((i) => ({
            ...i,
            label: localizeText(i.label, lang),
            speakText: i.speakText ? localizeText(i.speakText, lang) : undefined,
          })),
        }
      : undefined,
    matchPairsConfig: activity.matchPairsConfig
      ? {
          ...activity.matchPairsConfig,
          prompt: localizeText(activity.matchPairsConfig.prompt, lang),
          pairs: activity.matchPairsConfig.pairs.map((p) => ({
            ...p,
            leftLabel: localizeText(p.leftLabel, lang),
            rightLabel: localizeText(p.rightLabel, lang),
            speakText: localizeText(p.speakText, lang),
          })),
        }
      : undefined,
    plantPartsConfig: activity.plantPartsConfig
      ? {
          ...activity.plantPartsConfig,
          prompt: localizeText(activity.plantPartsConfig.prompt, lang),
          partFacts: {
            roots: localizeText(activity.plantPartsConfig.partFacts.roots, lang),
            stem: localizeText(activity.plantPartsConfig.partFacts.stem, lang),
            leaves: localizeText(activity.plantPartsConfig.partFacts.leaves, lang),
            flower: localizeText(activity.plantPartsConfig.partFacts.flower, lang),
          },
        }
      : undefined,
  };
}
