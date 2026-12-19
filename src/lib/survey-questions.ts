export type QuestionInputType =
  | "consent_checkbox"
  | "short_text"
  | "single_choice"
  | "multiple_choice"
  | "linear_scale"
  | "paragraph";

export type MascotMood = "idle" | "thinking" | "happy" | "celebrate";

export interface SurveyQuestion {
  number: number;
  id: string;
  sectionIndex: number;
  sectionCode: string;
  sectionTitle: string;
  question: string;
  type: QuestionInputType;
  required: boolean;
  helperText?: string;
  placeholder?: string;
  options?: string[];
  allowOther?: boolean;
  maxSelect?: number;
  scaleMin?: number;
  scaleMax?: number;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
  mascotMood: MascotMood;
  mascotSpeech?: string;
}

export const CONSENT_STATEMENT =
  "Saya bersedia mengisi survei ini secara sukarela dan menyetujui data jawaban saya (secara anonim) digunakan sebagai bahan riset serta dokumentasi laporan tim PAGER.";

export const OTHER_OPTION_KEY = "__OTHER__";

export const SURVEY_SECTIONS = [
  {
    index: 0,
    code: "BAGIAN 0",
    title: "Persetujuan Riset",
    speech: "Halo! Sebelum mulai, pastikan kamu setuju datamu dipakai secara anonim untuk riset PAGER ya.",
  },
  {
    index: 1,
    code: "BAGIAN 1",
    title: "Profil Responden",
    speech: "Kenalan singkat dulu yuk! Semua identitasmu tetap anonim dan aman.",
  },
  {
    index: 2,
    code: "BAGIAN 2",
    title: "Kebiasaan Banding Harga",
    speech: "Ceritakan pengalamanmu saat membandingkan harga dan ongkir di berbagai toko online.",
  },
  {
    index: 3,
    code: "BAGIAN 3",
    title: "Agen AI & Kendali Manusia",
    speech: "Sekarang kita bahas seberapa jauh Agen AI PAGER boleh membantumu berbelanja.",
  },
  {
    index: 4,
    code: "BAGIAN 4",
    title: "Model Layanan & Harga",
    speech: "Hampir selesai! Bantu kami menentukan model layanan dan biaya yang paling masuk akal.",
  },
  {
    index: 5,
    code: "BAGIAN 5",
    title: "Minat Adopsi & Masukan",
    speech: "Dua pertanyaan terakhir! Masukanmu sangat menentukan bentuk awal aplikasi PAGER.",
  },
] as const;

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    number: 1,
    id: "consent_agreed",
    sectionIndex: 0,
    sectionCode: "BAGIAN 0",
    sectionTitle: "Persetujuan Riset",
    question: "Pernyataan Persetujuan (Anonimitas & Penggunaan Data)",
    type: "consent_checkbox",
    required: true,
    helperText: CONSENT_STATEMENT,
    mascotMood: "idle",
    mascotSpeech: "Centang persetujuan anonim dulu ya sebelum lanjut ke pertanyaan berikutnya.",
  },
  {
    number: 2,
    id: "q2_initial",
    sectionIndex: 1,
    sectionCode: "BAGIAN 1",
    sectionTitle: "Profil Responden",
    question: "Inisial atau Nama Panggilan",
    type: "short_text",
    required: true,
    helperText: "Tidak perlu nama lengkap agar privasi terjaga.",
    placeholder: "Contoh: A.R. atau panggilan singkatmu",
    mascotMood: "happy",
    mascotSpeech: "Kenalan singkat dulu! Cukup tulis inisial atau nama panggilanmu saja.",
  },
  {
    number: 3,
    id: "q3_age_range",
    sectionIndex: 1,
    sectionCode: "BAGIAN 1",
    sectionTitle: "Profil Responden",
    question: "Rentang Usia",
    type: "single_choice",
    required: true,
    options: [
      "Di bawah 18 tahun",
      "18-24 tahun",
      "25-34 tahun",
      "35-44 tahun",
      "Di atas 44 tahun",
    ],
    mascotMood: "idle",
  },
  {
    number: 4,
    id: "q4_status",
    sectionIndex: 1,
    sectionCode: "BAGIAN 1",
    sectionTitle: "Profil Responden",
    question: "Status / Aktivitas Utama Saat Ini",
    type: "single_choice",
    required: true,
    options: [
      "Pelajar / Mahasiswa",
      "Karyawan / Pekerja Profesional",
      "Pelaku UMKM / Reseller / Pemilik Usaha",
      "Ibu Rumah Tangga",
    ],
    allowOther: true,
    mascotMood: "idle",
  },
  {
    number: 5,
    id: "q5_shopping_freq",
    sectionIndex: 1,
    sectionCode: "BAGIAN 1",
    sectionTitle: "Profil Responden",
    question:
      "Dalam satu bulan terakhir, seberapa sering Anda berbelanja atau mencari barang secara online di berbagai platform (e-commerce/situs toko)?",
    type: "single_choice",
    required: true,
    options: [
      "Tidak pernah",
      "1-2 kali sebulan",
      "3-5 kali sebulan",
      "Lebih dari 5 kali sebulan",
    ],
    mascotMood: "thinking",
  },
  {
    number: 6,
    id: "q6_compare_freq",
    sectionIndex: 2,
    sectionCode: "BAGIAN 2",
    sectionTitle: "Kebiasaan Banding Harga",
    question:
      "Sebelum membeli suatu barang secara online, seberapa sering Anda membandingkan harga di lebih dari satu aplikasi/toko?",
    type: "linear_scale",
    required: true,
    scaleMin: 1,
    scaleMax: 5,
    scaleMinLabel: "Tidak pernah",
    scaleMaxLabel: "Selalu",
    mascotMood: "thinking",
    mascotSpeech: "Masuk Bagian 2! Seberapa rajin kamu ngecek harga antar marketplace?",
  },
  {
    number: 7,
    id: "q7_compare_time",
    sectionIndex: 2,
    sectionCode: "BAGIAN 2",
    sectionTitle: "Kebiasaan Banding Harga",
    question:
      "Berapa rata-rata waktu yang Anda habiskan untuk membandingkan harga, ongkos kirim, dan promo sebelum akhirnya memutuskan membeli satu barang?",
    type: "single_choice",
    required: true,
    options: [
      "Kurang dari 5 menit",
      "5-15 menit",
      "15-30 menit",
      "Lebih dari 30 menit",
    ],
    mascotMood: "thinking",
  },
  {
    number: 8,
    id: "q8_pain_points",
    sectionIndex: 2,
    sectionCode: "BAGIAN 2",
    sectionTitle: "Kebiasaan Banding Harga",
    question:
      "Apa kendala terbesar yang paling sering Anda alami saat membandingkan harga saat ini?",
    type: "multiple_choice",
    required: true,
    maxSelect: 3,
    allowOther: true,
    helperText: "Pilih maksimal 3 kendala yang paling sering Anda rasakan.",
    options: [
      "Harus bolak-balik membuka banyak aplikasi",
      "Harga tertera murah, tetapi setelah ditambah ongkir & biaya layanan justru lebih mahal",
      "Sulit menghitung kombinasi voucher/cashback terbaik secara cepat",
      "Harga sering berubah-ubah (fluktuatif)",
      "Sulit membedakan toko terpercaya dengan toko berisiko/ulasan palsu",
    ],
    mascotMood: "thinking",
    mascotSpeech: "Pilih maksimal 3 kendala yang paling bikin repot saat belanja online.",
  },
  {
    number: 9,
    id: "q9_current_tools",
    sectionIndex: 2,
    sectionCode: "BAGIAN 2",
    sectionTitle: "Kebiasaan Banding Harga",
    question:
      "Cara atau alat apa yang biasa Anda gunakan saat ini untuk membandingkan harga?",
    type: "multiple_choice",
    required: true,
    allowOther: true,
    helperText: "Anda boleh memilih lebih dari satu jawaban.",
    options: [
      "Mengecek manual satu per satu di aplikasi marketplace (Shopee, Tokopedia, TikTok Shop, dll.)",
      "Mencari lewat Google Search / Google Shopping",
      "Menggunakan ekstensi browser atau situs pembanding harga (Pricebook, iPrice, dll.)",
      "Bertanya ke grup komunitas / teman",
    ],
    mascotMood: "idle",
  },
  {
    number: 10,
    id: "q10_regret_freq",
    sectionIndex: 2,
    sectionCode: "BAGIAN 2",
    sectionTitle: "Kebiasaan Banding Harga",
    question:
      "Seberapa sering Anda merasa menyesal setelah membeli barang karena ternyata di tempat lain atau beberapa hari kemudian harganya jauh lebih murah?",
    type: "linear_scale",
    required: true,
    scaleMin: 1,
    scaleMax: 5,
    scaleMinLabel: "Tidak pernah",
    scaleMaxLabel: "Sangat sering",
    mascotMood: "thinking",
  },
  {
    number: 11,
    id: "q11_ai_tasks",
    sectionIndex: 3,
    sectionCode: "BAGIAN 3",
    sectionTitle: "Agen AI & Kendali Manusia",
    question:
      "Jika Agen AI PAGER tersedia, tugas otomatis mana yang paling membantu bagi Anda?",
    type: "multiple_choice",
    required: true,
    maxSelect: 3,
    helperText: "Pilih maksimal 3 tugas otomatis yang paling Anda butuhkan.",
    options: [
      "Membandingkan total harga bersih otomatis (termasuk ongkir, biaya admin, promo)",
      "Memantau harga produk incaran 24/7 & notifikasi saat menyentuh target anggaran",
      "Menganalisis reputasi toko & menyaring produk palsu/ulasan mencurigakan",
      "Menyiapkan keranjang belanja / alternatif produk serupa lebih hemat",
      "Melakukan pemesanan otomatis (auto-checkout) di bawah batas anggaran",
    ],
    mascotMood: "happy",
    mascotSpeech: "Sekarang masuk Bagian 3! Pilih maksimal 3 tugas Agen AI favoritmu.",
  },
  {
    number: 12,
    id: "q12_hitl_level",
    sectionIndex: 3,
    sectionCode: "BAGIAN 3",
    sectionTitle: "Agen AI & Kendali Manusia",
    question:
      "Dalam sistem yang dijalankan Agen AI, sejauh mana Anda ingin tetap memegang kendali persetujuan (human-in-the-loop)?",
    type: "single_choice",
    required: true,
    options: [
      "Agen AI hanya mencari & membandingkan, saya klik beli & bayar manual",
      "Agen AI boleh menyiapkan pesanan/terapkan voucher, wajib konfirmasi saya sebelum bayar",
      "Bersedia auto-checkout otomatis di bawah batas anggaran",
      "Tidak nyaman menggunakan Agen AI sama sekali",
    ],
    mascotMood: "thinking",
  },
  {
    number: 13,
    id: "q13_privacy_concerns",
    sectionIndex: 3,
    sectionCode: "BAGIAN 3",
    sectionTitle: "Agen AI & Kendali Manusia",
    question:
      "Jika harus menggunakan layanan seperti PAGER, apa kekhawatiran terbesar Anda terkait keamanan dan privasi data?",
    type: "multiple_choice",
    required: true,
    helperText: "Anda boleh memilih lebih dari satu kekhawatiran.",
    options: [
      "Keamanan data akun e-commerce atau metode pembayaran",
      "Riwayat belanja/preferensi pribadi dijual ke pihak ketiga",
      "Kesalahan keputusan Agen AI (salah beli/salah hitung)",
      "Rekomendasi tidak netral (dipengaruhi iklan toko)",
      "Tidak ada kekhawatiran khusus",
    ],
    mascotMood: "thinking",
  },
  {
    number: 14,
    id: "q14_trust_guarantee",
    sectionIndex: 3,
    sectionCode: "BAGIAN 3",
    sectionTitle: "Agen AI & Kendali Manusia",
    question:
      "Jika Agen AI melakukan kesalahan rekomendasi atau salah transaksi, langkah jaminan apa yang membuat Anda tetap percaya menggunakan layanan ini?",
    type: "single_choice",
    required: true,
    options: [
      "Tombol konfirmasi akhir oleh pengguna sebelum transaksi sah",
      "Transparansi sumber harga & tautan langsung ke toko asli",
      "Layanan pelanggan manusia (human support)",
      "Kebijakan perlindungan/jaminan ganti rugi atas kesalahan sistem",
    ],
    mascotMood: "idle",
  },
  {
    number: 15,
    id: "q15_business_model",
    sectionIndex: 4,
    sectionCode: "BAGIAN 4",
    sectionTitle: "Model Layanan & Harga",
    question:
      "Model layanan mana yang paling nyaman bagi Anda untuk menggunakan PAGER?",
    type: "single_choice",
    required: true,
    options: [
      "Gratis sepenuhnya (iklan/afiliasi transparan)",
      "Freemium (banding harga gratis, langganan untuk Agen AI 24/7 & alert instan)",
      "Sistem bagi hasil/komisi kecil jika berhasil menghemat uang",
      "Langganan berbayar penuh tanpa iklan",
    ],
    mascotMood: "happy",
    mascotSpeech: "Masuk Bagian 4! Tinggal sedikit lagi, bantu kami pilih model layanan paling nyaman.",
  },
  {
    number: 16,
    id: "q16_wtp_price",
    sectionIndex: 4,
    sectionCode: "BAGIAN 4",
    sectionTitle: "Model Layanan & Harga",
    question:
      "Jika PAGER terbukti bisa menghemat pengeluaran belanja Anda minimal Rp50.000-Rp100.000 per bulan, berapa biaya langganan per bulan yang menurut Anda wajar untuk fitur premium Agen AI-nya?",
    type: "single_choice",
    required: true,
    options: [
      "Rp0 (Hanya mau versi gratis)",
      "Rp10.000 - Rp19.000 / bulan",
      "Rp20.000 - Rp39.000 / bulan",
      "Rp40.000 - Rp59.000 / bulan",
      "Di atas Rp60.000 / bulan",
    ],
    mascotMood: "thinking",
  },
  {
    number: 17,
    id: "q17_monthly_spend",
    sectionIndex: 4,
    sectionCode: "BAGIAN 4",
    sectionTitle: "Model Layanan & Harga",
    question: "Berapa rata-rata nominal belanja online Anda per bulan?",
    type: "single_choice",
    required: true,
    options: [
      "Di bawah Rp250.000",
      "Rp250.000 - Rp500.000",
      "Rp500.001 - Rp1.000.000",
      "Rp1.000.001 - Rp3.000.000",
      "Di atas Rp3.000.000",
    ],
    mascotMood: "idle",
  },
  {
    number: 18,
    id: "q18_adoption_score",
    sectionIndex: 5,
    sectionCode: "BAGIAN 5",
    sectionTitle: "Minat Adopsi & Masukan",
    question:
      "Jika PAGER diluncurkan bulan depan, seberapa besar kemungkinan Anda mencobanya?",
    type: "linear_scale",
    required: true,
    scaleMin: 1,
    scaleMax: 5,
    scaleMinLabel: "Sangat tidak mungkin",
    scaleMaxLabel: "Sangat mungkin",
    mascotMood: "happy",
    mascotSpeech: "Bagian terakhir! Dua langkah lagi menuju garis finis.",
  },
  {
    number: 19,
    id: "q19_open_feedback",
    sectionIndex: 5,
    sectionCode: "BAGIAN 5",
    sectionTitle: "Minat Adopsi & Masukan",
    question:
      "Satu fitur atau hal apa yang menurut Anda wajib ada agar Anda mau rutin memakai PAGER dibanding mencari harga secara manual?",
    type: "paragraph",
    required: false,
    helperText: "Opsional. Tulis saran jujurmu atau langsung kirim survei.",
    placeholder: "Tulis fitur atau saran yang paling kamu harapkan dari PAGER...",
    mascotMood: "celebrate",
    mascotSpeech: "Pertanyaan terakhir! Saranmu akan dibaca langsung oleh tim PAGER.",
  },
];

// Questions rendered inside the /survey step-by-step wizard (Q2 through Q19; Q1 is on Landing)
export const WIZARD_QUESTIONS = SURVEY_QUESTIONS.filter((q) => q.number >= 2);

export const WTP_FREE_OPTION = "Rp0 (Hanya mau versi gratis)";
