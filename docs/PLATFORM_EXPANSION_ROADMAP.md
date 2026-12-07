# MobilityNexus — Çok Sektörlü, Çift Yönlü ve Çoklu Rollü Platform Genişleme Yol Haritası

Bu doküman; platformun mevcut **Mesleki Eğitim (VET)** ve **Türkiye ➔ Avrupa** odaklı çekirdek yapısının, **Paket 1, 2, 3 ve 4** hedefleri doğrultusunda **Erasmus+ KA1 pazarının %95'ini kapsayan** çok sektörlü (`VET`, `SCH`, `ADU`, `YOU`, `HED`), çift yönlü (`TR ➔ AB`, `AB ➔ TR`, `AB ➔ AB`), çoklu kurumsal rollü (`Gönderici + Ev Sahibi + Proje Ortağı`) ve kütüphane destekli uçtan uca bir Avrupa hareketlilik ağına dönüştürülmesi için teknik ve fonksiyonel yol haritasını tanımlar.

---

## Yönetici Özeti

| Boyut | Mevcut Durum | Hedef Mimari (Paket 1–4 Sonrası) |
| :--- | :--- | :--- |
| **Desteklenen Sektörler** | Mesleki Eğitim (`VET`: KA121, KA122) | `VET`, `SCH` (Okul), `ADU` (Yetişkin), `YOU` (Gençlik: KA151/152/153/154), `HED` (Yükseköğretim Staj: KA131) |
| **Hareketlilik Yönü** | Tek yönlü ağırlıklı (`TR ➔ AB`) | Tam karşılıklı çift yönlü (`TR ➔ AB`, `AB ➔ TR`, `AB ➔ AB`) |
| **Kurumsal Roller** | Gönderici Okul / Ev Sahibi Kurum ayrımı | Tek kurumsal hesapta çoklu rol (**Gönderici + Ev Sahibi + Proje Ortağı**) |
| **Eşleştirme Modeli** | Kurumsal Ev Sahibi (Host) Eşleştirmesi | Host İlanları + **Proje Ortağı Arama (Partner Search)** + **Boş Sonuç & Talep Havuzu** |
| **Doğrulama & Rehber** | Temel VET rehberleri | Anlık **Uygunluk & Kural Kontrolü Karar Motoru** + Dinamik **Belge Kütüphanesi** |
| **Kapsam Dışı Programlar** | Sistemde yer almıyor | `apps/web/lib/` ve `/library` altında **Salt Bilgilendirme Sayfaları** |

---

## 1. Paket 1 & 2 Altyapısı: Temel Çoklu Sektör, Çift Yönlü Ülke ve Çoklu Rol Mimarisi

Paket 1 ve 2, yalnızca yeni formlar eklemek değil; veri modelinin, ülke yönünün ve kullanıcı/kurum rollerinin çok sektörlü Avrupa ekosistemine uyumlu hale getirilmesini sağlar.

### 1.1. `KA122-SCH` ve `KA122-ADU` Formlarının Hazırlanması
Mevcut `KA122-VET` başvuru taslağı ve soru karar matrisi altyapısı (`apps/web/lib/application-draft-schema.ts`, `packages/types/src/index.ts`), Okul Eğitimi (`SCH`) ve Yetişkin Eğitimi (`ADU`) sektörlerini destekleyecek şekilde genişletilir:

- **KA122-SCH (Okul Eğitimi Kısa Dönemli Projeler)**:
  - Katılımcı profilleri: Okul öncesi, ilkokul, ortaokul ve genel lise öğretmenleri, okul yöneticileri, rehber öğretmenler ve öğrenci grupları.
  - Faaliyet türleri: Öğretmenler ve okul personeli için **İşbaşı Gözlem (Job Shadowing)**, **Yapılandırılmış Kurslar ve Eğitimler**, **Öğretmenlik Görevlendirmeleri**; öğrenciler için **Okul Öğrencilerinin Grup Hareketliliği** ve **Kısa/Uzun Dönemli Bireysel Öğrenici Hareketliliği**.
  - Kalite soruları: Ulusal müfredatla uyum, kapsayıcılık/yeşil beceriler/dijital dönüşüm öncelikleri ve öğrenme çıktılarının okul genelinde yaygınlaştırılması.
- **KA122-ADU (Yetişkin Eğitimi Kısa Dönemli Projeler)**:
  - Katılımcı profilleri: Halk eğitimi merkezleri, olgunlaşma enstitüleri, STK'lar, belediye akademileri ve yaşam boyu öğrenme kurumlarındaki eğiticiler, idari personel ve **yetişkin öğreniciler** (özellikle temel beceriler ve kapsayıcılık odaklı gruplar).
  - Faaliyet türleri: Yetişkin eğitimi personeli için **Job Shadowing**, **Eğitim Kursları**, **Öğretim/Eğitim Görevlendirmeleri**; yetişkin öğreniciler için **Grup ve Bireysel Öğrenme Hareketliliği**.
- **Şema Mimarisi**: `packages/types/src/index.ts` içinde `SectorCode = 'VET' | 'SCH' | 'ADU' | 'YOU' | 'HED'` ve `ActionCode` birlik tipleri tanımlanarak form alanlarının sektöre göre koşullu render edilmesi sağlanır.

### 1.2. `KA121` Akreditasyon & Kurum Profili Sektör Seçicisinin Eklenmesi
Kurum kayıt ve profil yönetiminde (`apps/web/app/onboarding`, `apps/web/app/profile`) her kurumun sahip olduğu akreditasyonlar **sektör bazlı** modellenir:

- Bir kurum aynı anda birden fazla sektörde (`KA120-VET`, `KA120-SCH`, `KA120-ADU` vb. — örneğin hem mesleki eğitim hem yetişkin eğitimi veren veya bünyesinde genel lise ile meslek lisesi barındıran kurumlar) faaliyet gösterebilir.
- **Kurum Profili Sektör Seçicisi**:
  - Kurum profiline çoklu sektör etiketi (`sectors: SectorCode[]`) ve her sektör için ayrı **Akreditasyon Kodu / Durumu** (`accreditationBySector: Record<SectorCode, AccreditationRecord>`) eklenir.
  - `KA121` yıllık hibe ve bütçe talep formu açıldığında kullanıcı hangi akredite sektör adına (`KA121-VET`, `KA121-SCH`, `KA121-ADU`) bütçe talebi oluşturduğunu seçer; bütçe kalemleri, hedef grup tanımları ve faaliyet süre sınırları seçilen sektöre göre dinamik güncellenir.

### 1.3. Uluslararası Çift Yönlü Ülke Modelinin (`TR ➔ AB`, `AB ➔ TR`, `AB ➔ AB`) Kurulması
Platformun yalnızca Türkiye'den Avrupa'ya gönderen tek yönlü bir yapıdan çıkarılıp tam karşılıklı bir Avrupa hareketlilik ağına dönüştürülmesi için:

- **Ülke ve Rota Soyutlaması (`apps/web/lib/countries.ts` & `apps/web/lib/matching-engine.ts`)**:
  - Her ilanda ve hareketlilik talebinde açık `sendingCountryCode` ve `receivingCountryCode` alanları tanımlanır.
  - Üç temel uluslararası akış desteklenir:
    1. **TR ➔ AB**: Türkiye'deki akredite veya kısa dönemli projeye sahip kurumların AB/Program ülkelerine öğrenici/personel göndermesi.
    2. **AB ➔ TR**: Avrupa'daki okul, STK, mesleki eğitim merkezi veya işletmelerin Türkiye'deki okullara, işletmelere, OSB'lere veya gençlik kurumlarına katılımcı göndermesi.
    3. **AB ➔ AB**: Avrupa ülkeleri arasındaki kurumların (örneğin Almanya ➔ İspanya, Finlandiya ➔ İtalya) birbirleriyle ev sahipliği veya proje ortaklığı kurması.
- **Eşleştirme Motoru Güncellemesi**: `matching-engine.ts` filtreleri ve uygunluk puanlaması, kullanıcının yalnızca gönderen ülke Türkiye olduğunda değil, seçilen gönderen ve ev sahibi ülke çiftinin Erasmus+ Program Rehberi coğrafi kurallarına (Program Ülkesi vs. Üçüncü Ülke kısıtları) uygunluğuna göre çalışacak şekilde genelleştirilir.

### 1.4. Çoklu Kurumsal Rol Altyapısı ve Vitrin Sayfalarının Revizyonu
Kurumların gerçek hayatta aynı anda hem gönderici hem ev sahibi hem de proje ortağı olabilmesini desteklemek için **tek hesapta çoklu rol** mimarisi uygulanır:

- **Çoklu Rol Veri Modeli**:
  - Tek bir `Organisation` hesabı içinde üç temel yetenek anahtarı tutulur:
    - `SENDING` (**Gönderici**): Yurtdışına öğrenci, genç veya personel gönderen kurum.
    - `HOSTING` (**Ev Sahibi**): Yurtdışından gelen katılımcılara staj, işbaşı gözlem, kurs veya barınma/program sunan kurum.
    - `PARTNER` (**Proje Ortağı**): Gençlik değişimi, okul ortaklığı veya konsorsiyum projelerinde eş ortak arayan kurum.
  - Kullanıcı arayüzünde rol değiştirmek için ayrı hesaplar açmak gerekmez; kurum profilinde aktif roller seçilir ve sidebar/navigasyon yetenek bazlı modülleri açar.
- **Vitrin Sayfalarının Revizyonu**:
  - Ana sayfa (`apps/web/app/page.tsx`), Kurum Rehberi (`apps/web/app/directory`) ve Pazar Yeri / İlanlar (`apps/web/app/marketplace`) tüm sektörleri (`VET`, `SCH`, `ADU`, `YOU`, `HED`), çift yönlü rotaları ve çoklu rolleri gösterecek şekilde güncellenir.

---

## 2. Paket 3 Kapsamı: Gençlik Programları, Proje Ortağı Arama ve Talep Havuzu

Paket 3 ile platform örgün ve yetişkin eğitiminin ötesine geçerek **Erasmus+ Gençlik (Youth - KA15x)** alanını ve proaktif ağ kurma mekanizmalarını devreye alır.

### 2.1. `KA151-YOU` Akredite Gençlik Kuruluşu Alanlarının Tanımlanması
Gençlik alanında Erasmus Akreditasyonuna (`KA150-YOU`) sahip belediyeler, gençlik STK'ları, dernekler ve gençlik merkezleri için `KA151-YOU` bütçe ve faaliyet modülü tanımlanır:

- **Kurumsal Akreditasyon Alanları**: Gençlik akreditasyon referans kodu, hedef gençlik yaş aralığı (`13–30`), yıllık öngörülen hareketlilik sayısı, kapsayıcılık (imkânı kısıtlı gençler / fewer opportunities) kota hedefleri ve yıllık bütçe kalemleri.
- **Belgelendirme**: Hareketlilik sonu resmi çıktı olarak **Youthpass** sertifika hazırlık alanları ve yaygın eğitim (non-formal learning) öğrenme çıktıları şablonu eklenir.

### 2.2. `KA152-YOU` ve `KA153-YOU` Başvuru ve Eşleştirme Akışları
- **`KA152-YOU` (Gençlik Değişimleri - Youth Exchanges)**:
  - Hedef kitle: **13–30 yaş** arası genç grupları ve en az 18 yaşından büyük **Grup Liderleri**.
  - Akış gereksinimleri:
    - En az 2 farklı ülkeden gençlik grubu eşleştirmesi.
    - Faaliyet süresi (`5–21 gün`, seyahat hariç) ve toplam katılımcı sınırı (`16–60 katılımcı`, grup liderleri hariç) doğrulamaları.
    - Opsiyonel **Hazırlık Ziyareti (APV — Advance Planning Visit)** planlama alanı.
    - Yaygın eğitim günlük aktivite takvimi ve kültürlerarası öğrenme temaları.
- **`KA153-YOU` (Gençlik Çalışanlarının Hareketliliği - Mobility of Youth Workers)**:
  - Hedef kitle: Gençlik çalışanları, eğitmenler, STK koordinatörleri ve gençlik liderleri (yaş üst sınırı yoktur).
  - Desteklenen faaliyetler: **Eğitim Kursları (Training Courses)**, **Seminerler**, **Ortaklık Kurma Etkinlikleri (PBA / Contact-Making)**, **Çalışma Ziyaretleri (Study Visits)** ve **İşbaşı Gözlem (Job Shadowing)**.
  - Akış gereksinimleri: Faaliyet süresi (`2–60 gün`, seyahat hariç), maksimum katılımcı kapasitesi (50 katılımcıya kadar) ve kazanılacak profesyonel gençlik çalışması yetkinlikleri.

### 2.3. Proje Ortağı Arama (`Partner Search`) İlan ve Filtreleme Sistemi
Mevcut ev sahibi hizmet ilanlarına ek olarak, karşılıklı proje üretmek ve konsorsiyum kurmak isteyen kurumlar için ayrı bir **Proje Ortağı Arama (Partner Search)** modülü kurulur:

- **İlan Yapısı**:
  - Proje / Eylem Türü (`KA121`, `KA122`, `KA131`, `KA151`, `KA152`, `KA153`, `KA154`)
  - Kurumun Projede Üstlendiği Rol (`Koordinatör / Başvuru Sahibi`, `Ev Sahibi Ortak`, `Gönderici Ortak`)
  - Sektör ve Tema / Öncelikler (Yeşil Dönüşüm, Dijital Beceriler, Kapsayıcılık, Demokratik Katılım)
  - Aranan Ortağın Ülkesi, Kurum Tipi (Okul, STK, KOBİ, Belediye, Üniversite) ve Katılımcı Profili
  - Hedef Çağrı Dönemi ve **Son Ortaklık Başvuru Tarihi** (ör. Şubat / Ekim Erasmus+ son başvuru tarihlerine hizalı)
- **Filtreleme ve Eşleştirme**: Çoklu filtreleme (Eylem + Sektör + Hedef Ülke + Yaş Grubu / Faaliyet Tipi + Dil) ve uygun kurumlara doğrudan **Ortaklık Mandatı / Niyet Mektubu Talebi** gönderme akışı.

### 2.4. Boş Sonuç & Talep Havuzu (`Demand Pool`) Mekanizması
Arama motorunda veya partner bulma ekranında kullanıcının kriterlerine uyan aktif bir ilan bulunamadığında ("**0 Sonuç**" durumu) kullanıcının platformdan ayrılmasını önleyen aktif talep toplama mekanizması oluşturulur:

- **Boş Sonuç Akışı**:
  1. Filtre sonucunda eşleşme çıkmadığında ekranda *"Kriterlerinize uygun anlık ilan bulunamadı — Talebinizi Talep Havuzuna Bırakın"* eylem kartı gösterilir.
  2. Kullanıcının seçmiş olduğu tüm filtreler (eylem türü, sektör, ülke, tarih aralığı, katılımcı sayısı, yaş/meslek alanı) otomatik olarak bir **Talep Havuzu Kaydı (`demand_pool_requests`)** formuna önceden doldurulur.
- **Talep Havuzu İşleyişi**:
  - Onaylanan talepler **Açık Talep Havuzu** panosunda yayınlanır.
  - Platformdaki doğrulanmış Ev Sahibi (Host) kurumlar ve Proje Ortakları, kendi ülke/sektörleriyle eşleşen açık talepleri filtreleyerek doğrudan **Teklif / Davet Yanıtı** gönderebilir; ayrıca eşleşen kurumlara otomatik bildirim iletilir.

---

## 3. Paket 4 Kapsamı: Yükseköğretim Staj Ağı, Gençlik Katılımı ve Karar Motoru

Paket 4 ile platform Yükseköğretim stajlarına (`KA131-HED`), demokratik gençlik katılımına (`KA154-YOU`) ve tüm kuralları denetleyen merkezi bir uygunluk/belge motoruna kavuşur.

### 3.1. `KA131-HED` (Üniversite Staj Ağı)
Üniversitelerin Erasmus+ Ofisleri, fakülte koordinatörlükleri ve yükseköğretim öğrencileri (ön lisans, lisans, yüksek lisans, doktora ve yeni mezunlar) için Avrupa işletmeleriyle **Staj Hareketliliği (SMP — Student Mobility for Traineeships)** eşleştirme akışı kurulur:

- **Kurumsal Doğrulama**: Gönderen yükseköğretim kurumu için **ECHE (Erasmus Charter for Higher Education)** beyanname numarası/statüsü alanı eklenir; yükseköğretim konsorsiyumları için konsorsiyum koordinatörü etiketi desteklenir.
- **Staj İlanı & Eşleştirme Akışı**:
  - Süre kuralları: Uzun dönem stajlar (`2–12 ay`), Kısa dönem doktora veya Karma Yoğun Program (`BIP` / fiziksel bileşen `5–30 gün`).
  - Staj alanları: ISCED-F ve ESCO meslek/beceri kodlarıyla mühendislik, bilişim, sağlık, işletme, tasarım vb. sektör eşleştirmesi.
  - Belge uyumluluğu: **Digital Learning Agreement / Online Learning Agreement (OLA)** ve **Traineeship Certificate** alanlarıyla uyumlu staj programı tanımları.

### 3.2. `KA154-YOU` (Gençlik Katılımı Faaliyetleri)
Gençlerin aktif vatandaşlık, yerel/ulusal karar alma süreçlerine katılım ve politika diyaloğu geliştirmesi amacıyla kurgulanan **KA154-YOU (Youth Participation Activities)** için etkinlik planlama ve ortaklık formu hazırlanır:

- **Kapsam Seçici**: **Ulusal** (tek ülkede resmi olmayan genç grupları veya gençlik kuruluşları tarafından yürütülen) veya **Uluslararası** (en az iki farklı ülkeden ortakların katıldığı) proje türü seçimi.
- **Form Alanları**:
  - Gençler tarafından yönetilen etkinlik formatları: Çalıştaylar, politika diyalogu toplantıları, farkındalık kampanyaları, simülasyonlar ve dijital/hibrit istişareler.
  - Hedeflenen karar alıcılar (belediyeler, bakanlık temsilcileri, yerel meclisler, okul/üniversite yönetimleri) ile etkileşim planı.
  - **Gençlik Katılımı Fiziksel Hareketlilik Bileşeni**: Proje bünyesinde fiziksel etkinlik/buluşma varsa buna bağlı seyahat ve ev sahipliği lojistiği alanları.

### 3.3. Uygunluk ve Kural Kontrolü (`Karar Motoru & Belge Kütüphanesi`)
Artan eylem sayısı (`10+` alt program), çift yönlü ülke geçişleri ve çoklu kurum rolleri nedeniyle kullanıcıların hatalı başvuru taslağı oluşturmasını engelleyen **Anlık Uygunluk ve Kural Kontrol Motoru** geliştirilir:

- **Üç Boyutlu Anlık Denetim**:
  1. **Eylem Türü Kontrolü**: Seçilen program (`KA121`, `KA122`, `KA131`, `KA151`, `KA152`, `KA153`, `KA154`) için minimum/maksimum faaliyet süresi, minimum ortak ülke sayısı, katılımcı yaş sınırları (`13–30` vs. sınırsız) ve personel/öğrenici kurallarının anlık doğrulanması.
  2. **Ülke Eşleşmesi Kontrolü**: Gönderen ülke ve Ev Sahibi ülke çiftinin seçilen eylem için uygun olup olmadığının kontrolü (örneğin `KA154-YOU` Ulusal projede yurtdışı seyahat kısıtları veya `KA122` kapsamında yalnızca Program Ülkeleri arası standart akış ile 3. ülke sınırlarının uyarılması).
  3. **Kurum Rolü ve Akreditasyon Kontrolü**: Akredite olmayan bir kurumun `KA121` veya `KA151` seçmesi halinde sistem tarafından `KA122` / `KA152-153` yönlendirmesi yapılması; `KA131-HED` için `ECHE` sahipliği uyarısı verilmesi.
- **Dinamik Belge Kütüphanesi Eşleştirmesi (`apps/web/lib/knowledge-library-data.ts`)**:
  - Kullanıcının seçtiği eylem ve rol doğrultusunda ihtiyaç duyacağı resmi dokümanlar (ör. *VET Learning Agreement*, *OLA for Higher Education*, *Youthpass Rehberi*, *KA120 Kalite Standartları*, *Katılım Beyannameleri*, *APV Formları*) form yanında otomatik bağlanır.

---

## 4. Kapsam Analizi: Hangi Hareketlilikler Var, Hangileri Neden Yok?

> [!NOTE]
> Bu analiz **4. Paket** hedefleri tamamlandığındaki platform kapsamını esas alır.

### 4.1. Neler Var? (Paket Kapsamındakiler — Pazarın ~%95'i)

Platform, Erasmus+ KA1 ekosisteminin %95'ini oluşturan tüm ana eğitim, gençlik ve staj hareketliliklerini eksiksiz kapsar:

| Ana Sektör | Kapsanan Program Kodları | Platformdaki Rolü ve Karşılığı |
| :--- | :--- | :--- |
| **Mesleki Eğitim (VET)** | `KA121-VET`, `KA122-VET` | Akredite kurumların yıllık bütçe talepleri, kısa dönemli projeler, öğrenci stajları ve personel/eğitici işbaşı gözlemleri |
| **Okul Eğitimi (SCH)** | `KA121-SCH`, `KA122-SCH` | Akredite ve akredite olmayan okullar için öğretmen kursları, işbaşı gözlem, öğretmenlik görevlendirmesi ve öğrenci grup hareketliliği |
| **Yetişkin Eğitimi (ADU)** | `KA121-ADU`, `KA122-ADU` | Halk eğitim merkezleri, olgunlaşma enstitüleri ve yetişkin eğitimi kuruluşları için personel ve yetişkin öğrenici hareketlilikleri |
| **Gençlik (YOU)** | `KA151-YOU`, `KA152-YOU`, `KA153-YOU`, `KA154-YOU` | Akredite gençlik kuruluşları, 13–30 yaş gençlik değişimleri, gençlik çalışanı eğitim/seminerleri ve gençlik katılımı faaliyetleri |
| **Yükseköğretim (HED)** | `KA131-HED` | Üniversite öğrencileri ve yeni mezunlar için Avrupa'da staj yeri ve ev sahibi işletme eşleştirmesi (`SMP` / `OLA`) |

**Platform Genelinde Sunulan Çapraz Yetenekler:**
- **Uluslararası Çift Yönlü Hareketlilik**: `TR ➔ AB`, `AB ➔ TR` ve `AB ➔ AB` tam karşılıklı eşleştirme.
- **Tek Hesapta Çoklu Rol**: Aynı kurumsal hesapla `Gönderici + Ev Sahibi + Proje Ortağı` olarak işlem yapabilme.
- **Proje Ortağı Arama (`Partner Search`)**: Ev sahibi hizmet ilanlarının yanı sıra konsorsiyum ve proje ortağı bulma modülü.
- **Boş Sonuç & Talep Havuzu**: Arama sonucu sıfır döndüğünde kriterleri doğrudan açık talebe dönüştürme mekanizması.
- **Karar Motoru & Belge Kütüphanesi**: Eylem, ülke ve kurum rolüne göre anlık uygunluk yönlendirmesi ve otomatik resmi belge önerisi.

### 4.2. Neler Yok ve Neden Yok?

Aşağıdaki Erasmus+ KA1 / bağlantılı programları, platformun kurumsal eşleştirme mimarisine uymadığı veya geliştirme maliyetini ve ürün karmaşıklığını gereksiz yere artıracağı için aktif eşleştirme/başvuru akışlarının dışında tutulmuştur:

| Program / Kapsam | Tam Adı | Aktif Akış Dışında Tutulma Gerekçesi |
| :--- | :--- | :--- |
| **`KA171-HED`** | Üçüncü Ülkelerle Yükseköğretim Hareketliliği | AB dışındaki **12 farklı coğrafi bölgeyi** (Batı Balkanlar, Asya, Latin Amerika, Sahra Altı Afrika vb.), her bölge için ayrı AB dış politika fon zarflarını, üniversite içi bölgesel hibe kotalarını ve resmi **İkili Kurumlararası Anlaşmaları (IIA)** takip etmeyi gerektirir. Bambaşka bir hibe ve kota mimarisine sahiptir. |
| **`KA155-YOU`** | DiscoverEU Kapsayıcılık Eylemi | Kurumsal bir ev sahibi/proje ortağı eşleştirme programı değildir. 18 yaş ve üzeri (özellikle imkânı kısıtlı) gençlerin trenle Avrupa'yı gezdiği bireysel/küçük grup seyahat hibesidir. Başvuru ve eşleştirme formundan ziyade çok duraklı **harita tabanlı tren rotası / Interrail bilet planlayıcısı** gerektirir. |
| **`KA182-SPO`** | Spor Personeli Hareketliliği | Toplam pazarın yalnızca **~%1–2**'lik çok dar bir dilimini oluşturur. Sadece spor kulüpleri, ligler, spor federasyonları ve antrenörleri kapsar; kuralları diğer sektörlerden keskin biçimde ayrılır (örneğin yapılandırılmış **kurs almak yasaktır**, yalnızca işbaşı gözlem ve antrenörlük/görevlendirme yapılabilir). Harcanacak geliştirme eforu platformun ana değer önerisine anlamlı getiri sağlamaz. |
| **`KA130-HED`** | Yükseköğretim Hareketlilik Konsorsiyumu Akreditasyonu | Doğrudan bir öğrenci veya personel hareketliliği faaliyeti değildir. Üniversitelerin ve ortak kurumların ulusal bir **hareketlilik konsorsiyumu kurabilmek için aldıkları bir yetki/akreditasyon belgesidir** (tıpkı okul/VET tarafındaki KA120 gibi). Bu kod üzerinden doğrudan öğrenci gönderilmez veya ev sahibi ilanı açılmaz. |
| **`Sanal Değişimler`** | Erasmus+ Virtual Exchanges | Fiziksel bir ev sahibi işletme, konaklama, vize veya seyahat lojistiği içermez. Tamamen çevrim içi ortamlarda yürütülen modere edilmiş diyaloglar, ortak çalıştaylar ve webinar tabanlı programlardır. |

---

## 5. Kapsam Dışı Programlar İçin Kütüphane (`lib` & `/library`) Bilgilendirme Sayfaları Mimarisi

Kapsam dışı bırakılan yukarıdaki 5 program (`KA171-HED`, `KA155-YOU`, `KA182-SPO`, `KA130-HED` ve `Sanal Değişimler`), kullanıcıların platformda bu programları aradıklarında eksik veya belirsiz bir deneyim yaşamamaları için **`apps/web/lib/`** altında yapılandırılmış veri modülü olarak tanımlanacak ve **`/library`** alanı içinde ayrı sayfalara ayrılmış **Salt Bilgilendirme Sayfaları** olarak yayınlanacaktır.

> [!IMPORTANT]
> Bu sayfalar yalnızca **rehberlik ve bilgilendirme** amaçlıdır; üzerlerinde eşleştirme, ilan açma, başvuru taslağı oluşturma veya talep havuzu aksiyonları bulunmayacaktır.

### 5.1. Veri ve Rota Mimarisi

- **Planlanan Veri Modülü**: `apps/web/lib/informational-programmes-data.ts` *(yeni dosya — mevcut `apps/web/lib/knowledge-library-data.ts` ve `apps/web/lib/platform-guide-data.ts` ile aynı çift dilli `Tr`/`En` desenini takip eder)*
- **Planlanan Arayüz Rotaları**:
  - Ana Kütüphane Sekmesi / Endeks: [apps/web/app/library/page.tsx](file:///c:/dev/mobility-nexus/apps/web/app/library/page.tsx) içinde **"Diğer Erasmus+ Programları (Bilgilendirme)"** kart listesi ve navigasyon bağlantıları.
  - Program Bazlı Ayrı Bilgilendirme Sayfaları (veya `/library/programmes/[slug]` dinamik rotası):
    1. `/library/programmes/ka171-hed` — *KA171-HED: Üçüncü Ülkelerle Yükseköğretim Hareketliliği*
    2. `/library/programmes/ka155-you` — *KA155-YOU: DiscoverEU Kapsayıcılık Eylemi*
    3. `/library/programmes/ka182-spo` — *KA182-SPO: Spor Personeli Hareketliliği*
    4. `/library/programmes/ka130-hed` — *KA130-HED: Yükseköğretim Konsorsiyum Akreditasyonu*
    5. `/library/programmes/virtual-exchanges` — *Erasmus+ Sanal Değişimler (Virtual Exchanges)*

### 5.2. Her Bilgilendirme Sayfasının Standart Bölüm Yapısı

Kullanıcı hangi kapsam dışı programa tıklarsa tıklasın tutarlı, sade ve resmi kaynaklara yönlendiren 6 standart bölümden oluşan bir bilgilendirme sayfası görür:

1. **Program Özeti & Rozet**: Program kodu, ait olduğu sektör/ana eylem, resmi adı ve *"Bilgilendirme Sayfası — Doğrudan Eşleştirme Kapsamı Dışında"* rozeti.
2. **Bu Program Nedir?**: Programın amacı, Avrupa Komisyonu öncelikleri içindeki yeri ve tipik faaliyet örneği.
3. **Kimler Başvurabilir? (Uygun Kurumlar / Bireyler)**: Başvuru sahibi kurum türleri veya bireysel yaş/statü koşulları (ör. `KA155-YOU` için 18 yaş ve imkânı kısıtlı gençler; `KA182-SPO` için taban spor kuruluşları; `KA130-HED` için üniversite konsorsiyumları).
4. **Temel Kurallar, Süreler ve Bütçe Yapısı**: Resmi süre aralıkları, hibe mantığı ve özel kısıtlamalar (ör. `KA182-SPO` için kurs yasağı, `KA171-HED` için 12 bölge bütçe dağılımı).
5. **Neden MobilityNexus Eşleştirme Akışında Yer Almıyor?**: Platform içi şeffaflık açıklaması (ör. *"Bu program fiziksel ev sahibi işletme eşleştirmesi yerine bölgesel kota / Interrail rota planlaması / akreditasyon belgesi niteliği taşıdığı için yalnızca bilgilendirme olarak sunulmaktadır"*) ve varsa platform içindeki **alternatif önerilen program** bağlantısı (ör. `KA171-HED` bakan kullanıcıya Avrupa içi stajlar için `KA131-HED` önerisi; `KA130-HED` bakan kullanıcıya `KA131-HED` bağlantısı).
6. **Resmi Kaynaklar & Başvuru Bağlantıları**: Türkiye Ulusal Ajansı (`ua.gov.tr`), Avrupa Komisyonu Program Rehberi (`erasmus-plus.ec.europa.eu`), EACEA veya SALTO bağlantıları.

---

## 6. Uygulama Fazları ve Etkilenecek Kod Tabanı Modülleri

Genişleme sürecinde depoda güncellenecek veya eklenecek başlıca katmanlar aşağıdaki gibidir:

| Katman | Mevcut / Hedef Dosya ve Dizinler | Yapılacak Ana Değişiklikler |
| :--- | :--- | :--- |
| **Ortak Tipler (`packages/types`)** | `packages/types/src/index.ts` | `SectorCode` (`VET`, `SCH`, `ADU`, `YOU`, `HED`), çoklu kurumsal roller (`SENDING`, `HOSTING`, `PARTNER`), `PartnerSearchListing`, `DemandPoolRequest`, `KA131` ve `KA15x` DTO tipleri |
| **Veritabanı (`packages/database/migrations`)** | Yeni migration dosyaları (`0016+`) | Çoklu sektör akreditasyon sütunları, çift yönlü ülke alanları (`sending_country`, `receiving_country`), `partner_search_posts`, `demand_pool_requests`, `ka131_traineeship_offers` tabloları |
| **Backend API (`apps/api/src`)** | `hosts/`, `organisations/`, `inquiries/`, yeni `partner-search/` & `demand-pool/` modülleri | Çift yönlü filtreleme, çoklu rol yetkilendirmesi, proje ortağı arama uçları, boş sonuçtan talep havuzu oluşturma ve karar motoru validasyon servisleri |
| **Frontend Veri & Motor (`apps/web/lib`)** | `application-draft-schema.ts`, `matching-engine.ts`, `countries.ts`, `knowledge-library-data.ts`, yeni `informational-programmes-data.ts` ve karar motoru kuralları | `KA122-SCH/ADU`, `KA121`, `KA151/152/153/154`, `KA131` şemaları; anlık uygunluk kural motoru; kapsam dışı 5 programın bilgilendirme veri seti |
| **Frontend Sayfalar (`apps/web/app`)** | `onboarding/`, `profile/`, `directory/`, `marketplace/`, `library/` (alt sayfalar: `/library/programmes/[slug]`) | Kurum profili çoklu sektör ve çoklu rol yönetimi, Partner Search & Talep Havuzu arayüzleri, kapsam dışı program bilgilendirme sayfaları |

