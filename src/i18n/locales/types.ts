export interface Translations {
  // Tabs
  tabHome: string;
  tabSearch: string;
  tabHistory: string;
  tabPets: string;
  scanA11yLabel: string;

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
  retry: string;
  continueBtn: string;
  clear: string;
  gotIt: string;
  openSettings: string;
  errorTitle: string;
  generalDisclaimer: string;
  aiAnalysisBadge: string;
  localReferenceBadge: string;
  quickCheckBadge: string;
  labelScanBadge: string;
  humanFoodLabel: string;
  petIngredientLabel: string;
  scoreLabel: string;
  allergenBadge: string;
  unableToOpenLinkTitle: string;
  unableToOpenLinkBody: string; // {target}
  fallbackPetName: string;

  // Relative time
  timeJustNow: string;
  timeMinutesAgo: string; // {n}
  timeHoursAgo: string; // {n}
  timeYesterday: string;
  timeDaysAgo: string; // {n}

  // Species & Age
  dog: string;
  cat: string;
  puppy: string;
  kitten: string;
  adult: string;
  senior: string;
  lbsUnit: string;
  kgUnit: string;
  previewPetName: string; // {species}

  // Allergies & Health Tags
  allergyChicken: string;
  allergyBeef: string;
  allergyGrainWheat: string;
  allergyDairy: string;
  allergyFish: string;
  allergySoy: string;
  allergyCorn: string;
  allergyNone: string;
  tagSensitiveStomach: string;
  tagWeightControl: string;
  tagSeniorKidney: string;

  // Categories
  catFruits: string;
  catVegetables: string;
  catMeatFish: string;
  catDairy: string;
  catNutsSeeds: string;
  catSeasonings: string;
  catPantrySweets: string;
  catPetProtein: string;
  catPetSupplement: string;
  catPetHealthyFat: string;
  catPetPreservative: string;
  catPetGrain: string;
  catPetProduce: string;
  catPetPrebiotic: string;
  catPetFillerProtein: string;
  catPetGrainFiller: string;
  catPetFillerLegume: string;
  catPetLegume: string;
  catPetThickener: string;
  catPetFiller: string;
  catPetSeasoning: string;
  catPetSyntheticPreservative: string;
  catPetAdditive: string;
  catPetColoring: string;
  catPetSweetener: string;
  catPetToxicSeasoning: string;
  catPetToxicSweetener: string;
  catPetFatFiller: string;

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

  // Onboarding
  onboardingEditPetTitle: string; // {name}
  onboardingAddPetTitle: string;
  onboardingSpeciesTitle: string;
  onboardingSpeciesSubtitle: string;
  onboardingPetNameField: string;
  onboardingPetNamePlaceholder: string;
  onboardingBasicsTitle: string; // {name}
  onboardingBasicsSubtitle: string;
  onboardingAgeStageField: string;
  onboardingWeightField: string;
  onboardingBreedField: string;
  onboardingBreedPlaceholder: string;
  onboardingInvalidWeightTitle: string;
  onboardingInvalidWeightBody: string; // {name}, {unit}
  onboardingAllergiesTitle: string;
  onboardingAllergiesSubtitle: string;
  onboardingCustomAllergyPlaceholder: string;
  onboardingOptionalTagsField: string;
  onboardingCreateProfileBtn: string;
  onboardingSetupTitle: string; // {name}
  onboardingSetupStep1: string;
  onboardingSetupStep2: string; // {species}
  onboardingSetupStep3: string;
  onboardingSetupDisclaimerBold: string;
  onboardingSetupDisclaimerBody: string;
  onboardingSetupContinue: string;

  // Breed Picker
  selectBreedTitle: string; // {species}
  breedSearchPlaceholder: string;
  useCustomBreed: string; // {breed}
  skipNotSpecified: string;

  // Pet Switcher
  quickSpeciesPreview: string;
  previewAsSpecies: string; // {species}
  previewAsSpeciesDesc: string;

  // How Scoring Works
  scoringIntroBefore: string;
  scoringIntroAfter: string;
  scoringFactor1Title: string;
  scoringFactor1Desc: string;
  scoringFactor2Title: string;
  scoringFactor2Desc: string;
  scoringFactor3Title: string;
  scoringFactor3Desc: string;
  scoringFactor4Title: string;
  scoringFactor4Desc: string;
  scoringRangesTitle: string;
  scoringRangeSafeBold: string;
  scoringRangeSafeDesc: string;
  scoringRangeCautionBold: string;
  scoringRangeCautionDesc: string;
  scoringRangeAvoidBold: string;
  scoringRangeAvoidDesc: string;
  scoringDisclaimer: string;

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
  historyLabelSubtitle: string; // {score}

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
  askAiTitle: string; // {query}
  askAiSub: string;
  analyzingSearch: string; // {query}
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
  invalidPhotoGeneric: string;
  invalidLabelGeneric: string;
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
  captureFailedError: string;
  cameraCaptureError: string;
  galleryReadError: string;
  galleryOpenError: string;
  manualFoodEmptyError: string;
  manualLabelTooShortError: string;
  manualLabelEmptyError: string;
  capturePhotoA11y: string;
  sampleLabelCleanTitle: string;
  sampleLabelCleanSub: string;
  sampleLabelAllergenTitle: string;
  sampleLabelAllergenSub: string;
  sampleLabelWatchoutTitle: string;
  sampleLabelWatchoutSub: string;

  // AI Errors
  aiNotConfiguredError: string;
  aiAuthError: string;
  aiNetworkError: string;
  aiUnavailableError: string;
  aiRateLimitError: string;
  aiPayloadTooLargeError: string;
  aiUnreadableError: string;
  aiOtherSpeciesNote: string; // {species}

  // Personalized Rules & Label Engine
  ruleSmallWeightWarning: string; // {name}, {weight}, {unit}
  rulePuppyKittenTip: string; // {young}
  ruleSeniorKidneyTip: string;
  ruleWeightControlTip: string;
  ruleSensitiveStomachTip: string;
  ruleAllergyAlert: string; // {name}, {allergy}
  labelDefaultProductName: string;
  labelDefaultIngredientNote: string;
  labelAllergyMatchPrefix: string; // {name}, {allergy}
  labelSummaryAllergen: string; // {count}, {name}, {allergens}
  labelSummarySafe: string; // {name}
  labelSummaryCaution: string; // {name}
  labelSummaryAvoid: string;
  labelForPetKicker: string; // {name}
  ingredientCountLabel: string; // {count}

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
  alternativeSearchPrompt: string; // {alt}
  toggleFavoriteA11y: string;

  // Emergency Info
  emergencyTitle: string;
  emergencyHeroTitle: string;
  emergencyHeroBody: string;
  urgentSymptoms: string;
  emergencySymptom1: string;
  emergencySymptom2: string;
  emergencySymptom3: string;
  emergencySymptom4: string;
  emergencySymptom5: string;
  emergencyNoteBold: string;
  emergencyNoteBody: string;
  hotline247Us: string; // {phone}
  hotlineFeeNote: string;
  dialFallbackBody: string; // {phone}
  openMapsFallbackBody: string;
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
  allergiesCommaPlaceholder: string;
  savePetProfile: string;
  petNameRequiredTitle: string;
  petNameRequiredBody: string;
  cannotDeleteTitle: string;
  cannotDeleteBody: string;
  deletePetTitle: string; // {name}
  deletePetBody: string; // {name}

  // Settings
  settingsTitle: string;
  upgradeToPro: string;
  upgradeToProSub: string;
  proActiveTitle: string;
  proActiveSub: string;
  manageSubscription: string;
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
  safetyDisclaimerTitle: string;
  safetyDisclaimerIntro: string;
  safetyDisclaimerPoint1Title: string;
  safetyDisclaimerPoint1Desc: string;
  safetyDisclaimerPoint2Title: string;
  safetyDisclaimerPoint2Desc: string;
  safetyDisclaimerPoint3Title: string;
  safetyDisclaimerPoint3Desc: string;
  safetyDisclaimerPoint4Title: string;
  safetyDisclaimerPoint4Desc: string;

  // Paywall & Purchases
  proBadge: string;
  paywallTitle: string; // {name}
  paywallSubtitle: string; // {price}
  paywallSubtitleNoTrial: string; // {price}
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
  billingYearlyNoTrial: string; // {price}
  billingWeekly: string; // {price}
  startFreeTrial: string;
  continueYearly: string; // {price}
  continueWeekly: string; // {price}
  termsEula: string;
  limitFoodReachedTitle: string;
  limitFoodReachedBody: string;
  limitSearchReachedTitle: string;
  limitSearchReachedBody: string;
  offeringsUnavailableTitle: string;
  offeringsUnavailableBody: string;
  purchasePendingTitle: string;
  purchasePendingBody: string;
  purchaseFailedBody: string;
  restoreSuccessBody: string;
  restoreNotFoundBody: string;
  restoreErrorBody: string;
  restoreDevActiveBody: string;
  restoreDevNotFoundBody: string;
  trialNotifTitle: string;
  trialNotifBodyWithPet: string; // {name}
  trialNotifBodyGeneric: string;

  // Common Food Short Names (for Quick Checks / Scan Samples / Search)
  foodChocolate: string;
  foodGrapes: string;
  foodOnion: string;
  foodXylitol: string;
  foodAvocado: string;
  foodGarlic: string;
  foodCheese: string;
  foodApple: string;
  foodDarkChocolateBar: string;
  foodFreshAvocado: string;
  foodGrapesRaisins: string;
  foodAppleSlices: string;
}
