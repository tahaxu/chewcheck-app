import { LanguageCode } from './languages';

export interface Translations {
  // Tabs
  tabHome: string;
  tabSearch: string;
  tabHistory: string;
  tabPets: string;

  // Common
  back: string;
  close: string;
  cancel: string;
  save: string;
  edit: string;
  delete: string;
  active: string;
  ok: string;
  add: string;
  continueBtn: string;
  clear: string;
  errorTitle: string;
  generalDisclaimer: string;
  aiAnalysisBadge: string;
  localReferenceBadge: string;
  quickCheckBadge: string;
  labelScanBadge: string;

  // Species & Age
  dog: string;
  cat: string;
  puppy: string;
  kitten: string;
  adult: string;
  senior: string;

  // Verdicts
  verdictAvoid: string;
  verdictCaution: string;
  verdictSafe: string;
  heroAvoid: string;
  heroCaution: string;
  heroSafe: string;

  // Welcome
  welcomeSubtitle: string;
  welcomeFeat1Title: string;
  welcomeFeat1Desc: string;
  welcomeFeat2Title: string;
  welcomeFeat2Desc: string;
  getStarted: string;
  takes15Seconds: string;
  restorePurchases: string;

  // Home
  searchBarPlaceholder: string; // {name}
  checkHumanFood: string;
  photoOrQuickCheck: string;
  scanFoodLabel: string;
  scoreAndAllergenAlert: string;
  quickChecks: string;
  toxicBannerTitle: string;
  toxicBannerSub: string;
  recentChecks: string;
  seeAll: string;
  emptyRecent: string;
  freeChecksLeft: string; // {left}/{total}
  freeSearchesLeft: string; // {left}/{total}

  // Search
  searchTitle: string;
  searchPlaceholder: string;
  filterAll: string;
  filterHumanFoods: string;
  filterPetIngredients: string;
  filterSafe: string;
  filterCaution: string;
  filterAvoid: string;
  filterFavorites: string;
  filterPetLabels: string;
  catFruits: string;
  catVegetables: string;
  catMeatFish: string;
  catDairy: string;
  catNutsSeeds: string;
  catSeasonings: string;
  askAiTitle: string; // {query}
  askAiSub: string;
  analyzingSearch: string;
  noMatchesTitle: string;
  noMatchesSub: string;
  resetFilters: string;
  invalidSearchTitle: string;

  // Scan
  scanHumanFood: string;
  scanIngredientLabel: string;
  flashOn: string;
  flashOff: string;
  enableLiveCamera: string;
  enterFoodManually: string;
  centerFoodFrame: string;
  alignLabelFrame: string;
  quickTestSamples: string;
  gallery: string;
  typeBtn: string;
  pasteBtn: string;
  analyzingImage: string; // {name}
  analyzingSub: string;
  invalidPhotoTitle: string;
  checkSafety: string;
  analyzeLabel: string;
  productNameOptional: string;
  pasteIngredientsPlaceholder: string;
  typeFoodPlaceholder: string;
  checkFoodFor: string; // {name}
  pasteLabelFor: string; // {name}
  cameraPermTitle: string;
  cameraPermBody: string;
  photosPermTitle: string;
  photosPermBody: string;

  // Results
  humanFoodResult: string;
  petIngredientResult: string;
  labelScoreResult: string;
  emergencyVetInfo: string;
  whyItMatters: string;
  servingAndPrepTips: string;
  warningSigns: string;
  saferAlternatives: string;
  checkForAnotherPet: string;
  scanAnother: string;
  allergenAlertFor: string; // {name}
  ingredientBreakdown: string;
  backToHome: string;
  itemNotFound: string;
  goBack: string;

  // Emergency Info
  emergencyTitle: string;
  emergencyHeroTitle: string;
  emergencyHeroBody: string;
  urgentSymptoms: string;
  emergencyNoteBold: string;
  emergencyNoteBody: string;
  activePetSummaryVet: string;
  findNearbyVet: string;

  // History
  historyTitle: string;
  clearHistoryTitle: string;
  clearHistoryBody: string;
  noFavoritesTitle: string;
  noFavoritesSub: string;
  noHistoryTitle: string;
  noHistorySub: string;
  startACheck: string;

  // Pets
  myPetsTitle: string;
  addPet: string;
  noAllergiesTracked: string;
  allergiesTracked: string; // {count}
  switchActivePet: string;
  editPetProfile: string;
  addPetProfile: string;
  petNameLabel: string;
  weightLabel: string;
  ageStageLabel: string;
  allergiesCommaLabel: string;
  savePetProfile: string;
  cannotDeleteTitle: string;
  cannotDeleteBody: string;

  // Settings
  settingsTitle: string;
  upgradeToPro: string;
  upgradeToProSub: string;
  proActiveTitle: string;
  proActiveSub: string;
  weightUnit: string;
  languageLabel: string;
  selectLanguage: string;
  defaultScanMode: string;
  emergencyInfoFree: string;
  howScoringWorks: string;
  clearScanHistory: string;
  resetAllLocalData: string;
  resetConfirmTitle: string;
  resetConfirmBody: string;
  resetAndReplay: string;
  privacyPolicy: string;
  termsOfUse: string;
  appVersion: string;

  // Paywall
  proBadge: string;
  paywallTitle: string; // {name}
  paywallSubtitle: string; // {price}
  benefit1Title: string;
  benefit1Desc: string;
  benefit2Title: string;
  benefit2Desc: string;
  benefit3Title: string;
  benefit3Desc: string;
  benefit4Title: string;
  benefit4Desc: string;
  weeklyPlan: string;
  perWeek: string;
  yearlyPlan: string;
  perYear: string;
  bestValue: string;
  freeTrialBadge: string;
  billingYearly: string; // {price}
  billingWeekly: string; // {price}
  startFreeTrial: string;
  continueWeekly: string; // {price}
  termsEula: string;
  limitFoodReachedTitle: string;
  limitFoodReachedBody: string;
  limitSearchReachedTitle: string;
  limitSearchReachedBody: string;
}

const en: Translations = {
  tabHome: 'Home',
  tabSearch: 'Search',
  tabHistory: 'History',
  tabPets: 'Pets',

  back: 'Back',
  close: 'Close',
  cancel: 'Cancel',
  save: 'Save',
  edit: 'Edit',
  delete: 'Delete',
  active: 'Active',
  ok: 'OK',
  add: 'Add',
  continueBtn: 'Continue',
  clear: 'Clear',
  errorTitle: 'Notice',
  generalDisclaimer: 'General info only — not veterinary advice.',
  aiAnalysisBadge: 'AI ANALYSIS',
  localReferenceBadge: 'LOCAL REFERENCE',
  quickCheckBadge: 'QUICK CHECK',
  labelScanBadge: 'LABEL SCAN',

  dog: 'Dog',
  cat: 'Cat',
  puppy: 'Puppy',
  kitten: 'Kitten',
  adult: 'Adult',
  senior: 'Senior',

  verdictAvoid: 'AVOID',
  verdictCaution: 'CAUTION',
  verdictSafe: 'SAFE',
  heroAvoid: 'AVOID / TOXIC',
  heroCaution: 'USE CAUTION',
  heroSafe: 'SAFE TO SHARE',

  welcomeSubtitle:
    'Instant human food safety & pet food label checks tailored to your dog or cat.',
  welcomeFeat1Title: 'Check Human Foods',
  welcomeFeat1Desc: 'Safe, Caution, or Avoid tailored to species & weight.',
  welcomeFeat2Title: 'Scan Pet Food Labels',
  welcomeFeat2Desc: 'Score ingredients 0–100 and catch hidden allergens.',
  getStarted: 'Get Started',
  takes15Seconds: 'Takes 15 seconds',
  restorePurchases: 'Restore Purchases',

  searchBarPlaceholder: 'Can {name} eat...? (e.g., grapes, cheese)',
  checkHumanFood: 'Check Human\nFood',
  photoOrQuickCheck: 'Photo or quick check',
  scanFoodLabel: 'Scan Food Label',
  scoreAndAllergenAlert: 'Score & allergen alert',
  quickChecks: 'QUICK CHECKS',
  toxicBannerTitle: 'Think your pet ate something toxic?',
  toxicBannerSub: 'Tap for Emergency Vet Info',
  recentChecks: 'RECENT CHECKS',
  seeAll: 'See All',
  emptyRecent: 'No checks yet. Scan a food, label, or tap a quick check above.',
  freeChecksLeft: '{left}/{total} free checks left',
  freeSearchesLeft: '{left}/{total} free searches left',

  searchTitle: 'Search',
  searchPlaceholder: 'Search foods or ingredients...',
  filterAll: 'All',
  filterHumanFoods: 'Human Foods',
  filterPetIngredients: 'Pet Ingredients',
  filterSafe: 'Safe',
  filterCaution: 'Caution',
  filterAvoid: 'Avoid',
  filterFavorites: 'Favorites',
  filterPetLabels: 'Pet Labels',
  catFruits: 'Fruits',
  catVegetables: 'Vegetables',
  catMeatFish: 'Meat & Fish',
  catDairy: 'Dairy',
  catNutsSeeds: 'Nuts & Seeds',
  catSeasonings: 'Seasonings',
  askAiTitle: 'Analyze "{query}" with AI',
  askAiSub: 'Not sure if it’s safe? Get an instant tailored safety check.',
  analyzingSearch: 'Analyzing "{query}" with AI...',
  noMatchesTitle: 'No offline match found',
  noMatchesSub: 'Tap below to analyze with AI or press search on your keyboard.',
  resetFilters: 'Reset Filters',
  invalidSearchTitle: 'Not a Valid Food or Ingredient',

  scanHumanFood: 'Human Food',
  scanIngredientLabel: 'Ingredient Label',
  flashOn: 'On',
  flashOff: 'Off',
  enableLiveCamera: 'Enable Live Camera',
  enterFoodManually: 'Enter Food Manually',
  centerFoodFrame: 'Center the food item inside the frame',
  alignLabelFrame: 'Align the ingredient label inside the frame',
  quickTestSamples: 'QUICK TEST SAMPLES',
  gallery: 'Gallery',
  typeBtn: 'Type',
  pasteBtn: 'Paste',
  analyzingImage: 'Analyzing for {name}...',
  analyzingSub: 'Identifying product & checking safety rules',
  invalidPhotoTitle: 'Unrecognized or Unrelated Image',
  checkSafety: 'Check Safety',
  analyzeLabel: 'Analyze Label',
  productNameOptional: 'Product name (optional)',
  pasteIngredientsPlaceholder: 'Paste comma-separated ingredients...',
  typeFoodPlaceholder: 'e.g., chocolate, grapes, avocado, cheese...',
  checkFoodFor: 'Check food for {name}',
  pasteLabelFor: 'Paste label for {name}',
  cameraPermTitle: 'Camera Permission Needed',
  cameraPermBody: 'Enable camera access in Settings to scan food or labels.',
  photosPermTitle: 'Photos Permission Needed',
  photosPermBody: 'Enable photo library access to pick a food or label image.',

  humanFoodResult: 'HUMAN FOOD RESULT',
  petIngredientResult: 'PET INGREDIENT RESULT',
  labelScoreResult: 'LABEL SCORE RESULT',
  emergencyVetInfo: 'Emergency Vet Info',
  whyItMatters: 'WHY IT MATTERS',
  servingAndPrepTips: 'SERVING & PREP TIPS',
  warningSigns: 'WARNING SIGNS',
  saferAlternatives: 'SAFER ALTERNATIVES',
  checkForAnotherPet: 'Check for Another Pet',
  scanAnother: 'Scan Another',
  allergenAlertFor: 'Allergen Alert for {name}',
  ingredientBreakdown: 'INGREDIENT BREAKDOWN',
  backToHome: 'Back to Home',
  itemNotFound: 'Item not found',
  goBack: 'Go Back',

  emergencyTitle: 'Emergency Info',
  emergencyHeroTitle: 'Contact a veterinarian immediately',
  emergencyHeroBody:
    'Do not induce vomiting unless specifically instructed by a licensed veterinarian or poison control specialist.',
  urgentSymptoms: 'URGENT SYMPTOMS',
  emergencyNoteBold: 'Important note:',
  emergencyNoteBody:
    'Consultation fees may apply for poison control helplines. Verify current phone numbers & fees on official sites. Outside the US, contact your nearest emergency veterinarian immediately.',
  activePetSummaryVet: 'ACTIVE PET SUMMARY FOR VET',
  findNearbyVet: 'Find 24/7 Emergency Vet Nearby',

  historyTitle: 'History',
  clearHistoryTitle: 'Clear Scan History',
  clearHistoryBody: 'Remove all saved checks from this device?',
  noFavoritesTitle: 'No favorites saved yet',
  noFavoritesSub: 'Tap the heart icon on any result to save it here.',
  noHistoryTitle: 'No checks yet',
  noHistorySub: 'Start checking foods or scanning labels to build history.',
  startACheck: 'Start a Check',

  myPetsTitle: 'My Pets',
  addPet: '+ Add Pet',
  noAllergiesTracked: 'No allergies tracked',
  allergiesTracked: '{count} allergies tracked',
  switchActivePet: 'Switch Active Pet',
  editPetProfile: 'Edit Pet Profile',
  addPetProfile: 'Add Pet Profile',
  petNameLabel: 'Pet Name',
  weightLabel: 'Weight',
  ageStageLabel: 'Age Stage',
  allergiesCommaLabel: 'Allergies (comma separated)',
  savePetProfile: 'Save Pet Profile',
  cannotDeleteTitle: 'Cannot Delete Pet',
  cannotDeleteBody: 'ChewCheck needs at least one active pet profile.',

  settingsTitle: 'Settings',
  upgradeToPro: 'Upgrade to Pro',
  upgradeToProSub: 'Unlock unlimited AI & multi-pet profiles',
  proActiveTitle: 'ChewCheck Pro Active',
  proActiveSub: 'Unlimited checks, searches & multi-pet profiles',
  weightUnit: 'Weight Unit',
  languageLabel: 'Language',
  selectLanguage: 'Select Language',
  defaultScanMode: 'Default Scan Mode',
  emergencyInfoFree: 'Emergency Info (Always Free)',
  howScoringWorks: 'How Scoring Works',
  clearScanHistory: 'Clear Scan History',
  resetAllLocalData: 'Reset All Local Data (Replay Onboarding)',
  resetConfirmTitle: 'Reset All Local Data',
  resetConfirmBody: 'This removes all local profiles, favorites, and history.',
  resetAndReplay: 'Reset & Replay',
  privacyPolicy: 'Privacy Policy',
  termsOfUse: 'Terms of Use (EULA)',
  appVersion: 'App Version',

  proBadge: '✨ CHEWCHECK PRO',
  paywallTitle: 'Keep {name} safe at every meal',
  paywallSubtitle: '3-day free trial on Yearly • {price}/year after trial',
  benefit1Title: 'Unlimited food & AI checks',
  benefit1Desc: 'Instant photo & packaged food safety answers',
  benefit2Title: 'Unlimited Search & AI lookup',
  benefit2Desc: 'Look up any brand, snack, or label ingredient',
  benefit3Title: 'Multi-pet profiles',
  benefit3Desc: 'Track dogs & cats with custom allergies',
  benefit4Title: 'Label allergen alerts',
  benefit4Desc: 'Scan & score pet food ingredients 0–100',
  weeklyPlan: 'Weekly',
  perWeek: 'per week',
  yearlyPlan: 'Yearly',
  perYear: 'per year',
  bestValue: 'BEST VALUE',
  freeTrialBadge: '3-day free trial',
  billingYearly:
    'Try free for 3 days, then {price} billed annually ({price}/year). Auto-renews unless canceled at least 24 hours before the period ends in App Store settings.',
  billingWeekly:
    '{price} billed weekly ({price}/week). Auto-renews unless canceled at least 24 hours before the period ends in App Store settings.',
  startFreeTrial: 'Start 3-Day Free Trial',
  continueWeekly: 'Continue — {price}/week',
  termsEula: 'Terms (EULA)',
  limitFoodReachedTitle: 'Free Check Limit Reached',
  limitFoodReachedBody:
    'You have used your 3 free food/product checks. Upgrade to ChewCheck Pro for unlimited AI & photo checks.',
  limitSearchReachedTitle: 'Free Search Limit Reached',
  limitSearchReachedBody:
    'You have used your 5 free searches. Upgrade to ChewCheck Pro for unlimited searches and AI lookups.',
};

const tr: Translations = {
  tabHome: 'Ana Sayfa',
  tabSearch: 'Ara',
  tabHistory: 'Geçmiş',
  tabPets: 'Dostlarım',

  back: 'Geri',
  close: 'Kapat',
  cancel: 'İptal',
  save: 'Kaydet',
  edit: 'Düzenle',
  delete: 'Sil',
  active: 'Aktif',
  ok: 'Tamam',
  add: 'Ekle',
  continueBtn: 'Devam',
  clear: 'Temizle',
  errorTitle: 'Uyarı',
  generalDisclaimer: 'Yalnızca bilgilendirme amaçlıdır — veteriner tavsiyesi değildir.',
  aiAnalysisBadge: 'AI ANALİZİ',
  localReferenceBadge: 'YEREL REFERANS',
  quickCheckBadge: 'HIZLI KONTROL',
  labelScanBadge: 'ETİKET TARAMA',

  dog: 'Köpek',
  cat: 'Kedi',
  puppy: 'Yavru Köpek',
  kitten: 'Yavru Kedi',
  adult: 'Yetişkin',
  senior: 'Yaşlı',

  verdictAvoid: 'KAÇIN',
  verdictCaution: 'DİKKAT',
  verdictSafe: 'GÜVENLİ',
  heroAvoid: 'KAÇIN / TOKSİK',
  heroCaution: 'DİKKATLİ OLUN',
  heroSafe: 'GÜVENLE PAYLAŞIN',

  welcomeSubtitle:
    'Köpeğiniz veya kediniz için anlık insan gıdası güvenliği ve mama etiketi analizi.',
  welcomeFeat1Title: 'İnsan Gıdalarını Kontrol Et',
  welcomeFeat1Desc: 'Tür ve kiloya göre Güvenli, Dikkat veya Kaçın sonucu.',
  welcomeFeat2Title: 'Mama Etiketlerini Tara',
  welcomeFeat2Desc: 'İçerikleri 0–100 puanla ve gizli alerjenleri yakala.',
  getStarted: 'Başla',
  takes15Seconds: '15 saniye sürer',
  restorePurchases: 'Satın Alımları Geri Yükle',

  searchBarPlaceholder: '{name} yiyebilir mi? (ör. üzüm, peynir)',
  checkHumanFood: 'İnsan Gıdası\nKontrol Et',
  photoOrQuickCheck: 'Fotoğraf veya hızlı kontrol',
  scanFoodLabel: 'Mama Etiketi Tara',
  scoreAndAllergenAlert: 'Puan & alerjen uyarısı',
  quickChecks: 'HIZLI KONTROLLER',
  toxicBannerTitle: 'Toksik bir şey yediğini mi düşünüyorsunuz?',
  toxicBannerSub: 'Acil Veteriner Bilgisi için dokunun',
  recentChecks: 'SON KONTROLLER',
  seeAll: 'Tümünü Gör',
  emptyRecent: 'Henüz kontrol yok. Bir ürün tarayın veya yukarıdan hızlı kontrol yapın.',
  freeChecksLeft: '{left}/{total} ücretsiz sorgu hakkı',
  freeSearchesLeft: '{left}/{total} ücretsiz arama hakkı',

  searchTitle: 'Ara',
  searchPlaceholder: 'Yiyecek, marka veya içerik ara...',
  filterAll: 'Tümü',
  filterHumanFoods: 'İnsan Gıdası',
  filterPetIngredients: 'Mama İçeriği',
  filterSafe: 'Güvenli',
  filterCaution: 'Dikkat',
  filterAvoid: 'Kaçın',
  filterFavorites: 'Favoriler',
  filterPetLabels: 'Mama Etiketleri',
  catFruits: 'Meyveler',
  catVegetables: 'Sebzeler',
  catMeatFish: 'Et & Balık',
  catDairy: 'Süt Ürünleri',
  catNutsSeeds: 'Kuruyemiş',
  catSeasonings: 'Baharatlar',
  askAiTitle: '"{query}" ürününü AI ile analiz et',
  askAiSub: 'Emin değil misiniz? Dostunuza özel anlık AI analizi alın.',
  analyzingSearch: '"{query}" AI ile analiz ediliyor...',
  noMatchesTitle: 'Çevrimdışı eşleşme bulunamadı',
  noMatchesSub: 'AI ile analiz etmek için aşağıya dokunun veya ara tuşuna basın.',
  resetFilters: 'Filtreleri Sıfırla',
  invalidSearchTitle: 'Geçerli Bir Yiyecek Değil',

  scanHumanFood: 'İnsan Gıdası',
  scanIngredientLabel: 'İçerik Etiketi',
  flashOn: 'Açık',
  flashOff: 'Kapalı',
  enableLiveCamera: 'Kamerayı Aç',
  enterFoodManually: 'Elle Gıda Gir',
  centerFoodFrame: 'Ürünü veya yiyeceği çerçevenin içine ortalayın',
  alignLabelFrame: 'İçindekiler etiketini çerçevenin içine hizalayın',
  quickTestSamples: 'HIZLI TEST ÖRNEKLERİ',
  gallery: 'Galeri',
  typeBtn: 'Yaz',
  pasteBtn: 'Yapıştır',
  analyzingImage: '{name} için analiz ediliyor...',
  analyzingSub: 'Ürün tanınıyor ve güvenlik kuralları kontrol ediliyor',
  invalidPhotoTitle: 'İlgisiz veya Anlaşılamayan Görsel',
  checkSafety: 'Güvenliği Kontrol Et',
  analyzeLabel: 'Etiketi Analiz Et',
  productNameOptional: 'Ürün adı (isteğe bağlı)',
  pasteIngredientsPlaceholder: 'Virgülle ayrılmış içerikleri yapıştırın...',
  typeFoodPlaceholder: 'ör. çikolata, üzüm, avokado, peynir...',
  checkFoodFor: '{name} için gıda kontrolü',
  pasteLabelFor: '{name} için etiket yapıştır',
  cameraPermTitle: 'Kamera İzni Gerekli',
  cameraPermBody: 'Ürün veya etiket taramak için Ayarlar’dan kamera izni verin.',
  photosPermTitle: 'Galeri İzni Gerekli',
  photosPermBody: 'Fotoğraf seçmek için fotoğraf arşivi izni verin.',

  humanFoodResult: 'GIDA ANALİZ SONUCU',
  petIngredientResult: 'İÇERİK ANALİZ SONUCU',
  labelScoreResult: 'ETİKET PUAN SONUCU',
  emergencyVetInfo: 'Acil Veteriner Bilgisi',
  whyItMatters: 'NEDEN ÖNEMLİ?',
  servingAndPrepTips: 'SERVİS & HAZIRLIK ÖNERİLERİ',
  warningSigns: 'UYARI BELİRTİLERİ',
  saferAlternatives: 'DAHA GÜVENLİ ALTERNATİFLER',
  checkForAnotherPet: 'Başka Dostum İçin Bak',
  scanAnother: 'Başka Tara',
  allergenAlertFor: '{name} için Alerjen Uyarısı',
  ingredientBreakdown: 'İÇERİK DAĞILIMI',
  backToHome: 'Ana Sayfaya Dön',
  itemNotFound: 'Öğe bulunamadı',
  goBack: 'Geri Dön',

  emergencyTitle: 'Acil Durum Bilgisi',
  emergencyHeroTitle: 'Derhal bir veterinere başvurun',
  emergencyHeroBody:
    'Lisanslı bir veteriner veya zehir kontrol uzmanı özellikle söylemedikçe hayvanı kusturmayın.',
  urgentSymptoms: 'ACİL BELİRTİLER',
  emergencyNoteBold: 'Önemli not:',
  emergencyNoteBody:
    'Zehir kontrol hatlarında danışmanlık ücreti alınabilir. Aramadan önce güncel numaraları ve ücretleri resmi sitelerden doğrulayın. ABD dışındaysanız en yakın acil veterinere ulaşın.',
  activePetSummaryVet: 'VETERİNER İÇİN AKTİF PROFİL',
  findNearbyVet: 'Yakındaki 24/7 Acil Veterineri Bul',

  historyTitle: 'Geçmiş',
  clearHistoryTitle: 'Geçmişi Temizle',
  clearHistoryBody: 'Bu cihazdaki tüm kayıtlı kontroller silinsin mi?',
  noFavoritesTitle: 'Henüz favori yok',
  noFavoritesSub: 'Sonuçlardaki kalp ikonuna dokunarak buraya kaydedebilirsiniz.',
  noHistoryTitle: 'Henüz kontrol yok',
  noHistorySub: 'Yiyecek kontrolü veya etiket taraması yaptığınızda burada görünür.',
  startACheck: 'Kontrol Başlat',

  myPetsTitle: 'Dostlarım',
  addPet: '+ Ekle',
  noAllergiesTracked: 'Kayıtlı alerji yok',
  allergiesTracked: '{count} alerji takip ediliyor',
  switchActivePet: 'Aktif Dostu Değiştir',
  editPetProfile: 'Profili Düzenle',
  addPetProfile: 'Yeni Profil Ekle',
  petNameLabel: 'Adı',
  weightLabel: 'Kilo',
  ageStageLabel: 'Yaş Aşaması',
  allergiesCommaLabel: 'Alerjiler (virgülle ayırın)',
  savePetProfile: 'Profili Kaydet',
  cannotDeleteTitle: 'Silinemez',
  cannotDeleteBody: 'ChewCheck için en az bir aktif profil gereklidir.',

  settingsTitle: 'Ayarlar',
  upgradeToPro: 'Pro’ya Yükselt',
  upgradeToProSub: 'Sınırsız AI analizi & çoklu profil aç',
  proActiveTitle: 'ChewCheck Pro Aktif',
  proActiveSub: 'Sınırsız sorgu, arama & çoklu profil',
  weightUnit: 'Kilo Birimi',
  languageLabel: 'Dil',
  selectLanguage: 'Dil Seçin',
  defaultScanMode: 'Varsayılan Tarama Modu',
  emergencyInfoFree: 'Acil Durum Bilgisi (Her Zaman Ücretsiz)',
  howScoringWorks: 'Puanlama Nasıl Çalışır?',
  clearScanHistory: 'Tarama Geçmişini Temizle',
  resetAllLocalData: 'Tüm Yerel Verileri Sıfırla',
  resetConfirmTitle: 'Tüm Verileri Sıfırla',
  resetConfirmBody: 'Tüm profiller, favoriler ve geçmiş silinip başa dönülecektir.',
  resetAndReplay: 'Sıfırla ve Başa Dön',
  privacyPolicy: 'Gizlilik Politikası',
  termsOfUse: 'Kullanım Şartları (EULA)',
  appVersion: 'Uygulama Sürümü',

  proBadge: '✨ CHEWCHECK PRO',
  paywallTitle: '{name} her öğünde güvende olsun',
  paywallSubtitle: 'Yıllıkta 3 gün ücretsiz deneme • Sonrasında yıllık {price}',
  benefit1Title: 'Sınırsız ürün & AI sorgulama',
  benefit1Desc: 'Fotoğraflı ve paketli ürünlerde anlık güvenlik sonucu',
  benefit2Title: 'Sınırsız arama & AI keşfi',
  benefit2Desc: 'Herhangi bir marka, atıştırmalık veya içeriği sorgula',
  benefit3Title: 'Çoklu evcil hayvan profili',
  benefit3Desc: 'Birden fazla kedi & köpeği alerjileriyle takip et',
  benefit4Title: 'Etiket alerjen uyarıları',
  benefit4Desc: 'Mama içeriklerini 0–100 puanla',
  weeklyPlan: 'Haftalık',
  perWeek: 'haftalık',
  yearlyPlan: 'Yıllık',
  perYear: 'yıllık',
  bestValue: 'EN AVANTAJLI',
  freeTrialBadge: '3 gün ücretsiz deneme',
  billingYearly:
    '3 gün ücretsiz deneyin, ardından yıllık {price} ({price}/yıl) faturalandırılır. App Store ayarlarından dönem bitiminden en az 24 saat önce iptal edilmezse otomatik yenilenir.',
  billingWeekly:
    'Haftalık {price} ({price}/hafta) faturalandırılır. Dönem bitiminden en az 24 saat önce iptal edilmezse otomatik yenilenir.',
  startFreeTrial: '3 Gün Ücretsiz Denemeyi Başlat',
  continueWeekly: 'Devam Et — {price}/hafta',
  termsEula: 'Kullanım Şartları (EULA)',
  limitFoodReachedTitle: 'Ücretsiz Sorgu Hakkı Doldu',
  limitFoodReachedBody:
    '3 ücretsiz ürün/yiyecek sorgulama hakkınızı kullandınız. Sınırsız AI ve fotoğraf analizi için Pro’ya geçin.',
  limitSearchReachedTitle: 'Ücretsiz Arama Hakkı Doldu',
  limitSearchReachedBody:
    '5 ücretsiz arama hakkınızı kullandınız. Sınırsız arama ve AI analizi için Pro’ya geçin.',
};

const partialTranslations: Record<Exclude<LanguageCode, 'en' | 'tr'>, Partial<Translations>> = {
  de: {
    tabHome: 'Start', tabSearch: 'Suche', tabHistory: 'Verlauf', tabPets: 'Tiere',
    back: 'Zurück', close: 'Schließen', cancel: 'Abbrechen', save: 'Speichern', edit: 'Bearbeiten', active: 'Aktiv',
    settingsTitle: 'Einstellungen', languageLabel: 'Sprache', selectLanguage: 'Sprache wählen',
    weightUnit: 'Gewichtseinheit', defaultScanMode: 'Standard-Scanmodus', upgradeToPro: 'Auf Pro upgraden',
    emergencyInfoFree: 'Notfall-Infos (Immer kostenlos)', howScoringWorks: 'So funktioniert die Bewertung',
    clearScanHistory: 'Scanverlauf löschen', resetAllLocalData: 'Alle lokalen Daten zurücksetzen',
    privacyPolicy: 'Datenschutzrichtlinie', termsOfUse: 'Nutzungsbedingungen (EULA)', appVersion: 'App-Version',
    restorePurchases: 'Käufe wiederherstellen', searchBarPlaceholder: 'Darf {name} ... essen?',
    quickChecks: 'SCHNELLCHECKS', recentChecks: 'LETZTE CHECKS', seeAll: 'Alle ansehen',
    emptyRecent: 'Noch keine Checks. Scanne ein Lebensmittel oder Etikett.',
    freeChecksLeft: '{left}/{total} kostenlose Checks', freeSearchesLeft: '{left}/{total} kostenlose Suchen',
    searchTitle: 'Suche', searchPlaceholder: 'Lebensmittel oder Zutaten suchen...',
    scanHumanFood: 'Menschenessen', scanIngredientLabel: 'Zutatenetikett', quickTestSamples: 'SCHNELLTEST',
    gallery: 'Galerie', typeBtn: 'Tippen', pasteBtn: 'Einfügen', analyzingImage: 'Analysiere für {name}...',
    myPetsTitle: 'Meine Tiere', historyTitle: 'Verlauf', emergencyTitle: 'Notfall-Infos',
    startFreeTrial: '3 Tage kostenlos testen', yearlyPlan: 'Jährlich', weeklyPlan: 'Wöchentlich', perYear: 'pro Jahr', perWeek: 'pro Woche',
  },
  fr: {
    tabHome: 'Accueil', tabSearch: 'Recherche', tabHistory: 'Historique', tabPets: 'Animaux',
    back: 'Retour', close: 'Fermer', cancel: 'Annuler', save: 'Enregistrer', edit: 'Modifier', active: 'Actif',
    settingsTitle: 'Réglages', languageLabel: 'Langue', selectLanguage: 'Choisir la langue',
    weightUnit: 'Unité de poids', defaultScanMode: 'Mode de scan par défaut', upgradeToPro: 'Passer à Pro',
    emergencyInfoFree: 'Infos urgence (Toujours gratuit)', howScoringWorks: 'Comment fonctionne le score',
    clearScanHistory: 'Effacer l’historique', resetAllLocalData: 'Réinitialiser les données',
    privacyPolicy: 'Politique de confidentialité', termsOfUse: 'Conditions (EULA)', appVersion: 'Version',
    restorePurchases: 'Restaurer les achats', searchBarPlaceholder: '{name} peut-il manger... ?',
    quickChecks: 'VÉRIFICATIONS RAPIDES', recentChecks: 'RÉCENTS', seeAll: 'Voir tout',
    emptyRecent: 'Aucune vérification. Scannez un aliment ou une étiquette.',
    freeChecksLeft: '{left}/{total} vérif. gratuites', freeSearchesLeft: '{left}/{total} rech. gratuites',
    searchTitle: 'Recherche', searchPlaceholder: 'Rechercher aliments ou ingrédients...',
    scanHumanFood: 'Aliment humain', scanIngredientLabel: 'Étiquette', quickTestSamples: 'EXEMPLES RAPIDES',
    gallery: 'Galerie', typeBtn: 'Écrire', pasteBtn: 'Coller', analyzingImage: 'Analyse pour {name}...',
    myPetsTitle: 'Mes animaux', historyTitle: 'Historique', emergencyTitle: 'Urgences',
    startFreeTrial: 'Essai gratuit de 3 jours', yearlyPlan: 'Annuel', weeklyPlan: 'Hebdomadaire', perYear: 'par an', perWeek: 'par semaine',
  },
  es: {
    tabHome: 'Inicio', tabSearch: 'Buscar', tabHistory: 'Historial', tabPets: 'Mascotas',
    back: 'Atrás', close: 'Cerrar', cancel: 'Cancelar', save: 'Guardar', edit: 'Editar', active: 'Activo',
    settingsTitle: 'Ajustes', languageLabel: 'Idioma', selectLanguage: 'Seleccionar idioma',
    weightUnit: 'Unidad de peso', defaultScanMode: 'Modo de escaneo', upgradeToPro: 'Mejorar a Pro',
    emergencyInfoFree: 'Emergencias (Siempre gratis)', howScoringWorks: 'Cómo funciona la puntuación',
    clearScanHistory: 'Borrar historial', resetAllLocalData: 'Restablecer datos locales',
    privacyPolicy: 'Política de privacidad', termsOfUse: 'Términos (EULA)', appVersion: 'Versión',
    restorePurchases: 'Restaurar compras', searchBarPlaceholder: '¿Puede comer {name}...?',
    quickChecks: 'CONSULTAS RÁPIDAS', recentChecks: 'RECIENTES', seeAll: 'Ver todo',
    emptyRecent: 'Sin consultas aún. Escanea un alimento o etiqueta.',
    freeChecksLeft: '{left}/{total} consultas gratis', freeSearchesLeft: '{left}/{total} búsquedas gratis',
    searchTitle: 'Buscar', searchPlaceholder: 'Buscar alimentos o ingredientes...',
    scanHumanFood: 'Comida humana', scanIngredientLabel: 'Etiqueta', quickTestSamples: 'EJEMPLOS RÁPIDOS',
    gallery: 'Galería', typeBtn: 'Escribir', pasteBtn: 'Pegar', analyzingImage: 'Analizando para {name}...',
    myPetsTitle: 'Mis mascotas', historyTitle: 'Historial', emergencyTitle: 'Emergencias',
    startFreeTrial: 'Prueba gratis de 3 días', yearlyPlan: 'Anual', weeklyPlan: 'Semanal', perYear: 'al año', perWeek: 'por semana',
  },
  it: {
    tabHome: 'Home', tabSearch: 'Cerca', tabHistory: 'Cronologia', tabPets: 'Animali',
    back: 'Indietro', close: 'Chiudi', cancel: 'Annulla', save: 'Salva', edit: 'Modifica', active: 'Attivo',
    settingsTitle: 'Impostazioni', languageLabel: 'Lingua', selectLanguage: 'Seleziona lingua',
    weightUnit: 'Unità di peso', defaultScanMode: 'Modalità scansione', upgradeToPro: 'Passa a Pro',
    emergencyInfoFree: 'Info emergenza (Sempre gratis)', howScoringWorks: 'Come funziona il punteggio',
    clearScanHistory: 'Cancella cronologia', resetAllLocalData: 'Reimposta dati locali',
    privacyPolicy: 'Privacy Policy', termsOfUse: 'Termini (EULA)', appVersion: 'Versione',
    restorePurchases: 'Ripristina acquisti', searchBarPlaceholder: '{name} può mangiare...?',
    quickChecks: 'CONTROLLI RAPIDI', recentChecks: 'RECENTI', seeAll: 'Vedi tutto',
    emptyRecent: 'Nessun controllo. Scansiona un cibo o un’etichetta.',
    freeChecksLeft: '{left}/{total} controlli gratis', freeSearchesLeft: '{left}/{total} ricerche gratis',
    searchTitle: 'Cerca', searchPlaceholder: 'Cerca cibi o ingredienti...',
    scanHumanFood: 'Cibo umano', scanIngredientLabel: 'Etichetta', quickTestSamples: 'ESEMPI RAPIDI',
    gallery: 'Galleria', typeBtn: 'Scrivi', pasteBtn: 'Incolla', analyzingImage: 'Analisi per {name}...',
    myPetsTitle: 'I miei animali', historyTitle: 'Cronologia', emergencyTitle: 'Emergenza',
    startFreeTrial: 'Prova gratis 3 giorni', yearlyPlan: 'Annuale', weeklyPlan: 'Settimanale', perYear: 'all’anno', perWeek: 'a settimana',
  },
  nl: {
    tabHome: 'Home', tabSearch: 'Zoeken', tabHistory: 'Geschiedenis', tabPets: 'Dieren',
    back: 'Terug', close: 'Sluiten', cancel: 'Annuleren', save: 'Opslaan', edit: 'Bewerken', active: 'Actief',
    settingsTitle: 'Instellingen', languageLabel: 'Taal', selectLanguage: 'Kies taal',
    weightUnit: 'Gewichtseenheid', defaultScanMode: 'Standaard scanmodus', upgradeToPro: 'Upgrade naar Pro',
    emergencyInfoFree: 'Noodinfo (Altijd gratis)', howScoringWorks: 'Hoe de score werkt',
    clearScanHistory: 'Geschiedenis wissen', resetAllLocalData: 'Alle lokale data resetten',
    privacyPolicy: 'Privacybeleid', termsOfUse: 'Voorwaarden (EULA)', appVersion: 'Versie',
    restorePurchases: 'Aankopen herstellen', searchBarPlaceholder: 'Mag {name} ... eten?',
    quickChecks: 'SNELCHECKS', recentChecks: 'RECENT', seeAll: 'Alles zien',
    emptyRecent: 'Nog geen checks. Scan voedsel of een etiket.',
    freeChecksLeft: '{left}/{total} gratis checks', freeSearchesLeft: '{left}/{total} gratis zoekopdrachten',
    searchTitle: 'Zoeken', searchPlaceholder: 'Zoek voedsel of ingrediënten...',
    myPetsTitle: 'Mijn dieren', historyTitle: 'Geschiedenis', emergencyTitle: 'Noodinfo',
    startFreeTrial: '3 dagen gratis proberen', yearlyPlan: 'Jaarlijks', weeklyPlan: 'Wekelijks', perYear: 'per jaar', perWeek: 'per week',
  },
  sv: {
    tabHome: 'Hem', tabSearch: 'Sök', tabHistory: 'Historik', tabPets: 'Husdjur',
    back: 'Tillbaka', close: 'Stäng', cancel: 'Avbryt', save: 'Spara', edit: 'Redigera', active: 'Aktiv',
    settingsTitle: 'Inställningar', languageLabel: 'Språk', selectLanguage: 'Välj språk',
    weightUnit: 'Viktenhet', defaultScanMode: 'Standard skanningsläge', upgradeToPro: 'Uppgradera till Pro',
    emergencyInfoFree: 'Nödinfo (Alltid gratis)', privacyPolicy: 'Integritetspolicy', termsOfUse: 'Villkor (EULA)',
    restorePurchases: 'Återställ köp', myPetsTitle: 'Mina husdjur', historyTitle: 'Historik', emergencyTitle: 'Nödinfo',
    freeChecksLeft: '{left}/{total} gratis kontroller', freeSearchesLeft: '{left}/{total} gratis sökningar',
    emptyRecent: 'Inga kontroller än. Skanna mat eller etikett.',
    startFreeTrial: 'Starta 3 dagars gratis provperiod',
  },
  da: {
    tabHome: 'Hjem', tabSearch: 'Søg', tabHistory: 'Historik', tabPets: 'Kæledyr',
    back: 'Tilbage', close: 'Luk', cancel: 'Annuller', save: 'Gem', edit: 'Rediger', active: 'Aktiv',
    settingsTitle: 'Indstillinger', languageLabel: 'Sprog', selectLanguage: 'Vælg sprog',
    weightUnit: 'Vægtenhed', upgradeToPro: 'Opgrader til Pro',
    emergencyInfoFree: 'Nødinfo (Altid gratis)', privacyPolicy: 'Privatlivspolitik', termsOfUse: 'Vilkår (EULA)',
    restorePurchases: 'Gendan køb', myPetsTitle: 'Mine kæledyr', historyTitle: 'Historik', emergencyTitle: 'Nødinfo',
    freeChecksLeft: '{left}/{total} gratis tjek', freeSearchesLeft: '{left}/{total} gratis søgninger',
    emptyRecent: 'Ingen tjek endnu. Scan mad eller etiket.',
    startFreeTrial: 'Start 3 dages gratis prøve',
  },
  no: {
    tabHome: 'Hjem', tabSearch: 'Søk', tabHistory: 'Historikk', tabPets: 'Kjæledyr',
    back: 'Tilbake', close: 'Lukk', cancel: 'Avbryt', save: 'Lagre', edit: 'Rediger', active: 'Aktiv',
    settingsTitle: 'Innstillinger', languageLabel: 'Språk', selectLanguage: 'Velg språk',
    weightUnit: 'Vektenhet', upgradeToPro: 'Oppgrader til Pro',
    emergencyInfoFree: 'Nødinfo (Alltid gratis)', privacyPolicy: 'Personvern', termsOfUse: 'Vilkår (EULA)',
    restorePurchases: 'Gjenopprett kjøp', myPetsTitle: 'Mine kjæledyr', historyTitle: 'Historikk', emergencyTitle: 'Nødinfo',
    freeChecksLeft: '{left}/{total} gratis sjekker', freeSearchesLeft: '{left}/{total} gratis søk',
    emptyRecent: 'Ingen sjekker ennå. Skann mat eller etikett.',
    startFreeTrial: 'Start 3 dagers gratis prøve',
  },
  fi: {
    tabHome: 'Koti', tabSearch: 'Haku', tabHistory: 'Historia', tabPets: 'Lemmikit',
    back: 'Takaisin', close: 'Sulje', cancel: 'Peruuta', save: 'Tallenna', edit: 'Muokkaa', active: 'Aktiivinen',
    settingsTitle: 'Asetukset', languageLabel: 'Kieli', selectLanguage: 'Valitse kieli',
    weightUnit: 'Painoyksikkö', upgradeToPro: 'Päivitä Prohon',
    emergencyInfoFree: 'Hätätiedot (Aina ilmainen)', privacyPolicy: 'Tietosuoja', termsOfUse: 'Ehdot (EULA)',
    restorePurchases: 'Palauta ostokset', myPetsTitle: 'Omat lemmikit', historyTitle: 'Historia', emergencyTitle: 'Hätätiedot',
    freeChecksLeft: '{left}/{total} ilmaista tarkistusta', freeSearchesLeft: '{left}/{total} ilmaista hakua',
    emptyRecent: 'Ei tarkistuksia vielä. Skannaa ruoka tai etiketti.',
    startFreeTrial: 'Aloita 3 päivän ilmainen kokeilu',
  },
  ja: {
    tabHome: 'ホーム', tabSearch: '検索', tabHistory: '履歴', tabPets: 'ペット',
    back: '戻る', close: '閉じる', cancel: 'キャンセル', save: '保存', edit: '編集', active: '選択中',
    settingsTitle: '設定', languageLabel: '言語', selectLanguage: '言語を選択',
    weightUnit: '体重の単位', defaultScanMode: '既定のスキャンモード', upgradeToPro: 'Proにアップグレード',
    emergencyInfoFree: '緊急情報（常に無料）', howScoringWorks: 'スコアの仕組み',
    clearScanHistory: '履歴を消去', resetAllLocalData: 'ローカルデータをリセット',
    privacyPolicy: 'プライバシーポリシー', termsOfUse: '利用規約 (EULA)', appVersion: 'バージョン',
    restorePurchases: '購入を復元', searchBarPlaceholder: '{name}は食べられますか？',
    quickChecks: 'クイックチェック', recentChecks: '最近のチェック', seeAll: 'すべて表示',
    emptyRecent: 'まだ履歴がありません。食品やラベルをスキャンしましょう。',
    freeChecksLeft: '無料チェック残り {left}/{total}', freeSearchesLeft: '無料検索残り {left}/{total}',
    searchTitle: '検索', searchPlaceholder: '食品・原材料を検索...',
    scanHumanFood: '人の食品', scanIngredientLabel: '原材料ラベル', gallery: 'ギャラリー',
    analyzingImage: '{name}用にAI解析中...', myPetsTitle: 'マイペット', historyTitle: '履歴', emergencyTitle: '緊急情報',
    startFreeTrial: '3日間無料トライアル開始', yearlyPlan: '年額', weeklyPlan: '月額/週額', perYear: '/年', perWeek: '/週',
  },
  ko: {
    tabHome: '홈', tabSearch: '검색', tabHistory: '기록', tabPets: '반려동물',
    back: '뒤로', close: '닫기', cancel: '취소', save: '저장', edit: '편집', active: '활성',
    settingsTitle: '설정', languageLabel: '언어', selectLanguage: '언어 선택',
    weightUnit: '체중 단위', defaultScanMode: '기본 스캔 모드', upgradeToPro: 'Pro 업그레이드',
    emergencyInfoFree: '응급 정보 (항상 무료)', howScoringWorks: '점수 계산 방식',
    clearScanHistory: '스캔 기록 삭제', resetAllLocalData: '모든 로컬 데이터 초기화',
    privacyPolicy: '개인정보 처리방침', termsOfUse: '이용약관 (EULA)', appVersion: '앱 버전',
    restorePurchases: '구매 복원', searchBarPlaceholder: '{name} 먹어도 될까요?',
    quickChecks: '빠른 확인', recentChecks: '최근 확인', seeAll: '전체 보기',
    emptyRecent: '아직 기록이 없습니다. 음식이나 라벨을 스캔해 보세요.',
    freeChecksLeft: '무료 확인 {left}/{total}회 남음', freeSearchesLeft: '무료 검색 {left}/{total}회 남음',
    searchTitle: '검색', searchPlaceholder: '음식 또는 성분 검색...',
    scanHumanFood: '사람 음식', scanIngredientLabel: '성분 라벨', gallery: '갤러리',
    analyzingImage: '{name} 기준 AI 분석 중...', myPetsTitle: '내 반려동물', historyTitle: '기록', emergencyTitle: '응급 정보',
    startFreeTrial: '3일 무료 체험 시작', yearlyPlan: '연간', weeklyPlan: '주간', perYear: '/년', perWeek: '/주',
  },
};

export function getTranslations(code: LanguageCode): Translations {
  if (code === 'en') return en;
  if (code === 'tr') return tr;
  return { ...en, ...(partialTranslations[code] ?? {}) };
}

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}
