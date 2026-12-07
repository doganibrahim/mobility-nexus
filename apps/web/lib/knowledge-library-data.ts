import type {
  ActionCode,
  EligibilityRequiredDocument,
  SectorCode,
} from '@mobility-nexus/types';
import { INFORMATIONAL_PROGRAMMES } from './informational-programmes-data';

export interface KnowledgeResourceItem {
  id: string;
  titleTr: string;
  titleEn: string;
  url: string;
  descriptionTr?: string;
  descriptionEn?: string;
  badge?: string;
  badgeTr?: string;
  badgeEn?: string;
  sectors?: SectorCode[];
  actionCodes?: ActionCode[];
  docKeys?: string[];
}

export interface KnowledgeCategory {
  id: string;
  icon: string;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  sectors?: SectorCode[];
  items: KnowledgeResourceItem[];
}

export const KNOWLEDGE_LIBRARY_CATEGORIES: KnowledgeCategory[] = [
  {
    id: 'official-erasmus',
    icon: '🇪🇺',
    titleTr: 'Resmi Erasmus+ Kaynakları',
    titleEn: 'Official Erasmus+ Resources',
    descriptionTr: 'Avrupa Komisyonu ve Ulusal Ajans resmi başvuru rehberleri, akreditasyon ve kalite standartları.',
    descriptionEn: 'Official European Commission and National Agency programme guides, accreditation and quality standards.',
    items: [
      {
        id: 'prog-guide',
        titleTr: 'Erasmus+ Program Rehberi (Güncel Çağrı)',
        titleEn: 'Erasmus+ Programme Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide',
        descriptionTr: 'Resmi kurallar, uygunluk kriterleri ve bütçe kalemleri rehberi.',
        descriptionEn: 'Official rules, eligibility criteria and grant allocation framework.',
        badge: 'Official Guide',
        badgeTr: 'Resmi Rehber',
        badgeEn: 'Official Guide',
      },
      {
        id: 'ua-gov',
        titleTr: 'Türkiye Ulusal Ajansı (Dışişleri Bakanlığı)',
        titleEn: 'Turkish National Agency',
        url: 'https://www.ua.gov.tr/',
        descriptionTr: 'Türkiye geneli çağrı takvimi, duyurular ve başvuru portali.',
        descriptionEn: 'National Agency portal for grant calls, calendar and application links.',
        badge: 'TR Agency',
      },
      {
        id: 'ka120-vet',
        titleTr: 'KA120-VET Mesleki Eğitim Akreditasyon Belgesi',
        titleEn: 'KA120-VET Accreditation',
        url: 'https://www.ua.gov.tr/programlar/firsatlar/ka120-vet-mesleki-egitim-ogrenici-ve-personel-hareketliligi-akreditasyon-belgesi/',
        descriptionTr: 'Akredite kurumlar için uzun vadeli stratejik hareketlilik planı rehberi.',
        descriptionEn: 'Accreditation framework for long-term institutional mobility planning.',
        badge: 'KA120',
      },
      {
        id: 'ka122-vet',
        titleTr: 'KA122-VET Kısa Süreli Hareketlilik Projeleri',
        titleEn: 'KA122-VET Short-Term Mobility Projects',
        url: 'https://www.ua.gov.tr/programlar/firsatlar/ka122-vet-mesleki-egitim-kisa-sureli-ogrenici-ve-personel-hareketliligi-projeleri/',
        descriptionTr: 'Akredite olmayan okullar için kısa dönemli hibe başvuru şartları.',
        descriptionEn: 'Short-term mobility grant application criteria for non-accredited VET schools.',
        badge: 'KA122',
      },
      {
        id: 'quality-standards',
        titleTr: 'Erasmus+ Hareketlilik Projeleri Kalite Standartları',
        titleEn: 'Erasmus+ Quality Standards for Mobility Projects',
        url: 'https://erasmus-plus.ec.europa.eu/resources/documents/erasmus-quality-standards-mobility-projects-vet-adults-schools_en',
        descriptionTr: 'Mesleki eğitimde kurumsal yönetim ve kapsayıcılık kalite ilkeleri.',
        descriptionEn: 'Key quality principles, management and inclusion criteria for VET mobilities.',
        badge: 'Standards',
        badgeTr: 'Standartlar',
        badgeEn: 'Standards',
      },
      {
        id: 'project-results-platform',
        titleTr: 'Erasmus+ Proje Sonuçları Platformu',
        titleEn: 'Erasmus+ Project Results Platform',
        url: 'https://erasmus-plus.ec.europa.eu/projects',
        descriptionTr: 'Avrupa genelinde finanse edilmiş projeler, iyi uygulamalar ve çıktılar.',
        descriptionEn: 'Official dissemination platform for completed projects and good practices.',
        badge: 'Database',
        badgeTr: 'Veri Tabanı',
        badgeEn: 'Database',
      },
    ],
  },
  {
    id: 'mobility-tools',
    icon: '📄',
    titleTr: 'Hareketlilik Belgeleri ve Araçları',
    titleEn: 'Mobility Documents and Tools',
    descriptionTr: 'Europass hareketlilik belgeleri, yönergeler, şablonlar ve Avrupa okul ağı araçları.',
    descriptionEn: 'Europass mobility documents, guidelines, templates and European school network platforms.',
    items: [
      {
        id: 'europass-mobility',
        titleTr: 'Europass Mobility (Hareketlilik Belgesi)',
        titleEn: 'Europass Mobility',
        url: 'https://europass.europa.eu/en/work-europe/mobility',
        descriptionTr: 'Yurtdışı staj ve eğitim kazanımlarını belgeleyen resmi AB standardı.',
        descriptionEn: 'Standard EU document recording knowledge and skills acquired abroad.',
        badge: 'Europass',
      },
      {
        id: 'europass-instructions',
        titleTr: 'Europass Mobility Kullanım Yönergeleri',
        titleEn: 'Europass Mobility Instructions',
        url: 'https://europass.europa.eu/en/document-library/europass-mobility-instructions-english',
        descriptionTr: 'Gönderici ve ev sahibi kuruluşlar için belge düzenleme kılavuzu.',
        descriptionEn: 'Step-by-step issuing instructions for sending and hosting bodies.',
        badge: 'Guide',
      },
      {
        id: 'europass-templates',
        titleTr: 'Europass Mobility Şablon ve Ek Belgeler',
        titleEn: 'Europass Mobility Template Documents',
        url: 'https://europass.europa.eu/en/europass-mobility-supplement-template-documents',
        descriptionTr: 'Resmi Word ve PDF şablon dosyaları, alan doldurma rehberleri.',
        descriptionEn: 'Official templates and supplement documentation files.',
        badge: 'Templates',
      },
      {
        id: 'eures',
        titleTr: 'EURES – Avrupa’da Yaşam ve Çalışma Koşulları',
        titleEn: 'EURES – Living and Working in Europe',
        url: 'https://eures.europa.eu/living-and-working_en',
        descriptionTr: 'AB ülkelerinde asgari ücretler, vergilendirme, barınma ve iş kanunları rehberi.',
        descriptionEn: 'Country-by-country labor market, living cost, accommodation and legal info.',
        badge: 'EURES',
      },
      {
        id: 'esep',
        titleTr: 'European School Education Platform (ESEP)',
        titleEn: 'European School Education Platform',
        url: 'https://school-education.ec.europa.eu/',
        descriptionTr: 'eTwinning, kurs ve okul ortaklıkları için Avrupa eğitim topluluğu.',
        descriptionEn: 'Unified hub for school education, eTwinning, courses and partner search.',
        badge: 'ESEP',
      },
    ],
  },
  {
    id: 'skills-occupations',
    icon: '🎯',
    titleTr: 'Beceriler, Yeterlilikler ve Meslekler',
    titleEn: 'Skills, Qualifications and Occupations',
    descriptionTr: 'Avrupa ESCO beceri taksonomisi ve EQF Avrupa Yeterlilik Çerçevesi seviyeleri.',
    descriptionEn: 'European ESCO skills taxonomy, occupation classifications, and EQF qualification framework.',
    items: [
      {
        id: 'esco-main',
        titleTr: 'ESCO – Avrupa Beceriler, Yetkinlikler ve Meslekler Portali',
        titleEn: 'ESCO – European Skills, Competences, Qualifications and Occupations',
        url: 'https://esco.ec.europa.eu/en',
        descriptionTr: '30 dilde 3.000+ meslek ve 13.800+ becerinin çok dilli sınıflandırması.',
        descriptionEn: 'Multilingual classification of 3,000+ occupations and 13,800+ skills.',
        badge: 'Taxonomy',
      },
      {
        id: 'esco-use',
        titleTr: 'ESCO Kullanım Kılavuzu & Entegrasyon',
        titleEn: 'Using ESCO',
        url: 'https://esco.ec.europa.eu/en/use-esco',
        descriptionTr: 'Müfredat ve öğrenme çıktılarında ESCO standartlarını kullanma rehberi.',
        descriptionEn: 'How to map learning outcomes and qualifications into ESCO.',
        badge: 'Integration',
      },
      {
        id: 'esco-classification',
        titleTr: 'ESCO Meslek ve Beceri Sınıflandırma Hiyerarşisi',
        titleEn: 'ESCO Classification and Occupations',
        url: 'https://esco.ec.europa.eu/en/classification',
        descriptionTr: 'Sektörel meslek ağaçları ve doğrudan bağlantılı temel yetkinlikler.',
        descriptionEn: 'Searchable occupational hierarchy and related skill clusters.',
        badge: 'Directory',
      },
      {
        id: 'eqf-levels',
        titleTr: 'Avrupa Yeterlilikler Çerçevesi (EQF 1–8 Düzeyleri)',
        titleEn: 'European Qualifications Framework (EQF)',
        url: 'https://europa.eu/europass/en/description-eight-eqf-levels',
        descriptionTr: 'Ulusal diplomaların AB genelinde kıyaslanmasını sağlayan 8 seviyeli matris.',
        descriptionEn: '8-level reference grid comparing national qualifications across the EU.',
        badge: 'EQF',
      },
    ],
  },
  {
    id: 'vet-knowledge',
    icon: '🏛️',
    titleTr: 'Mesleki Eğitim Politikaları ve Araştırmalar',
    titleEn: 'VET Knowledge and Policy',
    descriptionTr: 'CEDEFOP ve ETF mesleki eğitim sistemleri araştırmaları, sınır ötesi yeterlilikler ve EPALE.',
    descriptionEn: 'CEDEFOP and ETF policy studies, cross-border qualifications, and EPALE adult learning.',
    items: [
      {
        id: 'cedefop-main',
        titleTr: 'CEDEFOP – Mesleki Eğitimi Geliştirme Avrupa Merkezi',
        titleEn: 'CEDEFOP – Vocational Education and Training',
        url: 'https://www.cedefop.europa.eu/en',
        descriptionTr: 'Avrupa mesleki eğitim ve çıraklık politikalarının temel araştırma ajansı.',
        descriptionEn: 'European Centre for the Development of Vocational Training.',
        badge: 'EU Agency',
      },
      {
        id: 'cedefop-policies',
        titleTr: 'CEDEFOP – Mesleki Eğitim Politikaları ve Sistemleri',
        titleEn: 'CEDEFOP – VET Policies and Systems',
        url: 'https://www.cedefop.europa.eu/en/themes/vet-policies-and-systems',
        descriptionTr: 'Üye ülkelerin mesleki eğitim reformları, ikili eğitim ve finansman modelleri.',
        descriptionEn: 'Country comparative reports on apprenticeship and VET structures.',
        badge: 'Policy',
      },
      {
        id: 'cedefop-qualifications',
        titleTr: 'CEDEFOP – Sınır Ötesi Yeterlilikler & Hareketlilik',
        titleEn: 'CEDEFOP – VET Qualifications Across Borders',
        url: 'https://www.cedefop.europa.eu/en/themes/vet-qualifications-across-borders',
        descriptionTr: 'Öğrenici hareketliliğinde mesleki diplomaların karşılıklı tanınması.',
        descriptionEn: 'Recognition of learning outcomes and qualification portability.',
        badge: 'Mobility',
      },
      {
        id: 'cedefop-publications',
        titleTr: 'CEDEFOP Yayınları ve Sektörel Raporlar',
        titleEn: 'CEDEFOP Publications and Reports',
        url: 'https://www.cedefop.europa.eu/en/publications',
        descriptionTr: 'Geleceğin becerileri, yeşil ve dijital dönüşüm VET etki analizleri.',
        descriptionEn: 'Future skills forecasts, green/digital transition reports.',
        badge: 'Reports',
      },
      {
        id: 'etf-main',
        titleTr: 'European Training Foundation (ETF)',
        titleEn: 'European Training Foundation',
        url: 'https://www.etf.europa.eu/en',
        descriptionTr: 'AB komşuluk ülkeleri ve aday ülkeler için mesleki beceri geliştirme vakfı.',
        descriptionEn: 'EU agency supporting education and skills development in partner countries.',
        badge: 'ETF',
      },
      {
        id: 'etf-resources',
        titleTr: 'ETF Yayınları ve Kurumsal Kaynaklar',
        titleEn: 'ETF Publications and Resources',
        url: 'https://www.etf.europa.eu/en/publications-and-resources',
        descriptionTr: 'Beceri açığı, işgücü piyasası analizleri ve yönetişim raporları.',
        descriptionEn: 'Country reviews, governance and policy briefs.',
        badge: 'Resources',
      },
      {
        id: 'epale',
        titleTr: 'EPALE – Elektronik Yetişkin Eğitimi Platformu',
        titleEn: 'EPALE – European Adult Learning Platform',
        url: 'https://epale.ec.europa.eu/en',
        descriptionTr: 'Mesleki eğitim eğiticileri, hayat boyu öğrenme ve ortak bulma ağı.',
        descriptionEn: 'Community of adult educators, VET teachers and project partners.',
        badge: 'EPALE',
      },
    ],
  },
  {
    id: 'quality-assurance',
    icon: '🛡️',
    titleTr: 'Kalite Güvencesi (EQAVET)',
    titleEn: 'Quality Assurance (EQAVET)',
    descriptionTr: 'Avrupa Mesleki Eğitim Kalite Güvencesi Referans Çerçevesi döngüsü ve kılavuzları.',
    descriptionEn: 'European Quality Assurance in VET reference framework cycle, tools and library.',
    items: [
      {
        id: 'eqavet-main',
        titleTr: 'EQAVET – Avrupa Mesleki Eğitimde Kalite Güvencesi',
        titleEn: 'EQAVET – European Quality Assurance in VET',
        url: 'https://employment-social-affairs.ec.europa.eu/policies-and-activities/skills-and-qualifications/working-together/eqavet-european-quality-assurance-vocational-education-and-training_en',
        descriptionTr: 'Mesleki eğitimin etkililiğini ölçen resmi Avrupa referans çerçevesi.',
        descriptionEn: 'EU reference framework for quality assurance in vocational education.',
        badge: 'Framework',
      },
      {
        id: 'eqavet-cycle',
        titleTr: 'EQAVET Kalite Güvencesi Döngüsü (Plan-Do-Check-Act)',
        titleEn: 'EQAVET Quality Assurance Cycle',
        url: 'https://employment-social-affairs.ec.europa.eu/policies-and-activities/skills-and-qualifications/working-together/eqavet-european-quality-assurance-vocational-education-and-training/about-eqavet/eqavet-quality-assurance-cycle_en',
        descriptionTr: 'Planlama, uygulama, değerlendirme ve gözden geçirme adımları.',
        descriptionEn: 'Four-stage PDCA quality cycle methodology for institutions.',
        badge: 'Cycle',
      },
      {
        id: 'eqavet-provider',
        titleTr: 'Okul ve Kurum Düzeyinde EQAVET Standartları',
        titleEn: 'EQAVET at Provider Level',
        url: 'https://employment-social-affairs.ec.europa.eu/policies-and-activities/skills-and-qualifications/working-together/eqavet-european-quality-assurance-vocational-education-and-training/about-eqavet/eqavet-vet-provider-level_en',
        descriptionTr: 'Meslek liseleri için iç kalite değerlendirmesi ve geri bildirim sistemleri.',
        descriptionEn: 'Practical self-assessment and feedback mechanisms for schools.',
        badge: 'Provider',
      },
      {
        id: 'eqavet-library',
        titleTr: 'EQAVET Sanal Kütüphanesi & Araç Seti',
        titleEn: 'EQAVET Virtual Library',
        url: 'https://employment-social-affairs.ec.europa.eu/policies-and-activities/skills-and-qualifications/working-together/eqavet-european-quality-assurance-vocational-education-and-training/virtual-library_en',
        descriptionTr: 'Kalite göstergeleri kılavuzu, vaka analizleri ve değerlendirme araçları.',
        descriptionEn: 'Indicators handbook, case studies and peer-review guidelines.',
        badge: 'Virtual Library',
      },
    ],
  },
  {
    id: 'project-examples',
    icon: '💡',
    titleTr: 'Proje Örnekleri ve İyi Uygulamalar',
    titleEn: 'Project Examples & Results',
    descriptionTr: 'Başarılı Erasmus+ hareketlilik projeleri, yaygınlaştırma ve emsal örnek veri tabanı.',
    descriptionEn: 'Completed Erasmus+ mobility project archives, good practice examples and outcomes.',
    items: [
      {
        id: 'proj-results',
        titleTr: 'Erasmus+ Proje Çıktıları & Örnek Projeler',
        titleEn: 'Erasmus+ Project Results',
        url: 'https://erasmus-plus.ec.europa.eu/projects',
        descriptionTr: 'Ülke, konu ve sektör bazında filtrelenebilir resmi proje arşivi.',
        descriptionEn: 'Official searchable database of all EU funded Erasmus+ projects.',
        badge: 'Results',
      },
      {
        id: 'proj-results-about',
        titleTr: 'Proje Sonuçları Platformunun Amacı & Kullanımı',
        titleEn: 'About the Project Results Platform',
        url: 'https://erasmus-plus.ec.europa.eu/what-is-the-purpose-of-the-erasmus-project-results-platform',
        descriptionTr: 'Platformun işlevi, hibe yararlanıcılarının yükümlülükleri ve etki ölçümü.',
        descriptionEn: 'Dissemination rules, beneficiary publishing duties and transparency.',
        badge: 'Info',
      },
      {
        id: 'proj-results-faq',
        titleTr: 'Proje Sonuçları Platformu Sık Sorulan Sorular (SSS)',
        titleEn: 'Project Results Platform FAQ',
        url: 'https://erasmus-plus.ec.europa.eu/projects/frequently-asked-questions',
        descriptionTr: 'Nihai raporlama, çıktı yükleme ve kamuya açılma süreçleri kılavuzu.',
        descriptionEn: 'Frequently asked questions regarding reporting and publishing.',
        badge: 'FAQ',
      },
    ],
  },
  {
    id: 'turkiye-vet',
    icon: '🇹🇷',
    titleTr: 'Türkiye Mesleki Eğitim ve Sektörel Kaynaklar',
    titleEn: 'Türkiye VET and Industry Resources',
    descriptionTr: 'MEB Mesleki Eğitim Genel Müdürlüğü, Mesleki Yeterlilik Kurumu, İŞKUR, TOBB ve OSBÜK.',
    descriptionEn: 'Ministry of National Education VET, VQA (MYK), İŞKUR, TOBB and OSBÜK industry networks.',
    items: [
      {
        id: 'mtegm',
        titleTr: 'MEB Mesleki ve Teknik Eğitim Genel Müdürlüğü (MTEGM)',
        titleEn: 'Ministry of National Education – VET (MTEGM)',
        url: 'https://mtegm.meb.gov.tr/',
        descriptionTr: 'Türkiye genelindeki MTAL, ÇPAL, MESEM müfredatları ve sektör işbirlikleri.',
        descriptionEn: 'Turkish official VET curriculum, school directories and sector protocols.',
        badge: 'MEB',
      },
      {
        id: 'myk',
        titleTr: 'Mesleki Yeterlilik Kurumu (MYK)',
        titleEn: 'Vocational Qualifications Authority (MYK)',
        url: 'https://www.myk.gov.tr/',
        descriptionTr: 'Ulusal meslek standartları, Europass Türkiye ve sınav belgelendirme merkezi.',
        descriptionEn: 'National occupational standards and Europass National Center.',
        badge: 'MYK',
      },
      {
        id: 'iskur',
        titleTr: 'Türkiye İş Kurumu (İŞKUR)',
        titleEn: 'Turkish Employment Agency (İŞKUR)',
        url: 'https://www.iskur.gov.tr/',
        descriptionTr: 'İşgücü piyasası talep araştırmaları, staj programları ve mesleki eğitim kursları.',
        descriptionEn: 'Labor market demand analyses, internships and employment programs.',
        badge: 'İŞKUR',
      },
      {
        id: 'tobb',
        titleTr: 'Türkiye Odalar ve Borsalar Birliği (TOBB)',
        titleEn: 'Union of Chambers and Commodity Exchanges of Türkiye (TOBB)',
        url: 'https://www.tobb.org.tr/',
        descriptionTr: '81 il ticaret ve sanayi odaları, mesleki eğitim protokolleri ve özel sektör ağı.',
        descriptionEn: 'National umbrella organization of trade and industry chambers.',
        badge: 'TOBB',
      },
      {
        id: 'osbuk',
        titleTr: 'Organize Sanayi Bölgeleri Üst Kuruluşu (OSBÜK)',
        titleEn: 'Supreme Organisation of Organised Industrial Zones (OSBÜK)',
        url: 'https://www.osbuk.org/',
        descriptionTr: 'Sanayi bölgeleri içindeki meslek liseleri, staj kotaları ve teknik altyapı.',
        descriptionEn: 'National association of organized industrial zones and technical centers.',
        badge: 'OSBÜK',
        sectors: ['VET'],
      },
    ],
  },
  {
    id: 'school-education-ka122',
    icon: '🏫',
    titleTr: 'Okul Eğitimi Belgeleri (KA121 / KA122-SCH)',
    titleEn: 'School Education Documents (KA121 / KA122-SCH)',
    descriptionTr: 'Okul eğitimi akreditasyonu, kısa dönemli öğrenci/öğretmen hareketliliği, öğrenme anlaşmaları ve 18 yaş altı çocuk koruma rehberleri.',
    descriptionEn: 'School education accreditation, short-term pupil/staff mobility, learning agreements and minor safeguarding guidelines.',
    sectors: ['SCH'],
    items: [
      {
        id: 'ka122-sch-guide',
        titleTr: 'KA122-SCH Kısa Dönemli Okul Eğitimi Hareketliliği Rehberi',
        titleEn: 'KA122-SCH Short-Term School Education Mobility Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/mobility-school',
        descriptionTr: 'Öğrenci grup hareketliliği, kısa/uzun dönem bireysel öğrenci hareketliliği, kurs ve işbaşı gözlem kuralları.',
        descriptionEn: 'Official eligibility rules for group/individual pupil mobility, staff courses and job shadowing.',
        badge: 'KA122-SCH',
        sectors: ['SCH'],
        actionCodes: ['KA122-SCH'],
        docKeys: ['SCH_LEARNING_AGREEMENT'],
      },
      {
        id: 'ka120-sch-accreditation',
        titleTr: 'KA120 / KA121-SCH Okul Eğitimi Erasmus Akreditasyonu Rehberi',
        titleEn: 'KA120 / KA121-SCH School Education Accreditation Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/erasmus-accreditations',
        descriptionTr: 'Okullar için çok yıllı Erasmus Planı ve yıllık KA121-SCH bütçe tahsisatı standartları.',
        descriptionEn: 'Multi-annual Erasmus Plan and annual KA121-SCH budget allocation framework for schools.',
        badge: 'KA121-SCH',
        sectors: ['SCH'],
        actionCodes: ['KA121-SCH'],
        docKeys: ['KA120_SCH_ACCREDITATION_CERT'],
      },
      {
        id: 'sch-safeguarding-consent',
        titleTr: '18 Yaş Altı Öğrenci Koruma, Refakatçi Öğretmen ve Veli Onayı İlkeleri',
        titleEn: 'Minor Pupil Safeguarding, Accompanying Teachers & Parental Consent Standards',
        url: 'https://erasmus-plus.ec.europa.eu/resources-and-tools/documents-and-guidelines/erasmus-quality-standards-mobility-projects-vet-adults-schools',
        descriptionTr: 'Reşit olmayan okul öğrencilerinin yurt dışı güvenliği, konaklama denetimi ve veli muvafakatnamesi standartları.',
        descriptionEn: 'Erasmus Quality Standards covering safety, supervision and parental consent for minor pupils abroad.',
        badge: 'Safeguarding',
        badgeTr: 'Çocuk Koruma',
        badgeEn: 'Safeguarding',
        sectors: ['SCH'],
        actionCodes: ['KA121-SCH', 'KA122-SCH'],
        docKeys: ['SCH_PARENTAL_SAFEGUARDING'],
      },
      {
        id: 'sch-etwinning-esep-recognition',
        titleTr: 'ESEP & eTwinning Okul Hareketliliği Tanınma ve Çıktı Araçları',
        titleEn: 'ESEP & eTwinning School Mobility Recognition & Output Tools',
        url: 'https://school-education.ec.europa.eu/en/etwinning',
        descriptionTr: 'Okul hareketliliklerinde eTwinning entegrasyonu, katılım sertifikası ve Europass belgelendirmesi.',
        descriptionEn: 'Integration of eTwinning, certificates of attendance and Europass recognition for schools.',
        badge: 'eTwinning',
        sectors: ['SCH'],
        actionCodes: ['KA121-SCH', 'KA122-SCH'],
        docKeys: ['SCH_CERTIFICATE_ATTENDANCE'],
      },
    ],
  },
  {
    id: 'adult-education-ka122',
    icon: '📚',
    titleTr: 'Yetişkin Eğitimi ve EPALE Belgeleri (KA121 / KA122-ADU)',
    titleEn: 'Adult Education & EPALE Documents (KA121 / KA122-ADU)',
    descriptionTr: 'Yetişkin eğitimi kurumları için kapsayıcılık, temel beceriler, EPALE yaygınlaştırma ve akreditasyon şablonları.',
    descriptionEn: 'Inclusion, basic skills, EPALE dissemination and accreditation guides for adult education providers.',
    sectors: ['ADU'],
    items: [
      {
        id: 'ka122-adu-guide',
        titleTr: 'KA122-ADU Kısa Dönemli Yetişkin Eğitimi Hareketliliği Rehberi',
        titleEn: 'KA122-ADU Short-Term Adult Education Mobility Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/mobility-adult',
        descriptionTr: 'Yetişkin öğrenici grup/bireysel hareketliliği, eğitici kursları ve işbaşı gözlem resmi kuralları.',
        descriptionEn: 'Official rules for adult learner mobility, staff courses and job shadowing.',
        badge: 'KA122-ADU',
        sectors: ['ADU'],
        actionCodes: ['KA122-ADU'],
        docKeys: ['ADU_LEARNING_AGREEMENT'],
      },
      {
        id: 'ka120-adu-accreditation',
        titleTr: 'KA120 / KA121-ADU Yetişkin Eğitimi Akreditasyonu Rehberi',
        titleEn: 'KA120 / KA121-ADU Adult Education Accreditation Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/erasmus-accreditations',
        descriptionTr: 'Halk eğitimi merkezleri, dernekler ve yetişkin eğitimi sağlayıcıları için akreditasyon standartları.',
        descriptionEn: 'Accreditation standards for lifelong learning centres and adult education organisations.',
        badge: 'KA121-ADU',
        sectors: ['ADU'],
        actionCodes: ['KA121-ADU'],
        docKeys: ['KA120_ADU_ACCREDITATION_CERT'],
      },
      {
        id: 'epale-platform',
        titleTr: 'EPALE — Avrupa Yetişkin Öğrenimi Elektronik Platformu',
        titleEn: 'EPALE — Electronic Platform for Adult Learning in Europe',
        url: 'https://epale.ec.europa.eu/',
        descriptionTr: 'Yetişkin eğitimi proje çıktılarının paylaşımı, ortak arama ve yaygın öğrenme topluluğu.',
        descriptionEn: 'Official European platform for adult learning dissemination, partner search and open resources.',
        badge: 'EPALE',
        sectors: ['ADU'],
        actionCodes: ['KA121-ADU', 'KA122-ADU'],
        docKeys: ['ADU_EPALE_RECOGNITION'],
      },
      {
        id: 'adu-inclusion-basic-skills',
        titleTr: 'Yetişkin Öğrenici Kapsayıcılık ve Temel Beceriler Gerekçe Kılavuzu',
        titleEn: 'Adult Learner Inclusion & Basic Skills Implementation Guidelines',
        url: 'https://erasmus-plus.ec.europa.eu/document/implementation-guidelines-erasmus-and-european-solidarity-corps-inclusion-and-diversity-strategy',
        descriptionTr: 'Fırsatları kısıtlı ve düşük temel becerili yetişkin öğreniciler için kapsayıcılık desteği standartları.',
        descriptionEn: 'Official inclusion and diversity strategy guidelines for adult learners with fewer opportunities.',
        badge: 'Inclusion',
        badgeTr: 'Kapsayıcılık',
        badgeEn: 'Inclusion',
        sectors: ['ADU'],
        actionCodes: ['KA121-ADU', 'KA122-ADU'],
        docKeys: ['ADU_INCLUSION_BASIC_SKILLS_PLAN'],
      },
    ],
  },
  {
    id: 'youth-ka151-154',
    icon: '🌍',
    titleTr: 'Gençlik Programları & Youthpass (KA151 / KA152 / KA153 / KA154-YOU)',
    titleEn: 'Youth Programmes & Youthpass (KA151 / KA152 / KA153 / KA154-YOU)',
    descriptionTr: 'Youthpass 8 Anahtar Yetkinlik sertifikası, APV Ön Hazırlık Ziyareti, Gençlik Değişimi, Gençlik Çalışanları ve KA154 Katılım Beyannamesi kaynakları.',
    descriptionEn: 'Youthpass 8 Key Competences, APV planning forms, Youth Exchanges, Youth Workers and KA154 Youth Participation resources.',
    sectors: ['YOU'],
    items: [
      {
        id: 'youthpass-official',
        titleTr: 'Youthpass Resmi Platformu & 8 Anahtar Yetkinlik Sertifikası',
        titleEn: 'Official Youthpass Platform & 8 Key Competences Certificate',
        url: 'https://www.youthpass.eu/',
        descriptionTr: 'KA151, KA152, KA153 ve KA154 gençlik projelerinde yaygın öğrenme çıktılarının resmi AB belgelendirmesi.',
        descriptionEn: 'Official European recognition tool for non-formal learning across KA151–KA154 youth actions.',
        badge: 'Youthpass',
        sectors: ['YOU'],
        actionCodes: ['KA151-YOU', 'KA152-YOU', 'KA153-YOU', 'KA154-YOU'],
        docKeys: ['YOUTHPASS_CERTIFICATE'],
      },
      {
        id: 'ka150-151-youth-accreditation',
        titleTr: 'KA150 / KA151-YOU Gençlik Akreditasyonu ve Gençlik Kalite Standartları',
        titleEn: 'KA150 / KA151-YOU Youth Accreditation & Erasmus Youth Quality Standards',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/accreditation-youth',
        descriptionTr: 'Akredite gençlik kuruluşları için yıllık KA151-YOU hibe kuralları ve kalite ilkeleri.',
        descriptionEn: 'Official accreditation and annual grant standards for KA150/KA151-YOU youth organisations.',
        badge: 'KA151-YOU',
        sectors: ['YOU'],
        actionCodes: ['KA151-YOU'],
        docKeys: ['KA150_YOU_ACCREDITATION_CERT'],
      },
      {
        id: 'ka152-youth-exchanges-apv',
        titleTr: 'KA152-YOU Gençlik Değişimleri, Günlük Program ve APV Form Kılavuzu',
        titleEn: 'KA152-YOU Youth Exchanges, Daily Timetable & APV Form Guide',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/youth-exchanges',
        descriptionTr: '13–30 yaş gençlik değişimleri (5–21 gün, 16–60 kişi), 18+ grup lideri ve Ön Hazırlık Ziyareti (APV) kuralları.',
        descriptionEn: 'Official guide for Youth Exchanges (ages 13–30, 5–21 days, 16–60 pax), 18+ group leaders and APV.',
        badge: 'KA152 / APV',
        sectors: ['YOU'],
        actionCodes: ['KA152-YOU'],
        docKeys: ['KA152_DAILY_NONFORMAL_TIMETABLE', 'YOU_APV_PREPARATION_REPORT'],
      },
      {
        id: 'ka153-youth-workers-salto',
        titleTr: 'KA153-YOU Gençlik Çalışanları Hareketliliği & SALTO-YOUTH Eğitim Araç Seti',
        titleEn: 'KA153-YOU Mobility of Youth Workers & SALTO-YOUTH Toolbox',
        url: 'https://www.salto-youth.net/tools/toolbox/',
        descriptionTr: 'Eğitim kursu, seminer, PBA, çalışma ziyareti ve işbaşı gözlem (2–60 gün) için yaygın eğitim metodolojileri.',
        descriptionEn: 'Non-formal training curricula, facilitator tools and quality methods for KA153-YOU youth workers.',
        badge: 'KA153 / SALTO',
        sectors: ['YOU'],
        actionCodes: ['KA153-YOU'],
        docKeys: ['KA153_TRAINER_ACTIVITY_PLAN'],
      },
      {
        id: 'ka154-youth-participation-charter',
        titleTr: 'KA154-YOU Gençlik Katılımı Faaliyetleri & Katılım Beyannamesi Kaynak Havuzu',
        titleEn: 'KA154-YOU Youth Participation Activities & Participation Resource Pool',
        url: 'https://participationpool.eu/',
        descriptionTr: 'Ulusal ve Uluslararası KA154-YOU projeleri, karar alıcı diyaloğu, dijital istişare ve koçluk rehberi.',
        descriptionEn: 'SALTO Participation Resource Pool for KA154-YOU democratic dialogue, advocacy and coaching.',
        badge: 'KA154-YOU',
        sectors: ['YOU'],
        actionCodes: ['KA154-YOU'],
        docKeys: ['KA154_PARTICIPATION_DIALOGUE_PLAN', 'KA154_PHYSICAL_EVENT_LOGISTICS'],
      },
      {
        id: 'you-mandate-safeguarding',
        titleTr: 'Gençlik Projeleri Ortak Yetki Belgesi (Mandate Letter) ve 18 Yaş Altı Koruma',
        titleEn: 'Youth Partner Mandate Letters & Minor Participant Safeguarding Guide',
        url: 'https://erasmus-plus.ec.europa.eu/resources-and-tools/documents-and-guidelines',
        descriptionTr: 'Ortak kuruluş yetki mektubu (Mandate), PIF doğrulama ve 18 yaş altı gençler için veli onayı standartları.',
        descriptionEn: 'Official partner mandate templates and safeguarding requirements for youth under 18.',
        badge: 'Mandate & Safety',
        badgeTr: 'Yetki & Güvenlik',
        badgeEn: 'Mandate & Safety',
        sectors: ['YOU'],
        actionCodes: ['KA151-YOU', 'KA152-YOU', 'KA153-YOU', 'KA154-YOU'],
        docKeys: ['YOU_PARTNER_MANDATE_LETTERS', 'YOU_MINOR_SAFEGUARDING_CONSENT'],
      },
    ],
  },
  {
    id: 'higher-education-ka131',
    icon: '🎓',
    titleTr: 'Yükseköğretim, ECHE ve OLA Belgeleri (KA131-HED)',
    titleEn: 'Higher Education, ECHE & OLA Documents (KA131-HED)',
    descriptionTr: 'Üniversiteler için Yükseköğretim Erasmus Beyannamesi (ECHE), Online Learning Agreement (OLA), EWP ve Staj Tamamlama Belgesi.',
    descriptionEn: 'Erasmus Charter for Higher Education (ECHE), Online Learning Agreement (OLA), EWP and Traineeship Certificate guides.',
    sectors: ['HED'],
    items: [
      {
        id: 'hed-eche-charter',
        titleTr: 'Yükseköğretim Erasmus Beyannamesi (ECHE) Resmi Rehberi',
        titleEn: 'Erasmus Charter for Higher Education (ECHE) Official Guide',
        url: 'https://erasmus-plus.ec.europa.eu/resources-and-tools/erasmus-charter-for-higher-education',
        descriptionTr: 'KA131-HED yükseköğretim hareketliliği için zorunlu ECHE kalite ilkeleri ve Erasmus kodu standartları.',
        descriptionEn: 'Mandatory ECHE quality framework and Erasmus Code rules for KA131-HED institutions.',
        badge: 'ECHE',
        sectors: ['HED'],
        actionCodes: ['KA131-HED'],
        docKeys: ['HED_ECHE_CHARTER'],
      },
      {
        id: 'hed-ola-traineeships',
        titleTr: 'Online Learning Agreement (OLA) for Traineeships — Resmi Dijital Portal',
        titleEn: 'Online Learning Agreement (OLA) for Traineeships — Official Digital Portal',
        url: 'https://learning-agreement.eu/',
        descriptionTr: 'Before / During / After the Mobility bölümlerini içeren resmi dijital KA131-HED staj öğrenme anlaşması.',
        descriptionEn: 'Official European digital platform for Before / During / After Traineeship Learning Agreements.',
        badge: 'OLA',
        sectors: ['HED'],
        actionCodes: ['KA131-HED'],
        docKeys: ['HED_OLA_TRAINEESHIP'],
      },
      {
        id: 'hed-ewp-grant-ols',
        titleTr: 'Erasmus Without Paper (EWP), KA131 Hibe Sözleşmesi ve OLS Dil Desteği',
        titleEn: 'Erasmus Without Paper (EWP), KA131 Grant Agreement & OLS Support',
        url: 'https://erasmus-without-paper.eu/',
        descriptionTr: 'Üniversiteler arası dijital veri değişimi (EWP), öğrenci hibe sözleşmesi ve çevrimiçi dil desteği (OLS).',
        descriptionEn: 'Digital inter-institutional exchange (EWP), student grant agreements and OLS language support.',
        badge: 'EWP & OLS',
        sectors: ['HED'],
        actionCodes: ['KA131-HED'],
        docKeys: ['HED_GRANT_AGREEMENT_OLS'],
      },
      {
        id: 'hed-traineeship-certificate',
        titleTr: 'KA131-HED Staj Tamamlama Belgesi (Traineeship Certificate) & AKTS Tanınması',
        titleEn: 'KA131-HED Traineeship Certificate & ECTS / Diploma Supplement Recognition',
        url: 'https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-1/mobility-higher-education',
        descriptionTr: 'Staj sonrası ev sahibi işletme onayı, AKTS kredi transferi ve Diploma Eki kayıt rehberi.',
        descriptionEn: 'Post-mobility Traineeship Certificate, ECTS credit recognition and Diploma Supplement standards.',
        badge: 'Traineeship Cert',
        badgeTr: 'Staj Sertifikası',
        badgeEn: 'Traineeship Cert',
        sectors: ['HED'],
        actionCodes: ['KA131-HED'],
        docKeys: ['HED_TRAINEESHIP_CERTIFICATE'],
      },
    ],
  },
  {
    id: 'informational-programmes',
    icon: '🧭',
    titleTr: 'Diğer Erasmus+ Programları (Bilgilendirme Rehberleri)',
    titleEn: 'Other Erasmus+ Programmes (Informational Guides)',
    descriptionTr: 'Aktif eşleştirme akışı dışında tutulan KA171-HED, DiscoverEU (KA155), Spor (KA182), KA130-HED ve Sanal Değişimler için salt bilgilendirme sayfaları.',
    descriptionEn: 'Read-only informational guides for out-of-scope actions: KA171-HED, DiscoverEU (KA155), Sport (KA182), KA130-HED, and Virtual Exchanges.',
    items: INFORMATIONAL_PROGRAMMES.map((prog) => ({
      id: `info-${prog.slug}`,
      titleTr: prog.titleTr,
      titleEn: prog.titleEn,
      url: `/library/programmes/${prog.slug}`,
      descriptionTr: prog.subtitleTr,
      descriptionEn: prog.subtitleEn,
      badge: prog.code,
      badgeTr: `${prog.code} • Bilgi`,
      badgeEn: `${prog.code} • Info`,
    })),
  },
];

const DOC_KEY_FALLBACK_MAP: Record<string, { categoryId: string; itemId: string }> = {
  KA120_VET_ACCREDITATION_CERT: { categoryId: 'official-erasmus', itemId: 'ka120-vet' },
  KA122_VET_APPLICATION_FORM: { categoryId: 'official-erasmus', itemId: 'ka122-vet' },
  VET_LEARNING_AGREEMENT: { categoryId: 'mobility-tools', itemId: 'europass-templates' },
  VET_PARTICIPANT_GRANT_AGREEMENT: { categoryId: 'official-erasmus', itemId: 'prog-guide' },
  EUROPASS_MOBILITY_CERT: { categoryId: 'mobility-tools', itemId: 'europass-mobility' },
  ERASMUS_DECLARATION_ON_HONOUR: { categoryId: 'official-erasmus', itemId: 'prog-guide' },
};

const SECTOR_DEFAULT_CATEGORY: Record<SectorCode, string> = {
  VET: 'official-erasmus',
  SCH: 'school-education-ka122',
  ADU: 'adult-education-ka122',
  YOU: 'youth-ka151-154',
  HED: 'higher-education-ka131',
};

export function getTotalKnowledgeResourceCount(): number {
  return KNOWLEDGE_LIBRARY_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0);
}

/**
 * Returns official Knowledge Library templates matching a given Erasmus+ sector.
 */
export function getKnowledgeResourcesForSector(
  sector: SectorCode,
): Array<KnowledgeResourceItem & { categoryId: string }> {
  const results: Array<KnowledgeResourceItem & { categoryId: string }> = [];

  for (const cat of KNOWLEDGE_LIBRARY_CATEGORIES) {
    for (const item of cat.items) {
      const explicitSectors = item.sectors || cat.sectors;
      const isVetCoreFallback =
        sector === 'VET' &&
        !explicitSectors &&
        (cat.id === 'official-erasmus' ||
          cat.id === 'mobility-tools' ||
          cat.id === 'turkiye-vet');

      if (explicitSectors?.includes(sector) || isVetCoreFallback) {
        results.push({ ...item, categoryId: cat.id });
      }
    }
  }

  return results;
}

/**
 * Resolves a Decision Engine required document (`EligibilityRequiredDocument`)
 * to its matching official Knowledge Library item and deep-link route.
 */
export function resolveLibraryResourceForDocument(doc: EligibilityRequiredDocument): {
  categoryId: string;
  item: KnowledgeResourceItem | null;
  libraryHref: string;
  externalUrl: string | null;
} {
  for (const cat of KNOWLEDGE_LIBRARY_CATEGORIES) {
    for (const item of cat.items) {
      if (item.docKeys?.includes(doc.docKey)) {
        return {
          categoryId: cat.id,
          item,
          libraryHref: `/library?category=${encodeURIComponent(cat.id)}&q=${encodeURIComponent(item.badge || item.titleEn.split(' ')[0])}`,
          externalUrl: item.url,
        };
      }
    }
  }

  const mapped = DOC_KEY_FALLBACK_MAP[doc.docKey];
  if (mapped) {
    const cat = KNOWLEDGE_LIBRARY_CATEGORIES.find((c) => c.id === mapped.categoryId);
    const item = cat?.items.find((i) => i.id === mapped.itemId) || null;
    if (cat) {
      return {
        categoryId: cat.id,
        item,
        libraryHref: `/library?category=${encodeURIComponent(cat.id)}`,
        externalUrl: item?.url || null,
      };
    }
  }

  const fallbackCategoryId = SECTOR_DEFAULT_CATEGORY[doc.sectorCode] || 'official-erasmus';
  const fallbackCat = KNOWLEDGE_LIBRARY_CATEGORIES.find((c) => c.id === fallbackCategoryId);
  const firstItem = fallbackCat?.items[0] || null;
  return {
    categoryId: fallbackCategoryId,
    item: firstItem,
    libraryHref: `/library?category=${encodeURIComponent(fallbackCategoryId)}`,
    externalUrl: firstItem?.url || null,
  };
}
