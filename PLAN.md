# ChewCheck — Uygulama Planı ve Ekran Haritası

## 1. Proje Özeti

**ChewCheck**, köpek ve kediler için anlık **insan gıdası güvenliği kontrolü** ve **evcil hayvan maması etiket/içerik analizi** sunan, **Expo SDK 58 (React Native + TypeScript)** ile geliştirilmiş iOS & Android uyumlu modern mobil uygulamadır.

- **Hedef platformlar:** iOS (App Store uyumlu, CNG / Prebuild), Android (EAS Cloud Keystore uyumlu)
- **Arayüz dili:** İngilizce (paylaşılan 10 ekran görüntüsüyle birebir uyumlu)
- **Plan & dokümantasyon dili:** Türkçe
- **Çevrimdışı çalışma:** Tür, yaş aşaması, kilo, alerji ve sağlık etiketlerine duyarlı çevrimdışı güvenlik veritabanı ve mama etiketi puanlama motoru
- **Abonelik & bildirim altyapısı:** `react-native-purchases` (RevenueCat; API anahtarı yoksa güvenli simülasyon/test modu) ve `expo-notifications` (3 günlük yıllık deneme için 48. saat yerel hatırlatıcısı)

> **Not:** Bu aşamada kullanıcının paylaştığı **10 ekran görüntüsüne birebir karşılık gelen 9 ana ekran** ve hiçbir butonun boşta kalmaması için gerekli **destekleyici ekran ve modallar** oluşturulmuştur. Kullanıcının sonraki mesajda göndereceği kalan ekranlar, mevcut modüler navigasyon (`src/navigation/`) ve tasarım sistemi (`src/theme/theme.ts`) üzerine kolayca eklenecektir.

---

## 2. Ana Ekranlar, Butonlar ve Tıklanınca Ne Olacağı

### 1) `WelcomeScreen` (Karşılama Ekranı)
- **Görsel ögeler:** Üstte yumuşak nane yeşili parlaklık, kalkan-pati (`ShieldPawIcon`) logosu, **ChewCheck** başlığı, alt açıklama ve iki özellik kartı (*Check Human Foods*, *Scan Pet Food Labels*).
- **Butonlar ve aksiyonlar:**
  - **`Get Started`**: Onboarding Adım 1 (`OnboardingPetSpeciesScreen`) ekranına geçer.
  - **`Restore Purchases`**: RevenueCat aktifse satın alımları geri yükler; simülasyon modundaysa yerel satın alma durumunu kontrol edip sonucu kullanıcıya bildirir.

### 2) `OnboardingPetSpeciesScreen` (Adım 1/3 — Evcil Hayvan Türü ve Adı)
- **Görsel ögeler:** 3 bölmeli ilerleme çubuğu (1/3 aktif), *"Tell us about your pet"* başlığı, `Dog` / `Cat` seçim kartları, `PET NAME` metin alanı.
- **Etkileşimli alanlar / butonlar:**
  - **`Dog` kartı**: Türü köpek (`dog`) olarak seçer.
  - **`Cat` kartı**: Türü kedi (`cat`) olarak seçer.
  - **`PET NAME` giriş alanı**: Evcil hayvanın adını kaydeder (ör. `Max` veya `Luna`).
  - **`Continue`**: Tür seçilip boş olmayan bir isim girilene kadar pasif (gri) kalır; aktifleşince Adım 2'ye (`OnboardingPetBasicsScreen`) geçer.
  - *(Düzenleme/yeni hayvan ekleme modunda `PetsScreen` üzerinden açıldığında üstte geri butonu gösterilir.)*

### 3) `OnboardingPetBasicsScreen` (Adım 2/3 — Yaş, Kilo ve Irk)
- **Görsel ögeler:** 3 bölmeli ilerleme çubuğu (2/3 aktif), `"{petName}'s basics"` başlığı, `AGE STAGE` seçimi, `WEIGHT` alanı ve birim anahtarı, `BREED (OPTIONAL)` açılır alanı.
- **Etkileşimli alanlar / butonlar:**
  - **`Puppy` / `Kitten`, `Adult`, `Senior`**: Seçilen türe göre (`Puppy` köpek için, `Kitten` kedi için) yaş aşamasını günceller.
  - **`lbs` | `kg` anahtarı**: Kilo birimini değiştirir ve girili sayısal değeri otomatik dönüştürür.
  - **`WEIGHT` giriş alanı**: Sayısal kilo değerini alır (geçersiz/sıfır girişler engellenir).
  - **`BREED (OPTIONAL)`**: Aranabilir `BreedPickerModal` penceresini açar (türe özel ırk listesi ve özel ırk yazma desteği).
  - **`Back`**: Adım 1 ekranına geri döner.
  - **`Continue`**: Bilgileri doğrulayıp Adım 3'e (`OnboardingAllergiesScreen`) geçer.

### 4) `OnboardingAllergiesScreen` (Adım 3/3 — Alerjiler ve Hassasiyetler)
- **Görsel ögeler:** 3 bölmeli ilerleme çubuğu (3/3 aktif), *"Allergies & sensitivities"* başlığı, alerji chip'leri, özel alerji ekleme alanı ve `OPTIONAL TAGS` bölümü.
- **Etkileşimli alanlar / butonlar:**
  - **Alerji chip'leri (`Chicken`, `Beef`, `Grain / Wheat`, `Dairy`, `Fish`, `Soy`, `Corn`, `None / Not Sure`)**: Çoklu seçim yapılabilir; `None / Not Sure` seçildiğinde diğer alerjiler temizlenir, herhangi bir alerji seçildiğinde `None / Not Sure` kaldırılır.
  - **`+ Custom allergy` + `Add`**: Girilen özel alerjiyi (ör. `Duck`, `Sweet Potato`) listeye chip olarak ekler ve seçili hâle getirir.
  - **`OPTIONAL TAGS` (`Sensitive Stomach`, `Weight Control`, `Senior / Kidney Care`)**: Sağlık/diyet etiketlerini çoklu açıp kapatır; sonuç açıklamalarında otomatik uyarı üretir.
  - **`Back`**: Adım 2 ekranına geri döner.
  - **`Create Safety Profile`** *(düzenlemede `Save Pet`)*: Yeni kullanıcı akışında `OnboardingSetupScreen` ekranına gider; `PetsScreen` üzerinden ekleme/düzenleme yapılıyorsa profili doğrudan kaydeder ve `PetsScreen`'e döner.

### 5) `OnboardingSetupScreen` (Profil Kurulum ve Bilgilendirme Ekranı)
- **Görsel ögeler:** Turkuaz halkalı evcil hayvan avatarı, `"Customizing ChewCheck for {petName}..."` başlığı, sırayla işaretlenen 3 maddelik kurulum kontrol listesi ve sarı veteriner bilgilendirme kutusu.
- **Butonlar ve aksiyonlar:**
  - **`I Understand, Continue`**: Evcil hayvan profilini AsyncStorage'a kaydeder, onboarding tamamlandı bayrağını işaretler ve `PaywallScreen` ekranına yönlendirir.

### 6) `PaywallScreen` (ChewCheck Pro Abonelik Ekranı)
- **Görsel ögeler:** Üstte nane yeşili parlaklık, **`CHEWCHECK PRO`** rozeti, `"Keep {petName} safe at every meal"` başlığı, canlı/simüle RevenueCat alt başlığı, 4 avantaj kartı (*Unlimited food checks*, *Label allergen alerts*, *Multi-pet profiles*, *Offline danger library*) ve yan yana 2 plan kartı.
- **Butonlar ve aksiyonlar:**
  - **Sağ üst `✕`**: Paywall'ı kapatır (onboarding sonrası gelindiyse `MainTabs / Home` ekranına geçer).
  - **`Weekly ($4.99 / per week)` kartı**: Haftalık planı seçer.
  - **`Yearly ($34.99 / 3-day free trial, BEST VALUE)` kartı**: Varsayılan seçili yıllık planı seçer.
  - **`Start Free Trial / Continue`**: RevenueCat anahtarı tanımlıysa gerçek App Store / Play Store satın alma işlemini başlatır; tanımlı değilse simülasyon test satın almasını tamamlar. Yıllık 3 günlük deneme seçildiğinde `expo-notifications` ile **48. saat (2. gün) hatırlatıcı bildirimi** planlar.
  - **`Restore Purchases`**: Önceki satın alımları geri yükler ve sonucu bildirir.
  - **`Terms`**: Kullanım Koşulları modalını (`LegalModal`) açar.
  - **`Privacy`**: Gizlilik Politikası modalını (`LegalModal`) açar.

### 7) `HomeScreen` (Ana Ekran)
- **Görsel ögeler:** Üstte aktif evcil hayvan hapı (`🐶 max ▾`) ve ayarlar dişlisi, arama çubuğu, 2 büyük aksiyon kartı, `QUICK CHECKS` chip şeridi, kırmızı acil durum bandı ve `RECENT CHECKS` listesi.
- **Butonlar ve aksiyonlar:**
  - **Sol üst Evcil Hayvan Hapı (`{emoji} {petName} ▾`)**: `PetSwitcherModal` açarak aktif hayvanı değiştirme veya yeni hayvan ekleme imkânı sunar.
  - **Sağ üst Ayarlar Dişlisi**: `SettingsScreen` ekranını açar.
  - **`"Can {petName} eat...? (e.g., grapes, cheese)"` arama çubuğu**: `Search` sekmesine geçer.
  - **`Check Human Food` kartı**: `ScanScreen` ekranını *Human Food* modunda açar.
  - **`Scan Food Label` kartı**: `ScanScreen` ekranını *Pet Food Label* modunda açar.
  - **`QUICK CHECKS` chip'leri (`Chocolate`, `Grapes`, `Onion`, `Xylitol`, `Avocado`, `Garlic`, `Cheese`, `Apple`)**: Seçilen gıdayı aktif hayvan için geçmişe kaydeder ve `HumanFoodResultScreen` ekranını açar.
  - **Kırmızı Acil Durum Bandı**: `EmergencyVetModal` penceresini açar.
  - **`See All`**: `History` sekmesine geçer.
  - **Son Kontrol Kartları (`RECENT CHECKS`)**: İnsan gıdası kaydıysa `HumanFoodResultScreen`, mama etiketi kaydıysa `LabelResultScreen` ekranını açar.

### 8) `SearchScreen` (Arama ve Kategori Keşif Ekranı)
- **Görsel ögeler:** `Search` başlığı ve sağ üst evcil hayvan rozeti, arama çubuğu, yatay filtre chip'leri, 2 sütunlu 6 kategori kartı ve filtrelenmiş gıda/içerik kartları.
- **Butonlar ve aksiyonlar:**
  - **Sağ üst Evcil Hayvan Rozeti**: `PetSwitcherModal` açar.
  - **Arama kutusu + `✕` temizle**: Hem insan gıdalarını hem evcil hayvan maması içeriklerini anlık filtreler.
  - **Filtre chip'leri (`All`, `Human Foods`, `Pet Ingredients`, `Safe`, `Caution`, `Avoid`)**: Sonuç kümesini tür veya güvenlik kararına göre daraltır.
  - **Kategori kartları (`Fruits`, `Vegetables`, `Meat & Fish`, `Dairy`, `Nuts & Seeds`, `Seasonings`)**: İlgili kategori filtresini açar/kapatır.
  - **Gıda / İçerik kartları**: İnsan gıdalarını `HumanFoodResultScreen`, mama içeriklerini ise *Pet Ingredient Result* görünümünde açar ve geçmişe ekler.

### 9) `HumanFoodResultScreen` (Gıda ve İçerik Sonuç Ekranı)
- **Görsel ögeler:** Üst çubuk (`<`, `HUMAN FOOD RESULT` / `PET INGREDIENT RESULT`, kalp favori butonu), tam genişlikte renkli karar kartı (`AVOID / TOXIC`, `USE CAUTION`, `SAFE TO SHARE`), hayvan profili özeti rozeti, acil durum butonu, `WHY IT MATTERS`, `SERVING & PREP TIPS`, `WARNING SIGNS` ve `SAFER ALTERNATIVES` kartları.
- **Butonlar ve aksiyonlar:**
  - **Sol üst `<`**: Bir önceki ekrana döner.
  - **Sağ üst Kalp ikonu**: Öğeyi favorilere ekler veya çıkarır.
  - **`Emergency Vet Info`**: `EmergencyVetModal` acil veteriner penceresini açar (`AVOID` ve dikkat gerektiren sonuçlarda görünür).
  - **`SAFER ALTERNATIVES` hapları**: Öneri veritabanında eşleşiyorsa doğrudan o güvenli gıdanın sonuç ekranını açar.
  - **`Check for Another Pet`**: `PetSwitcherModal` penceresini açar; başka bir kayıtlı hayvan seçildiğinde (veya tek hayvan varsa hızlı tür önizlemesiyle) sonucu anında yeniden hesaplar.
  - **`Scan Another`**: `ScanScreen` ekranını açar.

---

## 3. Destekleyici Ekranlar ve Modallar

- **`BottomTabBar`**: Alt gezinme çubuğu — `Home`, `Search`, ortada yükseltilmiş yuvarlak `Scan` butonu, `History`, `Pets`.
- **`ScanScreen`**: `Human Food` / `Pet Food Label` mod seçici, `expo-camera` canlı kamera görünümü (izin yönetimiyle), `expo-image-picker` galeri seçimi, metin/etiket yapıştırarak anlık çevrimdışı analiz ve 3 örnek mama etiketi.
- **`LabelResultScreen`**: 0–100 `ScoreRing`, aktif hayvanın alerjileriyle eşleşen içerikler için üst kırmızı alerji uyarısı, kategorize edilmiş içerik listesi, favori butonu ve `Scan Another`.
- **`HistoryScreen`**: `All`, `Human Foods`, `Pet Labels`, `Favorites` filtreleri, göreceli zaman bilgisi, tekil silme ve tümünü temizleme.
- **`PetsScreen`**: Aktif evcil hayvan kartı, kayıtlı hayvanlar listesi, hızlı geçiş, düzenleme, silme (tek hayvan kaldığında korunur) ve `+ Add Pet` (çoklu hayvan için Pro kontrolü).
- **`SettingsScreen`**: ChewCheck Pro durumu/yükseltme, `Restore Purchases`, varsayılan kilo birimi (`lbs`/`kg`), `Emergency Vet Info`, yasal belgeler (`Terms`, `Privacy`, veteriner uyarısı), geçmişi temizle ve onboarding'i sıfırla.
- **`EmergencyVetModal`**: Aktif hayvan özet kartı, **ASPCA Animal Poison Control `(888) 426-4435`** ve **Pet Poison Helpline `(855) 764-7661`** tek dokunuşla arama (`tel:`), yakında 24/7 veteriner arama bağlantısı, ilk yardım kuralları.
- **`PetSwitcherModal`**: Kayıtlı hayvanlar arasında geçiş, tek hayvan durumunda geçici köpek/kedi önizleme seçeneği ve `+ Add Another Pet`.
- **`BreedPickerModal`**: Aranabilir köpek/kedi ırk listesi ve özel ırk ekleme.
- **`LegalModal`**: Kullanım Koşulları, Gizlilik Politikası ve tıbbi/veteriner bilgilendirme uyarısı.

---

## 4. Teknik ve App Store / EAS Build Yapılandırması

- **Expo SDK 58 + CNG (Prebuild):** Projede manuel `ios/` veya `android/` klasörü ya da `Podfile.lock` tutulmaz; `.gitignore` içinde `/ios`, `/android` ve `Podfile.lock` tanımlıdır. Böylece EAS Build her seferinde temiz CocoaPods çözümlemesi yapar.
- **Paket uyumluluğu:** `react-native-purchases`, `expo-notifications`, `expo-camera`, `expo-image-picker` ve tüm diğer paketler `npx expo install --fix` ve `npx expo-doctor` ile mevcut Expo SDK 58 sürümüne sabitlenir.
- **`eas.json`:** `production` profilinde eski pod cache ayarları bulunmaz; `appVersionSource: "remote"` ve `autoIncrement: true` kullanılır.
- **iOS App Store hazırlığı:** `bundleIdentifier`, `usesNonExemptEncryption: false`, `privacyManifests` (`CA92.1` UserDefaults), Türkçe/İngilizce net `NSCameraUsageDescription` ve `NSPhotoLibraryUsageDescription` izinleri, alfasız 1024×1024 uygulama ikonu.
- **Android Keystore:** EAS Cloud üzerinde `production` profili için otomatik yeni Android Keystore oluşturulur.
