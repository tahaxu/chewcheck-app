export interface PetIngredientTranslation {
  name: string;
  category: string;
  keywords: string[];
  whyItMatters: string;
  servingAndPrepTips: string;
  warningSigns: string[];
  saferAlternatives: string[];
}

export const PET_INGREDIENTS_TR: Record<string, PetIngredientTranslation> = {
  'ing-deboned-chicken': {
    name: 'Kemiksiz Tavuk Eti',
    category: 'Protein',
    keywords: ['kemiksiz tavuk', 'taze tavuk', 'tavuk göğsü', 'tavuk'],
    whyItMatters:
      'Tavuk alerjisi yoksa yağsız kas kütlesini destekleyen yüksek değerli isimli hayvansal proteindir.',
    servingAndPrepTips: 'İlk 3 içerik arasında kemiksiz tavuk gibi isimli bütün etleri arayın.',
    warningSigns: ['Tavuk alerjisi varsa pati kaşıntısı veya kulak kızarıklığı', 'Yumuşak dışkı'],
    saferAlternatives: ['Kılçıksız Somon', 'Kemiksiz Hindi'],
  },
  'ing-chicken-meal': {
    name: 'Tavuk Unu (Kurutulmuş Tavuk Proteini)',
    category: 'Protein',
    keywords: ['tavuk unu', 'kümes hayvanı unu'],
    whyItMatters:
      'Neminden arındırılmış yoğunlaştırılmış isimli tavuk proteinidir; gram başına taze etten daha yüksek protein sunar.',
    servingAndPrepTips:
      'Belirsiz "et unu" veya "yan ürün unundan" iyidir ancak tavuk alerjisini tetikler.',
    warningSigns: ['Tavuk hassasiyeti olan dostlarda kaşıntı veya sindirim bozukluğu'],
    saferAlternatives: ['Somon Unu', 'Kuzu Unu'],
  },
  'ing-deboned-salmon': {
    name: 'Kılçıksız Somon',
    category: 'Protein',
    keywords: ['kılçıksız somon', 'somon', 'taze somon'],
    whyItMatters:
      'Cilt bariyeri, tüy parlaklığı ve eklem hareketliliğini destekleyen omega-3 zengini hayvansal proteindir.',
    servingAndPrepTips:
      'Tavuk veya sığır etine hassas dostlar için sınırlı içerikli diyetlerde sık kullanılır.',
    warningSigns: ['Balık alerjisi varsa kaşıntı veya yumuşak dışkı'],
    saferAlternatives: ['Kemiksiz Hindi', 'Kemiksiz Kuzu'],
  },
  'ing-deboned-turkey': {
    name: 'Kemiksiz Hindi',
    category: 'Protein',
    keywords: ['kemiksiz hindi', 'hindi', 'hindi unu'],
    whyItMatters:
      'Sığır veya tavuk hassasiyeti olan dostlar tarafından genelde iyi tolere edilen yağsız, sindirilebilir proteindir.',
    servingAndPrepTips: 'Hassas mide veya kilo kontrolü tarifleri için harika ana proteindir.',
    warningSigns: ['Genel kümes hayvanı alerjisinde nadir intolerans'],
    saferAlternatives: ['Kılçıksız Somon', 'Kemiksiz Ördek'],
  },
  'ing-deboned-beef': {
    name: 'Sığır Eti / Sığır Eti Unu',
    category: 'Protein',
    keywords: ['sığır eti', 'dana eti', 'sığır ciğeri'],
    whyItMatters:
      'Demir, çinko ve B vitaminleri açısından zengin kırmızı et proteinidir. Köpeklerde yaygın gıda alerjenlerindendir.',
    servingAndPrepTips: 'Sığır etli mamalarda kaşıntı veya kulak enfeksiyonu olup olmadığını izleyin.',
    warningSigns: ['Sığır alerjisinde kaşıntı, pati yalama veya kulak tahrişi'],
    saferAlternatives: ['Kılçıksız Somon', 'Kemiksiz Hindi'],
  },
  'ing-deboned-lamb': {
    name: 'Kemiksiz Kuzu / Kuzu Unu',
    category: 'Protein',
    keywords: ['kuzu eti', 'kuzu unu', 'kuzu'],
    whyItMatters:
      'Tavuk veya sığır etinden geçiş yapan kedi ve köpekler için sık tercih edilen yeni (novel) proteindir.',
    servingAndPrepTips: 'Hassas sindirim için tatlı patates veya esmer pirinçle iyi eşleşir.',
    warningSigns: ['Ani mama değişiminde hafif sindirim bozukluğu'],
    saferAlternatives: ['Kemiksiz Hindi', 'Kılçıksız Somon'],
  },
  'ing-duck': {
    name: 'Ördek / Ördek Unu',
    category: 'Protein',
    keywords: ['ördek eti', 'ördek unu', 'ördek'],
    whyItMatters: 'Alerji dostu sınırlı içerikli diyetlerde tercih edilen sindirilebilir yeni proteindir.',
    servingAndPrepTips: 'Hindiden biraz daha yağlıdır — kilo kontrolü için porsiyonları izleyin.',
    warningSigns: ['Mama fazla zengin gelirse yumuşak dışkı'],
    saferAlternatives: ['Kemiksiz Hindi', 'Kemiksiz Kuzu'],
  },
  'ing-whitefish': {
    name: 'Beyaz Balık / Ringa Unu',
    category: 'Protein',
    keywords: ['beyaz balık', 'okyanus balığı', 'ringa', 'sardalya', 'balık unu'],
    whyItMatters: 'Doğal EPA ve DHA yağ asitleri sağlayan yüksek kaliteli deniz proteinidir.',
    servingAndPrepTips: 'Parlak tüyler için idealdir, ancak balık alerjisi varsa kaçının.',
    warningSigns: ['Balık hassasiyetinde kaşıntı'],
    saferAlternatives: ['Kemiksiz Hindi', 'Kemiksiz Kuzu'],
  },
  'ing-taurine': {
    name: 'Taurin',
    category: 'Takviye',
    keywords: ['taurin', 'taurine'],
    whyItMatters:
      'Kalp kası ve göz sağlığı için hayati amino asittir — kediler için zorunlu, köpekler için faydalıdır.',
    servingAndPrepTips: 'Kedi mamalarında ve tahılsız köpek mamalarında taurin olduğunu mutlaka kontrol edin.',
    warningSigns: ['Eksikliği zamanla kalp ve görme sorunlarına yol açar'],
    saferAlternatives: ['Kılçıksız Somon', 'Kemiksiz Hindi'],
  },
  'ing-salmon-oil': {
    name: 'Somon Yağı',
    category: 'Sağlıklı Yağ',
    keywords: ['somon yağı', 'balık yağı'],
    whyItMatters:
      'Beyin, cilt, tüy ve eklem sağlığını destekleyen yoğun omega-3 (EPA/DHA) kaynağıdır.',
    servingAndPrepTips: 'Karışık tokoferollerle (E vitamini) doğal korunduğundan emin olun.',
    warningSigns: ['Fazla verilirse balık kokusu veya yumuşak dışkı'],
    saferAlternatives: ['Keten Tohumu'],
  },
  'ing-chicken-fat': {
    name: 'Tavuk Yağı',
    category: 'Sağlıklı Yağ',
    keywords: ['tavuk yağı'],
    whyItMatters:
      'Esansiyel linoleik asit (omega-6) ve lezzet sağlar. Saf yağ proteinin çoğunu içermez ancak çok hassas hayvanlar tepki verebilir.',
    servingAndPrepTips: 'BHA/BHT yerine karışık tokoferollerle korunmuş olması en iyisidir.',
    warningSigns: ['Ağır tavuk alerjisinde olası kaşıntı'],
    saferAlternatives: ['Somon Yağı', 'Keten Tohumu'],
  },
  'ing-mixed-tocopherols': {
    name: 'Karışık Tokoferoller (E Vitamini)',
    category: 'Koruyucu',
    keywords: ['karışık tokoferol', 'tokoferol', 'e vitamini'],
    whyItMatters:
      'Yağları sentetik kimyasallar olmadan taze tutan güvenli doğal antioksidan koruyucudur.',
    servingAndPrepTips: 'Mama etiketinde yeşil bayraktır — BHA, BHT veya etoksikuine çok daha iyidir.',
    warningSigns: ['Normal dengeli miktarlarda bilinmiyor'],
    saferAlternatives: ['Biberiye Özütü'],
  },
  'ing-brown-rice': {
    name: 'Esmer Pirinç',
    category: 'Tahıl',
    keywords: ['esmer pirinç', 'pirinç', 'tam tahıllı pirinç'],
    whyItMatters:
      'Tahıl alerjisi yoksa düzenli enerji ve nazik lif sunan sindirilebilir tam tahıldır.',
    servingAndPrepTips: 'Sıkı tahılsız diyet gerekmiyorsa sağlam bir karbonhidrat seçimidir.',
    warningSigns: ['Yalnızca tahıl hassasiyeti varsa kaşıntı'],
    saferAlternatives: ['Tatlı Patates', 'Balkabağı'],
  },
  'ing-oatmeal': {
    name: 'Yulaf / Yulaf Ezmesi',
    category: 'Tahıl',
    keywords: ['yulaf', 'yulaf ezmesi'],
    whyItMatters:
      'Sindirimi yatıştıran çözünür lifli nazik tahıldır; buğdaya göre çok daha nadir alerji yapar.',
    servingAndPrepTips: 'Hassas mide formülleri için uygundur (tüm tahıllardan kaçınıyorsanız atlayın).',
    warningSigns: ['Sıkı tahılsız diyetlerde kaçının'],
    saferAlternatives: ['Tatlı Patates', 'Balkabağı'],
  },
  'ing-sweet-potato': {
    name: 'Tatlı Patates',
    category: 'Sebze & Meyve',
    keywords: ['tatlı patates'],
    whyItMatters: 'Beta-karoten, C vitamini ve lif dolu tahılsız karbonhidrat kaynağıdır.',
    servingAndPrepTips: 'Rafine buğday veya mısır dolgularının yerini aldığında güçlü bir içeriktir.',
    warningSigns: ['Genelde çok iyi tolere edilir'],
    saferAlternatives: ['Balkabağı', 'Yaban Mersini'],
  },
  'ing-pumpkin': {
    name: 'Balkabağı',
    category: 'Sebze & Meyve',
    keywords: ['balkabağı', 'kuru balkabağı'],
    whyItMatters: 'Dışkı kıvamını ve bağırsak konforunu destekleyen prebiyotik çözünür liftir.',
    servingAndPrepTips: 'Hassas mide profilleri için harika bir yeşil bayrak içeriktir.',
    warningSigns: ['Normal formül düzeylerinde bilinmiyor'],
    saferAlternatives: ['Tatlı Patates', 'Hindiba Kökü'],
  },
  'ing-flaxseed': {
    name: 'Keten Tohumu',
    category: 'Sebze & Meyve',
    keywords: ['keten tohumu', 'keten'],
    whyItMatters: 'Sindirim ve cilt desteği için lif ve bitkisel omega-3 yağ asitleri ekler.',
    servingAndPrepTips: 'Tam omega-3 dönüşümü için balık yağı veya somonla birlikte en iyisidir.',
    warningSigns: ['Yalnızca aşırı miktarda hafif yumuşak dışkı'],
    saferAlternatives: ['Somon Yağı', 'Balkabağı'],
  },
  'ing-chicory-root': {
    name: 'Kuru Hindiba Kökü (İnülin)',
    category: 'Prebiyotik',
    keywords: ['hindiba kökü', 'inülin', 'prebiyotik'],
    whyItMatters: 'Faydalı bağırsak bakterilerini besleyen doğal prebiyotik liftir.',
    servingAndPrepTips: 'Hassas sindirim formüllerinde özellikle yararlıdır.',
    warningSigns: ['Hızlı geçişte hafif gaz'],
    saferAlternatives: ['Balkabağı'],
  },
  'ing-blueberries': {
    name: 'Yaban Mersini / Kızılcık',
    category: 'Sebze & Meyve',
    keywords: ['yaban mersini', 'kızılcık'],
    whyItMatters: 'İdrar yolu ve bağışıklık sağlığını destekleyen bütün meyve antioksidanlarıdır.',
    servingAndPrepTips: 'Sağlam hayvansal proteinlerin yanında güzel bir mikro içeriktir.',
    warningSigns: ['Düşük risk'],
    saferAlternatives: ['Balkabağı', 'Tatlı Patates'],
  },
  'ing-eggs': {
    name: 'Kurutulmuş Yumurta Ürünü',
    category: 'Protein',
    keywords: ['yumurta', 'kurutulmuş yumurta'],
    whyItMatters: 'Toplam protein kalitesini artıran yüksek biyoyararlanımlı amino asit kaynağıdır.',
    servingAndPrepTips: 'Çoğu kedi ve köpek için kolay sindirilir.',
    warningSigns: ['Nadir yumurta alerjisinde kaşıntı'],
    saferAlternatives: ['Kemiksiz Hindi', 'Kılçıksız Somon'],
  },
  'ing-by-product': {
    name: 'Et Yan Ürünü Unu',
    category: 'Dolgu / Protein',
    keywords: ['yan ürün', 'et unu', 'hayvansal yan ürün'],
    whyItMatters:
      'İsimsiz genel yan ürün unları partiden partiye kaynak hayvan ve besin tutarlılığında büyük değişiklik gösterebilir.',
    servingAndPrepTips: 'Alerjen güvenliği için isimli organ veya isimli et unlarını tercih edin.',
    warningSigns: ['Kaşıntı olursa alerjen kaynağını bulmak zorlaşır'],
    saferAlternatives: ['Tavuk Unu', 'Kemiksiz Hindi'],
  },
  'ing-wheat-gluten': {
    name: 'Buğday / Buğday Glüteni',
    category: 'Tahıl / Dolgu',
    keywords: ['buğday', 'buğday glüteni', 'buğday unu'],
    whyItMatters:
      'Ucuz bitkisel protein bağlayıcıdır ve tahıl hassasiyeti olan dostlarda sık tetikleyicidir.',
    servingAndPrepTips: 'Listede etten üstteyse protein oranını bitkisel glütenle yükseltiyor olabilir.',
    warningSigns: ['Kaşıntılı cilt, kulak kızarıklığı veya yumuşak dışkı'],
    saferAlternatives: ['Esmer Pirinç', 'Tatlı Patates'],
  },
  'ing-corn-gluten': {
    name: 'Mısır / Mısır Glüteni Unu',
    category: 'Tahıl / Dolgu',
    keywords: ['mısır', 'mısır glüteni', 'mısır unu'],
    whyItMatters:
      'İsimli etten düşük biyoyararlanıma sahip ucuz bitkisel dolgu maddesidir ve yaygın bir hassasiyet tetikleyicisidir.',
    servingAndPrepTips: 'Mısır alerjisi olan dostlarda ve ilk 3 içerik arasında yer aldığında kaçının.',
    warningSigns: ['Gaz, kaşıntı veya yumuşak dışkı'],
    saferAlternatives: ['Yulaf', 'Tatlı Patates'],
  },
  'ing-soybean-meal': {
    name: 'Soya / Soya Unu',
    category: 'Dolgu / Baklagil',
    keywords: ['soya', 'soya unu', 'soya proteini'],
    whyItMatters: 'Gıda alerjisi ve sindirim gazıyla sık ilişkilendirilen ucuz bitkisel protein dolgusudur.',
    servingAndPrepTips: 'Soya alerjisi kayıtlıysa kesinlikle atlayın.',
    warningSigns: ['Gaz, cilt kaşıntısı veya yumuşak dışkı'],
    saferAlternatives: ['Kemiksiz Hindi', 'Tatlı Patates'],
  },
  'ing-whey-dairy': {
    name: 'Peynir Altı Suyu / Süt Tozu',
    category: 'Süt Ürünleri',
    keywords: ['peynir altı suyu', 'süt tozu', 'peynir tozu'],
    whyItMatters: 'Laktoz intoleransı veya süt alerjisi olan dostları rahatsız edebilecek süt türevli katkıdır.',
    servingAndPrepTips: 'Kıtır ödül mamalarında gizli peynir/süt tozuna dikkat edin.',
    warningSigns: ['Gaz veya yumuşak dışkı'],
    saferAlternatives: ['Kemiksiz Tavuk Eti', 'Balkabağı'],
  },
  'ing-pea-protein': {
    name: 'Bezelye Proteini / Bezelye',
    category: 'Baklagil',
    keywords: ['bezelye', 'bezelye proteini', 'mercimek'],
    whyItMatters:
      'Tahılsız mamalarda sık kullanılan bitkisel proteindir; üst sıralarda yoğun kullanımı hayvansal proteinin yerini alabilir.',
    servingAndPrepTips: 'Ana proteinin et olduğundan ve taurin eklendiğinden emin olun.',
    warningSigns: ['Yoğun kullanımda sindirim gazı'],
    saferAlternatives: ['Kemiksiz Hindi', 'Tatlı Patates'],
  },
  'ing-carrageenan': {
    name: 'Karragenan',
    category: 'Kıvam Artırıcı',
    keywords: ['karragenan', 'carrageenan'],
    whyItMatters:
      'Yaş mamalarda kullanılan deniz yosunu kaynaklı kıvam artırıcıdır; hassas bağırsaklarda ishal veya tahriş yapabilir.',
    servingAndPrepTips: 'Hassas mideler için balkabağı veya agar-agar ile koyulaştırılmış yaş mamaları seçin.',
    warningSigns: ['Hassas dostlarda ishal veya yumuşak dışkı'],
    saferAlternatives: ['Balkabağı', 'Tatlı Patates'],
  },
  'ing-brewers-rice': {
    name: 'Kırık Pirinç (Brewers Rice)',
    category: 'Dolgu Maddesi',
    keywords: ['kırık pirinç', 'brewers rice'],
    whyItMatters: 'Öğütmeden kalan işlenmiş pirinç parçalarıdır — sindirilebilir ancak esmer pirinçten daha besin fakiridir.',
    servingAndPrepTips: 'Küçük bağlayıcı olarak kabul edilebilir; tam tahıl veya tatlı patates daha iyidir.',
    warningSigns: ['Üst sıralardaysa düşük lif/mikro besin yoğunluğu'],
    saferAlternatives: ['Esmer Pirinç', 'Yulaf'],
  },
  'ing-salt-additive': {
    name: 'İlave Tuz',
    category: 'Çeşni',
    keywords: ['tuz', 'sodyum klorür'],
    whyItMatters: 'Eser miktarlar elektrolit dengesini destekler ancak aşırı tuz yaşlı böbrekleri yorabilir.',
    servingAndPrepTips: 'Yaşlı / Böbrek Bakımı dostları için düşük sodyumlu tarifler en iyisidir.',
    warningSigns: ['Aşırı tuzluysa artan susama'],
    saferAlternatives: ['Karışık Tokoferoller (E Vitamini)'],
  },
  'ing-bha-bht': {
    name: 'BHA / BHT / Etoksikuin',
    category: 'Sentetik Koruyucu',
    keywords: ['bha', 'bht', 'etoksikuin', 'ethoxyquin'],
    whyItMatters:
      'E vitamini gibi doğal koruyucular mevcutken uzun vadeli güvenlik endişeleri taşıyan tartışmalı sentetik koruyuculardır.',
    servingAndPrepTips: 'Karışık tokoferol veya biberiye özütüyle korunan mamaları seçin.',
    warningSigns: ['Anlık tepki değil, uzun vadeli birikim riski'],
    saferAlternatives: ['Karışık Tokoferoller (E Vitamini)'],
  },
  'ing-propylene-glycol': {
    name: 'Propilen Glikol',
    category: 'Katkı Maddesi',
    keywords: ['propilen glikol', 'propylene glycol'],
    whyItMatters:
      'Kırmızı kan hücresi hasarı (Heinz body anemi) nedeniyle FDA tarafından kedi mamalarında yasaklanan nemlendirici katkıdır.',
    servingAndPrepTips: 'Propilen glikol içeren yarı nemli ödül ve düşük kaliteli mamalardan kaçının.',
    warningSigns: ['Halsizlik veya soluk diş etleri (özellikle kedilerde)', 'Aşırı susama'],
    saferAlternatives: ['Balkabağı', 'Karışık Tokoferoller (E Vitamini)'],
  },
  'ing-artificial-colors': {
    name: 'Yapay Gıda Boyaları (Red 40, Yellow 5)',
    category: 'Renklendirici',
    keywords: ['yapay boya', 'gıda boyası', 'red 40', 'yellow 5', 'karamel rengi'],
    whyItMatters:
      'Evcil hayvanlar mama rengine önem vermez — boyalar tamamen insanlar içindir ve gereksiz hassasiyetlere yol açabilir.',
    servingAndPrepTips: 'Daima yapay boyasız doğal renkli taneleri tercih edin.',
    warningSigns: ['Ara sıra alerjik cilt veya mide hassasiyeti'],
    saferAlternatives: ['Yaban Mersini / Kızılcık', 'Tatlı Patates'],
  },
  'ing-corn-syrup': {
    name: 'Mısır Şurubu / İlave Şeker',
    category: 'Tatlandırıcı',
    keywords: ['mısır şurubu', 'şeker', 'sükroz', 'dekstroz', 'melas'],
    whyItMatters: 'Hiçbir fayda sağlamadan kilo alımı, diş çürümesi ve kan şekeri sıçramasına neden olur.',
    servingAndPrepTips: 'Mısır şurubu veya şekerle tatlandırılmış yumuşak ödüllerden kaçının.',
    warningSigns: ['Huzursuzluk, kilo alımı veya diş plağı'],
    saferAlternatives: ['Tatlı Patates', 'Balkabağı'],
  },
  'ing-onion-garlic-powder': {
    name: 'Soğan / Sarımsak Tozu',
    category: 'Toksik Baharat',
    keywords: ['soğan tozu', 'sarımsak tozu', 'soğan özü', 'sarımsak yağı'],
    whyItMatters:
      'Allium tozları kırmızı kan hücrelerine zarar veren ve özellikle kedilerde hemolitik anemi riski taşıyan yoğun toksinlerdir.',
    servingAndPrepTips: 'Soslu yaş mamalar ve diş ödüllerinde gizli soğan/sarımsak tozuna dikkat edin.',
    warningSigns: ['Soluk diş etleri', 'Güçsüzlük', 'Kusma veya koyu idrar'],
    saferAlternatives: ['Kemiksiz Hindi', 'Somon Yağı'],
  },
  'ing-xylitol-pet': {
    name: 'Ksilitol / Huş Ağacı Şekeri',
    category: 'Toksik Tatlandırıcı',
    keywords: ['ksilitol', 'xylitol', 'huş şekeri'],
    whyItMatters: 'Köpeklerde ani insülin düşüşüne ve karaciğer hasarına yol açan son derece tehlikeli tatlandırıcıdır.',
    servingAndPrepTips: 'Diş ürünlerini ve fıstık ezmeli ürünleri ksilitol açısından kontrol edin.',
    warningSigns: ['Ani halsizlik, sendeleme, kusma, nöbet'],
    saferAlternatives: ['Balkabağı', 'Kemiksiz Tavuk Eti'],
  },
  'ing-rendered-fat': {
    name: 'İsimsiz Hayvansal Yağ',
    category: 'Yağ / Dolgu',
    keywords: ['hayvansal yağ', 'hayvansal özüt', 'et ve kemik unu'],
    whyItMatters:
      'Belirsiz yağ ve özütler kaynak türü gizlediği için alerjiden kaçınmayı imkansız kılar ve kalite endişesi yaratır.',
    servingAndPrepTips: 'Somon Yağı, Tavuk Yağı (alerji yoksa) veya Keten Tohumu gibi isimli yağları seçin.',
    warningSigns: ['Açıklanamayan kaşıntı veya mide bozukluğu'],
    saferAlternatives: ['Somon Yağı', 'Keten Tohumu'],
  },
};
