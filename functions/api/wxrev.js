// functions/api/wxrev.js
// Validator & Decoder Berita WXREV — Berdasarkan Peraturan Kepala BMG Nomor SK.38/KT.104/KB/BMG-06 (Lampiran II)

const WMO_STATIONS_ID = {
  '96001': { name: 'Stamet Sabang (Maimun Saleh)', city: 'Sabang, Aceh' },
  '96009': { name: 'Stamet Lhokseumawe (Malikussaleh)', city: 'Aceh Utara, Aceh' },
  '96011': { name: 'Stamet Sultan Iskandar Muda', city: 'Banda Aceh, Aceh' },
  '96015': { name: 'Stamet Meulaboh (Cut Nyak Dhien)', city: 'Nagan Raya, Aceh' },
  '96035': { name: 'Stamet Kualanamu', city: 'Deli Serdang, Sumatera Utara' },
  '96043': { name: 'Stamet Sibolga (Ferdinand Lumban Tobing)', city: 'Tapanuli Tengah, Sumatera Utara' },
  '96071': { name: 'Stamet Gunung Sitoli (Binaka)', city: 'Gunungsitoli, Sumatera Utara' },
  '96091': { name: 'Stamet Kijang (Raja Haji Fisabilillah)', city: 'Tanjungpinang, Kepulauan Riau' },
  '96109': { name: 'Stamet Sultan Syarif Kasim II', city: 'Pekanbaru, Riau' },
  '96145': { name: 'Stamet Tarempa', city: 'Kepulauan Anambas, Kepulauan Riau' },
  '96147': { name: 'Stamet Ranai', city: 'Natuna, Kepulauan Riau' },
  '96163': { name: 'Stamet Minangkabau', city: 'Padang Pariaman, Sumatera Barat' },
  '96171': { name: 'Stamet Rengat (Japura)', city: 'Indragiri Hulu, Riau' },
  '96179': { name: 'Stamet Singkep (Dabo)', city: 'Lingga, Kepulauan Riau' },
  '96195': { name: 'Stamet Sultan Thaha', city: 'Jambi, Jambi' },
  '96207': { name: 'Stamet Kerinci (Depati Parbo)', city: 'Kerinci, Jambi' },
  '96221': { name: 'Stamet Sultan Mahmud Badaruddin II', city: 'Palembang, Sumatera Selatan' },
  '96237': { name: 'Stamet Pangkalpinang (Depati Amir)', city: 'Pangkalpinang, Bangka Belitung' },
  '96249': { name: 'Stamet Tanjungpandan (H.A.S. Hanandjoeddin)', city: 'Belitung, Bangka Belitung' },
  '96253': { name: 'Stamet Fatmawati Soekarno', city: 'Bengkulu, Bengkulu' },
  '96295': { name: 'Stamet Radin Inten II', city: 'Lampung Selatan, Lampung' },
  '96509': { name: 'Stamet Juwata', city: 'Tarakan, Kalimantan Utara' },
  '96525': { name: 'Stamet Tanjung Harapan', city: 'Bulungan, Kalimantan Utara' },
  '96529': { name: 'Stamet Kalimarau', city: 'Berau, Kalimantan Timur' },
  '96581': { name: 'Stamet Supadio', city: 'Kubu Raya, Kalimantan Barat' },
  '96607': { name: 'Stamet APT Pranoto / Temindung', city: 'Samarinda, Kalimantan Timur' },
  '96615': { name: 'Stamet Rahadi Oesman', city: 'Ketapang, Kalimantan Barat' },
  '96633': { name: 'Stamet Sultan Aji Muhammad Sulaiman', city: 'Balikpapan, Kalimantan Timur' },
  '96645': { name: 'Stamet Iskandar', city: 'Kotawaringin Barat, Kalimantan Tengah' },
  '96651': { name: 'Stamet H. Asan', city: 'Kotawaringin Timur, Kalimantan Tengah' },
  '96655': { name: 'Stamet Tjilik Riwut', city: 'Palangka Raya, Kalimantan Tengah' },
  '96685': { name: 'Stamet Syamsudin Noor', city: 'Banjarbaru, Kalimantan Selatan' },
  '96695': { name: 'Stamet Gusti Sjamsir Alam', city: 'Kotabaru, Kalimantan Selatan' },
  '96739': { name: 'Stamet Budiarto', city: 'Tangerang, Banten' },
  '96741': { name: 'Stamar Tanjung Priok', city: 'Jakarta Utara, DKI Jakarta' },
  '96745': { name: 'Stamet Kemayoran (Pusat BMKG)', city: 'Jakarta Pusat, DKI Jakarta' },
  '96749': { name: 'Stamet Soekarno-Hatta', city: 'Tangerang, Banten' },
  '96751': { name: 'Stamet Citeko', city: 'Bogor, Jawa Barat' },
  '96781': { name: 'Stamet / Geofisika Bandung', city: 'Bandung, Jawa Barat' },
  '96791': { name: 'Stamet Jatiwangi', city: 'Majalengka, Jawa Barat' },
  '96797': { name: 'Stamet Tegal', city: 'Tegal, Jawa Tengah' },
  '96805': { name: 'Stamet Tunggul Wulung', city: 'Cilacap, Jawa Tengah' },
  '96837': { name: 'Stamet Ahmad Yani', city: 'Semarang, Jawa Tengah' },
  '96839': { name: 'Stamar Tanjung Emas', city: 'Semarang, Jawa Tengah' },
  '96853': { name: 'Staklim Yogyakarta / Adisutjipto', city: 'Sleman, DI Yogyakarta' },
  '96933': { name: 'Stamar Perak I', city: 'Surabaya, Jawa Timur' },
  '96935': { name: 'Stamet Juanda', city: 'Sidoarjo, Jawa Timur' },
  '96947': { name: 'Staklim Karangploso', city: 'Malang, Jawa Timur' },
  '96973': { name: 'Stamet Kalianget', city: 'Sumenep, Jawa Timur' },
  '96987': { name: 'Stamet Banyuwangi', city: 'Banyuwangi, Jawa Timur' },
  '97014': { name: 'Stamet Sam Ratulangi', city: 'Manado, Sulawesi Utara' },
  '97028': { name: 'Stamet Naha', city: 'Kepulauan Sangihe, Sulawesi Utara' },
  '97048': { name: 'Stamet Djalaluddin', city: 'Gorontalo, Gorontalo' },
  '97072': { name: 'Stamet Mutiara SIS Al-Jufrie', city: 'Palu, Sulawesi Tengah' },
  '97086': { name: 'Stamet Bubung', city: 'Banggai, Sulawesi Tengah' },
  '97096': { name: 'Stamet Kasiguncu', city: 'Poso, Sulawesi Tengah' },
  '97120': { name: 'Stamet Tampa Padang', city: 'Mamuju, Sulawesi Barat' },
  '97146': { name: 'Stamet Haluoleo', city: 'Konawe Selatan, Sulawesi Tenggara' },
  '97180': { name: 'Stamet Sultan Hasanuddin', city: 'Maros, Sulawesi Selatan' },
  '97182': { name: 'Stamar Paotere', city: 'Makassar, Sulawesi Selatan' },
  '97192': { name: 'Stamet Betoambari', city: 'Baubau, Sulawesi Tenggara' },
  '97230': { name: 'Stamet I Gusti Ngurah Rai', city: 'Badung, Bali' },
  '97240': { name: 'Stamet Zainuddin Abdul Madjid', city: 'Lombok Tengah, NTB' },
  '97260': { name: 'Stamet Sultan Muhammad Kaharuddin', city: 'Sumbawa, NTB' },
  '97270': { name: 'Stamet Sultan Muhammad Salahuddin', city: 'Bima, NTB' },
  '97282': { name: 'Stamet Komodo', city: 'Manggarai Barat, NTT' },
  '97284': { name: 'Stamet Frans Sales Lega', city: 'Manggarai (Ruteng), NTT' },
  '97300': { name: 'Stamet Fransiskus Xaverius Seda', city: 'Sikka (Maumere), NTT' },
  '97310': { name: 'Stamet Gewayantana', city: 'Flores Timur (Larantuka), NTT' },
  '97320': { name: 'Stamet Mali', city: 'Alor, NTT' },
  '97340': { name: 'Stamet Umbu Mehang Kunda', city: 'Sumba Timur (Waingapu), NTT' },
  '97370': { name: 'Stamar Tenau', city: 'Kupang, NTT' },
  '97372': { name: 'Stamet El Tari', city: 'Kupang, NTT' },
  '97378': { name: 'Stamet Tardamu', city: 'Sabu Raijua, NTT' },
  '97380': { name: 'Stamet David Constantijn Saudale', city: 'Rote Ndao, NTT' },
  '97430': { name: 'Stamet Sultan Babullah', city: 'Ternate, Maluku Utara' },
  '97460': { name: 'Stamet Emalamo', city: 'Kepulauan Sula, Maluku Utara' },
  '97502': { name: 'Stamet Domine Eduard Osok', city: 'Sorong, Papua Barat Daya' },
  '97530': { name: 'Stamet Rendani', city: 'Manokwari, Papua Barat' },
  '97560': { name: 'Stamet Frans Kaisiepo', city: 'Biak Numfor, Papua' },
  '97580': { name: 'Stamet Stevanus Rumbewas', city: 'Kepulauan Yapen, Papua' },
  '97600': { name: 'Stamet Utarom', city: 'Kaimana, Papua Barat' },
  '97686': { name: 'Stamet Wamena', city: 'Jayawijaya, Papua Pegunungan' },
  '97690': { name: 'Stamet Sentani', city: 'Jayapura, Papua' },
  '97724': { name: 'Stamet Pattimura', city: 'Ambon, Maluku' },
  '97748': { name: 'Stamet Bandaneira', city: 'Maluku Tengah, Maluku' },
  '97760': { name: 'Stamet Fakfak (Torea)', city: 'Fakfak, Papua Barat' },
  '97796': { name: 'Stamet Mozes Kilangin', city: 'Mimika (Timika), Papua Tengah' },
  '97810': { name: 'Stamet Karel Sadsuitubun', city: 'Maluku Tenggara (Tual), Maluku' },
  '97876': { name: 'Stamet Tanah Merah', city: 'Boven Digoel, Papua Selatan' },
  '97900': { name: 'Stamet Mathilda Batlayeri', city: 'Kepulauan Tanimbar, Maluku' },
  '97980': { name: 'Stamet Mopah', city: 'Merauke, Papua Selatan' },
};

const BULAN_MAP = {
  '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
  '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
  '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember',
};

const GP_MAP = {
  '1': 'Pengamatan dilakukan selama 21 jam',
  '2': 'Pengamatan dilakukan selama 12 jam',
  '4': 'Pengamatan dilakukan selama 24 jam',
  '5': 'Pengamatan dilakukan selama 15 jam',
  '6': 'Pengamatan dilakukan selama 6 jam',
  '8': 'Pengamatan dilakukan selama 18 jam',
  '9': 'Pengamatan dilakukan selama 9 jam',
};

const AT_MAP = {
  '0': 'Termometer Maksimum dan Minimum',
  '1': 'Termograph',
  '2': 'Termometer (Bola Kering)',
};

const AP_MAP = {
  '0': 'Barometer Air Raksa',
  '1': 'Barograph',
  '2': 'Barometer Aneroid',
};

const AU_MAP = {
  '0': 'Psychrometer',
  '1': 'Hygrograph',
  '2': 'Termometer Bola Basah dan Bola Kering',
};

const AR_MAP = {
  '0': 'Penakar Hujan Tipe OBS',
  '1': 'Penakar Hujan Hellman / Van Dorn',
};

const WIND_DIR_8_MAP = {
  '0': 'Calm (Tenang)',
  '1': 'Timur Laut (25°–65° / NE)',
  '2': 'Timur (70°–110° / E)',
  '3': 'Tenggara (115°–155° / SE)',
  '4': 'Selatan (160°–200° / S)',
  '5': 'Barat Daya (205°–245° / SW)',
  '6': 'Barat (250°–295° / W)',
  '7': 'Barat Laut (295°–335° / NW)',
  '8': 'Utara (340°–020° / N)',
  '9': 'Berubah-ubah (Variable)',
};

class WxrevValidatorJS {
  constructor() {
    this.tokens = [];
    this.diagnostics = [];
    this.decoded = [];
    this.ctx = {
      tx: null,
      tn: null,
      ux: null,
      un: null,
    };
  }

  addDiag(idx, token, section, severity, message, suggestion) {
    this.diagnostics.push({ token_idx: idx, token, section, severity, message, suggestion });
  }

  addDecoded(section, code, meaning) {
    this.decoded.push({ section, code, meaning });
  }

  validate(rawInput) {
    const clean = (rawInput || '').trim();
    if (!clean) {
      return {
        is_valid: false,
        errors: [{
          token_idx: -1, token: '', section: 'Umum', severity: 'error',
          message: 'Teks berita WXREV masih kosong.',
          suggestion: 'Masukkan berita WXREV diawali WXREV (atau header GTS MMID..) dan diakhiri tanda =.'
        }],
        warnings: [], tokens: [], decoded: []
      };
    }

    if (!clean.endsWith('=')) {
      this.addDiag(-1, '(Akhir Berita)', 'Umum', 'error',
        'Berita WXREV tidak diakhiri dengan tanda sama dengan (=).',
        'Tambahkan karakter "=" pada kelompok terakhir berita.'
      );
    }

    const rawParts = clean.split(/\s+/);
    const rawTokens = [];
    rawParts.forEach((part, i) => {
      if (part === '=') return;
      const isLast = i === rawParts.length - 1;
      let hasEq = false;
      let p = part;
      if (p.endsWith('=')) {
        p = p.slice(0, -1);
        hasEq = true;
        if (!isLast) {
          this.addDiag(rawTokens.length, p + '=', 'Umum', 'error',
            'Tanda akhir berita (=) ditemukan di tengah berita sebelum kelompok berakhir.',
            'Pindahkan tanda "=" hanya pada akhir kelompok paling terakhir.'
          );
        }
      }
      if (p !== '') rawTokens.push({ raw: p.toUpperCase(), had_eq: hasEq });
    });

    const wxrevIdx = rawTokens.findIndex(item => item.raw === 'WXREV');
    if (wxrevIdx === -1) {
      this.addDiag(-1, '(Pengenal WXREV)', 'Identitas', 'error',
        "Kata pengenal berita 'WXREV' tidak ditemukan.",
        "Pastikan berita memuat pengenal 'WXREV' sesuai Perka BMG No. SK.38/KT.104/KB/BMG-06."
      );
    }

    let phase = wxrevIdx > 0 ? 'header' : 'wxrev';
    let headerStep = 0;
    let wxrevStep = 0;

    rawTokens.forEach((item, idx) => {
      const tok = item.raw;
      const tokObj = {
        idx,
        text: tok + (item.had_eq ? '=' : ''),
        clean: tok,
        section: phase === 'header' ? 'Header GTS' : (wxrevStep <= 2 ? 'Identitas' : 'Data WXREV'),
        status: 'valid',
        messages: []
      };

      if (phase === 'header') {
        if (tok === 'WXREV') {
          phase = 'wxrev';
          tokObj.section = 'Identitas';
          this.parseWxrevToken(idx, tok, wxrevStep++);
        } else {
          this.parseBulletinHeader(idx, tok, headerStep++);
        }
        this.tokens.push(tokObj);
        return;
      }

      tokObj.section = wxrevStep <= 2 ? 'Identitas' : 'Data WXREV';
      this.parseWxrevToken(idx, tok, wxrevStep++);
      this.tokens.push(tokObj);
    });

    // Minimal kelompok wajib SK.38/KT.104/KB/BMG-06: WXREV, MMYYGp, IIiii, aTTxTxTnTn, aPPxPxPnPn, aUUxUxUnUn, aRRRRR (7 kelompok)
    if (wxrevIdx !== -1 && wxrevStep < 7) {
      this.addDiag(-1, '', 'Data WXREV', 'error',
        `Kelompok wajib WXREV tidak lengkap (ditemukan ${wxrevStep} kelompok, minimal 7 kelompok: WXREV MMYYGp IIiii aTTxTxTnTn aPPxPxPnPn aUUxUxUnUn aRRRRR).`,
        'Lengkapi seluruh kelompok wajib sesuai Perka BMG No. SK.38/KT.104/KB/BMG-06.'
      );
    }

    this.runCrossValidation();

    const errors = [];
    const warnings = [];
    this.diagnostics.forEach(d => {
      if (d.severity === 'error') errors.push(d);
      else warnings.push(d);

      const tIdx = d.token_idx;
      if (tIdx >= 0 && this.tokens[tIdx]) {
        if (d.severity === 'error') this.tokens[tIdx].status = 'error';
        else if (this.tokens[tIdx].status !== 'error') this.tokens[tIdx].status = 'warning';
        this.tokens[tIdx].messages.push(`[${d.severity.toUpperCase()}] ${d.message}`);
      }
    });

    return {
      is_valid: errors.length === 0,
      errors,
      warnings,
      tokens: this.tokens,
      decoded: this.decoded
    };
  }

  parseBulletinHeader(idx, tok, step) {
    if (step === 0) {
      if (!/^[A-Z]{4}\d{2}$/.test(tok)) {
        this.addDiag(idx, tok, 'Header GTS', 'error',
          `Format TTAAii header buletin ('${tok}') tidak sesuai standar (contoh: MMID67).`,
          'Gunakan format 6 karakter seperti MMID67.'
        );
      } else {
        this.addDecoded('Header GTS', tok, `Designator Buletin GTS (${tok})`);
      }
    } else if (step === 1) {
      if (!/^[A-Z]{4}$/.test(tok)) {
        this.addDiag(idx, tok, 'Header GTS', 'error',
          `Indikator lokasi CCCC ('${tok}') pada header wajib 4 huruf ICAO (contoh: WATG).`,
          'Gunakan 4 huruf sandi pusat pengumpul ICAO.'
        );
      } else {
        this.addDecoded('Header GTS', tok, `Pusat Pengumpul / Lokasi ICAO (${tok})`);
      }
    } else if (step === 2) {
      if (!/^\d{6}$/.test(tok)) {
        this.addDiag(idx, tok, 'Header GTS', 'error',
          `Kelompok waktu buletin YYGGgg ('${tok}') wajib 6 digit angka (contoh: 300000).`,
          'Gunakan format 6 digit: Tanggal (01–31), Jam (00–23), Menit (00–59).'
        );
      } else {
        const yy = parseInt(tok.slice(0, 2), 10);
        const gg = parseInt(tok.slice(2, 4), 10);
        const mm = parseInt(tok.slice(4, 6), 10);
        if (yy < 1 || yy > 31 || gg > 23 || mm > 59) {
          this.addDiag(idx, tok, 'Header GTS', 'error',
            `Nilai tanggal/jam pada header YYGGgg ('${tok}') di luar rentang valid.`,
            'Perbaiki format YY (01–31), GG (00–23), gg (00–59).'
          );
        } else {
          this.addDecoded('Header GTS', tok, `Waktu Buletin GTS: Tanggal ${String(yy).padStart(2, '0')} Pukul ${String(gg).padStart(2, '0')}:${String(mm).padStart(2, '0')} UTC`);
        }
      }
    } else {
      this.addDiag(idx, tok, 'Header GTS', 'error',
        `Token tambahan '${tok}' tidak dikenali sebelum pengenal WXREV.`,
        'Header komunikasi sebelum WXREV maksimal 3 kelompok (TTAAii CCCC YYGGgg).'
      );
    }
  }

  parseWxrevToken(idx, tok, step) {
    // 0: WXREV
    if (step === 0) {
      if (tok !== 'WXREV') {
        this.addDiag(idx, tok, 'Identitas', 'error',
          `Pengenal berita harus 'WXREV', ditemukan '${tok}'.`,
          "Ubah kelompok pengenal menjadi 'WXREV'."
        );
      } else {
        this.addDecoded('Identitas WXREV', tok, 'Berita Tinjauan Cuaca Selama 24 Jam (SK.38/KT.104/KB/BMG-06)');
      }
      return;
    }

    // 1: MMYYGp (5 digit)
    if (step === 1) {
      if (!/^\d{5}$/.test(tok)) {
        this.addDiag(idx, tok, 'Identitas', 'error',
          `Kelompok MMYYGp ('${tok}') wajib 5 digit angka.`,
          'Gunakan format MM (01–12), YY (01–31), Gp (1, 2, 4, 5, 6, 8, atau 9).'
        );
        return;
      }
      const mm = tok.slice(0, 2);
      const yy = parseInt(tok.slice(2, 4), 10);
      const gp = tok[4];
      let ok = true;

      if (!BULAN_MAP[mm]) {
        ok = false;
        this.addDiag(idx, tok, 'Identitas', 'error',
          `Sandi bulan MM = '${mm}' tidak valid (harus 01–12).`,
          'Perbaiki 2 digit pertama menjadi bulan pengamatan (01–12).'
        );
      }
      if (yy < 1 || yy > 31) {
        ok = false;
        this.addDiag(idx, tok, 'Identitas', 'error',
          `Sandi tanggal YY = '${tok.slice(2, 4)}' tidak valid (harus 01–31).`,
          'Perbaiki digit ke-3 dan ke-4 menjadi tanggal pengamatan (01–31).'
        );
      }
      if (!GP_MAP[gp]) {
        ok = false;
        this.addDiag(idx, tok, 'Identitas', 'error',
          `Indikator lamanya pengamatan Gp = '${gp}' tidak valid menurut SK.38/KT.104/KB/BMG-06.`,
          'Gunakan Gp: 1 (21 jam), 2 (12 jam), 4 (24 jam), 5 (15 jam), 6 (6 jam), 8 (18 jam), atau 9 (9 jam).'
        );
      }
      if (ok) {
        this.addDecoded('Identitas WXREV', tok,
          `Bulan: ${BULAN_MAP[mm]} (${mm}) | Tanggal: ${String(yy).padStart(2, '0')} | Gp=${gp} (${GP_MAP[gp]})`
        );
      }
      return;
    }

    // Semua kelompok data stasiun wajib 5 karakter
    if (tok.length !== 5) {
      this.addDiag(idx, tok, step === 2 ? 'Identitas' : 'Data WXREV', 'error',
        `Panjang kelompok '${tok}' adalah ${tok.length} karakter (wajib tepat 5 karakter).`,
        'Periksa kembali apakah ada digit yang kurang, berlebih, atau kurang spasi.'
      );
      return;
    }

    // 2: IIiii (5 digit)
    if (step === 2) {
      if (!/^\d{5}$/.test(tok)) {
        this.addDiag(idx, tok, 'Identitas', 'error',
          `Nomor indeks stasiun IIiii ('${tok}') wajib 5 digit angka.`,
          'Masukkan 5 digit nomor indeks stasiun WMO (contoh: 97284).'
        );
        return;
      }
      const stInfo = WMO_STATIONS_ID[tok] || null;
      if (stInfo) {
        this.addDecoded('Identitas WXREV', tok, `Indeks Stasiun WMO ${tok}: ${stInfo.name} (${stInfo.city})`);
      } else {
        this.addDecoded('Identitas WXREV', tok, `Indeks Stasiun WMO: ${tok}`);
      }
      return;
    }

    // 3: aTTxTxTnTn
    if (step === 3) {
      if (!/^[0-2/](\d{2}|\/\/)(\d{2}|\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Data WXREV', 'error',
          `Format kelompok suhu aTTxTxTnTn ('${tok}') tidak valid menurut SK.38/KT.104/KB/BMG-06.`,
          'Gunakan aT (0=Termometer Maks/Min, 1=Termograph, 2=Termometer) + TxTx (2 digit °C penuh) + TnTn (2 digit °C penuh).'
        );
        return;
      }
      const aT = tok[0], txStr = tok.slice(1, 3), tnStr = tok.slice(3, 5);
      if (txStr !== '//') this.ctx.tx = parseInt(txStr, 10);
      if (tnStr !== '//') this.ctx.tn = parseInt(tnStr, 10);
      this.addDecoded('Data WXREV (Suhu)', tok,
        `Alat (aT=${aT}): ${AT_MAP[aT] || 'Tidak diamati'} | Suhu Maksimum (TxTx): ${txStr === '//' ? '-' : txStr + ' °C'} | Suhu Minimum (TnTn): ${tnStr === '//' ? '-' : tnStr + ' °C'}`
      );
      return;
    }

    // 4: aPPxPxPnPn
    if (step === 4) {
      if (!/^[0-2/](\d{2}|\/\/)(\d{2}|\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Data WXREV', 'error',
          `Format kelompok tekanan aPPxPxPnPn ('${tok}') tidak valid menurut SK.38/KT.104/KB/BMG-06.`,
          'Gunakan aP (0=Barometer Air Raksa, 1=Barograph, 2=Barometer Aneroid) + PxPx (2 digit akhir mb penuh) + PnPn (2 digit akhir mb penuh).'
        );
        return;
      }
      const aP = tok[0], pxStr = tok.slice(1, 3), pnStr = tok.slice(3, 5);
      this.addDecoded('Data WXREV (Tekanan)', tok,
        `Alat (aP=${aP}): ${AP_MAP[aP] || 'Tidak diamati'} | Tekanan Maksimum (PxPx): ${pxStr === '//' ? '-' : pxStr + ' mb/hPa (2 digit akhir)'} | Tekanan Minimum (PnPn): ${pnStr === '//' ? '-' : pnStr + ' mb/hPa (2 digit akhir)'}`
      );
      return;
    }

    // 5: aUUxUxUnUn
    if (step === 5) {
      if (!/^[0-2/](\d{2}|\/\/)(\d{2}|\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Data WXREV', 'error',
          `Format kelompok kelembapan aUUxUxUnUn ('${tok}') tidak valid menurut SK.38/KT.104/KB/BMG-06.`,
          'Gunakan aU (0=Psychrometer, 1=Hygrograph, 2=Termometer Bola Basah & Kering) + UxUx (% penuh, 100%=00) + UnUn (% penuh).'
        );
        return;
      }
      const aU = tok[0], uxStr = tok.slice(1, 3), unStr = tok.slice(3, 5);
      const uxVal = uxStr === '//' ? null : (uxStr === '00' ? 100 : parseInt(uxStr, 10));
      const unVal = unStr === '//' ? null : parseInt(unStr, 10);
      this.ctx.ux = uxVal;
      this.ctx.un = unVal;
      this.addDecoded('Data WXREV (Kelembapan)', tok,
        `Alat (aU=${aU}): ${AU_MAP[aU] || 'Tidak diamati'} | RH Maksimum (UxUx): ${uxVal === null ? '-' : uxVal + '%'} | RH Minimum (UnUn): ${unVal === null ? '-' : unVal + '%'}`
      );
      return;
    }

    // 6: aRRRRR
    if (step === 6) {
      if (!/^[01/](\d{4}|\/\/\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Data WXREV', 'error',
          `Format kelompok curah hujan aRRRRR ('${tok}') tidak valid menurut SK.38/KT.104/KB/BMG-06.`,
          'Gunakan aR (0=Penakar Hujan OBS, 1=Hellman/Van Dorn) + RRRR (4 digit hujan 24 jam dalam persepuluhan mm, 9999=tidak terukur).'
        );
        return;
      }
      const aR = tok[0], rStr = tok.slice(1, 5);
      let rDesc = 'Tidak diamati';
      if (rStr === '9999') rDesc = 'Tidak terukur / Trace (9999)';
      else if (rStr !== '////') rDesc = `${(parseInt(rStr, 10) / 10.0).toFixed(1)} mm`;

      this.addDecoded('Data WXREV (Hujan)', tok,
        `Alat (aR=${aR}): ${AR_MAP[aR] || 'Tidak diamati'} | Curah Hujan 24 Jam (RRRR): ${rDesc}`
      );
      return;
    }

    // 7+: (rDrDDfmfm) — Kelompok Angin Terbanyak & Kecepatan Maksimum (Opsional, dapat diulang jika arah terbanyak Calm)
    if (!/^(\d{2}|\/\/)[0-9/](\d{2}|\/\/)$/.test(tok)) {
      this.addDiag(idx, tok, 'Data WXREV', 'error',
        `Format kelompok angin rDrDDfmfm ('${tok}') tidak valid menurut SK.38/KT.104/KB/BMG-06.`,
        'Gunakan rDrD (2 digit % frekuensi arah terbanyak) + D (arah angin 0–9) + fmfm (2 digit kecepatan angin maksimum dalam knot).'
      );
      return;
    }
    const rd = tok.slice(0, 2), d = tok[2], fm = tok.slice(3, 5);
    this.addDecoded('Data WXREV (Angin)', tok,
      `Frekuensi Arah Terbanyak (rDrD): ${rd === '//' ? '-' : rd + '%'} | Arah Angin (D=${d}): ${WIND_DIR_8_MAP[d] || '-'} | Kecepatan Maksimum (fmfm): ${fm === '//' ? '-' : parseInt(fm, 10) + ' knot'}`
    );
  }

  runCrossValidation() {
    if (this.ctx.tx !== null && this.ctx.tn !== null && this.ctx.tn > this.ctx.tx) {
      this.addDiag(-1, 'aTTxTxTnTn', 'Lintas Parameter', 'error',
        `Suhu minimum TnTn (${this.ctx.tn}°C) lebih besar dari suhu maksimum TxTx (${this.ctx.tx}°C).`,
        'Periksa kembali urutan TxTx (suhu maksimum) dan TnTn (suhu minimum).'
      );
    }

    if (this.ctx.ux !== null && this.ctx.un !== null && this.ctx.un > this.ctx.ux) {
      this.addDiag(-1, 'aUUxUxUnUn', 'Lintas Parameter', 'error',
        `Kelembapan minimum UnUn (${this.ctx.un}%) lebih besar dari kelembapan maksimum UxUx (${this.ctx.ux}%).`,
        'Periksa kembali urutan UxUx (RH maksimum) dan UnUn (RH minimum).'
      );
    }
  }
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const rawText = String(body.wxrev_text || '');
    const validator = new WxrevValidatorJS();
    const result = validator.validate(rawText);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Gagal memproses berita WXREV di server.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}