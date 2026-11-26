import {
  EXTRA_BIMBING_MODULES,
  EXTRA_EDUKASI_MODULES,
} from "./extraModules100";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningChapter {
  id: string;
  title: string;
  durationMinutes: number;
  summary: string;
  keyPoints: string[];
  reflectionPrompt: string;
}

export interface LearningModule {
  id: string;
  pillar: "bimbing" | "edukasi";
  order: string;
  title: string;
  category: string;
  subtitle: string;
  coverImage: string;
  chapters: LearningChapter[];
  mythsVsFacts?: { myth: string; fact: string }[];
  quiz: QuizQuestion[];
}

export interface GovernmentHotline {
  id: string;
  agency: string;
  serviceName: string;
  phone: string;
  telHref: string;
  secondaryContact: string;
  coverage: string;
  description: string;
}

export const GENERATED_IMAGES = {
  heroYouth: "/src/assets/images/hero_genre_youth_1795699832428.jpg",
  edukasiReproduksi: "/src/assets/images/edukasi_reproduksi_1795699833650.jpg",
  edukasiMental: "/src/assets/images/edukasi_mental_1795699832615.jpg",
  edukasiKeluarga: "/src/assets/images/edukasi_keluarga_1795699835149.jpg",
  aksiUnggul: "/src/assets/images/aksi_unggul_program_1795699835340.jpg",
} as const;

export const BIMBING_MODULES: LearningModule[] = [
  {
    id: "bimbing-pup",
    pillar: "bimbing",
    order: "Modul 01",
    title: "Pendewasaan Usia Perkawinan & Peta Karier",
    category: "Perencanaan Masa Depan",
    subtitle:
      "Simulasi pengambilan keputusan pendidikan, kemandirian ekonomi, dan usia ideal membangun keluarga.",
    coverImage: GENERATED_IMAGES.edukasiKeluarga,
    chapters: [
      {
        id: "pup-ch1",
        title: "Memaknai Usia Ideal Menikah (21 & 25 Tahun)",
        durationMinutes: 8,
        summary:
          "Pendewasaan Usia Perkawinan (PUP) bukan sekadar menunda pernikahan, melainkan memastikan kesiapan biologis, psikologis, dan finansial sebelum berumah tangga.",
        keyPoints: [
          "Rekomendasi BKKBN: minimal usia 21 tahun bagi perempuan dan 25 tahun bagi laki-laki agar organ reproduksi dan kematangan emosi siap.",
          "Menikah terlalu dini meningkatkan risiko komplikasi kehamilan, putus sekolah, serta kerentanan ekonomi keluarga.",
          "Fase usia 15-24 tahun adalah jendela emas investasi pendidikan, keterampilan kerja, dan jejaring sosial positif.",
        ],
        reflectionPrompt:
          "Tuliskan atau renungkan 2 pencapaian pendidikan/keterampilan yang ingin kamu raih sebelum berusia 25 tahun.",
      },
      {
        id: "pup-ch2",
        title: "Lima Dimensi Kesiapan Berkeluarga",
        durationMinutes: 10,
        summary:
          "Keluarga berkualitas lahir dari perencanaan sadar di lima pilar utama: fisik, mental-emosional, finansial, sosial, dan nilai moral.",
        keyPoints: [
          "Kesiapan Fisik: gizi seimbang remaja (bebas anemia/KEK) mencegah lahirnya generasi stunting di masa depan.",
          "Kesiapan Mental: kemampuan mengelola konflik tanpa kekerasan dan berkomunikasi secara setara.",
          "Kesiapan Finansial: literasi menabung, dana darurat, serta kemandirian penghasilan sebelum menanggung nafkah.",
        ],
        reflectionPrompt:
          "Dari lima dimensi kesiapan di atas, dimensi mana yang paling perlu kamu latih mulai semester ini?",
      },
    ],
    quiz: [
      {
        id: "pup-q1",
        question:
          "Mengapa program GenRe menganjurkan usia minimal perkawinan 21 tahun untuk perempuan dan 25 tahun untuk laki-laki?",
        options: [
          "Agar remaja memiliki waktu lebih lama bermain sebelum bekerja",
          "Untuk memastikan kematangan organ reproduksi, kestabilan emosi, serta kesiapan pendidikan dan ekonomi",
          "Karena aturan administratif kelurahan melarang pernikahan di bawah 25 tahun",
        ],
        correctIndex: 1,
        explanation:
          "Kematangan biologis, psikologis, dan kemandirian ekonomi sangat menentukan ketahanan keluarga dan kesehatan ibu-anak.",
      },
      {
        id: "pup-q2",
        question:
          "Salah satu upaya pencegahan stunting sejak masa remaja sebelum berkeluarga adalah...",
        options: [
          "Mengonsumsi makanan tinggi gula setiap hari",
          "Menghindari olahraga berat selama masa sekolah",
          "Menjaga kecukupan gizi seimbang dan mencegah anemia pada remaja",
        ],
        correctIndex: 2,
        explanation:
          "Status gizi dan kadar hemoglobin remaja berpengaruh langsung pada kesehatan kehamilan dan tumbuh kembang anak kelak.",
      },
    ],
  },
  {
    id: "bimbing-triad",
    pillar: "bimbing",
    order: "Modul 02",
    title: "Benteng Triad KRR & Komunikasi Asertif",
    category: "Ketahanan Diri Remaja",
    subtitle:
      "Latihan skenario menolak tekanan teman sebaya terhadap seks pranikah, pernikahan dini, dan penyalahgunaan NAPZA.",
    coverImage: GENERATED_IMAGES.heroYouth,
    chapters: [
      {
        id: "triad-ch1",
        title: "Mengenal Tiga Risiko Utama (Triad KRR)",
        durationMinutes: 7,
        summary:
          "Triad KRR merangkum tiga kerentanan utama masa remaja: seksualitas berisiko, HIV/AIDS serta IMS, dan penyalahgunaan NAPZA.",
        keyPoints: [
          "Keputusan berisiko sering bermula dari kurangnya informasi akurat dan keinginan diterima oleh lingkungan sebaya.",
          "NAPZA merusak fungsi kognitif, menghambat prestasi akademik, dan memicu perilaku impulsif yang merugikan masa depan.",
          "Setiap remaja berhak berkata tidak secara tegas terhadap ajakan yang melanggar batasan diri.",
        ],
        reflectionPrompt:
          "Situasi pertemanan seperti apa yang paling menantang untuk kamu tolak, dan kalimat asertif apa yang bisa kamu siapkan?",
      },
      {
        id: "triad-ch2",
        title: "Teknik Komunikasi Asertif (I-Message)",
        durationMinutes: 9,
        summary:
          "Asertif berarti menyampaikan batasan pribadi dengan jelas, tenang, dan hormat tanpa bersikap agresif ataupun pasif.",
        keyPoints: [
          "Gunakan pola 'Saya merasa... ketika... karena itu saya memilih...' agar lawan bicara memahami batasanmu.",
          "Latih alternatif pengalihan topik atau keluar dari situasi berisiko bersama teman yang suportif.",
          "Segera konsultasikan tekanan berat atau ancaman melalui fitur Konsultasi Bimbing atau Konselor Sebaya.",
        ],
        reflectionPrompt:
          "Susun satu kalimat penolakan sopan namun tegas ketika diajak mencoba rokok elektrik atau zat adiktif.",
      },
    ],
    quiz: [
      {
        id: "triad-q1",
        question: "Apa tiga komponen utama yang termasuk dalam Triad KRR GenRe?",
        options: [
          "Sekolah, Olahraga, dan Organisasi",
          "Seksualitas berisiko, HIV/AIDS & IMS, serta NAPZA",
          "Media sosial, Ekonomi kreatif, dan Pariwisata",
        ],
        correctIndex: 1,
        explanation:
          "Triad KRR berfokus pada pencegahan tiga risiko utama remaja: seksualitas/pernikahan dini, HIV/IMS, dan NAPZA.",
      },
      {
        id: "triad-q2",
        question:
          "Respon terbaik saat teman memaksa mencoba zat adiktif dengan alasan solidaritas adalah...",
        options: [
          "Menolak secara asertif dan menegaskan komitmen menjaga kesehatan diri",
          "Mencoba sedikit saja agar tidak dikucilkan",
          "Memarahi balik di depan umum dengan kata-kata kasar",
        ],
        correctIndex: 0,
        explanation:
          "Komunikasi asertif menjaga batasan diri secara tegas tanpa memicu konflik destruktif.",
      },
    ],
  },
  {
    id: "bimbing-konselor",
    pillar: "bimbing",
    order: "Modul 03",
    title: "Kecakapan Hidup & Dukungan Konselor Sebaya",
    category: "Life Skills & Empati",
    subtitle:
      "Cara mendengarkan teman yang sedang tertekan, menjaga kerahasiaan, dan mengenali kapan harus merujuk ke pendamping.",
    coverImage: GENERATED_IMAGES.edukasiMental,
    chapters: [
      {
        id: "kons-ch1",
        title: "Prinsip Mendengar Aktif Tanpa Menghakimi",
        durationMinutes: 8,
        summary:
          "Teman sebaya sering kali menjadi pintu pertama tempat remaja bercerita. Mendengar dengan empati jauh lebih menolong daripada langsung menceramahi.",
        keyPoints: [
          "Berikan perhatian penuh, validasi emosi ('Wajar kalau kamu merasa berat sekarang'), dan hindari membandingkan masalah.",
          "Jaga kerahasiaan cerita teman kecuali terdapat ancaman keselamatan jiwa atau kekerasan.",
          "Kenali batas kemampuan diri sebagai teman; arahkan ke konselor terlatih atau admin wilayah saat masalah memburuk.",
        ],
        reflectionPrompt:
          "Ingat kembali kapan seseorang benar-benar mendengarkanmu—sikap apa yang membuatmu merasa aman?",
      },
    ],
    quiz: [
      {
        id: "kons-q1",
        question:
          "Kapan kerahasiaan curhat seorang teman wajib diteruskan kepada konselor/pihak perlindungan?",
        options: [
          "Saat ceritanya menarik untuk dibagikan ke grup kelas",
          "Ketika ada indikasi bahaya menyakiti diri, kekerasan, atau ancaman keselamatan",
          "Setiap kali teman mendapat nilai ujian kurang memuaskan",
        ],
        correctIndex: 1,
        explanation:
          "Keselamatan jiwa dan perlindungan dari kekerasan selalu menjadi prioritas utama dalam etika konseling sebaya.",
      },
    ],
  },
  ...EXTRA_BIMBING_MODULES,
];

export const EDUKASI_MODULES: LearningModule[] = [
  {
    id: "edu-reproduksi",
    pillar: "edukasi",
    order: "Topik 01",
    title: "Kesehatan & Organ Reproduksi Remaja",
    category: "Kesehatan Reproduksi",
    subtitle:
      "Pemahaman ilmiah organ reproduksi, fase pubertas, kebersihan diri, serta pencegahan infeksi menular seksual.",
    coverImage: GENERATED_IMAGES.edukasiReproduksi,
    chapters: [
      {
        id: "rep-ch1",
        title: "Anatomi, Hormon, dan Perubahan Pubertas",
        durationMinutes: 10,
        summary:
          "Pubertas adalah fase transisi alami menuju kematangan biologis yang ditandai aktifnya hormon reproduksi (estrogen, progesteron, dan testosteron).",
        keyPoints: [
          "Pada remaja putri: perkembangan payudara, tumbuhnya rambut pubis, dan dimulainya siklus menstruasi sebagai tanda matangnya sel telur.",
          "Pada remaja putra: perubahan suara, pertumbuhan massa otot, serta terjadinya mimpi basah sebagai tanda produksi sperma aktif.",
          "Perubahan fisik sering diiringi fluktuasi emosi dan jerawat; menjaga pola tidur serta nutrisi membantu kestabilan hormon.",
        ],
        reflectionPrompt:
          "Perubahan pubertas apa yang dulu sempat membuatmu bingung, dan fakta ilmiah apa yang kini meluruskannya?",
      },
      {
        id: "rep-ch2",
        title: "Higiene Reproduksi & Pencegahan IMS",
        durationMinutes: 9,
        summary:
          "Merawat kebersihan organ reproduksi mencegah infeksi saluran kemih, iritasi, dan menjaga kesehatan reproduksi jangka panjang.",
        keyPoints: [
          "Ganti pembalut setiap 4-6 jam saat menstruasi dan bersihkan area kewanitaan dari arah depan ke belakang dengan air bersih.",
          "Gunakan pakaian dalam berbahan katun yang menyerap keringat dan hindari produk pembersih berpewangi keras.",
          "Kenali gejala Infeksi Menular Seksual (IMS) dan pahami bahwa penularan HIV terjadi melalui cairan tubuh tertentu (darah, cairan seksual, ASI), bukan lewat jabatan tangan atau berbagi makanan.",
        ],
        reflectionPrompt:
          "Pastikan kebiasaan harianmu sudah mendukung kebersihan dan perlindungan tubuh secara konsisten.",
      },
    ],
    mythsVsFacts: [
      {
        myth: "Berolahraga atau keramas saat menstruasi berbahaya bagi rahim.",
        fact: "Olahraga ringan justru melancarkan peredaran darah dan meredakan kram, sedangkan keramas aman dilakukan dengan air bersih.",
      },
      {
        myth: "HIV dapat menular melalui gigitan nyamuk atau berpelukan.",
        fact: "HIV tidak menular lewat kontak sosial sehari-hari maupun nyamuk; virus hanya menular melalui darah, hubungan seksual berisiko, dan penularan ibu ke bayi.",
      },
    ],
    quiz: [
      {
        id: "rep-q1",
        question: "Frekuensi ideal mengganti pembalut saat masa menstruasi adalah...",
        options: [
          "Sekali sehari sebelum tidur",
          "Setiap 4 hingga 6 jam sekali untuk mencegah pertumbuhan bakteri",
          "Hanya ketika pembalut terasa sangat penuh",
        ],
        correctIndex: 1,
        explanation:
          "Kelembapan berlebih memicu pertumbuhan bakteri dan jamur; mengganti setiap 4-6 jam menjaga kebersihan organ reproduksi.",
      },
    ],
  },
  {
    id: "edu-mental",
    pillar: "edukasi",
    order: "Topik 02",
    title: "Kesehatan Mental & Manajemen Emosi Remaja",
    category: "Kesehatan Mental",
    subtitle:
      "Mengenali stres, kecemasan, kelelahan emosional, teknik regulasi diri, serta kapan mencari bantuan konselor.",
    coverImage: GENERATED_IMAGES.edukasiMental,
    chapters: [
      {
        id: "men-ch1",
        title: "Memahami Stres Sehat vs Distres Berkepanjangan",
        durationMinutes: 8,
        summary:
          "Kesehatan mental sama pentingnya dengan kesehatan fisik. Emosi sedih, marah, atau cemas adalah sinyal alami tubuh yang perlu dikelola, bukan dipendam.",
        keyPoints: [
          "Distres muncul saat beban akademik, konflik keluarga, atau perundungan siber melebihi kapasitas pemulihan diri.",
          "Gejala awal yang perlu diwaspadai: gangguan tidur menetap, kehilangan minat pada hobi, mudah panik, atau menarik diri dari teman.",
          "Gunakan jurnal harian dan fitur Pemantauan Kesehatan Mental di menu Dampingi untuk mengenali pola pemicu emosimu.",
        ],
        reflectionPrompt:
          "Apa tiga hal sederhana yang biasanya berhasil menenangkan pikiranmu ketika hari terasa berat?",
      },
      {
        id: "men-ch2",
        title: "Teknik Grounding 5-4-3-2-1 & Pertolongan Pertama Emosi",
        durationMinutes: 8,
        summary:
          "Saat rasa cemas memuncak, teknik sensorik membantu mengembalikan kesadaran ke momen saat ini.",
        keyPoints: [
          "Latihan napas kotak (tarik 4 detik, tahan 4 detik, hembuskan 4 detik, tahan 4 detik).",
          "Metode 5-4-3-2-1: sebutkan 5 benda terlihat, 4 tekstur tersentuh, 3 suara terdengar, 2 aroma tercium, 1 hal yang disyukuri.",
          "Mencari bantuan konselor sebaya atau psikolog bukan tanda kelemahan, melainkan bentuk keberanian merawat diri.",
        ],
        reflectionPrompt:
          "Praktikkan satu siklus pernapasan 4-4-4-4 sebelum melanjutkan ke topik berikutnya.",
      },
    ],
    mythsVsFacts: [
      {
        myth: "Orang yang bercerita tentang kelelahan mental hanyalah mencari perhatian.",
        fact: "Berani terbuka mengenai kondisi mental adalah langkah awal pemulihan dan mencegah krisis psikologis yang lebih berat.",
      },
    ],
    quiz: [
      {
        id: "men-q1",
        question: "Apa tujuan utama teknik grounding 5-4-3-2-1 saat mengalami kecemasan?",
        options: [
          "Melupakan seluruh tanggung jawab sekolah selamanya",
          "Mengembalikan fokus kesadaran ke lingkungan nyata saat ini dan menurunkan ketegangan",
          "Menggantikan kebutuhan tidur di malam hari",
        ],
        correctIndex: 1,
        explanation:
          "Teknik grounding memutus lingkaran pikiran panik dengan melibatkan lima indra pada kondisi saat ini.",
      },
    ],
  },
  {
    id: "edu-keluarga",
    pillar: "edukasi",
    order: "Topik 03",
    title: "Perencanaan Keluarga & 8 Fungsi Keluarga",
    category: "Perencanaan Keluarga",
    subtitle:
      "Membangun pemahaman utuh tentang keluarga berencana, kesiapan pengasuhan, dan peran 8 fungsi keluarga.",
    coverImage: GENERATED_IMAGES.edukasiKeluarga,
    chapters: [
      {
        id: "kel-ch1",
        title: "Hakikat Keluarga Berencana bagi Generasi Muda",
        durationMinutes: 9,
        summary:
          "Keluarga Berencana (KB) merupakan perencanaan menyeluruh mengenai kapan memulai keluarga, jarak kelahiran yang sehat, dan kesiapan membesarkan anak secara berkualitas.",
        keyPoints: [
          "Jarak kehamilan sehat minimal 3-5 tahun memberi ruang pemulihan kesehatan ibu dan pengasuhan optimal bagi anak.",
          "Perencanaan keluarga melibatkan tanggung jawab bersama antara calon suami dan calon istri (kesetaraan peran).",
          "Persiapan ekonomi, tempat tinggal aman, dan komunikasi terbuka menjadi fondasi keluarga tangguh.",
        ],
        reflectionPrompt:
          "Menurutmu, nilai terpenting apa yang wajib disepakati dua orang sebelum memutuskan membangun keluarga?",
      },
      {
        id: "kel-ch2",
        title: "Mengenal 8 Fungsi Keluarga",
        durationMinutes: 10,
        summary:
          "Ketahanan keluarga bertumpu pada keseimbangan delapan fungsi utama yang perlu dipahami sejak remaja.",
        keyPoints: [
          "Fungsi Keagamaan, Sosial Budaya, Cinta Kasih, dan Perlindungan: membangun rasa aman, empati, dan identitas moral.",
          "Fungsi Reproduksi, Sosialisasi & Pendidikan: memastikan kelahiran terencana serta pendidikan karakter anak.",
          "Fungsi Ekonomi dan Pembinaan Lingkungan: mengelola keuangan keluarga secara bijak dan menjaga kelestarian alam sekitar.",
        ],
        reflectionPrompt:
          "Fungsi keluarga mana yang paling kuat kamu rasakan saat ini, dan bagaimana kamu ikut memperkuatnya di rumah?",
      },
    ],
    quiz: [
      {
        id: "kel-q1",
        question:
          "Manakah pasangan yang termasuk ke dalam 8 Fungsi Keluarga?",
        options: [
          "Fungsi Kompetisi dan Fungsi Popularitas",
          "Fungsi Cinta Kasih, Perlindungan, Sosialisasi Pendidikan, dan Ekonomi",
          "Fungsi Konsumsi dan Fungsi Hiburan Digital",
        ],
        correctIndex: 1,
        explanation:
          "Delapan fungsi keluarga mencakup keagamaan, sosial budaya, cinta kasih, perlindungan, reproduksi, sosialisasi/pendidikan, ekonomi, dan pembinaan lingkungan.",
      },
    ],
  },
  {
    id: "edu-karakter",
    pillar: "edukasi",
    order: "Topik 04",
    title: "Pembentukan Karakter & Kepemimpinan GenRe",
    category: "Pembentukan Karakter",
    subtitle:
      "Menumbuhkan integritas, literasi digital, tanggung jawab sosial, dan kepemimpinan remaja berencana.",
    coverImage: GENERATED_IMAGES.heroYouth,
    chapters: [
      {
        id: "kar-ch1",
        title: "Karakter Remaja Berencana: Integritas & Daya Lenting",
        durationMinutes: 8,
        summary:
          "Pembentukan karakter adalah proses latihan harian untuk menyelaraskan nilai moral, kejujuran, disiplin diri, dan kepedulian sosial.",
        keyPoints: [
          "Integritas berarti konsisten menjaga prinsip kebaikan baik saat diawasi maupun di ruang privat dan digital.",
          "Literasi digital: saring informasi sebelum membagikan, hindari ujaran kebencian serta perundungan siber.",
          "Berperan aktif dalam PIK-R atau komunitas sekolah melatih kepemimpinan kolaboratif sejak dini.",
        ],
        reflectionPrompt:
          "Satu kebiasaan baik apa yang akan kamu jaga selama 30 hari ke depan untuk memperkuat karaktermu?",
      },
    ],
    quiz: [
      {
        id: "kar-q1",
        question: "Wujud penerapan karakter berintegritas di ruang digital bagi remaja adalah...",
        options: [
          "Menyebarkan tangkapan layar percakapan pribadi teman demi hiburan",
          "Memverifikasi kebenaran informasi kesehatan sebelum membagikan dan menghormati privasi orang lain",
          "Menggunakan akun anonim untuk mengkritik penampilan teman",
        ],
        correctIndex: 1,
        explanation:
          "Etika digital dan integritas melindungi martabat diri sendiri maupun orang lain di lingkungan daring.",
      },
    ],
  },
  ...EXTRA_EDUKASI_MODULES,
];

export const GOVERNMENT_PROTECTION_HOTLINES: GovernmentHotline[] = [
  {
    id: "sapa-129",
    agency: "Kementerian PPPA RI",
    serviceName: "SAPA 129 (Sahabat Perempuan dan Anak)",
    phone: "129",
    telHref: "tel:129",
    secondaryContact: "WhatsApp 08111-129-129",
    coverage: "Nasional · 24 Jam",
    description:
      "Layanan pengaduan resmi pemerintah untuk kekerasan terhadap perempuan dan anak, penjangkauan korban, serta pendampingan hukum & psikologis.",
  },
  {
    id: "kpai",
    agency: "Komisi Perlindungan Anak Indonesia",
    serviceName: "Pengaduan KPAI",
    phone: "(021) 31901556",
    telHref: "tel:02131901556",
    secondaryContact: "pengaduan@kpai.go.id",
    coverage: "Nasional · Jam Kerja & Kanal Daring",
    description:
      "Lembaga independen penerimaan laporan pelanggaran hak anak, perundungan di sekolah, penelantaran, dan eksploitasi anak.",
  },
  {
    id: "komnas-perempuan",
    agency: "Komnas Perempuan",
    serviceName: "Unit Pengaduan & Rujukan",
    phone: "(021) 3903963",
    telHref: "tel:0213903963",
    secondaryContact: "pengaduan@komnasperempuan.go.id",
    coverage: "Nasional · Senin–Jumat",
    description:
      "Layanan rujukan dan pendokumentasian kasus kekerasan berbasis gender terhadap perempuan serta remaja putri.",
  },
  {
    id: "lpsk",
    agency: "Lembaga Perlindungan Saksi & Korban",
    serviceName: "Call Center LPSK 148",
    phone: "148",
    telHref: "tel:148",
    secondaryContact: "WhatsApp 0857-700-10048",
    coverage: "Nasional · Layanan Perlindungan Hukum",
    description:
      "Perlindungan fisik, bantuan medis, rehabilitasi psikologis, dan pendampingan hukum bagi saksi serta korban tindak pidana kekerasan.",
  },
  {
    id: "polri-110",
    agency: "Kepolisian Negara RI (Unit PPA)",
    serviceName: "Layanan Darurat Kepolisian 110",
    phone: "110",
    telHref: "tel:110",
    secondaryContact: "Unit Pelayanan Perempuan & Anak Polres Terdekat",
    coverage: "Nasional · 24 Jam Darurat",
    description:
      "Respons cepat kepolisian untuk kondisi darurat ancaman fisik, kekerasan dalam rumah tangga, dan tindak kejahatan terhadap anak.",
  },
  {
    id: "healing-119",
    agency: "Kementerian Kesehatan RI",
    serviceName: "Layanan Konseling Psikologis 119 (Ext. 8)",
    phone: "119",
    telHref: "tel:119",
    secondaryContact: "Pilih Ekstensi 8 (Layanan Kesehatan Jiwa)",
    coverage: "Nasional · Dukungan Krisis Psikologis",
    description:
      "Konseling darurat kesehatan jiwa dan dukungan psikologis awal bagi masyarakat maupun remaja yang mengalami krisis emosional.",
  },
];

export const MOOD_OPTIONS: {
  score: number;
  label: "Sangat Berat" | "Kurang Baik" | "Netral" | "Baik" | "Sangat Bahagia";
  hint: string;
}[] = [
  { score: 1, label: "Sangat Berat", hint: "Merasa tertekan atau sangat lelah" },
  { score: 2, label: "Kurang Baik", hint: "Ada beban pikiran atau cemas" },
  { score: 3, label: "Netral", hint: "Stabil, biasa saja hari ini" },
  { score: 4, label: "Baik", hint: "Cukup tenang dan bersemangat" },
  { score: 5, label: "Sangat Bahagia", hint: "Penuh energi positif dan bersyukur" },
];

export const MENTAL_TRIGGER_TAGS = [
  "Beban Sekolah/Kuliah",
  "Relasi Keluarga",
  "Pertemanan & Sebaya",
  "Kelelahan Fisik",
  "Kecemasan Masa Depan",
  "Media Sosial",
  "Pencapaian Diri",
  "Dukungan Teman",
];
