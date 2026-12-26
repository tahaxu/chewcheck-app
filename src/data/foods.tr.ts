import { FoodRule } from '../types/chewcheck';

export interface HumanFoodTranslation {
  name: string;
  shortName: string;
  keywords: string[];
  dog: FoodRule;
  cat: FoodRule;
}

export const HUMAN_FOODS_TR: Record<string, HumanFoodTranslation> = {
  chocolate: {
    name: 'Çikolata (Bitter / Sütlü)',
    shortName: 'Çikolata',
    keywords: ['çikolata', 'cikolata', 'kakao', 'bitter çikolata', 'sütlü çikolata', 'brownie', 'mocha', 'ülker çikolata'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Köpeklerin çok yavaş metabolize ettiği teobromin ve kafein içerir. Bitter ve kuvertür çikolata en tehlikeli türlerdir.',
      servingAndPrepTips:
        'Çikolata, kakao tozu veya çikolatalı tatlıları kesinlikle paylaşmayın.',
      warningSigns: [
        'Kusma veya ishal',
        'Huzursuzluk / aşırı hareketlilik',
        'Kalp atışında hızlanma',
        'Titreme veya nöbet',
      ],
      saferAlternatives: ['Keçiboynuzlu köpek ödülleri', 'Sade balkabağı püresi'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kediler için az miktarda bile çok toksik olan teobromin ve kafein içerir. Bitter ve pişirme çikolatası en yüksek riski taşır.',
      servingAndPrepTips:
        'Tüm çikolata, kakao tozu ve çikolatalı tatlıları kedilerin erişemeyeceği yerde saklayın.',
      warningSigns: [
        'Kusma veya ishal',
        'Hızlı solunum veya kalp atışı',
        'Huzursuzluk veya ajitasyon',
        'Kas titremesi veya nöbet',
      ],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade pişmiş hindi'],
    },
  },
  xylitol: {
    name: 'Ksilitol (Huş Ağacı Şekeri)',
    shortName: 'Ksilitol',
    keywords: ['ksilitol', 'xylitol', 'huş şekeri', 'şekersiz sakız', 'şekerleme', 'tatlandırıcı', 'nane şekeri'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Köpeklerde 10–60 dakika içinde ani ve hayati tehlike oluşturan kan şekeri düşüşüne ve karaciğer yetmezliğine yol açabilen aşırı insülin salınımını tetikler.',
      servingAndPrepTips:
        'Şekersiz sakız, nane şekeri, unlu mamuller, diş macunu ve fıstık ezmesi etiketlerini ksilitol açısından daima kontrol edin.',
      warningSigns: [
        'Ani halsizlik veya bayılma',
        'Sendeleme veya koordinasyon kaybı',
        'Kusma',
        'Titreme veya nöbet',
      ],
      saferAlternatives: ['Ksilitolsüz fıstık ezmesi', 'Elma Dilimleri (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kediler üzerindeki veriler köpeklere göre daha sınırlı olsa da ksilitol gereksiz ve potansiyel olarak zararlı bir tatlandırıcıdır, daima kaçınılmalıdır.',
      servingAndPrepTips:
        'Kedilere şekersiz sakız, şeker veya yapay tatlandırıcılı tatlıları kesinlikle vermeyin.',
      warningSigns: [
        'Kusma veya mide bulantısı',
        'Halsizlik veya güçsüzlük',
        'İştah kaybı',
      ],
      saferAlternatives: ['Dondurularak kurutulmuş somon', 'Ticari kedi ödülleri'],
    },
  },
  'raw-yeast-dough': {
    name: 'Çiğ Mayalı Hamur',
    shortName: 'Mayalı Hamur',
    keywords: ['maya', 'çiğ hamur', 'ekmek hamuru', 'pizza hamuru', 'mayalı hamur', 'hamur'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Sıcak midede kabarmaya devam ederek şiddetli şişkinliğe ve mide dönmesine yol açar; ayrıca fermantasyonla alkol zehirlenmesi yapar.',
      servingAndPrepTips:
        'Mayalanan ekmek veya pizza hamurunu kapalı fırında ya da yüksek tezgahta tutun.',
      warningSigns: [
        'Şişmiş ve gergin karın',
        'Boş öğürme',
        'Sarhoşluk veya sendeleme',
        'Yavaşlamış solunum veya halsizlik',
      ],
      saferAlternatives: ['Beyaz Pirinç (Pişmiş)', 'Sade balkabağı püresi'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Pişmemiş mayalı hamur midede genleşir ve fermantasyon sırasında etanol açığa çıkararak hayati risk oluşturur.',
      servingAndPrepTips:
        'Çiğ hamuru kedilerin zıplayıp ulaşabileceği açık alanlarda bırakmayın.',
      warningSigns: [
        'Gergin ve şiş karın',
        'Yön kaybı veya sendeleme',
        'Kusma',
        'Aşırı halsizlik',
      ],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Beyaz Pirinç (Pişmiş)'],
    },
  },
  honey: {
    name: 'Bal',
    shortName: 'Bal',
    keywords: ['bal', 'ham bal', 'çiçek balı', 'nektar'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Doğal şeker oranı çok yüksektir. Sağlıklı yetişkin köpekler için minik damlalar güvenlidir ancak çiğ bal yavrular için botulizm sporu taşıyabilir.',
      servingAndPrepTips:
        'Sadece nadir ve çok az miktarda verin. Yavru, diyabetik veya kilolu köpeklere kesinlikle vermeyin.',
      warningSigns: [
        'Mide rahatsızlığı veya yumuşak dışkı',
        'Aşırı susama veya idrara çıkma',
        'Zamanla kilo alımı',
      ],
      saferAlternatives: ['Yaban Mersini', 'Sade balkabağı püresi'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Kediler tatlı tadı algılayamaz ve yüksek şekeri zor sindirir. Bal besin değeri sunmaz ve kan şekerini olumsuz etkileyebilir.',
      servingAndPrepTips:
        'Ödül olarak bal vermeyin; et bazlı ödülleri tercih edin.',
      warningSigns: [
        'Hafif ishal veya kusma',
        'İştah azalması',
      ],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Dondurularak kurutulmuş somon'],
    },
  },
  'white-rice': {
    name: 'Beyaz Pirinç (Pişmiş)',
    shortName: 'Beyaz Pirinç',
    keywords: ['pirinç', 'pilav', 'haşlanmış pirinç', 'beyaz pirinç', 'pirinc'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Kısa süreli mide toparlanmasında veterinerler tarafından sıkça önerilen, sindirimi kolay sade bir karbonhidrattır.',
      servingAndPrepTips:
        'Tereyağı, tuz, sarımsak, yağ veya baharat olmadan tamamen pişmiş ve sade verin.',
      warningSigns: [
        'Fazla verilirse diyabetik köpeklerde kan şekeri artışı',
        'Aşırı tüketimde hafif kabızlık',
      ],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Sade balkabağı püresi'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Küçük ve ara sıra verilen miktarlarda toksik değildir; ancak kediler zorunlu etoburdur ve tahıla ihtiyaç duymazlar.',
      servingAndPrepTips:
        'Veteriner öneriyorsa sade pişmiş etle karıştırılmış 1–2 çay kaşığını geçmeyin.',
      warningSigns: [
        'Fazla verilirse yumuşak dışkı',
        'Öğün yerine geçerse yetersiz beslenme',
      ],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Sade pişmiş hindi'],
    },
  },
  'grapes-raisins': {
    name: 'Üzüm & Kuru Üzüm',
    shortName: 'Üzüm',
    keywords: ['üzüm', 'uzum', 'kuru üzüm', 'kuş üzümü', 'sultaniye', 'üzüm suyu'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Köpeklerde ani ve şiddetli böbrek yetmezliğine yol açabilen tartarik asit bileşikleri içerir. Güvenli bir doz yoktur.',
      servingAndPrepTips:
        'Taze üzüm, kuru üzüm, kuruyemiş karışımları, üzümlü ekmek ve üzüm suyundan tamamen kaçının.',
      warningSigns: [
        'Saatler içinde tekrarlayan kusma',
        'Halsizlik veya güçsüzlük',
        'İştah kaybı',
        'İdrar azalması veya hiç yapmama',
      ],
      saferAlternatives: ['Yaban Mersini', 'Elma Dilimleri (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kedilerde potansiyel böbrek toksisitesi ve sindirim rahatsızlığı ile ilişkilendirilmiştir. Hiçbir miktar risk almaya değmez.',
      servingAndPrepTips:
        'Üzüm, kuru üzüm ve üzümlü tatlıları uzak tutun.',
      warningSigns: [
        'Kusma veya ishal',
        'Saklanma veya halsizlik',
        'Su içme veya idrarda değişiklik',
      ],
      saferAlternatives: ['Karpuz (Çekirdeksiz)', 'Dondurularak kurutulmuş tavuk'],
    },
  },
  avocado: {
    name: 'Avokado',
    shortName: 'Avokado',
    keywords: ['avokado', 'guacamole', 'avocado'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Kabuğu, çekirdeği ve yaprakları yüksek düzeyde persin içerir ve büyük çekirdeği boğulma riski taşır. Yüksek yağlı et kısmı pankreatiti tetikleyebilir.',
      servingAndPrepTips:
        'Özellikle soğan ve sarımsak içeren guacamoleden kaçının. Yutulduysa kabuk ve çekirdeği hemen uzaklaştırın.',
      warningSigns: [
        'Kusma veya yağlı ishal',
        'Karın ağrısı',
        'Çekirdek çiğnendiyse öksürük veya öğürme',
      ],
      saferAlternatives: ['Salatalık', 'Sade balkabağı püresi'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Yüksek yağ içeriği ile kabuk/çekirdekteki persin kedilerde mide rahatsızlığı, kusma ve pankreatit riskine neden olabilir.',
      servingAndPrepTips:
        'Avokado, guacamole, kabuk veya çekirdeğini kedilerle paylaşmayın.',
      warningSigns: [
        'Kusma veya ishal',
        'İştah azalması',
        'Halsizlik',
      ],
      saferAlternatives: ['Sade pişmiş somon', 'Sade balkabağı püresi'],
    },
  },
  apple: {
    name: 'Elma Dilimleri (Çekirdeksiz)',
    shortName: 'Elma',
    keywords: ['elma', 'yeşil elma', 'kırmızı elma', 'elma dilimi'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Nefesi tazelemeye yardımcı olan düşük kalorili lif, A ve C vitamini kaynağıdır.',
      servingAndPrepTips:
        'Yıkayın, göbeğini ve tüm çekirdeklerini çıkarın (çekirdekler eser amigdalin içerir). Küçük dilimler halinde verin.',
      warningSigns: [
        'Fazla verilirse gaz veya hafif ishal',
        'Büyük parçalardan boğulma riski',
      ],
      saferAlternatives: ['Yaban Mersini', 'Havuç'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Minik ısırıklarda sade elma eti kediler için toksik değildir, ancak çoğu kedi meyveyle ilgilenmez.',
      servingAndPrepTips:
        'Gerekirse soyun, çekirdekleri tamamen çıkarın ve en fazla bezelye büyüklüğünde verin.',
      warningSigns: ['Fazla verilirse hafif mide rahatsızlığı'],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade pişmiş hindi'],
    },
  },
  blueberries: {
    name: 'Yaban Mersini',
    shortName: 'Yaban Mersini',
    keywords: ['yaban mersini', 'blueberry', 'böğürtlen', 'orman meyvesi'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Antioksidan, lif ve C vitamini açısından zengindir; kalorisi doğal olarak düşüktür.',
      servingAndPrepTips:
        'İyice yıkayın ve taze ya da donmuş olarak eğitim ödülü şeklinde verin.',
      warningSigns: ['Çok fazla verilirse yumuşak dışkı'],
      saferAlternatives: ['Çilek', 'Elma Dilimleri (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Toksik değildir ve antioksidan içerir; ara sıra tek bir tane merak ödülü olarak güvenlidir.',
      servingAndPrepTips: 'Boğulmayı önlemek için yıkayıp ikiye bölün veya ezin.',
      warningSigns: ['Fazla verilirse hafif sindirim rahatsızlığı'],
      saferAlternatives: ['Dondurularak kurutulmuş somon', 'Sade haşlanmış tavuk'],
    },
  },
  banana: {
    name: 'Muz',
    shortName: 'Muz',
    keywords: ['muz', 'banana'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Potasyum, B6 ve C vitamini sağlar; ara sıra verilebilen yumuşak ve köpek dostu bir ödüldür.',
      servingAndPrepTips:
        'Kabuğunu tamamen soyun ve küçük dilimler verin. Doğal şeker nedeniyle günlük kalorinin %10’unu geçmesin.',
      warningSigns: ['Fazla lif/şekerden kabızlık veya yumuşak dışkı'],
      saferAlternatives: ['Yaban Mersini', 'Sade balkabağı püresi'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Toksik değildir ancak zorunlu etoburlar için şeker ve nişasta oranı yüksektir.',
      servingAndPrepTips: 'Kabuksuz, nadiren minik bir dilimden fazlasını vermeyin.',
      warningSigns: ['Fazla verilirse mide rahatsızlığı veya kusma'],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Dondurularak kurutulmuş balık'],
    },
  },
  strawberries: {
    name: 'Çilek',
    shortName: 'Çilek',
    keywords: ['çilek', 'cilek', 'strawberry'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'C vitamini, lif ve diş temizliğine destek olan doğal enzimler içeren düşük kalorili meyvedir.',
      servingAndPrepTips:
        'Yeşil saplarını çıkarın ve küçük doğrayın. Şuruplu konserve çilek vermeyin.',
      warningSigns: ['Aşırı tüketimde şekerden hafif ishal'],
      saferAlternatives: ['Yaban Mersini', 'Karpuz (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Minik parçalarda toksik değildir, ancak kediler meyveden az besin alır.',
      servingAndPrepTips: 'Yıkayın, sapını çıkarın ve çok küçük doğrayın.',
      warningSigns: ['Fazla verilirse hafif mide rahatsızlığı'],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade pişmiş hindi'],
    },
  },
  watermelon: {
    name: 'Karpuz (Çekirdeksiz)',
    shortName: 'Karpuz',
    keywords: ['karpuz', 'kavun'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Yaklaşık %92 su içerir; sıcak havalarda ferahlatıcı, düşük kalorili bir atıştırmalıktır.',
      servingAndPrepTips:
        'Bağırsak tıkanıklığını önlemek için tüm çekirdekleri ve sert yeşil kabuğu çıkarın.',
      warningSigns: ['Kabuk veya çekirdek yutulursa mide rahatsızlığı'],
      saferAlternatives: ['Salatalık', 'Yaban Mersini'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Çekirdeksiz ve kabuksuz minik küpler halinde ferahlatıcı ve toksik değildir.',
      servingAndPrepTips: 'Her çekirdeği çıkarıp sadece yumuşak pembe etini ölçülü verin.',
      warningSigns: ['Fazla verilirse yumuşak dışkı'],
      saferAlternatives: ['Tuzsuz kemik suyu', 'Sade haşlanmış tavuk'],
    },
  },
  cherries: {
    name: 'Kiraz (Çekirdekli)',
    shortName: 'Kiraz',
    keywords: ['kiraz', 'vişne', 'kiraz çekirdeği'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Çekirdekleri, sapları ve yaprakları siyanür bileşikleri içerir ve çekirdekleri ciddi boğulma/tıkanma riski taşır.',
      servingAndPrepTips:
        'Kazara çekirdek yutulmasını önlemek için kirazdan tamamen kaçının.',
      warningSigns: [
        'Nefes almada güçlük',
        'Parlak kırmızı diş etleri',
        'Genişlemiş göz bebekleri',
        'Kusma veya öğürme',
      ],
      saferAlternatives: ['Yaban Mersini', 'Çilek'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kiraz çekirdekleri, sapları ve yaprakları kediler için toksik siyanogenik glikozitler içerir.',
      servingAndPrepTips: 'Taze ve şekerlenmiş kirazları kedilerden uzak tutun.',
      warningSigns: [
        'Genişlemiş göz bebekleri',
        'Hızlı veya zor nefes alma',
        'Kusma',
      ],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade pişmiş somon'],
    },
  },
  citrus: {
    name: 'Limon / Misket Limonu',
    shortName: 'Limon',
    keywords: ['limon', 'misket limonu', 'narenciye', 'greyfurt', 'portakal kabuğu'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Mideyi tahriş eden sitrik asit, uçucu yağlar ve psoralen içerir; yüksek miktarda sinir sistemi baskılanmasına yol açabilir.',
      servingAndPrepTips:
        'Limon, misket limonu, kabukları ve narenciye yağlarını köpeklerden uzak tutun.',
      warningSigns: [
        'Salya artışı veya dudak yalama',
        'Kusma veya ishal',
        'Işık hassasiyeti veya halsizlik',
      ],
      saferAlternatives: ['Elma Dilimleri (Çekirdeksiz)', 'Yaban Mersini'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kedilerin karaciğeri narenciye uçucu yağlarını parçalayamadığı için oldukça toksiktir.',
      servingAndPrepTips:
        'Narenciye meyveleri, kabukları, suları ve difüzör yağlarını kedilerden uzak tutun.',
      warningSigns: [
        'Salya akması veya ağızda köpük',
        'Kusma veya ishal',
        'Güçsüzlük veya titreme',
      ],
      saferAlternatives: ['Kedi nanesi (kuru)', 'Dondurularak kurutulmuş somon'],
    },
  },
  pineapple: {
    name: 'Ananas',
    shortName: 'Ananas',
    keywords: ['ananas', 'pineapple'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Taze ananas eti küçük lokmalarda güvenlidir ancak doğal şeker ve asit oranı yüksektir.',
      servingAndPrepTips:
        'Dikenli kabuğunu ve sert göbeğini çıkarın; şuruplu konserve ananas vermeyin.',
      warningSigns: ['Asitli mide veya yumuşak dışkı'],
      saferAlternatives: ['Yaban Mersini', 'Karpuz (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Toksik olmasa da yüksek asit ve şeker kedinin midesini tahriş edebilir.',
      servingAndPrepTips: 'Ödül olarak vermeyin; protein bazlı atıştırmalıkları tercih edin.',
      warningSigns: ['Kusma veya yumuşak dışkı'],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Sade pişmiş hindi'],
    },
  },
  mango: {
    name: 'Mango (Çekirdeksiz)',
    shortName: 'Mango',
    keywords: ['mango'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Ara sıra soyulmuş küpler halinde verildiğinde A, B6, C ve E vitamini sağlayan tatlı bir meyvedir.',
      servingAndPrepTips:
        'Kabuğunu soyun ve büyük sert çekirdeğini atın (boğulma riski ve eser siyanür).',
      warningSigns: ['Fazla verilirse şekerden ishal'],
      saferAlternatives: ['Elma Dilimleri (Çekirdeksiz)', 'Yaban Mersini'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters: 'Meyve eti toksik değildir ancak kediler için fazla şekerlidir.',
      servingAndPrepTips: 'Kabuksuz ve çekirdeksiz olarak nadiren çok minik bir parça verin.',
      warningSigns: ['Hafif sindirim rahatsızlığı'],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade pişmiş somon'],
    },
  },
  onion: {
    name: 'Soğan',
    shortName: 'Soğan',
    keywords: ['soğan', 'sogan', 'arpacık soğan', 'taze soğan', 'pırasa', 'soğan tozu'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Kırmızı kan hücrelerini parçalayıp hemolitik anemiye yol açan N-propil disülfid içerir. Çiğ, pişmiş ve toz soğan hepsi toksiktir.',
      servingAndPrepTips:
        'Soğanla pişmiş yemek, çorba, sos, bebek maması veya soğan tozu içeren hiçbir şeyi paylaşmayın.',
      warningSigns: [
        'Soluk veya sarımsı diş etleri',
        'Halsizlik veya çabuk yorulma',
        'Koyu kırmızı-kahverengi idrar',
        'Kusma veya hızlı nefes alma',
      ],
      saferAlternatives: ['Havuç', 'Taze Fasulye'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kediler Allium türü bitkilere köpeklerden bile daha hassastır. Çok az miktarda soğan veya soğan tozu bile ciddi kan hücresi hasarına yol açar.',
      servingAndPrepTips:
        'Çiğ, pişmiş, kızarmış veya toz tüm soğan ve frenk soğanından kesinlikle kaçının.',
      warningSigns: [
        'Soluk diş etleri veya halsizlik',
        'Hızlı solunum',
        'İştah kaybı veya kusma',
        'Koyu renkli idrar',
      ],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Sade balkabağı püresi'],
    },
  },
  garlic: {
    name: 'Sarımsak',
    shortName: 'Sarımsak',
    keywords: ['sarımsak', 'sarimsak', 'sarımsak tozu', 'sarımsaklı ekmek', 'aioli'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Soğandan yaklaşık 3–5 kat daha güçlü konsantre Allium bileşiği içerir; kırmızı kan hücrelerine zarar verip anemiye yol açar.',
      servingAndPrepTips:
        'Çiğ sarımsak, sarımsaklı ekmek, baharat karışımları ve sarımsak tozundan kaçının.',
      warningSigns: [
        'Salya veya kusma',
        'Soluk diş etleri',
        'Halsizlik veya bayılma',
        'Yüksek kalp hızı',
      ],
      saferAlternatives: ['Havuç', 'Salatalık'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Et suyu veya baharatlardaki küçük iz miktarları bile kediler için aşırı toksiktir ve kırmızı kan hücrelerini tahrip eder.',
      servingAndPrepTips:
        'Paylaşmadan önce et suları, etler ve soslarda gizli sarımsak tozu olup olmadığını kontrol edin.',
      warningSigns: [
        'Halsizlik veya saklanma',
        'Kusma veya ishal',
        'Soluk diş etleri veya hızlı nefes',
      ],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Dondurularak kurutulmuş somon'],
    },
  },
  carrots: {
    name: 'Havuç',
    shortName: 'Havuç',
    keywords: ['havuç', 'havuc', 'bebek havuç'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Göz ve diş sağlığını destekleyen beta-karoten (A vitamini) ve lif açısından zengin, düşük kalorili kıtır bir sebzedir.',
      servingAndPrepTips:
        'Tereyağı, yağ veya baharat olmadan küçük çubuklar halinde çiğ ya da hafif buharda pişmiş verin.',
      warningSigns: ['Küçük köpekler bütün yutarsa boğulma riski'],
      saferAlternatives: ['Taze Fasulye', 'Salatalık'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Yumuşak pişirilip ezildiğinde veya çok ince doğrandığında toksik olmayan bir sebzedir.',
      servingAndPrepTips: 'Kediler için mutlaka iyice pişirin ve baharat eklemeyin.',
      warningSigns: ['Çiğ ve sert verilirse boğulma riski'],
      saferAlternatives: ['Sade balkabağı püresi', 'Sade haşlanmış tavuk'],
    },
  },
  cucumber: {
    name: 'Salatalık',
    shortName: 'Salatalık',
    keywords: ['salatalık', 'salatalik', 'hıyar'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Kalorisi ve yağı çok düşük, su oranı yüksektir — kilo kontrolündeki köpekler için idealdir.',
      servingAndPrepTips:
        'Yıkayıp ince dilimler halinde verin. Kesinlikle turşu vermeyin.',
      warningSigns: ['Çok fazla verilirse hafif gaz'],
      saferAlternatives: ['Taze Fasulye', 'Havuç'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Soyulmuş minik ısırıklarda toksik değildir ve sulu bir atıştırmalıktır.',
      servingAndPrepTips: 'Tuz veya sirke olmadan taze ve sade verin.',
      warningSigns: ['Düşük risk; tuz/baharat nedeniyle turşudan kaçının'],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade pişmiş somon'],
    },
  },
  pumpkin: {
    name: 'Sade Balkabağı Püresi',
    shortName: 'Balkabağı',
    keywords: ['balkabağı', 'balkabagi', 'kabak püresi', 'kabak'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Sindirimi nazikçe düzenleyen ve yumuşak dışkıyı toparlamaya yardımcı olan çözünür lif içerir.',
      servingAndPrepTips:
        'Yalnızca %100 saf pişmiş balkabağı kullanın — şekerli/baharatlı tatlı karışımlarını ASLA vermeyin.',
      warningSigns: ['Aşırı miktarda verilirse yumuşak dışkı'],
      saferAlternatives: ['Tatlı Patates (Pişmiş)', 'Beyaz Pirinç (Pişmiş)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Sindirim düzeni ve tüy yumağı geçişi için veterinerler tarafından sıkça küçük miktarlarda (1/2–1 çay kaşığı) önerilir.',
      servingAndPrepTips:
        'Etikette yalnızca %100 balkabağı yazdığından emin olun — şeker, tuz veya baharat olmamalı.',
      warningSigns: ['Fazla verilirse yumuşak dışkı'],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Beyaz Pirinç (Pişmiş)'],
    },
  },
  'sweet-potato': {
    name: 'Tatlı Patates (Pişmiş)',
    shortName: 'Tatlı Patates',
    keywords: ['tatlı patates', 'tatli patates'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Sağlıklı sindirim için lif, B6 ve C vitamini ile beta-karoten deposudur.',
      servingAndPrepTips:
        'Daima iyice pişirin, soyun ve tereyağı/şeker olmadan sade verin.',
      warningSigns: ['Çiğ verilirse sindirim rahatsızlığı'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Havuç'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Minik pişmiş miktarlarda toksik değildir, ancak kediler az bitkisel karbonhidrata ihtiyaç duyar.',
      servingAndPrepTips: 'Ara sıra minik bir küp olarak tamamen sade ve iyi pişmiş verin.',
      warningSigns: ['Fazla veya baharatlı verilirse mide rahatsızlığı'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Sade pişmiş hindi'],
    },
  },
  'green-beans': {
    name: 'Taze Fasulye',
    shortName: 'Taze Fasulye',
    keywords: ['taze fasulye', 'yeşil fasulye', 'fasulye'],
    dog: {
      verdict: 'safe',
      whyItMatters: 'K ve C vitamini dolu, düşük kalorili ve lifli bir sebzedir.',
      servingAndPrepTips:
        'Taze, buharda pişmiş veya tuzsuz konserve olarak küçük parçalara bölüp verin.',
      warningSigns: ['Tuzlu konserve kullanılırsa yüksek sodyum riski'],
      saferAlternatives: ['Havuç', 'Salatalık'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters: 'Sade buharda pişirilip ince doğrandığında toksik değildir.',
      servingAndPrepTips: 'Yağ, sarımsak, tuz veya tereyağı eklemeyin.',
      warningSigns: ['Fazla verilirse hafif gaz'],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Sade Balkabağı Püresi'],
    },
  },
  broccoli: {
    name: 'Brokoli (Sade)',
    shortName: 'Brokoli',
    keywords: ['brokoli'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Çok az sade miktarda güvenlidir, ancak izotiyosiyanatlar günlük alımın %10’unu aşarsa gaz ve mide tahrişi yapar.',
      servingAndPrepTips: 'Tereyağı veya sarımsak olmadan hafif buharda pişirin.',
      warningSigns: ['Gaz veya şişkinlik', 'Fazla miktarda kusma'],
      saferAlternatives: ['Taze Fasulye', 'Havuç'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters: 'Minik buharda pişmiş lokmalarda toksik değildir.',
      servingAndPrepTips: 'Buharda pişmiş, tamamen sade ve çok küçük doğranmış verin.',
      warningSigns: ['Fazla verilirse hafif gaz'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Sade haşlanmış tavuk'],
    },
  },
  'raw-potato': {
    name: 'Çiğ / Yeşil Patates',
    shortName: 'Çiğ Patates',
    keywords: ['çiğ patates', 'yeşil patates', 'patates kabuğu', 'patates filizi'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Çiğ ve yeşil patatesler köpeklerin sindirim ve sinir sistemi için toksik solanin içerir.',
      servingAndPrepTips:
        'Çiğ patates kabuğu ve yeşil filizleri vermeyin. Sade tam pişmiş beyaz patates çok az miktarda daha güvenlidir.',
      warningSigns: ['Kusma veya ishal', 'Halsizlik veya sersemlik', 'Yavaş kalp atışı'],
      saferAlternatives: ['Tatlı Patates (Pişmiş)', 'Beyaz Pirinç (Pişmiş)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters: 'Çiğ veya yeşil patates ve bitkilerindeki solanin kediler için toksiktir.',
      servingAndPrepTips: 'Çiğ patates, kabuk ve filizleri uzak tutun.',
      warningSigns: ['Salya veya kusma', 'İshal', 'Güçsüzlük'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Sade haşlanmış tavuk'],
    },
  },
  tomato: {
    name: 'Yeşil Domates & Yaprakları',
    shortName: 'Domates',
    keywords: ['domates', 'yeşil domates', 'domates yaprağı'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Olgunlaşmamış yeşil domates, sap ve yapraklar tomatin/solanin içerir ve mideyi bozabilir. Olgun kırmızı et kısmı az miktarda daha güvenlidir.',
      servingAndPrepTips:
        'Bahçedeki domates bitkilerini çevirin. Soğan veya sarımsaklı domates soslarını asla vermeyin.',
      warningSigns: ['Salya veya kusma', 'Koordinasyon kaybı', 'Güçsüzlük'],
      saferAlternatives: ['Havuç', 'Salatalık'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Domates sapı, yaprağı ve yeşil meyvesi kediler için toksik solanin/tomatin içerir.',
      servingAndPrepTips: 'Domates bitkilerini ve soslarını kedilerden uzak tutun.',
      warningSigns: ['Yoğun salya', 'Kusma veya ishal', 'Geniş göz bebekleri veya halsizlik'],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Sade Balkabağı Püresi'],
    },
  },
  corn: {
    name: 'Mısır (Koçansız)',
    shortName: 'Mısır',
    keywords: ['mısır', 'misir', 'mısır koçanı', 'patlamış mısır'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Mısır alerjisi yoksa sade pişmiş taneler güvenlidir; ancak mısır koçanı ciddi bağırsak tıkanıklığının başlıca nedenidir.',
      servingAndPrepTips: 'Sade taneleri koçandan tamamen ayırın. Tereyağı ve tuzu atlayın.',
      warningSigns: ['Koçan yutulduysa kusma veya karın ağrısı', 'Mısır alerjisi varsa kaşıntı'],
      saferAlternatives: ['Taze Fasulye', 'Havuç'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Sade pişmiş taneler toksik değildir ancak zorunlu etoburlar için nişastalı ve gereksizdir.',
      servingAndPrepTips: 'Koçan veya tereyağlı patlamış mısıra asla izin vermeyin.',
      warningSigns: ['Hassas kedilerde sindirim bozukluğu veya kaşıntı'],
      saferAlternatives: ['Sade pişmiş hindi', 'Dondurularak kurutulmuş somon'],
    },
  },
  'wild-mushrooms': {
    name: 'Yabani Mantarlar',
    shortName: 'Mantar',
    keywords: ['mantar', 'yabani mantar', 'zehirli mantar'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Birçok yabani mantar türü ölümcül karaciğer/böbrek yetmezliğine ve nörolojik belirtilere yol açar.',
      servingAndPrepTips:
        'Bahçedeki yabani mantarları hemen temizleyin; bilinmeyen mantar yenmesini acil durum sayın.',
      warningSigns: ['Şiddetli kusma veya ishal', 'Salya veya karın ağrısı', 'Sarılık veya sendeleme', 'Nöbet'],
      saferAlternatives: ['Havuç', 'Taze Fasulye'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Bilinmeyen yabani mantarlar kedilerde hızla ölümcül karaciğer veya böbrek yetmezliğine yol açabilir.',
      servingAndPrepTips: 'Mantarlı yemek paylaşmayın ve dış mekan mantarlarından uzak tutun.',
      warningSigns: ['Kusma veya ishal', 'Güçsüzlük veya titreme', 'Sarı göz/diş eti'],
      saferAlternatives: ['Sade haşlanmış tavuk', 'Dondurularak kurutulmuş tavuk'],
    },
  },
  'plain-chicken': {
    name: 'Sade Haşlanmış Tavuk',
    shortName: 'Tavuk',
    keywords: ['tavuk', 'haşlanmış tavuk', 'tavuk göğsü', 'pişmiş tavuk'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Mide toparlanmasında sade beyaz pirinçle sıkça verilen yağsız ve kolay sindirilebilir proteindir (tavuk alerjisi varsa kaçının).',
      servingAndPrepTips:
        'Kemiksiz, derisiz, iyice pişmiş ve tuz/sarımsak/yağ olmadan tamamen sade verin.',
      warningSigns: ['Tavuk alerjisi varsa kaşıntı, kulak kızarıklığı veya yumuşak dışkı', 'Pişmiş kemik kıymık riski'],
      saferAlternatives: ['Sade Pişmiş Hindi', 'Beyaz Pirinç (Pişmiş)'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters:
        'Kedilerin kolay sindirdiği türe uygun yağsız proteindir (tavuk alerjisi varsa kaçının).',
      servingAndPrepTips: 'Baharatsız iyice pişirin, deri ve kemikleri çıkarıp ince didikleyin.',
      warningSigns: ['Tavuk alerjisi varsa kusma veya kaşıntı'],
      saferAlternatives: ['Sade Pişmiş Hindi', 'Sade Pişmiş Somon'],
    },
  },
  'cooked-turkey': {
    name: 'Sade Pişmiş Hindi',
    shortName: 'Hindi',
    keywords: ['hindi', 'pişmiş hindi', 'hindi göğsü'],
    dog: {
      verdict: 'safe',
      whyItMatters: 'Derisiz ve baharatsız verildiğinde çoğu mideye iyi gelen yağsız proteindir.',
      servingAndPrepTips: 'Deri, yağlı soslar, iç pilav, sarımsak ve pişmiş kemiklerden kaçının.',
      warningSigns: ['Yağlı deri veya sostan pankreatit riski'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Balkabağı Püresi'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters: 'Ara sıra mama üstü ödül olarak harika yüksek proteinli yağsız ettir.',
      servingAndPrepTips: 'Tam pişmiş beyaz et, derisiz, kemiksiz ve baharatsız verin.',
      warningSigns: ['Soğan/sarımsak tozu ile baharatlanmışsa mide rahatsızlığı'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Pişmiş Somon'],
    },
  },
  'cooked-salmon': {
    name: 'Sade Pişmiş Somon',
    shortName: 'Somon',
    keywords: ['somon', 'pişmiş somon', 'balık', 'balik'],
    dog: {
      verdict: 'safe',
      whyItMatters: 'Parlak tüy, sağlıklı cilt ve eklem desteği sağlayan omega-3 yağ asitlerince zengindir.',
      servingAndPrepTips:
        'Daima iyice pişirin (çiğ somon parazit taşıyabilir) ve tüm kılçıkları temizleyin.',
      warningSigns: ['Balık hassasiyeti varsa alerji', 'Çiğ somon yenirse kusma/ateş'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Pişmiş Hindi'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters: 'Kedilerin sevdiği omega-3 ve taurin destekleyici hayvansal proteindir.',
      servingAndPrepTips: 'Yağ ve tuz olmadan iyice pişirin, kılçıkları tamamen ayıklayın.',
      warningSigns: ['Balık alerjisi varsa kaşıntı veya sindirim bozukluğu'],
      saferAlternatives: ['Sade Pişmiş Hindi', 'Sade Haşlanmış Tavuk'],
    },
  },
  'cooked-egg': {
    name: 'Sade Pişmiş Yumurta',
    shortName: 'Yumurta',
    keywords: ['yumurta', 'haşlanmış yumurta', 'omlet'],
    dog: {
      verdict: 'safe',
      whyItMatters: 'Esansiyel amino asitler, yağ asitleri ile A ve B12 vitamini içeren tam proteindir.',
      servingAndPrepTips: 'Tereyağı, süt, yağ, tuz veya karabiber olmadan tamamen haşlanmış/pişmiş verin.',
      warningSigns: ['Yalnızca çiğ yumurtada biotin eksikliği/Salmonella riski'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Pişmiş Hindi'],
    },
    cat: {
      verdict: 'safe',
      whyItMatters: 'Amino asitler bakımından zengin sindirilebilir hayvansal proteindir.',
      servingAndPrepTips: 'Tam pişmiş ve baharatsız olarak ara sıra küçük miktarda verin.',
      warningSigns: ['Tereyağı veya yağda pişmişse hafif mide bozukluğu'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Pişmiş Somon'],
    },
  },
  'cooked-bones': {
    name: 'Pişmiş Kemikler',
    shortName: 'Pişmiş Kemik',
    keywords: ['pişmiş kemik', 'tavuk kemiği', 'et kemiği', 'kemik'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Pişirme kemiği kurutup kırılganlaştırır; boğaz, mide veya bağırsağı delebilecek keskin kıymıklara ayrılır.',
      servingAndPrepTips: 'Pişmiş kemikleri hemen kapalı çöp kutusuna atın.',
      warningSigns: ['Boğulma veya ağza pati atma', 'Kanlı dışkı veya kusma', 'Şiddetli karın ağrısı'],
      saferAlternatives: ['Havuç', 'Sade Haşlanmış Tavuk'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kırılgan pişmiş kümes veya balık kemikleri kolayca parçalanıp iç yaralanma veya boğulmaya yol açar.',
      servingAndPrepTips: 'Kedilere asla pişmiş tavuk, hindi veya balık kemiği vermeyin.',
      warningSigns: ['Öğürme veya salya', 'Kusma', 'Yemeyi reddetme'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Dondurularak kurutulmuş somon'],
    },
  },
  bacon: {
    name: 'Salam / Pastırma / Şarküteri',
    shortName: 'Şarküteri',
    keywords: ['salam', 'sosis', 'sucuk', 'pastırma', 'jambon', 'şarküteri', 'bacon'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Yağ, sodyum ve nitrat koruyucuları çok yüksektir; ağrılı pankreatit ve aşırı susuzluğun sık nedenidir.',
      servingAndPrepTips: 'Pastırma, sucuk, sosis ve şarküteriden kaçının; sade pişmiş yağsız et seçin.',
      warningSigns: ['Kusma veya yağlı ishal', 'Kambur duruş / karın ağrısı', 'Aşırı susama'],
      saferAlternatives: ['Sade Pişmiş Hindi', 'Sade Haşlanmış Tavuk'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Aşırı tuz ve yağ kedi böbreklerini zorlar; şarküteri ürünleri sıkça sarımsak/soğan tozu içerir.',
      servingAndPrepTips: 'Salam, jambon, sosis ve pastırma vermeyin.',
      warningSigns: ['Aşırı susama', 'Kusma veya ishal', 'Halsizlik'],
      saferAlternatives: ['Sade Pişmiş Hindi', 'Sade Pişmiş Somon'],
    },
  },
  'canned-tuna': {
    name: 'Konserve Ton Balığı (Suda)',
    shortName: 'Ton Balığı',
    keywords: ['ton balığı', 'ton baligi', 'konserve ton'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Ara sıra suda bekletilmiş minik bir parça güvenlidir, ancak ton balığı küçük balıklardan daha fazla cıva ve sodyum içerir.',
      servingAndPrepTips: 'Sadece sade, tuzsuz, suda ton balığını nadiren kullanın — yağlı/baharatlı olmasın.',
      warningSigns: ['Yağlı konservede mide bozukluğu', 'Düzenli verilirse cıva birikimi'],
      saferAlternatives: ['Sade Pişmiş Somon', 'Sade Haşlanmış Tavuk'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'İnsan konserve ton balığı taurin ve vitamin eksiktir; sık verilirse cıva riski ve seçici yeme alışkanlığı yaratır.',
      servingAndPrepTips: 'En fazla nadir bir çay kaşığı suda ton balığı verin.',
      warningSigns: ['Dengeli kedi mamasını reddetme', 'Her gün verilirse besin dengesizliği'],
      saferAlternatives: ['Sade Pişmiş Somon', 'Sade Pişmiş Hindi'],
    },
  },
  cheese: {
    name: 'Peynir (Sade / Az Tuzlu)',
    shortName: 'Peynir',
    keywords: ['peynir', 'kaşar', 'mozzarella', 'lor peyniri', 'beyaz peynir', 'cheddar'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Birçok köpek az yağlı sade peynirden minik küpleri tolere edebilir; ancak laktoz, yağ ve tuz mide bozukluğu yapabilir.',
      servingAndPrepTips:
        'Bezelye büyüklüğünde az yağlı sade küpler verin. Küflü, sarımsaklı veya süt alerjisi olan köpeklere vermeyin.',
      warningSigns: ['Gaz veya yumuşak dışkı', 'Kusma'],
      saferAlternatives: ['Havuç', 'Sade Haşlanmış Tavuk'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Yetişkin kedilerin çoğu laktoz intoleranslıdır; süt ürünleri gaz ve ishalin yaygın tetikleyicisidir.',
      servingAndPrepTips: 'Alerjisi yoksa çok nadir minik bir kırıntıyla sınırlayın veya tamamen atlayın.',
      warningSigns: ['İshal veya gaz', 'Kusma'],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade Pişmiş Hindi'],
    },
  },
  'plain-yogurt': {
    name: 'Sade Yoğurt',
    shortName: 'Yoğurt',
    keywords: ['yoğurt', 'yogurt', 'süzme yoğurt', 'kefir'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Sütten daha az laktoz ve canlı kültür içerir, ancak hassas köpekler yine de süt ürünlerine tepki verebilir.',
      servingAndPrepTips:
        'YALNIZCA sade şekersiz yoğurt seçin — ksilitol içerebilen aromalı/diyet yoğurtlardan kesinlikle kaçının.',
      warningSigns: ['Yumuşak dışkı veya gaz', 'Ksilitol içeriyorsa acil durum'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Yaban Mersini'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters: 'Sütten daha düşük laktozludur ancak birçok yetişkin kedi yine de zor sindirir.',
      servingAndPrepTips: 'Verilecekse yalnızca minik bir yalama sade şekersiz yoğurtla sınırlayın.',
      warningSigns: ['İshal veya kusma'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Sade Haşlanmış Tavuk'],
    },
  },
  milk: {
    name: 'İnek Sütü / Krema',
    shortName: 'Süt',
    keywords: ['süt', 'sut', 'krema', 'tereyağı', 'krem şanti'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Yetişkin köpekler daha az laktaz üretir; süt ve krema sindirim sorununa ve fazla yağ alımına yol açabilir.',
      servingAndPrepTips: 'Süt yerine daima taze içme suyu verin.',
      warningSigns: ['Gaz, şişkinlik veya ishal', 'Kusma'],
      saferAlternatives: ['Salatalık', 'Karpuz (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Klasik algının aksine çoğu yetişkin kedi laktoz intoleranslıdır — süt ishal ve sıvı kaybına neden olur.',
      servingAndPrepTips: 'İnek sütü yerine taze su (veya kediye özel laktozsuz ödül) verin.',
      warningSigns: ['Sulu ishal', 'Karın krampları', 'Kusma'],
      saferAlternatives: ['Sade Pişmiş Hindi', 'Sade Haşlanmış Tavuk'],
    },
  },
  'ice-cream': {
    name: 'Dondurma',
    shortName: 'Dondurma',
    keywords: ['dondurma', 'gelato', 'frozen yoğurt'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Yüksek şeker, yağ ve süt mideyi bozar; birçok aroma gizli çikolata, makadamya, kuru üzüm veya ksilitol içerir.',
      servingAndPrepTips:
        'Yaz ödülü olarak sade balkabağı püresi veya ezilmiş muz dilimlerini dondurun.',
      warningSigns: ['Kusma veya ishal', 'Çikolata/ksilitol içeriyorsa hızlı zehirlenme'],
      saferAlternatives: ['Yaban Mersini', 'Sade Balkabağı Püresi'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Laktoz, yoğun yağ, şeker ve bazen çikolata veya kahve gibi toksik eklentiler içerir.',
      servingAndPrepTips: 'Dondurmayı kedilerle paylaşmayın.',
      warningSigns: ['İshal veya kusma', 'Halsizlik'],
      saferAlternatives: ['Sade Pişmiş Somon', 'Dondurularak kurutulmuş tavuk'],
    },
  },
  'macadamia-nuts': {
    name: 'Makadamya Fındığı',
    shortName: 'Makadamya',
    keywords: ['makadamya', 'macadamia'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Köpeklere özgü şekilde toksiktir — birkaç adet bile 12 saat içinde kas güçsüzlüğü, yüksek ateş ve arka bacak felcine yol açabilir.',
      servingAndPrepTips: 'Makadamya içeren kurabiye, karışım veya çikolataları kesinlikle vermeyin.',
      warningSigns: ['Arka bacak güçsüzlüğü veya ayağa kalkamama', 'Titreme ve yüksek ateş', 'Kusma veya halsizlik'],
      saferAlternatives: ['Elma Dilimleri (Çekirdeksiz)', 'Havuç'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters: 'Çok yüksek yağ içeriği boğulma ve pankreatit riski yaratır.',
      servingAndPrepTips: 'Kuruyemiş kavanozlarını güvenli şekilde saklayın.',
      warningSigns: ['Kusma veya ishal', 'Halsizlik'],
      saferAlternatives: ['Dondurularak kurutulmuş somon', 'Sade Haşlanmış Tavuk'],
    },
  },
  'peanut-butter': {
    name: 'Fıstık Ezmesi (Ksilitolsüz)',
    shortName: 'Fıstık Ezmesi',
    keywords: ['fıstık ezmesi', 'fistik ezmesi', 'yer fıstığı', 'fıstık'],
    dog: {
      verdict: 'safe',
      whyItMatters:
        'Sade ve tuzsuz fıstık ezmesi protein ve sağlıklı yağ sunar — ksilitolsüz olduğu doğrulandığında sevilen bir ödüldür.',
      servingAndPrepTips:
        'KRİTİK: Etiketi daima ksilitol (huş şekeri) açısından kontrol edin. Tuzsuz ve şekersiz seçip az miktarda verin.',
      warningSigns: ['Fazla verilirse kilo alımı', 'Ksilitol içeriyorsa ACİL DURUM'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Elma Dilimleri (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters: 'Yoğun kıvamı yapışkan/boğucu olabilir ve kediler için fazla yağlı/tuzludur.',
      servingAndPrepTips: 'Et bazlı kedi ödüllerini tercih edin.',
      warningSigns: ['Öğürme veya hafif mide rahatsızlığı'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Pişmiş Somon'],
    },
  },
  'walnuts-pecans': {
    name: 'Ceviz / Pekan Cevizi',
    shortName: 'Ceviz',
    keywords: ['ceviz', 'pekan', 'karaceviz'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Küf toksinlerine (mikotoksin) yatkındır, yüksek yağlıdır ve zor sindirilir — nöbet veya tıkanıklık riski taşır.',
      servingAndPrepTips: 'Ceviz, pekan veya cevizli tatlıları paylaşmayın.',
      warningSigns: ['Titreme veya nöbet', 'Kusma veya ishal', 'Karın ağrısı'],
      saferAlternatives: ['Fıstık Ezmesi (Ksilitolsüz)', 'Yaban Mersini'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters: 'Yüksek yağ ve olası küf toksinleri nedeniyle kediler için güvenli değildir.',
      servingAndPrepTips: 'Kuruyemiş kaselerini ulaşamayacağı yerde tutun.',
      warningSigns: ['Kusma', 'Halsizlik veya titreme'],
      saferAlternatives: ['Dondurularak kurutulmuş tavuk', 'Sade Pişmiş Hindi'],
    },
  },
  almonds: {
    name: 'Badem',
    shortName: 'Badem',
    keywords: ['badem', 'badem ezmesi'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Makadamya kadar doğrudan toksik olmasa da zor sindirilir, yağlıdır ve çoğu zaman tuzlu veya sarımsaklıdır.',
      servingAndPrepTips: 'Bütün badem vermeyin; yere düşeni yerse öğürme ve mide için izleyin.',
      warningSigns: ['Kusma veya gaz', 'Küçük ırklarda boğulma riski'],
      saferAlternatives: ['Fıstık Ezmesi (Ksilitolsüz)', 'Havuç'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters: 'Sindirimi zordur ve besinsel faydası olmadan boğulma riski taşır.',
      servingAndPrepTips: 'Bütün bademleri ve aromalı yemişleri uzak tutun.',
      warningSigns: ['Sindirim bozukluğu veya öğürme'],
      saferAlternatives: ['Dondurularak kurutulmuş somon', 'Sade Haşlanmış Tavuk'],
    },
  },
  'chia-seeds': {
    name: 'Chia Tohumu (Islatılmış)',
    shortName: 'Chia Tohumu',
    keywords: ['chia', 'chia tohumu', 'keten tohumu'],
    dog: {
      verdict: 'safe',
      whyItMatters: 'Uygun şekilde ıslatıldığında lif, antioksidan ve bitkisel omega-3 içerir.',
      servingAndPrepTips:
        'Minik bir tutam vermeden önce suda en az 10 dakika bekletin — kuru kaşıkla vermeyin.',
      warningSigns: ['Fazla verilirse yumuşak dışkı'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Yaban Mersini'],
    },
    cat: {
      verdict: 'caution',
      whyItMatters:
        'Islatılmış minik miktarda toksik değildir ancak kediler bitkisel omega-3’ü balık yağı kadar iyi kullanamaz.',
      servingAndPrepTips: 'Kuru tohum vermeyin; omega-3 için pişmiş somonu tercih edin.',
      warningSigns: ['Fazla verilirse hafif sindirim bozukluğu'],
      saferAlternatives: ['Sade Pişmiş Somon', 'Sade Balkabağı Püresi'],
    },
  },
  nutmeg: {
    name: 'Muskat',
    shortName: 'Muskat',
    keywords: ['muskat', 'küçük hindistan cevizi', 'balkabağı baharatı'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Yön kaybı, kalp çarpıntısı, yüksek tansiyon ve nöbete yol açabilen miristisin toksini içerir.',
      servingAndPrepTips: 'Muskat içeren kek, tatlı veya baharat karışımlarını asla paylaşmayın.',
      warningSigns: ['Yön kaybı veya halüsinasyon', 'Ağız kuruluğu veya hızlı kalp', 'Karın ağrısı veya titreme'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Elma Dilimleri (Çekirdeksiz)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters: 'Muskattaki miristisin kediler için toksiktir; sinir ve sindirim sistemini etkiler.',
      servingAndPrepTips: 'Muskat içeren tüm tatlı ve baharatlardan kaçının.',
      warningSigns: ['Titreme veya yön kaybı', 'Yüksek kalp hızı', 'Kusma'],
      saferAlternatives: ['Sade Balkabağı Püresi', 'Sade Haşlanmış Tavuk'],
    },
  },
  salt: {
    name: 'Tuz / Tuzlu Et Suyu',
    shortName: 'Tuz',
    keywords: ['tuz', 'deniz tuzu', 'soya sosu', 'bulyon', 'tuzlu et suyu'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Aşırı tuz susuzluk ve sodyum iyon zehirlenmesine yol açar; küçük veya kalp/böbrek hastası köpeklerde özellikle risklidir.',
      servingAndPrepTips: 'Öğünleri nemlendirmek için tuzsuz, soğan/sarımsaksız et suyu kullanın.',
      warningSigns: ['Aşırı susama veya idrara çıkma', 'Kusma veya ishal', 'Titreme veya halsizlik'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Beyaz Pirinç (Pişmiş)'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kediler aşırı sodyuma oldukça duyarlıdır; elektrolit dengesizliği ve böbrek yorgunluğu riski doğar.',
      servingAndPrepTips: 'Soya sosu, cips, bulyon küpü ve tuzlu et sularından kaçının.',
      warningSigns: ['Aşırı susama', 'Kusma', 'Sendeleme veya halsizlik'],
      saferAlternatives: ['Sade Pişmiş Hindi', 'Sade Pişmiş Somon'],
    },
  },
  cinnamon: {
    name: 'Tarçın',
    shortName: 'Tarçın',
    keywords: ['tarçın', 'tarcin', 'tarçın yağı', 'tarçınlı çörek'],
    dog: {
      verdict: 'caution',
      whyItMatters:
        'Çok az Seylan tarçını genelde toksik değildir, ancak toz tarçın ağız/akciğeri tahriş eder ve uçucu yağı tehlikelidir.',
      servingAndPrepTips: 'Tarçın çubuğu, yağı ve şekerli tarçınlı tatlılardan kaçının.',
      warningSigns: ['Öksürük veya ağız tahrişi', 'Fazla miktarda kusma veya düşük kan şekeri'],
      saferAlternatives: ['Elma Dilimleri (Çekirdeksiz)', 'Sade Balkabağı Püresi'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Tarçın yağları ve bileşikleri kedinin ağzını tahriş eder; karaciğer uçucu yağları işleyemez.',
      servingAndPrepTips: 'Tarçın tozu, çubuğu ve difüzörlerini kedilerden uzak tutun.',
      warningSigns: ['Salya veya ağza pati atma', 'Kusma veya ishal', 'Halsizlik'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Dondurularak kurutulmuş somon'],
    },
  },
  'coffee-caffeine': {
    name: 'Kahve / Çay / Kafein',
    shortName: 'Kahve',
    keywords: ['kahve', 'espresso', 'kafein', 'çay', 'cay', 'matcha', 'enerji içeceği', 'türk kahvesi'],
    dog: {
      verdict: 'avoid',
      whyItMatters:
        'Kalbi ve merkezi sinir sistemini hızla aşırı uyaran metilksantinler (kafein) içerir.',
      servingAndPrepTips: 'Kahve telvesi, çay poşeti, kahve ve enerji içeceklerini kapalı tutun.',
      warningSigns: ['Huzursuzluk veya hızlı soluma', 'Kalp çarpıntısı', 'Kusma veya titreme', 'Nöbet'],
      saferAlternatives: ['Karpuz (Çekirdeksiz)', 'Salatalık'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters:
        'Kediler kafeine aşırı hassastır — birkaç yudum veya çiğnenmiş çay poşeti tehlikeli ritim bozukluğu yapabilir.',
      servingAndPrepTips: 'Kullanılmış kahve telvesi ve çay poşetlerini kapalı çöpe atın.',
      warningSigns: ['Hızlı solunum ve kalp atışı', 'Ajitasyon veya titreme', 'Kusma'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Pişmiş Somon'],
    },
  },
  'black-pepper': {
    name: 'Karabiber / Acı Biber',
    shortName: 'Baharat',
    keywords: ['karabiber', 'biber', 'acı biber', 'pul biber', 'acı sos', 'baharat'],
    dog: {
      verdict: 'caution',
      whyItMatters: 'Ağızda yanma, mide tahrişi ve solunum rahatsızlığına neden olur.',
      servingAndPrepTips: 'Paylaşılan yiyecekleri biber veya baharat eklemeden önce ayırın.',
      warningSigns: ['Hapşırma veya salya', 'Kusma veya ishal', 'Karın rahatsızlığı'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Havuç'],
    },
    cat: {
      verdict: 'avoid',
      whyItMatters: 'Kapsaisin ve acı yağlar kedilerin hassas sindirim kanalını ve ağız dokusunu tahriş eder.',
      servingAndPrepTips: 'Acılı veya biberli gıdalar kesinlikle vermeyin.',
      warningSigns: ['Salya veya öğürme', 'Kusma veya ishal'],
      saferAlternatives: ['Sade Haşlanmış Tavuk', 'Sade Pişmiş Hindi'],
    },
  },
};
