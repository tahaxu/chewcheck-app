import {
  FoodRule,
  HumanFoodItem,
  PetProfile,
  convertWeight,
} from '../types/chewcheck';
import { HUMAN_FOODS_TR } from './foods.tr';
import { TranslateFn, getLocalizedAllergyLabel } from '../i18n/translations';

export const HUMAN_FOODS: HumanFoodItem[] = [
  // --- Top Pantry & Sweets items matching SearchScreen order ---
  {
    id: 'chocolate',
    name: 'Chocolate (Dark / Milk)',
    shortName: 'Chocolate',
    emoji: '🍫',
    category: 'Pantry & Sweets',
    keywords: ['chocolate', 'cocoa', 'dark chocolate', 'milk chocolate', 'baking chocolate', 'brownie', 'mocha'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Contains theobromine and caffeine, which dogs metabolize very slowly. Dark and baking chocolate are the most dangerous.',
      servingAndPrepTips:
        'Never share chocolate, cocoa powder, or baked goods containing chocolate.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Restlessness / hyperactivity',
        'Racing heart rate',
        'Tremors or seizures',
      ],
      saferAlternatives: ['Carob dog treats', 'Plain pumpkin puree'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Contains theobromine and caffeine, both highly toxic to cats even in small amounts. Dark and baking chocolate pose the greatest risk.',
      servingAndPrepTips:
        'Keep all chocolate, cocoa powder, and chocolate-flavored desserts strictly out of reach.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Rapid breathing or heart rate',
        'Restlessness or agitation',
        'Muscle tremors or seizures',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain cooked turkey'],
    },
  },
  {
    id: 'xylitol',
    name: 'Xylitol (Birch Sugar)',
    shortName: 'Xylitol',
    emoji: '🍬',
    category: 'Pantry & Sweets',
    keywords: ['xylitol', 'birch sugar', 'sugar free gum', 'candy', 'sweetener', 'mint', 'peanut butter xylitol'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Triggers a massive, rapid insulin release in dogs causing life-threatening low blood sugar within 10–60 minutes, and can cause liver failure.',
      servingAndPrepTips:
        'Always check sugar-free gum, mints, baked goods, toothpaste, and peanut butter labels for xylitol or birch sugar.',
      warningSigns: [
        'Sudden weakness or collapse',
        'Staggering or loss of coordination',
        'Vomiting',
        'Tremors or seizures',
      ],
      saferAlternatives: ['Xylitol-free peanut butter', 'Apple slices (no seeds)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'While research on cats is more limited than dogs, xylitol is unnecessary and potentially harmful as a sweetener and should always be avoided.',
      servingAndPrepTips:
        'Never offer sugar-free gums, candies, or artificially sweetened baked goods to cats.',
      warningSigns: [
        'Vomiting or nausea',
        'Lethargy or weakness',
        'Loss of appetite',
      ],
      saferAlternatives: ['Freeze-dried salmon', 'Commercial cat treats'],
    },
  },
  {
    id: 'raw-yeast-dough',
    name: 'Raw Yeast Dough',
    shortName: 'Yeast Dough',
    emoji: '🍞',
    category: 'Pantry & Sweets',
    keywords: ['yeast', 'raw dough', 'bread dough', 'pizza dough', 'unbaked bread'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Continues rising in the warm stomach causing severe bloating/torsion, and ferments into ethanol causing dangerous alcohol poisoning.',
      servingAndPrepTips:
        'Keep rising bread or pizza dough safely inside a closed oven or high counter away from curious paws.',
      warningSigns: [
        'Swollen, tight abdomen',
        'Unproductive retching',
        'Drunkenness or wobbling',
        'Slowed breathing or weakness',
      ],
      saferAlternatives: ['White Rice (Cooked)', 'Plain pumpkin puree'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Unbaked yeast dough expands inside the stomach and releases alcohol during fermentation, risking life-threatening toxicity.',
      servingAndPrepTips:
        'Never leave unbaked dough uncovered where cats can jump and nibble.',
      warningSigns: [
        'Distended abdomen',
        'Disorientation or stumbling',
        'Vomiting',
        'Extreme lethargy',
      ],
      saferAlternatives: ['Plain cooked chicken', 'White Rice (Cooked)'],
    },
  },
  {
    id: 'honey',
    name: 'Honey',
    shortName: 'Honey',
    emoji: '🍯',
    category: 'Pantry & Sweets',
    keywords: ['honey', 'raw honey', 'nectar', 'sweet'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Very high in natural sugars. Tiny drops are safe for healthy adult dogs, but raw honey may carry botulism spores harmful to puppies or immunocompromised dogs.',
      servingAndPrepTips:
        'Only use as a rare micro-treat (under 1/2 teaspoon for medium dogs). Avoid completely for puppies, diabetic, or overweight dogs.',
      warningSigns: [
        'Stomach upset or soft stool',
        'Excessive thirst or urination',
        'Weight gain over time',
      ],
      saferAlternatives: ['Blueberries', 'Plain pumpkin puree'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Cats cannot taste sweetness and digest high sugar poorly. Honey offers no nutritional benefit and can upset digestion or worsen blood sugar.',
      servingAndPrepTips:
        'Avoid offering honey as a snack; stick to meat-based treats instead.',
      warningSigns: [
        'Mild diarrhea or vomiting',
        'Decreased appetite',
      ],
      saferAlternatives: ['Plain cooked chicken', 'Freeze-dried salmon'],
    },
  },
  {
    id: 'white-rice',
    name: 'White Rice (Cooked)',
    shortName: 'White Rice',
    emoji: '🍚',
    category: 'Pantry & Sweets',
    keywords: ['rice', 'white rice', 'cooked rice', 'plain rice', 'steamed rice'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Easy-to-digest bland carbohydrate often recommended by vets for short-term digestive recovery.',
      servingAndPrepTips:
        'Serve thoroughly cooked and completely plain — no butter, salt, garlic, oil, or seasoning.',
      warningSigns: [
        'Blood sugar spikes in diabetic dogs if overfed',
        'Mild constipation if fed in excess',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Plain pumpkin puree'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic in small, occasional amounts as a bland binder alongside protein, though cats are obligate carnivores and do not need grains.',
      servingAndPrepTips:
        'Offer only a teaspoon or two plain and fully cooked, mixed with plain meat if vet-approved.',
      warningSigns: [
        'Loose stool if given too much',
        'Low nutritional density if replacing meals',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Plain cooked turkey'],
    },
  },

  // --- Fruits ---
  {
    id: 'grapes-raisins',
    name: 'Grapes & Raisins',
    shortName: 'Grapes',
    emoji: '🍇',
    category: 'Fruits',
    keywords: ['grape', 'grapes', 'raisin', 'raisins', 'currant', 'sultana'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Contains tartaric acid compounds that can cause sudden, severe kidney failure in dogs. There is no known safe dose.',
      servingAndPrepTips:
        'Avoid fresh grapes, dried raisins, trail mix, raisin bread, and grape juice completely.',
      warningSigns: [
        'Repeated vomiting within hours',
        'Lethargy or weakness',
        'Loss of appetite',
        'Decreased or absent urination',
      ],
      saferAlternatives: ['Blueberries', 'Apple slices (no seeds)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Linked to potential kidney toxicity and gastrointestinal distress in cats. No amount is considered worth the risk.',
      servingAndPrepTips:
        'Keep grapes, raisins, and baked goods with raisins out of reach.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Hiding or lethargy',
        'Changes in drinking or urination',
      ],
      saferAlternatives: ['Watermelon (seedless)', 'Freeze-dried chicken'],
    },
  },
  {
    id: 'avocado',
    name: 'Avocado',
    shortName: 'Avocado',
    emoji: '🥑',
    category: 'Fruits',
    keywords: ['avocado', 'guacamole', 'avo'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'The skin, pit, leaves, and bark contain high levels of persin and the large pit is a serious choking/obstruction hazard. High fat flesh can trigger pancreatitis.',
      servingAndPrepTips:
        'Best avoided, especially guacamole (which often has onion and garlic). If ingested, remove skin/pit immediately and monitor closely.',
      warningSigns: [
        'Vomiting or greasy diarrhea',
        'Abdominal discomfort',
        'Coughing or gagging if pit chewed',
      ],
      saferAlternatives: ['Cucumber', 'Plain pumpkin puree'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'High fat content and persin in the skin, pit, and leaves can cause stomach upset, vomiting, and pancreatitis risk in cats.',
      servingAndPrepTips:
        'Do not share avocado flesh, guacamole, skins, or pits with cats.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Reduced appetite',
        'Lethargy',
      ],
      saferAlternatives: ['Plain cooked salmon', 'Plain pumpkin puree'],
    },
  },
  {
    id: 'apple',
    name: 'Apple Slices (No Seeds)',
    shortName: 'Apple',
    emoji: '🍎',
    category: 'Fruits',
    keywords: ['apple', 'apples', 'apple slice', 'green apple', 'red apple'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Crisp, low-calorie source of fiber, vitamin A, and vitamin C that helps freshen breath.',
      servingAndPrepTips:
        'Wash, core, and remove all seeds and stems (seeds contain trace amygdalin). Slice into bite-sized pieces.',
      warningSigns: [
        'Gas or mild diarrhea if overfed',
        'Choking risk from large chunks or core',
      ],
      saferAlternatives: ['Blueberries', 'Carrots'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Plain apple flesh is non-toxic to cats in tiny nibbles, though most cats ignore fruit.',
      servingAndPrepTips:
        'Peel if needed, remove core/seeds completely, and offer at most a pea-sized cube.',
      warningSigns: [
        'Mild stomach upset if given too much',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain cooked turkey'],
    },
  },
  {
    id: 'blueberries',
    name: 'Blueberries',
    shortName: 'Blueberries',
    emoji: '🫐',
    category: 'Fruits',
    keywords: ['blueberry', 'blueberries', 'berry', 'berries'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Rich in antioxidants, fiber, and vitamin C while staying naturally low in calories.',
      servingAndPrepTips:
        'Wash thoroughly and serve fresh or frozen as bite-sized training rewards.',
      warningSigns: [
        'Soft stool if given in large handfuls',
      ],
      saferAlternatives: ['Strawberries', 'Apple Slices (No Seeds)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic and rich in antioxidants; safe as an occasional single-berry curiosity treat.',
      servingAndPrepTips:
        'Wash and mash or halve one berry to avoid choking.',
      warningSigns: [
        'Mild GI upset if overfed',
      ],
      saferAlternatives: ['Freeze-dried salmon', 'Plain boiled chicken'],
    },
  },
  {
    id: 'banana',
    name: 'Banana',
    shortName: 'Banana',
    emoji: '🍌',
    category: 'Fruits',
    keywords: ['banana', 'bananas', 'plantain'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Provides potassium, vitamin B6, and vitamin C, making a soft, dog-friendly occasional treat.',
      servingAndPrepTips:
        'Peel completely and serve small slices. Because of natural sugar, limit treats to under 10% of daily calories.',
      warningSigns: [
        'Constipation or soft stool from excess fiber/sugar',
      ],
      saferAlternatives: ['Blueberries', 'Plain pumpkin puree'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Non-toxic, but high in sugar and starch for obligate carnivores.',
      servingAndPrepTips:
        'Offer no more than a tiny sliver rarely, without peel.',
      warningSigns: [
        'Stomach upset or vomiting if overfed',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Freeze-dried minnows'],
    },
  },
  {
    id: 'strawberries',
    name: 'Strawberries',
    shortName: 'Strawberries',
    emoji: '🍓',
    category: 'Fruits',
    keywords: ['strawberry', 'strawberries'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Low-calorie fruit containing vitamin C, fiber, and a natural enzyme that supports gentle tooth cleaning.',
      servingAndPrepTips:
        'Remove green stems and cut into small pieces. Never serve canned strawberries in syrup.',
      warningSigns: [
        'Mild diarrhea from sugar if fed excessively',
      ],
      saferAlternatives: ['Blueberries', 'Watermelon (Seedless)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic in tiny pieces, though cats gain little nutrition from berries.',
      servingAndPrepTips:
        'Wash, remove stem, and dice a small piece finely.',
      warningSigns: [
        'Mild stomach upset if overfed',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain cooked turkey'],
    },
  },
  {
    id: 'watermelon',
    name: 'Watermelon (Seedless)',
    shortName: 'Watermelon',
    emoji: '🍉',
    category: 'Fruits',
    keywords: ['watermelon', 'melon'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'About 92% water, making it a hydrating, refreshing low-calorie warm-weather snack.',
      servingAndPrepTips:
        'Remove all seeds and tough green rind first to prevent intestinal blockage.',
      warningSigns: [
        'Upset stomach if rind or seeds are swallowed',
      ],
      saferAlternatives: ['Cucumber', 'Blueberries'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Hydrating and non-toxic in tiny seedless cubes with rind removed.',
      servingAndPrepTips:
        'Remove every seed and serve only soft pink flesh in moderation.',
      warningSigns: [
        'Loose stool if given too much',
      ],
      saferAlternatives: ['Plain bone broth (unsalted)', 'Plain cooked chicken'],
    },
  },
  {
    id: 'cherries',
    name: 'Cherries (With Pits)',
    shortName: 'Cherries',
    emoji: '🍒',
    category: 'Fruits',
    keywords: ['cherry', 'cherries', 'cherry pit'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Pits, stems, and leaves contain cyanide compounds and pits pose a serious choking or blockage hazard.',
      servingAndPrepTips:
        'Avoid cherries altogether to prevent accidental pit ingestion.',
      warningSigns: [
        'Difficulty breathing',
        'Bright red gums',
        'Dilated pupils',
        'Vomiting or gagging',
      ],
      saferAlternatives: ['Blueberries', 'Strawberries'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Cherry pits, stems, and leaves contain cyanogenic glycosides that are toxic to cats and risk choking.',
      servingAndPrepTips:
        'Keep fresh and maraschino cherries away from cats.',
      warningSigns: [
        'Dilated pupils',
        'Panting or labored breathing',
        'Vomiting',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain cooked salmon'],
    },
  },
  {
    id: 'citrus',
    name: 'Lemon / Lime',
    shortName: 'Lemon',
    emoji: '🍋',
    category: 'Fruits',
    keywords: ['lemon', 'lime', 'citrus', 'grapefruit', 'orange peel'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Contains citric acid, essential oils, and psoralens that irritate the stomach and can cause nervous system depression in large amounts.',
      servingAndPrepTips:
        'Keep lemons, limes, rinds, and citrus essential oils away from dogs.',
      warningSigns: [
        'Drooling or lip smacking',
        'Vomiting or diarrhea',
        'Light sensitivity or lethargy',
      ],
      saferAlternatives: ['Apple Slices (No Seeds)', 'Blueberries'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Citrus essential oils and psoralens are notably toxic to cats because their livers lack enzymes to break them down.',
      servingAndPrepTips:
        'Avoid citrus fruits, peels, juices, and diffused citrus oils around cats.',
      warningSigns: [
        'Drooling or foaming at the mouth',
        'Vomiting or diarrhea',
        'Weakness or tremors',
      ],
      saferAlternatives: ['Catnip (dried)', 'Freeze-dried salmon'],
    },
  },
  {
    id: 'pineapple',
    name: 'Pineapple',
    shortName: 'Pineapple',
    emoji: '🍍',
    category: 'Fruits',
    keywords: ['pineapple'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Fresh pineapple flesh is safe in small bites and contains bromelain, but it is high in natural sugar and acidity.',
      servingAndPrepTips:
        'Remove prickly skin and hard core; avoid canned pineapple in syrup.',
      warningSigns: [
        'Acid stomach or loose stool',
      ],
      saferAlternatives: ['Blueberries', 'Watermelon (Seedless)'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'High acidity and sugar can irritate a cat’s stomach even though flesh is non-toxic.',
      servingAndPrepTips:
        'Skip as a treat; prefer protein-based snacks.',
      warningSigns: [
        'Vomiting or soft stool',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Plain cooked turkey'],
    },
  },
  {
    id: 'mango',
    name: 'Mango (No Pit)',
    shortName: 'Mango',
    emoji: '🥭',
    category: 'Fruits',
    keywords: ['mango'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Soft sweet source of vitamins A, B6, C, and E when given as occasional peeled cubes.',
      servingAndPrepTips:
        'Peel skin and discard the large hard pit (contains trace cyanide and is a choking risk).',
      warningSigns: [
        'Diarrhea from sugar if overfed',
      ],
      saferAlternatives: ['Apple Slices (No Seeds)', 'Blueberries'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Flesh is non-toxic, yet overly sugary for cats.',
      servingAndPrepTips:
        'Offer at most a tiny bit rarely, without peel or pit.',
      warningSigns: [
        'Mild digestive upset',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain cooked salmon'],
    },
  },

  // --- Vegetables ---
  {
    id: 'onion',
    name: 'Onion',
    shortName: 'Onion',
    emoji: '🧅',
    category: 'Vegetables',
    keywords: ['onion', 'onions', 'shallot', 'scallion', 'chives', 'leek', 'onion powder'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Contains N-propyl disulfide, which destroys red blood cells and causes hemolytic anemia. Raw, cooked, and powdered onion are all toxic.',
      servingAndPrepTips:
        'Never share foods cooked with onions, soups, gravies, baby food, or onion powder.',
      warningSigns: [
        'Pale or yellowish gums',
        'Weakness or rapid exhaustion',
        'Dark reddish-brown urine',
        'Vomiting or rapid breathing',
      ],
      saferAlternatives: ['Carrots', 'Green Beans'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Cats are even more sensitive to Allium species than dogs. Very small amounts of onion or onion powder can trigger severe red blood cell damage.',
      servingAndPrepTips:
        'Strictly avoid all raw, cooked, fried, or powdered onions and chives.',
      warningSigns: [
        'Pale gums or lethargy',
        'Rapid breathing',
        'Loss of appetite or vomiting',
        'Dark urine',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Plain pumpkin puree'],
    },
  },
  {
    id: 'garlic',
    name: 'Garlic',
    shortName: 'Garlic',
    emoji: '🧄',
    category: 'Vegetables',
    keywords: ['garlic', 'garlic powder', 'garlic bread', 'aioli'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Concentrated Allium compound roughly 3–5× more potent than onion; damages red blood cells and causes anemia and GI irritation.',
      servingAndPrepTips:
        'Avoid raw garlic, garlic bread, seasoning blends, and concentrated garlic powder.',
      warningSigns: [
        'Drooling or vomiting',
        'Pale gums',
        'Weakness or collapse',
        'Elevated heart rate',
      ],
      saferAlternatives: ['Carrots', 'Cucumber'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Extremely toxic to cats even in small traces such as broths or seasoning powders; destroys red blood cells.',
      servingAndPrepTips:
        'Double-check broths, meats, and sauces for hidden garlic powder before sharing.',
      warningSigns: [
        'Lethargy or hiding',
        'Vomiting or diarrhea',
        'Pale gums or rapid breathing',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Freeze-dried salmon'],
    },
  },
  {
    id: 'carrots',
    name: 'Carrots',
    shortName: 'Carrots',
    emoji: '🥕',
    category: 'Vegetables',
    keywords: ['carrot', 'carrots', 'baby carrot'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Crunchy, low-calorie source of beta-carotene (vitamin A) and fiber that supports healthy eyes and teeth.',
      servingAndPrepTips:
        'Serve raw in bite-sized sticks or lightly steamed without butter, oil, or seasoning.',
      warningSigns: [
        'Choking risk if swallowed whole by small dogs',
      ],
      saferAlternatives: ['Green Beans', 'Cucumber'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic vegetable when cooked soft and mashed or diced finely.',
      servingAndPrepTips:
        'Always cook carrots thoroughly for cats and avoid seasoning.',
      warningSigns: [
        'Choking risk if served raw and hard',
      ],
      saferAlternatives: ['Plain pumpkin puree', 'Plain boiled chicken'],
    },
  },
  {
    id: 'cucumber',
    name: 'Cucumber',
    shortName: 'Cucumber',
    emoji: '🥒',
    category: 'Vegetables',
    keywords: ['cucumber', 'cucumbers'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Very low in calories and fat with high water content — ideal for dogs on weight control plans.',
      servingAndPrepTips:
        'Wash and slice into thin rounds or bite-sized cubes. Never serve pickled cucumbers.',
      warningSigns: [
        'Mild gas if fed in huge amounts',
      ],
      saferAlternatives: ['Green Beans', 'Carrots'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic and hydrating in tiny peeled bites, though cats prefer meat.',
      servingAndPrepTips:
        'Serve fresh and plain without salt or vinegar.',
      warningSigns: [
        'Minimal risk; avoid pickles due to salt and spices',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain cooked salmon'],
    },
  },
  {
    id: 'pumpkin',
    name: 'Plain Pumpkin Puree',
    shortName: 'Pumpkin',
    emoji: '🎃',
    category: 'Vegetables',
    keywords: ['pumpkin', 'pumpkin puree', 'squash'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Rich in soluble fiber that gently supports regular digestion and firms loose stools.',
      servingAndPrepTips:
        'Use 100% pure cooked pumpkin only — NEVER spiced pumpkin pie filling (may contain nutmeg or xylitol).',
      warningSigns: [
        'Soft stool if given far above vet-guided spoonful',
      ],
      saferAlternatives: ['Sweet Potato (Cooked)', 'White Rice (Cooked)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Often used by vets in small amounts (1/2–1 tsp) to support digestive regularity and hairball passage.',
      servingAndPrepTips:
        'Ensure the label lists only 100% pumpkin — no sugar, salt, or pie spices.',
      warningSigns: [
        'Loose stool if overfed',
      ],
      saferAlternatives: ['Plain boiled chicken', 'White Rice (Cooked)'],
    },
  },
  {
    id: 'sweet-potato',
    name: 'Sweet Potato (Cooked)',
    shortName: 'Sweet Potato',
    emoji: '🍠',
    category: 'Vegetables',
    keywords: ['sweet potato', 'yam'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Packed with dietary fiber, vitamin B6, vitamin C, and beta-carotene for healthy digestion.',
      servingAndPrepTips:
        'Always cook thoroughly, peel, and serve plain without butter, brown sugar, or marshmallows.',
      warningSigns: [
        'Digestive upset if fed raw',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Carrots'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic in tiny cooked amounts, though cats only need minimal plant carbs.',
      servingAndPrepTips:
        'Serve completely plain and well-cooked as an occasional tiny cube.',
      warningSigns: [
        'GI upset if overfed or seasoned',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Plain cooked turkey'],
    },
  },
  {
    id: 'green-beans',
    name: 'Green Beans',
    shortName: 'Green Beans',
    emoji: '🫛',
    category: 'Vegetables',
    keywords: ['green bean', 'green beans', 'string bean'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Low-calorie, fiber-rich vegetable filled with vitamins K and C.',
      servingAndPrepTips:
        'Serve fresh, steamed, or no-salt-added canned, chopped into bite-sized lengths.',
      warningSigns: [
        'High sodium risk only if salted canned beans are used',
      ],
      saferAlternatives: ['Carrots', 'Cucumber'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic when steamed plain and chopped finely.',
      servingAndPrepTips:
        'Avoid oil, garlic, salt, or butter.',
      warningSigns: [
        'Mild gas if fed in excess',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Plain Pumpkin Puree'],
    },
  },
  {
    id: 'broccoli',
    name: 'Broccoli (Plain)',
    shortName: 'Broccoli',
    emoji: '🥦',
    category: 'Vegetables',
    keywords: ['broccoli', 'floret'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Safe in very small plain amounts, but florets contain isothiocyanates that can cause gas and stomach irritation above 10% of daily intake.',
      servingAndPrepTips:
        'Lightly steam small plain florets without butter or garlic seasoning.',
      warningSigns: [
        'Gas or stomach bloating',
        'Vomiting if fed in large amounts',
      ],
      saferAlternatives: ['Green Beans', 'Carrots'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Non-toxic in tiny steamed bites and occasionally appealing for fiber.',
      servingAndPrepTips:
        'Steamed, completely plain, and cut very small.',
      warningSigns: [
        'Mild gas if overfed',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Plain cooked chicken'],
    },
  },
  {
    id: 'raw-potato',
    name: 'Raw / Green Potato',
    shortName: 'Raw Potato',
    emoji: '🥔',
    category: 'Vegetables',
    keywords: ['raw potato', 'green potato', 'potato skin', 'potato peel'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Raw and green potatoes contain solanine, a compound toxic to dogs’ digestive and nervous systems.',
      servingAndPrepTips:
        'Never feed raw potato peels or green sprouts. Plain fully baked/boiled white potato is safer in tiny amounts.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Lethargy or confusion',
        'Slowed heart rate',
      ],
      saferAlternatives: ['Sweet Potato (Cooked)', 'White Rice (Cooked)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Solanine in raw or green potatoes and plants is toxic to cats.',
      servingAndPrepTips:
        'Keep raw potatoes, peels, and sprouts out of reach.',
      warningSigns: [
        'Drooling or vomiting',
        'Diarrhea',
        'Weakness',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Plain boiled chicken'],
    },
  },
  {
    id: 'tomato',
    name: 'Green Tomato & Leaves',
    shortName: 'Tomato',
    emoji: '🍅',
    category: 'Vegetables',
    keywords: ['tomato', 'green tomato', 'tomato leaf', 'tomato plant'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Unripe green tomatoes, stems, and leaves contain tomatine and solanine which can upset digestion or affect heart rhythm. Ripe red flesh is safer in small bites.',
      servingAndPrepTips:
        'Fence off tomato plants in gardens. Never offer sauces containing onion or garlic.',
      warningSigns: [
        'Drooling or vomiting',
        'Loss of coordination',
        'Weakness',
      ],
      saferAlternatives: ['Carrots', 'Cucumber'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Tomato stems, leaves, and unripe green fruit contain solanine/tomatine, which are toxic to cats.',
      servingAndPrepTips:
        'Keep tomato plants and tomato sauces strictly away from cats.',
      warningSigns: [
        'Heavy drooling',
        'Vomiting or diarrhea',
        'Dilated pupils or lethargy',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Plain Pumpkin Puree'],
    },
  },
  {
    id: 'corn',
    name: 'Corn (Off the Cob)',
    shortName: 'Corn',
    emoji: '🌽',
    category: 'Vegetables',
    keywords: ['corn', 'corn cob', 'sweet corn', 'popcorn'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Plain cooked kernels are safe if your dog is not corn-sensitive, but corn cobs are a major cause of life-threatening intestinal blockages.',
      servingAndPrepTips:
        'Cut plain kernels off the cob completely. Skip butter and salt.',
      warningSigns: [
        'Vomiting or abdominal pain if cob swallowed',
        'Itching if corn-allergic',
      ],
      saferAlternatives: ['Green Beans', 'Carrots'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Plain cooked kernels are non-toxic, though starchy and unnecessary for obligate carnivores.',
      servingAndPrepTips:
        'Never allow chewing on corn cobs or buttered popcorn kernels.',
      warningSigns: [
        'Digestive upset or itching in sensitive cats',
      ],
      saferAlternatives: ['Plain cooked turkey', 'Freeze-dried salmon'],
    },
  },
  {
    id: 'wild-mushrooms',
    name: 'Wild Mushrooms',
    shortName: 'Mushrooms',
    emoji: '🍄',
    category: 'Vegetables',
    keywords: ['mushroom', 'mushrooms', 'wild mushroom', 'toadstool', 'fungi'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Many wild mushroom species cause fatal liver failure, kidney injury, or severe neurological symptoms. Plain store-bought white mushrooms are less risky, but seasoned dishes often contain garlic/onion.',
      servingAndPrepTips:
        'Remove wild mushrooms from yards immediately and treat any unknown outdoor mushroom ingestion as an emergency.',
      warningSigns: [
        'Severe vomiting or diarrhea',
        'Drooling or abdominal pain',
        'Jaundice or wobbling',
        'Seizures',
      ],
      saferAlternatives: ['Carrots', 'Green Beans'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Unknown wild mushrooms can be rapidly fatal to cats, causing liver or kidney failure and seizures.',
      servingAndPrepTips:
        'Do not share mushroom dishes and keep cats away from outdoor fungi.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Weakness or tremors',
        'Yellowed eyes or gums',
      ],
      saferAlternatives: ['Plain boiled chicken', 'Freeze-dried chicken'],
    },
  },

  // --- Meat & Fish ---
  {
    id: 'plain-chicken',
    name: 'Plain Boiled Chicken',
    shortName: 'Chicken',
    emoji: '🍗',
    category: 'Meat & Fish',
    keywords: ['chicken', 'boiled chicken', 'cooked chicken', 'chicken breast'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Lean, easily digestible protein often paired with plain white rice during tummy recovery (avoid if your dog has a chicken allergy).',
      servingAndPrepTips:
        'Serve boneless, skinless, thoroughly cooked, and completely plain with no salt, garlic, or oil.',
      warningSigns: [
        'Itching, ear redness, or soft stool if chicken-allergic',
        'Splinter risk from cooked chicken bones',
      ],
      saferAlternatives: ['Plain Cooked Turkey', 'White Rice (Cooked)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Species-appropriate lean protein cats digest easily (avoid if your cat has a chicken allergy).',
      servingAndPrepTips:
        'Cook thoroughly with zero seasoning, remove skin and all bones, and shred finely.',
      warningSigns: [
        'Vomiting or skin scratching if allergic to chicken',
      ],
      saferAlternatives: ['Plain Cooked Turkey', 'Plain Cooked Salmon'],
    },
  },
  {
    id: 'cooked-turkey',
    name: 'Plain Cooked Turkey',
    shortName: 'Turkey',
    emoji: '🦃',
    category: 'Meat & Fish',
    keywords: ['turkey', 'cooked turkey', 'turkey breast'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Lean protein source that is gentle on most stomachs when served unseasoned without skin.',
      servingAndPrepTips:
        'Avoid skin, fatty drippings, stuffing, garlic rubs, and cooked turkey bones.',
      warningSigns: [
        'Pancreatitis risk from fatty skin or gravy',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Pumpkin Puree'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'High-protein, appetizing lean meat great as an occasional topper.',
      servingAndPrepTips:
        'Serve fully cooked white meat, skinless, boneless, and unseasoned.',
      warningSigns: [
        'Stomach upset if seasoned with onion or garlic powder',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Cooked Salmon'],
    },
  },
  {
    id: 'cooked-salmon',
    name: 'Plain Cooked Salmon',
    shortName: 'Salmon',
    emoji: '🐟',
    category: 'Meat & Fish',
    keywords: ['salmon', 'cooked salmon', 'fish'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Rich in omega-3 fatty acids supporting glossy coats, healthy skin, and joint comfort.',
      servingAndPrepTips:
        'Always cook thoroughly (raw salmon can carry parasites causing salmon poisoning disease) and remove all pin bones.',
      warningSigns: [
        'Allergic reaction if fish-sensitive',
        'Vomiting/fever if raw salmon ingested',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Cooked Turkey'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'High in omega-3 fatty acids and taurine-supporting animal protein cats love as a treat.',
      servingAndPrepTips:
        'Cook thoroughly with no oil or salt and debone completely. Keep to occasional treats, not sole diet.',
      warningSigns: [
        'Itching or GI upset if fish-allergic',
      ],
      saferAlternatives: ['Plain Cooked Turkey', 'Plain Boiled Chicken'],
    },
  },
  {
    id: 'cooked-egg',
    name: 'Plain Cooked Egg',
    shortName: 'Eggs',
    emoji: '🥚',
    category: 'Meat & Fish',
    keywords: ['egg', 'eggs', 'scrambled egg', 'boiled egg'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Complete protein containing essential amino acids, fatty acids, and vitamins A and B12.',
      servingAndPrepTips:
        'Serve fully boiled or scrambled plain — no butter, milk, oil, salt, or pepper.',
      warningSigns: [
        'Biotin deficiency/Salmonella risk only with raw eggs',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Cooked Turkey'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Digestible animal protein rich in essential amino acids.',
      servingAndPrepTips:
        'Fully cooked and unseasoned in tiny occasional portions.',
      warningSigns: [
        'Mild upset stomach if cooked in butter or oil',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Cooked Salmon'],
    },
  },
  {
    id: 'cooked-bones',
    name: 'Cooked Bones',
    shortName: 'Cooked Bones',
    emoji: '🦴',
    category: 'Meat & Fish',
    keywords: ['cooked bone', 'chicken bone', 'steak bone', 'pork bone', 'rib bone'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Cooking dries and weakens bone structure so it splinters into sharp shards that can puncture the throat, stomach, or intestines.',
      servingAndPrepTips:
        'Discard cooked bones immediately in a pet-proof trash bin.',
      warningSigns: [
        'Choking or pawing at mouth',
        'Bloody stool or vomiting',
        'Severe abdominal pain',
      ],
      saferAlternatives: ['Carrots', 'Plain Boiled Chicken'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Brittle cooked poultry or fish bones easily splinter and cause life-threatening internal injuries or choking.',
      servingAndPrepTips:
        'Never offer cooked chicken, turkey, or fish bones to cats.',
      warningSigns: [
        'Gagging or drooling',
        'Vomiting',
        'Refusing to eat',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Freeze-dried salmon'],
    },
  },
  {
    id: 'bacon',
    name: 'Bacon / Deli Ham',
    shortName: 'Bacon',
    emoji: '🥓',
    category: 'Meat & Fish',
    keywords: ['bacon', 'ham', 'prosciutto', 'salami', 'sausage', 'deli meat'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Very high in fat, sodium, and preservatives like nitrates — a frequent trigger for painful pancreatitis and excess thirst.',
      servingAndPrepTips:
        'Skip bacon, sausage, and cured deli meats; choose lean unseasoned cooked meats instead.',
      warningSigns: [
        'Vomiting or greasy diarrhea',
        'Hunched posture / belly pain',
        'Excessive thirst',
      ],
      saferAlternatives: ['Plain Cooked Turkey', 'Plain Boiled Chicken'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Excess salt and fat strain feline kidneys and digestive systems, and cured meats often include garlic/onion powder.',
      servingAndPrepTips:
        'Avoid offering bacon, ham, or deli slices.',
      warningSigns: [
        'Extreme thirst',
        'Vomiting or diarrhea',
        'Lethargy',
      ],
      saferAlternatives: ['Plain Cooked Turkey', 'Plain Cooked Salmon'],
    },
  },
  {
    id: 'canned-tuna',
    name: 'Canned Tuna (In Water)',
    shortName: 'Tuna',
    emoji: '🥫',
    category: 'Meat & Fish',
    keywords: ['tuna', 'canned tuna'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'A tiny flake of water-packed tuna is safe occasionally, but tuna carries more mercury and sodium than smaller fish.',
      servingAndPrepTips:
        'Use only plain, unsalted water-packed tuna sparingly — never tuna in oil or with spices.',
      warningSigns: [
        'Upset stomach if packed in oil',
        'Mercury buildup if fed regularly',
      ],
      saferAlternatives: ['Plain Cooked Salmon', 'Plain Boiled Chicken'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Most cats adore tuna, yet human canned tuna lacks taurine/vitamins and can cause mercury exposure or picky eating if fed frequently.',
      servingAndPrepTips:
        'Offer at most a small teaspoon in water as a rare treat or medication helper.',
      warningSigns: [
        'Refusing balanced cat food',
        'Nutrient imbalance if fed daily',
      ],
      saferAlternatives: ['Plain Cooked Salmon', 'Plain Cooked Turkey'],
    },
  },

  // --- Dairy ---
  {
    id: 'cheese',
    name: 'Cheese (Plain / Cottage)',
    shortName: 'Cheese',
    emoji: '🧀',
    category: 'Dairy',
    keywords: ['cheese', 'cheddar', 'mozzarella', 'cottage cheese', 'swiss cheese'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Many dogs tolerate tiny cubes of low-fat plain cheese, but lactose intolerance, high fat, and sodium can cause stomach upset.',
      servingAndPrepTips:
        'Stick to small pea-sized cubes of low-fat mozzarella or plain cottage cheese. Avoid blue cheese, garlic-herb cheese, or dairy-allergic dogs.',
      warningSigns: [
        'Gas or loose stool',
        'Vomiting',
      ],
      saferAlternatives: ['Carrots', 'Plain Boiled Chicken'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Most adult cats are lactose intolerant, making dairy a common trigger for gas and diarrhea.',
      servingAndPrepTips:
        'Limit to an occasional crumb for non-allergic cats; better to skip dairy entirely.',
      warningSigns: [
        'Diarrhea or gas',
        'Vomiting',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain Cooked Turkey'],
    },
  },
  {
    id: 'plain-yogurt',
    name: 'Plain Greek Yogurt',
    shortName: 'Yogurt',
    emoji: '🥛',
    category: 'Dairy',
    keywords: ['yogurt', 'greek yogurt', 'kefir'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Contains live cultures and protein with less lactose than milk, though sensitive dogs can still react to dairy.',
      servingAndPrepTips:
        'Choose plain, unsweetened yogurt ONLY — strictly avoid vanilla/diet yogurts containing xylitol.',
      warningSigns: [
        'Loose stool or gas',
        'Emergency if flavored with xylitol',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Blueberries'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Lower lactose than milk, but many adult cats still digest dairy poorly.',
      servingAndPrepTips:
        'If offered, keep to a tiny lick of plain unsweetened yogurt only.',
      warningSigns: [
        'Diarrhea or vomiting',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Plain Boiled Chicken'],
    },
  },
  {
    id: 'milk',
    name: 'Cow’s Milk / Cream',
    shortName: 'Milk',
    emoji: '🥛',
    category: 'Dairy',
    keywords: ['milk', 'cream', 'heavy cream', 'butter', 'whipped cream'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Adult dogs produce lower lactase levels, so milk and cream frequently trigger digestive distress and excess fat intake.',
      servingAndPrepTips:
        'Always provide fresh water instead of milk bowls.',
      warningSigns: [
        'Gas, bloating, or diarrhea',
        'Vomiting',
      ],
      saferAlternatives: ['Cucumber', 'Watermelon (Seedless)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Despite classic stereotypes, most adult cats are lactose intolerant — milk commonly leads to diarrhea and dehydration.',
      servingAndPrepTips:
        'Skip cow’s milk and offer fresh clean water (or cat-specific lactose-free treats).',
      warningSigns: [
        'Watery diarrhea',
        'Abdominal cramping',
        'Vomiting',
      ],
      saferAlternatives: ['Plain Cooked Turkey', 'Plain Boiled Chicken'],
    },
  },
  {
    id: 'ice-cream',
    name: 'Ice Cream',
    shortName: 'Ice Cream',
    emoji: '🍦',
    category: 'Dairy',
    keywords: ['ice cream', 'gelato', 'frozen yogurt', 'popsicle'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'High sugar, high fat, and dairy upset stomachs — and many flavors hide toxic chocolate, macadamia nuts, raisins, or xylitol.',
      servingAndPrepTips:
        'Freeze plain pumpkin puree or mashed banana slices for a safe summer treat instead.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Rapid toxicity if flavor has chocolate or xylitol',
      ],
      saferAlternatives: ['Blueberries', 'Plain Pumpkin Puree'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Combines lactose, heavy fat, sugar, and sometimes toxic add-ins like chocolate or coffee.',
      servingAndPrepTips:
        'Do not share ice cream with cats.',
      warningSigns: [
        'Diarrhea or vomiting',
        'Lethargy',
      ],
      saferAlternatives: ['Plain Cooked Salmon', 'Freeze-dried chicken'],
    },
  },

  // --- Nuts & Seeds ---
  {
    id: 'macadamia-nuts',
    name: 'Macadamia Nuts',
    shortName: 'Macadamia',
    emoji: '🌰',
    category: 'Nuts & Seeds',
    keywords: ['macadamia', 'macadamia nut', 'white chocolate macadamia'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Uniquely toxic to dogs — even a few nuts can cause severe muscle weakness, hyperthermia, and hind-leg paralysis within 12 hours.',
      servingAndPrepTips:
        'Never share cookies, nut mixes, or chocolates containing macadamia nuts.',
      warningSigns: [
        'Hind-leg weakness or inability to stand',
        'Tremors and high fever',
        'Vomiting or lethargy',
      ],
      saferAlternatives: ['Apple Slices (No Seeds)', 'Carrots'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Very high fat content creates choking and pancreatitis hazards; best kept completely away from cats.',
      servingAndPrepTips:
        'Store nut jars securely away from countertops.',
      warningSigns: [
        'Vomiting or diarrhea',
        'Lethargy',
      ],
      saferAlternatives: ['Freeze-dried salmon', 'Plain Boiled Chicken'],
    },
  },
  {
    id: 'peanut-butter',
    name: 'Peanut Butter (No Xylitol)',
    shortName: 'Peanut Butter',
    emoji: '🥜',
    category: 'Nuts & Seeds',
    keywords: ['peanut butter', 'peanut', 'peanuts'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Plain unsalted peanut butter offers protein and healthy fats — a favorite enrichment treat when verified xylitol-free.',
      servingAndPrepTips:
        'CRITICAL: Always check the label for xylitol (birch sugar). Choose unsalted, unsweetened peanut butter and serve sparingly.',
      warningSigns: [
        'Weight gain if overfed',
        'EMERGENCY if brand contains xylitol',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Apple Slices (No Seeds)'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Thick texture can be sticky/choking-prone and high fat/salt is unnecessary for cats; xylitol brands are unsafe.',
      servingAndPrepTips:
        'Stick to meat-based feline treats instead.',
      warningSigns: [
        'Gagging or mild stomach upset',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Cooked Salmon'],
    },
  },
  {
    id: 'walnuts-pecans',
    name: 'Walnuts / Pecans',
    shortName: 'Walnuts',
    emoji: '🌰',
    category: 'Nuts & Seeds',
    keywords: ['walnut', 'walnuts', 'pecan', 'pecans', 'black walnut'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Prone to mold toxins (tremorgenic mycotoxins), high in fat, and difficult to digest — risking seizures or obstruction.',
      servingAndPrepTips:
        'Avoid sharing walnuts, pecans, or nut-topped desserts.',
      warningSigns: [
        'Tremors or seizures',
        'Vomiting or diarrhea',
        'Abdominal discomfort',
      ],
      saferAlternatives: ['Peanut Butter (No Xylitol)', 'Blueberries'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'High fat and potential mold mycotoxins make walnuts and pecans unsafe for cats.',
      servingAndPrepTips:
        'Keep nut bowls out of reach.',
      warningSigns: [
        'Vomiting',
        'Lethargy or tremors',
      ],
      saferAlternatives: ['Freeze-dried chicken', 'Plain Cooked Turkey'],
    },
  },
  {
    id: 'almonds',
    name: 'Almonds',
    shortName: 'Almonds',
    emoji: '🥜',
    category: 'Nuts & Seeds',
    keywords: ['almond', 'almonds', 'almond butter'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Not strictly toxic like macadamias, but hard to digest, high in fat, and often salted or flavored with garlic/onion.',
      servingAndPrepTips:
        'Do not offer whole almonds; if one drops, monitor for gagging or tummy upset.',
      warningSigns: [
        'Vomiting or gas',
        'Choking hazard in small breeds',
      ],
      saferAlternatives: ['Peanut Butter (No Xylitol)', 'Carrots'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Difficult to digest and poses choking risk without nutritional benefit.',
      servingAndPrepTips:
        'Keep whole almonds and flavored nuts away from cats.',
      warningSigns: [
        'Digestive upset or gagging',
      ],
      saferAlternatives: ['Freeze-dried salmon', 'Plain Boiled Chicken'],
    },
  },
  {
    id: 'chia-seeds',
    name: 'Chia Seeds (Soaked)',
    shortName: 'Chia Seeds',
    emoji: '🌱',
    category: 'Nuts & Seeds',
    keywords: ['chia', 'chia seed', 'chia seeds', 'flaxseed'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Rich in fiber, antioxidants, and plant omega-3s when properly soaked before serving.',
      servingAndPrepTips:
        'Always soak in water for 10+ minutes before offering a tiny pinch — never feed large dry spoonfuls.',
      warningSigns: [
        'Loose stool if given too much',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Blueberries'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Non-toxic in tiny soaked amounts, but cats convert plant omega-3s poorly compared to fish oil.',
      servingAndPrepTips:
        'Skip dry seeds completely; prefer cooked salmon for omega-3s.',
      warningSigns: [
        'Mild GI upset if overfed',
      ],
      saferAlternatives: ['Plain Cooked Salmon', 'Plain Pumpkin Puree'],
    },
  },

  // --- Seasonings ---
  {
    id: 'nutmeg',
    name: 'Nutmeg',
    shortName: 'Nutmeg',
    emoji: '🫚',
    category: 'Seasonings',
    keywords: ['nutmeg', 'pumpkin spice', 'holiday spice'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Contains myristicin, a toxin that can cause disorientation, racing heart rate, high blood pressure, and seizures.',
      servingAndPrepTips:
        'Never share pumpkin pie, eggnog, or baked goods containing nutmeg or pumpkin pie spice.',
      warningSigns: [
        'Disorientation or hallucinations',
        'Dry mouth or racing heart',
        'Abdominal pain or tremors',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Apple Slices (No Seeds)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Myristicin in nutmeg is toxic to cats and affects both the nervous and digestive systems.',
      servingAndPrepTips:
        'Avoid all spiced desserts, eggnog, and seasoning blends containing nutmeg.',
      warningSigns: [
        'Tremors or disorientation',
        'Elevated heart rate',
        'Vomiting',
      ],
      saferAlternatives: ['Plain Pumpkin Puree', 'Plain Boiled Chicken'],
    },
  },
  {
    id: 'salt',
    name: 'Salt / High-Sodium Broth',
    shortName: 'Salt',
    emoji: '🧂',
    category: 'Seasonings',
    keywords: ['salt', 'sea salt', 'soy sauce', 'bouillon', 'broth'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Excess salt leads to dehydration and sodium ion poisoning, especially risky for small dogs or pets with heart or kidney conditions.',
      servingAndPrepTips:
        'Always pick unsalted, onion/garlic-free broth if adding moisture to meals.',
      warningSigns: [
        'Extreme thirst or urination',
        'Vomiting or diarrhea',
        'Tremors or lethargy',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'White Rice (Cooked)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Cats are highly sensitive to excess sodium, risking electrolyte imbalance and stressing feline kidneys.',
      servingAndPrepTips:
        'Avoid soy sauce, chips, bouillon cubes, and salted broths.',
      warningSigns: [
        'Excessive thirst',
        'Vomiting',
        'Wobbliness or lethargy',
      ],
      saferAlternatives: ['Plain Cooked Turkey', 'Plain Cooked Salmon'],
    },
  },
  {
    id: 'cinnamon',
    name: 'Cinnamon',
    shortName: 'Cinnamon',
    emoji: '🪵',
    category: 'Seasonings',
    keywords: ['cinnamon', 'cinnamon roll', 'cinnamon oil'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Small traces of Ceylon cinnamon are generally non-toxic, but ground cinnamon irritates the mouth/lungs and essential oil is dangerous.',
      servingAndPrepTips:
        'Avoid cinnamon sticks, essential oils, and sugary cinnamon baked goods.',
      warningSigns: [
        'Coughing or mouth irritation',
        'Vomiting or low blood sugar in excess',
      ],
      saferAlternatives: ['Apple Slices (No Seeds)', 'Plain Pumpkin Puree'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Cinnamon oils and compounds can irritate a cat’s mouth and liver enzymes struggle to process essential oils.',
      servingAndPrepTips:
        'Keep cinnamon powders, sticks, and diffusers away from cats.',
      warningSigns: [
        'Drooling or pawing at mouth',
        'Vomiting or diarrhea',
        'Lethargy',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Freeze-dried salmon'],
    },
  },
  {
    id: 'coffee-caffeine',
    name: 'Coffee / Tea / Caffeine',
    shortName: 'Coffee',
    emoji: '☕',
    category: 'Seasonings',
    keywords: ['coffee', 'espresso', 'caffeine', 'tea', 'matcha', 'energy drink', 'coffee grounds'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Contains methylxanthines (caffeine) that rapidly overstimulate the heart and central nervous system.',
      servingAndPrepTips:
        'Keep coffee grounds, tea bags, espresso drinks, and energy cans securely sealed.',
      warningSigns: [
        'Restlessness or panting',
        'Racing heart rate',
        'Vomiting or tremors',
        'Seizures',
      ],
      saferAlternatives: ['Watermelon (Seedless)', 'Cucumber'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Cats are highly sensitive to caffeine — even small sips or chewed tea bags can trigger dangerous heart arrhythmias.',
      servingAndPrepTips:
        'Discard used coffee grounds and tea bags in closed bins.',
      warningSigns: [
        'Rapid breathing and heartbeat',
        'Agitation or tremors',
        'Vomiting',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Cooked Salmon'],
    },
  },
  {
    id: 'black-pepper',
    name: 'Black Pepper / Chili',
    shortName: 'Spices',
    emoji: '🌶️',
    category: 'Seasonings',
    keywords: ['pepper', 'black pepper', 'chili', 'cayenne', 'hot sauce', 'spicy'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Causes burning irritation of the mouth, stomach upset, and respiratory discomfort.',
      servingAndPrepTips:
        'Keep all meals shared with pets completely unseasoned before adding pepper or chili.',
      warningSigns: [
        'Sneezing or drooling',
        'Vomiting or diarrhea',
        'Abdominal discomfort',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Carrots'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Capsaicin and spicy oils irritate cats’ sensitive digestive tracts and mouth tissue.',
      servingAndPrepTips:
        'Never offer spicy or peppered foods.',
      warningSigns: [
        'Drooling or gagging',
        'Vomiting or diarrhea',
      ],
      saferAlternatives: ['Plain Boiled Chicken', 'Plain Cooked Turkey'],
    },
  },
];

export const QUICK_CHECK_IDS = [
  'chocolate',
  'grapes-raisins',
  'onion',
  'xylitol',
  'avocado',
  'garlic',
  'cheese',
  'apple',
] as const;

export function getHumanFoodById(id: string): HumanFoodItem | undefined {
  return HUMAN_FOODS.find((f) => f.id === id);
}

function getAllSearchTerms(food: HumanFoodItem): {
  names: string[];
  keywords: string[];
} {
  const tr = HUMAN_FOODS_TR[food.id];
  const names = [food.name.toLowerCase(), food.shortName.toLowerCase()];
  const keywords = food.keywords.map((k) => k.toLowerCase());
  if (tr) {
    names.push(tr.name.toLowerCase(), tr.shortName.toLowerCase());
    for (const k of tr.keywords) keywords.push(k.toLowerCase());
  }
  return { names, keywords };
}

export function findHumanFoodByText(query: string): HumanFoodItem | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    HUMAN_FOODS.find((f) => getAllSearchTerms(f).names.includes(q)) ||
    HUMAN_FOODS.find((f) => getAllSearchTerms(f).keywords.includes(q)) ||
    HUMAN_FOODS.find((f) => {
      const terms = getAllSearchTerms(f);
      return (
        terms.names.some((n) => n.includes(q)) ||
        terms.keywords.some((k) => k.includes(q) || q.includes(k))
      );
    })
  );
}

/**
 * Finds a matching HumanFoodItem for a "Safer Alternatives" chip if it exists in our database.
 */
export function findFoodForAlternative(label: string): HumanFoodItem | undefined {
  const normalized = label.toLowerCase().replace(/\(.*?\)/g, '').trim();
  if (!normalized) return undefined;
  return HUMAN_FOODS.find((f) => {
    const terms = getAllSearchTerms(f);
    return (
      terms.names.some(
        (n) => n.includes(normalized) || normalized.includes(n)
      ) ||
      terms.keywords.some((k) => k === normalized || normalized.includes(k))
    );
  });
}

/**
 * Dynamically adapts species rules with weight, age-stage, and health-tag context.
 */
export function buildPersonalizedFoodRule(
  food: HumanFoodItem,
  pet: PetProfile,
  t?: TranslateFn
): FoodRule {
  const base = pet.species === 'dog' ? food.dog : food.cat;
  const weightKg = convertWeight(pet.weight, pet.weightUnit, 'kg');
  const name = pet.name.trim() || (t ? t('fallbackPetName') : 'your pet');

  const tipExtras: string[] = [];
  const whyExtras: string[] = [];

  if (base.verdict === 'avoid' && weightKg <= 7) {
    whyExtras.push(
      t
        ? t('ruleSmallWeightWarning', {
            name,
            weight: pet.weight,
            unit: pet.weightUnit,
          })
        : `Because ${name} is smaller (${pet.weight} ${pet.weightUnit}), even a tiny amount can reach dangerous levels faster.`
    );
  }
  if (pet.ageStage === 'puppy_kitten') {
    const young = t
      ? pet.species === 'dog'
        ? t('puppy')
        : t('kitten')
      : pet.species === 'dog'
      ? 'puppies'
      : 'kittens';
    tipExtras.push(
      t
        ? t('rulePuppyKittenTip', { young })
        : `Extra caution for ${young}: sensitive stomachs and growing bodies react more strongly.`
    );
  }
  if (pet.ageStage === 'senior' || pet.tags.includes('Senior / Kidney Care')) {
    if (food.category === 'Dairy' || food.category === 'Meat & Fish' || food.id === 'salt') {
      tipExtras.push(
        t
          ? t('ruleSeniorKidneyTip')
          : 'Watch sodium and fat closely to support senior kidney comfort.'
      );
    }
  }
  if (pet.tags.includes('Weight Control') && base.verdict !== 'avoid') {
    tipExtras.push(
      t
        ? t('ruleWeightControlTip')
        : 'Keep portions extra small to stay aligned with weight control goals.'
    );
  }
  if (pet.tags.includes('Sensitive Stomach') && base.verdict !== 'avoid') {
    tipExtras.push(
      t
        ? t('ruleSensitiveStomachTip')
        : 'Introduce only a tiny bite first to check stomach tolerance.'
    );
  }

  // Flag direct allergen overlap if the user logged e.g. Chicken, Fish, or Dairy
  const lowerName = `${food.name} ${food.shortName}`.toLowerCase();
  const matchedAllergy = pet.allergies.find((a) => {
    const al = a.trim().toLowerCase();
    if (!al || al === 'none / not sure') return false;
    if (al === 'dairy') return food.category === 'Dairy' || lowerName.includes('milk') || lowerName.includes('cheese') || lowerName.includes('yogurt') || lowerName.includes('süt') || lowerName.includes('peynir') || lowerName.includes('yoğurt');
    if (al === 'grain / wheat') return food.id === 'raw-yeast-dough' || food.keywords.some((k) => k.includes('wheat') || k.includes('grain') || k.includes('flour'));
    if (al === 'fish') return ['cooked-salmon', 'canned-tuna'].includes(food.id) || lowerName.includes('fish') || lowerName.includes('salmon') || lowerName.includes('tuna') || lowerName.includes('somon') || lowerName.includes('ton');
    if (al === 'chicken') return food.id === 'plain-chicken' || lowerName.includes('chicken') || lowerName.includes('tavuk');
    if (al === 'beef') return lowerName.includes('beef') || lowerName.includes('sığır');
    if (al === 'corn') return food.id === 'corn' || lowerName.includes('corn') || lowerName.includes('mısır');
    if (al === 'soy') return lowerName.includes('soy') || lowerName.includes('soya');
    const token = al.split('/')[0].trim();
    return token.length > 0 && lowerName.includes(token);
  });

  if (matchedAllergy) {
    const displayAllergy = t
      ? getLocalizedAllergyLabel(matchedAllergy, t)
      : matchedAllergy;
    whyExtras.unshift(
      t
        ? t('ruleAllergyAlert', { name, allergy: displayAllergy })
        : `Allergy alert: Matches ${name}'s saved "${displayAllergy}" sensitivity.`
    );
  }

  return {
    verdict: matchedAllergy && base.verdict === 'safe' ? 'caution' : base.verdict,
    whyItMatters: [base.whyItMatters, ...whyExtras].join(' '),
    servingAndPrepTips: [base.servingAndPrepTips, ...tipExtras].join(' '),
    warningSigns: base.warningSigns,
    saferAlternatives: base.saferAlternatives,
  };
}
