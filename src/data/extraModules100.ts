import type { LearningModule } from "./bedelauContent";

interface TopicBlueprint {
  title: string;
  category: string;
  focus: string;
  key1: string;
  key2: string;
  key3: string;
  quizQ: string;
  quizOpts: [string, string, string];
  correctIndex: number;
  explanation: string;
}

const EXTRA_BIMBING_SPECS: TopicBlueprint[] = [
  {
    title: "Perencanaan Studi Lanjut & Pemetaan Minat Karier",
    category: "Perencanaan Karier",
    focus: "Menyelaraskan pilihan jurusan, pelatihan vokasi, dan target kemandirian sebelum menikah.",
    key1: "Kenali kekuatan minat dan bakat melalui evaluasi prestasi serta proyek sekolah.",
    key2: "Susun target pendidikan jangka pendek (1 tahun) dan jangka menengah (3-5 tahun).",
    key3: "Konsultasikan peluang beasiswa dengan guru BK atau Admin pembimbing wilayah.",
    quizQ: "Langkah awal paling efektif dalam menyusun peta karier remaja adalah...",
    quizOpts: ["Mengikuti jurusan teman tanpa pertimbangan", "Memetakan minat, kekuatan diri, dan target pendidikan secara realistis", "Menunda seluruh rencana hingga lulus"],
    correctIndex: 1,
    explanation: "Pemetaan minat dan kemampuan diri membantu remaja memilih jalur pendidikan yang tepat guna."
  },
  {
    title: "Literasi Keuangan Remaja: Menabung & Dana Darurat",
    category: "Kemandirian Ekonomi",
    focus: "Membangun kebiasaan mencatat pemasukan, membedakan kebutuhan vs keinginan, dan menyiapkan tabungan.",
    key1: "Terapkan prinsip sisihkan di awal (minimal 20% uang saku) sebelum berbelanja.",
    key2: "Waspadai jebakan pinjaman daring ilegal dan skema belanja impulsif berbasis tren.",
    key3: "Kemandirian finansial adalah syarat penting dalam kesiapan berkeluarga.",
    quizQ: "Kebiasaan keuangan sehat yang perlu dilatih sejak usia sekolah adalah...",
    quizOpts: ["Menyisihkan tabungan terlebih dahulu dan membedakan kebutuhan serta keinginan", "Menggunakan paylater untuk gaya hidup", "Menghabiskan seluruh uang saku setiap hari"],
    correctIndex: 0,
    explanation: "Disiplin menabung dan memprioritaskan kebutuhan melatih kemandirian ekonomi jangka panjang."
  },
  {
    title: "Strategi Menolak Tekanan Teman Sebaya Secara Elegan",
    category: "Ketahanan Diri Remaja",
    focus: "Keterampilan berkata tidak tanpa kehilangan rasa hormat atau terjerumus ke perilaku berisiko.",
    key1: "Gunakan nada suara tenang, kontak mata wajar, dan alasan prinsip yang jelas.",
    key2: "Siapkan kalimat keluar cepat (exit line) saat berada di lingkungan tidak aman.",
    key3: "Bangun lingkaran pertemanan yang mendukung tujuan positif dan prestasi.",
    quizQ: "Mengapa remaja perlu melatih kalimat penolakan asertif sebelum menghadapi situasi berisiko?",
    quizOpts: ["Agar terlihat sombong di depan teman", "Agar mampu merespons cepat dan konsisten menjaga batasan diri", "Supaya tidak perlu punya teman"],
    correctIndex: 1,
    explanation: "Persiapan respon asertif membuat remaja tidak ragu menjaga prinsip saat ditekan lingkungan."
  },
  {
    title: "Manajemen Waktu Pelajar Aktif & Organisasi PIK-R",
    category: "Life Skills & Empati",
    focus: "Menyeimbangkan kewajiban belajar, aktivitas ekstrakurikuler GenRe, dan waktu istirahat.",
    key1: "Gunakan matriks prioritas harian: penting-mendesak vs penting-terjadwal.",
    key2: "Tetapkan jam tidur konsisten 7-9 jam agar fokus belajar tetap terjaga.",
    key3: "Hindari menumpuk tugas organisasi di malam sebelum ujian sekolah.",
    quizQ: "Dampak utama menjaga durasi tidur cukup 7-9 jam bagi remaja adalah...",
    quizOpts: ["Mengurangi kemampuan mengingat materi", "Menjaga kestabilan emosi, daya konsentrasi, dan imunitas tubuh", "Membuat kegiatan organisasi tertinggal"],
    correctIndex: 1,
    explanation: "Tidur yang cukup mendukung regulasi emosi dan performa kognitif pelajar."
  },
  {
    title: "Pencegahan Pernikahan Anak & Dampak Sosial Ekonomi",
    category: "Perencanaan Masa Depan",
    focus: "Memahami risiko kesehatan ibu-anak, putus sekolah, dan siklus kerentanan akibat nikah usia anak.",
    key1: "Pernikahan di bawah usia 19 tahun melanggar batas minimal UU Perkawinan Indonesia.",
    key2: "Remaja yang menuntaskan pendidikan menengah hingga tinggi memiliki peluang ekonomi jauh lebih baik.",
    key3: "Laporkan indikasi pemaksaan pernikahan anak kepada pendamping atau layanan Lindungi.",
    quizQ: "Menurut Undang-Undang Perkawinan di Indonesia yang telah direvisi, batas usia minimal menikah adalah...",
    quizOpts: ["16 tahun untuk perempuan dan 18 tahun untuk laki-laki", "19 tahun bagi perempuan dan laki-laki, dengan anjuran GenRe 21 & 25 tahun", "25 tahun wajib tanpa pengecualian"],
    correctIndex: 1,
    explanation: "Batas legal UU adalah 19 tahun, dan GenRe menganjurkan usia ideal 21 (perempuan) serta 25 (laki-laki)."
  },
  {
    title: "Bahaya Rokok Konvensional & Rokok Elektrik (Vape)",
    category: "Bebas NAPZA",
    focus: "Mengungkap fakta ilmiah kandungan nikotin, aerosol beracun, dan adiksi pada otak remaja.",
    key1: "Cairan vape tetap mengandung nikotin dan zat kimia pemanis yang merusak jaringan paru.",
    key2: "Otak remaja masih berkembang hingga usia 25 tahun sehingga sangat rentan terhadap ketergantungan nikotin.",
    key3: "Menjauhi rokok adalah komitmen nyata pilar ketiga Triad KRR.",
    quizQ: "Pernyataan yang benar mengenai rokok elektrik (vape) bagi remaja adalah...",
    quizOpts: ["Sepenuhnya aman karena hanya uap air", "Tetap mengandung nikotin dan aerosol berbahaya yang memicu adiksi", "Dapat meningkatkan kapasitas paru-paru"],
    correctIndex: 1,
    explanation: "Rokok elektrik mengandung nikotin adiktif dan partikel kimia berbahaya bagi sistem pernapasan."
  },
  {
    title: "Etika Digital & Pencegahan Kekerasan Berbasis Gender Online",
    category: "Keamanan Digital",
    focus: "Melindungi privasi foto, kata sandi, dan batas persetujuan (consent) di media sosial.",
    key1: "Jangan pernah membagikan foto pribadi sensitif atau kode OTP kepada siapa pun secara daring.",
    key2: "Simpan bukti tangkapan layar dan blokir pelaku jika mengalami ancaman penyebaran konten (KBGO).",
    key3: "Segera hubungi Admin Lindungi atau SAPA 129 apabila mengalami pemerasan digital.",
    quizQ: "Langkah pertama jika menerima ancaman penyebaran data/foto pribadi di media sosial adalah...",
    quizOpts: ["Menuruti permintaan uang pelaku", "Mengamankan bukti tangkapan layar, memutus akses, dan melapor ke pendamping/SAPA 129", "Menghapus seluruh bukti percakapan"],
    correctIndex: 1,
    explanation: "Dokumentasi bukti dan pelaporan cepat ke layanan perlindungan menghentikan eskalasi pemerasan."
  },
  {
    title: "Nutrisi Seimbang Remaja & Pencegahan Anemia",
    category: "Kesehatan Fisik",
    focus: "Memahami pentingnya zat besi, Tablet Tambah Darah (TTD), dan gizi seimbang bagi calon generasi sehat.",
    key1: "Remaja putri dianjurkan mengonsumsi Tablet Tambah Darah secara teratur untuk mencegah anemia.",
    key2: "Kombinasikan sumber protein hewani/nabati, sayur hijau, dan buah kaya vitamin C.",
    key3: "Remaja bebas anemia adalah kunci memutus mata rantai stunting masa depan.",
    quizQ: "Mengapa remaja putri perlu mencegah anemia sejak usia sekolah?",
    quizOpts: ["Agar berat badan cepat turun drastis", "Untuk menjaga konsentrasi belajar dan mempersiapkan kesehatan reproduksi bebas risiko stunting", "Karena zat besi hanya dibutuhkan anak balita"],
    correctIndex: 1,
    explanation: "Kecukupan zat besi mencegah kelelahan belajar serta menjamin kesiapan kesehatan ibu di masa depan."
  },
  {
    title: "Kepemimpinan Remaja di Pusat Informasi & Konseling (PIK-R)",
    category: "Kepemimpinan GenRe",
    focus: "Peran aktif duta dan anggota PIK-R dalam merancang edukasi sebaya yang kreatif.",
    key1: "PIK-R dikelola dari, oleh, dan untuk remaja sebagai wadah informasi terpercaya.",
    key2: "Kolaborasi dengan OSIS, PMR, dan tokoh masyarakat memperluas jangkauan edukasi.",
    key3: "Catat setiap kegiatan dan capaian peserta untuk dilaporkan pada dasbor wilayah.",
    quizQ: "Prinsip utama pengelolaan PIK-R dalam program GenRe adalah...",
    quizOpts: ["Dari, oleh, dan untuk remaja", "Hanya untuk siswa kelas akhir", "Bersifat tertutup untuk umum"],
    correctIndex: 0,
    explanation: "PIK-R mengedepankan pemberdayaan sebaya: dari, oleh, dan untuk remaja."
  },
  {
    title: "Pengambilan Keputusan Kritis di Masa Transisi Remaja",
    category: "Life Skills & Empati",
    focus: "Menggunakan kerangka identifikasi masalah, opsi solusi, konsekuensi, dan evaluasi nilai.",
    key1: "Bedakan keputusan emosional sesaat dengan keputusan terencana yang berdampak jangka panjang.",
    key2: "Pertimbangkan dampak bagi kesehatan fisik, masa depan pendidikan, dan keselamatan diri.",
    key3: "Gunakan fitur konsultasi Bimbing atau AI SiCerdik untuk menguji informasi sebelum memutuskan.",
    quizQ: "Komponen penting sebelum mengambil keputusan besar di masa remaja adalah...",
    quizOpts: ["Menimbang konsekuensi jangka panjang bagi kesehatan dan masa depan", "Mengikuti tekanan suara terbanyak tanpa berpikir", "Mengabaikan fakta ilmiah"],
    correctIndex: 0,
    explanation: "Evaluasi konsekuensi jangka panjang melindungi remaja dari penyesalan dan risiko kesehatan."
  }
];

const EXTRA_EDUKASI_SPECS: TopicBlueprint[] = [
  {
    title: "Sistem Hormon & Kematangan Biologis Remaja",
    category: "Kesehatan Reproduksi",
    focus: "Mengenal peran hipotalamus, hipofisis, estrogen, dan testosteron selama masa pubertas.",
    key1: "Perubahan suara, pertumbuhan tinggi badan, dan kematangan organ reproduksi dipicu kerja hormon alami.",
    key2: "Setiap individu memiliki tempo pubertas yang unik; tidak perlu membandingkan diri secara negatif.",
    key3: "Aktivitas fisik teratur membantu menjaga keseimbangan hormon dan kebugaran.",
    quizQ: "Perbedaan waktu mulainya pubertas antar-remaja merupakan hal yang...",
    quizOpts: ["Berbahaya dan harus diobati", "Normal selama berada dalam rentang perkembangan fisiologis sehat", "Menandakan gangguan karakter"],
    correctIndex: 1,
    explanation: "Variasi genetik dan nutrisi membuat tempo pubertas setiap remaja berbeda secara alami."
  },
  {
    title: "Siklus Menstruasi Sehat & Pencatatan Kalender",
    category: "Kesehatan Reproduksi",
    focus: "Memahami fase menstruasi, ovulasi, pra-menstruasi (PMS), dan tanda bahaya yang perlu diperiksakan.",
    key1: "Siklus menstruasi normal umumnya berlangsung antara 21 hingga 35 hari.",
    key2: "Kram ringan wajar terjadi, namun nyeri hebat yang melumpuhkan aktivitas perlu konsultasi medis.",
    key3: "Catat tanggal mulai dan selesai haid setiap bulan untuk mengenali pola kesehatan tubuh.",
    quizQ: "Rentang siklus menstruasi yang tergolong normal pada remaja adalah...",
    quizOpts: ["21 hingga 35 hari", "5 hingga 7 hari antar-haid", "90 hari sekali"],
    correctIndex: 0,
    explanation: "Siklus menstruasi sehat berkisar antara 21 sampai 35 hari."
  },
  {
    title: "Pencegahan Infeksi Saluran Kemih & Kesehatan Genital",
    category: "Kesehatan Reproduksi",
    focus: "Kebiasaan minum air cukup, cara membasuh yang benar, dan pemilihan pakaian harian yang higienis.",
    key1: "Minum air putih minimal 8 gelas per hari dan jangan membiasakan menahan buang air kecil.",
    key2: "Keringkan area intim dengan handuk bersih setelah buang air agar tidak lembap.",
    key3: "Segera periksa ke fasilitas kesehatan bila muncul gatal menetap, nyeri, atau keputihan berbau menyengat.",
    quizQ: "Kebiasaan harian yang membantu mencegah Infeksi Saluran Kemih adalah...",
    quizOpts: ["Menahan buang air kecil selama jam sekolah", "Minum cukup air putih dan tidak menahan buang air kecil", "Memakai celana ketat berbahan sintetis sepanjang hari"],
    correctIndex: 1,
    explanation: "Hidrasi cukup dan buang air kecil teratur membantu membilas bakteri dari saluran kemih."
  },
  {
    title: "Fakta Ilmiah HIV/AIDS & Menghapus Stigma Sosial",
    category: "Kesehatan Reproduksi",
    focus: "Memahami jalur penularan, metode pencegahan ABCDE, dan dukungan empatik bagi ODHA.",
    key1: "HIV menyerang sistem kekebalan tubuh, namun dengan terapi ARV teratur penderitanya dapat hidup produktif.",
    key2: "Menghindari perilaku berisiko (seks pranikah dan jarum suntik tidak steril) mencegah penularan secara efektif.",
    key3: "Jauhi virusnya, bukan orangnya: hapus diskriminasi terhadap orang dengan HIV.",
    quizQ: "Sikap yang tepat terhadap penyintas atau orang dengan HIV dalam masyarakat adalah...",
    quizOpts: ["Mengucilkan dari kegiatan sekolah", "Memberikan dukungan tanpa stigma karena HIV tidak menular lewat interaksi sosial biasa", "Menolak berbicara dalam satu ruangan"],
    correctIndex: 1,
    explanation: "Interaksi sosial seperti berjabat tangan, belajar bersama, atau makan bersama tidak menularkan HIV."
  },
  {
    title: "Mengenal Kecemasan Sosial & Strategi Membangun Kepercayaan Diri",
    category: "Kesehatan Mental",
    focus: "Mengatasi rasa takut dinilai negatif di kelas maupun lingkungan sosial dengan langkah bertahap.",
    key1: "Kecemasan sosial wajar dialami saat menghadapi situasi baru atau berbicara di depan umum.",
    key2: "Latih paparan bertahap dimulai dari kelompok kecil yang aman dan suportif.",
    key3: "Ganti dialog batin yang menghakimi dengan kalimat apresiatif atas usaha sendiri.",
    quizQ: "Cara sehat menghadapi rasa gugup berlebihan saat tampil di kelas adalah...",
    quizOpts: ["Menghindari semua kegiatan sekolah", "Melatih pernapasan tenang dan memulai latihan dari kelompok kecil secara bertahap", "Membandingkan diri dengan orang paling populer"],
    correctIndex: 1,
    explanation: "Latihan bertahap dan teknik relaksasi napas menurunkan respons panik secara efektif."
  },
  {
    title: "Deteksi Dini Kelelahan Akademik (Burnout) pada Pelajar",
    category: "Kesehatan Mental",
    focus: "Membedakan rasa malas dengan kelelahan mental akibat beban berlebih tanpa jeda pemulihan.",
    key1: "Burnout ditandai kelelahan kronis, sinisme terhadap tugas belajar, dan turunnya motivasi.",
    key2: "Jadwalkan jeda istirahat aktif 10-15 menit setiap 50 menit belajar fokus.",
    key3: "Ceritakan bebanmu lewat menu Dampingi (AI UDIN atau Konselor Sebaya) bila merasa kewalahan.",
    quizQ: "Salah satu tanda pelajar sedang mengalami burnout adalah...",
    quizOpts: ["Bersemangat mencoba hobi baru", "Kelelahan emosional berkepanjangan dan merasa hampa meski sudah tidur", "Rajin berdiskusi dengan teman"],
    correctIndex: 1,
    explanation: "Burnout ditandai kelelahan emosional dan fisik kronis akibat stres berkepanjangan."
  },
  {
    title: "Membangun Batasan Sehat dalam Pertemanan & Pacaran",
    category: "Kesehatan Mental",
    focus: "Mengenali ciri relasi sehat vs relasi toksik yang penuh kontrol, manipulasi, atau kekerasan.",
    key1: "Relasi sehat selalu menghormati privasi, persetujuan, dan kebebasan berkembang masing-masing.",
    key2: "Waspadai perilaku cemburu ekstrem, larangan berteman, atau ancaman emosional.",
    key3: "Kamu selalu berhak keluar dari relasi yang menyakiti fisik maupun mentalmu.",
    quizQ: "Indikator utama hubungan remaja yang tidak sehat (toksik) adalah...",
    quizOpts: ["Saling mendukung cita-cita sekolah", "Adanya kontrol berlebihan, ancaman, atau pemaksaan kehendak", "Menghargai waktu bersama keluarga"],
    correctIndex: 1,
    explanation: "Kontrol berlebihan dan pemaksaan merusak otonomi serta kesehatan mental remaja."
  },
  {
    title: "Pencegahan Perundungan (Bullying) & Peran Bystander Positif",
    category: "Kesehatan Mental",
    focus: "Mengubah peran penonton pasif menjadi pembela yang aman saat melihat perundungan di sekolah.",
    key1: "Perundungan mencakup kekerasan fisik, verbal, pengucilan sosial, dan perundungan siber.",
    key2: "Bystander aktif dapat mendampingi korban, mengalihkan situasi, dan melapor ke guru/Admin.",
    key3: "Jangan ikut menyebarkan meme, ejekan, atau video perundungan di grup percakapan.",
    quizQ: "Tindakan tepat ketika melihat teman dirundung di lingkungan sekolah adalah...",
    quizOpts: ["Merekam video lalu mengunggahnya", "Mendampingi korban, tidak ikut menertawakan, dan melaporkan kepada pendamping/guru", "Membiarkan karena bukan urusan pribadi"],
    correctIndex: 1,
    explanation: "Dukungan kepada korban dan pelaporan resmi memutus siklus perundungan."
  },
  {
    title: "Fungsi Cinta Kasih & Perlindungan dalam Ketahanan Keluarga",
    category: "Perencanaan Keluarga",
    focus: "Memahami bagaimana kehangatan emosional dan rasa aman di rumah membentuk karakter anak tangguh.",
    key1: "Fungsi cinta kasih menumbuhkan empati, penghargaan diri, dan ikatan emosional sehat.",
    key2: "Fungsi perlindungan menjamin setiap anggota keluarga bebas dari kekerasan fisik dan psikis.",
    key3: "Komunikasi terbuka antara orang tua dan remaja mencegah keterlibatan perilaku berisiko.",
    quizQ: "Peran fungsi perlindungan dalam 8 Fungsi Keluarga adalah...",
    quizOpts: ["Membatasi seluruh cita-cita anak", "Memberikan rasa aman fisik, psikologis, dan sosial bagi seluruh anggota keluarga", "Menghindari komunikasi antaranggota keluarga"],
    correctIndex: 1,
    explanation: "Keluarga menjadi benteng perlindungan pertama dari kekerasan dan ancaman lingkungan."
  },
  {
    title: "Persiapan Pengasuhan Positif & Pencegahan Stunting 1000 HPK",
    category: "Perencanaan Keluarga",
    focus: "Pengetahuan dasar bagi calon orang tua masa depan tentang 1000 Hari Pertama Kehidupan.",
    key1: "Kualitas generasi ditentukan sejak masa remaja calon ibu/ayah hingga 2 tahun pertama anak.",
    key2: "Pola asuh responsif, imunisasi lengkap, dan sanitasi bersih mencegah gagal tumbuh.",
    key3: "Perencanaan jarak kelahiran memberi waktu optimal bagi kasih sayang dan nutrisi anak.",
    quizQ: "Periode emas 1000 Hari Pertama Kehidupan (HPK) dimulai sejak...",
    quizOpts: ["Anak masuk sekolah dasar", "Masa kehamilan (270 hari) hingga anak berusia 2 tahun (730 hari)", "Anak berusia remaja 15 tahun"],
    correctIndex: 1,
    explanation: "1000 HPK mencakup 270 hari kehamilan dan 730 hari dua tahun pertama kehidupan anak."
  },
  {
    title: "Kesetaraan Peran & Tanggung Jawab Bersama dalam Keluarga",
    category: "Perencanaan Keluarga",
    focus: "Membangun kemitraan setara dalam pengasuhan, pekerjaan domestik, dan pengambilan keputusan keluarga.",
    key1: "Pengasuhan anak dan pengelolaan rumah tangga adalah tanggung jawab bersama suami dan istri.",
    key2: "Keputusan finansial dan perencanaan jumlah anak didiskusikan secara terbuka dan saling menghargai.",
    key3: "Kemitraan setara menurunkan konflik rumah tangga dan menciptakan teladan sehat bagi anak.",
    quizQ: "Prinsip kemitraan setara dalam keluarga berencana berarti...",
    quizOpts: ["Seluruh keputusan diambil sepihak", "Suami dan istri berbagi peran secara adil dalam pengasuhan, nafkah, dan keputusan keluarga", "Hanya satu pihak yang mengurus kesehatan anak"],
    correctIndex: 1,
    explanation: "Kesetaraan dan komunikasi terbuka memperkuat keharmonisan serta ketahanan keluarga."
  },
  {
    title: "Fungsi Ekonomi & Pembinaan Lingkungan Keluarga Berkelanjutan",
    category: "Perencanaan Keluarga",
    focus: "Menghubungkan kesejahteraan finansial keluarga dengan kepedulian kelestarian lingkungan rumah.",
    key1: "Fungsi ekonomi mengajarkan pengelolaan anggaran, prioritas pendidikan, dan etos kerja.",
    key2: "Fungsi pembinaan lingkungan membiasakan penghematan air, listrik, dan pemilahan sampah.",
    key3: "Lingkungan rumah yang bersih dan hijau mendukung kesehatan fisik serta mental keluarga.",
    quizQ: "Contoh penerapan fungsi pembinaan lingkungan oleh remaja di rumah adalah...",
    quizOpts: ["Membuang sampah sembarangan", "Memilah sampah rumah tangga, menghemat air/energi, dan menjaga kebersihan sekitar", "Menimbun plastik sekali pakai"],
    correctIndex: 1,
    explanation: "Kebiasaan ramah lingkungan dimulai dari rumah untuk mewariskan bumi sehat bagi generasi berikut."
  },
  {
    title: "Integritas Diri, Kejujuran Akademik & Etos Berprestasi",
    category: "Pembentukan Karakter",
    focus: "Menolak plagiarisme dan kecurangan demi membangun kompetensi nyata yang dapat diandalkan.",
    key1: "Nilai kejujuran membangun kepercayaan jangka panjang di sekolah maupun dunia kerja.",
    key2: "Kegagalan jujur adalah bahan evaluasi jauh lebih berharga daripada kesuksesan curang.",
    key3: "Biasakan memberi kredit sumber saat menulis karya atau membuat konten edukasi.",
    quizQ: "Mengapa integritas akademik penting dibangun sejak masa remaja?",
    quizOpts: ["Hanya untuk mendapatkan pujian sesaat", "Membentuk karakter jujur, kompeten, dan dipercaya di dunia profesional kelak", "Agar tugas cepat selesai dengan menyalin"],
    correctIndex: 1,
    explanation: "Kompetensi sejati dan karakter jujur menjadi modal utama kesuksesan berkelanjutan."
  },
  {
    title: "Empati Lintas Budaya, Toleransi & Harmoni Sosial",
    category: "Pembentukan Karakter",
    focus: "Menghargai keberagaman suku, agama, bahasa, dan latar belakang dalam komunitas remaja Indonesia.",
    key1: "Keberagaman adalah kekuatan bangsa yang memperkaya sudut pandang kolaborasi.",
    key2: "Hindari stereotip dan generalisasi negatif saat berinteraksi di sekolah maupun ruang daring.",
    key3: "Praktikkan dialog saling menghormati ketika terjadi perbedaan pendapat.",
    quizQ: "Sikap mencerminkan karakter toleransi di komunitas GenRe adalah...",
    quizOpts: ["Hanya bekerja sama dengan teman satu asal daerah", "Menghormati perbedaan latar belakang dan berkolaborasi secara inklusif", "Memaksakan kebiasaan pribadi kepada semua orang"],
    correctIndex: 1,
    explanation: "Inklusivitas dan rasa saling menghormati memperkuat persatuan generasi muda."
  },
  {
    title: "Resiliensi Diri: Bangkit dari Kegagalan & Perubahan Hidup",
    category: "Pembentukan Karakter",
    focus: "Melatih pola pikir bertumbuh (growth mindset) saat rencana tidak berjalan sesuai harapan.",
    key1: "Kegagalan ujian atau seleksi bukanlah akhir perjalanan, melainkan umpan balik untuk strategi baru.",
    key2: "Fokus pada hal yang bisa dikendalikan: usaha harian, belajar dari mentor, dan perbaikan diri.",
    key3: "Rayakan setiap kemajuan kecil agar motivasi bertumbuh tetap terjaga.",
    quizQ: "Ciri remaja yang memiliki pola pikir bertumbuh (growth mindset) adalah...",
    quizOpts: ["Menyerah total saat menemui kesulitan pertama", "Memandang tantangan sebagai kesempatan belajar dan memperbarui strategi", "Menyalahkan lingkungan atas setiap kegagalan"],
    correctIndex: 1,
    explanation: "Growth mindset mendorong ketekunan dan adaptasi positif menghadapi tantangan."
  }
];

const BIMBING_VARIANTS = [
  { prefix: "Tahap Dasar", cover: "/src/assets/images/edukasi_keluarga_1795699835149.jpg" },
  { prefix: "Studi Kasus", cover: "/src/assets/images/hero_genre_youth_1795699832428.jpg" },
  { prefix: "Praktik Lapangan", cover: "/src/assets/images/aksi_unggul_program_1795699835340.jpg" },
  { prefix: "Pendalaman", cover: "/src/assets/images/edukasi_mental_1795699832615.jpg" },
];

const EDUKASI_VARIANTS = [
  { prefix: "Konsep Inti", cover: "/src/assets/images/edukasi_reproduksi_1795699833650.jpg" },
  { prefix: "Analisis Remaja", cover: "/src/assets/images/edukasi_mental_1795699832615.jpg" },
  { prefix: "Aplikasi Keluarga", cover: "/src/assets/images/edukasi_keluarga_1795699835149.jpg" },
  { prefix: "Aksi Karakter", cover: "/src/assets/images/hero_genre_youth_1795699832428.jpg" },
];

function buildModuleSeries(
  pillar: "bimbing" | "edukasi",
  specs: TopicBlueprint[],
  variants: { prefix: string; cover: string }[],
  targetCount: number,
  startOrderNum: number
): LearningModule[] {
  const result: LearningModule[] = [];
  for (let i = 0; i < targetCount; i++) {
    const spec = specs[i % specs.length];
    const variantIdx = Math.floor(i / specs.length);
    const variant = variants[variantIdx % variants.length];
    const orderNum = startOrderNum + i;
    const padded = String(orderNum).padStart(3, "0");
    const suffixLabel = variantIdx === 0 ? "" : ` (${variant.prefix})`;

    result.push({
      id: `${pillar}-auto-${padded}`,
      pillar,
      order: `Modul ${padded}`,
      title: `${spec.title}${suffixLabel}`,
      category: spec.category,
      subtitle: spec.focus,
      coverImage: variant.cover,
      chapters: [
        {
          id: `${pillar}-auto-${padded}-ch1`,
          title: `${variant.prefix}: ${spec.title}`,
          durationMinutes: 7 + (i % 5),
          summary: `${spec.focus} Materi disusun terstruktur agar remaja dapat memahami prinsip inti serta menerapkannya langsung dalam keseharian maupun kegiatan PIK-R.`,
          keyPoints: [spec.key1, spec.key2, spec.key3],
          reflectionPrompt: `Tuliskan satu komitmen nyata terkait "${spec.title}" yang dapat kamu praktikkan selama minggu ini.`,
        },
      ],
      quiz: [
        {
          id: `${pillar}-auto-${padded}-q1`,
          question: spec.quizQ,
          options: spec.quizOpts,
          correctIndex: spec.correctIndex,
          explanation: spec.explanation,
        },
      ],
    });
  }
  return result;
}

// 3 existing Bimbing + 37 generated = 40 Bimbing modules
export const EXTRA_BIMBING_MODULES: LearningModule[] = buildModuleSeries(
  "bimbing",
  EXTRA_BIMBING_SPECS,
  BIMBING_VARIANTS,
  37,
  4
);

// 4 existing Edukasi + 56 generated = 60 Edukasi modules (Total built-in = 100 modules)
export const EXTRA_EDUKASI_MODULES: LearningModule[] = buildModuleSeries(
  "edukasi",
  EXTRA_EDUKASI_SPECS,
  EDUKASI_VARIANTS,
  56,
  5
);
