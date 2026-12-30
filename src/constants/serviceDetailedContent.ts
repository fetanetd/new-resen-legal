export interface ServiceSection {
  title: string;
  subtitle?: string;
  paragraphs: string[];
  bulletPoints?: {
    title: string;
    description: string;
    statuteRef?: string;
  }[];
  calloutBox?: {
    type: 'advisory' | 'warning' | 'strategy';
    title: string;
    content: string;
  };
  tableData?: {
    headers: string[];
    rows: string[][];
  };
}

export interface ServiceRelatedArticleRef {
  slug: string;
  title: string;
  badge: string;
  description: string;
}

export interface DetailedServiceContent {
  id: string;
  wordCountTarget: string;
  metaKeywords: string[];
  leadSummary: {
    tr: string;
    en: string;
  };
  sections: {
    tr: ServiceSection[];
    en: ServiceSection[];
  };
  relatedArticles: {
    tr: ServiceRelatedArticleRef[];
    en: ServiceRelatedArticleRef[];
  };
  faqList: {
    tr: { question: string; answer: string }[];
    en: { question: string; answer: string }[];
  };
}

export const PRIORITY_SERVICE_IDS = [
  'citizenship-immigration-law',
  'global-mobility-visa',
  'real-estate-property-law',
  'commercial-corporate-law',
  'inheritance-private-client',
  'family-matrimonial-law',
  'data-protection-law',
  'human-rights-administrative',
  'labor-employment-law'
] as const;

export const PRIORITY_SERVICES_DETAILED_CONTENT: Record<string, DetailedServiceContent> = {
  'citizenship-immigration-law': {
    id: 'citizenship-immigration-law',
    wordCountTarget: '1,200 - 1,450 words',
    metaKeywords: [
      'Türk vatandaşlığı başvurusu',
      'yatırım yoluyla vatandaşlık',
      '5901 sayılı kanun',
      '6458 sayılı YUKK',
      'oturum izni uzatma',
      'sınır dışı kararı iptal davası',
      'deport kaldırma',
      'uygunluk belgesi gayrimenkul',
      'Danıştay vatandaşlık iptali kararları',
      'insani ikamet izni',
      'aile ikamet izni',
      '18 yaşından sonra soybağı vatandaşlık'
    ],
    leadSummary: {
      tr: 'Resen Hukuk & Danışmanlık; 5901 sayılı Türk Vatandaşlığı Kanunu ve 6458 sayılı Yabancılar ve Uluslararası Koruma Kanunu (YUKK) çerçevesinde, yatırım ve evlilik yoluyla vatandaşlık başvuruları, Mavi Kart (5901 sayılı Kanun) işlemleri, ikamet ve çalışma izinleri, ikamet izni reddine karşı iptal davaları ile sınır dışı kararları ve tahdit kodlarının (Ç, G, N, V) kaldırılması süreçlerinde hukuki danışmanlık ve temsil sunar.',
      en: 'Based in Türkiye and advising clients internationally, Resen Legal provides structured legal representation under the Turkish Citizenship Law No. 5901 and the Law on Foreigners and International Protection No. 6458 (LFIP). Our scope covers citizenship by investment and marriage, Blue Card (Law No. 5901) advisory, residence and work permits, residence permit rejection annulment lawsuits, deportation defence, and Restriction Code (Ç, G, N, V) and entry ban removal.'
    },
    sections: {
      tr: [
        {
          title: '1. Yatırım Yoluyla Türk Vatandaşlığı ve Hukuki Denetim Mimarisi',
          subtitle: 'Mevzuat: 5901 Sayılı Türk Vatandaşlığı Kanunu m.12 ve Uygulama Yönetmeliği m.20',
          paragraphs: [
            'Türkiye’de yatırım yoluyla istisnai vatandaşlık kazanımı; en az 400.000 Amerikan Doları veya karşılığı döviz tutarındaki taşınmazın tapu siciline 3 yıl satılmama şerhi konularak iktisap edilmesi, en az 500.000 Amerikan Doları tutarında mevduatın Türk bankalarında 3 yıl tutulması veya eşdeğer fon araçlarının satın alınması esasına dayanır. İlk kritik hukuki eşik, ilgili bakanlıktan "Uygunluk Belgesi" (Certificate of Conformity) temin edilmesidir.',
            'Yatırım bedelinin transferinde Döviz Alım Belgesi (DAB) tanzimi, değerleme raporlarının SPK lisanslı uzmanlarca mevzuata tam uyumlu hazırlanması ve banka blokaj metinleri büromuzca bizzat yürütülür. Gayrimenkulün geçmişindeki haciz, ipotek, hisse uyuşmazlıkları ve imar kısıtlamaları taranarak yatırımcının sermayesi teminat altına alınır.',
            'Büromuzun "Yatırım Yoluyla Türk Vatandaşlığı Hukuki Rehberi" çalışmasında da vurguladığımız üzere; SPK değerleme tutarı, DAB döviz kaydı ve tapudaki resmi satış bedeli birbirini kuruşu kuruşuna teyit etmelidir. Usuli hatalar başvurunun reddine ve sürecin kilitlenmesine yol açabilir.'
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Kritik İnceleme Noktası: Değerleme ve Ödeme Zinciri',
            content: 'Banka dekontlarındaki açıklamalar, DAB belgesi döviz kayıtları ve tapu resmi senedindeki beyanlar birebir örtüşmelidir. Yapılacak en küçük usuli hata Uygunluk Belgesi talebinin reddedilmesine neden olabilir.'
          }
        },
        {
          title: '2. Vatandaşlığın İptali ve Geri Alınması Uyuşmazlıkları (Danıştay İçtihatları)',
          subtitle: '5901 Sayılı Kanun m.31 (İptal) ile m.40 (Geri Alma) Arasındaki Hayati Ayrım',
          paragraphs: [
            'Geçmişe dönük güvenlik ve değerleme teftişleri sonucunda tesis edilen vatandaşlık iptalleri ciddi hukuki ihtilaflara yol açmaktadır. 5901 sayılı Kanun m.31, vatandaşlığın yalan beyan veya önemli hususları gizlemek suretiyle kazanılması halinde "iptal" edileceğini düzenlerken; m.40, idarenin kendi açık hatası sebebiyle kararı geri almasını düzenler.',
            'Danıştay’ın yerleşik içtihatlarına göre, vatandaşlığın iptali için somut, yeterli ve hukuken denetlenebilir deliller zorunludur. Soyut güvenlik değerlendirmeleri veya değerleme raporundaki kur farkları iptal sebebi yapılamaz. Ayrıca, yatırımcı hakkındaki bir işlem dürüst niyetli eş ve çocuklara sirayet ettirilemez; her fert bağımsız değerlendirilir.',
            'Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü ile İçişleri Bakanlığı iptal işlemlerine karşı yetkili Ankara İdare Mahkemelerinde yürütmenin durdurulması istemli iptal davaları açıyoruz. Detaylı analiz için "Kazanılan Türk Vatandaşlığının İptali ve Geri Alınması Davaları" incelememize başvurabilirsiniz.'
          ],
          bulletPoints: [
            {
              title: 'İdare Mahkemesinde 60 Günlük Dava Süresi',
              description: 'İptal veya geri alma kararlarına karşı, tebliğden itibaren 60 gün içinde yürütmeyi durdurma talepli iptal davası açılmalıdır.',
              statuteRef: '2577 sayılı İYUK m.7 ve m.27'
            },
            {
              title: 'Kazanılmış Hakların ve Masumiyetin Korunması',
              description: 'İdarenin tek taraflı tasarruflarına karşı Danıştay ve AYM kararları emsal gösterilerek mülkiyet ve vatandaşlık bağı savunulur.'
            }
          ]
        },
        {
          title: '3. İkamet İzinleri Mimarisi, Uzatma Süreçleri ve Ret Kararlarına Karşı Yargı Yolu',
          subtitle: '6458 Sayılı Kanun m.31-33 Kısa Dönem, Taşınmaz, Turizm ve Uzatma Mimarisi',
          paragraphs: [
            'Türkiye’de ikamet izinleri; taşınmaz iktisabı, turistik amaç, ticari bağlantı, aile birleşimi, öğrenim ve insani gerekçelerle sınıflandırılmıştır. Göç İdaresi Başkanlığı tarafından uygulanan 200.000 USD değerleme eşiği ve kapalı mahalle kotaları, dosya sunulmadan önce titiz strateji gerektirir.',
            'İkamet izinlerinin uzatılmasında, mevcut iznin bitişine 60 gün kalmasından itibaren uzatma başvurusu yapılmalıdır. Yabancının UETS elektronik tebligat adresi alması ve Nüfus Müdürlüğü Mekansal Adres Kayıt Sistemi’ne (MAKS) tescilli konutta fiilen ikamet ettiğini kanıtlaması zorunludur.',
            'Ret tebliğ edildiğinde yabancıya 10 gün içinde Türkiye’yi terk etmesi ihtar edilir. Bu tebligata karşı 60 gün içinde İdare Mahkemesinde Yürütmenin Durdurulması talepli iptal davası açılarak yasal kalış korunur. Rehberlerimiz: "Türkiye’de İkamet İzni Türleri" ve "Türkiye’de İkamet İzni Uzatma Başvurusu".'
          ]
        },
        {
          title: '4. Sınır Dışı (Deport), İdari Gözetim ve Tahdit Kodlarının (Ç, G, N, V) Kaldırılması',
          subtitle: 'Ç, G, N ve V Tahdit Kodları, Giriş Yasağının Kaldırılması ve Geri Gönderme Merkezi (GGM) Süreçleri',
          paragraphs: [
            'Kamu düzeni veya güvenliği gerekçeleriyle verilen sınır dışı etme kararları (YUKK m.54) ve idari gözetim kararları (YUKK m.57), kişi hürriyetini doğrudan etkileyen idari işlemlerdir. Resen Hukuk, Geri Gönderme Merkezlerinde (GGM) tutulan yabancılar için idari ve yargısal başvuru süreçlerini yürütür.',
            'Sınır dışı etme kararına karşı tebliğden itibaren 7 gün içinde yetkili İdare Mahkemesinde dava açılması, YUKK m.53/3 kapsamındaki yasal koşullar çerçevesinde mahkeme karar verene kadar sınır dışı işlemini durdurur. İdari gözetim kararlarına karşı ise Sulh Ceza Hakimliğine itiraz edilerek idari gözetime alternatif yükümlülükler talep edilir.',
            'Türkiye’ye giriş yasağı doğuran Ç (vize/ikamet ihlali ve adli işlemler: Ç-113, Ç-114, Ç-141 vb.), G (genel güvenlik ve kamu düzeni: G-87, G-82 vb.), N (ön izin şartı: N-82, N-99) ve V (ikamet ve çalışma izni kısıtlamaları: V-68, V-71, V-84) kategorilerindeki tahdit kodlarının kaldırılması için idari başvurular ve İdare Mahkemesinde iptal davaları yürütülür. Detaylar: "Sınır Dışı (Deport) Kararı ve İdari Gözetim Süreci".'
          ],
          calloutBox: {
            type: 'warning',
            title: '7 Günlük Hak Düşürücü Süreye Dikkat Ediniz',
            content: 'Sınır dışı (deport) kararlarında dava açma süresi genel 60 gün değil, yalnızca 7 gündür. Bu süre kaçırıldığında sınır dışı işleminin icrası gündeme gelebilir.'
          }
        },
        {
          title: '5. Aile Birleşimi ve İnsani İkamet İzni (YUKK m.34 & m.46)',
          subtitle: 'Aile Bütünlüğünün Korunması ve İnsani Gerekçelerle İkamet Başvuruları',
          paragraphs: [
            'Türk vatandaşlarının veya ikamet izni sahiplerinin yabancı eş ve reşit olmayan çocukları için düzenlenen Aile İkamet İzni (YUKK m.34), aile birliğinin yasal çerçevede korunmasını sağlar. Destekleyicinin gelir, sağlık sigortası ve adli sicil belgeleri mevzuata uygun şekilde dosyalanır.',
            'Menşe ülkesinde ciddi risk bulunan, seyahat etmesi tıbben mümkün olmayan veya sınır dışı kararı alınmış olsa dahi çıkışı fiilen imkânsız olan yabancılar için YUKK m.46 kapsamında İnsani İkamet İzni başvuruları hazırlanır. Detaylar: "Türkiye’de Aile Birleşimi İkamet İzni" ve "Türkiye’de İnsani İkamet İzni Nasıl Alınır".'
          ]
        },
        {
          title: '6. Evlilik ve Soybağı ile Türk Vatandaşlığı ve Mavi Kart (5901 Sayılı Kanun) Danışmanlığı',
          subtitle: '5901 Sayılı Kanun m.7 (Soybağı), m.16 (Evlilik) ve m.28 (Mavi Kart) Süreçleri',
          paragraphs: [
            'Bir Türk vatandaşı ile en az 3 yıldır evli olan ve evliliği devam eden yabancılar, 5901 sayılı Kanun m.16 uyarınca aile birliği içinde yaşama ve kamu güvenliği kriterlerini sağlamaları hâlinde evlilik yoluyla Türk vatandaşlığına başvurabilir. Türk vatandaşı anne veya babadan doğan kişilerin 18 yaşından sonra soybağı ile vatandaşlık tescili ise m.7 çerçevesinde nüfus ve yargı süreçleriyle yürütülür.',
            'Doğumla Türk vatandaşı olup çıkma izni almak suretiyle Türk vatandaşlığını kaybedenler ve kanunda belirtilen altsoyları için 5901 sayılı Kanun m.28 kapsamında düzenlenen Mavi Kart başvuruları, Mavi Kartlılar Kütüğü kayıtları ve Türkiye’deki ikamet, çalışma, taşınmaz ve miras haklarına ilişkin hukuki danışmanlık sağlanmaktadır.'
          ],
          bulletPoints: [
            {
              title: 'Evlilik Yoluyla Türk Vatandaşlığı',
              description: '3 yıllık evlilik süresi, fiili birlikte yaşam incelemesi, komisyon mülakatı ve ret kararlarına karşı yargı yolları.',
              statuteRef: '5901 sayılı Kanun m.16'
            },
            {
              title: 'Mavi Kart (5901 Sayılı Kanun m.28) Danışmanlığı',
              description: 'Mavi Kart edinimi, altsoy tescili ve Mavi Kart sahiplerinin Türkiye’deki hukuki statüsüne ilişkin danışmanlık.',
              statuteRef: '5901 sayılı Kanun m.28'
            }
          ]
        }
      ],
      en: [
        {
          title: '1. Turkish Citizenship by Investment & Legal Due Diligence',
          subtitle: 'Governed by Law No. 5901 Article 12 and Enforcement Regulation Article 20',
          paragraphs: [
            'Acquiring Turkish citizenship through exceptional investment requires acquiring real estate valued at no less than USD 400,000 (with a mandatory 3-year non-sale registry annotation), depositing USD 500,000 in Turkish banks for 3 years, or subscribing to sovereign debt instruments. The initial cornerstone is obtaining a formal Certificate of Conformity from the Ministry of Environment, Urbanization and Climate Change.',
            'Our legal counsel oversees every nuance: Foreign Exchange Purchase Certificate (DAB) issuance, SPK-licensed certified property valuations, clear-title verifications, and escrow transfers. Prior to acquisition, we inspect encumbrances, judicial liens, zoning limits, and condominium records to secure both capital and naturalization validity.',
            'As highlighted in our "Turkish Citizenship by Investment Legal Guide", the certified appraisal value, DAB records, and declared title deed price must demonstrate exact alignment. Technical deficiencies trigger immediate ministerial rejections.'
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Audit Warning: Valuation & Payment Alignment',
            content: 'Bank receipts, DAB records, and title deed declarations must exhibit exact transaction harmony. Discrepancies between valuation figures and wire transcripts are the leading cause of Conformity Certificate rejections.'
          }
        },
        {
          title: '2. Citizenship Revocation & Annulment Defense (Council of State Jurisprudence)',
          subtitle: 'The Strategic Divide between Law No. 5901 Article 31 and Article 40',
          paragraphs: [
            'Recent administrative audits targeting retroactive citizenship grants have led to widespread revocation proceedings. Law No. 5901 Article 31 governs the annulment of citizenship acquired through fraudulent disclosures. Article 40 of Law No. 5901 concerns the withdrawal of citizenship acquisition or loss decisions where it is later understood that the legal conditions were not fulfilled or that the decision was issued repeatedly. Each case requires a separate assessment of the original legal basis, administrative file, and the reason relied upon by the authority.',
            'According to settled Council of State (Danıştay) precedents, revocation mandates concrete, verifiable, and legally substantiated findings. Vague intelligence notations or minor valuation currency variances do not constitute legitimate grounds for revocation. The effect of a citizenship cancellation or annulment decision on spouses and children depends on whether their citizenship was acquired independently or derivatively through the principal applicant. The legal position of each family member must therefore be assessed separately under Law No. 5901, including Article 32.',
            'Resen Legal formulates tailored legal strategies and initiates urgent annulment actions and stay of execution requests against cancellation decrees. Actions are filed before the competent administrative court, often Ankara depending on the issuing authority and the administrative act in question, subject to current legislation and administrative practice. Read our authoritative brief: "Annulment & Revocation of Granted Turkish Citizenship: Court Precedents".'
          ],
          bulletPoints: [
            {
              title: 'Strict 60-Day Litigation Window',
              description: 'Lawsuits demanding stay of execution against citizenship revocation orders must be lodged within 60 days of official notification.',
              statuteRef: 'Law on Administrative Procedure No. 2577 Arts. 7 & 27'
            },
            {
              title: 'Preservation of Acquired Rights',
              description: 'We argue constitutional protections, property guarantees, and fundamental citizenship security under ECHR jurisprudence.'
            }
          ]
        },
        {
          title: '3. Residence Permit Architecture, Extension Protocols & Injunctions',
          subtitle: 'Law No. 6458 (LFIP) Short-Term, Real Estate, Tourism, and Extension Compliance',
          paragraphs: [
            'Residence permits are categorized into real estate ownership, tourism, business connectivity, family reunification, higher education, and humanitarian relief. With recent regulatory hurdles, including the USD 200,000 real estate valuation floor and closed neighborhood quotas, applications require proactive dossier design before filing with the Migration Directorate (PMM).',
            'For residence permit extensions, applications must be submitted within 60 days prior to permit expiration. Applicants must also secure a registered National Electronic Notification System (UETS) address and establish verifiable residency within the Civil Registry’s Spatial Address Registration System (MAKS).',
            'Upon rejection, foreigners receive a notice compelling departure within 10 days. Lodging an annulment lawsuit in the Administrative Court with a Stay of Execution request within 60 days legally protects residents from deportation. Consult our guides: "Turkish Residence Permits: Strategic Overview" and "How to Renew a Turkish Residence Permit".'
          ]
        },
        {
          title: '4. Deportation Defence, Administrative Detention & Restriction Code (Ç, G, N, V) Removal',
          subtitle: 'Entry Ban Removal, Restriction Codes (Ç, G, N, V) & Removal Centre (GGM) Procedures',
          paragraphs: [
            'Deportation orders (LFIP Art. 54) and administrative detention decisions (LFIP Art. 57) directly affect personal liberty and lawful stay. Resen Legal handles administrative and judicial applications for foreign nationals held at Removal Centres (Geri Gönderme Merkezleri, GGM) across Türkiye.',
            'Filing an annulment lawsuit before the competent administrative court within 7 calendar days of deportation notification generally suspends removal proceedings by operation of law pending judicial resolution, subject to statutory criteria under LFIP Art. 53. For administrative detention, petitions are submitted to the competent Criminal Judgeship of Peace requesting release or alternative reporting obligations.',
            'We handle administrative removal applications and annulment lawsuits for entry bans and Restriction Codes across all categories, including Ç codes (visa/residence violations and judicial matters such as Ç-113, Ç-114, Ç-141), G codes (public order and security such as G-87, G-82), N codes (prior entry permission codes such as N-82, N-99), and V codes (residence and address/permit restrictions such as V-68, V-71, V-84), before the competent administrative courts. Review our publication: "Deportation Decisions & Administrative Detention in Turkey".'
          ],
          calloutBox: {
            type: 'warning',
            title: 'Critical 7-Day Deadline',
            content: 'Deportation appeals must be filed within 7 days, unlike the standard 60-day administrative litigation window. Missing this statutory timeframe may allow enforcement of removal.'
          }
        },
        {
          title: '5. Family Reunification & Humanitarian Residence Permits (LFIP Arts. 34 & 46)',
          subtitle: 'Family Unity Protections & Humanitarian Residence Applications',
          paragraphs: [
            'Family Residence Permits granted to foreign spouses and minor children of Turkish nationals or valid permit holders protect family unity under Turkish law. Filings require comprehensive health insurance, clean criminal records, and verifiable sponsor income meeting statutory thresholds.',
            'Foreign nationals who cannot return to their country of origin due to serious humanitarian grounds, medical conditions, or non-refoulement protections may apply for a Humanitarian Residence Permit under Article 46 of Law No. 6458, subject to administrative approval. Explore our publications: "Family Reunification Residence Permits in Turkey" and "How to Obtain a Humanitarian Residence Permit in Turkey".'
          ]
        },
        {
          title: '6. Citizenship by Marriage, Lineage Registration & Blue Card (Law No. 5901) Advisory',
          subtitle: 'Law No. 5901 Art. 7 (Lineage), Art. 16 (Marriage) & Art. 28 (Blue Card)',
          paragraphs: [
            'Foreign nationals who have been married to a Turkish citizen for at least 3 years in an ongoing marriage may apply for Turkish citizenship by marriage under Article 16 of Law No. 5901, subject to cohabitation, security review, and commission interview requirements. Individuals born to a Turkish parent may also seek lineage-based registration under Article 7, including after age 18.',
            'We advise former Turkish citizens by birth who renounced citizenship with official exit permission, as well as their statutory descendants, on Blue Card (Law No. 5901 Art. 28) issuance, Blue Card Registry records, and associated residence, work, property, and inheritance rights in Türkiye.'
          ],
          bulletPoints: [
            {
              title: 'Turkish Citizenship by Marriage',
              description: '3-year marriage requirement, cohabitation verification, commission interview preparation, and judicial remedies against rejections.',
              statuteRef: 'Law No. 5901 Art. 16'
            },
            {
              title: 'Blue Card (Law No. 5901) Advisory',
              description: 'Blue Card applications, descendant registration in the Blue Card Registry, and legal guidance on statutory rights in Türkiye.',
              statuteRef: 'Law No. 5901 Art. 28'
            }
          ]
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'yatirim-yoluyla-kazanilan-turk-vatandasliginin-iptali-ve-geri-alinmasi',
          title: 'Kazanılan Türk Vatandaşlığının İptali ve Geri Alınması Davaları',
          badge: 'Danıştay İçtihatları',
          description: '5901 sayılı Kanun m.31 ve m.40 kapsamında idari iptallere karşı yürütmeyi durdurma ve dava stratejisi.'
        },
        {
          slug: 'turkish-citizenship-by-investment-legal-guide',
          title: 'Yatırım Yoluyla Türk Vatandaşlığı Hukuki Rehberi',
          badge: 'Yatırım & Vatandaşlık',
          description: 'Gayrimenkul alımı, $400.000 barajı, Uygunluk Belgesi ve tapu süreçlerinin adım adım analizi.'
        },
        {
          slug: 'turkiyede-sinir-disi-karari-ve-idari-gozetim-sureci',
          title: 'Sınır Dışı (Deport) Kararı ve İdari Gözetim Süreci',
          badge: 'Deport Savunması',
          description: '7 günlük dava açma süresi, GGM tahliye başvuruları ve tahdit kodlarının kaldırılması.'
        },
        {
          slug: 'turkiyede-ikamet-izni-turleri-kritik-farklar-ve-basvuru-rehberi',
          title: 'Türkiye’de İkamet İzni Türleri ve Ret Kararlarına Karşı Yargı Yolu',
          badge: 'Oturum İzinleri',
          description: 'Taşınmaz, turistik ve insani ikamet izinlerinde güncel kriterler ve mahkeme süreçleri.'
        },
        {
          slug: 'turkiyede-ikamet-izni-uzatma-basvurusu-nasil-yapilir',
          title: 'Türkiye’de İkamet İzni Uzatma Başvurusu Nasıl Yapılır?',
          badge: 'Oturum Uzatma',
          description: '60 günlük başvuru süresi, UETS elektronik tebligat ve adres tescil zorunlulukları.'
        },
        {
          slug: 'turkey-family-reunification-residence-permit-spouse-child',
          title: 'Türkiye’de Aile Birleşimi İkamet İzni Rehberi',
          badge: 'Aile İkameti',
          description: 'Destekleyici kriterleri, gelir ve sigorta şartları ile eş ve çocukların hakları.'
        },
        {
          slug: 'babasi-turk-olan-kisinin-18-yasindan-sonra-turk-vatandasliginin-tescili',
          title: '18 Yaşından Sonra Soybağı ile Türk Vatandaşlığı Tescili',
          badge: 'Soybağı Tescili',
          description: 'Evlilik dışı doğum, babalık davası, DNA raporu ve Nüfus Müdürlüğü başvuru adımları.'
        },
        {
          slug: 'turkiyede-insani-ikamet-izni-nasil-alinir',
          title: 'Türkiye’de İnsani İkamet İzni Nasıl Alınır?',
          badge: 'İnsani İkamet',
          description: '6458 sayılı YUKK m.46, sınır dışı edilememe halleri ve olağanüstü koruma şartları.'
        }
      ],
      en: [
        {
          slug: 'yatirim-yoluyla-kazanilan-turk-vatandasliginin-iptali-ve-geri-alinmasi',
          title: 'Annulment & Revocation of Granted Turkish Citizenship: Court Precedents',
          badge: 'Litigation & Defense',
          description: 'Defense mechanics against administrative revocation under Law No. 5901 Articles 31 and 40.'
        },
        {
          slug: 'turkish-citizenship-by-investment-legal-guide',
          title: 'Turkish Citizenship by Investment: The Comprehensive Legal Guide',
          badge: 'Investment Naturalization',
          description: 'Detailed roadmap on the USD 400K real estate threshold, conformity certification, and land registry clearance.'
        },
        {
          slug: 'turkiyede-sinir-disi-karari-ve-idari-gozetim-sureci',
          title: 'Deportation Decisions & Administrative Detention in Turkey',
          badge: 'Removal Defense',
          description: 'Crucial 7-day court appeal timeline, removal center release procedures, and entry ban removals.'
        },
        {
          slug: 'turkiyede-ikamet-izni-turleri-kritik-farklar-ve-basvuru-rehberi',
          title: 'Turkish Residence Permits: Strategic Guide & Rejection Remedies',
          badge: 'Residency Guidance',
          description: 'Navigating real estate criteria, quota limits, and administrative court stay of execution filings.'
        },
        {
          slug: 'turkiyede-ikamet-izni-uzatma-basvurusu-nasil-yapilir',
          title: 'How to Renew a Turkish Residence Permit: Deadlines & UETS Compliance',
          badge: 'Residency Renewal',
          description: 'The 60-day renewal timeline, electronic postal notifications, and civil registry address verification.'
        },
        {
          slug: 'turkey-family-reunification-residence-permit-spouse-child',
          title: 'Family Reunification Residence Permits in Turkey',
          badge: 'Family Reunification',
          description: 'Sponsor qualification, medical insurance mandates, and derivative residency rights for spouses and children.'
        },
        {
          slug: 'babasi-turk-olan-kisinin-18-yasindan-sonra-turk-vatandasliginin-tescili',
          title: 'Registration of Turkish Citizenship by Paternity After Age 18',
          badge: 'Lineage Naturalization',
          description: 'Out-of-wedlock birth determinations, DNA evidence, paternity lawsuits, and civil registry naturalization.'
        },
        {
          slug: 'turkiyede-insani-ikamet-izni-nasil-alinir',
          title: 'How to Obtain a Humanitarian Residence Permit in Turkey',
          badge: 'Humanitarian Relief',
          description: 'LFIP Article 46 statutory criteria, non-refoulement protections, and exceptional residency grants.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'Yatırım yoluyla vatandaşlık başvurusunda birden fazla tapu birleştirilebilir mi?',
          answer: 'Evet; aynı gün veya farklı zamanlarda satın alınan birden fazla gayrimenkulün toplam bedeli en az 400.000 Amerikan Doları karşılığına ulaşıyorsa tek bir dosyada birleştirilerek Uygunluk Belgesi alınabilir. Ancak taşınmazların SPK değerleme raporlarının da bu toplamı teyit etmesi ve her bir tapu için DAB belgesinin düzenlenmiş olması zorunludur.'
        },
        {
          question: 'Kazanılmış Türk vatandaşlığı hangi durumlarda iptal edilir ve dava süresi nedir?',
          answer: '5901 sayılı Kanun m.31 uyarınca vatandaşlık; yalan beyan veya önemli hususların gizlenmesi suretiyle kazanılmışsa iptal edilebilir. Bu karara karşı tebliğden itibaren 60 gün içinde Ankara İdare Mahkemelerinde yürütmenin durdurulması istemli iptal davası açılmalıdır. İptal kararı aile fertlerine otomatik olarak uygulanamaz.'
        },
        {
          question: 'İkamet izni reddedilen bir yabancı ne kadar süre içinde dava açmalıdır?',
          answer: 'Ret kararının tebliğ edildiği tarihten itibaren 60 gün içinde yetkili İdare Mahkemesinde yürütmenin durdurulması istemli iptal davası açılmalıdır. Ancak tebliğde 10 günlük terk süresi yer aldığı için, dava ve yürütmeyi durdurma talebinin derhal mahkemeye intikal ettirilmesi önerilir.'
        },
        {
          question: 'Sınır dışı (deport) kararına karşı açılan dava sınır dışı işlemini otomatik durdurur mu?',
          answer: 'Evet. 6458 sayılı Kanun m.53/3 uyarınca, sınır dışı etme kararına karşı 7 gün içinde açılan iptal davası, mahkemece karar verilinceye kadar sınır dışı etme işlemini kanunen kendiliğinden durdurur (kamu güvenliği ve terör istisnaları hariç).'
        }
      ],
      en: [
        {
          question: 'Can multiple property acquisitions be combined for the USD 400,000 threshold?',
          answer: 'Yes. Multiple real estate purchases whose aggregate valuation equals or exceeds USD 400,000 can be consolidated to obtain a unified Certificate of Conformity, provided certified SPK valuations and DAB records authenticate the cumulative value.'
        },
        {
          question: 'Under what circumstances can granted Turkish citizenship be revoked?',
          answer: 'Pursuant to Law No. 5901 Art. 31, citizenship can only be annulled if acquired through fraudulent disclosure or concealment of material facts. Annulments must be contested within 60 days before the Ankara Administrative Courts with an urgent stay of execution request.'
        },
        {
          question: 'What is the exact litigation deadline for a rejected residence permit?',
          answer: 'An annulment lawsuit requesting a stay of execution must be submitted to the Administrative Court within 60 days of formal service. Because departure is demanded within 10 days, immediate court filings are essential.'
        },
        {
          question: 'Does filing an appeal against a deportation order suspend removal automatically?',
          answer: 'Yes. Pursuant to Article 53/3 of Law No. 6458, filing an annulment action within the mandatory 7-day period suspends removal proceedings by operation of law until judicial adjudication.'
        }
      ]
    }
  },

  'global-mobility-visa': {
    id: 'global-mobility-visa',
    wordCountTarget: '1,200 - 1,500 words',
    metaKeywords: [
      'Portekiz D7 vizesi',
      'Portekiz D8 dijital göçebe vizesi',
      'Portekiz D2 girişimci vizesi',
      'İngiltere şirket kuruluşu',
      'UK Innovator Founder',
      'UK Self-Sponsorship',
      'Schengen vize reddi itiraz',
      'küresel oturum danışmanlığı',
      'İngiltere ev alımı vergi SDLT',
      'İspanya Golden Visa',
      'AIMA oturum kartı',
      'çifte vergilendirmeyi önleme ÇVÖA'
    ],
    leadSummary: {
      tr: 'Türkiye merkezli olarak uluslararası ölçekte danışmanlık sunan Resen Hukuk & Danışmanlık; 6735 sayılı Uluslararası İşgücü Kanunu kapsamındaki Türkiye çalışma izinleri ve muafiyetleri (ev hizmetleri/bakım, turizm ve konaklama, kilit personel/yatırımcı muafiyetleri ile 2527 sayılı Kanun kapsamındaki Türk soylu yabancılar) ile Portekiz (D7, D8, D2), Birleşik Krallık ve Schengen vize ve oturum süreçlerinde yapılandırılmış hukuki danışmanlık sunar.',
      en: 'Based in Türkiye and advising clients internationally, Resen Legal provides structured legal advisory on Turkish work permits and exemptions under Law No. 6735 (domestic care, hospitality and tourism sectors, key personnel and investor exemptions, and Law No. 2527 Turkish-origin foreigner work rights), alongside European Union residency pathways (Portugal D7, D8, D2), UK corporate mobility coordination, and administrative appeals against consular visa refusals.'
    },
    sections: {
      tr: [
        {
          title: '1. Portekiz Oturum Programları: D7, D8 ve D2 Vizesi Hukuki Mimarisi',
          subtitle: 'AIMA Entegrasyonu, Portekiz Konsoloslukları ve 5 Yılda AB Vatandaşlığı Yolu',
          paragraphs: [
            'Portekiz, Avrupa Birliği içinde sağladığı 5 yıl sonunda vatandaşlık başvurusu hakkı ve Schengen serbest dolaşım ayrıcalığı ile uluslararası yatırımcıların ve profesyonellerin ilk tercihidir. Sürecin başarısı; Türkiye’deki Portekiz Konsolosluğu başvuru aşaması ile Portekiz’deki AIMA (Göç ve İltica Ajansı), vergi dairesi (Finanças) ve banka entegrasyonunun eşzamanlı ve senkronize yürütülmesine bağlıdır.',
            'Büromuz, Portekiz’de NIF (Vergi Numarası) alımı, yerel banka hesabı açılışı, kira sözleşmesi temini ve dosya hukuki hazırlık sürecini doğrudan yöneterek konsolosluk randevusundan Lizbon veya Porto’daki biyometri randevusuna kadar eksiksiz temsil sağlar. Başvuru sahibinin gelir türüne göre (emekli maaşı, temettü, kira, uzaktan çalışma bordrosu veya girişim sermayesi) en uygun vize kategorisi belirlenir.',
            'Portekiz Parlamentosu tarafından onaylanan güncel vatandaşlık kanunu reformu uyarınca, 5 yıllık yasal ikamet süresi ilk vize başvuru tarihinden itibaren hesaplanmaya başlamaktadır. Bu reform, AIMA nezdindeki bürokratik randevu gecikmelerinin başvuru sahibinin aleyhine işlemesini engellemekte ve vatandaşlık takvimini hızlandırmaktadır.',
            'Ayrıntılı prosedürler, banka mevduat tutarları ve konsolosluk dosya hazırlığı için hazırladığımız özel rehberlerimizi inceleyebilirsiniz: "Portekiz D7 Vizesi: Pasif Gelir ve Emekli Oturum Rehberi", "Portekiz D8 Vizesi: Dijital Göçebe Rehberi" ve "Portekiz D2 Vizesi: Girişimci Oturum Rehberi".'
          ],
          bulletPoints: [
            {
              title: 'Portekiz D7 Vizesi (Pasif Gelir & Emeklilik)',
              description: 'Kira, şirket kâr payı, telif, faiz veya emekli maaşı gibi düzenli pasif gelire sahip bireyler için tasarlanmıştır. Asgari Portekiz asgari ücreti baz alınarak yıllık gelirin hukuki delillerle kanıtlanması gerekir.'
            },
            {
              title: 'Portekiz D8 Vizesi (Dijital Göçebe & Uzaktan Çalışma)',
              description: 'Portekiz dışındaki şirketlere uzaktan hizmet veren sözleşmeli profesyoneller veya uzaktan çalışan bordrolu çalışanlar için Portekiz asgari ücretinin 4 katı aylık gelir şartına dayanır.'
            },
            {
              title: 'Portekiz D2 Vizesi (Girişimci ve Şirket Kuruluşu)',
              description: 'Portekiz ekonomisine katma değer sağlayan yenilikçi girişimler veya yerel şube yatırımları için onaylı iş planı (Business Plan) eşliğinde yürütülen oturum modelidir.'
            }
          ]
        },
        {
          title: '2. Türkiye Çalışma İzinleri, Sektörel Başvurular ve Çalışma İzni Muafiyetleri',
          subtitle: '6735 Sayılı Uluslararası İşgücü Kanunu (m.16) ve 2527 Sayılı Kanun Kapsamında Hukuki Danışmanlık',
          paragraphs: [
            'Türkiye’de istihdam edilecek yabancı çalışanlar ve işverenler açısından 6735 sayılı Uluslararası İşgücü Kanunu kapsamındaki izin ve muafiyet süreçleri, sektöre ve başvuranın statüsüne göre farklı değerlendirme kriterlerine tabidir. Eksik veya hatalı başvurular idari para cezalarına ve çalışma hakkı kaybına yol açabilir.',
            'Büromuz; ev hizmetlerinde yaşlı, hasta ve çocuk bakımı çalışma izinleri, konaklama/restoran ve turizm sektörü çalışma izinleri, 6735 sayılı Kanun m.16 kapsamındaki kilit personel, şirket ortağı ve yatırımcı çalışma izni muafiyetleri ile 2527 sayılı Kanun uyarınca Türk soylu yabancıların Türkiye’de meslek ve sanatlarını icra etmelerine ilişkin başvuru ve itiraz süreçlerini yürütür.'
          ],
          bulletPoints: [
            {
              title: 'Ev Hizmetleri Çalışma İzinleri (Yaşlı, Hasta ve Çocuk Bakımı)',
              description: 'Hane halkı işverenleri adına sağlık raporu, gelir ve bakım ihtiyacı belgelerinin hazırlanması ile yurt içi veya konsolosluk üzerinden çalışma izni başvuruları.',
              statuteRef: '6735 sayılı Kanun'
            },
            {
              title: 'Otelcilik, Restoran ve Turizm Sektörü Çalışma İzinleri',
              description: 'Turizm işletme belgeli tesisler, yeme-içme işletmeleri ve sezonluk personel için sektörel istihdam kotaları ve istisna değerlendirmeleri.',
              statuteRef: '6735 sayılı Kanun Uygulama Yönetmeliği'
            },
            {
              title: 'Kilit Personel ve Yatırımcı Çalışma İzni Muafiyetleri',
              description: 'Doğrudan yabancı yatırımlar, Türkiye’de ikamet etmeyen anonim şirket yönetim kurulu üyeleri ve belirli süreli uzman/teknik personel için muafiyet başvuruları.',
              statuteRef: '6735 sayılı Kanun m.16'
            },
            {
              title: 'Türk Soylu Yabancıların Çalışma Hakları',
              description: 'Türk soylu yabancıların Türkiye’de çalışma izni süreçlerinde tabi olduğu özel mevzuat ve istisna başvuruları.',
              statuteRef: '2527 sayılı Kanun'
            }
          ]
        },
        {
          title: '3. Birleşik Krallık Kurumsal Hareketlilik ve Sınır Ötesi Koordinasyon',
          subtitle: 'UK Expansion Worker, Self-Sponsorship ve İngiltere Gayrimenkul/Şirket Süreçleri',
          paragraphs: [
            'Birleşik Krallık ile Türkiye arasındaki ticari faaliyetlerde, Türkiye’de faal işletmelerin İngiltere’de iştirak kurarak kilit yöneticilerini transfer ettiği UK Expansion Worker ve sponsor lisansı temelli Self-Sponsorship modelleri, ilgili yetkili Birleşik Krallık hukukçuları ile koordineli olarak değerlendirilir.',
            'Birleşik Krallık’ta şirket kuruluşu, HMRC kayıtları ve konut/ticari mülk alımında uygulanan Stamp Duty Land Tax (SDLT) kuralları ile Türkiye-Birleşik Krallık Çifte Vergilendirmeyi Önleme Anlaşması (ÇVÖA) etkileri hakkında ön bilgilendirme ve sınır ötesi dosya koordinasyonu sağlanır. Detaylar: "İngiltere’de Şirket Kuruluşu" ve "Türk Vatandaşları İngiltere’de Ev Alabilir mi?".'
          ],
          calloutBox: {
            type: 'strategy',
            title: 'Sponsor Lisansı Uyum ve Belgelendirme',
            content: 'Home Office, sponsor lisansı sahiplerini fiziki ve dijital denetimlere tabi tutmaktadır. Bordro ödemeleri, çalışma kayıtları ve ticari faaliyetlerin belgelenmesi düzenli şekilde sürdürülmelidir.'
          }
        },
        {
          title: '4. İspanya ve Yunanistan Golden Visa Programları ile Schengen Dinamikleri',
          subtitle: 'Gayrimenkul ve Fon Yatırımı ile Schengen Serbest Dolaşımının Karşılaştırmalı Analizi',
          paragraphs: [
            'Güney Avrupa oturum programları arasında İspanya (500.000 EUR gayrimenkul veya sermaye yatırımı) ve Yunanistan (bölgeye göre 250.000 EUR - 800.000 EUR eşikleri) en çok talep gören modellerdir. İspanya, yatırımcılara ülkede fiziki ikamet zorunluluğu koymaksızın yenilenebilir oturum hakkı tanırken; vergi mukimliği (Tax Residency) risklerinin alım öncesinde doğru kurgulanması zorunludur.',
            'Yunanistan ise son dönemde Atina, Selanik, Mikonos ve Santorini gibi yoğun bölgelerde yatırım eşiğini 800.000 Euro’ya çıkarmış; diğer bölgelerde 400.000 ve 250.000 Euro seviyelerini korumuştur. Resen Hukuk ekibi, gayrimenkul alımının yerel tapu sicilinde denetlenmesi, fon katılım sözleşmelerinin incelenmesi ve çoklu yargı alanlarında (cross-border) çifte vergilendirmeyi önleme anlaşmalarının optimize edilmesini sağlar.'
          ]
        },
        {
          title: '5. Vize Retlerine Karşı İdari İtiraz ve Yargısal Denetim Yolları',
          subtitle: 'Schengen 8, 9, 10. Maddeler, UK Administrative Review ve Judicial Review',
          paragraphs: [
            'Konsolosluklarca verilen vize ret kararları (özellikle Schengen ret formundaki 8. "seyahat amacının kanıtlanamaması", 9. "geri dönmeme şüphesi" ve 10. "sahte belge iddiası"), başvuranın uluslararası seyahat sicilinde ciddi lekeler oluşturur. Haksız vize retlerine karşı sessiz kalmak veya eksikleri gidermeden alelacele yeni başvuru yapmak yerine, gerekçeli hukuki itiraz dilekçesi (Appeal / Remonstrance) sunulmalıdır.',
            'Birleşik Krallık vize retlerinde ise göçmenlik kurallarının vize memuru tarafından yanlış uygulandığı hallerde Home Office nezdinde "Administrative Review" süreci başlatılır; açık hukuka aykırılık hallerinde ise Upper Tribunal (Üst Mahkeme) nezdinde "Judicial Review" (Yargısal İnceleme) davası açılarak ret kararının iptali talep edilir. Başarılı bir itiraz, konsolosluğun haksız kanaatini çürütür ve vizenin onaylanmasını sağlar. Türkiye vize mekanizmaları ve konsolosluk süreçleri için "How to Obtain a Turkish Visa" rehberimiz mevcuttur.'
          ]
        },
        {
          title: '6. Sınır Ötesi Vergi Mukimliği ve Çifte Vergilendirmeyi Önleme Anlaşmaları',
          subtitle: 'Portekiz NHR 2.0 (IFICI), İngiltere FIG Reformu ve Uluslararası Varlık Koruma',
          paragraphs: [
            'Küresel oturum programlarında oturum izni almak sürecin yalnızca ilk adımıdır; asıl kritik hukuki ve mali risk, yeni ülkede doğacak vergi mukimliği (Tax Residency) ve dünya genelindeki gelirlerin vergilendirilmesidir. Portekiz’de geleneksel NHR rejiminin yerini alan IFICI (Bilimsel Araştırma ve İnovasyon Vergi Teşviki), nitelikli profesyoneller ve girişimciler için %20 sabit gelir vergisi ve yabancı kaynaklı temettü gelirlerinde geniş istisnalar sağlamaktadır.',
            'Birleşik Krallık’ta ise 2025 yılı itibarıyla yürürlüğe giren yeni 4 yıllık yabancı gelir ve kazançlar rejimi (Foreign Income and Gains - FIG), eski non-dom kurallarını kökten değiştirmiştir. Resen Hukuk, Türkiye-İngiltere ve Türkiye-Portekiz Çifte Vergilendirmeyi Önleme Anlaşmaları (ÇVÖA) ışığında müvekkillerinin sınır ötesi varlık ve gelir akışlarını çifte vergi yükünden koruyarak hukuki güvenlik sağlar.'
          ]
        }
      ],
      en: [
        {
          title: '1. Portuguese Residency Schemes: D7, D8 & D2 Legal Framework',
          subtitle: 'AIMA Integration, Consular Procedures & 5-Year Residency Pathways',
          paragraphs: [
            'Portugal is a widely considered European residency destination due to its statutory framework for legal residency and naturalisation eligibility after 5 years. Preparing a compliant file requires coordination between Portuguese Consulates, AIMA (Agency for Integration, Migration and Asylum), the Tax Authority (Finanças), and banking institutions.',
            'We coordinate documentation covering NIF fiscal registrations, banking compliance, lease documentation, and consular filings tailored to the applicant’s income profile (passive income, remote employment, or business incorporation).',
            'Under Portuguese nationality law revisions, the statutory 5-year residency calculation accounts for the initial visa application period, reducing the impact of administrative appointment delays. Consult our guides: "Portugal D7 Passive Income & Retirement Pathway", "Portugal D8 Digital Nomad Visa Compliance", and "Portugal D2 Visa: Entrepreneurial Incorporation".'
          ],
          bulletPoints: [
            {
              title: 'Portugal D7 Passive Income & Retiree Visa',
              description: 'Designed for individuals with documented recurring passive income (pensions, rentals, dividends, royalties) meeting statutory minimums.'
            },
            {
              title: 'Portugal D8 Digital Nomad & Remote Worker Visa',
              description: 'For remote employees and independent contractors serving non-Portuguese entities with documented monthly earnings meeting statutory thresholds.'
            },
            {
              title: 'Portugal D2 Entrepreneurial & Commercial Setup Visa',
              description: 'A commercial residency route supported by a viable business plan and Portuguese company formation.'
            }
          ]
        },
        {
          title: '2. Turkish Work Permits, Sectoral Filings & Work Permit Exemptions',
          subtitle: 'Law No. 6735 on International Labour Force (Art. 16) & Law No. 2527',
          paragraphs: [
            'Foreign employment and work permit exemptions in Türkiye are governed by Law No. 6735 on International Labour Force and its implementing regulations. Eligibility criteria, employer workforce ratios, and documentation vary significantly by sector and applicant category.',
            'Based in Türkiye and advising clients internationally, Resen Legal assists employers and foreign nationals with domestic care work permits, hospitality and tourism sector permits, key personnel and investor work permit exemptions under Law No. 6735 Art. 16, and work rights for foreign nationals of Turkish origin under Law No. 2527.'
          ],
          bulletPoints: [
            {
              title: 'Domestic Care Work Permits (Elderly, Patient & Child Care)',
              description: 'Preparing household employer files, medical or care-need documentation, and domestic or consular work permit applications.',
              statuteRef: 'Law No. 6735'
            },
            {
              title: 'Hospitality, Restaurant & Tourism Sector Work Permits',
              description: 'Advising licensed hospitality, restaurant, and tourism businesses on sectoral criteria, quota exemptions, and seasonal or full-time staff permits.',
              statuteRef: 'Law No. 6735 Implementing Regulation'
            },
            {
              title: 'Key Personnel & Investor Work Permit Exemptions',
              description: 'Work permit exemption applications for qualifying foreign direct investment personnel, non-resident joint stock board members, and short-term technical specialists.',
              statuteRef: 'Law No. 6735 Art. 16'
            },
            {
              title: 'Turkish-Origin Foreigner Work Rights',
              description: 'Advisory on statutory exemptions and work permit procedures applicable to foreign nationals of Turkish descent under Law No. 2527.',
              statuteRef: 'Law No. 2527'
            }
          ]
        },
        {
          title: '3. UK Corporate Mobility Coordination & Cross-Border Property Context',
          subtitle: 'UK Expansion Worker, Self-Sponsorship & Double Taxation Coordination',
          paragraphs: [
            'For businesses operating between Türkiye and the United Kingdom, corporate mobility pathways, such as UK Expansion Worker transfers and Sponsor Licence models, require alignment between Turkish corporate documentation and UK immigration rules, coordinated with authorised UK immigration solicitors where UK legal representation is required.',
            'We also provide Turkish-side legal coordination for clients navigating UK company registration, Stamp Duty Land Tax (SDLT) considerations, consular powers of attorney, and the Türkiye–UK Double Taxation Avoidance Treaty. Review: "UK Company Formation & Corporate Mobility Roadmap" and "Can Turkish Nationals Acquire UK Property?".'
          ],
          calloutBox: {
            type: 'strategy',
            title: 'Sponsor Licence Audit Preparedness',
            content: 'The UK Home Office conducts physical and digital compliance audits on sponsor licence holders. Payroll records, HR tracking, and commercial activity documentation must be maintained accurately and consistently.'
          }
        },
        {
          title: '4. Comparative Analysis: Spain & Greece Golden Visa Frameworks',
          subtitle: 'Evaluating Real Estate & Capital Pathways under EU Residency Rules',
          paragraphs: [
            'Southern European residency frameworks include Spain and Greece, where investment thresholds and eligible asset categories are subject to periodic legislative updates (including regional tier adjustments in Greece between EUR 250,000 and EUR 800,000).',
            'We coordinate cross-border documentation, Turkish-side tax residency analysis, and double taxation treaty review alongside local counsel in the destination jurisdiction.'
          ]
        },
        {
          title: '5. Appeals Against Consular Visa Refusals & Administrative Review',
          subtitle: 'Schengen Refusal Grounds (Arts. 8–10), Administrative Review & Turkish Visa Procedures',
          paragraphs: [
            'Consular visa refusals, such as Schengen refusal grounds relating to purpose of stay, intention to return, or supporting documentation, should be reviewed carefully before reapplying. Where a refusal stems from an evidentiary misunderstanding or procedural error, a formal administrative appeal (remonstrance) addressing the specific legal grounds is generally preferable to submitting an unchanged reapplication.',
            'For entry to Türkiye, we advise on consular visa categories, e-Visa eligibility, and administrative remedies where entry or visa applications are refused. Consult our publication: "How to Obtain a Turkish Visa".'
          ]
        },
        {
          title: '6. Cross-Border Tax Residency & Double Taxation Treaties',
          subtitle: 'Portugal IFICI (NHR 2.0), UK FIG Regime & Treaty Analysis',
          paragraphs: [
            'Obtaining a residence permit is only one element of international relocation; cross-border tax residency and the reporting of worldwide income require advance review. Legislative changes, such as Portugal’s IFICI framework and the UK’s 4-year Foreign Income and Gains (FIG) regime, affect cross-border planning.',
            'We review Turkish tax residency rules alongside applicable Double Taxation Avoidance Treaties connecting Türkiye, the United Kingdom, and Portugal in coordination with qualified tax advisers.'
          ]
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'portekiz-d7-vizesi-pasif-gelir-ve-emekli-oturum-rehberi',
          title: 'Portekiz D7 Vizesi: Pasif Gelir ve Emekli Oturum Rehberi',
          badge: 'Portekiz D7',
          description: 'Konsolosluk dosya hazırlığı, NIF, banka hesabı ve AIMA onay süreçlerinin tüm ayrıntıları.'
        },
        {
          slug: 'portekiz-d8-vizesi-dijital-gocebe-ve-uzaktan-calisma-rehberi',
          title: 'Portekiz D8 Vizesi: Dijital Göçebe ve Uzaktan Çalışma Rehberi',
          badge: 'Portekiz D8',
          description: 'Aylık gelir şartı, uzaktan çalışma sözleşmeleri ve vergi avantajları analizi.'
        },
        {
          slug: 'portekiz-d2-vizesi-girisimci-oturum-basvurusu-rehberi',
          title: 'Portekiz D2 Vizesi: Girişimci ve Şirket Kuruluşu Rehberi',
          badge: 'Portekiz D2',
          description: 'İş planı hazırlığı, Portekiz’de şirket kuruluşu ve girişimci oturum aşamaları.'
        },
        {
          slug: 'ingilterede-sirket-kurulusu',
          title: 'İngiltere’de Şirket Kuruluşu ve Global Mobility Süreçleri',
          badge: 'Birleşik Krallık',
          description: 'Companies House tescili, kurumsal bankacılık ve İngiltere oturum vizesi bağlantıları.'
        },
        {
          slug: 'turk-vatandaslari-ingilterede-ev-alabilir-mi-vergi-ve-surec-rehberi',
          title: 'Türk Vatandaşları İngiltere’de Ev Alabilir mi? Vergi ve Hukuk Rehberi',
          badge: 'UK Gayrimenkul',
          description: 'SDLT vergisi, vekaletname ile uzaktan alım ve İngiltere oturum planlaması.'
        },
        {
          slug: 'how-to-obtain-a-turkish-visa',
          title: 'Türkiye Vizesi Nasıl Alınır? Başvuru ve İtiraz Rehberi',
          badge: 'Vize Rehberi',
          description: 'Konsolosluk başvuruları, e-Vize şartları ve vize retlerine karşı hukuki adımlar.'
        }
      ],
      en: [
        {
          slug: 'portekiz-d7-vizesi-pasif-gelir-ve-emekli-oturum-rehberi',
          title: 'Portugal D7 Visa Guide: Passive Income & Retirement Pathway',
          badge: 'Portugal D7',
          description: 'Exhaustive legal breakdown of consular filings, NIF, banking, and AIMA biometrics.'
        },
        {
          slug: 'portekiz-d8-vizesi-dijital-gocebe-ve-uzaktan-calisma-rehberi',
          title: 'Portugal D8 Digital Nomad Visa: Remote Worker Compliance Guide',
          badge: 'Portugal D8',
          description: 'Earnings verification, cross-border remote contracts, and Portuguese residency privileges.'
        },
        {
          slug: 'portekiz-d2-vizesi-girisimci-oturum-basvurusu-rehberi',
          title: 'Portugal D2 Visa: Entrepreneurial Incorporation & Residency',
          badge: 'Portugal D2',
          description: 'Corporate registration, accredited business plans, and enterprise expansion in the EU.'
        },
        {
          slug: 'ingilterede-sirket-kurulusu',
          title: 'UK Company Formation & Corporate Mobility Roadmap',
          badge: 'UK Mobility',
          description: 'Navigating Companies House registration, director appointments, and sponsor licensing.'
        },
        {
          slug: 'turk-vatandaslari-ingilterede-ev-alabilir-mi-vergi-ve-surec-rehberi',
          title: 'Can Turkish Nationals Acquire UK Property? Tax and Legal Guide',
          badge: 'UK Real Estate',
          description: 'Navigating SDLT surcharges, remote consular execution, and AML compliance in the UK.'
        },
        {
          slug: 'how-to-obtain-a-turkish-visa',
          title: 'How to Obtain a Turkish Visa: Consular Application & Appeals',
          badge: 'Visa Protocols',
          description: 'Consular processing tiers, e-Visa eligibility, and legal remedies against visa rejections.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'Portekiz D7 veya D8 vizesi alan bir kişi ailesini de getirebilir mi?',
          answer: 'Evet. Portekiz Göç Kanunu uyarınca, aile birleşimi (Reagrupamento Familiar) hükümleri kapsamında başvuru sahibinin eşi, 18 yaşından küçük çocukları ve bakmakla yükümlü olduğu ebeveynleri de aynı haklarla Portekiz oturum kartı alabilmektedir.'
        },
        {
          question: 'Schengen vize reddi alındığında yeniden başvuru yapmak mı yoksa itiraz etmek mi daha doğrudur?',
          answer: 'Eğer ret gerekçesi konsolosluğun bariz bir evrak inceleme hatasından veya yanlış değerlendirmesinden kaynaklanıyorsa mutlaka hukuki itiraz dilekçesi (Remonstrance) verilmelidir. Dosyadaki temel eksik giderilmeden yapılan acele yeni başvurular sistemde peş peşe ret sicili doğurabilir.'
        },
        {
          question: 'İngiltere’de şirket kurarak oturum izni almak mümkün müdür?',
          answer: 'İngiltere’de yalnızca şirket kurmak doğrudan oturum izni vermez. Ancak kurulan şirketin Home Office kriterlerini sağlayarak Sponsor Lisansı alması ve bu kapsamda kişiye Skilled Worker / Expansion Worker çalışma vizesi tahsis edilmesi mümkündür (Self-Sponsorship modeli).'
        },
        {
          question: 'Portekiz vatandaşlığına başvuru için gereken 5 yıl ne zaman başlar?',
          answer: 'Son yasal reform uyarınca 5 yıllık süre, Portekiz oturum kartının fiziki basım tarihinden değil; konsolosluğa yapılan ilk resmi vize başvuru tarihinden itibaren hesaplanmaktadır.'
        }
      ],
      en: [
        {
          question: 'Can family dependants join under a Portugal D7 or D8 visa?',
          answer: 'Yes. Under Portuguese Family Reunification regulations, spouses, minor children, and dependent parents qualify for identical residency privileges tied to the principal visa holder.'
        },
        {
          question: 'Is it better to reapply or file a formal appeal after a Schengen visa refusal?',
          answer: 'If the refusal was premised on consular factual errors or misread evidence, an official legal appeal (remonstrance) is essential. Rushing into immediate duplicate filings without curing underlying objections compounds the adverse immigration record.'
        },
        {
          question: 'Can you secure UK residency simply by incorporating a company?',
          answer: 'Incorporation alone does not grant indefinite leave. However, structuring the enterprise to attain Home Office Sponsor Licence accreditation enables the issuance of sponsored worker visas to corporate principals (Self-Sponsorship).'
        },
        {
          question: 'When does the 5-year Portuguese citizenship statutory clock begin?',
          answer: 'Under recent legislative reforms, the 5-year timeline is calculated retrospectively from the initial date the residency visa application was lodged, preventing bureaucratic appointment backlogs from prejudicing applicants.'
        }
      ]
    }
  },

  'real-estate-property-law': {
    id: 'real-estate-property-law',
    wordCountTarget: '1,200 - 1,500 words',
    metaKeywords: [
      'Gayrimenkul hukuki denetimi',
      'tapu due diligence',
      'yabancıların mülk edinimi',
      'kira tespit davası',
      'belirsiz alacak davası kira',
      'tahliye taahhütnamesi',
      'kentsel dönüşüm 6306',
      'vekaletname ile gayrimenkul alımı',
      'tapu iptali ve tescil',
      'muris muvazaası',
      'DAB döviz alım belgesi tapu'
    ],
    leadSummary: {
      tr: 'Resen Hukuk & Danışmanlık; Türkiye genelinde satın alma öncesi tapu incelemesi ve hukuki denetim (Title Deed Due Diligence), yabancı gerçek kişiler ve yabancı sermayeli şirketlerin taşınmaz edinimi (Tapu Kanunu m.35–36), vekâleten uzaktan kapanış ve sermaye/bedel transferi uyumu, kentsel dönüşüm (6306 sayılı Kanun) ve yurt dışındaki malikler adına tahliye ile kira alacağı takibi (6098 sayılı TBK) alanlarında hukuki danışmanlık ve temsil sunar.',
      en: 'Based in Türkiye and advising clients internationally, Resen Legal provides structured real estate legal counsel covering pre-purchase Title Deed Due Diligence, foreign natural person and foreign-capital company acquisitions (Land Registry Law Arts. 35–36), remote closing and repatriation compliance, urban transformation disputes (Law No. 6306), and overseas landlord tenant eviction and rent recovery litigation under the Turkish Code of Obligations (Law No. 6098).'
    },
    sections: {
      tr: [
        {
          title: '1. Taşınmaz Alımında Hukuki İnceleme (Due Diligence) ve Risk Yönetimi',
          subtitle: 'Tapu Kütüğü, Kadastro, İmar Planı ve Belediye İskân Uygunluk Denetimi',
          paragraphs: [
            'Gayrimenkul yatırımlarında en sık karşılaşılan tuzaklar; tapu kaydında görünmeyen veya şerhler sütununda gizlenen ipotekler, hacizler, ihtiyati tedbirler, intifa hakları, aile konutu şerhleri ve kamu yararı kısıtlamalarıdır. Bir taşınmazın satın alınmasından önce yalnızca tapu senedine güvenmek telafisi imkansız sermaye kayıplarına yol açabilir.',
            'Büromuz, ilgili Tapu ve Kadastro Müdürlüklerinde kütük taranması, belediye imar arşivlerinde yapı ruhsatı ve yapı kullanma izin belgesi (iskân) kontrolleri ve bağımsız bölümün projeye aykırı kaçak eklentilerinin bulunup bulunmadığının tespiti yönünde bağımsız hukuki denetim raporu (Due Diligence Report) düzenler.',
            'Özellikle proje aşamasındaki veya inşaatı devam eden taşınmazlarda, müteahhidin arsa sahibiyle imzaladığı Kat Karşılığı İnşaat Sözleşmesi incelenmeli, bağımsız bölümlerin inşaat seviyesine göre hakediş durumları doğrulanmalı ve teslim teminatları denetlenmelidir. Bu inceleme yapılmadan ödenen peşinatlar, müteahhidin temerrüdü durumunda alıcıyı korumasız bırakır.'
          ],
          bulletPoints: [
            {
              title: 'Takidat ve Şerh Denetimi',
              description: 'Taşınmaz üzerindeki tüm rehin, haciz, kamu haczi, intifa ve ön alım haklarının taranarak temiz tescilin sağlanması.'
            },
            {
              title: 'İskân ve Mimari Proje Kontrolü',
              description: 'Binanın statik ve mimari onaylı projesiyle fiili durumunun karşılaştırılarak kaçak kat veya imar cezası risklerinin bertaraf edilmesi.'
            },
            {
              title: 'Yönetim Planı İncelemesi',
              description: 'Kat mülkiyeti yönetim planında bağımsız bölüme tahsis edilen eklenti ve ortak alan haklarının hukuki sınırlarının tespiti.'
            }
          ]
        },
        {
          title: '2. Yabancıların ve Yabancı Sermayeli Şirketlerin Mülk Edinimi, Uzaktan Kapanış ve Transfer Uyumu',
          subtitle: '2644 Sayılı Tapu Kanunu m.35 & m.36, DAB, Konsolosluk Vekâletnamesi ve Bedel Transferi',
          paragraphs: [
            'Yabancı gerçek kişilerin Türkiye’de gayrimenkul edinimi 2644 sayılı Tapu Kanunu m.35 kapsamında ilçe bazında %10 ve ülke genelinde kişi başı 30 hektar sınırı ile güvenlik bölgesi kontrollerine tabidir. Yabancı sermayeli Türk şirketlerinin taşınmaz ve sınırlı ayni hak edinimi ise Tapu Kanunu m.36 uyarınca valilik ön izni ve askeri/özel güvenlik bölgesi incelemesine tabi olabilmektedir.',
            'Yurt dışındaki alıcıların Türkiye’ye gelmeden tapu devrini gerçekleştirebilmesi için Türk Konsolosluklarında veya apostil şerhli yabancı noterlerde düzenlenen özel yetkili vekâletnameler ile uzaktan kapanış süreçleri yürütülür. Alım bedelinin Merkez Bankası genelgeleri kapsamında Döviz Alım Belgesi’ne (DAB) bağlanması ile ileride satış sonrası satış bedelinin yurt dışına transferi (repatriation) için bankacılık ve vergi kayıtlarının uyumu planlanır.',
            'Noter satış vaadi sözleşmelerinin tapu kütüğüne şerh edilmesi, satıcının aynı taşınmazı üçüncü kişilere devretmesine karşı önemli bir hukuki güvence sağlar. Rehberlerimiz: "Vekaletname ile Türkiye’de Gayrimenkul Alımı" ve "Yurt Dışında Düzenlenen Vekaletnamelerin Türkiye’de Geçerliliği".'
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Vekâletname Metinlerinde Özel Yetki Zorunluluğu',
            content: 'Tapu müdürlükleri genel vekâletnameleri kabul etmez. Taşınmazın ada, parsel ve bağımsız bölüm bilgilerini içeren, fotoğraf yapıştırılmış ve açıkça gayrimenkul alım/satım ile ferağ yetkisi veren özel vekâletname düzenlenmelidir.'
          }
        },
        {
          title: '3. Gayrimenkul Yatırımı ile Vatandaşlık ve 3 Yıl Satılamaz Şerhi Dinamikleri',
          subtitle: '400.000 USD Eşiği, Uygunluk Belgesi ve Tapu Sicili Restriksiyonları',
          paragraphs: [
            'Taşınmaz yatırımı yoluyla Türk vatandaşlığı iktisabında, tapu sicilinde tanzim edilen resmi senede "5901 sayılı Türk Vatandaşlığı Kanunu’nun Uygulanmasına İlişkin Yönetmelik’in 20. maddesi kapsamında 3 yıl süreyle satılmayacağı" yönünde kanuni taahhüt şerhi işlenir.',
            'Yatırımcı adına düzenlenen Döviz Alım Belgesi’ndeki (DAB) kayıtlı Amerikan Doları tutarı, tapuda beyan edilen satış bedeli ve SPK lisanslı bağımsız gayrimenkul değerleme uzmanı tarafından hazırlanan değerleme raporundaki tutar birbirini tam olarak teyit etmelidir. Birden fazla gayrimenkulün birleştirilmesi halinde tapu ferağ işlemlerinin zamanlaması ve uygunluk belgesi müracaatı büromuzca koordine edilir. İnceleme: "Yatırım Yoluyla Türk Vatandaşlığı Hukuki Rehberi".'
          ]
        },
        {
          title: '4. Kira Uyuşmazlıkları: Kira Tespit Davaları, Belirsiz Alacak Tartışması ve Tahliye',
          subtitle: '6098 Sayılı TBK m.344 ve m.350-352 Kapsamında Uyuşmazlık Mimarisi',
          paragraphs: [
            'Son yıllarda enflasyonist dinamikler nedeniyle konut ve çatılı işyeri kira sözleşmelerinde uyuşmazlıklar katlanarak artmıştır. 6098 sayılı Türk Borçlar Kanunu m.344/3 uyarınca, 5 yılı dolduran kira sözleşmelerinde taraflar emsal rayiçlere ve hakkaniyete uygun yeni kira bedelinin belirlenmesi amacıyla "Kira Tespit Davası" açma hakkına sahiptir.',
            'Hukuk ekibimiz; kira tespit davalarının belirsiz alacak davası olarak açılıp açılamayacağına dair Yargıtay Hukuk Genel Kurulu kararlarını yakından takip ederek dava harçlarının ve ıslah süreçlerinin müvekkil lehine optimize edilmesini sağlar. Ayrıca tahliye taahhütnamelerinin geçerlilik şartları (tanzim ve tahliye tarihi ayrımı), 10 yıllık uzama süresi sonunda gerekçesiz tahliye ve iki haklı ihtar davaları yürütülür.',
            'Kira uyuşmazlıklarında 7445 sayılı Kanun ile yürürlüğe giren zorunlu dava şartı arabuluculuk süreci, taraflar arasında uzun süren dava masraflarını önleme fırsatı sunar. Arabuluculuk masasında hazırlanan anlaşma belgeleri ilam niteliğinde icra edilebilir belge hükmündedir. Konunun Yargıtay analizi için "Kira Tespit Davası Belirsiz Alacak Davası Olarak Açılabilir mi?" makalemizi inceleyebilirsiniz.'
          ],
          bulletPoints: [
            {
              title: 'Zorunlu Arabuluculuk Süreci (7445 Sayılı Kanun)',
              description: 'Kira tespit ve tahliye davalarında dava açmadan önce arabuluculuğa başvurulması zorunlu dava şartıdır. Süreç büromuzca bizzat yürütülür.'
            },
            {
              title: 'İhtiyaç Sebebiyle Tahliye (TBK m.350)',
              description: 'Kiraya verenin veya birinci derece yakınlarının konut veya işyeri ihtiyacının samimi, zorunlu ve devamlı olduğunun ispatı gereklidir.'
            },
            {
              title: 'Tahliye Taahhütnamesi Denetimi',
              description: 'Kira sözleşmesiyle aynı gün imzalanan taahhütnameler müzayaka (baskı) altında verildiği kabul edilerek geçersiz kılınabilmektedir.'
            }
          ]
        },
        {
          title: '5. Kentsel Dönüşüm Hukuku ve Arsa Payı Karşılığı İnşaat Uyuşmazlıkları',
          subtitle: '6306 Sayılı Kanun Değişiklikleri, Salt Çoğunluk (%50+1) ve Müteahhit Temerrüdü',
          paragraphs: [
            '6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun’da yapılan son reformlarla, riskli yapılarda karar alma nisabı 2/3’ten **salt çoğunluğa (arsa payı %50+1)** indirilmiştir. Bu düzenleme kentsel dönüşüm süreçlerini hızlandırırken, azınlıkta kalan kat maliklerinin mülkiyet haklarının ve taşınmaz değerlerinin korunmasını daha da kritik hale getirmiştir.',
            'Resen Hukuk; kat malikleri ve müteahhitler arasındaki Arsa Payı Karşılığı İnşaat Sözleşmelerinin (Kat Karşılığı) teknik ve cezai şartlarının tanzimi, inşaat tamamlama teminatları, arsa payı düzeltme davaları ve müteahhidin temerrüdü halinde tapu iptal ve tescil davalarında yetkin temsil sunar. Salt çoğunluk kararına katılmayan maliklerin hisselerinin rayiç bedelin altında satılmasını önleyecek tespit davaları yürütülür.'
          ]
        },
        {
          title: '6. Tapu İptali ve Tescil Davaları ile Kat Mülkiyeti İhtilafları',
          subtitle: 'Muris Muvazaası, Şufa (Ön Alım), Vekaletin Kötüye Kullanımı ve İpoteğin Fekki',
          paragraphs: [
            'Mülkiyet hakkının en sert yargısal ihtilafları, Asliye Hukuk Mahkemelerinde görülen tapu iptali ve tescil davalarında yaşanır. Mirasbırakanın diğer mirasçılardan mal kaçırmak amacıyla yaptığı muvazaalı temliklere karşı açılan Muris Muvazaası davaları, vekalet görevinin kötüye kullanılması ve inançlı işlem kaynaklı tapu uyuşmazlıkları büromuzca yürütülür.',
            'Ayrıca paylı mülkiyette paydaşların yasal ön alım (şufa) hakkını kullanması, haksız zilyetlik halinde müdahalenin men-i ve ecrimisil (haksız işgal tazminatı) talepleri ile banka veya özel şahıs ipoteklerinin süresi dolmasına rağmen kaldırılmaması halinde ipoteğin fekki davaları ekibimizce kararlılıkla yönetilir.'
          ]
        },
        {
          title: '7. Yurt Dışındaki Malikler İçin Kira Tahsilatı, Tahliye ve Sınır Ötesi Gayrimenkul Koordinasyonu',
          subtitle: 'Yurt Dışından Kira Takibi, İcra ve Birleşik Krallık Mülk Süreçlerinde Koordinasyon',
          paragraphs: [
            'Birleşik Krallık’ta veya yurt dışında yaşayan ve Türkiye’de kiracılı taşınmazı bulunan malikler adına kira alacağının tahsili, icra takibi, iki haklı ihtar veya ihtiyaç/tahliye taahhütnamesi sebebiyle tahliye davaları ile zorunlu arabuluculuk süreçleri vekâleten yürütülür.',
            'Ayrıca Birleşik Krallık’ta gayrimenkul edinimi planlayan Türk müvekkiller için Türkiye-Birleşik Krallık çifte vergilendirme etkileri ve konsolosluk belge süreçleri, yetkili Birleşik Krallık conveyancing hukukçuları ile koordineli olarak değerlendirilir. İnceleme: "Türk Vatandaşları İngiltere’de Ev Alabilir mi?".'
          ]
        }
      ],
      en: [
        {
          title: '1. Pre-Purchase Title Deed Due Diligence & Risk Audits',
          subtitle: 'Land Registry Encumbrance Checks, Zoning Compliance & Habitation Permits',
          paragraphs: [
            'Common legal risks in Turkish property transactions arise from concealed encumbrances: mortgages, execution liens, interim injunctions, usufruct rights, family residence annotations, and zoning or habitation permit discrepancies. Relying solely on a copy of the title deed without a full registry inspection can expose buyers to avoidable financial risk.',
            'Resen Legal conducts pre-purchase Title Deed Due Diligence: examining Land Registry records, checking municipal archives for building licences and Habitation Permits (İskân), and verifying that the independent unit matches approved architectural plans.',
            'For off-plan or ongoing developments, we review the construction agreement in return for land share between the developer and landowner, verifying completion milestones, escrow arrangements, and delay remedies so that pre-handover payments are supported by enforceable contractual terms.'
          ],
          bulletPoints: [
            {
              title: 'Encumbrance & Lien Verification',
              description: 'Reviewing judicial attachments, mortgages, injunctions, and statutory pre-emption annotations prior to transfer.'
            },
            {
              title: 'Habitation Permit (İskân) & Zoning Check',
              description: 'Verifying municipal approvals and architectural blueprints to identify unauthorised modifications or zoning penalties.'
            },
            {
              title: 'Condominium Management Plan Review',
              description: 'Examining common area allocations, parking/storage rights, and management fee obligations.'
            }
          ]
        },
        {
          title: '2. Foreign & Foreign-Capital Company Acquisitions, Remote Closing & Repatriation Compliance',
          subtitle: 'Land Registry Law Arts. 35 & 36, DAB Certification & Consular Power of Attorney',
          paragraphs: [
            'Foreign natural persons may acquire Turkish real estate pursuant to Article 35 of the Land Registry Law No. 2644, subject to district and national area caps, security-zone checks, and statutory nationality rules. Foreign-capital Turkish companies acquiring property or limited real rights are governed by Article 36 of the Land Registry Law, which may require prior Provincial Governorship approval and military/security-zone clearance depending on foreign shareholding and control.',
            'For overseas buyers completing remote closings without travelling to Türkiye, we prepare compliant Powers of Attorney executed at Turkish Consulates or notarised with Hague Apostille certification abroad. We also verify Central Bank Foreign Exchange Purchase Certificate (DAB) compliance and banking documentation to support lawful future sale proceeds repatriation under Turkish capital movement regulations.',
            'Annotating notarised promise-to-sell contracts at the Land Registry provides statutory protection against conflicting transfers to third parties, subject to statutory conditions. Explore our guides: "Executing Real Estate Purchases in Turkey via Power of Attorney" and "Cross-Border Recognition of Foreign Powers of Attorney".'
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Mandatory Specific Authority Clauses in Powers of Attorney',
            content: 'Turkish Land Registry Directorates do not accept general powers of attorney for property conveyancing. The document must bear a photograph and explicitly authorise property purchase, sale, and title transfer registration.'
          }
        },
        {
          title: '3. Real Estate Investment for Citizenship: Registry Annotation Mechanics',
          subtitle: 'USD 400K Valuation Benchmark, DAB Certification & 3-Year Covenant',
          paragraphs: [
            'For naturalisation filings based on property acquisition, a statutory restrictive covenant is registered onto the title deed prohibiting sale or transfer for 3 continuous years pursuant to Article 20 of the Citizenship Enforcement Regulation.',
            'The foreign currency amount on the Central Bank DAB certificate, the purchase price declared on the official title deed, and the appraised market value certified by an SPK-licensed valuer must align accurately. Review: "Turkish Citizenship by Investment Legal Guide".'
          ]
        },
        {
          title: '4. Overseas Landlord Tenant Eviction, Rent Recovery & Tenancy Litigation',
          subtitle: 'Turkish Code of Obligations Arts. 344 & 350–352 & Mandatory Mediation (Law No. 7445)',
          paragraphs: [
            'We represent landlords, including UK and overseas property owners holding residential or commercial real estate in Türkiye, in tenant eviction actions, rent arrears recovery through execution offices, and judicial Rent Determination Lawsuits (Kira Tespit Davası) under Article 344/3 of Law No. 6098 after 5 lease years.',
            'Our litigation practice handles eviction proceedings based on written eviction undertakings (Tahliye Taahhütnamesi), genuine dwelling or workplace necessity (Art. 350), two justified default notices, and 10-year extension termination rules, all managed remotely under Power of Attorney.',
            'Most lease disputes require pre-litigation mandatory mediation under Law No. 7445, except non-judicial eviction proceedings pursued under the Enforcement and Bankruptcy Law. Executed mediation agreements carry the legal force of a court judgment. See our analysis: "Rent Determination Lawsuits under Turkish Tenancy Jurisprudence".'
          ],
          bulletPoints: [
            {
              title: 'Overseas Landlord Eviction & Rent Recovery',
              description: 'Remote enforcement proceedings for unpaid rent, statutory default notices, and eviction lawsuits managed under Power of Attorney.'
            },
            {
              title: 'Mandatory Mediation (Law No. 7445)',
              description: 'Mandatory pre-litigation mediation for lease disputes, with statutory exceptions for non-judicial eviction execution routes.'
            },
            {
              title: 'Eviction Undertakings & Necessity Evictions (Art. 350)',
              description: 'Assessing validity of eviction commitments and substantiating genuine housing or business necessity requirements.'
            }
          ]
        },
        {
          title: '5. Urban Transformation Law & Construction Agreements in Return for Land Share',
          subtitle: 'Law No. 6306 Legislative Framework, Ownership Share Majority & Contractor Default',
          paragraphs: [
            'Under Law No. 6306, certain redevelopment decisions may be adopted by a simple majority calculated according to ownership shares / land share ratios rather than unanimity. This makes early legal review important to protect equitable valuations and minority owners’ statutory rights.',
            'We review and negotiate Construction Agreements in Return for Land Share (Kat Karşılığı İnşaat Sözleşmeleri), addressing completion securities, delay penalty clauses, land-share correction actions, and remedies in the event of contractor default.'
          ]
        },
        {
          title: '6. Title Deed Annulment Lawsuits & Co-Ownership Property Litigation',
          subtitle: 'Collusive Conveyances (Muris Muvazaası), Breach of PoA, Statutory Pre-Emption & Mortgages',
          paragraphs: [
            'We represent clients in Title Deed Annulment and Registration Lawsuits (Tapu İptal ve Tescil Davaları), including claims involving collusive conveyances intended to deprive heirs (Muris Muvazaası) and transactions where an attorney-in-fact exceeded authority.',
            'Our practice also handles statutory pre-emption actions (Şufa Davası), unlawful occupation claims with mesne profits (Ecrimisil), and lawsuits to release expired or satisfied mortgages.'
          ]
        },
        {
          title: '7. Cross-Border Property Context & UK Acquisition Coordination',
          subtitle: 'Cross-Border Documentation & Double Taxation Coordination',
          paragraphs: [
            'For Turkish nationals acquiring property in England and across the United Kingdom, we coordinate Turkish-side consular powers of attorney, source-of-funds documentation, and Türkiye–UK Double Taxation Treaty considerations alongside licensed UK conveyancing professionals. Read our guide: "Can Turkish Nationals Acquire UK Property?".'
          ]
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'kira-tespit-davasi-belirsiz-alacak-davasi-olarak-acilabilir-mi',
          title: 'Kira Tespit Davası Belirsiz Alacak Davası Olarak Açılabilir mi?',
          badge: 'Kira Hukuku',
          description: 'Yargıtay içtihatları, 5 yıllık süre şartı, dava harçları ve hakkaniyet indirimi analizi.'
        },
        {
          slug: 'power-of-attorney-turkish-real-estate-purchase',
          title: 'Vekaletname ile Türkiye’de Gayrimenkul Alımı ve Güvenlik Adımları',
          badge: 'Tapu & Vekalet',
          description: 'Yurt dışından tapu devrinde konsolosluk vekaletnamesi, apostil ve özel yetki şartları.'
        },
        {
          slug: 'turkish-citizenship-by-investment-legal-guide',
          title: 'Gayrimenkul Yatırımı ile Vatandaşlık ve 3 Yıl Satılamaz Şerhi',
          badge: 'Yatırım & Tapu',
          description: '$400.000 tapu devri, DAB belgesi ve uygunluk onayının tapu boyutları.'
        },
        {
          slug: 'yurt-disinda-duzenlenmis-vekletnamelerin-turkiyede-kullanimi',
          title: 'Yurt Dışında Düzenlenen Vekaletnamelerin Türkiye’de Geçerliliği',
          badge: 'Uluslararası Usul',
          description: 'Noter tasdikleri, tercüme kuralları ve gayrimenkul işlemlerinde geçerlilik denetimi.'
        },
        {
          slug: 'turk-vatandaslari-ingilterede-ev-alabilir-mi-vergi-ve-surec-rehberi',
          title: 'İngiltere’de Gayrimenkul Alımı ve Vergi Rehberi',
          badge: 'Sınır Ötesi Yatırım',
          description: 'SDLT damga vergisi, mülk edinim süreci ve uluslararası yatırımcı güvenceleri.'
        }
      ],
      en: [
        {
          slug: 'kira-tespit-davasi-belirsiz-alacak-davasi-olarak-acilabilir-mi',
          title: 'Rent Determination Lawsuits under Turkish Tenancy Jurisprudence',
          badge: 'Tenancy Law',
          description: '5-year statutory review thresholds, appraisal benchmarks, and Court of Cassation rulings.'
        },
        {
          slug: 'power-of-attorney-turkish-real-estate-purchase',
          title: 'Executing Real Estate Purchases in Turkey via Power of Attorney',
          badge: 'Conveyancing PoA',
          description: 'Apostille certification, consular execution, and special authority clauses in title transactions.'
        },
        {
          slug: 'turkish-citizenship-by-investment-legal-guide',
          title: 'Real Estate Investment for Naturalization: Title Covenants',
          badge: 'Property & Citizenship',
          description: 'Navigating USD 400K title deeds, DAB certifications, and 3-year restrictive covenants.'
        },
        {
          slug: 'yurt-disinda-duzenlenmis-vekletnamelerin-turkiyede-kullanimi',
          title: 'Cross-Border Recognition of Foreign Powers of Attorney in Turkey',
          badge: 'Cross-Border Procedure',
          description: 'Hague Apostille Convention, sworn translation, and Land Registry compliance standards.'
        },
        {
          slug: 'turk-vatandaslari-ingilterede-ev-alabilir-mi-vergi-ve-surec-rehberi',
          title: 'Can Turkish Nationals Acquire UK Property? Tax and Legal Guide',
          badge: 'Cross-Border Conveyancing',
          description: 'SDLT stamp taxes, offshore acquisition procedures, and international investor protections.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'Kira tespit davası açabilmek için 5 yıllık sürenin dolması şart mıdır?',
          answer: 'Evet. TBK m.344/3 uyarınca taraflarca emsal rayiçlere göre kira tespiti istenebilmesi için sözleşmenin başlangıcından itibaren 5 yılın geçmiş olması gerekir. 5 yıldan kısa sözleşmelerde ise artış yalnızca TÜFE 12 aylık ortalaması tavanıyla sınırlıdır.'
        },
        {
          question: 'Yabancıların gayrimenkul alımında Döviz Alım Belgesi (DAB) neden zorunludur?',
          answer: 'Merkez Bankası Sermaye Hareketleri Genelgesi uyarınca, yabancıların Türkiye’de mülk edinirken bedeli döviz olarak Türkiye’deki bir bankaya transfer edip Merkez Bankası’na bozdurarak DAB alması zorunludur. DAB olmadan tapuda devir yapılamaz.'
        },
        {
          question: 'Kentsel dönüşümde salt çoğunluk kararına katılmayan maliklerin hakları ne olur?',
          answer: 'Salt çoğunlukla (%50+1) alınan karara katılmayan maliklere noter kanalıyla karar tebliğ edilir ve 15 günlük süre verilir. Bu sürede sözleşmeyi imzalamayanların arsa payları Çevre ve Şehircilik Müdürlüğü gözetiminde açık artırma usulüyle diğer paydaşlara satılır.'
        },
        {
          question: 'Yurt dışından düzenlenen vekaletname ile tapuda işlem yapılabilir mi?',
          answer: 'Evet. Türk Konsolosluklarında düzenlenen veya yabancı noterlerde düzenlenip Lahey Apostil Şerhi taşıyan, fotoğraflı ve özel yetkili vekaletnamelerle tapu devir işlemleri güvenle tamamlanabilir.'
        }
      ],
      en: [
        {
          question: 'Is the 5-year tenancy threshold mandatory for rent revision lawsuits?',
          answer: 'Yes. Pursuant to Article 344/3 of the Turkish Code of Obligations, an open-ended rent determination lawsuit realigning rent with market values requires that 5 full lease years have elapsed.'
        },
        {
          question: 'Why is the Foreign Exchange Purchase Certificate (DAB) mandatory for foreign property buyers?',
          answer: 'Central Bank regulations dictate that foreign buyers must route foreign currency through authorized Turkish banks to be sold to the Central Bank. The resulting DAB is a statutory condition precedent for title conveyance.'
        },
        {
          question: 'What happens to minority owners refusing the simple majority urban transformation agreement?',
          answer: 'Minority owners are formally served a 15-day notice to sign the majority resolution. If they decline, their land shares are auctioned to the remaining owners under the auspices of the Ministry of Environment.'
        },
        {
          question: 'Can Turkish real estate conveyancing be executed via foreign Powers of Attorney?',
          answer: 'Yes. Powers of Attorney executed at Turkish Consulates abroad or notarized with Hague Apostille legalization, containing embossed photographs and specific property authority, are fully enforceable.'
        }
      ]
    }
  },

  'commercial-corporate-law': {
    id: 'commercial-corporate-law',
    wordCountTarget: '1,200 - 1,500 words',
    metaKeywords: [
      'Şirketler ve ticaret hukuku',
      'yabancı sermayeli şirket kuruluşu',
      'Anonim ve Limited şirket',
      '6102 sayılı TTK',
      'hissedarlar sözleşmesi SHA',
      'birleşme ve devralma M&A',
      'kurumsal yönetim ve uyum',
      'İngiltere şirket kuruluşu Ltd',
      'yatırım teşvik belgesi',
      'ticari dava ve tahkim',
      'yabancı çalışma izni şirket ortağı'
    ],
    leadSummary: {
      tr: 'Resen Hukuk & Danışmanlık; 6102 sayılı Türk Ticaret Kanunu (TTK) ve 4875 sayılı Doğrudan Yabancı Yatırımlar Kanunu kapsamında şirket kuruluşları, sürekli kurumsal hukuk danışmanlığı, sınır ötesi ticari sözleşmeler, Serbest Bölge ve Organize Sanayi Bölgesi (OSB) yapılanmaları, ortaklar arası uyuşmazlıklar (TTK m.445, 531, 636), birleşme-devralmalar (M&A) ile uluslararası alacak tahsilatı ve yabancı mahkeme/tahkim kararlarının tenfizi alanlarında hizmet sunar.',
      en: 'Based in Türkiye and advising clients internationally, Resen Legal provides structured corporate and commercial legal counsel under the Turkish Commercial Code No. 6102 (TCC) and Foreign Direct Investment Law No. 4875. Our advisory scope encompasses entity formation, ongoing corporate legal advisory (retainer), cross-border commercial contracts, Free Zone and OIZ structuring, shareholder disputes (TCC Arts. 445, 531, 636), M&A transactions, and international debt collection and enforcement of foreign judgments (Tenfiz).'
    },
    sections: {
      tr: [
        {
          title: '1. Şirket Kuruluşu, Sermaye Yapılandırması ve Yabancı Yatırımcı Mevzuatı',
          subtitle: 'Anonim Şirket (A.Ş.) ve Limited Şirket (LTD) Karşılaştırmalı Mimarisi',
          paragraphs: [
            'Türkiye’de yerli veya yabancı sermayeli ticari faaliyete başlarken şirket türünün seçimi (Anonim Şirket vs. Limited Şirket), kurucuların vergi yükümlülükleri, kamu borçlarından kişisel sorumlulukları ve gelecekteki hisse devri esneklikleri açısından en kritik stratejik karardır. 4875 sayılı Doğrudan Yabancı Yatırımlar Kanunu uyarınca yabancı yatırımcılar yerli yatırımcılarla tamamen eşit haklara sahiptir ve %100 yabancı ortaklı şirketler kurulabilir.',
            'TTK uyarınca Anonim Şirketlerde pay sahipleri şirket borçlarından ötürü yalnızca taahhüt ettikleri sermaye payıyla sınırlı sorumluyken, Limited Şirket ortakları ödenmeyen amme borçlarından (vergi, SGK primleri) şahsi malvarlıklarıyla doğrudan ve müteselsilen sorumludur. Ayrıca A.Ş.\'lerde hisse senedi veya geçici ilmühaber çıkarılmasından itibaren 2 yıl sonra yapılan pay devirleri gelir vergisinden (değer artış kazancı) tamamen muaftır.',
            'Büromuz, MERSİS kayıtlarının oluşturulması, şirket ana sözleşmesinin kurumsal yönetim ilkelerine uygun tanzimi, Rekabet Kurumu payı ödemeleri, imza sirküleri çıkarılması ve yabancı tüzel kişi ortakların apostilli ticaret sicil evraklarının tercümesini anahtar teslim yönetir. Rehberimiz: "Yabancı Yatırımcılar İçin Şirket Kuruluşu ve Yatırım Teşvikleri Rehberi".'
          ],
          bulletPoints: [
            {
              title: 'Anonim Şirket (A.Ş.) Avantajları',
              description: 'Hisse devirlerinde 2 yıl sonraki değer artış kazancı vergisi muafiyeti, noter onayı gerektirmeyen pay devri ve amme borçlarından kişisel dokunulmazlık.'
            },
            {
              title: 'Limited Şirket (LTD) Dinamikleri',
              description: 'Daha sade yönetim modeli; ancak hisse devirlerinin noter onayı ve ticaret sicili tescili zorunluluğu ve ortakların kamu borçlarından şahsi sorumluluğu.'
            },
            {
              title: 'Şube ve İrtibat Bürosu (Liaison Office)',
              description: 'Ticari faaliyette bulunmaksızın pazar araştırması ve temsil yürütecek yabancı şirketler için Sanayi Bakanlığı izinli irtibat bürosu kuruluşu.'
            }
          ]
        },
        {
          title: '2. Yatırım Teşvik Sistemi, Serbest Bölgeler ve Organize Sanayi Bölgeleri (OSB) Yapılanması',
          subtitle: 'Yatırım Teşvik Belgesi, Serbest Bölge Faaliyet Ruhsatı ve OSB Kurumsal Yapılanması',
          paragraphs: [
            'Türkiye’de sermaye yatırımı gerçekleştiren şirketler; Sanayi ve Teknoloji Bakanlığı tarafından verilen Yatırım Teşvik Belgeleri (YTB) ile genel, bölgesel, öncelikli ve stratejik kategorilerde KDV istisnası, gümrük vergisi muafiyeti, indirimli kurumlar vergisi ve sigorta primi işveren hissesi desteğinden yararlanabilmektedir.',
            'İhracat odaklı üretim, yazılım ve ticaret şirketleri için 3218 sayılı Serbest Bölgeler Kanunu kapsamındaki Serbest Bölge faaliyet ruhsatı süreçleri ile 4562 sayılı Organize Sanayi Bölgeleri Kanunu çerçevesindeki OSB parsel tahsisi, fabrika kuruluşu ve işletme izinlerine ilişkin hukuki danışmanlık sağlanır.'
          ]
        },
        {
          title: '3. Sürekli Kurumsal Hukuk Danışmanlığı, Sınır Ötesi Ticari Sözleşmeler ve Hissedarlar Sözleşmesi (SHA)',
          subtitle: 'Aylık Kurumsal Danışmanlık, Uluslararası Ticari Sözleşmeler ve Ortaklık Kuralları',
          paragraphs: [
            'Yerli ve yabancı sermayeli işletmeler için sürekli kurumsal hukuk danışmanlığı kapsamında genel kurul ve yönetim kurulu kararları, ticaret sicili tescilleri, mevzuat uyumu ve günlük ticari sözleşme incelemeleri düzenli olarak yürütülür. Uluslararası mal alım-satım, distribütörlük, acentelik, lisans, tedarik ve hizmet sözleşmeleri CISG ve Türk Borçlar Kanunu hükümleriyle uyumlu olarak hazırlanır.',
            'Ortaklar arasındaki yönetim dengesini ve çıkış kurallarını belirleyen Hissedarlar Sözleşmelerinde (SHA) Birlikte Satma (Tag-Along), Birlikte Satışa Zorlama (Drag-Along), ön alım hakları, veto nisapları, kilitlenme (deadlock) çözümleri ile İstanbul Tahkim Merkezi (ISTAC) veya Londra Uluslararası Tahkim Mahkemesi (LCIA) yetki kayıtları yapılandırılır.'
          ],
          calloutBox: {
            type: 'strategy',
            title: 'Yönetim Kurulu ve Genel Kurul Karar Yeter Sayıları',
            content: 'Sermaye artırımları, borçlanma limitleri, taşınmaz devirleri ve üst düzey yönetici atamaları gibi önemli konularda Esas Sözleşme ve SHA hükümlerinin birbiriyle uyumlu düzenlenmesi ortaklar arası ihtilaf riskini azaltır.'
          }
        },
        {
          title: '4. Birleşme ve Devralmalar (M&A) ile Kurumsal Hukuki Due Diligence',
          subtitle: 'Hisse Alım Sözleşmesi (SPA), Varlık Devirleri ve Rekabet Kurumu İzinleri',
          paragraphs: [
            'Şirket alım-satım ve devralma süreçleri, kapsamlı bir Hukuki Durum Tespiti (Legal Due Diligence) ile başlar. Şirketin vergi riskleri, iş hukuku ihtilafları, devam eden davaları, fikri mülkiyet kayıtları ve ticari sözleşmelerdeki kontrol değişikliği (Change of Control) hükümleri incelenerek risk raporu hazırlanır.',
            'Due Diligence sonrasında Hisse Alım Sözleşmesi (SPA) ve Varlık Devir Sözleşmeleri ile satıcının beyan ve tekeffülleri, tazminat sınırları ve emanet hesap (Escrow) mekanizmaları düzenlenir; ciro eşiklerini aşan devirlerde Rekabet Kurumu bildirimleri yürütülür.'
          ]
        },
        {
          title: '5. Sınır Ötesi Şirket Yapılanması ve Birleşik Krallık – Türkiye Ticari Koordinasyonu',
          subtitle: 'UK Limited Yapılanması, Holding Koordinasyonu ve Çifte Vergilendirmeyi Önleme',
          paragraphs: [
            'Uluslararası pazarlarda faaliyet gösteren şirketler için Türkiye ve Birleşik Krallık arasındaki Çifte Vergilendirmeyi Önleme Anlaşması (ÇVÖA) çerçevesinde temettü dağıtımları, stopaj oranları ve sınır ötesi sözleşme yapıları değerlendirilir.',
            'Resen Hukuk, Türkiye merkezli operasyonlar ile Birleşik Krallık’taki holding yapıları arasındaki hukuki ve sözleşmesel uyumu ilgili yetkili yerel hukukçularla koordineli şekilde yürütür. İnceleme: "İngiltere’de Şirket Kuruluşu: Süreç, Vergi ve Hukuk Rehberi".'
          ]
        },
        {
          title: '6. Kurumsal Yönetim, Uyum ve Yönetim Kurulu Sorumlulukları',
          subtitle: 'TTK m.553 Yönetim Kurulu Hukuki Sorumluluğu, İç Yönerge ve EGKS',
          paragraphs: [
            'Yönetim kurulu üyelerinin TTK m.553 kapsamındaki özen ve sadakat yükümlülüklerinden doğan sorumlulukları, yetki devri iç yönergeleri ve genel kurul ibra süreçleriyle çerçevelenir. Elektronik Genel Kurul Sistemi (EGKS), gizlilik sözleşmeleri (NDA), rekabet yasağı taahhütleri ve KVKK/GDPR uyum belgeleri hazırlanır. İnceleme: "Dijital Çağda Kurumsal Yönetim, Uyum ve Şirketler Hukuku".'
          ]
        },
        {
          title: '7. Ortaklar Arası Uyuşmazlıklar, Uluslararası Alacak Tahsilatı ve Yabancı Kararların Tenfizi',
          subtitle: 'TTK m.445, m.531, m.636 Davaları, Sermaye Kaybı (TTK m.376) ve Tenfiz Süreçleri',
          paragraphs: [
            'Ortaklar arasında doğan uyuşmazlıklarda; hukuka aykırı genel kurul kararlarının iptali (TTK m.445), haklı sebeple anonim şirketin feshi veya pay bedeli karşılığı ortaklıktan çıkarma (TTK m.531), limited şirketlerde haklı sebeple çıkma ve fesih (TTK m.636) ile sermaye kaybı ve borca batıklık tedbirleri (TTK m.376) kapsamında dava ve uzlaşma süreçleri yürütülür.',
            'Ayrıca yabancı şirket ve alacaklılar adına Türkiye’de uluslararası ticari alacak tahsilatı, icra takipleri, ihtiyati haciz başvuruları ve 5718 sayılı MÖHUK ile New York Sözleşmesi kapsamında yabancı mahkeme ve tahkim kararlarının Türkiye’de tanıma ve tenfizi süreçleri temsil edilmektedir.'
          ],
          bulletPoints: [
            {
              title: 'Ortaklar Arası Davalar ve Genel Kurul İptali',
              description: 'Genel kurul kararlarının iptali, azınlık haklarının korunması ve haklı sebeple fesih/çıkma davaları.',
              statuteRef: '6102 sayılı TTK m.445, 531, 636'
            },
            {
              title: 'Uluslararası Alacak Tahsilatı ve Tenfiz',
              description: 'Yabancı alacaklılar adına icra takibi, ihtiyati haciz ve yabancı mahkeme veya tahkim kararlarının Türkiye’de tenfizi.',
              statuteRef: '5718 sayılı MÖHUK m.50–62'
            }
          ]
        }
      ],
      en: [
        {
          title: '1. Entity Formation, Capital Structuring & Foreign Investor Regulation',
          subtitle: 'Joint Stock Company (A.Ş.) vs. Limited Liability Company (Ltd. Şti.) Architecture',
          paragraphs: [
            'Selecting an operating entity in Turkey, principally between an Anonim Şirket (A.Ş.) and a Limited Şirket (Ltd. Şti.), determines shareholder tax exposure, public debt liability mechanisms, and capital transfer agility. Under Foreign Direct Investment Law No. 4875, foreign investors enjoy full national treatment, enabling 100% foreign-owned single-shareholder corporate structures.',
            'Limited company shareholders are generally not liable for ordinary company debts under the Turkish Commercial Code. However, under Law No. 6183, they may be directly liable for public receivables that cannot be collected from the company, limited to their capital share ratio. Joint and several liability may arise in specific share-transfer or period-based public debt scenarios. Share transfers in joint stock companies may offer significant tax advantages, particularly where share certificates of a fully liable Turkish corporation are held for more than two years, subject to the conditions of the Income Tax Law and the taxpayer’s status.',
            'Our corporate department develops case-specific legal strategies for end-to-end setups: Central Registry (MERSİS) filings, tailored Articles of Association embodying corporate governance standards, Competition Authority statutory levies, and sworn legalization of foreign corporate parent entities. Read our guide: "Foreign Investors Guide: Company Formation & Investment Incentives in Turkey".'
          ],
          bulletPoints: [
            {
              title: 'Joint Stock Company (A.Ş.) Merits',
              description: 'Potential capital gains tax advantages on share transfers where share certificates are held for more than two years under Income Tax Law criteria; flexible share transfer mechanics; limitation of shareholder liability for ordinary corporate debts.'
            },
            {
              title: 'Limited Company (Ltd. Şti.) Parameters',
              description: 'Accessible minimum capitalization; notarial authentication and Trade Registry registration required for share transfers; direct liability for uncollectible public debts limited to capital share ratios under Law No. 6183.'
            },
            {
              title: 'Liaison & Representative Offices',
              description: 'Enabling foreign corporations to conduct non-commercial market assessments and regional coordination under Ministry of Industry licensing.'
            }
          ]
        },
        {
          title: '2. Investment Incentives, Free Zones & Organised Industrial Zones (OIZ) Structuring',
          subtitle: 'Investment Incentive Certificates, Free Zone Operating Licences & OIZ Compliance',
          paragraphs: [
            'Corporations deploying capital in Türkiye may qualify for statutory fiscal incentives through Investment Incentive Certificates (YTB) issued by the Ministry of Industry and Technology across general, regional, priority, and strategic categories, including VAT exemptions, customs duty waivers on machinery, corporate tax reductions, and employer social security support.',
            'For export-oriented manufacturing, software, and trading enterprises, we advise on Free Zone establishment and operating licences under Law No. 3218 as well as Organised Industrial Zone (OIZ) parcel allocation, lease, and operational compliance under Law No. 4562.'
          ]
        },
        {
          title: '3. Ongoing Corporate Legal Advisory (Retainer), Cross-Border Commercial Contracts & SHAs',
          subtitle: 'Retainer Corporate Counsel, International Commercial Agreements & Shareholder Governance',
          paragraphs: [
            'We provide ongoing corporate legal advisory (retainer) for Turkish and foreign-owned entities, covering annual general assemblies, board resolutions, trade registry filings, regulatory compliance, and day-to-day commercial contract review. Cross-border supply, distribution, agency, licensing, SaaS, and manufacturing agreements are drafted and reviewed under the Turkish Code of Obligations and CISG.',
            'For multi-shareholder ventures, we draft Shareholders Agreements (SHA) incorporating Tag-Along and Drag-Along rights, pre-emption clauses, reserved matters, deadlock mechanisms, and arbitration clauses (ISTAC, LCIA, or ICC).'
          ],
          calloutBox: {
            type: 'strategy',
            title: 'Alignment of Articles of Association and SHA',
            content: 'Aligning quorum and voting thresholds for capital changes, borrowing limits, property transfers, and executive appointments across both the Articles of Association and the SHA reduces the risk of corporate governance disputes.'
          }
        },
        {
          title: '4. Mergers & Acquisitions (M&A) and Legal Due Diligence',
          subtitle: 'Share Purchase Agreements (SPA), Asset Transfers & Competition Authority Clearances',
          paragraphs: [
            'Corporate acquisitions require structured Legal Due Diligence examining historical tax compliance, employment disputes, pending litigation, intellectual property ownership, and change-of-control clauses in material commercial contracts.',
            'Following due diligence, we draft and negotiate Share Purchase Agreements (SPA) and Asset Transfer Agreements addressing representations and warranties, indemnity caps, escrow mechanics, and Competition Authority merger control notifications where turnover thresholds are met.'
          ]
        },
        {
          title: '5. Cross-Border Corporate Structuring & UK–Türkiye Commercial Coordination',
          subtitle: 'International Holding Coordination & Double Taxation Treaty Review',
          paragraphs: [
            'For enterprises operating across Türkiye and the United Kingdom, we coordinate Turkish corporate documentation, intercompany agreements, dividend withholding rules, and Türkiye–UK Double Taxation Avoidance Treaty compliance alongside qualified UK corporate and tax professionals. Review: "UK Company Formation: Strategic Tax & Legal Guidance".'
          ]
        },
        {
          title: '6. Corporate Governance, Compliance & Director Liability',
          subtitle: 'Director Fiduciary Duties (TCC Art. 553), Internal Directives & Electronic General Assemblies',
          paragraphs: [
            'Board members face statutory liability under Article 553 of the TCC for breaches of statutory and fiduciary duties. We assist companies in adopting internal authority-delegation directives (İç Yönerge), Electronic General Assembly (EGKS) procedures, NDAs, non-compete clauses, and KVKK/GDPR compliance frameworks. See our brief: "Corporate Governance in the Digital Era: Fiduciary Compliance".'
          ]
        },
        {
          title: '7. Shareholder Disputes, International Debt Collection & Enforcement of Foreign Judgments (Tenfiz)',
          subtitle: 'TCC Arts. 445, 531 & 636 Litigation, Capital Impairment (Art. 376) & Cross-Border Enforcement',
          paragraphs: [
            'We represent shareholders and companies in corporate litigation including annulment of unlawful General Assembly resolutions (TCC Art. 445), just-cause dissolution or buyout actions in joint stock companies (TCC Art. 531), withdrawal and dissolution proceedings in limited liability companies (TCC Art. 636), and capital impairment / technical insolvency restructuring (TCC Art. 376).',
            'For foreign creditors and international trading partners, we conduct commercial debt collection in Türkiye through execution proceedings, preliminary attachments (İhtiyati Haciz), commercial litigation, and recognition and enforcement (Tenfiz) of foreign court judgments and international arbitral awards under Law No. 5718 (MÖHUK) and the 1958 New York Convention.'
          ],
          bulletPoints: [
            {
              title: 'Shareholder Disputes & Corporate Litigation',
              description: 'Annulment of General Assembly resolutions, minority rights protection, and just-cause buyout or dissolution lawsuits.',
              statuteRef: 'TCC Arts. 445, 531 & 636'
            },
            {
              title: 'International Debt Collection & Foreign Judgment Enforcement (Tenfiz)',
              description: 'Commercial execution proceedings, interim attachments, and enforcement of foreign judgments and arbitral awards in Türkiye.',
              statuteRef: 'Law No. 5718 (MÖHUK) Arts. 50–62'
            }
          ]
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'foreign-investors-guide-company-formation-investment-incentives-turkiye',
          title: 'Yabancı Yatırımcılar İçin Şirket Kuruluşu ve Yatırım Teşvikleri Rehberi',
          badge: 'Şirket Kuruluşu',
          description: 'Doğrudan yabancı yatırımlar, A.Ş. ve LTD kuruluş adımları, teşvik bölgeleri ve vergi indirimleri.'
        },
        {
          slug: 'corporate-governance-in-the-digital-age',
          title: 'Dijital Çağda Kurumsal Yönetim, Uyum ve Şirketler Hukuku',
          badge: 'Kurumsal Uyum',
          description: 'Yönetim kurulu sorumlulukları, dijital genel kurullar ve hissedarlar arası denetim mekanizmaları.'
        },
        {
          slug: 'ingilterede-sirket-kurulusu',
          title: 'İngiltere’de Şirket Kuruluşu: Süreç, Vergi ve Hukuk Rehberi',
          badge: 'UK Şirket',
          description: 'Companies House tescili, kurumsal bankacılık, çifte vergilendirme ve holding yapıları.'
        },
        {
          slug: 'turkiyede-calisma-izni-basvurusu-nasil-yapilir',
          title: 'Yabancı Şirket Ortakları ve Personel Çalışma İzni Süreci',
          badge: 'Çalışma İzinleri',
          description: 'Bakanlık değerlendirme kriterleri, 5 Türk istihdam kuralı ve sermaye gereksinimleri.'
        }
      ],
      en: [
        {
          slug: 'foreign-investors-guide-company-formation-investment-incentives-turkiye',
          title: 'Foreign Investors Guide: Company Formation & Investment Incentives in Turkey',
          badge: 'Entity Setup',
          description: 'Step-by-step roadmap on incorporation, incentive certificate tiers, and tax exemptions.'
        },
        {
          slug: 'corporate-governance-in-the-digital-age',
          title: 'Corporate Governance in the Digital Era: Fiduciary Compliance',
          badge: 'Governance & Risk',
          description: 'Board responsibilities, digital general assemblies, and intra-shareholder controls.'
        },
        {
          slug: 'ingilterede-sirket-kurulusu',
          title: 'UK Company Formation: Strategic Tax & Legal Guidance',
          badge: 'UK Expansion',
          description: 'Companies House registration, holding company architectures, and international banking.'
        },
        {
          slug: 'turkiyede-calisma-izni-basvurusu-nasil-yapilir',
          title: 'Work Permits for Foreign Shareholders & Key Personnel in Turkey',
          badge: 'Executive Mobility',
          description: 'Ministry criteria, statutory workforce quotas, and corporate compliance.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'Yabancı bir kişi veya şirket Türkiye’de tek başına %100 pay sahibi olarak şirket kurabilir mi?',
          answer: 'Evet. 4875 sayılı Doğrudan Yabancı Yatırımlar Kanunu ve 6102 sayılı TTK uyarınca yabancı gerçek veya tüzel kişiler, Türk vatandaşı bir ortağa ihtiyaç duymaksızın %100 yabancı sermayeli tek ortaklı Anonim veya Limited şirket kurabilir.'
        },
        {
          question: 'Anonim Şirket mi yoksa Limited Şirket mi kurmak daha avantajlıdır?',
          answer: 'Büyük ölçekli yatırımlar, dış finansman veya ortak alma hedefi olan ya da ileride hisse devri planlayan işletmeler için Anonim Şirket (A.Ş.) vergi muafiyetleri ve kamu borçlarından kişisel sorumluluğun olmaması nedeniyle çok daha avantajlıdır. Küçük ölçekli aile işletmeleri için ise Limited Şirket daha sade bir yönetim yapısı sunar.'
        },
        {
          question: 'Hissedarlar Sözleşmesi (SHA) ile Esas Sözleşme arasında fark nedir?',
          answer: 'Esas sözleşme Ticaret Sicili’nde yayınlanan ve üçüncü kişileri de bağlayan resmi kurallardır. Hissedarlar Sözleşmesi (SHA) ise ortaklar arasında gizli kalan, veto hakları, hisse devir kısıtlamaları (Tag/Drag along) ve kilitlenme çözümlerini düzenleyen özel borçlar hukuku sözleşmesidir.'
        },
        {
          question: 'Yatırım Teşvik Belgesi yabancı yatırımcılara hangi avantajları sağlar?',
          answer: 'Sanayi ve Teknoloji Bakanlığı’ndan alınan teşvik belgesi; KDV istisnası, gümrük vergisi muafiyeti, indirimli kurumlar vergisi, SGK işveren hissesi desteği ve faiz/kâr payı desteği gibi doğrudan maliyet düşürücü destekler sağlar.'
        }
      ],
      en: [
        {
          question: 'Can a foreign national or foreign company incorporate a 100% owned Turkish entity without local partners?',
          answer: 'Yes. Under the Foreign Direct Investment Law No. 4875 and the TCC, foreign natural persons or corporations can incorporate single-shareholder Anonim or Limited companies with 100% foreign ownership.'
        },
        {
          question: 'What is the primary operational advantage of an A.Ş. over an Ltd. in Turkey?',
          answer: 'In a Joint Stock Company (A.Ş.), shareholder liability for ordinary corporate obligations is limited to subscribed share capital under the TCC, and public debts are pursued against the legal entity and its legal representatives under Law No. 6183. In addition, share transfers may provide capital gains tax relief where share certificates are held for more than two years, subject to statutory conditions. In a Limited Company, shareholders may be directly liable for uncollectible public debts in proportion to their capital share ratio under Law No. 6183.'
        },
        {
          question: 'What distinguishes a Shareholders Agreement (SHA) from Articles of Association?',
          answer: 'The Articles of Association constitute public constitutional records registered at the Trade Registry. The SHA is a confidential, legally binding contract governing veto thresholds, transfer restrictions (tag/drag along), and deadlock remedies.'
        },
        {
          question: 'What specific benefits does an Investment Incentive Certificate (YTB) offer foreign investors?',
          answer: 'Issued by the Ministry of Industry, an incentive certificate affords full VAT exemption, customs duty waivers on machinery imports, reduced corporate tax rates, employer social security premium relief, and interest subsidies.'
        }
      ]
    }
  },

  'inheritance-private-client': {
    id: 'inheritance-private-client',
    wordCountTarget: '2,200+ words',
    metaKeywords: [
      'Turkish Inheritance Law', 'Miras Hukuku', 'Dissolution of Joint Ownership', 'Partition Lawsuit',
      'İzale-i Şuyu', 'Veraset İlamı', 'Certificate of Inheritance Turkey', 'Blue Card Law No 5901',
      'Mavi Kart Miras', 'Muris Muvazaası', 'MÖHUK Art 20', 'Estate Transfer Turkey'
    ],
    leadSummary: {
      tr: 'Miras intikali, yabancı unsurlu terekelerin tasfiyesi, ortaklığın giderilmesi (İzale-i Şuyu) davaları, resmi vasiyetname düzenlenmesi ve Mavi Kart (5901 sayılı Kanun) sahiplerinin Türkiye’deki miras haklarının yurt dışından vekâleten yürütülmesi konusunda hukuki danışmanlık ve dava takibi sunmaktayız.',
      en: 'Based in Türkiye and advising clients internationally, we provide legal representation and advisory services in Turkish succession proceedings, remote estate transfers, Dissolution of Joint Ownership (Partition Lawsuits), cross-border wills, and Blue Card (Law No. 5901) inheritance matters.'
    },
    sections: {
      tr: [
        {
          title: '1. Yurt Dışından Vekâleten Miras İntikali ve Veraset İlamı Süreçleri',
          subtitle: '5718 Sayılı MÖHUK m. 20 ve 43, Noterlik ve Sulh Hukuk Mahkemesi Yetki Ayrımı',
          paragraphs: [
            'Mirasbırakanın Türkiye’de taşınmazı, banka mevduatı veya şirket hissesi bulunması halinde mirasçıların yasal haklarını kullanabilmesi için öncelikle Veraset İlamı (Mirasçılık Belgesi) alınması ve ardından veraset ve intikal vergisi beyanlarının tamamlanarak tapu ve banka intikallerinin gerçekleştirilmesi gerekir. Yurt dışında yaşayan Türk vatandaşları, Mavi Kart sahipleri ve yabancı uyruklu mirasçılar bu süreçlerin tamamını Türkiye’ye seyahat etmeden, konsolosluk veya Apostilli vekâletname aracılığıyla takip ettirebilir.',
            '5718 sayılı Milletlerarası Özel Hukuk ve Usul Hukuku Hakkında Kanun (MÖHUK) m. 20 uyarınca miras, ölenin millî hukukuna tabi olmakla birlikte; Türkiye’de bulunan taşınmazlar hakkında kesin olarak Türk Hukuku uygulanır. Mirasçılar arasında yabancı uyruklu kişi bulunması, nüfus kayıtlarında yurt dışı bağlantılı eksiklikler olması veya yabancı mahkeme kararlarının tanınması gerektiğinde noterler veraset ilamı düzenleyemez; bu durumda yetkili Sulh Hukuk Mahkemesi nezdinde dava açılması gerekir.'
          ],
          bulletPoints: [
            {
              title: 'Yabancı Unsurlu Veraset İlamı Davaları',
              description: 'Yabancı uyruklu mirasçılar veya yabancı resmi kayıtlar içeren terekelerde Sulh Hukuk Mahkemesi’nden mirasçılık belgesi temini ve nüfus kayıtlarının uyumlu hale getirilmesi.',
              statuteRef: '5718 sayılı MÖHUK m. 20 & m. 43; TMK m. 598'
            },
            {
              title: 'Veraset ve İntikal Vergisi Beyanı ve İlişik Kesme',
              description: '7338 sayılı Kanun kapsamında süresinde veraset ve intikal vergisi beyannamesinin verilmesi, vergi dairesinden ilişik kesme belgesi alınması ve tapu/banka intikal işlemlerinin sonuçlandırılması.',
              statuteRef: '7338 sayılı Veraset ve İntikal Vergisi Kanunu'
            },
            {
              title: 'Yabancı Mirasçıların Taşınmaz İktisabı ve Tasfiyesi',
              description: '2644 sayılı Tapu Kanunu m. 35 kapsamındaki ülke bazlı edinim sınırlamalarının incelenmesi; miras yoluyla edinilen ancak kanunen elde tutulamayan taşınmazların yasal süre içinde tasfiyesi veya bedele çevrilmesi.',
              statuteRef: '2644 sayılı Tapu Kanunu m. 35'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Yurt Dışından Verilen Vekâletnamelerde Şekil Şartları',
            content: 'Taşınmaz intikali, satış veya miras davalarında kullanılacak vekâletnamelerin Türk konsolosluklarında düzenlenmesi ya da yabancı noter huzurunda düzenlenip Lahey Apostil şerhi ve yeminli Türkçe tercüme ile onaylanması gerekir. Gayrimenkul yetkisi içeren vekâletnamelerde güncel fotoğraf ve açık yetki ibareleri aranır.'
          }
        },
        {
          title: '2. Ortaklığın Giderilmesi (İzale-i Şuyu) Davaları ve Zorunlu Arabuluculuk',
          subtitle: '6325 Sayılı Kanun m. 18/B Uyarınca Dava Şartı Arabuluculuk ve Paylaştırma Süreci',
          paragraphs: [
            'Miras yoluyla birden fazla mirasçıya intikal eden taşınmazlarda elbirliği mülkiyetinin (iştirak halinde mülkiyet) paylı mülkiyete çevrilmesi veya ortaklığın tamamen sonlandırılması sıklıkla uyuşmazlık konusu olmaktadır. Mirasçıların taşınmazın kullanımı, kiralanması veya satışı konusunda anlaşamaması halinde herhangi bir paydaş, Ortaklığın Giderilmesi (İzale-i Şuyu) davası açarak aynen taksim veya satış suretiyle ortaklığın sona erdirilmesini talep edebilir.',
            '1 Eylül 2023 tarihinden itibaren yürürlüğe giren 6325 sayılı Hukuk Uyuşmazlıklarında Arabuluculuk Kanunu m. 18/B uyarınca, taşınır ve taşınmazların paylaştırılmasına ve ortaklığın giderilmesine ilişkin uyuşmazlıklarda dava açmadan önce arabuluculuğa başvurulması zorunlu dava şartıdır. Arabuluculuk aşamasında uzlaşma sağlanamaması halinde Sulh Hukuk Mahkemesi’nde dava açılır ve kıymet takdiri sonrası açık artırma (ihale) süreci yürütülür.'
          ],
          bulletPoints: [
            {
              title: 'Dava Şartı Arabuluculuk ve Rızai Paylaşım Sözleşmeleri',
              description: 'Dava açılmadan önce zorunlu arabuluculuk sürecinin yönetilmesi; mirasçılar arasında noter onaylı veya arabuluculuk icra edilebilirlik şerhli paylaşım protokollerinin hazırlanması.',
              statuteRef: '6325 sayılı Kanun m. 18/B'
            },
            {
              title: 'Aynen Taksim ve Satış Suretiyle İzale-i Şuyu Takibi',
              description: 'Taşınmazın fiilen bölünebilirliğinin bilirkişi raporuyla değerlendirilmesi, kıymet takdirine itirazlar ve satış memurluğu nezdinde açık artırma işlemlerinin takibi.',
              statuteRef: '4721 sayılı TMK m. 698–699'
            },
            {
              title: 'Muhdesatın Aidiyeti ve Ecrimisil (Haksız İşgal Tazminatı)',
              description: 'Miras konusu taşınmaz üzerindeki yapıların kime ait olduğunun tespiti ve taşınmazı tek başına kullanan mirasçılara karşı intifadan men sonrası ecrimisil talepleri.',
              statuteRef: '4721 sayılı TMK m. 683 & m. 995'
            }
          ]
        },
        {
          title: '3. Muris Muvazaası, Tenkis, Vasiyetname ve Tereke Tespiti Davaları',
          subtitle: 'Saklı Payın Korunması, Mirasçılıktan Çıkarma ve Mirasın Reddi (Reddi Miras)',
          paragraphs: [
            'Mirasbırakanın sağlığında mal kaçırma amacıyla taşınmazlarını gerçekte bağış olmasına rağmen tapuda satış gibi göstererek devretmesi halinde, miras hakları zedelenen mirasçılar Muris Muvazaasına dayalı tapu iptali ve tescil davası açabilir. Bu dava zamanaşımına tabi olmayıp mirasbırakanın vefatından sonra her zaman ikame edilebilir.',
            'Türk Medeni Kanunu kapsamında altsoy (çocuklar ve torunlar) ile sağ kalan eşin kanunen korunan saklı payları bulunmaktadır. Saklı payları ihlal eden vasiyetnameler veya sağlararası kazandırmalara karşı Tenkis Davası açılabileceği gibi, borca batık terekelerde mirasçıların kişisel sorumluluktan kurtulması için 3 aylık hak düşürücü süre içinde Mirasın Reddi (Reddi Miras) başvurusu yapılmalıdır.'
          ],
          bulletPoints: [
            {
              title: 'Muris Muvazaası Nedeniyle Tapu İptali ve Tescil',
              description: 'Mirasçılardan mal kaçırma kastıyla yapılan muvazaalı tapu devirlerinin iptali ve taşınmazların terekeye veya mirasçı payları oranında tescili.',
              statuteRef: '01.04.1974 Tarihli 1/2 Sayılı YİBK; TBK m. 19'
            },
            {
              title: 'Saklı Payın Korunması (Tenkis) ve Vasiyetnamenin İptali',
              description: 'Vasiyetnamenin şekil, ehliyet veya irade sakatlığı nedeniyle iptali davaları ile saklı pay ihlallerine karşı tenkis taleplerinin takibi.',
              statuteRef: '4721 sayılı TMK m. 505–571'
            },
            {
              title: 'Resmi Vasiyetname ve Uluslararası Miras Planlaması',
              description: 'Türkiye’de ve yurt dışında malvarlığı bulunan bireyler için çifte hukuk sistemine uyumlu resmi vasiyetname ve miras sözleşmesi hazırlığı.',
              statuteRef: '4721 sayılı TMK m. 532–545'
            },
            {
              title: 'Tereke Tespiti ve Mirasın Reddi (Reddi Miras)',
              description: 'Mirasbırakanın aktif ve pasif malvarlığının mahkeme kanalıyla tespiti ile borca batık terekelerde 3 aylık süre içinde gerçek veya hükmen ret davaları.',
              statuteRef: '4721 sayılı TMK m. 589–618'
            }
          ]
        },
        {
          title: '4. Mavi Kart (5901 Sayılı Kanun) Sahiplerinin Miras ve Malvarlığı Hakları',
          subtitle: 'Mavi Kartlılar Kütüğü, Banka ve Tapu İşlemleri ile Yurt Dışı Temsil',
          paragraphs: [
            'Doğumla Türk vatandaşı olup da çıkma izni almak suretiyle Türk vatandaşlığını kaybedenler ve üçüncü dereceye kadar altsoyları, 5901 sayılı Türk Vatandaşlığı Kanunu m. 28 uyarınca Mavi Kart kapsamında Türk vatandaşlarına tanınan miras, mülkiyet ve taşınmaz edinimi haklarından yararlanmaya devam eder. Uygulamada Mavi Kartlılar Kütüğü’ndeki kayıt uyumsuzlukları, eski nüfus kayıtlarıyla eşleştirme sorunları veya banka/tapu idarelerinin ek belge talepleri nedeniyle süreçler uzayabilmektedir.',
            'Mavi Kart sahipleri ile yurt dışında yerleşik Türk vatandaşlarının Türkiye’deki gayrimenkul yönetimi, banka hesaplarının intikali, kira ve satış bedellerinin yasal transferi ve miras uyuşmazlıklarının çözümünde tüm idari ve yargısal aşamaları koordine etmekteyiz.'
          ],
          calloutBox: {
            type: 'warning',
            title: 'Mirasın Reddi İçin 3 Aylık Hak Düşürücü Süre',
            content: 'Mirasbırakanın borçlarının malvarlığından fazla olması durumunda mirasçıların kişisel malvarlıklarıyla sorumlu olmamaları için ölümü öğrendikleri tarihten itibaren 3 ay içinde Sulh Hukuk Mahkemesi’ne başvurarak mirası reddetmeleri gerekir. Bu sürenin kaçırılması halinde yalnızca terekenin açıkça borca batık olduğunun ispatlandığı hükmen ret yoluna başvurulabilir.'
          }
        }
      ],
      en: [
        {
          title: '1. Remote Inheritance Transfers & Certificates of Inheritance (Veraset İlamı)',
          subtitle: 'Law No. 5718 (MÖHUK) Arts. 20 & 43, Notarial vs. Judicial Jurisdiction & Estate Clearance',
          paragraphs: [
            'When a deceased person leaves real estate, bank accounts, or company shares in Türkiye, heirs must obtain a Certificate of Inheritance (Veraset İlamı), submit inheritance and transfer tax declarations, and complete Land Registry (Tapu) and bank transfers. Turkish nationals abroad, Blue Card (Law No. 5901) holders, and foreign national heirs can complete these procedures remotely without travelling to Türkiye through a properly executed Power of Attorney.',
            'Under Article 20 of Law No. 5718 (Turkish Private International Law, MÖHUK), succession is generally governed by the national law of the deceased, while immovable property located in Türkiye is strictly subject to Turkish succession law. Where any heir is a foreign national, where civil registry records require reconciliation with foreign documents, or where a foreign court record is involved, Turkish notaries cannot issue a Certificate of Inheritance and an application must be filed before the competent Civil Court of Peace (Sulh Hukuk Mahkemesi).'
          ],
          bulletPoints: [
            {
              title: 'Court-Issued Certificates of Inheritance for Foreign & Cross-Border Heirs',
              description: 'Filing judicial inheritance certificate applications before the Civil Court of Peace, authenticating foreign civil status documents, and aligning population records.',
              statuteRef: 'Law No. 5718 (MÖHUK) Arts. 20 & 43; TCC Art. 598'
            },
            {
              title: 'Inheritance & Transfer Tax Declarations & Tax Clearance',
              description: 'Preparing and filing statutory declarations under Law No. 7338, obtaining tax clearance certificates, and completing Land Registry and bank releases.',
              statuteRef: 'Inheritance & Transfer Tax Law No. 7338'
            },
            {
              title: 'Foreign Heir Property Acquisition & Statutory Liquidation Rules',
              description: 'Reviewing country-specific acquisition limits under Article 35 of Land Registry Law No. 2644 and managing compliant transfer or liquidation where statutory restrictions apply.',
              statuteRef: 'Land Registry Law No. 2644 Art. 35'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Executing a Valid Power of Attorney from Abroad',
            content: 'Powers of Attorney for Turkish inheritance transfers, property sales, or litigation may be executed at a Turkish Consulate abroad or before a local notary public followed by a Hague Apostille and sworn Turkish translation. Real estate authority requires passport photographs and explicit statutory authorization wording.'
          }
        },
        {
          title: '2. Dissolution of Joint Ownership (Partition Lawsuits) & Mandatory Mediation',
          subtitle: 'Pre-Litigation Mediation Under Law No. 6325 Art. 18/B & Judicial Partition / Sale',
          paragraphs: [
            'Inherited real estate in Türkiye initially passes into joint ownership (elbirliği mülkiyeti) among all heirs. Where co-heirs cannot reach agreement on using, leasing, or selling inherited land or residential units, any co-owner is entitled to initiate a Dissolution of Joint Ownership (Partition Lawsuit) (Ortaklığın Giderilmesi / İzale-i Şuyu) to terminate co-ownership either through physical division (aynen taksim) or public judicial auction (satış suretiyle).',
            'Effective September 1, 2023, under Article 18/B of Mediation Law No. 6325, mandatory pre-litigation mediation is a statutory precondition before filing a Dissolution of Joint Ownership (Partition Lawsuit). We represent overseas and domestic co-heirs during mandatory mediation negotiations and, where settlement is not reached, throughout Civil Court of Peace litigation, court appraisal reviews, and judicial auction proceedings.'
          ],
          bulletPoints: [
            {
              title: 'Mandatory Pre-Litigation Mediation & Amicable Partition Agreements',
              description: 'Representing co-heirs in compulsory mediation sessions and drafting enforceable settlement or voluntary partition agreements to avoid auction value erosion.',
              statuteRef: 'Mediation Law No. 6325 Art. 18/B'
            },
            {
              title: 'Dissolution of Joint Ownership (Partition Lawsuit) Representation',
              description: 'Handling judicial filings, contesting undervalued court appraisals, and representing heirs through judicial sale and proceeds distribution.',
              statuteRef: 'Turkish Civil Code (Law No. 4721) Arts. 698–699'
            },
            {
              title: 'Occupancy Compensation (Ecrimisil) & Structure Ownership Claims',
              description: 'Pursuing compensation claims where one co-heir exclusively occupies inherited property without consent, and resolving disputes over buildings constructed on shared land.',
              statuteRef: 'Turkish Civil Code Arts. 683 & 995'
            }
          ]
        },
        {
          title: '3. Estate Litigation, Wills & Cross-Border Succession Planning',
          subtitle: 'Collusive Transfers (Muris Muvazaası), Reserved Share (Tenkis) & Estate Renunciation',
          paragraphs: [
            'Turkish succession law establishes statutory reserved shares (saklı pay) protecting descendants and the surviving spouse. If the deceased transferred real estate during their lifetime under the guise of a sham sale to deprive certain heirs of their inheritance rights, disadvantaged heirs may bring a Collusive Transfer (Muris Muvazaası) title deed cancellation and registration lawsuit, which is not subject to a statute of limitations after the deceased’s passing.',
            'We also advise international families holding assets in both Türkiye and overseas jurisdictions on drafting Official Wills (Resmi Vasiyetname) compliant with Turkish Civil Code formalities, as well as handling estate determination (tereke tespiti), reserved share reduction (tenkis) lawsuits, and estate renunciation (reddi miras) where an estate is burdened with debt.'
          ],
          bulletPoints: [
            {
              title: 'Collusive Transfer (Muris Muvazaası) Title Deed Cancellation',
              description: 'Litigating against disguised lifetime property transfers made with the intent to circumvent statutory heirs.',
              statuteRef: 'Supreme Court Unification Decision 1974/1–2; TCO Art. 19'
            },
            {
              title: 'Reserved Share (Tenkis) & Will Annulment Lawsuits',
              description: 'Challenging wills or lifetime dispositions that infringe forced heirship quotas or fail statutory execution formalities.',
              statuteRef: 'Turkish Civil Code Arts. 505–571'
            },
            {
              title: 'Official Wills & Cross-Border Estate Structuring',
              description: 'Drafting Turkish notarial wills coordinated with foreign estate plans to prevent conflict-of-laws friction between Türkiye and UK/overseas estates.',
              statuteRef: 'Turkish Civil Code Arts. 532–545'
            },
            {
              title: 'Estate Inventory Determination & Renunciation (Reddi Miras)',
              description: 'Court-ordered asset and liability identification and filing timely estate renunciation petitions within the statutory three-month period for insolvent estates.',
              statuteRef: 'Turkish Civil Code Arts. 589–618'
            }
          ]
        },
        {
          title: '4. Blue Card (Law No. 5901) Estate & Private Client Representation',
          subtitle: 'Blue Card Registry Alignment, Property Administration & Bank Asset Transfers',
          paragraphs: [
            'Former Turkish citizens by birth who renounced Turkish citizenship with official exit permission, along with their descendants up to the third degree, retain statutory inheritance, property ownership, and real estate acquisition rights equivalent to Turkish citizens under Article 28 of the Turkish Citizenship Law (Blue Card, Law No. 5901).',
            'In practice, heirs holding a Blue Card (Law No. 5901) frequently encounter administrative delays due to discrepancies between the Blue Card Registry (Mavi Kartlılar Kütüğü), historical civil records, or banking compliance checks. We coordinate registry updates, Land Registry transfers, asset sales, and lawful cross-border fund transfers on behalf of clients residing in the UK and internationally.'
          ],
          calloutBox: {
            type: 'warning',
            title: 'Three-Month Statutory Deadline for Estate Renunciation',
            content: 'Under Article 606 of the Turkish Civil Code, heirs who wish to renounce an indebted estate must file a formal declaration before the Civil Court of Peace within three months of learning of the deceased’s death. Missing this deadline can expose heirs to personal liability for estate debts unless statutory insolvency conditions are judicially proven.'
          }
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'mavi-kart-miras-calisma-sosyal-guvenlik-haklari',
          title: 'Mavi Kart Sahiplerinin Miras, Çalışma ve Sosyal Güvenlik Hakları',
          badge: 'Mavi Kart & Miras',
          description: '5901 sayılı Kanun m. 28 kapsamında miras intikali, taşınmaz edinimi ve sosyal güvenlik hakları.'
        },
        {
          slug: 'mavi-kart-nedir-basvuru-sureci-haklar',
          title: 'Mavi Kart Nedir? Başvuru Süreci ve Hukuki Haklar',
          badge: 'Mavi Kart',
          description: 'Mavi Kart kütüğü kayıt işlemleri, altsoy hakları ve Türkiye’deki resmi işlemlerin takibi.'
        },
        {
          slug: 'mavi-kart-sahipleri-turkiyede-hangi-haklara-sahip',
          title: 'Mavi Kart Sahipleri Türkiye’de Hangi Haklara Sahip?',
          badge: 'Özel Hukuk',
          description: 'Taşınmaz mülkiyeti, bankacılık işlemleri ve miras hukukunda Mavi Kart uygulaması.'
        },
        {
          slug: 'yurt-disinda-duzenlenmis-vekletnamelerin-turkiyede-kullanimi',
          title: 'Yurt Dışında Düzenlenmiş Vekâletnamelerin Türkiye’de Kullanımı',
          badge: 'Vekâletname',
          description: 'Konsolosluk, Apostil şerhi, noter onayı ve taşınmaz/miras işlemlerinde geçerlilik şartları.'
        }
      ],
      en: [
        {
          slug: 'mavi-kart-miras-calisma-sosyal-guvenlik-haklari',
          title: 'Blue Card Inheritance, Work & Social Security Rights in Türkiye',
          badge: 'Blue Card & Estates',
          description: 'Overview of succession, property ownership, and statutory rights under Law No. 5901 Art. 28.'
        },
        {
          slug: 'mavi-kart-nedir-basvuru-sureci-haklar',
          title: 'What Is the Blue Card? Application Process & Legal Rights',
          badge: 'Blue Card',
          description: 'Registry procedures, descendant eligibility, and practical administration in Türkiye.'
        },
        {
          slug: 'mavi-kart-sahipleri-turkiyede-hangi-haklara-sahip',
          title: 'Key Rights of Blue Card Holders in Türkiye',
          badge: 'Private Client',
          description: 'Property ownership, banking administration, and inheritance rules for Blue Card holders.'
        },
        {
          slug: 'yurt-disinda-duzenlenmis-vekletnamelerin-turkiyede-kullanimi',
          title: 'Using Foreign Powers of Attorney in Türkiye',
          badge: 'Power of Attorney',
          description: 'Consular execution, Hague Apostille rules, and validity requirements for property and estate filings.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'Yurt dışında yaşıyorum; Türkiye’ye gelmeden miras intikali ve satış işlemi yapabilir miyim?',
          answer: 'Evet. Bulunduğunuz ülkedeki Türk Konsolosluğu’nda veya yerel noter huzurunda Apostil şerhi alınarak düzenlenecek özel yetkili vekâletname ile veraset ilamı, vergi beyanı, tapu intikali, banka hesaplarının çözülmesi ve satış işlemleri Türkiye’ye gelmeden yürütülebilir.'
        },
        {
          question: 'Miras kalan taşınmazda diğer mirasçılar satışa yanaşmıyorsa ne yapılabilir?',
          answer: '6325 sayılı Kanun m. 18/B gereğince önce zorunlu arabuluculuğa başvurulur. Arabuluculukta uzlaşma sağlanamazsa Sulh Hukuk Mahkemesi’nde Ortaklığın Giderilmesi (İzale-i Şuyu) davası açılarak taşınmazın aynen taksimi veya açık artırma yoluyla satılarak bedelinin paylaştırılması talep edilebilir.'
        },
        {
          question: 'Yabancı uyruklu eş veya çocuklar Türkiye’deki taşınmazlara mirasçı olabilir mi?',
          answer: 'Evet. Türkiye’deki taşınmazlar bakımından Türk miras hukuku uygulanır ve yasal mirasçılık sıfatı vatandaşlığa göre ortadan kalkmaz. Ancak 2644 sayılı Tapu Kanunu m. 35 kapsamındaki ülke sınırlamalarına tabi bir uyruk söz konusuysa, taşınmazın yasal süre içinde tasfiye edilerek bedelinin mirasçıya ödenmesi gerekir.'
        },
        {
          question: 'Mavi Kart (5901 sayılı Kanun) sahipleri miras işlemlerinde yabancı sayılır mı?',
          answer: 'Hayır. 5901 sayılı Kanun m. 28 uyarınca Mavi Kart sahipleri miras, mülkiyet ve taşınmaz edinimi konularında Türk vatandaşlarına tanınan haklardan yararlanır. Yalnızca Mavi Kartlılar Kütüğü kayıtlarının güncel ve eksiksiz olması önem taşır.'
        }
      ],
      en: [
        {
          question: 'Can I complete an inheritance transfer or property sale in Türkiye without travelling there?',
          answer: 'Yes. Through a Power of Attorney issued at a Turkish Consulate or notarized locally with a Hague Apostille, an attorney in Türkiye can obtain the Certificate of Inheritance, file tax declarations, transfer title deeds, release bank balances, and represent you in court or sales proceedings.'
        },
        {
          question: 'What can I do if co-heirs refuse to cooperate on selling an inherited Turkish property?',
          answer: 'Under Law No. 6325 Art. 18/B, you must first initiate mandatory pre-litigation mediation. If no agreement is reached, any co-heir can file a Dissolution of Joint Ownership (Partition Lawsuit) before the Civil Court of Peace for physical partition or judicial sale and distribution of proceeds.'
        },
        {
          question: 'Can foreign national spouses or children inherit real estate in Türkiye?',
          answer: 'Yes. Immovable property in Türkiye is governed by Turkish succession law regardless of nationality. Where the foreign heir’s country of nationality is subject to acquisition restrictions under Article 35 of Land Registry Law No. 2644, the property must be liquidated within the statutory period and the proceeds paid to the heir.'
        },
        {
          question: 'Are Blue Card (Law No. 5901) holders treated as foreign nationals in Turkish inheritance matters?',
          answer: 'No. Under Article 28 of Law No. 5901, Blue Card holders retain statutory rights equivalent to Turkish citizens in inheritance and property ownership, provided their Blue Card Registry records are properly maintained.'
        }
      ]
    }
  },

  'family-matrimonial-law': {
    id: 'family-matrimonial-law',
    wordCountTarget: '2,200+ words',
    metaKeywords: [
      'Turkish Family Law', 'Aile Hukuku', 'Recognition Enforcement Foreign Divorce Turkey',
      'Tanıma ve Tenfiz', 'MÖHUK Art 50', 'Law No 5490 Art 27/A', 'Cross-Border Divorce Turkey',
      'Hague Convention Child Abduction Turkey', 'Mal Rejimi Tasfiyesi', 'UK Divorce Recognition Turkey'
    ],
    leadSummary: {
      tr: 'Yabancı mahkemelerden alınan boşanma kararlarının Türkiye’de tanınması ve tenfizi, 5490 sayılı Kanun m. 27/A kapsamında konsolosluk ve idari boşanma tescili, yabancılık unsurlu boşanma ve mal rejimi tasfiyesi ile uluslararası velayet ve nafaka süreçlerinde hukuki temsil sağlamaktayız.',
      en: 'Based in Türkiye and advising clients internationally, we represent clients in the recognition and enforcement of foreign divorce decrees (Tanıma ve Tenfiz), consular and administrative divorce registration under Law No. 5490 Art. 27/A, cross-border divorce and property division, international custody and alimony, and Hague Convention return proceedings.'
    },
    sections: {
      tr: [
        {
          title: '1. Yabancı Boşanma Kararlarının Türkiye’de Tanınması ve Tenfizi',
          subtitle: '5718 Sayılı MÖHUK m. 50–58 Kapsamında Aile Mahkemesi Süreci',
          paragraphs: [
            'İngiltere, Avrupa Birliği ülkeleri, ABD veya başka bir yabancı ülkede verilen boşanma kararları, Türkiye’deki nüfus kayıtlarına kendiliğinden yansımaz. Yabancı mahkeme kararının Türkiye’de hukuki sonuç doğurabilmesi, tarafların Türk nüfus kütüğünde boşanmış görünmesi ve yeniden evlenme, miras veya mal rejimi haklarının netleşmesi için kararın Türkiye’de tanınması veya icra edilebilirlik içeren hükümler (nafaka, velayet, tazminat) açısından tenfiz edilmesi gerekir.',
            'Tanıma ve tenfiz davalarında Türk Aile Mahkemesi yabancı kararın esasına girmez; ancak 5718 sayılı MÖHUK m. 50–58 uyarınca kararın kesinleşmiş olması, yetkili makamca verilmiş bulunması, Türk kamu düzenine açıkça aykırı olmaması ve davalının savunma hakkının ihlal edilmemiş olması şartlarını denetler. Özellikle diğer eşin iş birliği yapmadığı veya nafaka/velayet icrası gerektiren dosyalarda dava yolu zorunludur.'
          ],
          bulletPoints: [
            {
              title: 'Kesinleşme Şerhi, Apostil ve Yeminli Tercüme Kontrolü',
              description: 'Yabancı boşanma kararının (örneğin İngiltere Final Order / Decree Absolute) kesinleşme belgesinin, Lahey Apostil onayının ve noter tasdikli Türkçe tercümesinin eksiksiz hazırlanması.',
              statuteRef: '5718 sayılı MÖHUK m. 53'
            },
            {
              title: 'Tek Taraflı Tanıma ve Tenfiz Davaları',
              description: 'Eski eşin Türkiye’de vekâletname vermediği veya ulaşılamadığı durumlarda yurt dışı tebligat (Lahey Tebligat Sözleşmesi) süreçlerinin yürütülerek kararın Türkiye’de tescil edilmesi.',
              statuteRef: '5718 sayılı MÖHUK m. 50–58'
            },
            {
              title: 'Nafaka, Velayet ve Tazminat Hükümlerinin Tenfizi',
              description: 'Yabancı kararda yer alan icrai nitelikteki çocuk/eş nafakası ve velayet hükümlerinin Türkiye’de icra edilebilir hale getirilmesi.',
              statuteRef: '5718 sayılı MÖHUK m. 50 & m. 54'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'İngiltere Boşanma Kararlarında Final Order / Decree Absolute Gerekliliği',
            content: 'İngiltere ve Galler mahkemelerince verilen Conditional Order (eski Decree Nisi) kesinleşmiş boşanma hükmü değildir. Türkiye’de tanıma veya idari tescil yapılabilmesi için mahkeme mühürlü Final Order (veya Decree Absolute) belgesinin Apostil şerhiyle birlikte sunulması gerekir.'
          }
        },
        {
          title: '2. 5490 Sayılı Kanun m. 27/A Kapsamında İdari ve Konsolosluk Tescili',
          subtitle: 'Dava Açmaksızın Nüfus Müdürlükleri ve Dış Temsilcilikler Nezdinde Tescil',
          paragraphs: [
            '5490 sayılı Nüfus Hizmetleri Kanunu’na eklenen m. 27/A hükmü uyarınca, yabancı ülke adli veya idari makamlarınca verilen boşanma, evliliğin butlanı, iptali veya mevcut olup olmadığının tespitine ilişkin kesinleşmiş kararlar, kanuni şartların sağlanması halinde mahkemede tanıma davası açılmaksızın doğrudan nüfus kütüğüne tescil edilebilmektedir.',
            'İdari tescil yolu, kural olarak tarafların bizzat veya vekilleri aracılığıyla birlikte başvurmaları (veya kanunda öngörülen tek taraflı başvuru istisnalarının varlığı) halinde ve yalnızca evliliğin sona erdirilmesi hükmü bakımından geçerlidir. Velayet, nafaka, tazminat veya mal paylaşımına dair icrai hükümler içeren kararlar için idari tescil yeterli olmayıp Aile Mahkemesi’nde tenfiz davası açılması gerekir.'
          ],
          bulletPoints: [
            {
              title: 'Birlikte veya Vekâleten İdari Başvuru Yönetimi',
              description: 'Türk konsoloslukları veya Türkiye’deki yetkili Nüfus Müdürlükleri nezdinde yapılacak m. 27/A başvurularında belge kontrolü ve vekâleten başvuru takibi.',
              statuteRef: '5490 sayılı Kanun m. 27/A'
            },
            {
              title: 'İdari Tescil ve Yargısal Tenfiz Arasında Doğru Usul Seçimi',
              description: 'Kararda velayet, nafaka veya mal paylaşımı hükmü bulunup bulunmadığına göre hak kaybı oluşmaması için idari tescil ile Aile Mahkemesi davası arasındaki kapsam değerlendirmesi.',
              statuteRef: '5490 sayılı Kanun m. 27/A; MÖHUK m. 50'
            }
          ]
        },
        {
          title: '3. Yabancılık Unsurlu Boşanma ve Mal Rejiminin Tasfiyesi Davaları',
          subtitle: '4721 Sayılı TMK ve MÖHUK m. 14–15 Kapsamında Uygulanacak Hukuk ve Mal Paylaşımı',
          paragraphs: [
            'Eşlerden birinin veya her ikisinin yabancı uyruklu olması ya da tarafların yurt dışında ikamet etmesi halinde, Türkiye’de açılacak anlaşmalı veya çekişmeli boşanma davalarında hem yetkili mahkeme hem de uygulanacak maddi hukuk MÖHUK m. 14 uyarınca belirlenir. Evlilik mallarının paylaşımında ise MÖHUK m. 15 gereğince eşlerin hukuk seçimi yapıp yapmadığı, ortak millî hukukları veya Türkiye’deki taşınmazlar bakımından Türk hukukunun uygulama alanı titizlikle değerlendirilir.',
            'Türk hukukunda yasal mal rejimi olan Edinilmiş Mallara Katılma Rejimi kapsamında evlilik birliği içinde edinilen Türkiye’deki taşınmazlar, banka mevduatları ve şirket hisseleri üzerinde katılma alacağı ve değer artış payı davaları yürütmekte, yargılama süresince mal kaçırmayı önlemek amacıyla ihtiyati tedbir ve aile konutu şerhi taleplerinde bulunmaktayız.'
          ],
          bulletPoints: [
            {
              title: 'Anlaşmalı ve Çekişmeli Uluslararası Boşanma Davaları',
              description: 'Evlilik birliğinin temelinden sarsılması veya özel boşanma sebeplerine dayalı davalar ile tarafların uzlaşması halinde protokol hazırlanması ve dava takibi.',
              statuteRef: '4721 sayılı TMK m. 161–166; MÖHUK m. 14'
            },
            {
              title: 'Mal Rejiminin Tasfiyesi, İhtiyati Tedbir ve Aile Konutu Şerhi',
              description: 'Katılma alacağı, değer artış payı hesaplamaları, Türkiye’deki taşınmaz ve banka varlıklarına yönelik koruyucu tedbir talepleri ile evlilik öncesi/sonrası mal rejimi sözleşmeleri.',
              statuteRef: '4721 sayılı TMK m. 202–241; MÖHUK m. 15'
            }
          ]
        },
        {
          title: '4. Uluslararası Velayet, Nafaka İcrası ve 1980 Lahey Çocuk Kaçırma Sözleşmesi',
          subtitle: '5717 Sayılı Kanun Kapsamında Çocuğun Mutat Meskenine İadesi ve Kişisel İlişki Hakları',
          paragraphs: [
            'Sınır aşan aile uyuşmazlıklarında çocuğun üstün yararının korunması temel hukuki ilkedir. Bir ebeveynin çocuğunu diğer ebeveynin velayet veya iştirak hakkını ihlal ederek yurt dışından Türkiye’ye getirmesi veya Türkiye’de alıkoyması durumunda, 5717 sayılı Uluslararası Çocuk Kaçırmanın Hukuki Yön ve Kapsamına Dair Kanun ve 1980 Lahey Sözleşmesi kapsamında çocuğun mutat meskenine iadesi davaları ivedilikle yürütülür.',
            'Bunun yanı sıra uluslararası kişisel ilişki (çocukla görüşme) düzenlemeleri, yurt dışında hükmedilen nafakaların 2007 Lahey Nafaka Sözleşmesi veya MÖHUK tenfiz yoluyla Türkiye’de tahsili ve velayetin değiştirilmesi davalarında temsil hizmeti vermekteyiz.'
          ],
          bulletPoints: [
            {
              title: '1980 Lahey Sözleşmesi Kapsamında İade Davaları',
              description: 'Merkezi Makam (Adalet Bakanlığı) koordinasyonu, Aile Mahkemesi iade yargılamaları, yurt dışına çıkış yasağı tedbirleri ve istisna (m. 13) savunmaları.',
              statuteRef: '5717 sayılı Kanun; 1980 Lahey Sözleşmesi'
            },
            {
              title: 'Uluslararası Nafaka ve Velayet Kararlarının Uygulanması',
              description: 'Yabancı nafaka kararlarının Türkiye’de tanınması, tenfizi ve icra takibi ile sınır ötesi kişisel ilişki takviminin yargısal düzenlenmesi.',
              statuteRef: 'MÖHUK m. 50–58; 4721 sayılı TMK m. 323–337'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: '1980 Lahey Sözleşmesinde 1 Yıllık Süre Kriteri',
            content: 'Çocuğun haksız olarak götürülmesinden veya alıkonulmasından itibaren 1 yıl içinde iade davasının açılması, Sözleşme m. 12 uyarınca çocuğun yeni çevresine alıştığı savunmasının ileri sürülmesini engellemek bakımından kritik önem taşır.'
          }
        }
      ],
      en: [
        {
          title: '1. Recognition & Enforcement of Foreign Divorce Decrees (Tanıma ve Tenfiz)',
          subtitle: 'Turkish Family Court Proceedings Under Law No. 5718 (MÖHUK) Arts. 50–58',
          paragraphs: [
            'Divorce decrees issued by courts in the United Kingdom, European Union, United States, or other foreign jurisdictions do not automatically take effect in Turkish civil registry records. Until recognized in Türkiye, Turkish citizens remain registered as married in the Turkish Population Registry, which directly impacts remarriage, statutory inheritance rights, and matrimonial property claims.',
            'In recognition (Tanıma) and enforcement (Tenfiz) proceedings under Articles 50–58 of Law No. 5718 (MÖHUK), the Turkish Family Court does not retry the underlying merits of the divorce. Instead, it verifies that the foreign decree is final and binding, was issued by a competent authority, does not manifestly violate Turkish public policy, and respected the respondent’s right to proper notice and defence. Judicial filings remain essential where one spouse does not cooperate or where ancillary orders such as alimony or custody require enforcement in Türkiye.'
          ],
          bulletPoints: [
            {
              title: 'Finality Certification, Apostille & Sworn Translation Compliance',
              description: 'Verifying court-sealed finality certificates (such as UK Final Orders or Decree Absolutes), Hague Apostilles, and notarized Turkish translations prior to filing.',
              statuteRef: 'Law No. 5718 (MÖHUK) Art. 53'
            },
            {
              title: 'Unilateral Recognition & Cross-Border Service of Process',
              description: 'Managing Hague Service Convention notifications and Turkish Family Court proceedings where the former spouse resides abroad or declines to participate.',
              statuteRef: 'Law No. 5718 (MÖHUK) Arts. 50–58'
            },
            {
              title: 'Enforcement (Tenfiz) of Financial & Custody Provisions',
              description: 'Rendering foreign spousal support, child maintenance, and custody orders legally enforceable before Turkish execution offices and authorities.',
              statuteRef: 'Law No. 5718 (MÖHUK) Arts. 50 & 54'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'UK Divorce Decrees: Final Order vs. Conditional Order',
            content: 'In England and Wales, a Conditional Order (formerly Decree Nisi) does not finalize a divorce. Turkish courts and consulates strictly require the court-sealed Final Order (or Decree Absolute) accompanied by a UK Foreign, Commonwealth & Development Office (FCDO) Apostille.'
          }
        },
        {
          title: '2. Consular & Administrative Divorce Registration (Law No. 5490 Art. 27/A)',
          subtitle: 'Non-Judicial Civil Registry Registration via Turkish Consulates or Population Directorates',
          paragraphs: [
            'Under Article 27/A of Population Services Law No. 5490, final divorce or annulment decisions issued by foreign judicial or administrative authorities may be recorded directly in the Turkish civil registry without filing a court lawsuit, provided statutory requirements are satisfied.',
            'Administrative registration generally applies where both former spouses apply jointly (in person or through Turkish attorneys holding specific powers of attorney) before a Turkish Consulate abroad or a designated Population Directorate in Türkiye, or under statutory unilateral application provisions where applicable. Because administrative registration records only the dissolution of marriage, court enforcement (Tenfiz) remains necessary for child custody, alimony, or property orders.'
          ],
          bulletPoints: [
            {
              title: 'Consular & Domestic Population Directorate Filings',
              description: 'Preparing application dossiers, verifying foreign registry records, and submitting Article 27/A registrations in Türkiye on behalf of overseas clients.',
              statuteRef: 'Population Services Law No. 5490 Art. 27/A'
            },
            {
              title: 'Choosing Between Administrative Registration and Judicial Tenfiz',
              description: 'Assessing whether administrative registration suffices or whether a Family Court Tenfiz action is required to protect custody, maintenance, or property entitlements.',
              statuteRef: 'Law No. 5490 Art. 27/A; MÖHUK Art. 50'
            }
          ]
        },
        {
          title: '3. Cross-Border Divorce & Matrimonial Property Regimes',
          subtitle: 'Applicable Law Under MÖHUK Arts. 14–15 & Asset Division Under the Turkish Civil Code',
          paragraphs: [
            'Where one or both spouses are foreign nationals or reside outside Türkiye, divorce filings in Turkish Family Courts require careful conflict-of-laws analysis under Articles 14 and 15 of Law No. 5718 (MÖHUK) to determine jurisdiction and applicable substantive law for both divorce grounds and matrimonial property division.',
            'Under the statutory Turkish matrimonial property regime (Participation in Acquired Property, Edinilmiş Mallara Katılma Rejimi), spouses may assert participation claims over real estate, bank accounts, and corporate equity acquired during marriage. We handle contested and uncontested cross-border divorces, matrimonial property liquidation lawsuits, interim asset-freezing injunctions (ihtiyati tedbir), family home annotations (aile konutu şerhi), and prenuptial/postnuptial property agreements.'
          ],
          bulletPoints: [
            {
              title: 'Contested & Uncontested International Divorce Litigation',
              description: 'Filing and defending divorce actions in Türkiye, drafting bilingual settlement protocols for uncontested divorces, and coordinating parallel overseas proceedings.',
              statuteRef: 'Turkish Civil Code Arts. 161–166; MÖHUK Art. 14'
            },
            {
              title: 'Matrimonial Property Liquidation & Asset Preservation',
              description: 'Pursuing participation and value-increase claims over Turkish real estate and financial assets, supported by interim injunctions and family residence annotations.',
              statuteRef: 'Turkish Civil Code Arts. 202–241; MÖHUK Art. 15'
            }
          ]
        },
        {
          title: '4. International Child Custody, Alimony & 1980 Hague Convention Return Proceedings',
          subtitle: 'Child Return Litigation Under Law No. 5717 & Cross-Border Maintenance Enforcement',
          paragraphs: [
            'Cross-border family disputes involving children require prompt and methodical legal action grounded in the child’s best interests. Where a child has been wrongfully removed from their country of habitual residence to Türkiye, or wrongfully retained in Türkiye, proceedings for immediate return are governed by Law No. 5717 and the 1980 Hague Convention on the Civil Aspects of International Child Abduction.',
            'We represent left-behind and responding parents before Turkish Family Courts and in coordination with the Turkish Central Authority (Ministry of Justice), as well as in international custody modification, cross-border visitation schedules, and foreign alimony enforcement proceedings.'
          ],
          bulletPoints: [
            {
              title: '1980 Hague Child Abduction Convention Proceedings',
              description: 'Filing urgent return petitions, requesting border travel restriction measures, and presenting statutory return claims or Article 13 exception defences.',
              statuteRef: 'Law No. 5717; 1980 Hague Convention'
            },
            {
              title: 'Cross-Border Child Custody, Visitation & Maintenance Enforcement',
              description: 'Enforcing foreign maintenance decrees in Türkiye and establishing structured international contact arrangements for parents living abroad.',
              statuteRef: 'MÖHUK Arts. 50–58; Turkish Civil Code Arts. 323–337'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: 'The One-Year Threshold Under the 1980 Hague Convention',
            content: 'Under Article 12 of the 1980 Hague Convention, initiating return proceedings within one year of wrongful removal or retention is critical. Beyond one year, a court may decline return if it is demonstrated that the child has become settled in their new environment.'
          }
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'ingilterede-alinan-bosanma-kararlarinin-turkiyede-gecerliligi',
          title: 'İngiltere’de Alınan Boşanma Kararlarının Türkiye’de Geçerliliği',
          badge: 'Tanıma & Tenfiz',
          description: 'Final Order belgesi, Apostil şartları, 5490 sayılı Kanun m. 27/A tescili ve Aile Mahkemesi süreci.'
        },
        {
          slug: 'yurt-disinda-duzenlenmis-vekletnamelerin-turkiyede-kullanimi',
          title: 'Yurt Dışında Düzenlenmiş Vekâletnamelerin Türkiye’de Kullanımı',
          badge: 'Vekâletname',
          description: 'Boşanma, tanıma-tenfiz ve konsolosluk başvurularında geçerli vekâletname düzenleme esasları.'
        },
        {
          slug: 'evlilik-yoluyla-turk-vatandasligi-kazanma-sartlari-ve-basvuru',
          title: 'Evlilik Yoluyla Türk Vatandaşlığı Kazanma Şartları ve Başvuru',
          badge: 'Aile & Vatandaşlık',
          description: '5901 sayılı Kanun m. 16 kapsamında 3 yıllık evlilik şartı ve aile birliği incelemesi.'
        }
      ],
      en: [
        {
          slug: 'ingilterede-alinan-bosanma-kararlarinin-turkiyede-gecerliligi',
          title: 'Validity & Recognition of UK Divorce Decrees in Türkiye',
          badge: 'Divorce Recognition',
          description: 'Final Order requirements, Apostille rules, Law No. 5490 Art. 27/A registration, and Family Court filings.'
        },
        {
          slug: 'yurt-disinda-duzenlenmis-vekletnamelerin-turkiyede-kullanimi',
          title: 'Using Foreign Powers of Attorney in Türkiye',
          badge: 'Power of Attorney',
          description: 'Formalities for executing divorce, recognition, and family law powers of attorney from abroad.'
        },
        {
          slug: 'turkish-citizenship-by-marriage-requirements-and-application',
          title: 'Turkish Citizenship by Marriage: Requirements & Application',
          badge: 'Family & Citizenship',
          description: 'Eligibility criteria, three-year marriage rule, and administrative procedure under Law No. 5901 Art. 16.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'Yurt dışında boşandım; eski eşim iş birliği yapmadan Türkiye’de tanıma yaptırabilir miyim?',
          answer: 'Evet. Eski eşin konsolosluk veya nüfus müdürlüğü başvurusuna katılmaması halinde, Türkiye’deki yetkili Aile Mahkemesi’nde tek taraflı tanıma davası açılabilir. Usulüne uygun yurt dışı tebligat tamamlandıktan sonra mahkeme tanıma kararı verir.'
        },
        {
          question: 'Yabancı boşanma kararının tanınması için Türkiye’ye gelmem gerekiyor mu?',
          answer: 'Hayır. Türk konsolosluğunda veya Apostilli yerel noter vekâletnamesiyle Türkiye’de bir avukata özel yetki (boşanma/tanıma-tenfiz yetkisi ve fotoğraflı vekâletname) verilerek sürecin tamamı Türkiye’ye gelmeden yürütülebilir.'
        },
        {
          question: 'Konsolosluktan yapılan m. 27/A tescili ile Aile Mahkemesi tenfiz davası arasındaki fark nedir?',
          answer: '5490 sayılı Kanun m. 27/A kapsamındaki idari tescil yalnızca evliliğin sona erdiğinin nüfusa işlenmesini sağlar. Yabancı mahkeme kararındaki velayet, nafaka veya tazminat hükümlerinin Türkiye’de icra edilebilmesi için Aile Mahkemesi’nde tenfiz davası açılması gerekir.'
        },
        {
          question: 'Yurt dışındaki boşanma sırasında Türkiye’deki gayrimenkuller paylaşılabilir mi?',
          answer: 'Yabancı mahkemenin Türkiye’deki taşınmazların mülkiyet devrine doğrudan hükmetmesi Türk kamu düzeni ve münhasır yetki kuralları nedeniyle Türkiye’de icra edilemeyebilir. Türkiye’deki taşınmazlara ilişkin mal rejimi tasfiyesi ve katılma alacağı taleplerinin Türk Aile Mahkemeleri nezdinde yürütülmesi gerekir.'
        }
      ],
      en: [
        {
          question: 'Can I register my foreign divorce in Türkiye if my former spouse refuses to cooperate?',
          answer: 'Yes. If your former spouse declines to join an administrative registration under Law No. 5490 Art. 27/A, you may file a unilateral recognition (Tanıma) lawsuit before a Turkish Family Court. Once proper cross-border service is completed, the court can recognize the decree.'
        },
        {
          question: 'Do I need to travel to Türkiye to recognize my UK or foreign divorce decree?',
          answer: 'No. By granting a specific divorce/recognition Power of Attorney (with passport photographs) at a Turkish Consulate or via an Apostilled local notary, your Turkish counsel can handle all court or administrative filings remotely.'
        },
        {
          question: 'What is the difference between administrative registration (Art. 27/A) and a Tenfiz lawsuit?',
          answer: 'Administrative registration under Law No. 5490 Art. 27/A only updates marital status in the Turkish Population Registry. If you need to enforce child custody, spousal maintenance, child support, or financial orders in Türkiye, a judicial Tenfiz action before the Family Court is required.'
        },
        {
          question: 'Can a foreign court directly transfer title to real estate located in Türkiye during a divorce?',
          answer: 'Turkish courts hold exclusive jurisdiction over title transfers of immovable property located in Türkiye. While foreign divorce status can be recognized, matrimonial property participation claims involving Turkish real estate must generally be pursued before Turkish Family Courts.'
        }
      ]
    }
  },

  'data-protection-law': {
    id: 'data-protection-law',
    wordCountTarget: '2,100+ words',
    metaKeywords: [
      'Turkish Personal Data Protection Law KVKK', '6698 Sayılı KVKK', 'KVKK Uyum Süreci',
      'Standard Contracts KVKK', 'Standart Sözleşmeler', 'Law No 7499 KVKK', 'VERBİS Kayıt',
      'Foreign Data Controller Representative Turkey', 'Veri Sorumlusu Temsilcisi', 'GDPR KVKK Compliance'
    ],
    leadSummary: {
      tr: '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve 7499 sayılı Kanunla yenilenen yurt dışına veri aktarımı rejimi kapsamında şirketlere uyum denetimleri, Standart Sözleşme bildirimleri, yabancı veri sorumlusu temsilciliği danışmanlığı, VERBİS kayıt süreçleri ve veri ihlali yönetimi alanlarında hukuki danışmanlık sunmaktayız.',
      en: 'Based in Türkiye and advising clients internationally, we advise domestic and international businesses on Turkish Personal Data Protection Law (KVKK, Law No. 6698) compliance, the 2024 cross-border data transfer regime and Standard Contracts, foreign data controller VERBİS registration, privacy governance, and data breach defence.'
    },
    sections: {
      tr: [
        {
          title: '1. 6698 Sayılı KVKK Uyum Projeleri ve Veri İşleme Envanteri',
          subtitle: 'Hukuki Boşluk Analizi, Aydınlatma Metinleri ve Saklama-İmha Politikaları',
          paragraphs: [
            'Türkiye’de faaliyet gösteren şirketler ile Türkiye’deki ilgili kişilerin kişisel verilerini işleyen yurt dışı yerleşik veri sorumluları, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve ikincil mevzuat uyarınca kapsamlı idari ve teknik tedbirler almakla yükümlüdür. Uyum sürecinin yalnızca şablon metinlerle sınırlı kalmaması; şirketin insan kaynakları, satış, pazarlama, BT ve tedarik süreçlerindeki fiili veri akışlarına göre yapılandırılması gerekir.',
            'Kurumsal uyum projelerimizde departman bazlı Kişisel Veri İşleme Envanteri oluşturulması, özel nitelikli kişisel verilerin 7499 sayılı Kanunla güncellenen m. 6 şartlarına göre ayrıştırılması, Aydınlatma Metinleri, Açık Rıza kurguları, Çerez (Cookie) Politikaları ve Kişisel Veri Saklama ve İmha Politikalarının hazırlanması süreçlerini uçtan uca yürütmekteyiz.'
          ],
          bulletPoints: [
            {
              title: 'Kişisel Veri İşleme Envanteri ve Hukuki Boşluk Analizi',
              description: 'Tüm departmanlardaki veri kategorileri, işleme amaçları, hukuki sebepler, aktarım alıcıları ve saklama sürelerinin haritalanması.',
              statuteRef: '6698 sayılı KVKK m. 4–6 & m. 12'
            },
            {
              title: 'Aydınlatma Metinleri, Açık Rıza ve Çerez Uyumu',
              description: 'Web siteleri, mobil uygulamalar, çalışan dosyaları, müşteri/tedarikçi sözleşmeleri ve ticari elektronik ileti (İYS) süreçleri için mevzuata uyumlu metin ve onay mimarisi.',
              statuteRef: '6698 sayılı KVKK m. 10; Aydınlatma Tebliği'
            },
            {
              title: 'Özel Nitelikli Kişisel Verilerin İşlenme Şartları (2024 Değişikliği)',
              description: '7499 sayılı Kanunla genişletilen sağlık ve diğer özel nitelikli veri işleme sebeplerinin İK, iş sağlığı güvenliği ve müşteri süreçlerine uyarlanması.',
              statuteRef: '6698 sayılı KVKK m. 6 (7499 sayılı Kanun ile değişik)'
            }
          ]
        },
        {
          title: '2. Yurt Dışına Veri Aktarımı ve Standart Sözleşmeler (2024 KVKK m. 9 Reformu)',
          subtitle: 'Yeterlilik Kararı, Uygun Güvenceler ve 5 İş Günü İçinde Kuruma Bildirim Yükümlülüğü',
          paragraphs: [
            '7499 sayılı Kanun ile 6698 sayılı KVKK’nın 9. maddesinde yapılan ve 1 Eylül 2024 itibarıyla tam olarak yürürlüğe giren değişiklikler, yurt dışına kişisel veri aktarımında açık rızaya dayalı genel aktarım modelini sona erdirmiştir. Bulut hizmetleri, yurt dışı merkezli grup şirketleri, CRM/ERP sistemleri veya uluslararası e-posta altyapıları kullanan tüm şirketlerin yeni üç kademeli aktarım rejimine uyum sağlaması zorunludur.',
            'Yeterlilik kararı bulunmayan ülkelere yapılan düzenli veri aktarımlarında en yaygın hukuki araç, Kişisel Verileri Koruma Kurulu tarafından yayımlanan Standart Sözleşmeler’dir (veri sorumlusundan veri sorumlusuna, veri sorumlusundan veri işleyene vb.). İmzalanan Standart Sözleşmelerin, imzalanmasından itibaren 5 iş günü içinde fiziki olarak, KEP üzerinden veya Kurumun Standart Sözleşme Bildirim Modülü aracılığıyla Kişisel Verileri Koruma Kurumu’na bildirilmesi kanuni zorunluluktur.'
          ],
          bulletPoints: [
            {
              title: 'Standart Sözleşmelerin Hazırlanması ve 5 İş Günlük Bildirim Takibi',
              description: 'Veri aktarımı yapan tarafların sıfatına uygun Standart Sözleşme modülünün seçilmesi, ek teknik/idari tedbir tablolarının doldurulması ve 5 iş günü içinde Kuruma bildirilmesi.',
              statuteRef: '6698 sayılı KVKK m. 9/4(c) & m. 9/5'
            },
            {
              title: 'Bağlayıcı Şirket Kuralları (BCR) ve Arızi Aktarım İstisnaları',
              description: 'Çok uluslu şirket grupları için Bağlayıcı Şirket Kuralları başvuru hazırlığı ve yalnızca tek seferlik/arızi aktarımlarda uygulanabilecek istisna şartlarının değerlendirilmesi.',
              statuteRef: '6698 sayılı KVKK m. 9/4(b) & m. 9/6'
            },
            {
              title: 'Veri İşleyen Sözleşmeleri ve Uluslararası Tedarikçi Uyumu',
              description: 'SaaS sağlayıcıları, bulut altyapı şirketleri ve yurt dışı grup iştirakleriyle yapılan veri işleme eklerinin (DPA) hem KVKK hem GDPR standartlarıyla uyumlu hale getirilmesi.',
              statuteRef: '6698 sayılı KVKK m. 9 & m. 12'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: 'Standart Sözleşme Bildiriminde 5 İş Günü Süresi ve İdari Para Cezası',
            content: 'KVKK m. 18/1(d) uyarınca, yurt dışına veri aktarımına dayanak oluşturan Standart Sözleşmelerin imzalanmasından itibaren 5 iş günü içinde Kişisel Verileri Koruma Kurumu’na bildirilmemesi, hem veri sorumlusu hem de veri işleyen bakımından ayrıca idari para cezası yaptırımına tabidir.'
          }
        },
        {
          title: '3. Yurt Dışında Yerleşik Veri Sorumluları, Temsilci Ataması ve VERBİS',
          subtitle: 'Yabancı Şirketlerin Türkiye’deki Temsilcilik ve Sicil Kayıt Yükümlülükleri',
          paragraphs: [
            'Türkiye’de yerleşik olmayan ancak Türkiye’deki kullanıcılara, tüketicilere veya çalışanlara yönelik ürün, hizmet ya da dijital platform sunarak kişisel veri işleyen yabancı şirketler, yıllık çalışan sayısı veya mali bilanço eşiklerinden bağımsız olarak Veri Sorumluları Sicil Bilgi Sistemi’ne (VERBİS) kayıt yükümlülüğüne tabidir.',
            'Yabancı veri sorumlularının VERBİS kaydını gerçekleştirebilmesi için Türkiye’de yerleşik bir tüzel kişi veya Türkiye Cumhuriyeti vatandaşı bir gerçek kişiyi Veri Sorumlusu Temsilcisi olarak ataması gerekir. Yabancı teknoloji, e-ticaret, seyahat ve finans şirketlerine VERBİS kayıt kurgusu, temsilci yetkilendirme kararlarının Apostilli hazırlanması ve Kurum nezdindeki yazışmaların yönetimi konularında destek sağlamaktayız.'
          ],
          bulletPoints: [
            {
              title: 'Yabancı Veri Sorumlusu Temsilcisi Atama ve VERBİS Kaydı',
              description: 'Yurt dışı yönetim kurulu temsilci atama kararlarının KVKK Sicil Yönetmeliği’ne uygun hazırlanması, Apostil/tercüme koordinasyonu ve VERBİS envanter bildirimi.',
              statuteRef: '6698 sayılı KVKK m. 16; Sicil Yönetmeliği m. 11'
            },
            {
              title: 'Yerli Şirketler İçin VERBİS Eşik Analizi ve Güncelleme',
              description: 'Çalışan sayısı, mali bilanço veya ana faaliyet konusu özel nitelikli veri işleme kriterlerine göre kayıt yükümlülüğünün tespiti ve değişikliklerin 7 gün içinde güncellenmesi.',
              statuteRef: '6698 sayılı KVKK m. 16'
            }
          ]
        },
        {
          title: '4. Veri İhlali Yönetimi, İlgili Kişi Başvuruları ve İdari Yargı İtirazları',
          subtitle: '72 Saatlik İhlal Bildirimi, Kurul Savunmaları ve İdare Mahkemesi İptal Davaları',
          paragraphs: [
            'Siber saldırı, yetkisiz erişim veya veri sızıntısı yaşanması halinde veri sorumlusunun ihlali öğrendiği tarihten itibaren en geç 72 saat içinde Kişisel Verileri Koruma Kurulu’na ve makul en kısa sürede etkilenen ilgili kişilere bildirimde bulunması zorunludur. İhlalin hukuki nitelendirilmesi, bildirim metinlerinin hazırlanması ve teknik kayıtların belgelenmesi idari yaptırım riskinin yönetimi açısından belirleyicidir.',
            '7499 sayılı Kanun ile 1 Haziran 2024 tarihinden itibaren Kişisel Verileri Koruma Kurulu tarafından verilen idari para cezalarına karşı başvuru yolu Sulh Ceza Hâkimliklerinden alınarak İdare Mahkemelerine devredilmiştir. Kurul incelemelerinde yazılı savunmaların hazırlanması, ilgili kişi başvurularının 30 günlük yasal sürede yanıtlanması ve haksız yaptırımlara karşı idari yargıda iptal davalarının takibi hizmetlerimiz arasındadır.'
          ],
          bulletPoints: [
            {
              title: '72 Saatlik Veri İhlali Bildirimi ve Kriz Koordinasyonu',
              description: 'KVKK Veri İhlali Bildirim Formu’nun hazırlanması, ilgili kişilere yapılacak duyuruların hukuki metinlerinin yazılması ve Kurul bilgi taleplerine yanıt verilmesi.',
              statuteRef: '6698 sayılı KVKK m. 12/5'
            },
            {
              title: 'KVKK Kurulu İdari Para Cezalarına Karşı İdare Mahkemesi Davaları',
              description: 'Kurul kararlarına karşı 60 günlük yasal sürede İdare Mahkemesi nezdinde iptal davası açılması ve yürütmenin durdurulması taleplerinin takibi.',
              statuteRef: '6698 sayılı KVKK m. 18/3 (7499 sayılı Kanun); İYUK m. 7'
            }
          ],
          calloutBox: {
            type: 'strategy',
            title: 'GDPR ve KVKK Çift Uyum Mimarisi',
            content: 'Avrupa Birliği, Birleşik Krallık (UK GDPR) ve Türkiye arasında faaliyet gösteren şirketler için tek bir veri işleme haritası üzerinde her iki mevzuatın ortak ve ayrışan noktalarını (örneğin VERBİS, 5 iş günlük Standart Sözleşme bildirimi ve açık rıza sınırları) birleştiren pratik uyum yapıları oluşturmaktayız.'
          }
        }
      ],
      en: [
        {
          title: '1. Turkish Personal Data Protection Law (KVKK) Compliance Audits & Data Inventories',
          subtitle: 'Gap Assessments, Privacy Notices & Data Retention Frameworks Under Law No. 6698',
          paragraphs: [
            'Companies operating in Türkiye, as well as foreign data controllers processing personal data of individuals located in Türkiye, must maintain structured legal and technical compliance under the Turkish Personal Data Protection Law (KVKK, Law No. 6698). Effective compliance requires aligning legal documentation with actual operational workflows across HR, sales, marketing, IT, and vendor ecosystems rather than relying on generic templates.',
            'We conduct end-to-end KVKK compliance programs including department-level Personal Data Processing Inventories (Kişisel Veri İşleme Envanteri), reclassification of special category personal data under the 2024 amendments (Law No. 7499), Privacy Notices (Aydınlatma Metinleri), explicit consent frameworks, cookie compliance, and Data Retention and Destruction Policies.'
          ],
          bulletPoints: [
            {
              title: 'Data Mapping & Personal Data Processing Inventory',
              description: 'Documenting data categories, processing purposes, statutory legal bases, recipient groups, retention periods, and technical/organizational safeguards.',
              statuteRef: 'KVKK (Law No. 6698) Arts. 4–6 & 12'
            },
            {
              title: 'Privacy Notices, Explicit Consent & Cookie Governance',
              description: 'Drafting bilingual privacy notices, consent mechanisms, employee data notices, website/app cookie banners, and commercial electronic communication (İYS) workflows.',
              statuteRef: 'KVKK Art. 10; Communiqué on Obligation to Inform'
            },
            {
              title: 'Special Category Personal Data Compliance (2024 Amendment)',
              description: 'Updating health, biometric, and sensitive data processing procedures in line with the expanded statutory legal bases introduced by Law No. 7499.',
              statuteRef: 'KVKK Art. 6 (as amended by Law No. 7499)'
            }
          ]
        },
        {
          title: '2. Cross-Border Data Transfers & Standard Contracts (2024 KVKK Art. 9 Reform)',
          subtitle: 'Adequacy Decisions, Standard Contracts & Mandatory 5-Business-Day Authority Notification',
          paragraphs: [
            'Amendments enacted under Law No. 7499 overhauled Article 9 of the Turkish Personal Data Protection Law (KVKK), phasing out general reliance on explicit consent for recurring international data transfers as of September 1, 2024. Businesses relying on overseas cloud providers, foreign parent group systems, SaaS platforms, or international email servers must implement one of the statutory transfer mechanisms.',
            'In the absence of an adequacy decision, the primary mechanism for ongoing transfers is executing the Standard Contracts (Standart Sözleşmeler) published by the Turkish Data Protection Board (covering controller-to-controller, controller-to-processor, processor-to-processor, and processor-to-controller transfers). Executed Standard Contracts must be formally notified to the Turkish Personal Data Protection Authority within 5 business days of signing.'
          ],
          bulletPoints: [
            {
              title: 'Standard Contracts Execution & 5-Business-Day Notification',
              description: 'Selecting the applicable KVKK Standard Contract module, completing technical/organizational safeguard annexes, and filing mandatory notifications within 5 business days.',
              statuteRef: 'KVKK Art. 9/4(c) & Art. 9/5'
            },
            {
              title: 'Binding Corporate Rules (BCR) & Incidental Transfer Derogations',
              description: 'Advising multinational groups on BCR applications and assessing strict statutory criteria for non-repetitive, incidental transfers.',
              statuteRef: 'KVKK Art. 9/4(b) & Art. 9/6'
            },
            {
              title: 'Data Processing Agreements (DPAs) & Vendor Harmonization',
              description: 'Aligning cloud, software, and intra-group DPAs to satisfy both Turkish KVKK mandates and UK/EU GDPR obligations without conflicting clauses.',
              statuteRef: 'KVKK Arts. 9 & 12'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: 'Mandatory 5-Business-Day Notification Rule for Standard Contracts',
            content: 'Under Article 18/1(d) of the Turkish Personal Data Protection Law (KVKK), failure to notify the Data Protection Authority within 5 business days after executing a Standard Contract exposes both the data controller and data processor to separate statutory administrative fines.'
          }
        },
        {
          title: '3. Foreign Data Controller Representative & VERBİS Registration Advisory',
          subtitle: 'Extraterritorial Scope of KVKK & Data Controllers Registry Requirements',
          paragraphs: [
            'Foreign legal entities not established in Türkiye that process personal data of data subjects in Türkiye (such as international e-commerce platforms, SaaS providers, hospitality groups, or global employers) are subject to mandatory registration with the Turkish Data Controllers Registry Information System (VERBİS), regardless of headcount or balance sheet thresholds applicable to local entities.',
            'To register with VERBİS, a foreign data controller must appoint a Data Controller Representative (Veri Sorumlusu Temsilcisi) resident in Türkiye (either a Turkish legal entity or a Turkish citizen). We advise foreign controllers on appointment board resolutions, Apostille formalities, VERBİS inventory disclosures, and regulatory correspondence.'
          ],
          bulletPoints: [
            {
              title: 'Foreign Data Controller Representative & VERBİS Filing Support',
              description: 'Preparing compliant board appointment resolutions, coordinating Apostille and notarized translations, and structuring accurate VERBİS category submissions.',
              statuteRef: 'KVKK Art. 16; VERBİS Regulation Art. 11'
            },
            {
              title: 'Domestic VERBİS Threshold Assessment & Ongoing Updates',
              description: 'Determining registration obligations for Turkish subsidiaries and updating registry entries within 7 days of material processing changes.',
              statuteRef: 'KVKK Art. 16'
            }
          ]
        },
        {
          title: '4. Data Breach Response, Data Subject Requests & KVKK Board Defence',
          subtitle: '72-Hour Breach Notification & Administrative Court Appeals Under Law No. 7499',
          paragraphs: [
            'In the event of unauthorized access, ransomware, or accidental disclosure of personal data, data controllers must notify the Turkish Data Protection Board within 72 hours of becoming aware of the breach and inform affected individuals within the shortest reasonable time. Structured legal assessment and thorough documentation are vital to mitigating regulatory exposure.',
            'Following the 2024 Law No. 7499 reforms, administrative fines imposed by the Data Protection Board are appealed before Turkish Administrative Courts rather than Criminal Judgeships of Peace. We represent organizations in responding to 30-day data subject requests, submitting written defences during Board investigations, and litigating annulment lawsuits against administrative sanctions.'
          ],
          bulletPoints: [
            {
              title: '72-Hour Data Breach Notification & Incident Advisory',
              description: 'Drafting KVKK breach notification forms, coordinating affected-person communications, and managing follow-up inquiries from the Authority.',
              statuteRef: 'KVKK Art. 12/5'
            },
            {
              title: 'Board Investigation Defence & Administrative Court Appeals',
              description: 'Preparing legal defences in complaint or ex officio investigations and filing annulment actions against administrative fines before Administrative Courts within 60 days.',
              statuteRef: 'KVKK Art. 18/3 (as amended by Law No. 7499); İYUK Art. 7'
            }
          ],
          calloutBox: {
            type: 'strategy',
            title: 'Coordinated UK GDPR / EU GDPR & Turkish KVKK Governance',
            content: 'For international companies operating across the UK, Europe, and Türkiye, we structure unified compliance frameworks that bridge GDPR documentation with Türkiye-specific statutory duties such as VERBİS registration, 5-business-day Standard Contract notifications, and local privacy notice formalities.'
          }
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'corporate-governance-in-the-digital-age',
          title: 'Dijital Çağda Kurumsal Yönetim, Uyum ve Şirketler Hukuku',
          badge: 'Kurumsal Uyum',
          description: 'Yönetim kurulu sorumlulukları, dijital uyum politikaları ve veri yönetişimi çerçevesi.'
        },
        {
          slug: 'foreign-investors-guide-company-formation-investment-incentives-turkiye',
          title: 'Yabancı Yatırımcılar İçin Şirket Kuruluşu ve Yatırım Teşvikleri Rehberi',
          badge: 'Yatırım & Uyum',
          description: 'Türkiye’de şirket kuran yabancı yatırımcıların kuruluş sonrası yasal uyum yükümlülükleri.'
        }
      ],
      en: [
        {
          slug: 'corporate-governance-in-the-digital-age',
          title: 'Corporate Governance in the Digital Era: Fiduciary Compliance',
          badge: 'Governance & Compliance',
          description: 'Board oversight, digital compliance policies, and regulatory risk governance in Türkiye.'
        },
        {
          slug: 'foreign-investors-guide-company-formation-investment-incentives-turkiye',
          title: 'Foreign Investors Guide: Company Formation & Investment Incentives in Türkiye',
          badge: 'Corporate Setup',
          description: 'Post-incorporation compliance obligations for foreign-owned companies operating in Türkiye.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'GDPR uyumlu bir yabancı şirket, Türkiye’de ayrıca KVKK uyumu sağlamak zorunda mıdır?',
          answer: 'Evet. KVKK ile GDPR pek çok temel ilkede benzerlik taşısa da Türkiye’de VERBİS kayıt yükümlülüğü, yabancı veri sorumlusu temsilcisi ataması, aydınlatma metni şekil şartları ve 5 iş günü içinde Kuruma Standart Sözleşme bildirimi gibi kendine özgü zorunluluklar bulunmaktadır.'
        },
        {
          question: 'Yurt dışı sunuculu bulut veya e-posta hizmetleri kullanıyorsak ne yapmalıyız?',
          answer: '1 Eylül 2024 sonrası yürürlüğe giren KVKK m. 9 rejimi gereğince açık rıza ile düzenli yurt dışı veri aktarımı sona ermiştir. İlgili hizmet sağlayıcı ile Kurul tarafından yayımlanan Standart Sözleşme’nin imzalanması ve 5 iş günü içinde Kişisel Verileri Koruma Kurumu’na bildirilmesi gerekir.'
        },
        {
          question: 'KVKK Kurulu tarafından verilen idari para cezalarına nasıl itiraz edilir?',
          answer: '7499 sayılı Kanun değişikliği uyarınca 1 Haziran 2024 tarihinden itibaren KVKK Kurulu’nun idari para cezalarına karşı tebliğ tarihinden itibaren 60 gün içinde yetkili İdare Mahkemesi’nde iptal davası açılabilir.'
        }
      ],
      en: [
        {
          question: 'If our company is already UK/EU GDPR compliant, do we still need KVKK compliance in Türkiye?',
          answer: 'Yes. While KVKK shares core principles with the GDPR, Türkiye imposes distinct statutory duties including VERBİS registration, appointment of a local Data Controller Representative for foreign controllers, specific Turkish privacy notice rules, and mandatory 5-business-day filing of Standard Contracts with the Authority.'
        },
        {
          question: 'What is required when using overseas cloud hosting, CRM, or group email servers from Türkiye?',
          answer: 'Under the amended Article 9 of the Turkish Personal Data Protection Law (KVKK) effective September 1, 2024, ongoing cross-border transfers can no longer rely on general explicit consent. Companies must execute the official KVKK Standard Contracts with the recipient and notify the Authority within 5 business days.'
        },
        {
          question: 'How can a company challenge an administrative fine issued by the Turkish Data Protection Board?',
          answer: 'Following the Law No. 7499 reforms effective June 1, 2024, administrative fines issued by the Data Protection Board may be appealed by filing an annulment lawsuit before the competent Turkish Administrative Court within 60 days of notification.'
        }
      ]
    }
  },

  'human-rights-administrative': {
    id: 'human-rights-administrative',
    wordCountTarget: '2,200+ words',
    metaKeywords: [
      'Turkish Administrative Law', 'İdare Hukuku', 'İptal Davası', 'Yürütmenin Durdurulması',
      'Constitutional Court Individual Application Turkey', 'AYM Bireysel Başvuru',
      'European Court of Human Rights ECtHR', 'AİHM Başvurusu', 'İYUK Law No 2577',
      'Tam Yargı Davası', 'Restriction Code Cancellation', 'Administrative Fine Appeal Turkey'
    ],
    leadSummary: {
      tr: '2577 sayılı İdari Yargılama Usulü Kanunu (İYUK) kapsamında idari işlemlerin iptali ve yürütmenin durdurulması davaları, idari para cezalarına itirazlar, tam yargı (tazminat) davaları ile 6216 sayılı Kanun uyarınca Anayasa Mahkemesi (AYM) ve Avrupa İnsan Hakları Mahkemesi (AİHM) bireysel başvuru süreçlerinde hukuki temsil sağlamaktayız.',
      en: 'Based in Türkiye and advising clients internationally, we represent individuals and companies in administrative annulment lawsuits and stay of execution requests under Law No. 2577 (İYUK), regulatory fine challenges, full remedy compensation claims, Constitutional Court (AYM) individual applications, and European Court of Human Rights (ECtHR) filings.'
    },
    sections: {
      tr: [
        {
          title: '1. İdari İşlemlerin İptali ve Yürütmenin Durdurulması Davaları (İYUK)',
          subtitle: 'Yetki, Şekil, Sebep, Konu ve Maksat Unsurları ile Acil Koruma Tedbirleri',
          paragraphs: [
            'Bakanlıklar, valilikler, göç idareleri, belediyeler, vergi daireleri veya bağımsız düzenleyici kurumlar tarafından tesis edilen ve hukuka aykırı olduğu değerlendirilen bireysel veya düzenleyici idari işlemlere karşı 2577 sayılı İdari Yargılama Usulü Kanunu (İYUK) uyarınca İdare Mahkemesi ve Danıştay nezdinde iptal davası açılabilir. İdari yargıda dava açma süreleri kural olarak 60 gün olmakla birlikte, yabancıların sınır dışı edilmesi (7 gün) veya vergi/gümrük uyuşmazlıkları (30 gün) gibi özel kanunlarda çok daha kısa hak düşürücü süreler öngörülmüştür.',
            'Hukuka açıkça aykırı olan ve uygulanması halinde telafisi güç veya imkânsız zararlar doğuracak idari işlemlerde, davanın esasının sonuçlanmasını beklemeden işlemin etkisini geçici olarak askıya almak amacıyla İYUK m. 27 kapsamında Yürütmenin Durdurulması (YD) talep edilmektedir.'
          ],
          bulletPoints: [
            {
              title: 'Yabancılar, Vatandaşlık ve Tahdit Kodu İptal Davaları',
              description: 'İkamet ve çalışma izni retleri, vatandaşlık başvurusunun reddi veya vatandaşlığın iptali, sınır dışı kararları ile Ç, G, N ve V serisi Tahdit Kodlarının (Restriction Code) iptali davaları.',
              statuteRef: '2577 sayılı İYUK m. 2 & m. 27; 6458 sayılı YUKK'
            },
            {
              title: 'Ruhsat, İmar, Ticari Lisans ve İdare İşlemlerinin İptali',
              description: 'Belediye ve bakanlık kararları, imar planı değişiklikleri, işyeri açma ve çalışma ruhsatı iptalleri ile kamu ihale/yasaklama kararlarına karşı idari yargı takibi.',
              statuteRef: '2577 sayılı İYUK m. 7 & m. 27'
            },
            {
              title: 'İdari Para Cezaları ve Düzenleyici Yaptırımlara İtiraz',
              description: 'Bakanlıklar, belediyeler, KVKK, SGK, Ticaret Bakanlığı ve gümrük idarelerince kesilen idari para cezalarına karşı yetkili İdare Mahkemesi veya Sulh Ceza Hâkimliği nezdinde itiraz ve iptal süreçleri.',
              statuteRef: '5326 sayılı Kabahatler Kanunu; 2577 sayılı İYUK'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: 'İdari Yargıda Kısa ve Hak Düşürücü Dava Açma Süreleri',
            content: 'İdari yargıda genel dava açma süresi tebliğden itibaren 60 gündür; ancak sınır dışı kararlarında 7 gün, kabahatler kanunu itirazlarında 15 gün ve vergi/ivedi yargılama kapsamındaki bazı işlemlerde 30 gün gibi kesin süreler geçerlidir. Sürelerin aşılması davanın esasına girilmeden reddine yol açar.'
          }
        },
        {
          title: '2. Tam Yargı Davaları ve İdarenin Mali Sorumluluğu',
          subtitle: 'Hizmet Kusuru, Kusursuz Sorumluluk ve Kamulaştırmasız El Atma Tazminatı',
          paragraphs: [
            'İdarenin hukuka aykırı bir işlemi veya hizmet kusuru niteliğindeki eylemi sonucunda maddi ya da manevi zarara uğrayan gerçek ve tüzel kişiler, İYUK m. 12 ve m. 13 uyarınca Tam Yargı (tazminat) davası açabilir. İdari eylemden doğan zararlarda doğrudan dava açılmadan önce, eylemin öğrenilmesinden itibaren 1 yıl ve her halde 5 yıl içinde ilgili idareye yazılı ön başvuru yapılması kanuni zorunluluktur.',
            'Taşınmazlara hukuki dayanak olmaksızın fiilen veya imar kısıtlılıklarıyla hukuken el atılması hallerinde kamulaştırmasız el atma tazminatı ve ecrimisil talepleri de idari ve adli yargı ayrımı gözetilerek takip edilmektedir.'
          ],
          bulletPoints: [
            {
              title: 'İdari İşlem ve Eylemlerden Doğan Maddi-Manevi Tazminat',
              description: 'Hukuka aykırılığı tespit edilen idari işlemler veya idari hizmet kusuru nedeniyle oluşan ticari ve şahsi zararların tazmini.',
              statuteRef: '2577 sayılı İYUK m. 12 & m. 13; Anayasa m. 125'
            },
            {
              title: 'Kamulaştırma ve Hukuki El Atma Uyuşmazlıkları',
              description: 'İmar planlarında uzun süre kamu hizmetine ayrılan ancak kamulaştırılmayan taşınmazlara ilişkin tazminat ve iptal davaları.',
              statuteRef: '2942 sayılı Kamulaştırma Kanunu; İYUK m. 2'
            }
          ]
        },
        {
          title: '3. Anayasa Mahkemesi (AYM) Bireysel Başvuru Süreci',
          subtitle: '6216 Sayılı Kanun Kapsamında 30 Günlük Süre, Kabul Edilebilirlik ve Hak İhlali İddiaları',
          paragraphs: [
            'Anayasa’da güvence altına alınmış temel hak ve özgürlüklerinden Avrupa İnsan Hakları Sözleşmesi (AİHS) kapsamındaki herhangi birinin kamu gücü tarafından ihlal edildiğini düşünen herkes, olağan kanun yollarının tüketilmesinin ardından 6216 sayılı Kanun uyarınca Anayasa Mahkemesi’ne (AYM) bireysel başvuruda bulunabilir.',
            'Bireysel başvurunun, son yargı kararının öğrenilmesinden (genellikle UYAP/tebligat tarihinden) itibaren 30 gün içinde usulüne uygun form, kronolojik olay özeti ve içtihat temelli ihlal gerekçeleriyle sunulması gerekir. Mülkiyet hakkı, adil yargılanma hakkı, kişi hürriyeti ve güvenliği, özel hayata ve aile hayatına saygı hakkı ile yabancıların sınır dışı edilmesi süreçlerinde tedbir talepli (İçtüzük m. 73) başvurular yürütmekteyiz.'
          ],
          bulletPoints: [
            {
              title: 'Kabul Edilebilirlik İncelemesi ve Bireysel Başvuru Dilekçesi',
              description: 'Olağan kanun yollarının tüketildiğinin belgelenmesi, 30 günlük sürenin denetlenmesi ve AYM içtihatlarına uygun ihlal analizinin hazırlanması.',
              statuteRef: '6216 sayılı Kanun m. 45–51'
            },
            {
              title: 'AYM İçtüzük m. 73 Kapsamında Acil Tedbir Talepleri',
              description: 'Yaşam hakkı, kötü muamele yasağı veya maddi/manevi bütünlüğe yönelik ciddi risk barındıran hallerde (örneğin acil sınır dışı dosyaları) geçici tedbir başvurusu.',
              statuteRef: 'AYM İçtüzüğü m. 73'
            },
            {
              title: 'Yeniden Yargılama ve Tazminat Kararlarının İcrası',
              description: 'AYM tarafından hak ihlali kararı verilmesinin ardından yerel mahkemelerde yeniden yargılama süreçlerinin ve tazminat ödemelerinin takibi.',
              statuteRef: '6216 sayılı Kanun m. 50'
            }
          ]
        },
        {
          title: '4. Avrupa İnsan Hakları Mahkemesi (AİHM) Başvuruları ve eComms Süreci',
          subtitle: '15 No’lu Protokol Uyarınca 4 Aylık Süre, İçtüzük m. 47 ve Hükümet Görüşlerine Cevap',
          paragraphs: [
            'Türkiye’de Anayasa Mahkemesi dahil tüm etkili iç hukuk yollarının tüketilmesinin ardından, AİHS ve Ek Protokollerle korunan hakların ihlali iddiasıyla Avrupa İnsan Hakları Mahkemesi’ne (AİHM / ECtHR) başvurulabilir. 15 No’lu Protokol uyarınca başvuru süresi, nihai iç hukuk kararının tebliğinden itibaren 4 aydır.',
            'AİHM başvurularında Mahkeme İçtüzüğü’nün 47. maddesi son derece katı şekil kuralları öngörmekte olup; eksik sayfa, imzasız yetki belgesi veya belgesiz özet nedeniyle başvurular idari aşamada reddedilebilmektedir. Başvurunun Strazburg’a usulüne uygun iletilmesinin yanı sıra, Hükümete bildirilen (komünike edilen) dosyalarda eComms sisteminin kurulumu, İngilizce/Fransızca beyanların hazırlanması ve adil tazmin (m. 41) taleplerinin sunulması süreçlerini yönetmekteyiz.'
          ],
          bulletPoints: [
            {
              title: 'İçtüzük m. 47 Uyumlu AİHM Başvuru Dosyası Hazırlığı',
              description: '4 aylık süre içinde eksiksiz resmi başvuru formunun, ek belgelerin ve AİHS maddeleri ile Strazburg içtihadına dayalı hukuki argümanların hazırlanması.',
              statuteRef: 'AİHS m. 34–35; AİHM İçtüzüğü m. 47'
            },
            {
              title: 'Komünikasyon (eComms), Hükümet Görüşüne Cevap ve Adil Tazmin',
              description: 'Mahkemece Hükümete bildirilen başvurularda eComms hesap yönetimi, İngilizce gözlem dilekçelerinin (observations) hazırlanması ve m. 41 adil tazmin hesaplamaları.',
              statuteRef: 'AİHS m. 41; AİHM İçtüzüğü m. 54–60'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'AİHM Başvurusunda 4 Aylık Kesin Süre ve Şekil Şartı',
            content: '1 Şubat 2022 tarihinden itibaren geçerli olan 15 No’lu Protokol uyarınca AİHM başvuru süresi 6 aydan 4 aya indirilmiştir. Eksik belge veya hatalı form ile yapılan gönderimler süreyi kesmez; başvurunun tüm ekleriyle birlikte süresi içinde postaya verilmesi şarttır.'
          }
        }
      ],
      en: [
        {
          title: '1. Administrative Annulment Lawsuits & Stay of Execution Requests (Law No. 2577, İYUK)',
          subtitle: 'Judicial Review of Public Authority Decisions & Urgent Interim Protection',
          paragraphs: [
            'Individuals, investors, and corporations affected by unlawful decisions of Turkish ministries, governorates, immigration directorates, municipalities, tax offices, or regulatory agencies may challenge those acts through an Administrative Annulment Lawsuit (İptal Davası) under Administrative Procedure Law No. 2577 (İYUK). While the standard statutory filing deadline is 60 days from notification, shorter strict limitation periods apply in specialized fields, such as 7 days for deportation orders and 30 days for tax or expedited administrative disputes.',
            'Where an administrative act appears manifestly unlawful and its implementation would cause irreparable or difficult-to-remedy harm, we petition the court for a Stay of Execution (Yürütmenin Durdurulması) under Article 27 of İYUK to suspend enforcement pending final judgment.'
          ],
          bulletPoints: [
            {
              title: 'Immigration, Citizenship & Restriction Code Annulment Litigation',
              description: 'Challenging residence or work permit denials, citizenship application refusals or revocations, deportation orders, and Ç, G, N, and V-series Restriction Codes.',
              statuteRef: 'Law No. 2577 (İYUK) Arts. 2 & 27; Law No. 6458'
            },
            {
              title: 'Licensing, Zoning, Municipal & Regulatory Act Challenges',
              description: 'Judicial review of revoked operating permits, municipal zoning amendments, public tender exclusions, and ministerial regulatory actions.',
              statuteRef: 'Law No. 2577 (İYUK) Arts. 7 & 27'
            },
            {
              title: 'Objections to Administrative Fines & Regulatory Penalties',
              description: 'Contesting fines imposed by ministries, municipalities, customs offices, KVKK, or social security authorities before Administrative Courts or Criminal Judgeships of Peace.',
              statuteRef: 'Misdemeanors Law No. 5326; Law No. 2577 (İYUK)'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: 'Strict Statutory Deadlines in Turkish Administrative Litigation',
            content: 'Administrative filing deadlines are statutory and non-extendable: generally 60 days from notification, 30 days for tax/expedited proceedings, 15 days for Misdemeanors Law objections, and 7 days for deportation orders. Late filings are dismissed on procedural grounds without review of the merits.'
          }
        },
        {
          title: '2. Full Remedy Actions (Tam Yargı Davaları) & State Financial Liability',
          subtitle: 'Compensation for Administrative Service Fault & Expropriation Disputes',
          paragraphs: [
            'Where a public authority’s unlawful administrative decision or operational service fault (hizmet kusuru) causes pecuniary or non-pecuniary loss, injured parties may file a Full Remedy Action (Tam Yargı Davası) under Articles 12 and 13 of İYUK. For damages resulting from administrative actions (rather than written acts), a preliminary written compensation application to the relevant authority within 1 year of learning of the act (and in any event within 5 years) is a mandatory precondition before litigation.',
            'We also represent property owners in compensation and annulment claims arising from expropriation disputes and de facto or regulatory confiscation through prolonged zoning restrictions.'
          ],
          bulletPoints: [
            {
              title: 'Pecuniary & Non-Pecuniary Compensation Against Public Authorities',
              description: 'Preparing mandatory pre-litigation administrative claims and pursuing full remedy damages for commercial or personal loss caused by unlawful state acts.',
              statuteRef: 'Law No. 2577 (İYUK) Arts. 12 & 13; Constitution Art. 125'
            },
            {
              title: 'Expropriation & Prolonged Zoning Restriction Claims',
              description: 'Pursuing fair compensation or annulment where private land is designated for public use over extended periods without formal expropriation.',
              statuteRef: 'Expropriation Law No. 2942; İYUK Art. 2'
            }
          ]
        },
        {
          title: '3. Constitutional Court (AYM) Individual Applications (Law No. 6216)',
          subtitle: '30-Day Filing Period, Admissibility Screening & Fundamental Rights Litigation',
          paragraphs: [
            'Any natural or legal person claiming that a public authority has violated a fundamental right protected by both the Turkish Constitution and the European Convention on Human Rights (ECHR) may submit an Individual Application to the Constitutional Court of Türkiye (AYM) under Law No. 6216 after exhausting ordinary domestic judicial remedies.',
            'Applications must be submitted within 30 days of notification or knowledge of the final domestic decision, strictly conforming to statutory form and evidentiary standards. We handle individual applications involving property rights, the right to a fair trial, liberty and security, respect for private and family life, and urgent interim measure petitions under Rule 73 of the AYM Rules of Procedure.'
          ],
          bulletPoints: [
            {
              title: 'Admissibility Assessment & Constitutional Petition Drafting',
              description: 'Verifying exhaustion of domestic remedies, calculating the 30-day limitation period, and drafting structured petitions anchored in AYM and ECtHR jurisprudence.',
              statuteRef: 'Law No. 6216 Arts. 45–51'
            },
            {
              title: 'Urgent Interim Measure Applications (Rule 73)',
              description: 'Petitioning the Constitutional Court for interim protective measures where imminent threats to life, bodily integrity, or non-refoulement exist.',
              statuteRef: 'AYM Rules of Procedure Rule 73'
            },
            {
              title: 'Retrial & Enforcement Following Violation Judgments',
              description: 'Following up on Constitutional Court violation rulings through domestic retrial proceedings and statutory compensation enforcement.',
              statuteRef: 'Law No. 6216 Art. 50'
            }
          ]
        },
        {
          title: '4. European Court of Human Rights (ECtHR) Filings & Communication Management',
          subtitle: 'Four-Month Deadline Under Protocol No. 15, Rule 47 Compliance & eComms Representation',
          paragraphs: [
            'Following the exhaustion of all effective domestic remedies, including the Turkish Constitutional Court, applicants may bring complaints before the European Court of Human Rights (ECtHR) in Strasbourg for breaches of the ECHR and its Protocols. Under Protocol No. 15, applications must be lodged within four months of the final domestic decision.',
            'Rule 47 of the Rules of Court enforces strict formal admissibility criteria; incomplete forms, missing supporting decisions, or unsigned authority sections result in immediate administrative rejection without suspending the four-month clock. We prepare Rule 47-compliant applications in English and represent applicants in communicated cases via the ECtHR eComms platform, including written observations and Article 41 just satisfaction claims.'
          ],
          bulletPoints: [
            {
              title: 'Rule 47 Compliant Strasbourg Application Filings',
              description: 'Drafting English-language ECtHR application forms, organizing indexed evidentiary annexes, and aligning Convention arguments with Strasbourg case law.',
              statuteRef: 'ECHR Arts. 34–35; ECtHR Rule 47'
            },
            {
              title: 'eComms Management, Written Observations & Article 41 Just Satisfaction',
              description: 'Managing ECtHR eComms electronic communications, responding to Government observations, and substantiating pecuniary/non-pecuniary just satisfaction claims.',
              statuteRef: 'ECHR Art. 41; ECtHR Rules 54–60'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Four-Month Strict Deadline & Rule 47 Formalities at the ECtHR',
            content: 'Under Protocol No. 15, the ECtHR filing period is four months from the final domestic ruling. An incomplete application that fails to satisfy Rule 47 does not interrupt the four-month deadline, making precise preparation before dispatch essential.'
          }
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'aym-bireysel-basvuru-sure-sartlar-surec',
          title: 'Anayasa Mahkemesi (AYM) Bireysel Başvuru: Süre, Şartlar ve Süreç',
          badge: 'AYM Başvuru',
          description: '30 günlük başvuru süresi, iç hukuk yollarının tüketilmesi, kabul edilebilirlik ve tedbir talepleri.'
        },
        {
          slug: 'aihm-basvurusu-echr-tebligat-hesap-acim',
          title: 'AİHM Başvurusu, eComms Hesap Açımı ve Tebligat Süreci',
          badge: 'AİHM / ECtHR',
          description: 'Strazburg başvuru kuralları, 4 aylık süre, komünikasyon aşaması ve eComms sistemi.'
        },
        {
          slug: 'yatirim-yoluyla-kazanilan-turk-vatandasliginin-iptali-ve-geri-alinmasi',
          title: 'Yatırım Yoluyla Kazanılan Türk Vatandaşlığının İptali ve Geri Alınması',
          badge: 'İdari Dava',
          description: '5901 sayılı Kanun m. 31 kapsamındaki iptal işlemlerine karşı yürütmenin durdurulması ve iptal davaları.'
        },
        {
          slug: 'turkiyede-sinir-disi-karari-ve-idari-gozetim-sureci',
          title: 'Türkiye’de Sınır Dışı Kararı ve İdari Gözetim Süreci',
          badge: 'İdare & Yabancılar',
          description: '7 günlük iptal davası süresi, idari gözetime itiraz ve tahdit kodlarının kaldırılması.'
        }
      ],
      en: [
        {
          slug: 'aym-bireysel-basvuru-sure-sartlar-surec',
          title: 'Constitutional Court (AYM) Individual Applications: Deadlines & Procedure',
          badge: 'AYM Application',
          description: '30-day statutory deadline, exhaustion of domestic remedies, admissibility, and interim measures.'
        },
        {
          slug: 'aihm-basvurusu-echr-tebligat-hesap-acim',
          title: 'ECtHR Applications, eComms Setup & Communication Stage Guide',
          badge: 'ECtHR / Strasbourg',
          description: 'Four-month filing period, Rule 47 compliance, eComms account management, and written observations.'
        },
        {
          slug: 'yatirim-yoluyla-kazanilan-turk-vatandasliginin-iptali-ve-geri-alinmasi',
          title: 'Revocation & Cancellation of Turkish Citizenship by Investment',
          badge: 'Administrative Litigation',
          description: 'Challenging citizenship cancellation decrees under Law No. 5901 Art. 31 before Administrative Courts.'
        },
        {
          slug: 'turkiyede-sinir-disi-karari-ve-idari-gozetim-sureci',
          title: 'Deportation Orders & Administrative Detention in Türkiye',
          badge: 'Public Law',
          description: '7-day annulment lawsuits, detention appeals, and Restriction Code cancellation remedies.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'İdare Mahkemesi’nde dava açmak işlemin uygulanmasını kendiliğinden durdurur mu?',
          answer: 'Genel kural olarak hayır. Sınır dışı kararlarına karşı açılan davalar gibi özel kanun istisnaları dışında, iptal davası açılması idari işlemin yürütmesini otomatik olarak durdurmaz; bunun için ayrıca İYUK m. 27 uyarınca Yürütmenin Durdurulması talep edilmesi ve mahkemenin bu yönde karar vermesi gerekir.'
        },
        {
          question: 'Anayasa Mahkemesi’ne bireysel başvuru yapmadan doğrudan AİHM’e gidilebilir mi?',
          answer: 'Kural olarak hayır. AİHM içtihatlarına göre Türkiye’de Anayasa Mahkemesi’ne bireysel başvuru etkili bir iç hukuk yoludur. Dolayısıyla AYM başvuru yolu tüketilmeden doğrudan Strazburg’a yapılan başvurular iç hukuk yollarının tüketilmemesi gerekçesiyle kabul edilemez bulunur.'
        },
        {
          question: 'Yurt dışında yaşayan yabancı uyruklular Türkiye’deki idari işlemlere karşı dava açabilir mi?',
          answer: 'Evet. Türkiye’de menfaati ihlal edilen yabancı gerçek ve tüzel kişiler (örneğin vize/ikamet reddi, tahdit kodu, vatandaşlık iptali veya idari para cezası muhatapları) Türk mahkemelerinde vekil aracılığıyla iptal davası, AYM ve AİHM başvurusu yapabilir.'
        }
      ],
      en: [
        {
          question: 'Does filing an administrative annulment lawsuit automatically pause enforcement of the decision?',
          answer: 'Generally no. Aside from specific statutory exceptions such as deportation lawsuits, filing an annulment action does not automatically suspend the administrative act. You must request a Stay of Execution (Yürütmenin Durdurulması) under İYUK Art. 27 and obtain a court order.'
        },
        {
          question: 'Can an applicant apply directly to the ECtHR without first applying to the Turkish Constitutional Court?',
          answer: 'Generally no. The ECtHR recognizes the Turkish Constitutional Court individual application as an effective domestic remedy that must be exhausted before lodging an application in Strasbourg.'
        },
        {
          question: 'Can foreign nationals residing abroad challenge Turkish administrative decisions?',
          answer: 'Yes. Foreign individuals and companies whose legal interests are affected by Turkish public authority acts (such as Restriction Codes, permit denials, citizenship cancellations, or regulatory fines) may file administrative lawsuits and constitutional/ECtHR applications through Turkish counsel.'
        }
      ]
    }
  },

  'labor-employment-law': {
    id: 'labor-employment-law',
    wordCountTarget: '2,100+ words',
    metaKeywords: [
      'Turkish Labor Employment Law', 'İş Hukuku', 'İş Kanunu 4857', 'Foreign Employee Rights Turkey',
      'Law No 6735 Art 23 Fines', 'Mandatory Mediation Labor Turkey', '7036 Sayılı Kanun',
      'Law No 3201 Overseas Retirement Turkey', 'Yurtdışı Borçlanma', 'Blue Card Social Security',
      'SGK Service Determination Lawsuit', 'Hizmet Tespiti Davası'
    ],
    leadSummary: {
      tr: '4857 sayılı İş Kanunu, 6735 sayılı Uluslararası İşgücü Kanunu, 7036 sayılı İş Mahkemeleri Kanunu ve 3201 sayılı Yurtdışı Borçlanma Kanunu kapsamında işverenlere ve çalışanlara iş sözleşmeleri, yabancı çalışan hakları, çalışma izni/SGK idari para cezası savunmaları, zorunlu arabuluculuk, iş davaları ve yurt dışı emeklilik süreçlerinde hukuki hizmet sunmaktayız.',
      en: 'Based in Türkiye and advising clients internationally, we advise employers and employees on Turkish employment contracts and HR compliance under Labour Law No. 4857, foreign employee rights, employer defences against work permit and SGK administrative fines (Law No. 6735 Art. 23), mandatory mediation and labour litigation, and overseas retirement under Law No. 3201.'
    },
    sections: {
      tr: [
        {
          title: '1. İş Sözleşmeleri, İK Uyumu ve Fesih Süreçleri Danışmanlığı',
          subtitle: '4857 Sayılı İş Kanunu Kapsamında Önleyici İşveren ve Yönetici Danışmanlığı',
          paragraphs: [
            'Türkiye’de faaliyet gösteren yerli ve yabancı sermayeli şirketlerin iş uyuşmazlıklarından ve yüksek tazminat risklerinden korunması için iş ilişkilerinin başlangıcından sona ermesine kadar 4857 sayılı İş Kanunu ve Yargıtay içtihatlarına uygun belgelenmesi esastır. Özellikle yabancı uyruklu üst düzey yöneticiler, uzaktan (remote) çalışan personel ve belirli/belirsiz süreli iş sözleşmelerinde çift dilli ve mevzuata tam uyumlu sözleşme kurguları büyük önem taşır.',
            'Şirket içi disiplin yönetmelikleri, uzaktan çalışma sözleşmeleri, gizlilik ve rekabet yasağı (TBK m. 444–447) taahhütnameleri, performans değerlendirme ve savunma alma prosedürleri ile ikale (karşılıklı sonlandırma) sözleşmelerinin hukuka uygun hazırlanması süreçlerinde danışmanlık sunmaktayız.'
          ],
          bulletPoints: [
            {
              title: 'İş Sözleşmeleri, Uzaktan Çalışma ve Rekabet Yasağı Kurgusu',
              description: 'Belirli/belirsiz süreli iş sözleşmeleri, hibrit/uzaktan çalışma protokolleri, prim/bonus esasları ile geçerli yer, süre ve konu sınırlı rekabet yasağı hükümleri.',
              statuteRef: '4857 sayılı İş Kanunu m. 8–14; TBK m. 444–447'
            },
            {
              title: 'Geçerli ve Haklı Nedenle Fesih ile İkale Sözleşmeleri',
              description: 'İş güvencesi kapsamındaki çalışanlarda savunma alma, yazılı fesih bildirimi, makul yarar kriterine uygun ikale protokolleri ve toplu işten çıkarma prosedürleri.',
              statuteRef: '4857 sayılı İş Kanunu m. 18–25 & m. 29'
            }
          ]
        },
        {
          title: '2. Yabancı Çalışan Hakları, Kayıt Dışı Çalışma ve 6735 Sayılı Kanun Cezalarına Savunma',
          subtitle: 'Çalışma İzni İhlalleri, 6735 Sayılı Kanun m. 23 ve 5510 Sayılı Kanun SGK Yaptırımları',
          paragraphs: [
            'Türkiye’de çalışan yabancı uyrukluların çalışma izni ve SGK bildirimlerinin usulüne uygun yapılmaması halinde hem işverenler hem de yabancı çalışanlar bakımından ağır idari yaptırımlar doğmaktadır. 6735 sayılı Uluslararası İşgücü Kanunu m. 23 uyarınca çalışma izni olmaksızın yabancı çalıştıran işverenlere her bir yabancı için yüksek tutarlı idari para cezası kesilmekte; ayrıca yabancının ve varsa ailesinin sınır dışı (konaklama, dönüş ve sağlık) masrafları işverenden tahsil edilmektedir.',
            'Diğer yandan, Yargıtay’ın yerleşik içtihatları uyarınca çalışma izni bulunmadan çalıştırılan bir yabancı çalışanın iş sözleşmesinin geçersizliği, fiilen çalışılmış dönemlere ilişkin ücret, fazla mesai, kıdem/ihbar tazminatı ve iş kazası haklarını talep etmesine engel teşkil etmez. Hem hakları ihlal edilen yabancı çalışanların tazminat taleplerinde hem de haksız veya usulsüz tespitlerle 6735 sayılı Kanun m. 23 veya SGK (5510 sayılı Kanun) idari para cezasına maruz kalan işverenlerin itiraz ve iptal davalarında hukuki temsil sunmaktayız.'
          ],
          bulletPoints: [
            {
              title: 'Yabancı Çalışanların Ücret, Tazminat ve İş Kazası Hakları',
              description: 'Çalışma izinli veya kayıt dışı çalıştırılmış yabancı işçilerin ödenmeyen maaş, fazla çalışma, yıllık izin, kıdem/ihbar tazminatı ve iş kazası alacaklarının takibi.',
              statuteRef: '4857 sayılı İş Kanunu; 5510 sayılı Kanun'
            },
            {
              title: '6735 Sayılı Kanun m. 23 ve SGK İdari Para Cezalarına İtiraz',
              description: 'Çalışma izinsiz çalıştırma tutanaklarına, SGK sigortasız işçi tespitlerine ve idari para cezalarına karşı süresinde idari itiraz ve mahkeme iptal davalarının yürütülmesi.',
              statuteRef: '6735 sayılı Kanun m. 23; 5510 sayılı Kanun m. 102'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: '6735 Sayılı Kanun Kapsamında Tekrar Eden İhlallerde Katlanan Yaptırımlar',
            content: 'Çalışma izni olmaksızın yabancı çalıştırılması fiilinin tekrarı halinde 6735 sayılı Kanun m. 23 uyarınca idari para cezaları bir kat artırılarak uygulanır ve işverenin gelecekteki yabancı personel çalışma izni başvuruları olumsuz etkilenebilir.'
          }
        },
        {
          title: '3. Zorunlu Arabuluculuk (7036 Sayılı Kanun) ve İş Mahkemesi Davaları',
          subtitle: 'İşe İade, Kıdem-İhbar Tazminatı, Fazla Mesai ve İş Kazası Davaları',
          paragraphs: [
            '7036 sayılı İş Mahkemeleri Kanunu m. 3 uyarınca kanuna, bireysel veya toplu iş sözleşmesine dayanan işçi veya işveren alacakları ile işe iade taleplerinde dava açılmadan önce arabulucuya başvurulması zorunlu dava şartıdır. İşe iade taleplerinde fesih bildiriminin tebliğinden itibaren 1 aylık hak düşürücü süre içinde arabulucuya başvurulması gerekir.',
            'Zorunlu arabuluculuk toplantılarında hem işverenleri hem de çalışanları temsil etmekte; uzlaşma sağlanamaması halinde İş Mahkemeleri nezdinde işe iade, kıdem ve ihbar tazminatı, fazla çalışma, UBGT, yıllık izin ücreti ve iş kazasından doğan maddi-manevi tazminat davalarını yürütmekteyiz.'
          ],
          bulletPoints: [
            {
              title: 'Dava Şartı Arabuluculuk ve Sulh Protokolleri',
              description: 'Alacak kalemlerinin mevzuata göre hesaplanması, arabuluculuk müzakerelerinin yürütülmesi ve icra edilebilir nitelikte son tutanakların düzenlenmesi.',
              statuteRef: '7036 sayılı İş Mahkemeleri Kanunu m. 3'
            },
            {
              title: 'İşe İade, İşçilik Alacakları ve İş Kazası Davaları',
              description: 'Geçersiz feshe karşı işe iade davaları, kıdem-ihbar-fazla mesai alacak davaları ile iş kazası ve meslek hastalığı kaynaklı tazminat yargılamaları.',
              statuteRef: '4857 sayılı İş Kanunu m. 20–21; 6098 sayılı TBK m. 417'
            }
          ]
        },
        {
          title: '4. Yurt Dışı Borçlanma ile Emeklilik (3201 Sayılı Kanun) ve SGK Hizmet Tespiti',
          subtitle: 'Yurt Dışındaki Türk Vatandaşları ve Mavi Kart (5901 Sayılı Kanun) Sahiplerinin Sosyal Güvenlik Hakları',
          paragraphs: [
            'İngiltere ve diğer ülkelerde yaşayan Türk vatandaşları ile doğumla Türk vatandaşı olup çıkma izniyle vatandaşlıktan ayrılan Mavi Kart (5901 sayılı Kanun) sahipleri, 3201 sayılı Kanun kapsamında yurt dışında geçen çalışma ve ev kadınlığı sürelerini borçlanarak Türkiye’den emekli olma imkânına sahiptir. Özellikle Mavi Kart sahiplerinin Türk vatandaşı olarak geçirdikleri dönemlerin borçlanılması, ikili sosyal güvenlik sözleşmeleri kapsamındaki sigorta başlangıç tarihinin tespiti ve reddedilen başvurulara karşı İş Mahkemesi davaları uygulamada teknik hukuki takip gerektirir.',
            'Ayrıca Türkiye’de fiilen çalıştığı halde SGK’ya hiç bildirilmeyen veya gerçek ücretinden düşük bildirilen çalışanlar adına 5510 sayılı Kanun m. 86 uyarınca 5 yıllık hak düşürücü süre içinde Hizmet Tespiti Davaları yürütmekteyiz.'
          ],
          bulletPoints: [
            {
              title: '3201 Sayılı Kanun Yurt Dışı Borçlanma ve Sigorta Başlangıç Davaları',
              description: 'Yurt dışındaki çalışma sürelerinin borçlanılması, Türkiye–İngiltere ve Avrupa ikili sosyal güvenlik sözleşmelerine dayalı sigorta başlangıcı tespiti ve Mavi Kartlıların emeklilik davaları.',
              statuteRef: '3201 sayılı Kanun; 5901 sayılı Kanun m. 28'
            },
            {
              title: 'SGK Hizmet Tespiti ve Prim Eksikliği Davaları',
              description: 'Sigortasız çalıştırılan veya maaşı eksik bildirilen çalışanların gerçek hizmet süreleri ile prime esas kazançlarının yargı kararıyla tespiti.',
              statuteRef: '5510 sayılı Kanun m. 86/9'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'İşe İade ve Hizmet Tespiti Davalarında Hak Düşürücü Süreler',
            content: 'İşe iade talebinde fesih bildiriminin tebliğinden itibaren 1 ay içinde arabulucuya, anlaşmama tutanağından itibaren 2 hafta içinde İş Mahkemesi’ne başvurulmalıdır. Hizmet tespiti davaları ise kural olarak hizmetin geçtiği yılın sonundan itibaren 5 yıl içinde açılabilir.'
          }
        }
      ],
      en: [
        {
          title: '1. Employment Contracts, HR Policies & Termination Advisory',
          subtitle: 'Preventive Employer & Executive Advisory Under Labour Law No. 4857',
          paragraphs: [
            'To manage legal risk and prevent costly disputes in Türkiye, domestic and foreign-owned employers must document employment relationships from onboarding through termination in strict accordance with Labour Law No. 4857 and Turkish Court of Cassation jurisprudence. Bilingual, legally compliant structures are particularly important for expatriate executives, remote or hybrid employees, and multinational subsidiaries.',
            'We draft and audit fixed-term and indefinite-term employment agreements, remote work addenda, confidentiality and post-termination non-compete covenants (TCO Arts. 444–447), workplace disciplinary policies, written defence and valid-cause termination notices, and mutual termination agreements (ikale).'
          ],
          bulletPoints: [
            {
              title: 'Employment Agreements, Remote Work & Non-Compete Covenants',
              description: 'Drafting bilingual employment contracts, remote/hybrid work arrangements, bonus policies, and enforceable time/geography-limited non-compete clauses.',
              statuteRef: 'Labour Law No. 4857 Arts. 8–14; TCO Arts. 444–447'
            },
            {
              title: 'Compliant Terminations & Mutual Separation Agreements (İkale)',
              description: 'Guiding employers through written defence procedures, valid or just-cause dismissals, reasonable-benefit mutual termination packages, and collective redundancy notifications.',
              statuteRef: 'Labour Law No. 4857 Arts. 18–25 & 29'
            }
          ]
        },
        {
          title: '2. Foreign Employee Rights & Employer Defence Against Work Permit / SGK Fines',
          subtitle: 'Compliance & Remedies Under International Labour Force Law No. 6735 Art. 23 & Law No. 5510',
          paragraphs: [
            'Employing foreign nationals in Türkiye without a valid work permit or proper Social Security Institution (SGK) registration exposes both employers and foreign workers to severe regulatory consequences. Under Article 23 of Law No. 6735 on International Labour Force, employers face substantial per-employee administrative fines, escalated penalties for repeat violations, and statutory liability for the foreign worker’s deportation, accommodation, and medical costs.',
            'At the same time, established Turkish case law confirms that the absence of a work permit does not extinguish a foreign worker’s right to claim earned wages, overtime, severance/notice compensation, or workplace accident damages for actual work performed. We represent foreign employees pursuing unpaid entitlements and defend employers challenging unlawful or procedurally flawed Law No. 6735 Art. 23 and SGK (Law No. 5510) administrative fines.'
          ],
          bulletPoints: [
            {
              title: 'Foreign Employee Entitlements & Unregistered Work Claims',
              description: 'Pursuing unpaid salary, overtime, annual leave, severance/notice pay, and occupational injury claims for permitted or unregistered foreign workers.',
              statuteRef: 'Labour Law No. 4857; Law No. 5510'
            },
            {
              title: 'Employer Defence Against Law No. 6735 Art. 23 & SGK Fines',
              description: 'Filing administrative objections and judicial appeals against unauthorized foreign employment fines, SGK inspection reports, and social security premium assessments.',
              statuteRef: 'Law No. 6735 Art. 23; Law No. 5510 Art. 102'
            }
          ],
          calloutBox: {
            type: 'warning',
            title: 'Escalating Employer Sanctions Under Law No. 6735 Art. 23',
            content: 'Repeat breaches of unauthorized foreign employment rules under Law No. 6735 Art. 23 double the statutory administrative fine per worker and can jeopardize future work permit applications submitted by the company.'
          }
        },
        {
          title: '3. Mandatory Mediation (Law No. 7036) & Labour Court Litigation',
          subtitle: 'Reinstatement Lawsuits, Severance/Overtime Claims & Occupational Accident Disputes',
          paragraphs: [
            'Under Article 3 of Labour Courts Law No. 7036, mandatory pre-litigation mediation is a statutory condition precedent before filing lawsuits for statutory or contractual employment receivables and reinstatement (işe iade) claims. For reinstatement claims, the employee must apply for mediation within one month of receiving the termination notice.',
            'We represent both employers and employees during mandatory mediation sessions and, where settlement is not reached, before Turkish Labour Courts in reinstatement lawsuits, severance and notice pay disputes, overtime and annual leave claims, and workplace accident compensation proceedings.'
          ],
          bulletPoints: [
            {
              title: 'Mandatory Pre-Litigation Mediation Representation',
              description: 'Auditing statutory entitlement calculations, negotiating enforceable settlement minutes, and protecting clients against invalid waiver defects.',
              statuteRef: 'Labour Courts Law No. 7036 Art. 3'
            },
            {
              title: 'Reinstatement, Employment Receivables & Workplace Accident Litigation',
              description: 'Handling invalid dismissal reinstatement actions, severance/notice/overtime lawsuits, and employer/employee claims arising from occupational injuries.',
              statuteRef: 'Labour Law No. 4857 Arts. 20–21; TCO Art. 417'
            }
          ]
        },
        {
          title: '4. Overseas Retirement (Law No. 3201), Blue Card Social Security & SGK Service Determination',
          subtitle: 'Overseas Service Borrowing & Social Security Litigation Under Law No. 5510',
          paragraphs: [
            'Turkish nationals residing in the UK and abroad, as well as Blue Card (Law No. 5901) holders who renounced Turkish citizenship with official exit permission, may qualify for Turkish pension entitlements by borrowing overseas employment or qualifying periods under Law No. 3201. We assist clients with eligibility assessments, bilateral social security treaty insurance start-date recognition (such as under the Türkiye–UK Social Security Convention), and Labour Court actions challenging rejected SGK pension applications.',
            'We also represent employees in SGK Service Determination Lawsuits (Hizmet Tespiti Davaları) under Article 86 of Law No. 5510 to establish unreported employment periods or underdeclared salaries before the five-year statutory limitation period expires.'
          ],
          bulletPoints: [
            {
              title: 'Overseas Borrowing & Blue Card Retirement Proceedings (Law No. 3201)',
              description: 'Advising overseas Turkish citizens and Blue Card (Law No. 5901) holders on Law No. 3201 borrowing calculations, bilateral treaty start-date recognition, and SGK pension litigation.',
              statuteRef: 'Law No. 3201; Law No. 5901 Art. 28'
            },
            {
              title: 'SGK Service Determination & Underdeclared Wage Lawsuits',
              description: 'Litigating before Turkish Labour Courts to record unannounced employment periods and true gross salaries for social security and pension purposes.',
              statuteRef: 'Social Security Law No. 5510 Art. 86/9'
            }
          ],
          calloutBox: {
            type: 'advisory',
            title: 'Key Statutory Deadlines in Turkish Labour & SGK Disputes',
            content: 'Reinstatement mediation must be initiated within 1 month of termination notice (followed by a 2-week court filing window if unresolved). SGK Service Determination lawsuits must generally be filed within 5 years from the end of the calendar year in which the unreported service occurred.'
          }
        }
      ]
    },
    relatedArticles: {
      tr: [
        {
          slug: 'turkiyede-calisma-izni-basvurusu-nasil-yapilir',
          title: 'Türkiye’de Çalışma İzni Başvurusu Nasıl Yapılır?',
          badge: 'Çalışma İzni',
          description: '6735 sayılı Kanun kriterleri, işveren yükümlülükleri, SGK kaydı ve idari yaptırımlar.'
        },
        {
          slug: 'mavi-kart-miras-calisma-sosyal-guvenlik-haklari',
          title: 'Mavi Kart Sahiplerinin Miras, Çalışma ve Sosyal Güvenlik Hakları',
          badge: 'Mavi Kart & SGK',
          description: 'Mavi Kart sahiplerinin çalışma izni muafiyeti, 3201 sayılı Kanun ve yurt dışı emeklilik hakları.'
        },
        {
          slug: 'corporate-governance-in-the-digital-age',
          title: 'Dijital Çağda Kurumsal Yönetim, Uyum ve Şirketler Hukuku',
          badge: 'Kurumsal Uyum',
          description: 'Şirket yöneticilerinin yasal sorumlulukları ve kurumsal iş/İK uyum politikaları.'
        }
      ],
      en: [
        {
          slug: 'turkiyede-calisma-izni-basvurusu-nasil-yapilir',
          title: 'How to Apply for a Turkish Work Permit: Employer & Employee Guide',
          badge: 'Work Permits',
          description: 'Law No. 6735 eligibility criteria, employer quotas, SGK registration, and compliance penalties.'
        },
        {
          slug: 'mavi-kart-miras-calisma-sosyal-guvenlik-haklari',
          title: 'Blue Card Inheritance, Work & Social Security Rights in Türkiye',
          badge: 'Blue Card & SGK',
          description: 'Work permit exemptions and overseas retirement entitlements for Blue Card (Law No. 5901) holders.'
        },
        {
          slug: 'corporate-governance-in-the-digital-age',
          title: 'Corporate Governance in the Digital Era: Fiduciary Compliance',
          badge: 'Corporate HR',
          description: 'Director liability, internal directives, and employment compliance frameworks in Türkiye.'
        }
      ]
    },
    faqList: {
      tr: [
        {
          question: 'Çalışma izni olmadan çalıştırılan yabancı işçi ödenmeyen ücretini ve tazminatını talep edebilir mi?',
          answer: 'Evet. Yargıtay uygulamasına göre çalışma izninin bulunmaması işverenin idari yaptırım sorumluluğunu doğurur; ancak yabancı işçinin fiilen çalıştığı dönemlere ait ücret, fazla mesai ve tazminat haklarını talep etmesine engel değildir.'
        },
        {
          question: 'İşten çıkarılan bir çalışan işe iade davasını ne kadar sürede açmalıdır?',
          answer: 'İş güvencesi şartlarını (en az 30 işçi çalıştıran işyeri ve en az 6 ay kıdem) sağlayan çalışan, fesih bildiriminin tebliğinden itibaren 1 ay içinde zorunlu arabulucuya başvurmalıdır. Arabuluculukta anlaşma sağlanamazsa son tutanağın düzenlendiği tarihten itibaren 2 hafta içinde İş Mahkemesi’nde dava açılabilir.'
        },
        {
          question: 'Mavi Kart (5901 sayılı Kanun) sahipleri 3201 sayılı Kanun kapsamında Türkiye’den emekli olabilir mi?',
          answer: 'Mavi Kart sahipleri, Türk vatandaşı olarak yurt dışında geçirdikleri çalışma ve kanunen borçlanılabilecek süreleri 3201 sayılı Kanun çerçevesinde borçlanarak Türkiye’den emeklilik haklarını kullanabilir; SGK tarafından reddedilen veya sigorta başlangıcı kabul edilmeyen dosyalarda İş Mahkemesi nezdinde dava açılabilir.'
        }
      ],
      en: [
        {
          question: 'Can a foreign worker employed without a work permit claim unpaid wages and severance in Türkiye?',
          answer: 'Yes. Under established Turkish Court of Cassation jurisprudence, lack of a work permit triggers administrative penalties against the employer under Law No. 6735, but does not prevent the foreign worker from claiming unpaid salary, overtime, and statutory employment compensation for work actually performed.'
        },
        {
          question: 'What is the deadline for filing a reinstatement (işe iade) claim after dismissal in Türkiye?',
          answer: 'Employees covered by job security provisions (workplaces with 30+ employees and at least 6 months of tenure) must apply for mandatory mediation within 1 month of receiving the termination notice. If mediation does not settle, the lawsuit must be filed within 2 weeks of the final mediation minutes.'
        },
        {
          question: 'Can Blue Card (Law No. 5901) holders qualify for Turkish retirement under Law No. 3201?',
          answer: 'Yes. Blue Card holders may borrow qualifying overseas periods spent while holding Turkish citizenship under Law No. 3201 and rely on applicable bilateral social security treaties. Where SGK rejects an application or treaty start date, judicial review is available before Turkish Labour Courts.'
        }
      ]
    }
  }
};

