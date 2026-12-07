/**
 * ErasmusMobility - Constants & Configuration
 * 
 * 4 Exact Designer Palettes:
 * - Palet 01: #FFCA41 (Sarı), #000000 (Siyah), #A6A6A6 (Gri)
 * - Palet 02: #E56438 (Turuncu), #302C4F (Koyu Lacivert), #C6C6C6 (Gri)
 * - Palet 03: #863C6D (Mürdüm), #FFE5BC (Açık Sarı/Şampanya), #E8E8E8 (Açık Gri)
 * - Palet 04 (Erasmus+ Logosu İlhamlı): #013399 (Erasmus Mavisi), #F4CB1D (Erasmus Sarısı), #E8E8E8 (Açık Gri)
 */

export interface ThemeConfig {
  id: 'theme-01' | 'theme-02' | 'theme-03' | 'theme-04';
  name: string;
  badge: string;
  primary: string;
  secondary: string;
  accent: string;
  description: string;
}

export const THEMES: Record<string, ThemeConfig> = {
  'theme-01': {
    id: 'theme-01',
    name: 'Palet 01: Gold & Black',
    badge: '#FFCA41 • #000000',
    primary: '#FFCA41',
    secondary: '#000000',
    accent: '#A6A6A6',
    description: 'Canlı Altın Sarısı (#FFCA41), Derin Siyah (#000000) ve Nötr Gri (#A6A6A6).',
  },
  'theme-02': {
    id: 'theme-02',
    name: 'Palet 02: Sunset Orange & Deep Navy',
    badge: '#E56438 • #302C4F',
    primary: '#E56438',
    secondary: '#302C4F',
    accent: '#C6C6C6',
    description: 'Canlı Turuncu (#E56438), Koyu Lacivert (#302C4F) ve Gri (#C6C6C6).',
  },
  'theme-03': {
    id: 'theme-03',
    name: 'Palet 03: Mürdüm & Şampanya Sarısı',
    badge: '#863C6D • #FFE5BC',
    primary: '#863C6D',
    secondary: '#FFE5BC',
    accent: '#E8E8E8',
    description: 'Zarif Mürdüm (#863C6D), Sıcak Açık Sarı (#FFE5BC) ve Açık Gri (#E8E8E8).',
  },
  'theme-04': {
    id: 'theme-04',
    name: 'Palet 04: Erasmus+ Mavisi & Sarısı',
    badge: '#013399 • #F4CB1D',
    primary: '#013399',
    secondary: '#F4CB1D',
    accent: '#E8E8E8',
    description: 'Resmi Erasmus+ logosundan ilham alan AB Mavisi (#013399), Erasmus Sarısı (#F4CB1D) ve Açık Gri (#E8E8E8).',
  },
};

export interface FontPreset {
  id: string;
  name: string;
  heading: string;
  body: string;
  cssHeading: string;
  cssBody: string;
}

export const FONT_PRESETS: Record<string, FontPreset> = {
  'font-inter': {
    id: 'font-inter',
    name: 'Inter & Plus Jakarta Sans',
    heading: 'Plus Jakarta Sans',
    body: 'Inter',
    cssHeading: "'Plus Jakarta Sans', 'Inter', sans-serif",
    cssBody: "'Inter', sans-serif",
  },
  'font-playfair': {
    id: 'font-playfair',
    name: 'Playfair Display & Source Sans',
    heading: 'Playfair Display',
    body: 'Source Sans 3',
    cssHeading: "'Playfair Display', serif",
    cssBody: "'Source Sans 3', sans-serif",
  },
  'font-montserrat': {
    id: 'font-montserrat',
    name: 'Montserrat & Open Sans',
    heading: 'Montserrat',
    body: 'Open Sans',
    cssHeading: "'Montserrat', sans-serif",
    cssBody: "'Open Sans', sans-serif",
  },
  'font-poppins': {
    id: 'font-poppins',
    name: 'Poppins & Roboto',
    heading: 'Poppins',
    body: 'Roboto',
    cssHeading: "'Poppins', sans-serif",
    cssBody: "'Roboto', sans-serif",
  },
  'font-merriweather': {
    id: 'font-merriweather',
    name: 'Merriweather & Lato',
    heading: 'Merriweather',
    body: 'Lato',
    cssHeading: "'Merriweather', serif",
    cssBody: "'Lato', sans-serif",
  },
};

export interface VetField {
  id: string;
  label: string;
  labelEn?: string;
  isced: string;
  name: string;
  esco: string;
  skills: string;
}

export const VET_FIELDS: Record<string, VetField> = {
  automation: {
    id: 'automation',
    label: 'Elektrik-Elektronik / Endüstriyel Otomasyon',
    labelEn: 'Electrical and Electronic Engineering / Industrial Automation',
    isced: '0714',
    name: 'Electronics and automation',
    esco: 'automation technician / mechatronics technician / industrial electrician',
    skills: 'PLC programlama; endüstriyel otomasyon; robotik; arıza tespiti; kontrol sistemleri; önleyici bakım',
  },
  software: {
    id: 'software',
    label: 'Bilişim / Yazılım Geliştirme',
    labelEn: 'Information Technologies / Software Development',
    isced: '0613',
    name: 'Software and applications development and analysis',
    esco: 'software developer / application programmer',
    skills: 'programlama; yazılım testi; sürüm kontrolü (Git); hata ayıklama; uygulama geliştirme; siber güvenlik farkındalığı',
  },
  network: {
    id: 'network',
    label: 'Bilişim / Ağ Sistemleri & Siber Güvenlik',
    labelEn: 'Information Technologies / Network Systems and Cybersecurity',
    isced: '0612',
    name: 'Database and network design and administration',
    esco: 'ICT network technician / network administrator',
    skills: 'ağ yapılandırması; siber güvenlik; ağ sorun giderme; sunucular; yönlendirme (routing); sistem yönetimi',
  },
  mechanics: {
    id: 'mechanics',
    label: 'Makine / CNC / Metal Teknolojisi',
    isced: '0715',
    name: 'Mechanics and metal trades',
    esco: 'CNC operator / machining technician / welder',
    skills: 'CNC tezgah kullanımı; CAD/CAM; talaşlı üretim; hassas ölçüm; kaynak teknikleri; önleyici bakım; İSG kuralları',
  },
  automotive: {
    id: 'automotive',
    label: 'Motorlu Araçlar / Otomotiv & Elektrikli Araçlar (EV)',
    isced: '0716',
    name: 'Motor vehicles, ships and aircraft',
    esco: 'motor vehicle technician / automotive mechatronics technician',
    skills: 'araç diyagnostiği; EV batarya ve güç sistemleri; periyodik bakım; elektrik devreleri; arıza tespiti',
  },
  energy: {
    id: 'energy',
    label: 'Elektrik / Yenilenebilir Enerji (Güneş & Rüzgar)',
    isced: '0713',
    name: 'Electricity and energy',
    esco: 'electrician / renewable energy technician / solar energy technician',
    skills: 'elektrik tesisatı; fotovoltaik (PV) güneş sistemleri; rüzgar enerjisi; elektrik güvenliği; şebeke bağlantısı',
  },
  construction: {
    id: 'construction',
    label: 'İnşaat / Yapı & Sürdürülebilir Mimari (BIM)',
    isced: '0732',
    name: 'Building and civil engineering',
    esco: 'construction technician / building electrician / construction craft worker',
    skills: 'teknik çizim; BIM modelleme; şantiye güvenliği; yapı malzemeleri; enerji verimli yapı teknikleri',
  },
  hospitality: {
    id: 'hospitality',
    label: 'Konaklama / Yiyecek-İçecek Hizmetleri & Mutfak',
    isced: '1013',
    name: 'Hotel, restaurants and catering',
    esco: 'cook / hotel receptionist / waiter / hospitality worker',
    skills: 'misafir ilişkileri; gıda hijyeni (HACCP); mutfak teknikleri; müşteri iletişimi; otel operasyonları',
  },
  tourism: {
    id: 'tourism',
    label: 'Turizm / Seyahat Hizmetleri & Rehberlik',
    isced: '1015',
    name: 'Travel, tourism and leisure',
    esco: 'travel consultant / tour guide / tourism information officer',
    skills: 'turizm operasyonu; destinasyon tanıtımı; dijital rezervasyon; kültürlerarası iletişim; yabancı dil kullanımı',
  },
  agriculture: {
    id: 'agriculture',
    label: 'Tarım / Akıllı Tarım & Hayvancılık',
    isced: '0811',
    name: 'Crop and livestock production',
    esco: 'agricultural technician / farm worker / precision agriculture operator',
    skills: 'bitkisel üretim; tarım makineleri; damla sulama; hassas tarım teknolojileri; toprak analizi; İSG',
  },
  health: {
    id: 'health',
    label: 'Sağlık Hizmetleri / Hasta & Yaşlı Bakımı',
    isced: '0913',
    name: 'Nursing and midwifery',
    esco: 'healthcare assistant / nursing associate',
    skills: 'hasta bakımı; hijyen ve sanitasyon; ilk yardım; iletişim ve empati; tıbbi dokümantasyon; dijital sağlık',
  },
  media: {
    id: 'media',
    label: 'Grafik / Medya & Görsel İletişim',
    isced: '0211',
    name: 'Audio-visual techniques and media production',
    esco: 'graphic designer / audiovisual technician / multimedia designer',
    skills: 'dijital tasarım; video prodüksiyonu; görsel düzenleme; çoklu ortam içerik üretimi; telif hakları',
  },
};

export interface Question {
  id: number;
  title: string;
  titleEn?: string;
  description: string;
  descriptionEn?: string;
}

export const ASSESSMENT_QUESTIONS: Question[] = [
  {
    id: 1,
    title: 'Mesleki Teknik Yetkinlik',
    titleEn: 'Technical and Occupational Competence',
    description: 'Mesleki alanımdaki temel araç, ekipman veya yazılımları güvenli ve doğru biçimde kullanabilirim.',
    descriptionEn: 'I can safely and accurately operate core tools, equipment, or software relevant to my vocational field.',
  },
  {
    id: 2,
    title: 'Problem Çözme ve Analiz',
    titleEn: 'Problem Solving and Troubleshooting',
    description: 'Mesleki bir arıza veya teknik problemi sistematik olarak analiz edip çözüm geliştirebilirim.',
    descriptionEn: 'I can systematically analyze vocational malfunctions or technical issues and formulate practical solutions.',
  },
  {
    id: 3,
    title: 'Dijital Beceriler & Araçlar',
    titleEn: 'Digital Skills & Vocational Tools',
    description: 'Mesleki görevlerimde dijital araçları, verileri ve çevrim içi platformları etkin biçimde kullanabilirim.',
    descriptionEn: 'I can effectively utilize digital tools, data, and online platforms in my professional vocational tasks.',
  },
  {
    id: 4,
    title: 'İSG (İş Sağlığı ve Güvenliği)',
    titleEn: 'Occupational Health and Safety (OHS)',
    description: 'İş sağlığı ve güvenliği standartlarını uygulayabilir, çalışma ortamındaki riskleri tanıyabilirim.',
    descriptionEn: 'I can strictly adhere to health and safety standards and identify potential workplace hazards.',
  },
  {
    id: 5,
    title: 'Yeşil Beceriler & Sürdürülebilirlik',
    titleEn: 'Green Skills & Sustainability',
    description: 'Kaynak verimliliği, atık azaltımı ve sürdürülebilir uygulamaları mesleki görevlerime yansıtabilirim.',
    descriptionEn: 'I can apply resource efficiency, waste reduction, and sustainable working practices to my tasks.',
  },
  {
    id: 6,
    title: 'İletişim ve Bilgi Aktarımı',
    titleEn: 'Communication & Knowledge Transfer',
    description: 'Teknik bilgiyi ekip arkadaşlarıma, öğrencilere veya mentora açık ve net biçimde aktarabilirim.',
    descriptionEn: 'I can convey technical information clearly and constructively to team members, learners, or mentors.',
  },
  {
    id: 7,
    title: 'Takım Çalışması & İşbirliği',
    titleEn: 'Teamwork & Collaboration',
    description: 'Farklı disiplinlerden veya kültürlerden ekiplerde sorumluluk alarak uyum içinde çalışabilirim.',
    descriptionEn: 'I can take responsibility and collaborate harmoniously within multidisciplinary or intercultural teams.',
  },
  {
    id: 8,
    title: 'Öğrenmeyi Öğrenme & Gelişim',
    titleEn: 'Learning to Learn & Professional Development',
    description: 'Yeni bir teknoloji veya yöntemi öğrenmek için hedef belirleyip kendi öğrenme sürecimi yönetebilirim.',
    descriptionEn: 'I can set goals and proactively manage my own learning process to master new technologies or methods.',
  },
  {
    id: 9,
    title: 'Mesleki Yabancı Dil (İngilizce)',
    titleEn: 'Vocational Foreign Language (English)',
    description: 'Alanıma ilişkin temel teknik terimleri ve işyeri içi mesleki iletişimi yürütebilirim.',
    descriptionEn: 'I can comprehend technical terminology in my field and conduct routine workplace communication.',
  },
  {
    id: 10,
    title: 'Kültürlerarası Uyum',
    titleEn: 'Intercultural Adaptation',
    description: 'Farklı ülkelerdeki çalışma, eğitim ve sosyal kültür ortamlarına hızla uyum sağlayabilirim.',
    descriptionEn: 'I can adapt swiftly to work, learning, and social cultural environments in different European countries.',
  },
  {
    id: 11,
    title: 'Öz Yönetim & Sorumluluk',
    titleEn: 'Self-Management & Responsibility',
    description: 'Yeni bir iş/öğrenme ortamında zamanı, görevleri ve bireysel sorumluluklarımı planlayabilirim.',
    descriptionEn: 'I can organize time, prioritize tasks, and fulfill individual responsibilities in a new work/learning setting.',
  },
  {
    id: 12,
    title: 'Avrupa Hareketliliği Hazırlığı',
    titleEn: 'European Mobility Readiness',
    description: 'Yurt dışı hareketlilik deneyimini kurumsal hedeflerim ve kişisel kariyer planımla ilişkilendirebilirim.',
    descriptionEn: 'I can connect the international mobility experience with my institutional goals and personal career progression.',
  },
];

export const HOST_METRIC_CONFIG = [
  { id: 'h1', label: 'Mesleki Alan Uyumu', labelTr: 'Mesleki Alan Uyumu', labelEn: 'Vocational Field Alignment', weight: 20, defaultVal: 80 },
  { id: 'h2', label: 'Öğrenme Kazanımları Kapasitesi', labelTr: 'Öğrenme Kazanımları Kapasitesi', labelEn: 'Learning Outcomes Capacity', weight: 15, defaultVal: 80 },
  { id: 'h3', label: 'Teknik ve Laboratuvar Altyapısı', labelTr: 'Teknik ve Laboratuvar Altyapısı', labelEn: 'Technical & Lab Infrastructure', weight: 10, defaultVal: 80 },
  { id: 'h4', label: 'Erasmus+ Proje Deneyimi', labelTr: 'Erasmus+ Proje Deneyimi', labelEn: 'Erasmus+ Project Experience', weight: 10, defaultVal: 60 },
  { id: 'h5', label: 'İngilizce / Çalışma Dili İletişimi', labelTr: 'İngilizce / Çalışma Dili İletişimi', labelEn: 'English / Working Language Communication', weight: 10, defaultVal: 70 },
  { id: 'h6', label: 'Öğrenici / Stajyer Kabul Kapasitesi', labelTr: 'Öğrenici / Stajyer Kabul Kapasitesi', labelEn: 'Learner / Trainee Hosting Capacity', weight: 10, defaultVal: 70 },
  { id: 'h7', label: 'Öğretmen İşbaşı Gözlem Kapasitesi', labelTr: 'Öğretmen İşbaşı Gözlem Kapasitesi', labelEn: 'Staff Job Shadowing Capacity', weight: 5, defaultVal: 70 },
  { id: 'h8', label: 'Mentor ve Eğitici Desteği', labelTr: 'Mentor ve Eğitici Desteği', labelEn: 'Mentorship & Trainer Support', weight: 10, defaultVal: 80 },
  { id: 'h9', label: 'İSG ve Güvenlik Standartları', labelTr: 'İSG ve Güvenlik Standartları', labelEn: 'OHS & Safety Standards', weight: 5, defaultVal: 80 },
  { id: 'h10', label: 'Uzun Dönemli İşbirliği İsteği', labelTr: 'Uzun Dönemli İşbirliği İsteği', labelEn: 'Long-Term Partnership Commitment', weight: 5, defaultVal: 70 },
] as const;

export const DECISION_WEIGHTS = [
  { label: 'Yetkinlik Açığı (Gap)', labelTr: 'Yetkinlik Açığı (Gap)', labelEn: 'Competence Gap', weight: '25%' },
  { label: 'Kurumsal İhtiyaç', labelTr: 'Kurumsal İhtiyaç', labelEn: 'Institutional Need', weight: '20%' },
  { label: 'ESCO Eşleşmesi', labelTr: 'ESCO Eşleşmesi', labelEn: 'ESCO Matching', weight: '15%' },
  { label: 'ISCED-F Uyumu', labelTr: 'ISCED-F Uyumu', labelEn: 'ISCED-F Alignment', weight: '10%' },
  { label: 'Ev Sahibi Kapasitesi', labelTr: 'Ev Sahibi Kapasitesi', labelEn: 'Host Capacity', weight: '15%' },
  { label: 'Dil Seviyesi', labelTr: 'Dil Seviyesi', labelEn: 'Language Proficiency', weight: '5%' },
  { label: 'Kapsayıcılık / İhtiyaç', labelTr: 'Kapsayıcılık / İhtiyaç', labelEn: 'Inclusion & Support', weight: '5%' },
  { label: 'Erasmus Planı Uyumu', labelTr: 'Erasmus Planı Uyumu', labelEn: 'Erasmus Plan Alignment', weight: '5%' },
];

export const QUALITY_CHECKLIST = [
  {
    area: 'Katılımcı Seçimi (Selection)',
    areaTr: 'Katılımcı Seçimi (Selection)',
    areaEn: 'Participant Selection',
    sending: '✓ Sorumlu & Sahip (Yararlanıcı)',
    sendingTr: '✓ Sorumlu & Sahip (Yararlanıcı)',
    sendingEn: '✓ Responsible & Owner (Beneficiary)',
    host: 'Girdi & Öneri',
    hostTr: 'Girdi & Öneri',
    hostEn: 'Input & Recommendations',
  },
  {
    area: 'Hazırlık (Dil, Pedagojik & Kültürel)',
    areaTr: 'Hazırlık (Dil, Pedagojik & Kültürel)',
    areaEn: 'Preparation (Language, Pedagogical & Intercultural)',
    sending: '✓ Birincil Sorumlu',
    sendingTr: '✓ Birincil Sorumlu',
    sendingEn: '✓ Primary Responsible',
    host: 'Destekleyici Materyal',
    hostTr: 'Destekleyici Materyal',
    hostEn: 'Supporting Materials',
  },
  {
    area: 'Öğrenme Programı & Müfredat',
    areaTr: 'Öğrenme Programı & Müfredat',
    areaEn: 'Learning Programme & Curriculum',
    sending: '✓ Ortak Onay',
    sendingTr: '✓ Ortak Onay',
    sendingEn: '✓ Joint Agreement',
    host: '✓ Uygulama Programı',
    hostTr: '✓ Uygulama Programı',
    hostEn: '✓ Practical Training Implementation',
  },
  {
    area: 'Öğrenme Kazanımları (Outcomes)',
    areaTr: 'Öğrenme Kazanımları (Outcomes)',
    areaEn: 'Learning Outcomes & Validation',
    sending: '✓ Tanımlama & Onay',
    sendingTr: '✓ Tanımlama & Onay',
    sendingEn: '✓ Definition & Verification',
    host: '✓ Pratik Uygulama',
    hostTr: '✓ Pratik Uygulama',
    hostEn: '✓ Workplace Practice',
  },
  {
    area: 'İşyeri Mentoru Ataması',
    areaTr: 'İşyeri Mentoru Ataması',
    areaEn: 'In-Company Mentor Assignment',
    sending: 'İletişim & Takip',
    sendingTr: 'İletişim & Takip',
    sendingEn: 'Communication & Monitoring',
    host: '✓ Doğrudan Atama',
    hostTr: '✓ Doğrudan Atama',
    hostEn: '✓ Direct Designation',
  },
  {
    area: 'İzleme & Değerlendirme',
    areaTr: 'İzleme & Değerlendirme',
    areaEn: 'Monitoring & Continuous Assessment',
    sending: '✓ Düzenli Raporlama',
    sendingTr: '✓ Düzenli Raporlama',
    sendingEn: '✓ Regular Reporting',
    host: '✓ Günlük Gözlem',
    hostTr: '✓ Günlük Gözlem',
    hostEn: '✓ Daily Workplace Tutoring',
  },
  {
    area: 'İSG & Acil Durum Protokolü',
    areaTr: 'İSG & Acil Durum Protokolü',
    areaEn: 'OHS & Emergency Protocol',
    sending: '✓ Sigorta & Bilgilendirme',
    sendingTr: '✓ Sigorta & Bilgilendirme',
    sendingEn: '✓ Insurance & Orientation',
    host: '✓ İşyeri Güvenliği',
    hostTr: '✓ İşyeri Güvenliği',
    hostEn: '✓ Workplace Safety & Equipment',
  },
  {
    area: 'Kazanımların Tanınması (Europass)',
    areaTr: 'Kazanımların Tanınması (Europass)',
    areaEn: 'Recognition of Learning (Europass Mobility)',
    sending: '✓ Belge Düzenleme',
    sendingTr: '✓ Belge Düzenleme',
    sendingEn: '✓ Issuing & Validation',
    host: 'Kanıt & İmza',
    hostTr: 'Kanıt & İmza',
    hostEn: 'Evidence Verification & Signature',
  },
  {
    area: 'Ulusal Ajans Raporlaması & Bütçe',
    areaTr: 'Ulusal Ajans Raporlaması & Bütçe',
    areaEn: 'National Agency Reporting & Budget',
    sending: '✓ Tek Sorumlu (Beneficiary)',
    sendingTr: '✓ Tek Sorumlu (Beneficiary)',
    sendingEn: '✓ Sole Responsible (Beneficiary)',
    host: '—',
    hostTr: '—',
    hostEn: '—',
  },
];

export const PARTNER_FUNNEL = [
  {
    step: '1',
    source: 'Erasmus+ Results Platform',
    query: 'Geçmiş KA121/KA122 VET projeleri + mesleki alan',
    queryTr: 'Geçmiş KA121/KA122 VET projeleri + mesleki alan',
    queryEn: 'Past KA121/KA122 VET projects + vocational field',
    output: '30–50 deneyimli kuruluş havuzu',
    outputTr: '30–50 deneyimli kuruluş havuzu',
    outputEn: '30–50 experienced host institution pool',
  },
  {
    step: '2',
    source: 'ESEP (European School Education Platform)',
    query: 'Aktif partner & ev sahibi arama ilanları',
    queryTr: 'Aktif partner & ev sahibi arama ilanları',
    queryEn: 'Active partner finding & host announcements',
    output: '15–20 potansiyel aday',
    outputTr: '15–20 potansiyel aday',
    outputEn: '15–20 prospective candidates',
  },
  {
    step: '3',
    source: 'SALTO Education & Training / TCA',
    query: 'İletişim seminerleri & uluslararası ağlar',
    queryTr: 'İletişim seminerleri & uluslararası ağlar',
    queryEn: 'Contact-making seminars & international networking',
    output: '5–10 doğrudan temas',
    outputTr: '5–10 doğrudan temas',
    outputEn: '5–10 direct partner contacts',
  },
  {
    step: '4',
    source: 'Kuruluş Web Sitesi & Doğrulama',
    query: 'Teknik kapasite, mentor varlığı, dil, İSG',
    queryTr: 'Teknik kapasite, mentor varlığı, dil, İSG',
    queryEn: 'Technical capacity, mentor availability, language, OHS',
    output: 'Kısa Liste (Shortlist)',
    outputTr: 'Kısa Liste (Shortlist)',
    outputEn: 'Verified Shortlist',
  },
  {
    step: '5',
    source: 'Mutabakat & Görev Dağılımı',
    query: 'Öğrenme programı ve kalite taahhüdü',
    queryTr: 'Öğrenme programı ve kalite taahhüdü',
    queryEn: 'Learning programme agreement & quality commitment',
    output: '1–2 kesinleşmiş Ev Sahibi',
    outputTr: '1–2 kesinleşmiş Ev Sahibi',
    outputEn: '1–2 confirmed Host Organisations',
  },
];

export interface OfficialActivityConfig {
  code: string;
  category: 'VET_LEARNER' | 'STAFF' | 'HOSTED' | 'PROJECT_TEAM';
  categoryLabelTr: string;
  categoryLabelEn: string;
  participantRoleTr: string;
  participantRoleEn: string;
  nameTr: string;
  nameEn: string;
  minDays: number;
  maxDays: number;
  ruleDescriptionTr: string;
  ruleDescriptionEn: string;
}

export const OFFICIAL_VET_ACTIVITIES: Record<string, OfficialActivityConfig> = {
  VET_SKILLS_COMPETITION: {
    code: 'VET_SKILLS_COMPETITION',
    category: 'VET_LEARNER',
    categoryLabelTr: 'VET Öğrenici Hareketliliği',
    categoryLabelEn: 'VET Learner Mobility',
    participantRoleTr: 'VET Öğrencisi',
    participantRoleEn: 'VET Learner',
    nameTr: 'Mesleki Beceri Yarışmasına Katılım (1–10 gün)',
    nameEn: 'Participation in VET skills competitions (1–10 days)',
    minDays: 1,
    maxDays: 10,
    ruleDescriptionTr: 'Mesleki eğitim öğrenicilerinin uluslararası beceri yarışmalarına katılımı (1–10 gün).',
    ruleDescriptionEn: 'Participation of VET learners in international skills competitions (1–10 days).',
  },
  VET_GROUP_MOBILITY: {
    code: 'VET_GROUP_MOBILITY',
    category: 'VET_LEARNER',
    categoryLabelTr: 'Mesleki Eğitim Öğrenici Hareketliliği',
    categoryLabelEn: 'Mobility of VET Learners',
    participantRoleTr: 'Mesleki Eğitim Öğrenicisi',
    participantRoleEn: 'VET Learner',
    nameTr: 'Mesleki Eğitim Öğrenicilerinin Grup Hareketliliği (2–30 gün)',
    nameEn: 'Group mobility of VET learners (2–30 days)',
    minDays: 2,
    maxDays: 30,
    ruleDescriptionTr: 'VET öğrenicilerinin ortak kurumdaki akranlarıyla birlikte grupça öğrenme faaliyeti (2–30 gün, en az 2 öğrenici).',
    ruleDescriptionEn: 'Group learning activity with peers at host institution (2–30 days, min 2 learners).',
  },
  VET_SHORT_TERM: {
    code: 'VET_SHORT_TERM',
    category: 'VET_LEARNER',
    categoryLabelTr: 'Mesleki Eğitim Öğrenici Hareketliliği',
    categoryLabelEn: 'Mobility of VET Learners',
    participantRoleTr: 'Mesleki Eğitim Öğrenicisi',
    participantRoleEn: 'VET Learner',
    nameTr: 'Mesleki Eğitim Öğrenicilerinin Kısa Dönemli Öğrenme Hareketliliği (10–89 gün)',
    nameEn: 'Short-term learning mobility of VET learners (10–89 days)',
    minDays: 10,
    maxDays: 89,
    ruleDescriptionTr: 'VET öğrenicilerinin ev sahibi işletmede veya mesleki okulda iş temelli stajı (10–89 gün).',
    ruleDescriptionEn: 'Work-based internship or vocational school learning (10–89 days).',
  },
  VET_LONG_TERM_PRO: {
    code: 'VET_LONG_TERM_PRO',
    category: 'VET_LEARNER',
    categoryLabelTr: 'Mesleki Eğitim Öğrenici Hareketliliği',
    categoryLabelEn: 'Mobility of VET Learners',
    participantRoleTr: 'Mesleki Eğitim Öğrenicisi',
    participantRoleEn: 'VET Learner (ErasmusPro)',
    nameTr: 'Mesleki Eğitim Öğrenicilerinin Uzun Dönemli Öğrenme Hareketliliği – ErasmusPro (90–365 gün)',
    nameEn: 'Long-term learning mobility of VET learners – ErasmusPro (90–365 days)',
    minDays: 90,
    maxDays: 365,
    ruleDescriptionTr: 'VET öğrenicileri ve yeni mezunlar için kapsamlı işbaşı staj (90–365 gün).',
    ruleDescriptionEn: 'Comprehensive long-term work-based placement (90–365 days).',
  },
  JOB_SHADOWING: {
    code: 'JOB_SHADOWING',
    category: 'STAFF',
    categoryLabelTr: 'Personel Hareketliliği',
    categoryLabelEn: 'Staff Mobility',
    participantRoleTr: 'Öğretmen / Eğitici / Personel Katılımcı',
    participantRoleEn: 'Staff Participant – Teacher or Trainer',
    nameTr: 'İşbaşı Gözlem (2–60 gün)',
    nameEn: 'Job shadowing (2–60 days)',
    minDays: 2,
    maxDays: 60,
    ruleDescriptionTr: 'Personelin ev sahibi işletmede veya okulda iyi uygulamaları ve süreçleri gözlemlemesi (2–60 gün).',
    ruleDescriptionEn: 'Observation of practices and processes at host partner (2–60 days).',
  },
  TEACHING_ASSIGNMENT: {
    code: 'TEACHING_ASSIGNMENT',
    category: 'STAFF',
    categoryLabelTr: 'Personel Hareketliliği',
    categoryLabelEn: 'Staff Mobility',
    participantRoleTr: 'Öğretmen / Eğitici / Personel Katılımcı',
    participantRoleEn: 'Staff Participant – Teacher or Trainer',
    nameTr: 'Öğretme veya Eğitim Verme Görevi (2–365 gün)',
    nameEn: 'Teaching or training assignments (2–365 days)',
    minDays: 2,
    maxDays: 365,
    ruleDescriptionTr: 'Eğitici veya personelin ortak kurumda ders verme ya da eğitim yürütme görevi (2–365 gün).',
    ruleDescriptionEn: 'Staff delivering teaching or training at a partner institution (2–365 days).',
  },
  STAFF_COURSE_TRAINING: {
    code: 'STAFF_COURSE_TRAINING',
    category: 'STAFF',
    categoryLabelTr: 'Personel Hareketliliği',
    categoryLabelEn: 'Staff Mobility',
    participantRoleTr: 'Öğretmen / Eğitici / Personel Katılımcı',
    participantRoleEn: 'Staff Participant – Teacher or Trainer',
    nameTr: 'Kurslar ve Eğitimler (2–10 gün)',
    nameEn: 'Courses and training (2–10 days)',
    minDays: 2,
    maxDays: 10,
    ruleDescriptionTr: 'Mesleki eğitim personelinin yapılandırılmış uzmanlık kurslarına katılımı (2–10 gün).',
    ruleDescriptionEn: 'Participation of VET staff in structured training courses (2–10 days).',
  },
  INVITED_EXPERT: {
    code: 'INVITED_EXPERT',
    category: 'HOSTED',
    categoryLabelTr: 'Kuruma Gelen Katılımcılar',
    categoryLabelEn: 'Hosted Participants',
    participantRoleTr: 'Davetli Uzman',
    participantRoleEn: 'Invited Expert',
    nameTr: 'Davetli Uzman (2–60 gün)',
    nameEn: 'Invited experts (2–60 days)',
    minDays: 2,
    maxDays: 60,
    ruleDescriptionTr: 'Yurt dışından okulunuza davet edilen sektör profesyonelleri veya eğitmenler (2–60 gün).',
    ruleDescriptionEn: 'Trainers or industry experts invited from abroad to your institution (2–60 days).',
  },
  HOSTING_TEACHERS: {
    code: 'HOSTING_TEACHERS',
    category: 'HOSTED',
    categoryLabelTr: 'Kuruma Gelen Katılımcılar',
    categoryLabelEn: 'Hosted Participants',
    participantRoleTr: 'Eğitimdeki Öğretmen / Eğitici',
    participantRoleEn: 'Hosted Teacher-in-Training',
    nameTr: 'Eğitimdeki Öğretmen ve Eğiticilere Ev Sahipliği Yapılması (10–365 gün)',
    nameEn: 'Hosting teachers and educators in training (10–365 days)',
    minDays: 10,
    maxDays: 365,
    ruleDescriptionTr: 'Yurt dışındaki öğretmenlik/eğitmenlik öğrencilerinin kurumunuzda staj yapması (10–365 gün).',
    ruleDescriptionEn: 'Hosting prospective teachers from abroad for placements at your school (10–365 days).',
  },
  PREPARATORY_VISIT: {
    code: 'PREPARATORY_VISIT',
    category: 'PROJECT_TEAM',
    categoryLabelTr: 'Proje Ekibi',
    categoryLabelEn: 'Project Team',
    participantRoleTr: 'Hazırlık Ziyareti Katılımcısı',
    participantRoleEn: 'Preparatory Visit Participant',
    nameTr: 'Hazırlık Ziyareti (Maks. 3 kişi)',
    nameEn: 'Preparatory visit (Max 3 persons)',
    minDays: 1,
    maxDays: 5,
    ruleDescriptionTr: 'Ev sahibi başına bir ziyaret; hareketlilik öncesi teknik ve idari mutabakat için en fazla 3 kişi.',
    ruleDescriptionEn: 'One visit per host institution; max 3 persons for pre-mobility preparation.',
  },
};

// ==============================================================================
// KA122-SCH (Okul Eğitimi Kısa Dönemli Projeler) Kuralları & Karar Matrisi
// ==============================================================================

export type SchoolEducationLevel =
  | 'PRESCHOOL'
  | 'PRIMARY'
  | 'LOWER_SECONDARY'
  | 'UPPER_SECONDARY_GENERAL'
  | 'SPECIAL_EDUCATION';

export type Ka122SchActivityTypeCode =
  | 'JOB_SHADOWING'
  | 'STAFF_COURSES'
  | 'TEACHING_ASSIGNMENT'
  | 'SCHOOL_GROUP_MOBILITY'
  | 'SHORT_TERM_PUPIL_MOBILITY'
  | 'LONG_TERM_PUPIL_MOBILITY';

export interface SchoolEducationLevelConfig {
  id: SchoolEducationLevel;
  labelTr: string;
  labelEn: string;
  iscedLevel: string;
  typicalAgeRange: string;
  recommendedMaxPupilsPerTeacher: number;
}

export const SCHOOL_EDUCATION_LEVELS: Record<SchoolEducationLevel, SchoolEducationLevelConfig> = {
  PRESCHOOL: {
    id: 'PRESCHOOL',
    labelTr: 'Okul Öncesi / Anaokulu',
    labelEn: 'Early Childhood Education and Care (Preschool)',
    iscedLevel: '0',
    typicalAgeRange: '3-6',
    recommendedMaxPupilsPerTeacher: 5,
  },
  PRIMARY: {
    id: 'PRIMARY',
    labelTr: 'İlkokul',
    labelEn: 'Primary School',
    iscedLevel: '1',
    typicalAgeRange: '6-10',
    recommendedMaxPupilsPerTeacher: 6,
  },
  LOWER_SECONDARY: {
    id: 'LOWER_SECONDARY',
    labelTr: 'Ortaokul',
    labelEn: 'Lower Secondary School',
    iscedLevel: '2',
    typicalAgeRange: '10-14',
    recommendedMaxPupilsPerTeacher: 8,
  },
  UPPER_SECONDARY_GENERAL: {
    id: 'UPPER_SECONDARY_GENERAL',
    labelTr: 'Genel Lise (Anadolu / Fen / Sosyal Bilimler Lisesi)',
    labelEn: 'Upper Secondary General Education School',
    iscedLevel: '3',
    typicalAgeRange: '14-18',
    recommendedMaxPupilsPerTeacher: 10,
  },
  SPECIAL_EDUCATION: {
    id: 'SPECIAL_EDUCATION',
    labelTr: 'Özel Eğitim Okulu / Kurumu',
    labelEn: 'Special Needs Education School',
    iscedLevel: '0-3',
    typicalAgeRange: '3-18',
    recommendedMaxPupilsPerTeacher: 4,
  },
};

export const KA122_SCH_RULES = {
  grantWindowYears: 5,
  maxPastGrantsIn5Years: 3,
  minProjectDurationMonths: 6,
  maxProjectDurationMonths: 18,
  maxTotalParticipants: 30,
  staffCourseFeeDailyEur: 80,
  staffCourseFeeCapDaysPerParticipant: 10,
  staffCourseFeeMaxPerParticipantEur: 800,
  staffCourseFeeProjectWarningDays: 20,
  minGroupMobilityPupils: 2,
} as const;

export interface OfficialSchActivityConfig {
  code: Ka122SchActivityTypeCode;
  category: 'SCH_STAFF' | 'SCH_PUPIL';
  categoryLabelTr: string;
  categoryLabelEn: string;
  participantRoleTr: string;
  participantRoleEn: string;
  nameTr: string;
  nameEn: string;
  minDays: number;
  maxDays: number;
  minParticipants: number;
  isPupilActivity: boolean;
  requiresParentalConsent: boolean;
  requiresAccompanyingTeacher: boolean;
  requiresSafetyAccommodationPlan: boolean;
  dailyCourseFeeEur?: number;
  maxFundedCourseFeeDays?: number;
  projectCourseFeeWarningDays?: number;
  budgetWarningTr?: string;
  budgetWarningEn?: string;
  ruleDescriptionTr: string;
  ruleDescriptionEn: string;
}

export const OFFICIAL_SCH_ACTIVITIES: Record<Ka122SchActivityTypeCode, OfficialSchActivityConfig> = {
  JOB_SHADOWING: {
    code: 'JOB_SHADOWING',
    category: 'SCH_STAFF',
    categoryLabelTr: 'Okul Personeli Hareketliliği',
    categoryLabelEn: 'School Staff Mobility',
    participantRoleTr: 'Öğretmen / Okul Yöneticisi / Rehber Öğretmen',
    participantRoleEn: 'Teacher / School Leader / School Staff',
    nameTr: 'Personel İşbaşı Gözlem — Job Shadowing (2–60 gün)',
    nameEn: 'Staff Job Shadowing (2–60 days)',
    minDays: 2,
    maxDays: 60,
    minParticipants: 1,
    isPupilActivity: false,
    requiresParentalConsent: false,
    requiresAccompanyingTeacher: false,
    requiresSafetyAccommodationPlan: false,
    ruleDescriptionTr: 'Öğretmen ve okul personelinin ortak bir Avrupa okulunda veya kurumunda ders ve yönetim uygulamalarını gözlemlemesi (2–60 gün).',
    ruleDescriptionEn: 'Teachers and school staff observing teaching and management practices at a partner school or relevant organisation abroad (2–60 days).',
  },
  STAFF_COURSES: {
    code: 'STAFF_COURSES',
    category: 'SCH_STAFF',
    categoryLabelTr: 'Okul Personeli Hareketliliği',
    categoryLabelEn: 'School Staff Mobility',
    participantRoleTr: 'Öğretmen / Okul Yöneticisi / Pedagojik Personel',
    participantRoleEn: 'Teacher / School Leader / Pedagogical Staff',
    nameTr: 'Personel Kursları ve Eğitimler (2–30 gün)',
    nameEn: 'Staff Courses and Training (2–30 days)',
    minDays: 2,
    maxDays: 30,
    minParticipants: 1,
    isPupilActivity: false,
    requiresParentalConsent: false,
    requiresAccompanyingTeacher: false,
    requiresSafetyAccommodationPlan: false,
    dailyCourseFeeEur: KA122_SCH_RULES.staffCourseFeeDailyEur,
    maxFundedCourseFeeDays: KA122_SCH_RULES.staffCourseFeeCapDaysPerParticipant,
    projectCourseFeeWarningDays: KA122_SCH_RULES.staffCourseFeeProjectWarningDays,
    budgetWarningTr: 'Kurs harcı desteği katılımcı başına günlük 80 EUR ve en fazla 10 gün (800 EUR) ile sınırlıdır; proje toplamı 20 kurs gününü aştığında bütçe tavanı uyarısı uygulanır.',
    budgetWarningEn: 'Course fee support is capped at 80 EUR/day for up to 10 days (800 EUR) per participant; a budget cap warning applies when total project course days exceed 20.',
    ruleDescriptionTr: 'Öğretmen ve okul personelinin yapılandırılmış mesleki gelişim kurslarına katılımı (2–30 gün; kurs harcı desteği maks. 10 gün).',
    ruleDescriptionEn: 'Structured professional development courses for teachers and school staff (2–30 days; course fee grant capped at 10 days).',
  },
  TEACHING_ASSIGNMENT: {
    code: 'TEACHING_ASSIGNMENT',
    category: 'SCH_STAFF',
    categoryLabelTr: 'Okul Personeli Hareketliliği',
    categoryLabelEn: 'School Staff Mobility',
    participantRoleTr: 'Öğretmen / Eğitim Uzmanı',
    participantRoleEn: 'Teacher / Educational Specialist',
    nameTr: 'Öğretmenlik Görevlendirmesi (2–365 gün)',
    nameEn: 'Teaching Assignments (2–365 days)',
    minDays: 2,
    maxDays: 365,
    minParticipants: 1,
    isPupilActivity: false,
    requiresParentalConsent: false,
    requiresAccompanyingTeacher: false,
    requiresSafetyAccommodationPlan: false,
    ruleDescriptionTr: 'Okul öğretmenlerinin yurt dışındaki ortak bir okulda belirli süreyle ders vermesi veya eğitim yürütmesi (2–365 gün).',
    ruleDescriptionEn: 'School teachers delivering teaching or pedagogical activities at a partner school abroad (2–365 days).',
  },
  SCHOOL_GROUP_MOBILITY: {
    code: 'SCHOOL_GROUP_MOBILITY',
    category: 'SCH_PUPIL',
    categoryLabelTr: 'Okul Öğrencisi Hareketliliği',
    categoryLabelEn: 'School Pupil Mobility',
    participantRoleTr: 'Okul Öğrencisi (Grup)',
    participantRoleEn: 'School Pupil (Group)',
    nameTr: 'Okul Öğrencilerinin Grup Hareketliliği (2–30 gün, en az 2 öğrenci)',
    nameEn: 'Group Mobility of School Pupils (2–30 days, min 2 pupils)',
    minDays: 2,
    maxDays: 30,
    minParticipants: KA122_SCH_RULES.minGroupMobilityPupils,
    isPupilActivity: true,
    requiresParentalConsent: true,
    requiresAccompanyingTeacher: true,
    requiresSafetyAccommodationPlan: true,
    ruleDescriptionTr: 'En az 2 okul öğrencisinin refakatçi öğretmen(ler) eşliğinde ortak okuldaki akranlarıyla birlikte öğrenme faaliyetine katılması (2–30 gün).',
    ruleDescriptionEn: 'At least 2 school pupils learning alongside peers at a host school under accompanying teacher supervision (2–30 days).',
  },
  SHORT_TERM_PUPIL_MOBILITY: {
    code: 'SHORT_TERM_PUPIL_MOBILITY',
    category: 'SCH_PUPIL',
    categoryLabelTr: 'Okul Öğrencisi Hareketliliği',
    categoryLabelEn: 'School Pupil Mobility',
    participantRoleTr: 'Okul Öğrencisi (Kısa Dönem Bireysel)',
    participantRoleEn: 'School Pupil (Short-Term Individual)',
    nameTr: 'Kısa Dönemli Bireysel Öğrenci Öğrenme Hareketliliği (10–29 gün)',
    nameEn: 'Short-Term Learning Mobility of Pupils (10–29 days)',
    minDays: 10,
    maxDays: 29,
    minParticipants: 1,
    isPupilActivity: true,
    requiresParentalConsent: true,
    requiresAccompanyingTeacher: true,
    requiresSafetyAccommodationPlan: true,
    ruleDescriptionTr: 'Öğrencilerin ortak bir okulda bireysel öğrenme programına katılması; veli onayı, refakatçi öğretmen ve güvenli konaklama zorunludur (10–29 gün).',
    ruleDescriptionEn: 'Individual study period at a host partner school with mandatory parental consent, accompanying supervision, and safe accommodation (10–29 days).',
  },
  LONG_TERM_PUPIL_MOBILITY: {
    code: 'LONG_TERM_PUPIL_MOBILITY',
    category: 'SCH_PUPIL',
    categoryLabelTr: 'Okul Öğrencisi Hareketliliği',
    categoryLabelEn: 'School Pupil Mobility',
    participantRoleTr: 'Okul Öğrencisi (Uzun Dönem Bireysel)',
    participantRoleEn: 'School Pupil (Long-Term Individual)',
    nameTr: 'Uzun Dönemli Bireysel Öğrenci Öğrenme Hareketliliği (30–365 gün)',
    nameEn: 'Long-Term Learning Mobility of Pupils (30–365 days)',
    minDays: 30,
    maxDays: 365,
    minParticipants: 1,
    isPupilActivity: true,
    requiresParentalConsent: true,
    requiresAccompanyingTeacher: true,
    requiresSafetyAccommodationPlan: true,
    ruleDescriptionTr: 'Öğrencilerin ortak okulda bir dönem/yıl boyunca öğrenim görmesi; kapsamlı veli onayı, koruma protokolü ve ev sahibi aile/yurt denetimi zorunludur (30–365 gün).',
    ruleDescriptionEn: 'Extended individual learning mobility at a host school with mandatory parental consent, safeguarding, and vetted host family or dormitory supervision (30–365 days).',
  },
};

export interface SchQualityChecklistItem {
  id: string;
  areaTr: string;
  areaEn: string;
  sendingTr: string;
  sendingEn: string;
  hostTr: string;
  hostEn: string;
}

export const SCH_QUALITY_CHECKLIST: SchQualityChecklistItem[] = [
  {
    id: 'sch-q1',
    areaTr: 'Veli Muvafakatı ve Reşit Olmayan Koruma Politikası',
    areaEn: 'Parental Consent & Minor Safeguarding Policy',
    sendingTr: '✓ Yazılı noter/veli onayı, sigorta ve koruma protokolü (Zorunlu)',
    sendingEn: '✓ Written parental consent, insurance & safeguarding policy (Mandatory)',
    hostTr: 'Yerel koruma ve okul güvenliği uyumu',
    hostEn: 'Local safeguarding & school safety compliance',
  },
  {
    id: 'sch-q2',
    areaTr: 'Refakatçi Öğretmen Görevlendirmesi ve Oranı',
    areaEn: 'Accompanying Teacher Duty & Supervision Ratio',
    sendingTr: '✓ Kademeye uygun refakatçi öğretmen ataması ve 7/24 iletişim',
    sendingEn: '✓ Age-appropriate accompanying teachers & 24/7 emergency contact',
    hostTr: 'Günlük okul içi koordinatör ve karşılama desteği',
    hostEn: 'Daily school coordinator & arrival supervision',
  },
  {
    id: 'sch-q3',
    areaTr: 'Konaklama Güvenliği (Ev Sahibi Aile veya Okul Yurdu)',
    areaEn: 'Accommodation Safety (Host Family or School Dormitory)',
    sendingTr: '✓ Ön inceleme onayı ve düzenli okul-aile iletişimi',
    sendingEn: '✓ Pre-departure vetting approval & regular school-family updates',
    hostTr: '✓ Güvenli aile/yurt eşleştirmesi ve adli sicil/uygunluk kontrolü',
    hostEn: '✓ Vetted host family or supervised dormitory placement',
  },
  {
    id: 'sch-q4',
    areaTr: 'Şeffaf Katılımcı Seçimi ve Kapsayıcılık',
    areaEn: 'Transparent Participant Selection & Inclusion',
    sendingTr: '✓ Puanlama kriterleri, itiraz hakkı ve imkanı kısıtlı öğrenci kotası',
    sendingEn: '✓ Weighted criteria, appeals process & fewer-opportunities quota',
    hostTr: 'Erişilebilirlik ve kapsayıcı sınıf/etkinlik uyarlaması',
    hostEn: 'Accessibility & inclusive classroom adaptation',
  },
  {
    id: 'sch-q5',
    areaTr: 'Müfredat Entegrasyonu ve Öğrenme Çıktıları',
    areaEn: 'Curriculum Integration & Learning Outcomes',
    sendingTr: '✓ Öğrenme Anlaşması ve dönüşte okul müfredatına aktarım',
    sendingEn: '✓ Learning Agreement & integration into school curriculum',
    hostTr: '✓ Ortak ders programı / kurs veya işbaşı gözlem planı',
    hostEn: '✓ Joint timetable, structured course or job shadowing plan',
  },
  {
    id: 'sch-q6',
    areaTr: 'Tanınma ve Belgelendirme (Europass / Katılım Sertifikası)',
    areaEn: 'Recognition & Certification (Europass / Certificate)',
    sendingTr: '✓ Not/devam tanınması ve Europass düzenlenmesi',
    sendingEn: '✓ Academic recognition & Europass Mobility validation',
    hostTr: '✓ Ders/kurs devam onayı ve sertifika imzası',
    hostEn: '✓ Attendance confirmation & certificate signature',
  },
  {
    id: 'sch-q7',
    areaTr: 'Ulusal Ajans Raporlaması ve eTwinning / ESEP Yaygınlaştırma',
    areaEn: 'National Agency Reporting & eTwinning / ESEP Dissemination',
    sendingTr: '✓ Bütçe yönetimi, nihai rapor ve ESEP/eTwinning paylaşımı',
    sendingEn: '✓ Grant reporting, final report & ESEP/eTwinning dissemination',
    hostTr: 'Ortak yaygınlaştırma ve eTwinning işbirliği',
    hostEn: 'Joint dissemination & eTwinning collaboration',
  },
];

export interface SchDecisionWeightItem {
  id: string;
  labelTr: string;
  labelEn: string;
  weightPercent: number;
}

export const SCH_DECISION_MATRIX_WEIGHTS: SchDecisionWeightItem[] = [
  {
    id: 'eligibility_quota',
    labelTr: 'Kurumsal Uygunluk ve 5 Yılda 3 Proje Kotası',
    labelEn: 'Institutional Eligibility & 3-Grants-in-5-Years Quota',
    weightPercent: 20,
  },
  {
    id: 'pedagogical_needs',
    labelTr: 'Okul Pedagojik İhtiyaç Analizi ve Kanıt Temeli',
    labelEn: 'School Pedagogical Needs Analysis & Evidence Base',
    weightPercent: 20,
  },
  {
    id: 'curriculum_language_stem',
    labelTr: 'Müfredat Yenileme, Yabancı Dil ve STEM/Dijital Hedef Uyumu',
    labelEn: 'Curriculum Renewal, Foreign Language & STEM/Digital Alignment',
    weightPercent: 20,
  },
  {
    id: 'inclusion_esl',
    labelTr: 'Kapsayıcılık ve Erken Okul Terkini Önleme Katkısı',
    labelEn: 'Inclusion & Early School Leaving Prevention',
    weightPercent: 15,
  },
  {
    id: 'pupil_safety_accompanying',
    labelTr: 'Öğrenci Güvenliği, Veli Onayı ve Refakatçi Hazırlığı',
    labelEn: 'Pupil Safeguarding, Parental Consent & Accompanying Readiness',
    weightPercent: 15,
  },
  {
    id: 'dissemination_etwinning',
    labelTr: 'Okul Geneli Yaygınlaştırma ve eTwinning / ESEP Planı',
    labelEn: 'Whole-School Dissemination & eTwinning / ESEP Plan',
    weightPercent: 10,
  },
];

// ==============================================================================
// KA122-ADU (Yetişkin Eğitimi Kısa Dönemli Projeler) Kuralları & Karar Matrisi
// ==============================================================================

export type AdultEducationOrgType =
  | 'PUBLIC_EDUCATION_CENTER'
  | 'MATURATION_INSTITUTE'
  | 'NGO_ASSOCIATION'
  | 'MUNICIPALITY_ACADEMY'
  | 'LIFELONG_LEARNING_CENTER';

export type AdultLearnerProfileCode =
  | 'FEWER_OPPORTUNITIES'
  | 'BASIC_SKILLS_LOW_LITERACY'
  | 'DIGITAL_LITERACY'
  | 'MIGRANT_REFUGEE_INCLUSION'
  | 'SENIOR_ACTIVE_AGEING'
  | 'UNEMPLOYED_CAREER_RESKILL'
  | 'DISABILITY_ACCESSIBILITY';

export type Ka122AduActivityTypeCode =
  | 'JOB_SHADOWING'
  | 'STAFF_COURSES'
  | 'TEACHING_TRAINING_ASSIGNMENT'
  | 'ADULT_GROUP_MOBILITY'
  | 'ADULT_INDIVIDUAL_MOBILITY';

export interface AdultEducationOrgTypeConfig {
  id: AdultEducationOrgType;
  labelTr: string;
  labelEn: string;
  descriptionTr: string;
  descriptionEn: string;
}

export const ADULT_EDUCATION_ORG_TYPES: Record<
  AdultEducationOrgType,
  AdultEducationOrgTypeConfig
> = {
  PUBLIC_EDUCATION_CENTER: {
    id: 'PUBLIC_EDUCATION_CENTER',
    labelTr: 'Halk Eğitimi Merkezi (HEM)',
    labelEn: 'Public Adult Education Center',
    descriptionTr: 'Yaygın eğitim, temel beceriler, okuryazarlık ve mesleki/sosyal kurslar sunan kamu kurumu.',
    descriptionEn: 'Public center providing non-formal courses, basic skills, literacy, and lifelong learning.',
  },
  MATURATION_INSTITUTE: {
    id: 'MATURATION_INSTITUTE',
    labelTr: 'Olgunlaşma Enstitüsü',
    labelEn: 'Maturation Institute (Traditional Arts & Crafts Research)',
    descriptionTr: 'Geleneksel el sanatları, kültürel miras ve yetişkin tasarımı üzerine çalışan uzmanlaşmış kurum.',
    descriptionEn: 'Specialized adult education institute focused on cultural heritage, crafts, and design.',
  },
  NGO_ASSOCIATION: {
    id: 'NGO_ASSOCIATION',
    labelTr: 'Sivil Toplum Kuruluşu / Dernek / Vakıf',
    labelEn: 'Adult Education NGO / Association / Foundation',
    descriptionTr: 'Dezavantajlı yetişkinlere yönelik yaygın eğitim, kapsayıcılık ve toplumsal uyum çalışmaları yürüten STK.',
    descriptionEn: 'Civil society body delivering non-formal learning, social inclusion, and community empowerment.',
  },
  MUNICIPALITY_ACADEMY: {
    id: 'MUNICIPALITY_ACADEMY',
    labelTr: 'Belediye Akademisi / Yerel Yönetim Eğitim Birimi',
    labelEn: 'Municipal Academy / Local Authority Training Unit',
    descriptionTr: 'Yerel halka dijital okuryazarlık, dil, kültür ve yaşam boyu öğrenme kursları sunan belediye birimi.',
    descriptionEn: 'Municipal lifelong learning academy offering civic, digital, and basic-skills training.',
  },
  LIFELONG_LEARNING_CENTER: {
    id: 'LIFELONG_LEARNING_CENTER',
    labelTr: 'Yaşam Boyu Öğrenme Merkezi / Sürekli Eğitim Akademisi',
    labelEn: 'Lifelong Learning / Continuing Adult Education Center',
    descriptionTr: 'Yetişkinlere yönelik örgün olmayan eğitim, yeterlilik geliştirme ve topluluk öğrenmesi sunan merkez.',
    descriptionEn: 'Center delivering non-formal adult education, key competences, and community learning.',
  },
};

export interface AdultLearnerProfileConfig {
  id: AdultLearnerProfileCode;
  labelTr: string;
  labelEn: string;
  descriptionTr: string;
  descriptionEn: string;
  qualifiesForAdultLearnerMobility: boolean;
}

export const ADULT_LEARNER_PROFILES: Record<
  AdultLearnerProfileCode,
  AdultLearnerProfileConfig
> = {
  FEWER_OPPORTUNITIES: {
    id: 'FEWER_OPPORTUNITIES',
    labelTr: 'İmkanı Kısıtlı Yetişkin Öğreniciler',
    labelEn: 'Adult Learners with Fewer Opportunities',
    descriptionTr: 'Ekonomik, sosyal veya coğrafi engellerle karşılaşan yetişkin öğrenici grupları.',
    descriptionEn: 'Adult learners facing socio-economic, geographical, or structural barriers.',
    qualifiesForAdultLearnerMobility: true,
  },
  BASIC_SKILLS_LOW_LITERACY: {
    id: 'BASIC_SKILLS_LOW_LITERACY',
    labelTr: 'Temel Beceri ve Okuryazarlık İhtiyacı Olan Yetişkinler',
    labelEn: 'Adults with Low Basic Skills or Literacy Needs',
    descriptionTr: 'Okuma-yazma, temel matematik, finansal okuryazarlık veya dil yeterliliği geliştiren öğreniciler.',
    descriptionEn: 'Adults improving foundational literacy, numeracy, or everyday language skills.',
    qualifiesForAdultLearnerMobility: true,
  },
  DIGITAL_LITERACY: {
    id: 'DIGITAL_LITERACY',
    labelTr: 'Dijital Okuryazarlık ve E-Devlet / E-Beceri İhtiyacı',
    labelEn: 'Adults Developing Basic Digital Literacy',
    descriptionTr: 'Temel dijital araçlar, çevrimiçi güvenlik ve dijital vatandaşlık becerileri kazanan yetişkinler.',
    descriptionEn: 'Learners acquiring essential digital skills, online safety, and digital participation.',
    qualifiesForAdultLearnerMobility: true,
  },
  MIGRANT_REFUGEE_INCLUSION: {
    id: 'MIGRANT_REFUGEE_INCLUSION',
    labelTr: 'Göçmen, Mülteci ve Kültürel Uyum Grupları',
    labelEn: 'Migrants, Refugees & Social Inclusion Groups',
    descriptionTr: 'Dil, kültürlerarası iletişim ve toplumsal entegrasyon desteğine ihtiyaç duyan yetişkinler.',
    descriptionEn: 'Adult learners needing host-language, civic, and intercultural integration support.',
    qualifiesForAdultLearnerMobility: true,
  },
  DISABILITY_ACCESSIBILITY: {
    id: 'DISABILITY_ACCESSIBILITY',
    labelTr: 'Engelli veya Özel Erişilebilirlik İhtiyacı Olan Yetişkinler',
    labelEn: 'Adult Learners with Disabilities or Special Needs',
    descriptionTr: 'Fiziksel, görsel, işitsel veya öğrenme desteği gereksinimi olan yetişkin katılımcılar.',
    descriptionEn: 'Adult learners requiring accessibility adaptations or accompanying person support.',
    qualifiesForAdultLearnerMobility: true,
  },
  UNEMPLOYED_CAREER_RESKILL: {
    id: 'UNEMPLOYED_CAREER_RESKILL',
    labelTr: 'İşsiz veya Temel Beceriyle Yeniden Uyum Sağlayan Yetişkinler',
    labelEn: 'Unemployed Adults in Basic Reskilling Pathways',
    descriptionTr: 'Sosyal dışlanma riski altında olup temel yaşam ve istihdam becerilerini güçlendiren yetişkinler.',
    descriptionEn: 'Adults at risk of exclusion building foundational transversal and civic skills.',
    qualifiesForAdultLearnerMobility: true,
  },
  SENIOR_ACTIVE_AGEING: {
    id: 'SENIOR_ACTIVE_AGEING',
    labelTr: 'Aktif Yaşlanma ve Kuşaklararası Öğrenme (60+)',
    labelEn: 'Senior Active Ageing & Intergenerational Learners (60+)',
    descriptionTr: 'Genel topluluk öğrenmesine katılan ileri yaş yetişkinler (öğrenici hareketliliği için ek kapsayıcılık gerekçesi önerilir).',
    descriptionEn: 'Senior community learners (requires pairing with a basic-skills or fewer-opportunities criterion for learner mobility).',
    qualifiesForAdultLearnerMobility: false,
  },
};

export const KA122_ADU_RULES = {
  grantWindowYears: 5,
  maxPastGrantsIn5Years: 3,
  minProjectDurationMonths: 6,
  maxProjectDurationMonths: 18,
  maxTotalParticipants: 30,
  staffCourseFeeDailyEur: 80,
  staffCourseFeeCapDaysPerParticipant: 10,
  staffCourseFeeMaxPerParticipantEur: 800,
  staffCourseFeeProjectWarningDays: 20,
  minGroupMobilityLearners: 2,
  minInclusionJustificationChars: 15,
} as const;

export interface OfficialAduActivityConfig {
  code: Ka122AduActivityTypeCode;
  category: 'ADU_STAFF' | 'ADU_LEARNER';
  categoryLabelTr: string;
  categoryLabelEn: string;
  participantRoleTr: string;
  participantRoleEn: string;
  nameTr: string;
  nameEn: string;
  minDays: number;
  maxDays: number;
  minParticipants: number;
  isAdultLearnerActivity: boolean;
  requiresInclusionJustification: boolean;
  requiresAccompanyingPerson: boolean;
  supportsAccompanyingPerson: boolean;
  dailyCourseFeeEur?: number;
  maxFundedCourseFeeDays?: number;
  projectCourseFeeWarningDays?: number;
  budgetWarningTr?: string;
  budgetWarningEn?: string;
  ruleDescriptionTr: string;
  ruleDescriptionEn: string;
}

export const OFFICIAL_ADU_ACTIVITIES: Record<
  Ka122AduActivityTypeCode,
  OfficialAduActivityConfig
> = {
  JOB_SHADOWING: {
    code: 'JOB_SHADOWING',
    category: 'ADU_STAFF',
    categoryLabelTr: 'Yetişkin Eğitimi Personeli Hareketliliği',
    categoryLabelEn: 'Adult Education Staff Mobility',
    participantRoleTr: 'Yetişkin Eğiticisi / Usta Öğretici / Kurum Personeli',
    participantRoleEn: 'Adult Educator / Trainer / Staff',
    nameTr: 'Personel İşbaşı Gözlem — Job Shadowing (2–60 gün)',
    nameEn: 'Staff Job Shadowing (2–60 days)',
    minDays: 2,
    maxDays: 60,
    minParticipants: 1,
    isAdultLearnerActivity: false,
    requiresInclusionJustification: false,
    requiresAccompanyingPerson: false,
    supportsAccompanyingPerson: false,
    ruleDescriptionTr: 'Yetişkin eğitimi personelinin yurt dışındaki ortak bir halk eğitimi veya yaşam boyu öğrenme kurumunda uygulamaları gözlemlemesi (2–60 gün).',
    ruleDescriptionEn: 'Adult education staff observing practices at a partner adult learning organisation abroad (2–60 days).',
  },
  STAFF_COURSES: {
    code: 'STAFF_COURSES',
    category: 'ADU_STAFF',
    categoryLabelTr: 'Yetişkin Eğitimi Personeli Hareketliliği',
    categoryLabelEn: 'Adult Education Staff Mobility',
    participantRoleTr: 'Yetişkin Eğiticisi / Eğitim Koordinatörü',
    participantRoleEn: 'Adult Educator / Training Coordinator',
    nameTr: 'Personel Kursları ve Eğitimler (2–30 gün)',
    nameEn: 'Staff Courses and Training (2–30 days)',
    minDays: 2,
    maxDays: 30,
    minParticipants: 1,
    isAdultLearnerActivity: false,
    requiresInclusionJustification: false,
    requiresAccompanyingPerson: false,
    supportsAccompanyingPerson: false,
    dailyCourseFeeEur: KA122_ADU_RULES.staffCourseFeeDailyEur,
    maxFundedCourseFeeDays: KA122_ADU_RULES.staffCourseFeeCapDaysPerParticipant,
    projectCourseFeeWarningDays: KA122_ADU_RULES.staffCourseFeeProjectWarningDays,
    budgetWarningTr: 'Kurs harcı desteği katılımcı başına günlük 80 EUR ve en fazla 10 gün (800 EUR) ile sınırlıdır; proje toplamı 20 kurs gününü aştığında bütçe uyarısı gösterilir.',
    budgetWarningEn: 'Course fee grant is capped at 80 EUR/day for max 10 days (800 EUR) per person; a budget warning applies over 20 total course days.',
    ruleDescriptionTr: 'Yetişkin eğitimi eğiticilerinin yapılandırılmış yetişkin pedagojisi, kapsayıcılık veya dijital beceri kurslarına katılımı (2–30 gün).',
    ruleDescriptionEn: 'Structured courses for adult education staff in andragogy, inclusion, or digital skills (2–30 days).',
  },
  TEACHING_TRAINING_ASSIGNMENT: {
    code: 'TEACHING_TRAINING_ASSIGNMENT',
    category: 'ADU_STAFF',
    categoryLabelTr: 'Yetişkin Eğitimi Personeli Hareketliliği',
    categoryLabelEn: 'Adult Education Staff Mobility',
    participantRoleTr: 'Yetişkin Eğiticisi / Uzman Eğitmen',
    participantRoleEn: 'Adult Educator / Expert Trainer',
    nameTr: 'Öğretme veya Eğitim Verme Görevi (2–365 gün)',
    nameEn: 'Teaching or Training Assignments (2–365 days)',
    minDays: 2,
    maxDays: 365,
    minParticipants: 1,
    isAdultLearnerActivity: false,
    requiresInclusionJustification: false,
    requiresAccompanyingPerson: false,
    supportsAccompanyingPerson: false,
    ruleDescriptionTr: 'Yetişkin eğitimi personelinin yurt dışındaki ortak bir kurumda yetişkin öğrenicilere ders veya atölye eğitimi vermesi (2–365 gün).',
    ruleDescriptionEn: 'Adult education staff delivering teaching or workshops to adult learners at a partner organisation abroad (2–365 days).',
  },
  ADULT_GROUP_MOBILITY: {
    code: 'ADULT_GROUP_MOBILITY',
    category: 'ADU_LEARNER',
    categoryLabelTr: 'Yetişkin Öğrenici Hareketliliği',
    categoryLabelEn: 'Mobility of Adult Learners',
    participantRoleTr: 'Yetişkin Öğrenici (Grup)',
    participantRoleEn: 'Adult Learner (Group)',
    nameTr: 'Yetişkin Öğrenicilerin Grup Hareketliliği (2–30 gün, en az 2 öğrenici)',
    nameEn: 'Group Mobility of Adult Learners (2–30 days, min 2 learners)',
    minDays: 2,
    maxDays: 30,
    minParticipants: KA122_ADU_RULES.minGroupMobilityLearners,
    isAdultLearnerActivity: true,
    requiresInclusionJustification: true,
    requiresAccompanyingPerson: true,
    supportsAccompanyingPerson: true,
    ruleDescriptionTr: 'İmkanı kısıtlı veya temel beceri ihtiyacı bulunan en az 2 yetişkin öğrenicinin refakatçi eşliğinde ortak kurumda grup öğrenme faaliyeti (2–30 gün).',
    ruleDescriptionEn: 'At least 2 adult learners with fewer opportunities or low basic skills learning together abroad with accompanying support (2–30 days).',
  },
  ADULT_INDIVIDUAL_MOBILITY: {
    code: 'ADULT_INDIVIDUAL_MOBILITY',
    category: 'ADU_LEARNER',
    categoryLabelTr: 'Yetişkin Öğrenici Hareketliliği',
    categoryLabelEn: 'Mobility of Adult Learners',
    participantRoleTr: 'Yetişkin Öğrenici (Bireysel)',
    participantRoleEn: 'Adult Learner (Individual)',
    nameTr: 'Yetişkin Öğrenicilerin Bireysel Öğrenme Hareketliliği (2–30 gün)',
    nameEn: 'Individual Learning Mobility of Adult Learners (2–30 days)',
    minDays: 2,
    maxDays: 30,
    minParticipants: 1,
    isAdultLearnerActivity: true,
    requiresInclusionJustification: true,
    requiresAccompanyingPerson: false,
    supportsAccompanyingPerson: true,
    ruleDescriptionTr: 'Temel beceri eksikliği veya düşük okuryazarlık/kapsayıcılık engeli bulunan yetişkin öğrenicilerin bireysel öğrenme hareketliliği (2–30 gün).',
    ruleDescriptionEn: 'Individual mobility strictly targeted at adult learners with fewer opportunities or low basic skills (2–30 days).',
  },
};

export interface AduQualityChecklistItem {
  id: string;
  areaTr: string;
  areaEn: string;
  sendingTr: string;
  sendingEn: string;
  hostTr: string;
  hostEn: string;
}

export const ADU_QUALITY_CHECKLIST: AduQualityChecklistItem[] = [
  {
    id: 'adu-q1',
    areaTr: 'Yetişkin Öğrenici Kapsayıcılık ve Temel Beceri Uygunluğu',
    areaEn: 'Adult Learner Inclusion & Basic Skills Eligibility',
    sendingTr: '✓ İmkanı kısıtlı / düşük temel becerili hedef kitle gerekçesi (Zorunlu)',
    sendingEn: '✓ Justification of fewer-opportunities / low basic skills profile (Mandatory)',
    hostTr: 'Erişilebilir ve kapsayıcı yaygın eğitim ortamı',
    hostEn: 'Accessible & inclusive non-formal learning environment',
  },
  {
    id: 'adu-q2',
    areaTr: 'Refakatçi Personel ve Erişilebilirlik Desteği',
    areaEn: 'Accompanying Persons & Accessibility Support',
    sendingTr: '✓ Grup hareketliliğinde refakatçi eğitici ve özel ihtiyaç planı',
    sendingEn: '✓ Accompanying educator for group mobility & accessibility support',
    hostTr: 'Yerel ulaşım, erişilebilir mekan ve mentor desteği',
    hostEn: 'Local accessibility logistics & host mentor support',
  },
  {
    id: 'adu-q3',
    areaTr: 'Şeffaf Seçim, Kültürel ve Dilsel Ön Hazırlık',
    areaEn: 'Transparent Selection & Pre-Departure Preparation',
    sendingTr: '✓ Yetişkin dostu adil seçim, tercüman/dil ve uyum hazırlığı',
    sendingEn: '✓ Adult-friendly fair selection, language & intercultural briefing',
    hostTr: 'Oryantasyon ve anlaşılır öğrenme materyali',
    hostEn: 'Arrival orientation & accessible learning resources',
  },
  {
    id: 'adu-q4',
    areaTr: 'Örgün Olmayan Eğitim Programı ve Öğrenme Anlaşması',
    areaEn: 'Non-Formal Programme & Learning Agreement',
    sendingTr: '✓ Bireysel/grup öğrenme hedeflerinin tanımlanması',
    sendingEn: '✓ Defining individualized/group non-formal learning goals',
    hostTr: '✓ Uygulamalı atölye ve katılımcı odaklı program',
    hostEn: '✓ Hands-on workshops & learner-centred schedule',
  },
  {
    id: 'adu-q5',
    areaTr: 'Öğrenme Çıktılarının Tanınması (Europass / Kurumsal Sertifika)',
    areaEn: 'Recognition of Learning Outcomes (Europass / Certificate)',
    sendingTr: '✓ Europass veya yaygın eğitim kazanım belgelendirmesi',
    sendingEn: '✓ Issuing Europass Mobility or non-formal recognition certificate',
    hostTr: '✓ Kazanım ve devam doğrulaması',
    hostEn: '✓ Competence verification & attendance sign-off',
  },
  {
    id: 'adu-q6',
    areaTr: 'Yerel Yaşam Boyu Öğrenme Ağları ve EPALE Yaygınlaştırma',
    areaEn: 'Local Lifelong Learning Networks & EPALE Dissemination',
    sendingTr: '✓ EPALE yayını, yerel sergi, belediye/STK paylaşımı',
    sendingEn: '✓ EPALE publication, local exhibition & municipal/NGO outreach',
    hostTr: 'Ortak EPALE iyi uygulama paylaşımı',
    hostEn: 'Joint EPALE good-practice sharing',
  },
  {
    id: 'adu-q7',
    areaTr: 'Ulusal Ajans Raporlaması ve Bütçe Yönetimi',
    areaEn: 'National Agency Reporting & Grant Management',
    sendingTr: '✓ Tek sorumlu (Yararlanıcı kurum)',
    sendingEn: '✓ Sole responsible (Beneficiary organisation)',
    hostTr: '—',
    hostEn: '—',
  },
];

export interface AduDecisionWeightItem {
  id: string;
  labelTr: string;
  labelEn: string;
  weightPercent: number;
}

export const ADU_DECISION_MATRIX_WEIGHTS: AduDecisionWeightItem[] = [
  {
    id: 'eligibility_quota',
    labelTr: 'Kurumsal Uygunluk ve 5 Yılda 3 Proje Kotası',
    labelEn: 'Institutional Eligibility & 3-Grants-in-5-Years Quota',
    weightPercent: 20,
  },
  {
    id: 'non_formal_needs',
    labelTr: 'Örgün Olmayan Yetişkin Eğitimi İhtiyaç Analizi',
    labelEn: 'Non-Formal Adult Education Needs Analysis',
    weightPercent: 20,
  },
  {
    id: 'inclusion_basic_skills',
    labelTr: 'Kapsayıcılık ve Temel Beceri / Düşük Okuryazarlık Gerekçesi',
    labelEn: 'Inclusion & Basic Skills / Low Literacy Justification',
    weightPercent: 20,
  },
  {
    id: 'learner_accompanying_support',
    labelTr: 'Öğrenici Refakatçi, Erişilebilirlik ve Tanınma Hazırlığı',
    labelEn: 'Learner Accompanying, Accessibility & Recognition Readiness',
    weightPercent: 15,
  },
  {
    id: 'adult_staff_development',
    labelTr: 'Yetişkin Eğiticilerinin Andragoji ve Dijital Yetkinliği',
    labelEn: 'Adult Educators Andragogy & Digital Competence Development',
    weightPercent: 10,
  },
  {
    id: 'local_lll_epale_dissemination',
    labelTr: 'Yerel Yaşam Boyu Öğrenme ve EPALE Yaygınlaştırma Ölçütleri',
    labelEn: 'Local Lifelong Learning & EPALE Dissemination Criteria',
    weightPercent: 15,
  },
];

// ==============================================================================
// KA151-YOU (Akredite Gençlik Kuruluşları) & Youthpass 8 Anahtar Yetkinlik Sabitleri
// ==============================================================================

export type YouthpassKeyCompetenceCode =
  | 'MULTILINGUAL'
  | 'PERSONAL_SOCIAL_LEARNING'
  | 'CITIZENSHIP'
  | 'ENTREPRENEURSHIP'
  | 'CULTURAL_AWARENESS_EXPRESSION'
  | 'DIGITAL'
  | 'STEM_MATH_SCIENCE'
  | 'LITERACY';

export interface YouthpassKeyCompetenceConfig {
  code: YouthpassKeyCompetenceCode;
  order: number;
  labelTr: string;
  labelEn: string;
  shortLabelTr: string;
  shortLabelEn: string;
  descriptionTr: string;
  descriptionEn: string;
  exampleOutcomeTr: string;
  exampleOutcomeEn: string;
}

export const YOUTHPASS_KEY_COMPETENCES: YouthpassKeyCompetenceConfig[] = [
  {
    code: 'MULTILINGUAL',
    order: 1,
    labelTr: 'Çok Dillilik Yetkinliği',
    labelEn: 'Multilingual Competence',
    shortLabelTr: 'Çok Dillilik',
    shortLabelEn: 'Multilingual',
    descriptionTr: 'Farklı dilleri iletişim, kültürlerarası etkileşim ve ortak proje çalışması için etkin kullanma becerisi.',
    descriptionEn: 'Ability to use different languages effectively for communication, intercultural dialogue, and teamwork.',
    exampleOutcomeTr: 'Uluslararası akran gruplarında yabancı dilde sunum yapma ve aktif dinleme becerisi geliştirmek.',
    exampleOutcomeEn: 'Delivering presentations and engaging in active listening in a foreign language within international peer groups.',
  },
  {
    code: 'PERSONAL_SOCIAL_LEARNING',
    order: 2,
    labelTr: 'Kişisel, Sosyal ve Öğrenmeyi Öğrenme Yetkinliği',
    labelEn: 'Personal, Social and Learning to Learn Competence',
    shortLabelTr: 'Kişisel & Sosyal',
    shortLabelEn: 'Personal & Social',
    descriptionTr: 'Öz yansıtma, zaman ve bilgi yönetimi, empati, çatışma çözümü ve öz yönelimli öğrenme kapasitesi.',
    descriptionEn: 'Self-reflection, time and learning management, empathy, conflict resolution, and resilience.',
    exampleOutcomeTr: 'Günlük yansıtma oturumlarıyla kendi öğrenme hedeflerini belirlemek ve grup içi işbirliğini güçlendirmek.',
    exampleOutcomeEn: 'Setting personal learning goals through daily reflection sessions and strengthening peer collaboration.',
  },
  {
    code: 'CITIZENSHIP',
    order: 3,
    labelTr: 'Vatandaşlık Yetkinliği',
    labelEn: 'Citizenship Competence',
    shortLabelTr: 'Vatandaşlık',
    shortLabelEn: 'Citizenship',
    descriptionTr: 'Demokratik katılım, insan hakları, toplumsal sorumluluk ve sürdürülebilir Avrupa değerlerine aktif katkı.',
    descriptionEn: 'Active democratic participation, human rights awareness, civic responsibility, and sustainable values.',
    exampleOutcomeTr: 'Yerel ve Avrupa düzeyinde gençlik katılım mekanizmalarını analiz ederek topluluk eylemi tasarlamak.',
    exampleOutcomeEn: 'Analyzing local and European youth participation mechanisms and co-designing a community action.',
  },
  {
    code: 'ENTREPRENEURSHIP',
    order: 4,
    labelTr: 'Girişimcilik Yetkinliği',
    labelEn: 'Entrepreneurship Competence',
    shortLabelTr: 'Girişimcilik',
    shortLabelEn: 'Entrepreneurship',
    descriptionTr: 'Fırsatları ve fikirleri sosyal, kültürel veya ekonomik değere dönüştürme, inisiyatif alma ve proje planlama.',
    descriptionEn: 'Turning ideas into social, cultural, or economic value through initiative, creativity, and project planning.',
    exampleOutcomeTr: 'Gençlik odaklı bir sosyal girişim fikrini ekip halinde planlayıp uygulanabilir eylem adımlarına dönüştürmek.',
    exampleOutcomeEn: 'Planning a youth-led social initiative in a team and translating it into concrete action steps.',
  },
  {
    code: 'CULTURAL_AWARENESS_EXPRESSION',
    order: 5,
    labelTr: 'Kültürel Farkındalık ve İfade Yetkinliği',
    labelEn: 'Cultural Awareness and Expression Competence',
    shortLabelTr: 'Kültürel İfade',
    shortLabelEn: 'Cultural Expression',
    descriptionTr: 'Farklı kültürlerde fikirlerin ve anlamların yaratıcı biçimde ifade edilmesini anlama ve saygı duyma.',
    descriptionEn: 'Understanding and respecting how ideas and meanings are creatively expressed across diverse cultures.',
    exampleOutcomeTr: 'Kültürlerarası atölyelerde yerel ve Avrupa kültürel mirasını yaratıcı ifade araçlarıyla paylaşmak.',
    exampleOutcomeEn: 'Sharing local and European cultural heritage through creative expression methods in intercultural workshops.',
  },
  {
    code: 'DIGITAL',
    order: 6,
    labelTr: 'Dijital Yetkinlik',
    labelEn: 'Digital Competence',
    shortLabelTr: 'Dijital',
    shortLabelEn: 'Digital',
    descriptionTr: 'Dijital teknolojileri güvenli, eleştirel ve sorumlu şekilde iletişim, içerik üretimi ve işbirliği için kullanma.',
    descriptionEn: 'Confident, critical, and responsible use of digital technologies for communication, content creation, and safety.',
    exampleOutcomeTr: 'Ortak dijital araçlarla yaygınlaştırma içerikleri üretmek ve medya okuryazarlığı ilkelerini uygulamak.',
    exampleOutcomeEn: 'Producing dissemination content with collaborative digital tools and applying media literacy principles.',
  },
  {
    code: 'STEM_MATH_SCIENCE',
    order: 7,
    labelTr: 'Matematik, Fen, Teknoloji ve Mühendislik (STEM) Yetkinliği',
    labelEn: 'Mathematical Competence and Competence in Science, Technology and Engineering',
    shortLabelTr: 'STEM & Analitik',
    shortLabelEn: 'STEM & Analytical',
    descriptionTr: 'Analitik düşünme, veri temelli problem çözme ve bilimsel yaklaşımla günlük/toplumsal sorunlara çözüm geliştirme.',
    descriptionEn: 'Analytical reasoning, evidence-based problem solving, and applying scientific/technological thinking.',
    exampleOutcomeTr: 'İklim ve çevre temalı atölyelerde veri toplayıp bilimsel kanıta dayalı çözüm önerileri sunmak.',
    exampleOutcomeEn: 'Collecting data in climate/environmental workshops and presenting evidence-based solutions.',
  },
  {
    code: 'LITERACY',
    order: 8,
    labelTr: 'Okuryazarlık Yetkinliği',
    labelEn: 'Literacy Competence',
    shortLabelTr: 'Okuryazarlık',
    shortLabelEn: 'Literacy',
    descriptionTr: 'Kavramları, düşünceleri ve olguları sözlü ve yazılı biçimde açık, eleştirel ve yapıcı şekilde ifade etme.',
    descriptionEn: 'Identifying, understanding, expressing, and interpreting concepts and facts clearly in oral and written forms.',
    exampleOutcomeTr: 'Gençlik değişimi çıktılarını ve politika önerilerini açık, yapılandırılmış yazılı metinler halinde raporlamak.',
    exampleOutcomeEn: 'Documenting youth exchange findings and recommendations in clear, structured written reports.',
  },
];

export interface YouthNonFormalMethodOption {
  id: string;
  labelTr: string;
  labelEn: string;
  category: 'INTERCULTURAL' | 'FACILITATION' | 'REFLECTION' | 'ACTION';
}

export const YOUTH_NON_FORMAL_METHODS: YouthNonFormalMethodOption[] = [
  {
    id: 'icebreakers-teambuilding',
    labelTr: 'Buz Kırıcılar ve Takım Oluşturma Oyunları',
    labelEn: 'Icebreakers & Team-Building Games',
    category: 'INTERCULTURAL',
  },
  {
    id: 'world-cafe',
    labelTr: 'World Cafe ve Açık Alan (Open Space) Oturumları',
    labelEn: 'World Cafe & Open Space Technology',
    category: 'FACILITATION',
  },
  {
    id: 'roleplay-simulation',
    labelTr: 'Rol Yapma, Forum Tiyatro ve Simülasyonlar',
    labelEn: 'Role-Play, Forum Theatre & Simulations',
    category: 'ACTION',
  },
  {
    id: 'peer-learning',
    labelTr: 'Akran Öğrenimi ve Gençlik Liderli Atölyeler',
    labelEn: 'Peer-to-Peer Learning & Youth-Led Workshops',
    category: 'FACILITATION',
  },
  {
    id: 'daily-reflection-circles',
    labelTr: 'Günlük Yansıtma Çemberleri ve Öğrenme Günlüğü',
    labelEn: 'Daily Reflection Circles & Learning Diaries',
    category: 'REFLECTION',
  },
  {
    id: 'intercultural-evenings',
    labelTr: 'Kültürlerarası Akşamlar ve Yaşayan Kütüphane',
    labelEn: 'Intercultural Evenings & Living Library',
    category: 'INTERCULTURAL',
  },
  {
    id: 'youthpass-mentoring',
    labelTr: 'Youthpass Öz Değerlendirme ve Mentor Görüşmeleri',
    labelEn: 'Youthpass Self-Assessment & Mentor Check-Ins',
    category: 'REFLECTION',
  },
  {
    id: 'community-action-lab',
    labelTr: 'Yerel Topluluk Eylem Laboratuvarı ve Saha Ziyaretleri',
    labelEn: 'Local Community Action Lab & Field Visits',
    category: 'ACTION',
  },
];

export interface Ka151YouInclusionBarrierOption {
  code: string;
  labelTr: string;
  labelEn: string;
}

export const KA151_YOU_INCLUSION_BARRIERS: Ka151YouInclusionBarrierOption[] = [
  {
    code: 'ECONOMIC',
    labelTr: 'Ekonomik Engeller (Düşük gelir, işsizlik, barınma zorluğu)',
    labelEn: 'Economic Obstacles (Low income, unemployment, financial barriers)',
  },
  {
    code: 'GEOGRAPHICAL',
    labelTr: 'Coğrafi Engeller (Kırsal, uzak veya hizmete erişimi kısıtlı bölgeler)',
    labelEn: 'Geographical Obstacles (Rural, remote, or underserved regions)',
  },
  {
    code: 'DISABILITY',
    labelTr: 'Engellilik ve Erişilebilirlik İhtiyaçları',
    labelEn: 'Disabilities & Accessibility Needs',
  },
  {
    code: 'EDUCATIONAL_NEET',
    labelTr: 'Eğitimsel Güçlükler veya NEET (Ne Eğitimde Ne İstihdamda)',
    labelEn: 'Educational Difficulties or NEET Youth',
  },
  {
    code: 'SOCIAL_CULTURAL',
    labelTr: 'Sosyal, Kültürel veya Göçmen/Azınlık Geçmişli Engeller',
    labelEn: 'Social, Cultural, or Migrant/Minority Background Obstacles',
  },
  {
    code: 'HEALTH',
    labelTr: 'Sağlık veya Psikososyal Destek Gereksinimleri',
    labelEn: 'Health or Psychosocial Support Needs',
  },
];

export const KA151_YOU_RULES = {
  minYouthAge: 13,
  maxYouthAge: 30,
  minorUpperAge: 17,
  youthExchangeMinDays: 5,
  youthExchangeMaxDays: 21,
  youthWorkerMinDays: 2,
  youthWorkerMaxDays: 60,
  apvMinDays: 1,
  apvMaxDays: 2,
  defaultGrantDurationMonths: 15,
  maxYouthpassCompetences: 8,
  inclusionSupportOrgUnitEurPerParticipant: 125,
} as const;

export type Ka151YouActivityTypeCode =
  | 'YOUTH_EXCHANGE'
  | 'YOUTH_WORKER_MOBILITY'
  | 'PREPARATORY_VISIT_APV'
  | 'SYSTEM_DEVELOPMENT';

export interface OfficialYouActivityConfig {
  code: Ka151YouActivityTypeCode;
  nameTr: string;
  nameEn: string;
  minDays: number;
  maxDays: number;
  targetAgeTr: string;
  targetAgeEn: string;
}

export const OFFICIAL_YOU_ACTIVITIES: Record<Ka151YouActivityTypeCode, OfficialYouActivityConfig> = {
  YOUTH_EXCHANGE: {
    code: 'YOUTH_EXCHANGE',
    nameTr: 'Gençlik Değişimi (5–21 gün, 13–30 yaş)',
    nameEn: 'Youth Exchange (5–21 days, ages 13–30)',
    minDays: 5,
    maxDays: 21,
    targetAgeTr: '13–30 yaş gençler (+ grup liderleri)',
    targetAgeEn: 'Young people aged 13–30 (+ group leaders)',
  },
  YOUTH_WORKER_MOBILITY: {
    code: 'YOUTH_WORKER_MOBILITY',
    nameTr: 'Gençlik Çalışanlarının Hareketliliği (2–60 gün)',
    nameEn: 'Mobility of Youth Workers (2–60 days)',
    minDays: 2,
    maxDays: 60,
    targetAgeTr: 'Yaş sınırı yok (gençlik çalışanları & eğitmenler)',
    targetAgeEn: 'No age limit (youth workers & trainers)',
  },
  PREPARATORY_VISIT_APV: {
    code: 'PREPARATORY_VISIT_APV',
    nameTr: 'Ön Hazırlık Ziyareti — APV (1–2 gün)',
    nameEn: 'Advance Planning Visit — APV (1–2 days)',
    minDays: 1,
    maxDays: 2,
    targetAgeTr: 'Grup lideri + genç temsilci (ekip başına maks. 2 kişi)',
    targetAgeEn: 'Group leader + young participant (max 2 per group)',
  },
  SYSTEM_DEVELOPMENT: {
    code: 'SYSTEM_DEVELOPMENT',
    nameTr: 'Sistem Geliştirme ve Gençlik Çalışması Kapasite Faaliyeti (2–60 gün)',
    nameEn: 'System Development & Youth Work Capacity Activity (2–60 days)',
    minDays: 2,
    maxDays: 60,
    targetAgeTr: 'Akredite gençlik kuruluşu ekibi ve paydaşları',
    targetAgeEn: 'Accredited youth organisation team and stakeholders',
  },
};

// ==============================================================================
// KA152-YOU (Gençlik Değişimleri: 13–30 Yaş) Resmi Kurallar, Seyahat & Program Sabitleri
// ==============================================================================

export const KA152_YOU_RULES = {
  minYouthAge: 13,
  maxYouthAge: 30,
  minorUpperAge: 17,
  minGroupLeaderAge: 18,
  minDurationDays: 5,
  maxDurationDays: 21,
  minTotalYoungParticipants: 16,
  maxTotalYoungParticipants: 60,
  minYoungParticipantsPerGroup: 4,
  minDistinctCountries: 2,
  apvMinDays: 1,
  apvMaxDays: 2,
  apvMaxParticipantsPerGroup: 2,
  apvUnitSupportEurPerParticipant: 680,
  orgSupportDefaultEurPerDay: 45,
  inclusionSupportOrgEurPerParticipant: 125,
} as const;

export type Ka152TravelDistanceBand =
  | 'BAND_100_499'
  | 'BAND_500_1999'
  | 'BAND_2000_2999'
  | 'BAND_3000_3999';

export interface Ka152TravelDistanceBandConfig {
  code: Ka152TravelDistanceBand;
  labelTr: string;
  labelEn: string;
  standardEur: number;
  greenEur: number;
}

export const KA152_TRAVEL_DISTANCE_BANDS: Record<
  Ka152TravelDistanceBand,
  Ka152TravelDistanceBandConfig
> = {
  BAND_100_499: {
    code: 'BAND_100_499',
    labelTr: '100–499 km',
    labelEn: '100–499 km',
    standardEur: 211,
    greenEur: 285,
  },
  BAND_500_1999: {
    code: 'BAND_500_1999',
    labelTr: '500–1999 km',
    labelEn: '500–1999 km',
    standardEur: 309,
    greenEur: 417,
  },
  BAND_2000_2999: {
    code: 'BAND_2000_2999',
    labelTr: '2000–2999 km',
    labelEn: '2000–2999 km',
    standardEur: 395,
    greenEur: 535,
  },
  BAND_3000_3999: {
    code: 'BAND_3000_3999',
    labelTr: '3000–3999 km',
    labelEn: '3000–3999 km',
    standardEur: 580,
    greenEur: 785,
  },
};

export type Ka152SessionTypeCode =
  | 'ICEBREAKER'
  | 'THEMATIC_WORKSHOP'
  | 'INTERCULTURAL_NIGHT'
  | 'REFLECTION_EVALUATION'
  | 'YOUTHPASS_SESSION'
  | 'LOCAL_ACTION_VISIT';

export interface Ka152SessionTypeConfig {
  code: Ka152SessionTypeCode;
  labelTr: string;
  labelEn: string;
  badgeClass: string;
}

export const KA152_PROGRAMME_SESSION_TYPES: Record<
  Ka152SessionTypeCode,
  Ka152SessionTypeConfig
> = {
  ICEBREAKER: {
    code: 'ICEBREAKER',
    labelTr: 'Buz Kırıcılar & Takım Kurma',
    labelEn: 'Icebreakers & Team Building',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  THEMATIC_WORKSHOP: {
    code: 'THEMATIC_WORKSHOP',
    labelTr: 'Tematik Yaygın Eğitim Atölyesi',
    labelEn: 'Thematic Non-Formal Workshop',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  INTERCULTURAL_NIGHT: {
    code: 'INTERCULTURAL_NIGHT',
    labelTr: 'Kültür Gecesi & Akran Paylaşımı',
    labelEn: 'Intercultural Evening',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  REFLECTION_EVALUATION: {
    code: 'REFLECTION_EVALUATION',
    labelTr: 'Günlük Yansıtma & Değerlendirme',
    labelEn: 'Daily Reflection & Evaluation',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  YOUTHPASS_SESSION: {
    code: 'YOUTHPASS_SESSION',
    labelTr: 'Youthpass 8 Yetkinlik Oturumu',
    labelEn: 'Youthpass 8 Competences Session',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  LOCAL_ACTION_VISIT: {
    code: 'LOCAL_ACTION_VISIT',
    labelTr: 'Yerel Topluluk Eylemi / Saha Ziyareti',
    labelEn: 'Local Community Action / Field Visit',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
};

// ==============================================================================
// KA153-YOU (Gençlik Çalışanlarının Hareketliliği) Resmi Kurallar ve Formatlar
// ==============================================================================

export const KA153_YOU_RULES = {
  minDurationDays: 2,
  maxDurationDays: 60,
  minParticipants: 1,
  maxParticipants: 50,
  hasUpperAgeLimit: false,
  minDistinctCountries: 2,
} as const;

export type Ka153ActivityFormat =
  | 'TRAINING_COURSE'
  | 'SEMINAR'
  | 'PBA'
  | 'STUDY_VISIT'
  | 'JOB_SHADOWING';

export interface Ka153ActivityFormatConfig {
  code: Ka153ActivityFormat;
  labelTr: string;
  labelEn: string;
  shortLabelTr: string;
  shortLabelEn: string;
  descriptionTr: string;
  descriptionEn: string;
  matchingMobilityGoal: 'STAFF_COURSE_TRAINING' | 'JOB_SHADOWING';
}

export const KA153_ACTIVITY_FORMATS: Record<Ka153ActivityFormat, Ka153ActivityFormatConfig> = {
  TRAINING_COURSE: {
    code: 'TRAINING_COURSE',
    labelTr: 'Eğitim Kursu (Training Course)',
    labelEn: 'Training Course',
    shortLabelTr: 'Eğitim Kursu',
    shortLabelEn: 'Training Course',
    descriptionTr: 'Gençlik çalışanlarının mesleki ve yaygın eğitim yetkinliklerini geliştirmeye yönelik yapılandırılmış eğitim kursu.',
    descriptionEn: 'Structured training programme building professional and non-formal education competences of youth workers.',
    matchingMobilityGoal: 'STAFF_COURSE_TRAINING',
  },
  SEMINAR: {
    code: 'SEMINAR',
    labelTr: 'Seminer ve Tematik Çalıştay (Seminar)',
    labelEn: 'Seminar',
    shortLabelTr: 'Seminer',
    shortLabelEn: 'Seminar',
    descriptionTr: 'Gençlik politikaları, katılım, kapsayıcılık veya dijital dönüşüm üzerine deneyim ve iyi uygulama paylaşımı.',
    descriptionEn: 'Thematic exchange of practices and policy dialogue on youth work, inclusion, participation, or digital youth work.',
    matchingMobilityGoal: 'STAFF_COURSE_TRAINING',
  },
  PBA: {
    code: 'PBA',
    labelTr: 'Ortaklık Kurma Etkinliği (Partnership-Building Activity — PBA)',
    labelEn: 'Partnership-Building Activity (PBA)',
    shortLabelTr: 'Ortaklık Kurma (PBA)',
    shortLabelEn: 'PBA',
    descriptionTr: 'Yeni uluslararası gençlik ortaklıkları ve gelecek Erasmus+ projeleri geliştirmeye odaklı ağ kurma etkinliği.',
    descriptionEn: 'Networking event focused on building new transnational youth partnerships and co-designing future Erasmus+ projects.',
    matchingMobilityGoal: 'STAFF_COURSE_TRAINING',
  },
  STUDY_VISIT: {
    code: 'STUDY_VISIT',
    labelTr: 'Çalışma Ziyareti (Study Visit)',
    labelEn: 'Study Visit',
    shortLabelTr: 'Çalışma Ziyareti',
    shortLabelEn: 'Study Visit',
    descriptionTr: 'Ortak ülkedeki gençlik merkezleri, belediye gençlik birimleri ve STK modellerinin yerinde incelenmesi.',
    descriptionEn: 'On-site exploration of youth centres, municipal youth services, and NGO models in a partner country.',
    matchingMobilityGoal: 'JOB_SHADOWING',
  },
  JOB_SHADOWING: {
    code: 'JOB_SHADOWING',
    labelTr: 'İşbaşı Gözlem (Job Shadowing)',
    labelEn: 'Job Shadowing',
    shortLabelTr: 'İşbaşı Gözlem',
    shortLabelEn: 'Job Shadowing',
    descriptionTr: 'Ortak bir gençlik kuruluşunun günlük operasyonlarına, mentörlük ve saha çalışmasına eşlik ederek öğrenme.',
    descriptionEn: 'Observing and accompanying daily youth work operations, mentoring, and outreach inside a partner organisation.',
    matchingMobilityGoal: 'JOB_SHADOWING',
  },
};

// ==============================================================================
// Multi-Sector Erasmus+ Grant Unit Costs & Travel Distance Matrix (PKG-EXP-28)
// Covers KA121/122 (VET/SCH/ADU), KA151/152/153/154-YOU, and KA131-HED
// ==============================================================================

export type ErasmusGrantGroup = 1 | 2 | 3;

export type ErasmusTravelDistanceBand =
  | 'BAND_10_99'
  | 'BAND_100_499'
  | 'BAND_500_1999'
  | 'BAND_2000_2999'
  | 'BAND_3000_3999'
  | 'BAND_4000_7999'
  | 'BAND_8000_PLUS';

export interface ErasmusTravelBandConfig {
  code: ErasmusTravelDistanceBand;
  minKm: number;
  maxKm: number | null;
  labelTr: string;
  labelEn: string;
  standardEur: number;
  greenEur: number;
  greenSupported: boolean;
}

export const ERASMUS_TRAVEL_DISTANCE_BANDS: Record<
  ErasmusTravelDistanceBand,
  ErasmusTravelBandConfig
> = {
  BAND_10_99: {
    code: 'BAND_10_99',
    minKm: 10,
    maxKm: 99,
    labelTr: '10–99 km',
    labelEn: '10–99 km',
    standardEur: 28,
    greenEur: 56,
    greenSupported: true,
  },
  BAND_100_499: {
    code: 'BAND_100_499',
    minKm: 100,
    maxKm: 499,
    labelTr: '100–499 km',
    labelEn: '100–499 km',
    standardEur: 211,
    greenEur: 285,
    greenSupported: true,
  },
  BAND_500_1999: {
    code: 'BAND_500_1999',
    minKm: 500,
    maxKm: 1999,
    labelTr: '500–1999 km',
    labelEn: '500–1999 km',
    standardEur: 309,
    greenEur: 417,
    greenSupported: true,
  },
  BAND_2000_2999: {
    code: 'BAND_2000_2999',
    minKm: 2000,
    maxKm: 2999,
    labelTr: '2000–2999 km',
    labelEn: '2000–2999 km',
    standardEur: 395,
    greenEur: 535,
    greenSupported: true,
  },
  BAND_3000_3999: {
    code: 'BAND_3000_3999',
    minKm: 3000,
    maxKm: 3999,
    labelTr: '3000–3999 km',
    labelEn: '3000–3999 km',
    standardEur: 580,
    greenEur: 785,
    greenSupported: true,
  },
  BAND_4000_7999: {
    code: 'BAND_4000_7999',
    minKm: 4000,
    maxKm: 7999,
    labelTr: '4000–7999 km',
    labelEn: '4000–7999 km',
    standardEur: 1188,
    greenEur: 1188,
    greenSupported: false,
  },
  BAND_8000_PLUS: {
    code: 'BAND_8000_PLUS',
    minKm: 8000,
    maxKm: null,
    labelTr: '8000 km ve üzeri',
    labelEn: '8000 km or more',
    standardEur: 1735,
    greenEur: 1735,
    greenSupported: false,
  },
};

export interface CountryGroupLivingRates {
  group: ErasmusGrantGroup;
  labelTr: string;
  labelEn: string;
  vetStaffDailyEur: number;
  vetLearnerDailyEur: number;
  schStaffDailyEur: number;
  schPupilDailyEur: number;
  aduStaffDailyEur: number;
  aduLearnerDailyEur: number;
  ka152YouthDailyEur: number;
  ka153YouthWorkerDailyEur: number;
  hedSmpMonthlyBaseEur: number;
}

export const ERASMUS_COUNTRY_GROUP_RATES: Record<
  ErasmusGrantGroup,
  CountryGroupLivingRates
> = {
  1: {
    group: 1,
    labelTr: 'Grup 1 (Yüksek Yaşam Maliyetli Ülkeler)',
    labelEn: 'Group 1 (High Living Cost Countries)',
    vetStaffDailyEur: 191,
    vetLearnerDailyEur: 106,
    schStaffDailyEur: 191,
    schPupilDailyEur: 79,
    aduStaffDailyEur: 191,
    aduLearnerDailyEur: 106,
    ka152YouthDailyEur: 71,
    ka153YouthWorkerDailyEur: 83,
    hedSmpMonthlyBaseEur: 600,
  },
  2: {
    group: 2,
    labelTr: 'Grup 2 (Orta Yaşam Maliyetli Ülkeler)',
    labelEn: 'Group 2 (Medium Living Cost Countries)',
    vetStaffDailyEur: 169,
    vetLearnerDailyEur: 94,
    schStaffDailyEur: 169,
    schPupilDailyEur: 70,
    aduStaffDailyEur: 169,
    aduLearnerDailyEur: 94,
    ka152YouthDailyEur: 58,
    ka153YouthWorkerDailyEur: 73,
    hedSmpMonthlyBaseEur: 540,
  },
  3: {
    group: 3,
    labelTr: 'Grup 3 (Düşük Yaşam Maliyetli Ülkeler)',
    labelEn: 'Group 3 (Lower Living Cost Countries)',
    vetStaffDailyEur: 148,
    vetLearnerDailyEur: 82,
    schStaffDailyEur: 148,
    schPupilDailyEur: 62,
    aduStaffDailyEur: 148,
    aduLearnerDailyEur: 82,
    ka152YouthDailyEur: 45,
    ka153YouthWorkerDailyEur: 63,
    hedSmpMonthlyBaseEur: 450,
  },
};

export const ERASMUS_GRANT_RULES = {
  day15ReductionFactor: 0.7,
  day15ThresholdDays: 14,
  standardOrgSupportPerParticipantEur: 350,
  groupMobilityOrgSupportPerParticipantEur: 100,
  ka153OrgSupportPerParticipantEur: 100,
  inclusionOrgSupportPerParticipantEur: 125,
  staffCourseFeeDailyEur: 80,
  staffCourseFeeMaxDaysPerParticipant: 10,
  staffCourseFeeMaxEurPerParticipant: 800,
  staffCourseFeeProjectWarningDays: 20,
  apvUnitSupportPerParticipantEur: 680,
  hedTraineeshipTopUpMonthlyEur: 150,
  hedFewerOpportunitiesTopUpMonthlyEur: 250,
  hedShortTermDailyDays1To14Eur: 79,
  hedShortTermDailyDays15To30Eur: 56,
  hedShortTermInclusion5To14Eur: 100,
  hedShortTermInclusion15To30Eur: 150,
  ka154MonthlyManagementEur: 500,
  ka154CoachingDailyEur: 241,
  ka154MaxCoachingDays: 12,
  ka154PhysicalEventPerParticipantEur: 100,
  ka154MaxGrantCeilingEur: 60000,
  maxGreenTravelExtraDays: 4,
} as const;
