/**
 * ErasmusMobility - Out-of-Scope Informational Programmes Data Module (PKG-EXP-29)
 *
 * Bilingual (TR/EN), 6-section informational guides aligned with the 2026–2027
 * Erasmus+ Programme Guide and Turkish National Agency (Türkiye Ulusal Ajansı)
 * for the 5 programmes intentionally kept outside the active matching/application flow:
 * - ka171-hed (KA171-HED)
 * - ka155-you (KA155-YOU — DiscoverEU Inclusion Action)
 * - ka182-spo (KA182-SPO — Mobility of Staff in the Field of Sport)
 * - ka130-hed (KA130-HED — Accreditation of Higher Education Mobility Consortia)
 * - virtual-exchanges (Erasmus+ Virtual Exchanges in Higher Education and Youth)
 */

import type { ActionCode } from '@mobility-nexus/types';

export type InformationalProgrammeSlug =
  | 'ka171-hed'
  | 'ka155-you'
  | 'ka182-spo'
  | 'ka130-hed'
  | 'virtual-exchanges';

export interface InformationalProgrammeRuleItem {
  labelTr: string;
  labelEn: string;
  valueTr: string;
  valueEn: string;
}

export interface InformationalProgrammeOfficialLink {
  titleTr: string;
  titleEn: string;
  url: string;
  sourceLabel: string;
}

export interface InformationalProgrammeAlternative {
  actionCode: ActionCode;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  ctaLabelTr: string;
  ctaLabelEn: string;
  targetUrl: string;
}

export interface InformationalProgrammeGuide {
  slug: InformationalProgrammeSlug;
  code: string;
  sectorBadge: {
    code: string;
    labelTr: string;
    labelEn: string;
    colorClass: string;
  };
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  /** Section 1: Bu Program Nedir? */
  overviewTr: string;
  overviewEn: string;
  /** Section 2: Kimler Başvurabilir? */
  eligibilityTr: string;
  eligibilityEn: string;
  eligibleApplicantsTr: string[];
  eligibleApplicantsEn: string[];
  /** Section 3: Temel Kurallar, Süreler ve Bütçe */
  keyRulesSummaryTr: string;
  keyRulesSummaryEn: string;
  keyRulesAndDurations: InformationalProgrammeRuleItem[];
  /** Section 4: Neden Doğrudan Eşleştirme Dışındadır? */
  exclusionReasonTr: string;
  exclusionReasonEn: string;
  /** Section 5: Platform İçi Alternatif Program Önerisi */
  alternativeInPlatformAction?: InformationalProgrammeAlternative;
  /** Section 6: Resmi Bağlantılar */
  officialLinks: InformationalProgrammeOfficialLink[];
}

export const INFORMATIONAL_PROGRAMME_SLUGS: readonly InformationalProgrammeSlug[] = [
  'ka171-hed',
  'ka155-you',
  'ka182-spo',
  'ka130-hed',
  'virtual-exchanges',
] as const;

export const INFORMATIONAL_PROGRAMMES: readonly InformationalProgrammeGuide[] = [
  {
    slug: 'ka171-hed',
    code: 'KA171-HED',
    sectorBadge: {
      code: 'HED',
      labelTr: 'Yükseköğretim (Üçüncü Ülkeler)',
      labelEn: 'Higher Education (Third Countries)',
      colorClass: 'bg-purple-50 text-purple-800 border-purple-200',
    },
    titleTr: 'KA171-HED — Programla İlişkili Olmayan Üçüncü Ülkelerle Yükseköğretim Hareketliliği',
    titleEn: 'KA171-HED — Higher Education Mobility with Third Countries Not Associated to the Programme',
    subtitleTr: 'AB dışındaki 12 coğrafi bölgedeki üniversitelerle uluslararası kredi hareketliliği (ICM)',
    subtitleEn: 'International Credit Mobility (ICM) with universities across 12 non-associated world regions',
    overviewTr:
      'KA171-HED (Uluslararası Kredi Hareketliliği), AB Üye Devletleri ve Programla İlişkili Üçüncü Ülkelerdeki (Türkiye dahil) yükseköğretim kurumlarının dünyanın 12 farklı coğrafi bölgesindeki (Batı Balkanlar, Doğu Ortaklığı, Güney Akdeniz, Sahra Altı Afrika, Asya, Latin Amerika, ABD/Kanada vb.) ortak üniversitelerle öğrenci öğrenim/staj ve akademik/idari personel değişimi yürütmesini destekler.',
    overviewEn:
      'KA171-HED (International Credit Mobility) enables higher education institutions in EU Member States and Third Countries Associated to the Programme (including Türkiye) to exchange students and academic/administrative staff with partner universities across 12 non-associated world regions.',
    eligibilityTr:
      'Başvurular yalnızca Program Ülkelerinde yerleşik, geçerli Yükseköğretim Erasmus Beyannamesine (ECHE) sahip üniversiteler veya KA130-HED akredite ulusal yükseköğretim hareketlilik konsorsiyumları tarafından Ulusal Ajansa sunulabilir. AB dışı ortak üniversitelerin başvuru öncesinde ikili Kurumlararası Anlaşma (IIA) çerçevesinde belirlenmesi gerekir.',
    eligibilityEn:
      'Applications may only be submitted to the National Agency by ECHE-holding Higher Education Institutions or KA130-HED accredited mobility consortia established in Programme Countries. Third-country partner universities must be defined under bilateral Inter-Institutional Agreements (IIA).',
    eligibleApplicantsTr: [
      'Geçerli ECHE belgesine sahip yükseköğretim kurumları (Program Ülkeleri)',
      'KA130-HED akreditasyonuna sahip ulusal yükseköğretim hareketlilik konsorsiyumları',
      '12 resmi dış politika bölgesindeki tanınmış ortak yükseköğretim kurumları (ortak olarak)',
    ],
    eligibleApplicantsEn: [
      'Higher Education Institutions holding a valid ECHE (Programme Countries)',
      'Accredited KA130-HED national higher education mobility consortia',
      'Recognised partner universities across the 12 official external policy regions (as partners)',
    ],
    keyRulesSummaryTr:
      'KA171-HED projeleri AB dış politika mali araçlarından (NDICI-Global Europe ve IPA III) finanse edilir; bölgesel bütçe zarflarına ve gelen/giden hareketlilik dengesine tabidir.',
    keyRulesSummaryEn:
      'KA171-HED is financed through EU external policy instruments (NDICI-Global Europe and IPA III) with strict regional budget envelopes and incoming/outgoing balance rules.',
    keyRulesAndDurations: [
      {
        labelTr: 'Proje Süresi',
        labelEn: 'Project Duration',
        valueTr: '24 veya 36 ay',
        valueEn: '24 or 36 months',
      },
      {
        labelTr: 'Öğrenci Hareketliliği (Öğrenim / Staj)',
        labelEn: 'Student Mobility (Study / Traineeship)',
        valueTr: '2–12 ay (Kısa dönem doktora / karma hareketlilik: 5–30 gün)',
        valueEn: '2–12 months (Short-term doctoral / blended: 5–30 days)',
      },
      {
        labelTr: 'Personel Hareketliliği (Ders Verme / Eğitim Alma)',
        labelEn: 'Staff Mobility (Teaching / Training)',
        valueTr: '5–60 gün (seyahat hariç)',
        valueEn: '5–60 days (excluding travel)',
      },
      {
        labelTr: 'Bütçe ve Destek Kalemleri',
        labelEn: 'Grant & Funding Model',
        valueTr: 'Bölgesel bütçe kotası, mesafe bandı seyahat hibesi, aylık/günlük bireysel destek ve kurumsal destek (OS)',
        valueEn: 'Regional budget envelopes, distance-band travel grant, monthly/daily individual support, and organisational support',
      },
    ],
    exclusionReasonTr:
      'KA171-HED, 33 Erasmus+ Program Ülkesi dışındaki 12 farklı küresel dış politika bölgesine ait ayrı bütçe zarfları, ülke bazlı gelen/giden kotaları ve dışişleri/bölgesel değerlendirme kriterleri gerektirir. ErasmusMobility platformu 33 Program Ülkesi içi (TR↔AB ve AB↔AB) akışlara odaklandığından KA171-HED doğrudan eşleştirme kapsamı dışında bırakılmıştır.',
    exclusionReasonEn:
      'KA171-HED involves 12 separate non-EU regional funding envelopes (NDICI/IPA III), region-specific incoming/outgoing quotas, and external policy award criteria. Because ErasmusMobility focuses on intra-Programme Country routes (TR↔EU and EU↔EU), KA171-HED is maintained as an informational reference only.',
    alternativeInPlatformAction: {
      actionCode: 'KA131-HED',
      titleTr: 'Program Ülkeleri İçi Üniversite Stajları için KA131-HED',
      titleEn: 'Use KA131-HED for Programme Country University Traineeships',
      descriptionTr:
        '33 Erasmus+ Program Ülkesi içindeki işletmelerle ISCED-F ve ESCO tabanlı üniversite stajı eşleştirmesi ve resmi OLA şablonu için platformdaki aktif KA131-HED modülünü kullanabilirsiniz.',
      descriptionEn:
        'Use the active KA131-HED marketplace and OLA workflow for ISCED-F and ESCO-matched student traineeships across the 33 Erasmus+ Programme Countries.',
      ctaLabelTr: 'KA131-HED Staj Ağına Git',
      ctaLabelEn: 'Explore KA131-HED Traineeships',
      targetUrl: '/marketplace',
    },
    officialLinks: [
      {
        titleTr: 'Avrupa Komisyonu — KA171-HED Uluslararası Kredi Hareketliliği Rehberi',
        titleEn: 'European Commission — KA171-HED International Credit Mobility Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/mobility-higher-education-third-countries',
        sourceLabel: 'European Commission',
      },
      {
        titleTr: 'Türkiye Ulusal Ajansı — KA171 Yükseköğretim Projeleri',
        titleEn: 'Turkish National Agency — KA171 Higher Education Projects',
        url: 'https://www.ua.gov.tr/programlar/firsatlar/yuksekogretim-alani/',
        sourceLabel: 'Türkiye Ulusal Ajansı',
      },
    ],
  },
  {
    slug: 'ka155-you',
    code: 'KA155-YOU',
    sectorBadge: {
      code: 'YOU',
      labelTr: 'Gençlik (DiscoverEU)',
      labelEn: 'Youth (DiscoverEU)',
      colorClass: 'bg-teal-50 text-teal-800 border-teal-200',
    },
    titleTr: 'KA155-YOU — DiscoverEU Kapsayıcılık Eylemi',
    titleEn: 'KA155-YOU — DiscoverEU Inclusion Action',
    subtitleTr: '18 yaşındaki fırsatları kısıtlı gençlere yönelik rehberli Avrupa demiryolu seyahat deneyimi',
    subtitleEn: 'Supported European rail travel experiences for 18-year-old young people with fewer opportunities',
    overviewTr:
      'KA155-YOU (DiscoverEU Kapsayıcılık Eylemi), fırsatları kısıtlı 18 yaşındaki gençlerin bireysel olarak veya en fazla 5 kişilik küçük gruplar halinde Avrupa’yı ağırlıklı olarak trenle keşfetmelerini, kültürlerarası öğrenme deneyimi kazanmalarını ve gerektiğinde refakatçi/mentör desteği almalarını sağlayan özel bir Erasmus+ gençlik eylemidir.',
    overviewEn:
      'KA155-YOU (DiscoverEU Inclusion Action) enables organisations and informal youth groups to support 18-year-old young people with fewer opportunities in discovering Europe primarily by rail—individually or in small groups of up to 5—with tailored mentoring and accompaniment.',
    eligibilityTr:
      'Program Ülkelerinde kurulu STK’lar, gençlik dernekleri, kamu kurumları, sosyal girişimler veya resmi olmayan gençlik grupları Ulusal Ajansa başvurabilir. Katılımcı gençlerin seyahat başlangıç döneminde kesin olarak 18 yaşında olması ve fırsatları kısıtlı kategorilerden birine girmesi zorunludur.',
    eligibilityEn:
      'NGOs, youth organisations, public bodies, social enterprises, or informal groups of young people established in Programme Countries may apply to their National Agency. Participants must be strictly 18 years old and face documented fewer-opportunities barriers.',
    eligibleApplicantsTr: [
      'Kapsayıcılık ve gençlik alanında çalışan STK’lar ve dernekler',
      'Yerel, bölgesel veya ulusal kamu kurumları ve belediyeler',
      'Resmi olmayan gençlik grupları (en az 4 genç, 18–30 yaş temsilci ile)',
      'Hedef katılımcı: Yalnızca 18 yaşındaki fırsatları kısıtlı gençler',
    ],
    eligibleApplicantsEn: [
      'NGOs and associations active in youth inclusion',
      'Local, regional, or national public bodies and municipalities',
      'Informal groups of young people',
      'Target participants: Strictly 18-year-old youth with fewer opportunities',
    ],
    keyRulesSummaryTr:
      'KA155-YOU klasik bir ev sahibi kurum eşleştirmesi gerektirmez; esnek Avrupa demiryolu seyahat bileti (DiscoverEU Travel Pass) ve günlük yaşam/kapsayıcılık desteği üzerine kuruludur.',
    keyRulesSummaryEn:
      'KA155-YOU does not rely on a hosting institution placement; it combines flexible European rail Travel Passes with daily individual and inclusion support.',
    keyRulesAndDurations: [
      {
        labelTr: 'Proje Süresi',
        labelEn: 'Project Duration',
        valueTr: '3–24 ay',
        valueEn: '3–24 months',
      },
      {
        labelTr: 'Seyahat Süresi ve Grup Boyutu',
        labelEn: 'Travel Duration & Group Size',
        valueTr: '1–30 gün (1–5 genç katılımcı + gerektiğinde refakatçi)',
        valueEn: '1–30 days (1–5 young participants + accompanying person if needed)',
      },
      {
        labelTr: 'Katılımcı Yaş Koşulu',
        labelEn: 'Participant Age Rule',
        valueTr: 'Kesin olarak 18 yaş (fırsatları kısıtlı gençler)',
        valueEn: 'Strictly 18 years old (young people with fewer opportunities)',
      },
      {
        labelTr: 'Hibe Kalemleri',
        labelEn: 'Funding Categories',
        valueTr: 'DiscoverEU seyahat kartı, günlük bireysel destek, kurumsal destek (100 EUR/kişi) ve özel kapsayıcılık desteği',
        valueEn: 'DiscoverEU Travel Pass, daily individual support, organisational support (100 EUR/pax), and special inclusion support',
      },
    ],
    exclusionReasonTr:
      'KA155-YOU seyahat geçiş kartı (Travel Pass) temelli bireysel veya küçük grup keşif yolculuğudur; karşı ülkede bir ev sahibi kurum (Host Organisation) ile eşleştirme, staj veya ortak müfredat gerektirmez. Bu nedenle kurumlararası eşleştirme motoru yerine salt bilgilendirme rehberi olarak sunulmaktadır.',
    exclusionReasonEn:
      'KA155-YOU is a Travel Pass-based independent or small-group rail discovery action that does not require matching with a European hosting organisation or training provider. Therefore it is excluded from institutional matching workflows.',
    alternativeInPlatformAction: {
      actionCode: 'KA152-YOU',
      titleTr: 'Uluslararası Gençlik Değişimleri için KA152-YOU',
      titleEn: 'Use KA152-YOU for Group Youth Exchanges',
      descriptionTr:
        '13–30 yaş arasındaki genç gruplarıyla (fırsatları kısıtlı gençler dahil) ev sahibi ortak kuruluş eşleştirmeli, APV ve Youthpass destekli proje hazırlamak için KA152-YOU taslağını kullanabilirsiniz.',
      descriptionEn:
        'Plan hosted international Youth Exchanges (ages 13–30, including inclusion quotas, APV, and Youthpass) using the active KA152-YOU module.',
      ctaLabelTr: 'KA152-YOU Taslağını Aç',
      ctaLabelEn: 'Open KA152-YOU Draft',
      targetUrl: '/school/application-draft?type=KA152',
    },
    officialLinks: [
      {
        titleTr: 'Avrupa Komisyonu — DiscoverEU Kapsayıcılık Eylemi (KA155-YOU)',
        titleEn: 'European Commission — DiscoverEU Inclusion Action (KA155-YOU)',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/discovereu-inclusion',
        sourceLabel: 'European Commission',
      },
      {
        titleTr: 'Avrupa Gençlik Portalı — DiscoverEU Resmi Sayfası',
        titleEn: 'European Youth Portal — Official DiscoverEU Hub',
        url: 'https://youth.europa.eu/discovereu_en',
        sourceLabel: 'European Youth Portal',
      },
    ],
  },
  {
    slug: 'ka182-spo',
    code: 'KA182-SPO',
    sectorBadge: {
      code: 'SPO',
      labelTr: 'Spor (KA182-SPO)',
      labelEn: 'Sport (KA182-SPO)',
      colorClass: 'bg-orange-50 text-orange-800 border-orange-200',
    },
    titleTr: 'KA182-SPO — Spor Alanında Personel Hareketliliği',
    titleEn: 'KA182-SPO — Mobility of Staff in the Field of Sport',
    subtitleTr: 'Taban spor kulüpleri ve spor derneklerindeki antrenör ve spor personelinin Avrupa hareketliliği',
    subtitleEn: 'European job shadowing and coaching assignments for grassroots sport coaches and staff',
    overviewTr:
      'KA182-SPO, öncelikli olarak taban spor (grassroots sport) alanında faaliyet gösteren spor kulüplerinde ve spor kuruluşlarında görev yapan antrenörlerin, spor yöneticilerinin ve gönüllü spor personelinin başka bir Avrupa spor kuruluşunda işbaşı gözlem veya antrenörlük/eğitim görevi yaparak mesleki kapasitelerini geliştirmesini destekler.',
    overviewEn:
      'KA182-SPO supports coaches, sport managers, and volunteer sport staff—primarily from grassroots sport clubs—in improving their skills through job shadowing or coaching/training assignments at a partner sport organisation in another Programme Country.',
    eligibilityTr:
      'Yalnızca Program Ülkelerinde kurulu, spor ve fiziksel aktivite alanında aktif kamu veya özel spor kuruluşları (amatör spor kulüpleri, yerel spor dernekleri, spor federasyonları) Ulusal Ajansa başvurabilir. Profesyonel üst lig kulüpleri yalnızca taban spor etkisi kanıtlandığında sınırlı olarak desteklenir.',
    eligibilityEn:
      'Only public or private organisations active in sport and physical activity established in a Programme Country (grassroots sport clubs, local sport associations, federations) may apply to their National Agency.',
    eligibleApplicantsTr: [
      'Amatör ve taban spor (grassroots) kulüpleri',
      'Yerel, bölgesel veya ulusal spor federasyonları ve dernekleri',
      'Spor alanında faaliyet gösteren belediye spor birimleri ve kamu kurumları',
    ],
    eligibleApplicantsEn: [
      'Grassroots and amateur sport clubs',
      'Local, regional, or national sport federations and associations',
      'Public bodies and municipal sport directorates',
    ],
    keyRulesSummaryTr:
      'KA182-SPO yalnızca spor personelinin hareketliliğini kapsar (sporcuların müsabaka/kamp katılımı desteklenmez); proje başına azami 10 katılımcı ve 3–18 ay süre sınırı vardır.',
    keyRulesSummaryEn:
      'KA182-SPO covers sport staff mobility only (athlete competitions/camps are ineligible), with a cap of 10 participants per project and 3–18 months duration.',
    keyRulesAndDurations: [
      {
        labelTr: 'Proje Süresi',
        labelEn: 'Project Duration',
        valueTr: '3–18 ay (yılda tek başvuru, azami 10 katılımcı)',
        valueEn: '3–18 months (max 10 participants per project)',
      },
      {
        labelTr: 'İşbaşı Gözlem (Job Shadowing)',
        labelEn: 'Job Shadowing & Observation',
        valueTr: '2–14 gün (seyahat günleri hariç)',
        valueEn: '2–14 days (excluding travel days)',
      },
      {
        labelTr: 'Antrenörlük veya Eğitim Görevi',
        labelEn: 'Coaching or Training Assignments',
        valueTr: '15–60 gün (seyahat günleri hariç)',
        valueEn: '15–60 days (excluding travel days)',
      },
      {
        labelTr: 'Hibe Kalemleri',
        labelEn: 'Funding Categories',
        valueTr: 'Kurumsal destek (350 EUR/kişi), seyahat (mesafe bandı / yeşil seyahat), günlük bireysel destek ve kapsayıcılık desteği',
        valueEn: 'Organisational support (350 EUR/pax), distance-band / green travel, daily individual support, and inclusion support',
      },
    ],
    exclusionReasonTr:
      'KA182-SPO, eğitim/gençlik kuruluşları yerine taban spor kulüpleri ve ulusal spor federasyonlarına özgü kurumsal statü ve spor branşı eşleştirmesi gerektirir. Platformun aktif ev sahibi havuzu VET, SCH, ADU, YOU ve HED kurumlarına odaklandığından KA182-SPO salt bilgilendirme modülü olarak yer alır.',
    exclusionReasonEn:
      'KA182-SPO requires dedicated grassroots sport club eligibility and sport-federation host networks outside the platform’s VET, SCH, ADU, YOU, and HED host ecosystem. It is therefore documented purely for informational guidance.',
    alternativeInPlatformAction: {
      actionCode: 'KA153-YOU',
      titleTr: 'Gençlik ve Spor Temalı STK Çalışanları için KA153-YOU',
      titleEn: 'Use KA153-YOU for Youth & Sport NGO Workers',
      descriptionTr:
        'Gençlik kuruluşları ve spor yoluyla yaygın eğitim yürüten dernekler, gençlik çalışanları için 2–60 günlük işbaşı gözlem ve eğitim kursu projelerini aktif KA153-YOU akışında planlayabilir.',
      descriptionEn:
        'Youth NGOs using sport for non-formal learning can plan 2–60 day job shadowing and training courses via the active KA153-YOU workflow.',
      ctaLabelTr: 'KA153-YOU Taslağını Aç',
      ctaLabelEn: 'Open KA153-YOU Draft',
      targetUrl: '/school/application-draft?type=KA153',
    },
    officialLinks: [
      {
        titleTr: 'Avrupa Komisyonu — KA182-SPO Spor Personeli Hareketliliği Rehberi',
        titleEn: 'European Commission — KA182-SPO Mobility of Staff in Sport Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/mobility-sport-staff',
        sourceLabel: 'European Commission',
      },
      {
        titleTr: 'Türkiye Ulusal Ajansı — Spor Alanı Fırsatları',
        titleEn: 'Turkish National Agency — Sport Sector Opportunities',
        url: 'https://www.ua.gov.tr/',
        sourceLabel: 'Türkiye Ulusal Ajansı',
      },
    ],
  },
  {
    slug: 'ka130-hed',
    code: 'KA130-HED',
    sectorBadge: {
      code: 'HED',
      labelTr: 'Yükseköğretim Akreditasyonu',
      labelEn: 'HEI Consortium Accreditation',
      colorClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    },
    titleTr: 'KA130-HED — Yükseköğretim Hareketlilik Konsorsiyumu Akreditasyonu',
    titleEn: 'KA130-HED — Accreditation of Higher Education Mobility Consortia',
    subtitleTr: 'Birden fazla üniversite ve işletme/kuruluşu tek ulusal hareketlilik konsorsiyumu altında birleştiren akreditasyon',
    subtitleEn: 'Accreditation enabling multiple HEIs and partner organisations to operate a joint national mobility consortium',
    overviewTr:
      'KA130-HED, aynı Program Ülkesinde bulunan en az 2 ECHE sahibi yükseköğretim kurumunun (ve isteğe bağlı olarak ticaret odaları, vakıflar, işletmeler veya kamu kuruluşlarının) ortak bir ulusal hareketlilik konsorsiyumu kurarak öğrenciler ve personel için merkezi staj/öğrenim organizasyonu yürütmek üzere aldığı kurumsal akreditasyondur.',
    overviewEn:
      'KA130-HED grants formal consortium accreditation to a group of at least two ECHE-holding Higher Education Institutions in the same Programme Country (optionally joined by chambers, foundations, enterprises, or public bodies) to coordinate student and staff mobilities jointly.',
    eligibilityTr:
      'Konsorsiyum koordinatörü olarak bir ECHE sahibi üniversite ya da aynı ülkedeki uygun bir kamu/özel kuruluş (ör. sanayi odası, dernek, bölgesel otorite) başvurabilir. Konsorsiyumda aynı ülkeden en az 3 kuruluş ve bunlardan en az 2’sinin geçerli ECHE sahibi yükseköğretim kurumu olması şarttır.',
    eligibilityEn:
      'An ECHE-holding HEI or an eligible public/private organisation (such as a chamber of commerce or regional body) may apply as coordinator. A consortium must include at least 3 organisations from the same Programme Country, including at least 2 ECHE-holding HEIs.',
    eligibleApplicantsTr: [
      'Aynı ülkeden en az 2 geçerli ECHE sahibi yükseköğretim kurumu',
      'Konsorsiyum koordinatörü olabilecek üniversite, ticaret/sanayi odası, vakıf veya kamu kurumu',
      'Toplam en az 3 ulusal ortak kuruluş (konsorsiyum bileşimi)',
    ],
    eligibleApplicantsEn: [
      'At least 2 ECHE-holding Higher Education Institutions from the same Programme Country',
      'Eligible consortium coordinator (HEI, chamber of commerce, foundation, or public body)',
      'Minimum 3 national organisations forming the consortium',
    ],
    keyRulesSummaryTr:
      'KA130-HED doğrudan nakdi hibe dağıtan bir proje çağrısı değildir; akreditasyon alındıktan sonra yıllık hareketlilik hibeleri KA131-HED veya KA171-HED üzerinden talep edilir.',
    keyRulesSummaryEn:
      'KA130-HED is an accreditation-only action carrying zero direct mobility grant; once accredited, annual grants are requested via KA131-HED or KA171-HED.',
    keyRulesAndDurations: [
      {
        labelTr: 'Eylem Niteliği',
        labelEn: 'Action Nature',
        valueTr: 'Yalnızca Konsorsiyum Akreditasyonu (Doğrudan hibe içermez)',
        valueEn: 'Consortium Accreditation Only (No direct mobility grant)',
      },
      {
        labelTr: 'Asgari Konsorsiyum Yapısı',
        labelEn: 'Minimum Consortium Structure',
        valueTr: 'Aynı Program Ülkesinden en az 3 kuruluş (en az 2 ECHE sahibi üniversite)',
        valueEn: 'Min 3 organisations in the same Programme Country (min 2 ECHE-holding HEIs)',
      },
      {
        labelTr: 'Geçerlilik Süresi',
        labelEn: 'Validity Period',
        valueTr: '2021–2027 Erasmus+ program dönemi sonuna kadar (izleme şartıyla)',
        valueEn: 'Valid until the end of the 2021–2027 programme period (subject to monitoring)',
      },
      {
        labelTr: 'Hibe Başvuru Mekanizması',
        labelEn: 'Grant Application Mechanism',
        valueTr: 'Akreditasyon kodu alındıktan sonra her yıl KA131-HED üzerinden hibe talebi',
        valueEn: 'Annual mobility grant requests submitted under KA131-HED after accreditation',
      },
    ],
    exclusionReasonTr:
      'KA130-HED ulusal düzeyde akreditasyon statüsü kazanma başvurusudur; yurt dışı ev sahibi kurum eşleştirmesi veya öğrenci yerleştirme bütçesi içermez. Konsorsiyum akreditasyonuna zaten sahip olan koordinatörler platformda Kurum Profilindeki HED bölümüne akreditasyonlarını girerek KA131-HED staj ağını doğrudan kullanabilir.',
    exclusionReasonEn:
      'KA130-HED is a national accreditation procedure rather than a cross-border mobility or host-matching call. Accredited consortium coordinators can record their status under Profile → HED and immediately use the active KA131-HED traineeship network.',
    alternativeInPlatformAction: {
      actionCode: 'KA131-HED',
      titleTr: 'Akredite Konsorsiyum & Üniversiteler için KA131-HED Staj Ağı',
      titleEn: 'Use KA131-HED for Accredited Consortia & Universities',
      descriptionTr:
        'Kurum Profilinden KA130-HED konsorsiyum koordinatörlüğünüzü ve ECHE kodunuzu tanımlayıp Avrupa işletmelerindeki KA131-HED staj ilanları ve OLA akışına geçebilirsiniz.',
      descriptionEn:
        'Record your KA130-HED consortium coordinator flag and ECHE code in your profile, then match students with European enterprises via KA131-HED.',
      ctaLabelTr: 'Profil & KA131-HED Ayarlarına Git',
      ctaLabelEn: 'Configure HED Profile & KA131',
      targetUrl: '/profile',
    },
    officialLinks: [
      {
        titleTr: 'Avrupa Komisyonu — KA130-HED Hareketlilik Konsorsiyumu Akreditasyonu',
        titleEn: 'European Commission — KA130-HED Mobility Consortium Accreditation',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/accreditation-higher-education-consortia',
        sourceLabel: 'European Commission',
      },
      {
        titleTr: 'Türkiye Ulusal Ajansı — Yükseköğretim Konsorsiyum Akreditasyonu',
        titleEn: 'Turkish National Agency — Higher Education Consortium Accreditation',
        url: 'https://www.ua.gov.tr/programlar/firsatlar/yuksekogretim-alani/',
        sourceLabel: 'Türkiye Ulusal Ajansı',
      },
    ],
  },
  {
    slug: 'virtual-exchanges',
    code: 'ERASMUS-EDU-VIRT',
    sectorBadge: {
      code: 'CENTRAL',
      labelTr: 'Merkezi Eylem (EACEA)',
      labelEn: 'Centralised Action (EACEA)',
      colorClass: 'bg-sky-50 text-sky-800 border-sky-200',
    },
    titleTr: 'Yükseköğretim ve Gençlik Alanında Sanal Değişimler (Virtual Exchanges)',
    titleEn: 'Erasmus+ Virtual Exchanges in Higher Education and Youth',
    subtitleTr: 'Avrupa Eğitim ve Kültür Yürütme Ajansı (EACEA) tarafından merkezi yürütülen çevrimiçi kültürlerarası diyalog projeleri',
    subtitleEn: 'Centrally managed (EACEA) online facilitated intercultural dialogue between Programme and Third Countries',
    overviewTr:
      'Erasmus+ Sanal Değişimler, Avrupa Birliği ve Programla İlişkili Ülkelerdeki gençler ile üniversite öğrencilerinin, AB dışındaki hedef bölgelerdeki (Batı Balkanlar, Doğu Ortaklığı, Güney Akdeniz, Sahra Altı Afrika) akranlarıyla eğitimli kolaylaştırıcılar eşliğinde çevrimiçi kültürlerarası diyalog, dijital beceri ve eleştirel düşünme programlarına katılmasını sağlar.',
    overviewEn:
      'Erasmus+ Virtual Exchanges promote online, technology-enabled people-to-people dialogues facilitated by trained moderators between young people and higher education students in Programme Countries and eligible non-associated Third Countries.',
    eligibilityTr:
      'Başvurular Ulusal Ajans yerine doğrudan Brüksel’deki EACEA (Funding & Tenders Portal) üzerinden yapılır. En az 4 kuruluş (en az 2 farklı Program Ülkesinden 2 kuruluş + hedef üçüncü ülke bölgesinden en az 2 kuruluş) konsorsiyum kurmalıdır.',
    eligibilityEn:
      'Applications are submitted centrally to EACEA via the EU Funding & Tenders Portal (not National Agencies). Consortia must comprise at least 4 organisations: minimum 2 from different Programme Countries and minimum 2 from an eligible third-country region.',
    eligibleApplicantsTr: [
      'Program Ülkeleri ve hedef 3. ülkelerdeki yükseköğretim kurumları',
      'Gençlik kuruluşları ve sivil toplum ağları',
      'En az 4 kuruluştan oluşan uluslararası konsorsiyumlar (2 Program Ülkesi + 2 Üçüncü Ülke)',
    ],
    eligibleApplicantsEn: [
      'Higher Education Institutions in Programme Countries and eligible third-country regions',
      'Youth organisations and civil society networks',
      'Transnational consortia of at least 4 organisations (2 Programme + 2 Third-Country)',
    ],
    keyRulesSummaryTr:
      'Tamamen çevrimiçi (fiziksel seyahat olmadan) yürütülen 36 aylık merkezi büyük ölçekli projelerdir; AB hibe tavanı proje başına 500.000 EUR (katılımcı başı azami 200 EUR birim eşiği) düzeyindedir.',
    keyRulesSummaryEn:
      'Fully online 36-month centralised projects with no physical travel, capped at 500,000 EUR EU grant per project (max 200 EUR per participant benchmark).',
    keyRulesAndDurations: [
      {
        labelTr: 'Yönetim Makamı',
        labelEn: 'Managing Authority',
        valueTr: 'EACEA (Brüksel — Merkezi EU Funding & Tenders Portalı)',
        valueEn: 'EACEA (Brussels — Centralised EU Funding & Tenders Portal)',
      },
      {
        labelTr: 'Proje Süresi',
        labelEn: 'Project Duration',
        valueTr: '36 ay (tamamen çevrimiçi, fiziksel seyahat içermez)',
        valueEn: '36 months (fully online, no physical mobility)',
      },
      {
        labelTr: 'Hibe Tavanı ve Eş Finansman',
        labelEn: 'Grant Ceiling & Co-Financing',
        valueTr: 'Maks. 500.000 EUR (%95 AB katkısı, katılımcı başı maks. 200 EUR referansı)',
        valueEn: 'Max 500,000 EUR (95% EU funding rate, max 200 EUR/participant benchmark)',
      },
      {
        labelTr: 'Hedef Bölgeler',
        labelEn: 'Eligible Third-Country Regions',
        valueTr: 'Batı Balkanlar, Doğu Ortaklığı, Güney Akdeniz ve Sahra Altı Afrika',
        valueEn: 'Western Balkans, Neighbourhood East, South-Mediterranean, and Sub-Saharan Africa',
      },
    ],
    exclusionReasonTr:
      'Erasmus+ Sanal Değişimler, Ulusal Ajanslar tarafından yönetilen KA1 hareketlilik eylemi değil; Brüksel (EACEA) merkezli, fiziksel ev sahibi kurum gerektirmeyen ve AB dışı bölgelere odaklı büyük ölçekli bir konsorsiyum çağrısıdır. Bu nedenle platformun fiziksel hareketlilik ve Ulusal Ajans KA1 başvuru akışları dışında tutulmaktadır.',
    exclusionReasonEn:
      'Erasmus+ Virtual Exchanges are centrally managed by EACEA in Brussels, involve zero physical mobility/hosting, and target non-associated external regions. They therefore sit outside National Agency KA1 host-matching workflows.',
    alternativeInPlatformAction: {
      actionCode: 'KA154-YOU',
      titleTr: 'Dijital / Hibrit Gençlik İstişaresi için KA154-YOU',
      titleEn: 'Use KA154-YOU for Digital / Hybrid Youth Consultations',
      descriptionTr:
        'Ulusal Ajans üzerinden fiziksel seyahat zorunluluğu olmadan çevrimiçi/hibrit gençlik istişaresi ve karar alıcı diyaloğu projesi hazırlamak için aktif KA154-YOU formunu kullanabilirsiniz.',
      descriptionEn:
        'Design online/hybrid youth consultations and democratic dialogues via National Agencies without mandatory physical mobility using the active KA154-YOU planner.',
      ctaLabelTr: 'KA154-YOU Formunu Aç',
      ctaLabelEn: 'Open KA154-YOU Planner',
      targetUrl: '/school/application-draft?type=KA154',
    },
    officialLinks: [
      {
        titleTr: 'Avrupa Komisyonu — Yükseköğretim ve Gençlik Alanında Sanal Değişimler',
        titleEn: 'European Commission — Virtual Exchanges in Higher Education and Youth',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-2/virtual-exchanges',
        sourceLabel: 'European Commission',
      },
      {
        titleTr: 'EU Funding & Tenders Portal — Merkezi EACEA Çağrıları',
        titleEn: 'EU Funding & Tenders Portal — Centralised EACEA Calls',
        url: 'https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/programmes/erasmus2027',
        sourceLabel: 'EACEA Portal',
      },
    ],
  },
];

export function isInformationalProgrammeSlug(
  slug: string,
): slug is InformationalProgrammeSlug {
  return (INFORMATIONAL_PROGRAMME_SLUGS as readonly string[]).includes(slug);
}

export function getInformationalProgrammeBySlug(
  slug: string,
): InformationalProgrammeGuide | undefined {
  const normalized = (slug || '').trim().toLowerCase();
  return INFORMATIONAL_PROGRAMMES.find((item) => item.slug === normalized);
}
