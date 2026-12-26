import {
  LabelAnalysisMatch,
  LabelAnalysisResult,
  PetIngredientItem,
  PetProfile,
  Verdict,
} from '../types/chewcheck';
import { PET_INGREDIENTS_TR } from './petIngredients.tr';

export const PET_INGREDIENTS: PetIngredientItem[] = [
  // Named quality proteins
  {
    id: 'ing-deboned-chicken',
    name: 'Deboned Chicken',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 12,
    allergenTags: ['Chicken'],
    keywords: ['deboned chicken', 'fresh chicken', 'chicken breast', 'chicken'],
    whyItMatters:
      'High-value named animal protein that supports lean muscle maintenance — unless your pet has a chicken allergy.',
    servingAndPrepTips:
      'Look for named whole meats like deboned chicken among the first 3 ingredients.',
    warningSigns: ['Itchy paws or ear redness if allergic to chicken', 'Soft stool'],
    saferAlternatives: ['Deboned Salmon', 'Deboned Turkey'],
  },
  {
    id: 'ing-chicken-meal',
    name: 'Chicken Meal',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 8,
    allergenTags: ['Chicken'],
    keywords: ['chicken meal', 'poultry meal'],
    whyItMatters:
      'Concentrated, moisture-removed named chicken protein with higher protein density per gram than fresh meat.',
    servingAndPrepTips:
      'Better than vague "meat meal" or "animal by-product meal", but triggers chicken allergies.',
    warningSigns: ['Scratching or GI upset in chicken-sensitive pets'],
    saferAlternatives: ['Salmon Meal', 'Lamb Meal'],
  },
  {
    id: 'ing-deboned-salmon',
    name: 'Deboned Salmon',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 13,
    allergenTags: ['Fish'],
    keywords: ['deboned salmon', 'salmon', 'fresh salmon'],
    whyItMatters:
      'Omega-3 rich animal protein that supports skin barrier health, coat shine, and joint mobility.',
    servingAndPrepTips:
      'Often used in limited-ingredient diets for pets sensitive to chicken or beef.',
    warningSigns: ['Itching or loose stool if fish-allergic'],
    saferAlternatives: ['Deboned Turkey', 'Deboned Lamb'],
  },
  {
    id: 'ing-deboned-turkey',
    name: 'Deboned Turkey',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 12,
    allergenTags: [],
    keywords: ['deboned turkey', 'turkey', 'turkey meal'],
    whyItMatters:
      'Lean, digestible animal protein widely tolerated by pets with beef or chicken sensitivities.',
    servingAndPrepTips:
      'Great primary protein for sensitive stomach or weight control recipes.',
    warningSigns: ['Rare intolerance if allergic to poultry broadly'],
    saferAlternatives: ['Deboned Salmon', 'Deboned Duck'],
  },
  {
    id: 'ing-deboned-beef',
    name: 'Beef / Beef Meal',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 10,
    allergenTags: ['Beef'],
    keywords: ['deboned beef', 'beef meal', 'beef', 'beef liver'],
    whyItMatters:
      'Named red meat protein rich in iron, zinc, and B vitamins. Also one of the top common food allergens in dogs.',
    servingAndPrepTips:
      'Check if your pet has itching or ear infections when eating beef-based recipes.',
    warningSigns: ['Itching, paw licking, or chronic ear irritation if beef-allergic'],
    saferAlternatives: ['Deboned Salmon', 'Deboned Turkey'],
  },
  {
    id: 'ing-deboned-lamb',
    name: 'Deboned Lamb / Lamb Meal',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 11,
    allergenTags: [],
    keywords: ['deboned lamb', 'lamb meal', 'lamb'],
    whyItMatters:
      'Named novel protein commonly used for dogs and cats transitioning off chicken or beef.',
    servingAndPrepTips:
      'Pair with simple carbs like sweet potato or brown rice for sensitive digestion.',
    warningSigns: ['Mild GI upset during sudden diet switch'],
    saferAlternatives: ['Deboned Turkey', 'Deboned Salmon'],
  },
  {
    id: 'ing-duck',
    name: 'Duck / Duck Meal',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 11,
    allergenTags: [],
    keywords: ['deboned duck', 'duck meal', 'duck'],
    whyItMatters:
      'Rich, digestible novel protein favored in allergy-friendly limited-ingredient diets.',
    servingAndPrepTips:
      'Slightly higher in fat than turkey — monitor portions for weight control.',
    warningSigns: ['Soft stool if diet is too rich'],
    saferAlternatives: ['Deboned Turkey', 'Deboned Lamb'],
  },
  {
    id: 'ing-whitefish',
    name: 'Whitefish / Menhaden Fish Meal',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 10,
    allergenTags: ['Fish'],
    keywords: ['whitefish', 'menhaden', 'fish meal', 'ocean fish', 'herring', 'sardine'],
    whyItMatters:
      'High-quality marine protein supplying natural EPA and DHA fatty acids.',
    servingAndPrepTips:
      'Ideal for shiny coat support, though avoid if fish is listed as an allergen.',
    warningSigns: ['Allergic scratching if fish-sensitive'],
    saferAlternatives: ['Deboned Turkey', 'Deboned Lamb'],
  },
  {
    id: 'ing-taurine',
    name: 'Taurine',
    category: 'Supplement',
    verdict: 'safe',
    scoreImpact: 10,
    allergenTags: [],
    keywords: ['taurine'],
    whyItMatters:
      'Essential amino acid vital for heart muscle strength, eye health, and reproduction — critically essential for cats and beneficial for dogs.',
    servingAndPrepTips:
      'Always verify taurine is listed in cat food and grain-free dog diets.',
    warningSigns: ['Deficiency leads to heart and vision problems over time'],
    saferAlternatives: ['Deboned Salmon', 'Deboned Turkey'],
  },
  {
    id: 'ing-salmon-oil',
    name: 'Salmon Oil',
    category: 'Healthy Fat',
    verdict: 'safe',
    scoreImpact: 9,
    allergenTags: ['Fish'],
    keywords: ['salmon oil', 'fish oil'],
    whyItMatters:
      'Concentrated source of omega-3 fatty acids (EPA/DHA) supporting brain, skin, coat, and joint health.',
    servingAndPrepTips:
      'Check for natural preservation with mixed tocopherols (Vitamin E).',
    warningSigns: ['Fishy odor or mild soft stool if over-supplemented'],
    saferAlternatives: ['Flaxseed'],
  },
  {
    id: 'ing-chicken-fat',
    name: 'Chicken Fat',
    category: 'Healthy Fat',
    verdict: 'safe',
    scoreImpact: 5,
    allergenTags: ['Chicken'],
    keywords: ['chicken fat'],
    whyItMatters:
      'Provides essential linoleic acid (omega-6) and palatability. Pure fat removes most protein, yet ultra-sensitive dogs may still react.',
    servingAndPrepTips:
      'Best preserved naturally with mixed tocopherols rather than BHA/BHT.',
    warningSigns: ['Possible itching in severely chicken-allergic pets'],
    saferAlternatives: ['Salmon Oil', 'Flaxseed'],
  },
  {
    id: 'ing-mixed-tocopherols',
    name: 'Mixed Tocopherols (Vitamin E)',
    category: 'Preservative',
    verdict: 'safe',
    scoreImpact: 8,
    allergenTags: [],
    keywords: ['mixed tocopherols', 'tocopherols', 'vitamin e supplement'],
    whyItMatters:
      'Safe, natural antioxidant preservative used to keep fats fresh without synthetic chemicals.',
    servingAndPrepTips:
      'Green flag on pet food labels — far preferable to BHA, BHT, or ethoxyquin.',
    warningSigns: ['None in normal balanced amounts'],
    saferAlternatives: ['Rosemary Extract'],
  },
  {
    id: 'ing-brown-rice',
    name: 'Brown Rice',
    category: 'Grain',
    verdict: 'safe',
    scoreImpact: 5,
    allergenTags: ['Grain / Wheat'],
    keywords: ['brown rice', 'whole grain brown rice', 'white rice', 'rice'],
    whyItMatters:
      'Digestible whole grain offering steady energy and gentle fiber when no grain allergy exists.',
    servingAndPrepTips:
      'A solid carbohydrate choice unless your pet requires a strict grain-free diet.',
    warningSigns: ['Itching only if specifically grain-sensitive'],
    saferAlternatives: ['Sweet Potato', 'Pumpkin'],
  },
  {
    id: 'ing-oatmeal',
    name: 'Oatmeal / Oats',
    category: 'Grain',
    verdict: 'safe',
    scoreImpact: 6,
    allergenTags: ['Grain / Wheat'],
    keywords: ['oatmeal', 'oats', 'whole oats'],
    whyItMatters:
      'Gentle soluble-fiber grain that soothes digestion and rarely triggers allergies compared to wheat.',
    servingAndPrepTips:
      'Well suited for sensitive stomach formulas (skip if avoiding all grains).',
    warningSigns: ['Avoid on strict grain-free protocols'],
    saferAlternatives: ['Sweet Potato', 'Pumpkin'],
  },
  {
    id: 'ing-sweet-potato',
    name: 'Sweet Potato',
    category: 'Produce',
    verdict: 'safe',
    scoreImpact: 7,
    allergenTags: [],
    keywords: ['sweet potato', 'sweet potatoes'],
    whyItMatters:
      'Nutrient-dense grain-free carbohydrate packed with beta-carotene, vitamin C, and fiber.',
    servingAndPrepTips:
      'Strong ingredient when replacing refined wheat or corn fillers.',
    warningSigns: ['Generally very well tolerated'],
    saferAlternatives: ['Pumpkin', 'Blueberries'],
  },
  {
    id: 'ing-pumpkin',
    name: 'Pumpkin',
    category: 'Produce',
    verdict: 'safe',
    scoreImpact: 8,
    allergenTags: [],
    keywords: ['pumpkin', 'dried pumpkin'],
    whyItMatters:
      'Prebiotic soluble fiber that supports stool consistency and gentle gut comfort.',
    servingAndPrepTips:
      'Great green-flag ingredient for sensitive stomach profiles.',
    warningSigns: ['None in typical formula levels'],
    saferAlternatives: ['Sweet Potato', 'Chicory Root'],
  },
  {
    id: 'ing-flaxseed',
    name: 'Flaxseed',
    category: 'Produce',
    verdict: 'safe',
    scoreImpact: 6,
    allergenTags: [],
    keywords: ['flaxseed', 'ground flaxseed', 'flax'],
    whyItMatters:
      'Adds fiber and plant omega-3 fatty acids for digestive and skin support.',
    servingAndPrepTips:
      'Best alongside fish oil or salmon for complete omega-3 conversion.',
    warningSigns: ['Mild loose stool only in excessive amounts'],
    saferAlternatives: ['Salmon Oil', 'Pumpkin'],
  },
  {
    id: 'ing-chicory-root',
    name: 'Dried Chicory Root (Inulin)',
    category: 'Prebiotic',
    verdict: 'safe',
    scoreImpact: 6,
    allergenTags: [],
    keywords: ['chicory root', 'dried chicory root', 'inulin', 'prebiotic'],
    whyItMatters:
      'Natural prebiotic fiber that nourishes beneficial gut bacteria.',
    servingAndPrepTips:
      'Especially helpful in formulas designed for sensitive digestion.',
    warningSigns: ['Mild gas if transitioning too quickly'],
    saferAlternatives: ['Pumpkin'],
  },
  {
    id: 'ing-blueberries',
    name: 'Blueberries / Cranberries',
    category: 'Produce',
    verdict: 'safe',
    scoreImpact: 5,
    allergenTags: [],
    keywords: ['blueberries', 'blueberry', 'cranberries', 'cranberry'],
    whyItMatters:
      'Whole-fruit antioxidant sources that support urinary tract and immune health.',
    servingAndPrepTips:
      'Nice bonus micro-ingredient behind solid animal proteins.',
    warningSigns: ['Minimal risk'],
    saferAlternatives: ['Pumpkin', 'Sweet Potato'],
  },
  {
    id: 'ing-eggs',
    name: 'Dried Egg Product',
    category: 'Protein',
    verdict: 'safe',
    scoreImpact: 7,
    allergenTags: [],
    keywords: ['dried egg', 'egg product', 'whole egg'],
    whyItMatters:
      'Highly bioavailable amino acid source that boosts overall protein quality.',
    servingAndPrepTips:
      'Easy to digest for most dogs and cats.',
    warningSigns: ['Rare egg allergy itching'],
    saferAlternatives: ['Deboned Turkey', 'Deboned Salmon'],
  },

  // --- Caution Ingredients & Fillers ---
  {
    id: 'ing-by-product',
    name: 'Meat By-Product Meal',
    category: 'Filler / Protein',
    verdict: 'caution',
    scoreImpact: -10,
    allergenTags: [],
    keywords: ['meat by-product', 'by-product meal', 'animal by-product', 'meat meal', 'poultry by-product'],
    whyItMatters:
      'Unnamed generic by-product meals can vary wildly in source animal and nutrient consistency between batches.',
    servingAndPrepTips:
      'Prefer specific named organs or named meals (e.g. Chicken Meal, Turkey Liver) for predictable allergen safety.',
    warningSigns: ['Hard to identify allergen source if itching occurs'],
    saferAlternatives: ['Chicken Meal', 'Deboned Turkey'],
  },
  {
    id: 'ing-wheat-gluten',
    name: 'Wheat / Wheat Gluten',
    category: 'Grain / Filler',
    verdict: 'caution',
    scoreImpact: -8,
    allergenTags: ['Grain / Wheat'],
    keywords: ['wheat gluten', 'wheat flour', 'ground wheat', 'wheat middlings', 'wheat'],
    whyItMatters:
      'Common inexpensive plant protein binder and frequent trigger for grain-sensitive dogs.',
    servingAndPrepTips:
      'Check if higher on the ingredient list than meat — that inflates protein % using plant gluten.',
    warningSigns: ['Itchy skin, ear redness, or loose stools'],
    saferAlternatives: ['Brown Rice', 'Sweet Potato'],
  },
  {
    id: 'ing-corn-gluten',
    name: 'Corn / Corn Gluten Meal',
    category: 'Grain / Filler',
    verdict: 'caution',
    scoreImpact: -9,
    allergenTags: ['Corn', 'Grain / Wheat'],
    keywords: ['corn gluten meal', 'ground corn', 'yellow corn', 'corn meal', 'whole grain corn', 'corn'],
    whyItMatters:
      'Low-cost plant protein filler with lower amino acid bioavailability than named meat, and a common sensitivity trigger.',
    servingAndPrepTips:
      'Fine as a minor energy source for tolerant dogs, but avoid as a top-3 ingredient or for corn-sensitive pets.',
    warningSigns: ['Gas, itching, or frequent soft stools'],
    saferAlternatives: ['Oatmeal / Oats', 'Sweet Potato'],
  },
  {
    id: 'ing-soybean-meal',
    name: 'Soy / Soybean Meal',
    category: 'Filler / Legume',
    verdict: 'caution',
    scoreImpact: -9,
    allergenTags: ['Soy'],
    keywords: ['soybean meal', 'soy flour', 'soy protein', 'soybean oil', 'soy'],
    whyItMatters:
      'Cheap plant protein filler commonly linked to food allergies and digestive gas in sensitive dogs and cats.',
    servingAndPrepTips:
      'Skip if your pet has soy listed in their allergy profile.',
    warningSigns: ['Gas, skin itching, or loose stool'],
    saferAlternatives: ['Deboned Turkey', 'Sweet Potato'],
  },
  {
    id: 'ing-whey-dairy',
    name: 'Whey / Dried Dairy',
    category: 'Dairy',
    verdict: 'caution',
    scoreImpact: -5,
    allergenTags: ['Dairy'],
    keywords: ['whey', 'dried milk', 'cheese powder', 'dairy'],
    whyItMatters:
      'Milk-derived flavor or protein additive that can irritate lactose-intolerant or dairy-allergic pets.',
    servingAndPrepTips:
      'Watch out for whey or cheese dust in crunchy treats.',
    warningSigns: ['Gas or soft stool'],
    saferAlternatives: ['Deboned Chicken', 'Pumpkin'],
  },
  {
    id: 'ing-pea-protein',
    name: 'Pea Protein / Split Peas',
    category: 'Legume',
    verdict: 'caution',
    scoreImpact: -4,
    allergenTags: [],
    keywords: ['pea protein', 'peas', 'yellow peas', 'split peas', 'lentils'],
    whyItMatters:
      'Plant protein often used in grain-free formulas; moderate amounts are safe, but heavy reliance at the top of the label can displace animal protein.',
    servingAndPrepTips:
      'Confirm meat remains the primary protein and taurine is supplemented.',
    warningSigns: ['Digestive gas if concentrated'],
    saferAlternatives: ['Deboned Turkey', 'Sweet Potato'],
  },
  {
    id: 'ing-carrageenan',
    name: 'Carrageenan',
    category: 'Thickener',
    verdict: 'caution',
    scoreImpact: -8,
    allergenTags: [],
    keywords: ['carrageenan'],
    whyItMatters:
      'Seaweed-derived thickener used in wet foods that some pets with sensitive GI tracts react to with loose stool or inflammation.',
    servingAndPrepTips:
      'For sensitive stomachs, consider wet foods thickened with agar-agar or pumpkin instead.',
    warningSigns: ['Diarrhea or soft stools in sensitive pets'],
    saferAlternatives: ['Pumpkin', 'Sweet Potato'],
  },
  {
    id: 'ing-brewers-rice',
    name: 'Brewers Rice',
    category: 'Filler',
    verdict: 'caution',
    scoreImpact: -5,
    allergenTags: ['Grain / Wheat'],
    keywords: ['brewers rice'],
    whyItMatters:
      'Processed rice fragments left over from milling — digestible, but less nutrient-rich than whole brown rice.',
    servingAndPrepTips:
      'Acceptable as a minor binder; prefer whole grains or sweet potato.',
    warningSigns: ['Low fiber/micronutrient density if dominating label'],
    saferAlternatives: ['Brown Rice', 'Oatmeal / Oats'],
  },
  {
    id: 'ing-salt-additive',
    name: 'Added Salt',
    category: 'Seasoning',
    verdict: 'caution',
    scoreImpact: -2,
    allergenTags: [],
    keywords: ['salt', 'sodium chloride'],
    whyItMatters:
      'Small trace amounts support electrolyte balance, but excessive salt near the middle of the ingredient list can burden senior kidneys.',
    servingAndPrepTips:
      'Lower-sodium recipes are best for Senior / Kidney Care pets.',
    warningSigns: ['Increased thirst if excessively salted'],
    saferAlternatives: ['Mixed Tocopherols (Vitamin E)'],
  },

  // --- Avoid / Watch-Out Additives ---
  {
    id: 'ing-bha-bht',
    name: 'BHA / BHT / Ethoxyquin',
    category: 'Synthetic Preservative',
    verdict: 'avoid',
    scoreImpact: -24,
    allergenTags: [],
    keywords: ['bha', 'bht', 'ethoxyquin', 'butylated hydroxyanisole', 'butylated hydroxytoluene'],
    whyItMatters:
      'Controversial synthetic preservatives flagged for long-term safety concerns when natural preservatives like Vitamin E work cleanly.',
    servingAndPrepTips:
      'Choose foods preserved with mixed tocopherols (Vitamin E) or rosemary extract instead.',
    warningSigns: ['No immediate reaction, long-term cumulative risk'],
    saferAlternatives: ['Mixed Tocopherols (Vitamin E)'],
  },
  {
    id: 'ing-propylene-glycol',
    name: 'Propylene Glycol',
    category: 'Additive',
    verdict: 'avoid',
    scoreImpact: -22,
    allergenTags: [],
    keywords: ['propylene glycol'],
    whyItMatters:
      'Moistening additive banned in cat food by the FDA due to red blood cell damage (Heinz body anemia) and unnecessary in dog treats.',
    servingAndPrepTips:
      'Avoid semi-moist treats and low-grade kibbles listing propylene glycol.',
    warningSigns: ['Lethargy or pale gums (especially in cats)', 'Excessive thirst'],
    saferAlternatives: ['Pumpkin', 'Mixed Tocopherols (Vitamin E)'],
  },
  {
    id: 'ing-artificial-colors',
    name: 'Artificial Food Dyes (Red 40, Yellow 5)',
    category: 'Coloring',
    verdict: 'avoid',
    scoreImpact: -18,
    allergenTags: [],
    keywords: ['red 40', 'yellow 5', 'yellow 6', 'blue 2', 'artificial color', 'caramel color', 'food dye'],
    whyItMatters:
      'Pets do not care about kibble color — dyes are purely cosmetic for humans and linked to unnecessary sensitivities.',
    servingAndPrepTips:
      'Always favor naturally colored brown/tan kibbles free from FD&C dyes.',
    warningSigns: ['Occasional allergic skin or GI sensitivity'],
    saferAlternatives: ['Blueberries / Cranberries', 'Sweet Potato'],
  },
  {
    id: 'ing-corn-syrup',
    name: 'Corn Syrup / Added Sugar',
    category: 'Sweetener',
    verdict: 'avoid',
    scoreImpact: -18,
    allergenTags: ['Corn'],
    keywords: ['corn syrup', 'high fructose', 'sugar', 'sucrose', 'dextrose', 'molasses'],
    whyItMatters:
      'Added sweeteners drive weight gain, tooth decay, and blood sugar spikes without helping your pet.',
    servingAndPrepTips:
      'Avoid soft treats and lower-tier kibbles sweetened with corn syrup or cane sugar.',
    warningSigns: ['Hyperactivity, weight gain, or dental plaque'],
    saferAlternatives: ['Sweet Potato', 'Pumpkin'],
  },
  {
    id: 'ing-onion-garlic-powder',
    name: 'Onion / Garlic Powder',
    category: 'Toxic Seasoning',
    verdict: 'avoid',
    scoreImpact: -30,
    allergenTags: [],
    keywords: ['onion powder', 'garlic powder', 'onion extract', 'garlic oil'],
    whyItMatters:
      'Allium powders are concentrated toxins that damage red blood cells and risk hemolytic anemia in both dogs and especially cats.',
    servingAndPrepTips:
      'Check flavored gravies, dental chews, and meat broths closely for hidden onion/garlic powder.',
    warningSigns: ['Pale gums', 'Weakness', 'Vomiting or dark urine'],
    saferAlternatives: ['Deboned Turkey', 'Salmon Oil'],
  },
  {
    id: 'ing-xylitol-pet',
    name: 'Xylitol / Birch Sugar',
    category: 'Toxic Sweetener',
    verdict: 'avoid',
    scoreImpact: -35,
    allergenTags: [],
    keywords: ['xylitol', 'birch sugar'],
    whyItMatters:
      'Extremely dangerous sweetener causing rapid insulin drop and liver injury in dogs.',
    servingAndPrepTips:
      'Check dental chews, wipes, and peanut-butter flavored items for xylitol.',
    warningSigns: ['Sudden weakness, wobbling, vomiting, seizures'],
    saferAlternatives: ['Pumpkin', 'Deboned Chicken'],
  },
  {
    id: 'ing-rendered-fat',
    name: 'Unnamed Animal Fat',
    category: 'Fat / Filler',
    verdict: 'avoid',
    scoreImpact: -14,
    allergenTags: [],
    keywords: ['animal fat', 'animal digest', 'meat and bone meal'],
    whyItMatters:
      'Vague unnamed fats and digests hide species sources, making allergen avoidance impossible and raising quality concerns.',
    servingAndPrepTips:
      'Choose specific fats like Salmon Oil, Chicken Fat (if non-allergic), or Flaxseed.',
    warningSigns: ['Unexplained itching or stomach upset'],
    saferAlternatives: ['Salmon Oil', 'Flaxseed'],
  },
];

export const SAMPLE_PET_LABELS = [
  {
    id: 'sample-clean',
    title: 'Salmon & Pumpkin Sensitive Formula',
    subtitle: 'High-quality limited-ingredient recipe',
    ingredients:
      'Deboned Salmon, Salmon Meal, Sweet Potato, Pumpkin, Oatmeal, Salmon Oil, Flaxseed, Blueberries, Dried Chicory Root, Taurine, Mixed Tocopherols',
  },
  {
    id: 'sample-allergen',
    title: 'Everyday Chicken & Grain Kibble',
    subtitle: 'Tests Chicken, Corn, Soy & Wheat alerts',
    ingredients:
      'Deboned Chicken, Chicken Meal, Ground Corn, Soybean Meal, Wheat Gluten, Chicken Fat, Brewers Rice, Dried Egg Product, Salt, Mixed Tocopherols',
  },
  {
    id: 'sample-watchout',
    title: 'Bargain Bites Soft Treats',
    subtitle: 'Flags synthetic preservatives & dyes',
    ingredients:
      'Meat By-Product Meal, Corn Syrup, Wheat Flour, Animal Fat, Propylene Glycol, Artificial Color Red 40, BHA, BHT, Garlic Powder',
  },
] as const;

export function getPetIngredientById(id: string): PetIngredientItem | undefined {
  return PET_INGREDIENTS.find((item) => item.id === id);
}

const ALLERGEN_SYNONYMS: Record<string, string[]> = {
  chicken: ['chicken', 'poultry', 'tavuk'],
  beef: ['beef', 'bovine', 'sığır', 'dana'],
  'grain / wheat': ['wheat', 'grain', 'barley', 'oat', 'oatmeal', 'oats', 'corn', 'rice', 'rye', 'buğday', 'tahıl', 'yulaf', 'mısır', 'pirinç'],
  dairy: ['dairy', 'milk', 'whey', 'cheese', 'lactose', 'yogurt', 'casein', 'süt', 'peynir', 'yoğurt'],
  fish: ['fish', 'salmon', 'tuna', 'herring', 'sardine', 'menhaden', 'anchovy', 'whitefish', 'balık', 'somon', 'ton'],
  soy: ['soy', 'soybean', 'soya'],
  corn: ['corn', 'maize', 'mısır'],
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Matches a term on word boundaries so short tokens never falsely trigger
 * inside unrelated words (e.g. "oat" won't match "goat", "salt" won't match "unsalted",
 * "rice" won't match "licorice").
 */
export function matchesKeywordBoundary(haystack: string, needle: string): boolean {
  const cleanNeedle = needle.trim().toLowerCase();
  if (!cleanNeedle) return false;
  const escaped = escapeRegExp(cleanNeedle);
  const re = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:$|[^\\p{L}\\p{N}])`, 'iu');
  return re.test(haystack);
}

function matchesAllergy(
  rawIngredient: string,
  allergenTags: string[],
  petAllergy: string
): boolean {
  const normAllergy = petAllergy.trim().toLowerCase();
  if (!normAllergy || normAllergy === 'none / not sure') return false;

  if (allergenTags.some((t) => t.toLowerCase() === normAllergy)) return true;

  const synonyms = ALLERGEN_SYNONYMS[normAllergy];
  if (synonyms) {
    return synonyms.some((syn) => matchesKeywordBoundary(rawIngredient, syn));
  }
  return matchesKeywordBoundary(rawIngredient, normAllergy);
}

export interface AnalyzeLabelOptions {
  t?: (key: keyof import('../i18n/locales/types').Translations, vars?: Record<string, string | number>) => string;
  language?: import('../i18n/languages').LanguageCode;
}

export function analyzePetFoodLabel(
  labelText: string,
  pet: PetProfile,
  productName?: string,
  options?: AnalyzeLabelOptions
): LabelAnalysisResult {
  const t = options?.t;
  const cleaned = labelText
    .replace(/^(ingredients|içindekiler|zutaten|ingrédients|ingredientes|ingredienti|ingrediënten)\s*:?\s*/i, '')
    .replace(/\.$/, '')
    .trim();

  const rawParts = cleaned
    .split(/,|;|\n/)
    .map((p) => p.replace(/\(.*?\)/g, '').trim())
    .filter((p) => p.length >= 2);

  const activeAllergies = pet.allergies.filter(
    (a) => a.trim().toLowerCase() !== 'none / not sure'
  );

  const matches: LabelAnalysisMatch[] = [];
  const allergenBucket = new Map<string, string[]>();
  let score = 68;

  for (const raw of rawParts) {
    const rawLower = raw.toLowerCase();
    const matched = PET_INGREDIENTS.find((ing) => {
      const trItem = PET_INGREDIENTS_TR[ing.id];
      const allKeywords = trItem
        ? [...ing.keywords, ...trItem.keywords]
        : ing.keywords;
      return (
        ing.name.toLowerCase() === rawLower ||
        trItem?.name.toLowerCase() === rawLower ||
        allKeywords.some((k) => matchesKeywordBoundary(rawLower, k))
      );
    });

    const hitAllergy = activeAllergies.find((a) =>
      matchesAllergy(raw, matched?.allergenTags ?? [], a)
    );

    if (hitAllergy) {
      const list = allergenBucket.get(hitAllergy) ?? [];
      list.push(raw);
      allergenBucket.set(hitAllergy, list);
      score -= 12;
    }

    let verdict: Verdict = matched?.verdict ?? 'safe';
    const localizedWhy =
      matched && options?.language === 'tr'
        ? PET_INGREDIENTS_TR[matched.id]?.whyItMatters ?? matched.whyItMatters
        : matched?.whyItMatters;
    let note =
      localizedWhy ??
      (t
        ? t('labelDefaultIngredientNote')
        : 'Standard ingredient — no known toxic flag in our offline database.');

    if (matched) {
      score += matched.scoreImpact > 0 ? Math.min(matched.scoreImpact, 7) : matched.scoreImpact;
    }

    if (hitAllergy) {
      verdict = 'avoid';
      const prefix = t
        ? t('labelAllergyMatchPrefix', { name: pet.name, allergy: hitAllergy })
        : `Matches ${pet.name}'s "${hitAllergy}" allergy profile.`;
      note = `${prefix} ${note}`;
    }

    matches.push({
      rawName: raw,
      matchedIngredient: matched,
      verdict,
      allergenMatch: hitAllergy,
      note,
    });
  }

  // Clamp score to 0–100
  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const hasAvoidIngredient = matches.some((m) => m.verdict === 'avoid');
  const overallVerdict: Verdict =
    finalScore < 45 || allergenBucket.size > 0 || hasAvoidIngredient
      ? allergenBucket.size > 0 || finalScore < 45
        ? 'avoid'
        : 'caution'
      : finalScore >= 72
      ? 'safe'
      : 'caution';

  const allergenAlerts = Array.from(allergenBucket.entries()).map(
    ([allergen, ingredients]) => ({ allergen, ingredients })
  );

  let summary = '';
  if (allergenAlerts.length > 0) {
    const allergensJoined = allergenAlerts.map((a) => a.allergen).join(', ');
    summary = t
      ? t('labelSummaryAllergen', {
          count: allergenAlerts.length,
          name: pet.name,
          allergens: allergensJoined,
        })
      : `Heads up: Found ${allergenAlerts.length} allergen match${
          allergenAlerts.length > 1 ? 'es' : ''
        } for ${pet.name} (${allergensJoined}).`;
  } else if (overallVerdict === 'safe') {
    summary = t
      ? t('labelSummarySafe', { name: pet.name })
      : `Clean formula with strong named ingredients and zero saved allergy matches for ${pet.name}.`;
  } else if (overallVerdict === 'caution') {
    summary = t
      ? t('labelSummaryCaution', { name: pet.name })
      : `Mixed quality formula — contains fillers or additives worth watching for ${pet.name}.`;
  } else {
    summary = t
      ? t('labelSummaryAvoid')
      : `Flagged ingredients detected. Consider a cleaner alternative free from harsh preservatives or dyes.`;
  }

  return {
    id: `label_${Date.now()}`,
    productName:
      productName?.trim() ||
      (t ? t('labelDefaultProductName') : 'Scanned Pet Food Label'),
    rawText: cleaned,
    score: finalScore,
    verdict: overallVerdict,
    summary,
    allergenAlerts,
    ingredients: matches,
    petId: pet.id,
    petName: pet.name,
    createdAt: Date.now(),
  };
}
