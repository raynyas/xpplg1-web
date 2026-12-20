const CLASS_DATA = {
    meta: {
        className: "X PPLG 1",
        major: "Pengembangan Perangkat Lunak dan Gim",
        school: "SMK",
        year: "2026/2027",
        version: "1.9.0",
        updated: "2026-12-20",
        adminDefaultPass: "123456",
        instagram: "larastikaa_07",
        changelog: [ {
            version: "1.1.0",
            date: "2026-12-20",
            items: [ "Perilisan ke vercel untuk menjadi website publik.", "Menghubungkan ke database.", "Mengoptimisasi website." ]
        }, {
            version: "1.0.0",
            date: "2026-12-19",
            items: [ "Perilisan awal (Beta Test Version).", "Mode gelap/terang tersimpan di perangkat." ]
        }, {
            version: "0.9.0",
            date: "2026-12-10",
            items: [ "Uji coba navigasi hash dan layout mobile-first.", "Rekap absensi 3 bulan dan mutasi kas." ]
        } ]
    },
    announcements: [ {
        id: "ann-1",
        title: "Class Meeting 2026: daftar tim futsal & voli",
        body: "Pendaftaran tim futsal dan voli kelas dibuka sampai Jumat ini. Minimal 5 orang per tim, tulis nama dan nomor absen di grup kelas. Yang belum kebagian tim, boleh ikut jadi supporter resmi X PPLG 1.",
        author: "Ketua Kelas",
        daysAgo: 1,
        pinned: true,
        active: true
    }, {
        id: "ann-2",
        title: "Pengingat kas Desember",
        body: "Pembayaran kas dan iuran bisa disetorkan ke bendahara kelas. Nominal iuran diatur di dashboard admin, dan status lunas bisa dicek di menu Keuangan Kelas.",
        author: "Bendahara",
        daysAgo: 3,
        pinned: false,
        active: true
    }, {
        id: "ann-3",
        title: "Piket bergeser selama pekan ujian",
        body: "Selama pekan ujian, jadwal piket sore ditiadakan dan diganti bersih-bersih bersama pada hari Jumat. Jadwal normal kembali setelah ujian selesai.",
        author: "Seksi Kebersihan",
        daysAgo: 21,
        pinned: false,
        active: false
    } ],
    uniforms: {
        0: "(libur)",
        1: "Putih Abu",
        2: "Putih Abu + Olahraga",
        3: "Putih Abu",
        4: "Putih Abu + Olahraga",
        5: "Pramuka",
        6: "(libur)"
    },
    schedule: {
        1: [ {
            start: "06:30",
            end: "07:10",
            subject: "Upacara Bendera",
            teacher: "",
            room: "Lapangan",
            kind: "ceremony"
        }, {
            start: "07:10",
            end: "09:10",
            subject: "Projek IPAS",
            teacher: "Srina Afriani, S.Pd.",
            room: "R. X PPLG 1"
        }, {
            start: "09:10",
            end: "09:25",
            subject: "Istirahat 1",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "09:25",
            end: "10:45",
            subject: "Bahasa Indonesia",
            teacher: "Eva Yuliani, S.Pd.",
            room: "R. X PPLG 1"
        }, {
            start: "11:25",
            end: "12:30",
            subject: "Istirahat 2 / Ishoma",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "12:30",
            end: "13:50",
            subject: "Bahasa Inggris",
            teacher: "Pipty Pitriawati, S.Pd.",
            room: "R. X PPLG 1"
        }, {
            start: "13:50",
            end: "15:50",
            subject: "PABP",
            teacher: "M. Hoerudin, S.Pd.I.",
            room: "R. X PPLG 1"
        } ],
        2: [ {
            start: "06:30",
            end: "07:10",
            subject: "Selasa Segar (Senam)",
            teacher: "",
            room: "Lapangan",
            kind: "ceremony"
        }, {
            start: "07:10",
            end: "08:30",
            subject: "Sejarah",
            teacher: "Drs. Suherman",
            room: "R. X PPLG 1"
        }, {
            start: "08:30",
            end: "09:10",
            subject: "Bahasa Indonesia",
            teacher: "",
            room: "R. X PPLG 1"
        }, {
            start: "09:10",
            end: "09:25",
            subject: "Istirahat 1",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "09:25",
            end: "10:05",
            subject: "Bahasa Indonesia",
            teacher: "Asti Purnamasari, M.Pd.",
            room: "R. X PPLG 1"
        }, {
            start: "10:05",
            end: "11:25",
            subject: "Seni Budaya",
            teacher: "",
            room: "R. X PPLG 1"
        }, {
            start: "11:25",
            end: "12:30",
            subject: "Istirahat 2 / Ishoma",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "12:30",
            end: "13:50",
            subject: "Bahasa Inggris",
            teacher: "Pipty Pitriawati, S.Pd.",
            room: "R. X PPLG 1"
        }, {
            start: "13:50",
            end: "15:50",
            subject: "Projek IPAS",
            teacher: "Srina Afriani, S.Pd.",
            room: "R. X PPLG 1"
        } ],
        3: [ {
            start: "06:30",
            end: "07:10",
            subject: "Cahaya Rabu (Literasi)",
            teacher: "",
            room: "R. X PPLG 1",
            kind: "ceremony"
        }, {
            start: "07:10",
            end: "09:10",
            subject: "Informatika",
            teacher: "Emis Hendrawati, M.Kom.",
            room: "Lab Komputer"
        }, {
            start: "09:10",
            end: "09:25",
            subject: "Istirahat 1",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "09:25",
            end: "10:05",
            subject: "Informatika",
            teacher: "Emis Hendrawati, M.Kom.",
            room: "Lab Komputer"
        }, {
            start: "10:05",
            end: "11:25",
            subject: "PKn",
            teacher: "Ginanjar Prapta M., S.Pd.",
            room: "R. X PPLG 1"
        }, {
            start: "11:25",
            end: "12:30",
            subject: "Istirahat 2 / Ishoma",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "12:30",
            end: "14:30",
            subject: "Daspro PPLG",
            teacher: "Fajar M. Sukmawijaya, M.Kom.",
            room: "Lab RPL"
        }, {
            start: "14:30",
            end: "15:10",
            subject: "BK",
            teacher: "",
            room: "R. X PPLG 1"
        } ],
        4: [ {
            start: "06:30",
            end: "07:10",
            subject: "Kamis Alami (Ekologi)",
            teacher: "",
            room: "Lingkungan sekolah",
            kind: "ceremony"
        }, {
            start: "07:10",
            end: "09:10",
            subject: "PJOK",
            teacher: "Nur Yusep Mubarok, S.Pd.",
            room: "Lapangan"
        }, {
            start: "09:10",
            end: "09:25",
            subject: "Istirahat 1",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "09:25",
            end: "11:25",
            subject: "Daspro PPLG",
            teacher: "A. Luddìe Tri S., S.T.",
            room: "Lab RPL"
        }, {
            start: "11:25",
            end: "12:30",
            subject: "Istirahat 2 / Ishoma",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "12:30",
            end: "13:50",
            subject: "Daspro PPLG",
            teacher: "Ginanjar Alif Efendi, S.Pd.",
            room: "Lab RPL"
        }, {
            start: "13:50",
            end: "14:30",
            subject: "Matematika",
            teacher: "",
            room: "R. X PPLG 1"
        }, {
            start: "14:30",
            end: "15:50",
            subject: "KKA",
            teacher: "Sarah Siti Sumaerah, S.T.",
            room: "Lab Komputer"
        } ],
        5: [ {
            start: "06:30",
            end: "07:10",
            subject: "Kerohanian",
            teacher: "",
            room: "R. X PPLG 1",
            kind: "ceremony"
        }, {
            start: "07:10",
            end: "09:10",
            subject: "Daspro PPLG",
            teacher: "Yayat Ruhiyat, S.ST.",
            room: "Lab RPL"
        }, {
            start: "09:10",
            end: "09:25",
            subject: "Istirahat 1",
            teacher: "",
            room: "",
            kind: "break"
        }, {
            start: "09:25",
            end: "10:45",
            subject: "Daspro PPLG",
            teacher: "Ginanjar Alif Efendi, S.Pd.",
            room: "Lab RPL"
        }, {
            start: "10:45",
            end: "11:25",
            subject: "Matematika",
            teacher: "",
            room: "R. X PPLG 1"
        } ]
    },
    piket: {
        1: {
            area: "Ruang kelas & MBG",
            students: [ "s34", "s04", "s06", "s01", "s22", "s28", "s24" ]
        },
        2: {
            area: "Ruang kelas & MBG",
            students: [ "s25", "s31", "s07", "s05", "s11", "s33" ]
        },
        3: {
            area: "Ruang kelas & MBG",
            students: [ "s32", "s27", "s30", "s21", "s10", "s18", "s14" ]
        },
        4: {
            area: "Ruang kelas & MBG",
            students: [ "s29", "s02", "s20", "s17", "s15", "s12", "s09" ]
        },
        5: {
            area: "Ruang kelas & MBG",
            students: [ "s08", "s19", "s23", "s26", "s13", "s03" ]
        }
    },
    piketNotes: [ "Tugas piket: membersihkan kelas, mengambil MBG, merapikan meja & peralatan, mengembalikan MBG.", "Yang tidak piket dikenakan denda Rp10.000 atau membersihkan WC.", "Uang denda dibagikan kepada yang sudah piket hari itu.", "Piket sesuai jadwal hari masing-masing." ],
    classRules: [ "Tidak boleh makan saat jam pelajaran.", "Tidak boleh ke WC lebih dari 5 menit.", "Tidak boleh tidur di kelas saat jam pelajaran.", "Tidak boleh membuang sampah di kelas atau kolong meja.", "Tidak boleh bermain HP saat jam pelajaran.", "Alat kebersihan harus dijaga dengan baik.", "Yang tidak piket dikenakan denda Rp10.000 atau membersihkan WC. Uang denda dibagikan kepada yang sudah piket hari itu." ],
    tasks: [ {
        id: "t1",
        mapel: "Dasar-Dasar PPLG",
        title: "Mini project: landing page portfolio",
        desc: "Buat landing page profil diri dengan HTML + CSS murni (JS ringan boleh). Wajib ada: hero berisi nama dan inisial, bagian skill, 2 kartu project, serta tampilan rapi di lebar 390px. Kumpulkan link repo GitHub dan screenshot halaman.",
        dueInDays: 2,
        attachment: {
            label: "Brief project (Drive kelas)",
            url: "https://example.com/brief-landing-page"
        }
    }, {
        id: "t2",
        mapel: "Matematika",
        title: "Latihan barisan & deret (20 soal)",
        desc: "Kerjakan halaman 84 sampai 86 buku paket. Tulis langkah pengerjaan, bukan hanya jawaban akhir. Kalau ada yang bingung, tanyakan di grup kelas sebelum jam pelajaran berikutnya.",
        dueInDays: 1,
        attachment: {
            label: "Lembar soal tambahan (PDF)",
            url: "https://example.com/soal-barisan-deret"
        }
    }, {
        id: "t3",
        mapel: "Bahasa Indonesia",
        title: 'Analisis cerpen "Robohnya Surau Kami"',
        desc: "Tentukan unsur intrinsik (tema, tokoh, latar, alur, amanat), lalu tulis satu paragraf analisis minimal 150 kata. Boleh diketik, kumpulkan dalam format PDF.",
        dueInDays: 0,
        attachment: {
            label: "Teks cerpen (PDF)",
            url: "https://example.com/cerpen-surau-kami"
        }
    }, {
        id: "t4",
        mapel: "Bahasa Inggris",
        title: "Presentation: My Favorite Tech",
        desc: "Kelompok 3 orang, durasi 7 menit. Pilih satu teknologi (framework, aplikasi, atau perangkat) lalu jelaskan: apa itu, kenapa kamu suka, dan demo singkat. Slide maksimal 8 halaman.",
        dueInDays: 4,
        attachment: {
            label: "Rubrik penilaian",
            url: "https://example.com/rubrik-presentasi"
        }
    }, {
        id: "t5",
        mapel: "Projek IPAS",
        title: "Rangkuman: energi terbarukan",
        desc: "Rangkum materi bab 4 dalam 1 halaman A4 tulisan tangan. Sebutkan 3 sumber energi terbarukan beserta kelebihan dan kekurangannya.",
        dueInDays: -1,
        attachment: null
    }, {
        id: "t6",
        mapel: "Informatika / KKA",
        title: "Poster digital safety",
        desc: "Desain poster 1080x1350 bertema keamanan digital untuk remaja. Pilih satu topik: password, phishing, atau jejak digital. Simpan sebagai PNG dan unggah ke Drive kelas.",
        dueInDays: 7,
        attachment: {
            label: "Kumpulkan di Drive kelas",
            url: "https://example.com/drive-kelas"
        }
    } ],
    structure: {
        waliKelas: {
            name: "Ginanjar Alif Efendi, S.Pd.",
            role: "Wali Kelas",
            detail: "Wali Kelas X PPLG 1"
        },
        inti: [ {
            role: "Ketua Kelas",
            studentId: "s05"
        }, {
            role: "Wakil Ketua",
            studentId: "s34"
        }, {
            role: "Sekretaris",
            studentId: "s02"
        }, {
            role: "Sekretaris",
            studentId: "s04"
        }, {
            role: "Bendahara",
            studentId: "s14"
        }, {
            role: "Bendahara",
            studentId: "s22"
        } ],
        seksi: [ {
            role: "Seksi Keamanan",
            studentId: "s12"
        }, {
            role: "Seksi Keamanan",
            studentId: "s26"
        }, {
            role: "Seksi Kerohanian",
            studentId: "s24"
        }, {
            role: "Seksi Kerohanian",
            studentId: "s17"
        }, {
            role: "Seksi Peralatan",
            studentId: "s31"
        }, {
            role: "Seksi Peralatan",
            studentId: "s11"
        }, {
            role: "Seksi Kebersihan",
            studentId: "s18"
        }, {
            role: "Seksi Kebersihan",
            studentId: "s03"
        }, {
            role: "Seksi Olahraga",
            studentId: "s30"
        }, {
            role: "Seksi Olahraga",
            studentId: "s09"
        }, {
            role: "Seksi Pendidikan",
            studentId: "s08"
        }, {
            role: "Seksi Pendidikan",
            studentId: "s10"
        } ]
    },
    students: [ {
        id: "s01",
        absen: 1,
        name: "Abimanyu Khairuman Hidayatullah",
        nick: "Abimanyu",
        gender: "L"
    }, {
        id: "s02",
        absen: 2,
        name: "Ainun Naymah",
        nick: "Ainun",
        gender: "P"
    }, {
        id: "s03",
        absen: 3,
        name: "Akmal Maulana Azzikri",
        nick: "Akmal",
        gender: "L"
    }, {
        id: "s04",
        absen: 4,
        name: "Anissa Nurlidia Beru Gt",
        nick: "Anisa",
        gender: "P"
    }, {
        id: "s05",
        absen: 5,
        name: "Aria Madhila Helmi",
        nick: "Aria",
        gender: "L"
    }, {
        id: "s06",
        absen: 6,
        name: "Dzaki Raihan Insan Kamil",
        nick: "Dzaki",
        gender: "L"
    }, {
        id: "s07",
        absen: 7,
        name: "Dzikrias Putra Syaeka Pratama",
        nick: "Dzikrias",
        gender: "L"
    }, {
        id: "s08",
        absen: 8,
        name: "Ersy Novianti Istanto",
        nick: "Ersy",
        gender: "P"
    }, {
        id: "s09",
        absen: 9,
        name: "Fajri Muhamad Rizki",
        nick: "Fajri",
        gender: "L"
    }, {
        id: "s10",
        absen: 10,
        name: "Fitria Ginanjar",
        nick: "Fitria",
        gender: "P"
    }, {
        id: "s11",
        absen: 11,
        name: "Ghifary Ahnaf Setiawan",
        nick: "Ghifary",
        gender: "L"
    }, {
        id: "s12",
        absen: 12,
        name: "Irham Alief Noerdiansyah",
        nick: "Irham",
        gender: "L"
    }, {
        id: "s13",
        absen: 13,
        name: "Kayla Putri Isnaini Hidayat",
        nick: "Kayla",
        gender: "P"
    }, {
        id: "s14",
        absen: 14,
        name: "Keysha Putri Agusman",
        nick: "Keysha",
        gender: "P"
    }, {
        id: "s15",
        absen: 15,
        name: "M. Rafli Prastya",
        nick: "Rafli",
        gender: "L"
    }, {
        id: "s16",
        absen: 16,
        name: "M. Benjamin Wirayakusumah",
        nick: "Benjamin",
        gender: "L"
    }, {
        id: "s17",
        absen: 17,
        name: "Moch. Faidzal Akbar",
        nick: "Faidzal",
        gender: "L"
    }, {
        id: "s18",
        absen: 18,
        name: "Muhammad Khoerulsani",
        nick: "Khoerulsani",
        gender: "L"
    }, {
        id: "s19",
        absen: 19,
        name: "Muhammad Al Rizal Zaelani",
        nick: "Rizal",
        gender: "L"
    }, {
        id: "s20",
        absen: 20,
        name: "Muhammad Al Sulthon Mumtaz Ramdani",
        nick: "Al Sulthon",
        gender: "L"
    }, {
        id: "s21",
        absen: 21,
        name: "Muhammad Nadhif Aqil",
        nick: "Nadhif",
        gender: "L"
    }, {
        id: "s22",
        absen: 22,
        name: "Muhammad Rizky Mabsut Jubaedi",
        nick: "Rizky",
        gender: "L"
    }, {
        id: "s23",
        absen: 23,
        name: "Muhammad Zulfan Khairul Ikhwan",
        nick: "Zulfan",
        gender: "L"
    }, {
        id: "s24",
        absen: 24,
        name: "Munna Rama Alifkhan",
        nick: "Munna",
        gender: "L"
    }, {
        id: "s25",
        absen: 25,
        name: "Nava Nur Anggraena",
        nick: "Nava",
        gender: "P"
    }, {
        id: "s26",
        absen: 26,
        name: "Qiano Adnur Putra Pratama",
        nick: "Qiano",
        gender: "L"
    }, {
        id: "s27",
        absen: 27,
        name: "Raditya Ahmad Fachrizal",
        nick: "Raditya",
        gender: "L"
    }, {
        id: "s28",
        absen: 28,
        name: "Rafka Muhamad Aslam",
        nick: "Rafka",
        gender: "L"
    }, {
        id: "s29",
        absen: 29,
        name: "Radinka Nurramadianti Danarto",
        nick: "Radinka",
        gender: "P"
    }, {
        id: "s30",
        absen: 30,
        name: "Satria Putra Tanjung Sanjaya",
        nick: "Satria",
        gender: "L"
    }, {
        id: "s31",
        absen: 31,
        name: "Sayidah Eka Pertiwi",
        nick: "Pertiwi",
        gender: "P"
    }, {
        id: "s32",
        absen: 32,
        name: "Wanda Franawa",
        nick: "Wanda",
        gender: "P"
    }, {
        id: "s33",
        absen: 33,
        name: "Wildan Adhwa Yulis Setiawan",
        nick: "Wildan",
        gender: "L"
    }, {
        id: "s34",
        absen: 34,
        name: "Zahra Tusyifa Nurjannati",
        nick: "Zahra",
        gender: "P"
    } ],
    attendance: {
        months: [ "2026-10", "2026-11", "2026-12" ],
        records: []
    },
    kas: {
        duesPerMonth: 0,
        poeIbuDaily: 1e3,
        initialBalance: 0,
        payments: {
            "2026-10": {
                paid: []
            },
            "2026-11": {
                paid: []
            },
            "2026-12": {
                paid: []
            }
        },
        mutations: []
    },
    gallery: {
        albums: [ "Kelas", "Praktik", "Kegiatan" ],
        items: [ {
            id: "g1",
            title: "Pertama kali masuk Lab RPL",
            album: "Praktik",
            date: "2026-07-20",
            tone: 1,
            desc: "Hari pertama praktik di Lab RPL 1. Masih bingung install editor, sekarang sudah bisa bikin landing page."
        }, {
            id: "g2",
            title: "Foto bareng wali kelas",
            album: "Kelas",
            date: "2026-08-14",
            tone: 2,
            desc: "Sesi foto setelah perayaan ulang tahun kelas. Bu Ginanjar ikut berdiri paling depan."
        }, {
            id: "g3",
            title: "Mading perdana X PPLG 1",
            album: "Kelas",
            date: "2026-08-28",
            tone: 3,
            desc: "Mading pertama: profil anggota, jadwal piket, dan pojok menfess versi kertas."
        }, {
            id: "g4",
            title: "Demo Day mini project",
            album: "Praktik",
            date: "2026-09-18",
            tone: 4,
            desc: "Setiap kelompok mempresentasikan mini project pertama. Banyak bug, tapi semuanya jalan."
        }, {
            id: "g5",
            title: "Class meeting futsal",
            album: "Kegiatan",
            date: "2026-10-24",
            tone: 2,
            desc: "Tim futsal kelas masuk semifinal. Supporter paling ramai, tentu saja kita."
        }, {
            id: "g6",
            title: "Buka bersama",
            album: "Kegiatan",
            date: "2026-11-07",
            tone: 1,
            desc: "Buka bersama di kelas setelah kegiatan sekolah. Menu utamanya ayam geprek pesanan massal."
        }, {
            id: "g7",
            title: "Debugging bareng",
            album: "Praktik",
            date: "2026-11-19",
            tone: 3,
            desc: "Sesi belajar bareng sebelum ujian. Satu laptop, empat kepala, satu error yang sama."
        }, {
            id: "g8",
            title: "Kunjungan industri",
            album: "Kegiatan",
            date: "2026-12-02",
            tone: 4,
            desc: "Kunjungan ke kantor startup di kota. Banyak yang pulang dengan tekad baru."
        }, {
            id: "g9",
            title: "Dekorasi kelas akhir semester",
            album: "Kelas",
            date: "2026-12-16",
            tone: 2,
            desc: "Kelas dirapikan dan didekorasi menjelang akhir semester. Kerja bakti yang paling seru."
        } ]
    },
    materials: [],
    menfess: [ {
        id: "mfs-1",
        text: "Menurutku kelas kita butuh sesi belajar bareng sebelum PTS. Yang setuju angkat tangan.",
        hoursAgo: 26
    }, {
        id: "mfs-2",
        text: "Makasih yang kemarin udah bantu jelasin barisan dan deret. Akhirnya ngerti.",
        hoursAgo: 49
    }, {
        id: "mfs-3",
        text: "Saran buat mading: tempel progress mini project tiap kelompok biar saling tahu.",
        hoursAgo: 73
    } ]
};

window.CLASS_DATA = CLASS_DATA;