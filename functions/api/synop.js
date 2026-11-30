// functions/api/synop.js
// Validator & Decoder Berita SYNOP — Murni berdasarkan WMO Manual on Codes (FM-12) & Standar ME-48 BMKG

const WMO_STATIONS_ID = {
  // --- SUMATERA (960xx - 962xx) ---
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

  // --- KALIMANTAN (965xx - 966xx) ---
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

  // --- JAWA (967xx - 969xx) ---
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

  // --- SULAWESI (970xx - 971xx) ---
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

  // --- BALI & NUSA TENGGARA (972xx - 973xx) ---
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

  // --- MALUKU & PAPUA (974xx - 979xx) ---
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

const IW_MAP = {
  '0': 'Kecepatan angin diestimasi dalam meter per detik (m/s)',
  '1': 'Kecepatan angin diukur anemometer dalam meter per detik (m/s)',
  '3': 'Kecepatan angin diestimasi dalam knot (kt)',
  '4': 'Kecepatan angin diukur anemometer dalam knot (kt)',
};

const IR_MAP = {
  '0': 'Kelompok curah hujan (6RRRtR) dilaporkan di Seksi 1 dan Seksi 3',
  '1': 'Kelompok curah hujan (6RRRtR) hanya dilaporkan di Seksi 1',
  '2': 'Kelompok curah hujan (6RRRtR) hanya dilaporkan di Seksi 3',
  '3': 'Tidak ada curah hujan (6RRRtR tidak dilaporkan)',
  '4': 'Curah hujan tidak diamati (6RRRtR tidak dilaporkan)',
};

const IX_MAP = {
  '1': 'Stasiun berawak — Kelompok cuaca (7wwW1W2) dilaporkan',
  '2': 'Stasiun berawak — Tidak ada cuaca signifikan (7wwW1W2 dihilangkan)',
  '3': 'Stasiun berawak — Cuaca tidak diamati (7wwW1W2 dihilangkan)',
  '4': 'Stasiun otomatis — Kelompok cuaca (7wwW1W2) dilaporkan',
  '5': 'Stasiun otomatis — Tidak ada cuaca signifikan (7wwW1W2 dihilangkan)',
  '6': 'Stasiun otomatis — Cuaca tidak diamati (7wwW1W2 dihilangkan)',
  '7': 'Stasiun otomatis — Kelompok cuaca (7wwW1W2) menggunakan tabel sandi khusus (wawa)',
};

const H_MAP = {
  '0': '0 – 49 m (< 100 ft)',
  '1': '50 – 99 m (100 – 300 ft)',
  '2': '100 – 199 m (300 – 600 ft)',
  '3': '200 – 299 m (600 – 900 ft)',
  '4': '300 – 599 m (1.000 – 1.900 ft)',
  '5': '600 – 999 m (2.000 – 3.200 ft)',
  '6': '1.000 – 1.499 m (3.300 – 4.900 ft)',
  '7': '1.500 – 1.999 m (5.000 – 6.500 ft)',
  '8': '2.000 – 2.499 m (6.600 – 8.200 ft)',
  '9': '≥ 2.500 m atau tidak ada awan rendah/menengah',
  '/': 'Tinggi dasar awan tidak diketahui / tertutup kabut',
};

const N_MAP = {
  '0': '0/8 okta (Langit cerah / Clear)',
  '1': '1/8 okta',
  '2': '2/8 okta',
  '3': '3/8 okta',
  '4': '4/8 okta',
  '5': '5/8 okta',
  '6': '6/8 okta',
  '7': '7/8 okta',
  '8': '8/8 okta (Tertutup penuh / Overcast)',
  '9': 'Langit terhalang kabut, asap tebal, atau fenomena lain (Obscured)',
  '/': 'Tutupan awan tidak dapat diamati',
};

const A_MAP = {
  '0': 'Naik, kemudian turun; tekanan sekarang sama atau lebih tinggi dari 3 jam lalu',
  '1': 'Naik, kemudian tetap; atau naik lalu naik lebih lambat',
  '2': 'Naik terus secara teratur atau tidak teratur',
  '3': 'Turun atau tetap, kemudian naik; atau naik lalu naik lebih cepat',
  '4': 'Tetap (Steady); tekanan sama seperti 3 jam lalu',
  '5': 'Turun, kemudian naik; tekanan sekarang sama atau lebih rendah dari 3 jam lalu',
  '6': 'Turun, kemudian tetap; atau turun lalu turun lebih lambat',
  '7': 'Turun terus secara teratur atau tidak teratur',
  '8': 'Tetap atau naik, kemudian turun; atau turun lalu turun lebih cepat',
};

const TR_MAP = {
  '1': '6 jam sebelum waktu pengamatan',
  '2': '12 jam sebelum waktu pengamatan',
  '3': '18 jam sebelum waktu pengamatan',
  '4': '24 jam sebelum waktu pengamatan',
  '5': '1 jam sebelum waktu pengamatan',
  '6': '2 jam sebelum waktu pengamatan',
  '7': '3 jam sebelum waktu pengamatan',
  '8': '9 jam sebelum waktu pengamatan',
  '9': '15 jam sebelum waktu pengamatan',
  '/': 'Periode waktu tidak ditentukan',
};

const W1W2_MAP = {
  '0': 'Awan menutupi ≤ 1/2 langit sepanjang periode',
  '1': 'Awan menutupi > 1/2 langit pada sebagian periode dan ≤ 1/2 pada bagian lain',
  '2': 'Awan menutupi > 1/2 langit sepanjang periode',
  '3': 'Badai pasir, badai debu, atau salju bertiup',
  '4': 'Kabut (fog), kabut es, atau kekaburan tebal (thick haze)',
  '5': 'Gerimis (Drizzle)',
  '6': 'Hujan (Rain)',
  '7': 'Salju, atau hujan bercampur salju',
  '8': 'Hujan lokal / curah hujan tiba-tiba (Shower(s))',
  '9': 'Badai guntur (Thunderstorm) dengan atau tanpa presipitasi',
  '/': 'Cuaca lampau tidak diketahui',
};

const CL_MAP = {
  '0': 'Tidak ada awan rendah (CL)',
  '1': 'Cumulus humilis atau Cumulus fractus (bukan cuaca buruk)',
  '2': 'Cumulus mediocris atau Cumulus congestus',
  '3': 'Cumulonimbus calvus (tanpa landasan/anvil)',
  '4': 'Stratocumulus cumulogenitus (terbentuk dari penyebaran Cumulus)',
  '5': 'Stratocumulus selain cumulogenitus',
  '6': 'Stratus nebulosus atau Stratus fractus (bukan cuaca buruk)',
  '7': 'Stratus fractus atau Cumulus fractus cuaca buruk (pannus)',
  '8': 'Cumulus dan Stratocumulus pada ketinggian berbeda',
  '9': 'Cumulonimbus capillatus (puncak berserabut/anvil) disertai guntur/hujan',
  '/': 'Awan rendah tidak terlihat karena gelap, kabut, atau fenomena lain',
};

const CM_MAP = {
  '0': 'Tidak ada awan menengah (CM)',
  '1': 'Altostratus translucidus (tipis, matahari/bulan tampak samar)',
  '2': 'Altostratus opacus atau Nimbostratus',
  '3': 'Altocumulus translucidus pada satu lapisan',
  '4': 'Bercak Altocumulus translucidus yang terus berubah bentuk (lenticularis)',
  '5': 'Altocumulus translucidus dalam pita-pita yang meluas menutupi langit',
  '6': 'Altocumulus cumulogenitus (dari penyebaran puncak Cumulus/Cb)',
  '7': 'Altocumulus berlapis ganda atau tebal (opacus)',
  '8': 'Altocumulus castellanus atau floccus (berbentuk menara/gumpalan)',
  '9': 'Altocumulus langit kacau (chaotic sky) pada beberapa ketinggian',
  '/': 'Awan menengah tidak terlihat karena tertutup awan rendah atau kabut',
};

const CH_MAP = {
  '0': 'Tidak ada awan tinggi (CH)',
  '1': 'Cirrus fibratus atau Cirrus uncinus (tidak meluas)',
  '2': 'Cirrus spissatus padat atau berbentuk berkas/menara',
  '3': 'Cirrus spissatus cumulonimbogenitus (sisa landasan Cb)',
  '4': 'Cirrus uncinus atau fibratus yang meluas dan menebal',
  '5': 'Cirrus dan Cirrostratus meluas hingga < 45° di atas cakrawala',
  '6': 'Cirrus dan Cirrostratus meluas hingga > 45° di atas cakrawala (belum penuh)',
  '7': 'Cirrostratus menutupi seluruh langit',
  '8': 'Cirrostratus tidak meluas dan tidak menutupi seluruh langit',
  '9': 'Cirrocumulus mendominasi awan tinggi',
  '/': 'Awan tinggi tidak terlihat karena tertutup lapisan awan di bawahnya',
};

const CLOUD_GENUS_MAP = {
  '0': 'Cirrus (Ci)', '1': 'Cirrocumulus (Cc)', '2': 'Cirrostratus (Cs)',
  '3': 'Altocumulus (Ac)', '4': 'Altostratus (As)', '5': 'Nimbostratus (Ns)',
  '6': 'Stratocumulus (Sc)', '7': 'Stratus (St)', '8': 'Cumulus (Cu)',
  '9': 'Cumulonimbus (Cb)', '/': 'Jenis awan tidak teridentifikasi',
};

const DIR_8_MAP = {
  '0': 'Diam / Tidak ada pergerakan', '1': 'Timur Laut (NE)', '2': 'Timur (E)',
  '3': 'Tenggara (SE)', '4': 'Selatan (S)', '5': 'Barat Daya (SW)',
  '6': 'Barat (W)', '7': 'Barat Laut (NW)', '8': 'Utara (N)',
  '9': 'Semua arah / tidak menentu', '/': 'Tidak ada awan / tidak diamati',
};

const DV_MAP = {
  '0': 'Stasiun darat/pesisir diam (tidak bergerak)',
  '1': 'Bergerak ke Timur Laut (NE)', '2': 'Bergerak ke Timur (E)',
  '3': 'Bergerak ke Tenggara (SE)', '4': 'Bergerak ke Selatan (S)',
  '5': 'Bergerak ke Barat Daya (SW)', '6': 'Bergerak ke Barat (W)',
  '7': 'Bergerak ke Barat Laut (NW)', '8': 'Bergerak ke Utara (N)',
  '9': 'Arah pergerakan tidak diketahui', '/': 'Tidak dilaporkan',
};

const WW_MAP = {
  '00': 'Perkembangan awan tidak diamati/tidak berubah',
  '01': 'Awan umumnya berkurang atau menghilang dalam 1 jam terakhir',
  '02': 'Keadaan langit umumnya tidak berubah dalam 1 jam terakhir',
  '03': 'Awan umumnya terbentuk atau berkembang dalam 1 jam terakhir',
  '04': 'Jarak pandang berkurang karena asap (kebakaran hutan/industri)',
  '05': 'Kekaburan kering (Haze)',
  '06': 'Debu melayang di udara secara luas',
  '07': 'Debu atau pasir terangkat angin di sekitar stasiun',
  '08': 'Pusaran debu/pasir (Dust devil) di sekitar stasiun',
  '09': 'Badai debu/pasir terlihat di kejauhan',
  '10': 'Kabut tipis / halimun (Mist) dengan jarak pandang ≥ 1000 m',
  '11': 'Bercak-bercak kabut dangkal < 2 m di darat',
  '12': 'Kabut dangkal merata < 2 m di darat',
  '13': 'Kilat terlihat, tidak terdengar guntur',
  '14': 'Presipitasi terlihat di kejauhan, tidak mencapai permukaan (Virga)',
  '15': 'Presipitasi mencapai permukaan di kejauhan (> 5 km)',
  '16': 'Presipitasi mencapai permukaan di dekat stasiun (< 5 km)',
  '17': 'Badai guntur (Thunderstorm), tanpa presipitasi di stasiun',
  '18': 'Angin kencang mendadak (Squalls)',
  '19': 'Awan corong (Funnel cloud / tornado / waterspout)',
  '20': 'Gerimis berhenti dalam 1 jam terakhir',
  '21': 'Hujan berhenti dalam 1 jam terakhir',
  '22': 'Salju berhenti dalam 1 jam terakhir',
  '23': 'Hujan dan salju berhenti dalam 1 jam terakhir',
  '24': 'Gerimis/hujan membeku berhenti dalam 1 jam terakhir',
  '25': 'Hujan lokal (Shower) berhenti dalam 1 jam terakhir',
  '26': 'Hujan salju lokal berhenti dalam 1 jam terakhir',
  '27': 'Hujan es (Hail) berhenti dalam 1 jam terakhir',
  '28': 'Kabut (Fog) menghilang dalam 1 jam terakhir',
  '29': 'Badai guntur (Thunderstorm) berakhir dalam 1 jam terakhir',
  '40': 'Kabut di kejauhan pada saat pengamatan',
  '41': 'Kabut dalam bercak-bercak (Patches)',
  '42': 'Kabut, langit terlihat, menipis',
  '43': 'Kabut, langit tertutup, menipis',
  '44': 'Kabut, langit terlihat, tidak berubah',
  '45': 'Kabut, langit tertutup, tidak berubah',
  '46': 'Kabut, langit terlihat, menebal',
  '47': 'Kabut, langit tertutup, menebal',
  '50': 'Gerimis terputus-putus, ringan',
  '51': 'Gerimis terus-menerus, ringan',
  '52': 'Gerimis terputus-putus, sedang',
  '53': 'Gerimis terus-menerus, sedang',
  '54': 'Gerimis terputus-putus, lebat',
  '55': 'Gerimis terus-menerus, lebat',
  '58': 'Gerimis dan hujan ringan',
  '59': 'Gerimis dan hujan sedang atau lebat',
  '60': 'Hujan terputus-putus, ringan',
  '61': 'Hujan terus-menerus, ringan',
  '62': 'Hujan terputus-menerus, sedang',
  '63': 'Hujan terus-menerus, sedang',
  '64': 'Hujan terputus-menerus, lebat',
  '65': 'Hujan terus-menerus, lebat',
  '80': 'Hujan lokal (Rain shower) ringan',
  '81': 'Hujan lokal (Rain shower) sedang atau lebat',
  '82': 'Hujan lokal (Rain shower) sangat lebat',
  '91': 'Hujan ringan saat pengamatan, badai guntur 1 jam terakhir',
  '92': 'Hujan sedang/lebat saat pengamatan, badai guntur 1 jam terakhir',
  '95': 'Badai guntur ringan/sedang tanpa hujan es, dengan hujan',
  '96': 'Badai guntur ringan/sedang disertai hujan es',
  '97': 'Badai guntur berat tanpa hujan es, dengan hujan',
  '99': 'Badai guntur berat disertai hujan es',
};

function getVisibilityMeters(vv) {
  if (vv === '//' || !/^\d{2}$/.test(vv)) return null;
  const v = parseInt(vv, 10);
  if (v === 0) return 50.0;
  if (v >= 1 && v <= 50) return v * 100.0;
  if (v >= 56 && v <= 80) return (v - 50) * 1000.0;
  if (v >= 81 && v <= 88) return (30 + (v - 80) * 5) * 1000.0;
  if (v === 89) return 75000.0;
  const special = {
    '90': 25, '91': 50, '92': 200, '93': 500, '94': 1000,
    '95': 2000, '96': 4000, '97': 10000, '98': 20000, '99': 50000,
  };
  return special[vv] ?? null;
}

function decodeVisibility(vv) {
  if (vv === '//') return 'Jarak pandang tidak diamati';
  const v = parseInt(vv, 10);
  if (v === 0) return '< 0.1 km (< 100 m)';
  if (v >= 1 && v <= 50) return `${(v * 0.1).toFixed(1)} km (${v * 100} m)`;
  if (v >= 56 && v <= 80) return `${v - 50} km`;
  if (v >= 81 && v <= 88) return `${30 + (v - 80) * 5} km`;
  if (v === 89) return '> 70 km';
  const special = {
    '90': '< 0.05 km (< 50 m)', '91': '0.05 km (50 m)', '92': '0.2 km (200 m)',
    '93': '0.5 km (500 m)', '94': '1 km (1.000 m)', '95': '2 km',
    '96': '4 km', '97': '10 km', '98': '20 km', '99': '≥ 50 km',
  };
  return special[vv] ?? 'Kode tidak valid (51–55 dicadangkan)';
}

function decodeRainfall(rrr) {
  if (rrr === '///') return 'Tidak terukur / tidak dilaporkan';
  const val = parseInt(rrr, 10);
  if (val === 0) return '0.0 mm (Tidak ada hujan)';
  if (val >= 1 && val <= 988) return `${val} mm`;
  if (val === 989) return '≥ 989 mm';
  if (val === 990) return 'Trace / Tidak Terukur (< 0.05 mm)';
  if (val >= 991 && val <= 999) return `${((val - 990) * 0.1).toFixed(1)} mm`;
  return 'Tidak valid';
}

function decodeWaveHeight(hh) {
  if (hh === '//') return 'Tidak diamati';
  const val = parseInt(hh, 10);
  return `${(val * 0.5).toFixed(1)} m (${val} setengah meter)`;
}

function getCloudLayerMeters(hs) {
  if (hs === '//' || !/^\d{2}$/.test(hs)) return null;
  const v = parseInt(hs, 10);
  if (v === 0) return 15;
  if (v >= 1 && v <= 50) return v * 30;
  if (v >= 56 && v <= 80) return (v - 50) * 300;
  if (v >= 81 && v <= 88) return 9000 + (v - 80) * 1500;
  if (v === 89) return 22000;
  return null;
}

function decodeCloudLayerHeight(hs) {
  if (hs === '//') return 'Tidak diketahui';
  const v = parseInt(hs, 10);
  if (v === 0) return '< 30 m (< 100 ft)';
  if (v >= 1 && v <= 50) return `${v * 30} m (${v * 100} ft)`;
  if (v >= 56 && v <= 80) return `${(v - 50) * 300} m (${(v - 50) * 1000} ft)`;
  if (v >= 81 && v <= 88) return `${9000 + (v - 80) * 1500} m`;
  if (v === 89) return '> 21.000 m';
  return 'Kode tidak valid (51–55 dicadangkan)';
}

class SynopValidatorJS {
  constructor() {
    this.tokens = [];
    this.diagnostics = [];
    this.decoded = [];
    this.ctx = {
      hdr_tt: null, hdr_yy: null, hdr_gg: null,
      yy: null, gg: null, iw: null, wmo: null,
      iR: null, ix: null, h: null, vv: null,
      N: null, ff: null, temp: null, dewpoint: null,
      qfe: null, qff: null, ww: null,
      sec1_has_6: false, sec1_has_7: false, sec1_has_8: false,
      sec3_has_6: false, sec3_has_8: false,
      sec3_has_1: false, sec3_has_2: false, sec3_has_7: false,
      sec3_5_types: {}, expect_5F24: false, sec3_cloud_layers: []
    };
  }

  addDiag(idx, token, section, severity, message, suggestion) {
    this.diagnostics.push({ token_idx: idx, token, section, severity, message, suggestion });
  }

  addDecoded(section, code, meaning) {
    this.decoded.push({ section, code, meaning });
  }

  parseSignedTenths(tok) {
    const sign = tok[1] === '1' ? -1 : 1;
    return sign * (parseInt(tok.slice(2, 5), 10) / 10.0);
  }

  parsePressureTenths(tok) {
    const raw = parseInt(tok.slice(1, 5), 10) / 10.0;
    return raw < 500.0 ? 1000.0 + raw : raw;
  }

  checkOrder(idx, tok, secName, state, currentOrder, allowRepeat = false) {
    if (currentOrder < state.lastOrder || (!allowRepeat && currentOrder === state.lastOrder)) {
      this.addDiag(idx, tok, secName, 'error',
        `Urutan kelompok '${tok}' tidak sesuai standar sekuensial ${secName} (WMO FM-12).`,
        'Susun kelompok secara berurutan dari angka pengenal terkecil ke terbesar.'
      );
    }
    state.lastOrder = currentOrder;
  }

  validate(rawInput) {
    const clean = (rawInput || '').trim();
    if (!clean) {
      return {
        is_valid: false,
        errors: [{
          token_idx: -1, token: '', section: 'Umum', severity: 'error',
          message: 'Teks berita SYNOP masih kosong.',
          suggestion: 'Masukkan berita SYNOP diawali AAXX (atau header buletin SMID/SIID) dan diakhiri tanda =.'
        }],
        warnings: [], tokens: [], decoded: []
      };
    }

    // Aturan WMO FM-12: Berita SYNOP wajib diakhiri karakter '='
    if (!clean.endsWith('=')) {
      this.addDiag(-1, '(Akhir Berita)', 'Umum', 'error',
        'Berita SYNOP tidak diakhiri dengan tanda sama dengan (=) sesuai aturan WMO FM-12.',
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

    const aaxxIdx = rawTokens.findIndex(item => item.raw === 'AAXX');
    let section = aaxxIdx > 0 ? -1 : 0;
    let headerStep = 0;
    let sec0Step = 0;
    const sec1State = { mandatoryStep: 0, lastOrder: 0 };
    let sec2Started = false;
    const sec3State = { lastOrder: 0 };

    rawTokens.forEach((item, idx) => {
      const tok = item.raw;
      const tokObj = {
        idx,
        text: tok + (item.had_eq ? '=' : ''),
        clean: tok,
        section: section === -1 ? 'Header GTS' : `Seksi ${section}`,
        status: 'valid',
        messages: []
      };

      if (section === -1) {
        if (tok === 'AAXX') {
          section = 0;
          tokObj.section = 'Seksi 0';
          this.parseSection0(idx, tok, sec0Step++);
        } else {
          this.parseBulletinHeader(idx, tok, headerStep++);
        }
        this.tokens.push(tokObj);
        return;
      }

      if (section >= 1 && /^222[0-9/]$/.test(tok) && tok.length === 4) {
        this.addDiag(idx, tok, 'Seksi 2', 'error',
          `Kelompok pengenal Seksi 2 '${tok}' hanya 4 karakter.`,
          'Kelompok 222Dvvs wajib 5 karakter (contoh: 22200).'
        );
        section = 2;
        tokObj.section = 'Seksi 2';
        this.tokens.push(tokObj);
        return;
      }

      if (section >= 1 && tok.length === 5 && tok.startsWith('222') && !sec2Started) {
        if (section > 2) {
          this.addDiag(idx, tok, 'Seksi 2', 'error',
            `Urutan seksi salah: Seksi 2 (222Dvvs) muncul setelah Seksi ${section}.`,
            'Urutan seksi wajib WMO FM-12: Seksi 0 -> Seksi 1 -> Seksi 2 (222) -> Seksi 3 (333) -> Seksi 4 (444) -> Seksi 5 (555).'
          );
        }
        section = 2;
        sec2Started = true;
        tokObj.section = 'Seksi 2';
        this.validateSec2Header(idx, tok);
        this.tokens.push(tokObj);
        return;
      }

      if (section >= 1 && tok === '333') {
        if (section > 3) {
          this.addDiag(idx, tok, 'Seksi 3', 'error',
            `Urutan seksi salah: Seksi 3 (333) muncul setelah Seksi ${section}.`,
            'Letakkan Seksi 3 sebelum Seksi 4 atau Seksi 5.'
          );
        }
        section = 3;
        tokObj.section = 'Seksi 3';
        this.addDecoded('Seksi 3 (333)', tok, 'Pengenal Seksi 3 (Data Regional WMO Region V / Formulir ME-48 BMKG)');
        this.tokens.push(tokObj);
        return;
      }

      if (section >= 1 && tok === '444') {
        if (section > 4) {
          this.addDiag(idx, tok, 'Seksi 4', 'error',
            'Urutan seksi salah: Seksi 4 (444) muncul setelah Seksi 5.',
            'Letakkan Seksi 4 sebelum Seksi 5.'
          );
        }
        section = 4;
        tokObj.section = 'Seksi 4';
        this.addDecoded('Seksi 4 (444)', tok, 'Pengenal Seksi 4 (Awan di Bawah Ketinggian Stasiun)');
        this.tokens.push(tokObj);
        return;
      }

      if (section >= 1 && tok === '555') {
        section = 5;
        tokObj.section = 'Seksi 5';
        this.addDecoded('Seksi 5 (555)', tok, 'Pengenal Seksi 5 (Data Nasional Internal ME-48 BMKG)');
        this.tokens.push(tokObj);
        return;
      }

      if (section === 0) {
        tokObj.section = 'Seksi 0';
        this.parseSection0(idx, tok, sec0Step++);
        if (sec0Step >= 3) section = 1;
      } else if (section === 1) {
        tokObj.section = 'Seksi 1';
        this.parseSection1(idx, tok, sec1State);
      } else if (section === 2) {
        tokObj.section = 'Seksi 2';
        this.parseSection2(idx, tok);
      } else if (section === 3) {
        tokObj.section = 'Seksi 3';
        this.parseSection3(idx, tok, sec3State);
      } else if (section === 4) {
        tokObj.section = 'Seksi 4';
        this.parseSection4(idx, tok);
      } else if (section === 5) {
        tokObj.section = 'Seksi 5';
        this.parseSection5(idx, tok);
      }

      this.tokens.push(tokObj);
    });

    if (sec0Step < 3) {
      this.addDiag(-1, '', 'Seksi 0', 'error',
        'Seksi 0 tidak lengkap. Wajib memuat 3 kelompok sesuai WMO FM-12: AAXX YYGGiw IIiii.',
        'Lengkapi identitas berita di awal laporan (contoh: AAXX 28004 97370).'
      );
    } else if (sec1State.mandatoryStep < 2) {
      this.addDiag(-1, '', 'Seksi 1', 'error',
        'Kelompok wajib Seksi 1 tidak lengkap (wajib iRixhVV diikuti Nddff).',
        'Pastikan kelompok iRixhVV dan Nddff hadir setelah IIiii.'
      );
    }

    this.runCrossGroupValidation();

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
      if (!/^S[IMN][A-Z]{2}\d{2}$/.test(tok)) {
        this.addDiag(idx, tok, 'Header GTS', 'error',
          `Format TTAAii header buletin ('${tok}') tidak sesuai standar WMO-386 (contoh: SMID53 atau SIID53).`,
          'Gunakan format 6 karakter: SM (utama), SI (intermediet), atau SN (non-standar) + kode negara + 2 digit.'
        );
      } else {
        this.ctx.hdr_tt = tok.slice(0, 2);
        const typeLabel = tok.startsWith('SM') ? 'Utama (00/06/12/18 UTC)' : (tok.startsWith('SI') ? 'Intermediet (03/09/15/21 UTC)' : 'Non-Standar');
        this.addDecoded('Header GTS', tok, `Designator Buletin WMO (${tok} — Laporan Sinoptik ${typeLabel})`);
      }
    } else if (step === 1) {
      if (!/^[A-Z]{4}$/.test(tok)) {
        this.addDiag(idx, tok, 'Header GTS', 'error',
          `Indikator lokasi CCCC ('${tok}') pada header buletin wajib 4 huruf ICAO (contoh: WATT / WATG).`,
          'Gunakan 4 huruf sandi pusat pengumpul ICAO.'
        );
      } else {
        this.addDecoded('Header GTS', tok, `Pusat Pengumpul / Lokasi ICAO (${tok})`);
      }
    } else if (step === 2) {
      if (!/^\d{6}$/.test(tok)) {
        this.addDiag(idx, tok, 'Header GTS', 'error',
          `Kelompok waktu buletin YYGGgg ('${tok}') wajib 6 digit angka (contoh: 280000).`,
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
          this.ctx.hdr_yy = yy;
          this.ctx.hdr_gg = gg;
          this.addDecoded('Header GTS', tok, `Waktu Buletin GTS: Tanggal ${String(yy).padStart(2, '0')} Pukul ${String(gg).padStart(2, '0')}:${String(mm).padStart(2, '0')} UTC`);
        }
      }
    } else {
      this.addDiag(idx, tok, 'Header GTS', 'error',
        `Token tambahan '${tok}' tidak dikenali sebelum pengenal AAXX.`,
        'Header komunikasi GTS sebelum AAXX maksimal 3 kelompok (TTAAii CCCC YYGGgg).'
      );
    }
  }

  parseSection0(idx, tok, step) {
    if (step === 0) {
      if (tok !== 'AAXX') {
        this.addDiag(idx, tok, 'Seksi 0', 'error',
          `Pengenal berita pertama harus 'AAXX', ditemukan '${tok}'.`,
          "Ubah kelompok pertama menjadi 'AAXX' untuk laporan sinoptik darat (FM-12)."
        );
      } else {
        this.addDecoded('Seksi 0 (Identitas)', tok, 'Laporan Sinoptik Stasiun Permukaan Darat (WMO FM-12 SYNOP)');
      }
    } else if (step === 1) {
      if (!/^\d{5}$/.test(tok)) {
        this.addDiag(idx, tok, 'Seksi 0', 'error',
          `Kelompok waktu YYGGiw ('${tok}') harus terdiri dari 5 digit angka.`,
          'Gunakan format 5 digit: YY (01–31), GG (00–23), iw (0, 1, 3, atau 4).'
        );
        return;
      }
      const yy = parseInt(tok.slice(0, 2), 10);
      const gg = parseInt(tok.slice(2, 4), 10);
      const iw = tok[4];
      this.ctx.yy = yy;
      this.ctx.gg = gg;
      this.ctx.iw = iw;

      let ok = true;
      if (yy < 1 || yy > 31) {
        ok = false;
        this.addDiag(idx, tok, 'Seksi 0', 'error',
          `Tanggal UTC (YY = ${tok.slice(0, 2)}) di luar rentang valid 01–31.`,
          'Perbaiki 2 digit pertama menjadi tanggal pengamatan UTC (01–31).'
        );
      }
      if (gg < 0 || gg > 23) {
        ok = false;
        this.addDiag(idx, tok, 'Seksi 0', 'error',
          `Jam pengamatan UTC (GG = ${tok.slice(2, 4)}) di luar rentang valid 00–23.`,
          'Perbaiki digit ke-3 dan ke-4 menjadi jam pengamatan UTC (00–23).'
        );
      }
      if (!IW_MAP[iw]) {
        ok = false;
        this.addDiag(idx, tok, 'Seksi 0', 'error',
          `Indikator satuan angin iw = '${iw}' tidak valid menurut Tabel WMO 1855.`,
          'Gunakan iw = 0 atau 1 (m/s), atau iw = 3 atau 4 (knot).'
        );
      }
      if (ok) {
        this.addDecoded('Seksi 0 (Identitas)', tok,
          `Tanggal UTC: ${String(yy).padStart(2, '0')} | Jam Sinoptik: ${String(gg).padStart(2, '0')}:00 UTC | iw=${iw} (${IW_MAP[iw]})`
        );
      }
    } else if (step === 2) {
      if (!/^\d{5}$/.test(tok)) {
        this.addDiag(idx, tok, 'Seksi 0', 'error',
          `Nomor indeks stasiun IIiii ('${tok}') wajib 5 digit angka.`,
          'Masukkan 5 digit nomor indeks stasiun WMO.'
        );
        return;
      }
      const ii = tok.slice(0, 2);
      this.ctx.wmo = tok;
      const stInfo = WMO_STATIONS_ID[tok] || null;

      if (stInfo) {
        this.addDecoded('Seksi 0 (Identitas)', tok, `Indeks WMO ${tok}: ${stInfo.name} (${stInfo.city})`);
      } else {
        const noteRegion = (ii === '96' || ii === '97') ? 'Blok WMO Indonesia (Region V)' : `Blok WMO ${ii}`;
        this.addDecoded('Seksi 0 (Identitas)', tok, `Indeks Stasiun WMO: ${tok} (${noteRegion})`);
      }
    }
  }

  parseSection1(idx, tok, state) {
    if (tok.length !== 5) {
      this.addDiag(idx, tok, 'Seksi 1', 'error',
        `Panjang kelompok '${tok}' adalah ${tok.length} karakter (wajib tepat 5 karakter sesuai aturan WMO FM-12).`,
        'Periksa kembali apakah ada digit yang kurang, berlebih, atau kurang spasi pemisah.'
      );
      return;
    }

    if (state.mandatoryStep === 0) {
      state.mandatoryStep = 1;
      if (!/^[0-4][1-7][0-9/]([0-9]{2}|\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Seksi 1', 'error',
          `Format kelompok wajib iRixhVV ('${tok}') tidak valid menurut Tabel WMO 1819, 1860, 1600, 4377.`,
          'iR (0–4), ix (1–7), h (0–9 atau /), VV (00–50, 56–89, 90–99, atau //).'
        );
        return;
      }
      const iR = tok[0], ix = tok[1], h = tok[2], vv = tok.slice(3, 5);
      if (vv !== '//' && parseInt(vv, 10) >= 51 && parseInt(vv, 10) <= 55) {
        this.addDiag(idx, tok, 'Seksi 1', 'error',
          `Kode jarak pandang VV = '${vv}' tidak digunakan dalam Tabel WMO 4377 (51–55 dicadangkan).`,
          'Gunakan 50 untuk 5.0 km atau 56 untuk 6 km.'
        );
      }
      this.ctx.iR = iR; this.ctx.ix = ix; this.ctx.h = h; this.ctx.vv = vv;
      this.addDecoded('Seksi 1 (Utama)', tok,
        `iR=${iR} (${IR_MAP[iR]}) | ix=${ix} (${IX_MAP[ix]}) | Tinggi Dasar Awan (h): ${H_MAP[h]} | Jarak Pandang (VV): ${decodeVisibility(vv)}`
      );
      return;
    }

    if (state.mandatoryStep === 1) {
      state.mandatoryStep = 2;
      if (!/^[0-9/]([0-9]{2}|\/\/)([0-9]{2}|\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Seksi 1', 'error',
          `Format kelompok wajib Nddff ('${tok}') tidak valid.`,
          'N (0–9 atau /), dd (00–36 atau 99), ff (00–99).'
        );
        return;
      }
      const N = tok[0], dd = tok.slice(1, 3), ff = tok.slice(3, 5);
      this.ctx.N = N; this.ctx.ff = ff;

      if (dd !== '//') {
        const ddInt = parseInt(dd, 10);
        if (ddInt > 36 && ddInt !== 99) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Arah angin dd = '${dd}' tidak valid menurut Tabel WMO 0877 (harus 00, 01–36, atau 99).`,
            'Gunakan 00 untuk calm, 01–36 untuk 10°–360°, atau 99 jika arah berubah-ubah.'
          );
        }
        if (ddInt === 0 && ff !== '00' && ff !== '//') {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Aturan WMO Reg. 12.2.2.3.2: Arah angin dd = 00 (Calm), tetapi kecepatan ff = '${ff}' tidak 00.`,
            'Jika angin tenang (calm), tulis 0000; jika bertiup dari Utara (360°), tulis dd = 36.'
          );
        }
        if (ddInt >= 1 && ddInt <= 36 && ff === '00') {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Aturan WMO Reg. 12.2.2.3.2: Kecepatan angin ff = 00 (Calm), tetapi arah angin dd = '${dd}' bukan 00.`,
            'Jika kecepatan 00, arah angin wajib 00.'
          );
        }
      }

      const unit = ['3', '4'].includes(this.ctx.iw) ? 'knot' : 'm/s';
      const ddText = dd === '//' ? 'Tidak diamati' : (dd === '00' ? 'Calm (00°)' : (dd === '99' ? 'Berubah-ubah (Variable)' : `${parseInt(dd, 10) * 10}°`));
      const ffText = ff === '//' ? 'Tidak diamati' : (ff === '99' ? `≥ 99 ${unit} (lihat kelompok 00fff)` : `${parseInt(ff, 10)} ${unit}`);
      this.addDecoded('Seksi 1 (Utama)', tok, `Tutupan Awan Total (N): ${N_MAP[N]} | Arah Angin: ${ddText} | Kecepatan: ${ffText}`);
      return;
    }

    const prefix = tok[0];
    const unit = ['3', '4'].includes(this.ctx.iw) ? 'knot' : 'm/s';

    if (tok.startsWith('00')) {
      if (this.ctx.ff !== '99') {
        this.addDiag(idx, tok, 'Seksi 1', 'error',
          `Aturan WMO Reg. 12.2.2.3.3: Kelompok '00fff' (${tok}) hanya dilaporkan jika ff pada Nddff bernilai 99.`,
          `Hapus kelompok ${tok} jika kecepatan angin di bawah 99 ${unit}.`
        );
      }
      if (!/^00\d{3}$/.test(tok)) {
        this.addDiag(idx, tok, 'Seksi 1', 'error',
          `Format kelompok 00fff ('${tok}') tidak valid (harus 00 diikuti 3 digit angka).`,
          'Contoh kecepatan 105 knot: 00105.'
        );
      } else {
        this.addDecoded('Seksi 1 (Utama)', tok, `Kecepatan Angin Aktual Ekstrem: ${parseInt(tok.slice(2, 5), 10)} ${unit}`);
      }
      this.checkOrder(idx, tok, 'Seksi 1', state, 1);
      return;
    }

    switch (prefix) {
      case '1':
        this.checkOrder(idx, tok, 'Seksi 1', state, 2);
        if (!/^1[01]\d{3}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Suhu Udara 1snTTT ('${tok}') tidak valid.`,
            'Gunakan 1 + sn (0=positif/nol, 1=negatif) + 3 digit persepuluhan °C.'
          );
        } else {
          const val = this.parseSignedTenths(tok);
          this.ctx.temp = val;
          this.addDecoded('Seksi 1 (Utama)', tok, `Suhu Udara Bola Kering (TTT): ${val >= 0 ? '+' : ''}${val.toFixed(1)} °C`);
        }
        break;

      case '2':
        this.checkOrder(idx, tok, 'Seksi 1', state, 3);
        if (!/^2([01]\d{3}|9\d{3}|\/\/\/\/)$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Titik Embun 2snTdTdTd / 29UUU ('${tok}') tidak valid.`,
            'Gunakan 2 + sn (0/1) + 3 digit persepuluhan °C, atau 29 + 3 digit RH.'
          );
        } else if (tok !== '2////' && tok[1] !== '9') {
          const val = this.parseSignedTenths(tok);
          this.ctx.dewpoint = val;
          this.addDecoded('Seksi 1 (Utama)', tok, `Suhu Titik Embun (Td): ${val >= 0 ? '+' : ''}${val.toFixed(1)} °C`);
        } else if (tok[1] === '9') {
          this.addDecoded('Seksi 1 (Utama)', tok, `Kelembapan Relatif (29UUU): ${parseInt(tok.slice(2, 5), 10)}%`);
        } else {
          this.addDecoded('Seksi 1 (Utama)', tok, 'Suhu Titik Embun tidak diamati (2////)');
        }
        break;

      case '3':
        this.checkOrder(idx, tok, 'Seksi 1', state, 4);
        if (!/^3\d{4}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Tekanan Stasiun 3P0P0P0P0 ('${tok}') tidak valid.`,
            'Gunakan 3 diikuti 4 digit tekanan QFE dalam persepuluhan hPa tanpa ribuan.'
          );
        } else {
          const qfe = this.parsePressureTenths(tok);
          this.ctx.qfe = qfe;
          this.addDecoded('Seksi 1 (Utama)', tok, `Tekanan Udara Stasiun (QFE): ${qfe.toFixed(1)} hPa`);
        }
        break;

      case '4':
        this.checkOrder(idx, tok, 'Seksi 1', state, 5);
        if (!/^4\d{4}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Tekanan Permukaan Laut 4PPPP ('${tok}') tidak valid.`,
            'Gunakan 4 diikuti 4 digit tekanan QFF dalam persepuluhan hPa tanpa ribuan.'
          );
        } else {
          const qff = this.parsePressureTenths(tok);
          this.ctx.qff = qff;
          this.addDecoded('Seksi 1 (Utama)', tok, `Tekanan Permukaan Laut Rata-rata (QFF): ${qff.toFixed(1)} hPa`);
        }
        break;

      case '5':
        this.checkOrder(idx, tok, 'Seksi 1', state, 6);
        if (tok === '5////') {
          this.addDecoded('Seksi 1 (Utama)', tok, 'Kecenderungan Tekanan 3 Jam (5appp): Tidak dilaporkan (5////)');
        } else if (!/^5[0-8]\d{3}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Kecenderungan Tekanan 5appp ('${tok}') tidak valid menurut Tabel WMO 0200.`,
            'Gunakan 5 + a (0–8) + 3 digit perubahan tekanan 3 jam, atau 5////.'
          );
        } else {
          const a = tok[1], pppStr = tok.slice(2, 5), ppp = parseInt(pppStr, 10) / 10.0;
          // Aturan Tabel WMO 0200: a=4 berarti steady (ppp wajib 000)
          if (a === '4' && pppStr !== '000') {
            this.addDiag(idx, tok, 'Seksi 1', 'error',
              `Aturan Tabel WMO 0200: Karakteristik tekanan a = 4 (Tetap/Steady) mewajibkan ppp = 000 (ditemukan '${pppStr}').`,
              'Jika tekanan tetap (a = 4), wajib ditulis 54000.'
            );
          }
          this.addDecoded('Seksi 1 (Utama)', tok, `Kecenderungan Tekanan 3 Jam: ${ppp.toFixed(1)} hPa | Karakteristik (a=${a}): ${A_MAP[a]}`);
        }
        break;

      case '6':
        this.checkOrder(idx, tok, 'Seksi 1', state, 7);
        this.ctx.sec1_has_6 = true;
        if (!/^6(\d{3}|\/\/\/)[1-9/]$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Curah Hujan 6RRRtR ('${tok}') tidak valid menurut Tabel WMO 3590 & 4019.`,
            'Gunakan 6 + RRR (000–999 atau ///) + tR (1–9 atau /).'
          );
        } else {
          const rrr = tok.slice(1, 4), tr = tok[4];
          this.addDecoded('Seksi 1 (Utama)', tok, `Curah Hujan: ${decodeRainfall(rrr)} | Periode (tR=${tr}): ${TR_MAP[tr] || '-'}`);
        }
        break;

      case '7':
        this.checkOrder(idx, tok, 'Seksi 1', state, 8);
        this.ctx.sec1_has_7 = true;
        if (!/^7(\d{2}|\/\/)[0-9/]{2}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Kelompok Cuaca 7wwW1W2 ('${tok}') tidak valid menurut Tabel WMO 4677 & 4561.`,
            'Gunakan 7 + ww (00–99) + W1 (0–9 atau /) + W2 (0–9 atau /).'
          );
        } else {
          const ww = tok.slice(1, 3), w1 = tok[3], w2 = tok[4];
          this.ctx.ww = ww;
          // Aturan WMO Reg. 12.2.6.6.2: W1 wajib >= W2
          if (w1 !== '/' && w2 !== '/' && parseInt(w1, 10) < parseInt(w2, 10)) {
            this.addDiag(idx, tok, 'Seksi 1', 'error',
              `Aturan WMO Reg. 12.2.6.6.2: Urutan cuaca lampau W1 (${w1}) tidak boleh lebih kecil dari W2 (${w2}).`,
              `Wajib W1 >= W2 (tukar menjadi 7${ww}${w2}${w1}).`
            );
          }
          this.addDecoded('Seksi 1 (Utama)', tok,
            `Cuaca Saat Ini (ww=${ww}): ${WW_MAP[ww] || 'Kode cuaca standar WMO'} | Cuaca Lampau W1=${w1} (${W1W2_MAP[w1] || '-'}), W2=${w2} (${W1W2_MAP[w2] || '-'})`
          );
        }
        break;

      case '8':
        this.checkOrder(idx, tok, 'Seksi 1', state, 9);
        this.ctx.sec1_has_8 = true;
        if (!/^8[0-9/]{4}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Kelompok Awan 8NhCLCMCH ('${tok}') tidak valid menurut Tabel WMO 2700, 0513, 0515, 0509.`,
            'Gunakan 8 + Nh (0–9 atau /) + CL (0–9 atau /) + CM (0–9 atau /) + CH (0–9 atau /).'
          );
        } else {
          const nh = tok[1], cl = tok[2], cm = tok[3], ch = tok[4];
          this.addDecoded('Seksi 1 (Utama)', tok,
            `Jumlah Awan Nh=${nh} okta | CL=${cl} (${CL_MAP[cl]}) | CM=${cm} (${CM_MAP[cm]}) | CH=${ch} (${CH_MAP[ch]})`
          );
        }
        break;

      case '9':
        this.checkOrder(idx, tok, 'Seksi 1', state, 10);
        if (!/^9\d{4}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 1', 'error',
            `Format Waktu Pengamatan Aktual 9GGgg ('${tok}') tidak valid.`,
            'Gunakan 9 + GG (00–23) + gg (00–59).'
          );
        } else {
          const ggAct = parseInt(tok.slice(1, 3), 10), mmAct = parseInt(tok.slice(3, 5), 10);
          if (ggAct > 23 || mmAct > 59) {
            this.addDiag(idx, tok, 'Seksi 1', 'error',
              `Jam/menit aktual pada 9GGgg ('${tok}') di luar rentang 00:00–23:59.`,
              'Perbaiki menjadi jam dan menit UTC yang valid.'
            );
          } else {
            this.addDecoded('Seksi 1 (Utama)', tok, `Waktu Pengamatan Aktual: ${String(ggAct).padStart(2, '0')}:${String(mmAct).padStart(2, '0')} UTC`);
          }
        }
        break;

      default:
        this.addDiag(idx, tok, 'Seksi 1', 'error',
          `Kelompok '${tok}' tidak dikenali di dalam Seksi 1 (WMO FM-12).`,
          'Periksa angka pengenal kelompok (1–9) atau pengenal seksi (222/333/444/555).'
        );
    }
  }

  validateSec2Header(idx, tok) {
    if (!/^222[0-9/][0-9/]$/.test(tok)) {
      this.addDiag(idx, tok, 'Seksi 2', 'error',
        `Format pengenal Seksi 2 '${tok}' tidak valid.`,
        'Gunakan 222 + Dv (0–9 atau /) + vs (0–9 atau /).'
      );
      return;
    }
    const dv = tok[3], vs = tok[4];
    this.addDecoded('Seksi 2 (Maritim)', tok, `Pengenal Seksi 2 Maritim | Arah Gerak (Dv=${dv}): ${DV_MAP[dv] || '-'} | Kecepatan (vs=${vs})`);
  }

  parseSection2(idx, tok) {
    if (tok.length !== 5) {
      this.addDiag(idx, tok, 'Seksi 2', 'error',
        `Panjang kelompok maritim '${tok}' bukan 5 karakter.`,
        'Pastikan setiap kelompok di Seksi 2 terdiri dari 5 karakter.'
      );
      return;
    }
    const prefix = tok[0];
    if (prefix === '0') {
      if (!/^0([01]\d{3}|\/\/\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Seksi 2', 'error', `Format Suhu Permukaan Laut 0snTwTwTw ('${tok}') tidak valid.`, 'Gunakan 0 + sn (0/1) + 3 digit suhu laut persepuluhan °C.');
      } else if (tok !== '0////') {
        const tw = this.parseSignedTenths(tok);
        this.addDecoded('Seksi 2 (Maritim)', tok, `Suhu Permukaan Laut (Tw): ${tw >= 0 ? '+' : ''}${tw.toFixed(1)} °C`);
      }
    } else if (prefix === '1' || prefix === '2') {
      const label = prefix === '1' ? 'Gelombang Instrumen' : 'Gelombang Angin';
      if (!new RegExp(`^${prefix}(\\d{2}|\\/\\/)(\\d{2}|\\/\\/)$`).test(tok)) {
        this.addDiag(idx, tok, 'Seksi 2', 'error', `Format ${label} ('${tok}') tidak valid.`, `Gunakan ${prefix} + periode (detik) + tinggi (kelipatan 0.5 m).`);
      } else {
        const p = tok.slice(1, 3), h = tok.slice(3, 5);
        this.addDecoded('Seksi 2 (Maritim)', tok, `${label}: Periode ${p === '//' ? '-' : parseInt(p, 10) + ' detik'} | Tinggi: ${decodeWaveHeight(h)}`);
      }
    } else if (prefix === '3') {
      if (!/^3(\d{2}|\/\/)(\d{2}|\/\/)$/.test(tok)) {
        this.addDiag(idx, tok, 'Seksi 2', 'error', `Format Arah Alun 3dw1dw1dw2dw2 ('${tok}') tidak valid.`, 'Gunakan 3 + dw1dw1 (00–36 atau //) + dw2dw2.');
      } else {
        const d1 = tok.slice(1, 3), d2 = tok.slice(3, 5);
        this.addDecoded('Seksi 2 (Maritim)', tok, `Arah Datang Alun (Swell): Utama ${d1 === '//' ? 'Tidak ada' : parseInt(d1, 10) * 10 + '°'} | Sekunder ${d2 === '//' ? 'Tidak ada' : parseInt(d2, 10) * 10 + '°'}`);
      }
    } else if (prefix === '4' || prefix === '5') {
      const label = prefix === '4' ? 'Alun Utama' : 'Alun Sekunder';
      if (!new RegExp(`^${prefix}(\\d{2}|\\/\\/)(\\d{2}|\\/\\/)$`).test(tok)) {
        this.addDiag(idx, tok, 'Seksi 2', 'error', `Format ${label} ('${tok}') tidak valid.`, `Gunakan ${prefix} + Periode (detik) + Tinggi (kelipatan 0.5 m).`);
      } else {
        const p = tok.slice(1, 3), h = tok.slice(3, 5);
        this.addDecoded('Seksi 2 (Maritim)', tok, `${label}: Periode ${p === '//' ? '-' : parseInt(p, 10) + ' detik'} | Tinggi: ${decodeWaveHeight(h)}`);
      }
    } else {
      this.addDiag(idx, tok, 'Seksi 2', 'error', `Kelompok '${tok}' tidak dikenali dalam Seksi 2 (WMO FM-12).`, 'Periksa kembali kelompok maritim atau pengenal seksi 333 / 555.');
    }
  }

  parseSection3(idx, tok, state) {
    if (tok.length !== 5) {
      this.addDiag(idx, tok, 'Seksi 3', 'error', `Panjang kelompok regional '${tok}' bukan 5 karakter.`, 'Pastikan setiap kelompok di Seksi 3 terdiri dari 5 karakter.');
      return;
    }

    if (tok[0] === '5') {
      this.checkOrder(idx, tok, 'Seksi 3', state, 5, true);

      // Aturan WMO Region V / ME-48 BMKG: Setelah 555ss wajib diikuti 5F24F24F24F24
      if (this.ctx.expect_5F24) {
        this.ctx.expect_5F24 = false;
        if (/^5[0-4]\d{3}$/.test(tok)) {
          const radVal = parseInt(tok.slice(1, 5), 10);
          this.addDecoded('Seksi 3 (Regional)', tok, `Jumlah Radiasi Matahari 24 Jam (5F24F24F24F24): ${radVal} J/cm²`);
          return;
        }
        this.addDiag(idx, tok, 'Seksi 3', 'error',
          `Aturan WMO Region V / ME-48 BMKG: Setelah kelompok 555ss wajib diikuti 5F24F24F24F24 (ditemukan '${tok}').`,
          'Masukkan kelompok 5 + 4 digit nilai radiasi 24 jam (contoh: 51560) tepat setelah 55508.'
        );
        if (/^5[0-4/][0-9/]{3}$/.test(tok)) return;
      }

      if (tok.startsWith('555')) {
        if (!/^555(\d{2}|\/\/)$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Indikator Radiasi Matahari 555ss ('${tok}') tidak valid.`, 'Gunakan 555 diikuti 2 digit indikator radiasi (contoh: 55508).');
        } else {
          const val = tok.slice(3, 5);
          if (val !== '//') this.ctx.expect_5F24 = true;
          this.addDecoded('Seksi 3 (Regional)', tok, `Indikator Radiasi Matahari Harian (555ss): ${val === '//' ? 'Tidak diamati' : val}`);
        }
        return;
      }

      if (tok.startsWith('55')) {
        if (!/^55(\d{3}|\/\/\/)$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Lama Penyinaran Matahari 55SSS ('${tok}') tidak valid.`, 'Gunakan 55 + SSS dalam persepuluhan jam (misal 55086 = 8.6 jam).');
        } else if (tok === '55///') {
          this.addDecoded('Seksi 3 (Regional)', tok, 'Lama Penyinaran Matahari (55SSS): Tidak diamati');
        } else {
          const hrs = parseInt(tok.slice(2, 5), 10) / 10.0;
          this.addDecoded('Seksi 3 (Regional)', tok, `Lama Penyinaran Matahari (55SSS): ${hrs.toFixed(1)} jam`);
        }
        return;
      }

      if (tok.startsWith('56')) {
        if (!/^56[0-9/]{3}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Arah Pergerakan Awan 56DLDMDH ('${tok}') tidak valid.`, 'Gunakan 56 + DL + DM + DH.');
        } else {
          this.addDecoded('Seksi 3 (Regional)', tok, `Arah Pergerakan Awan — Rendah: ${DIR_8_MAP[tok[2]]} | Menengah: ${DIR_8_MAP[tok[3]]} | Tinggi: ${DIR_8_MAP[tok[4]]}`);
        }
        return;
      }

      if (tok.startsWith('57')) {
        if (!/^57[0-9/]{3}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Arah/Elevasi Awan 57CDaec ('${tok}') tidak valid.`, 'Gunakan 57 + C + Da + ec.');
        } else {
          this.addDecoded('Seksi 3 (Regional)', tok, `Awan Konvektif — Jenis: ${CLOUD_GENUS_MAP[tok[2]]} | Arah: ${DIR_8_MAP[tok[3]]} | Elevasi (ec=${tok[4]})`);
        }
        return;
      }

      if (tok[1] === '8' || tok[1] === '9') {
        if (!/^5[89]\d{3}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Perubahan Tekanan 24 Jam 58/59ppp ('${tok}') tidak valid.`, 'Gunakan 58 (naik) atau 59 (turun) diikuti 3 digit persepuluhan hPa.');
        } else {
          const sign = tok[1] === '8' ? '+' : '-';
          const diff = parseInt(tok.slice(2, 5), 10) / 10.0;
          this.addDecoded('Seksi 3 (Regional)', tok, `Perubahan Tekanan 24 Jam (5${tok[1]}): ${sign}${diff.toFixed(1)} hPa`);
        }
        return;
      }

      // Kelompok 50EEE - 54EEE (ME-48 BMKG / WMO Region V: Penguapan Panci Terbuka / Open Pan Evaporation 24 Jam)
      if (/^5[0-4/][0-9/]{3}$/.test(tok)) {
        this.ctx.sec3_5_types['5j'] = (this.ctx.sec3_5_types['5j'] || 0) + 1;
        if (this.ctx.sec3_5_types['5j'] > 1) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Kelompok 5j1j2j3j4 duplikat ('${tok}').`, `Hapus kelompok duplikat '${tok}' pada Seksi 3.`);
        } else if (/^5[0-4]\d{3}$/.test(tok)) {
          const evapMm = parseInt(tok.slice(1, 5), 10) / 10.0;
          this.addDecoded('Seksi 3 (Regional)', tok, `Penguapan Panci Terbuka 24 Jam / Evaporasi ME-48 (${tok}): ${evapMm.toFixed(1)} mm`);
        } else {
          this.addDecoded('Seksi 3 (Regional)', tok, `Kelompok Suplementer Regional / Evaporasi ME-48 (${tok})`);
        }
        return;
      }

      this.addDiag(idx, tok, 'Seksi 3', 'error', `Format kelompok Seksi 3 berawalan 5 ('${tok}') tidak dikenali.`, 'Gunakan sandi standar Seksi 3: 50EEE, 55SSS, 555ss, 5F24, 56DLDMDH, 57CDaec, atau 58/59ppp.');
      return;
    }

    if (this.ctx.expect_5F24) {
      this.ctx.expect_5F24 = false;
      this.addDiag(idx, tok, 'Seksi 3', 'error',
        'Aturan WMO Region V / ME-48 BMKG: Kelompok 5F24F24F24F24 wajib dimasukkan setelah 555ss.',
        'Tambahkan kelompok 5F24F24F24F24 (contoh: 51560) tepat setelah 55508.'
      );
    }

    const prefix = tok[0];
    switch (prefix) {
      case '0':
        this.checkOrder(idx, tok, 'Seksi 3', state, 0);
        this.addDecoded('Seksi 3 (Regional)', tok, 'Kelompok Regional Tambahan (0....)');
        break;
      case '1':
        this.checkOrder(idx, tok, 'Seksi 3', state, 1);
        this.ctx.sec3_has_1 = true;
        if (!/^1[01]\d{3}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Suhu Maksimum 1snTxTxTx ('${tok}') tidak valid.`, 'Gunakan 1 + sn (0/1) + 3 digit suhu maksimum persepuluhan °C.');
        } else {
          const tx = this.parseSignedTenths(tok);
          if (this.ctx.temp !== null && tx < this.ctx.temp) {
            this.addDiag(idx, tok, 'Seksi 3', 'warning', `Suhu maksimum (${tx.toFixed(1)}°C) lebih rendah dari suhu udara saat ini (${this.ctx.temp.toFixed(1)}°C).`, 'Periksa kembali kelompok 1snTxTxTx dan 1snTTT.');
          }
          this.addDecoded('Seksi 3 (Regional)', tok, `Suhu Udara Maksimum (Tx): ${tx >= 0 ? '+' : ''}${tx.toFixed(1)} °C`);
        }
        break;
      case '2':
        this.checkOrder(idx, tok, 'Seksi 3', state, 2);
        this.ctx.sec3_has_2 = true;
        if (!/^2[01]\d{3}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Suhu Minimum 2snTnTnTn ('${tok}') tidak valid.`, 'Gunakan 2 + sn (0/1) + 3 digit suhu minimum persepuluhan °C.');
        } else {
          const tn = this.parseSignedTenths(tok);
          if (this.ctx.temp !== null && tn > this.ctx.temp) {
            this.addDiag(idx, tok, 'Seksi 3', 'warning', `Suhu minimum (${tn.toFixed(1)}°C) lebih tinggi dari suhu udara saat ini (${this.ctx.temp.toFixed(1)}°C).`, 'Periksa kembali kelompok 2snTnTnTn dan 1snTTT.');
          }
          this.addDecoded('Seksi 3 (Regional)', tok, `Suhu Udara Minimum (Tn): ${tn >= 0 ? '+' : ''}${tn.toFixed(1)} °C`);
        }
        break;
      case '3':
      case '4':
        this.checkOrder(idx, tok, 'Seksi 3', state, parseInt(prefix, 10));
        this.addDecoded('Seksi 3 (Regional)', tok, `Keadaan Tanah / Salju Regional (${prefix}....)`);
        break;
      case '6':
        this.checkOrder(idx, tok, 'Seksi 3', state, 6);
        this.ctx.sec3_has_6 = true;
        if (!/^6(\d{3}|\/\/\/)[1-9/]$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Curah Hujan Seksi 3 6RRRtR ('${tok}') tidak valid.`, 'Gunakan 6 + RRR (000–999) + tR (1–9).');
        } else {
          const rrr = tok.slice(1, 4), tr = tok[4];
          this.addDecoded('Seksi 3 (Regional)', tok, `Curah Hujan Regional: ${decodeRainfall(rrr)} | Periode (tR=${tr}): ${TR_MAP[tr] || '-'}`);
        }
        break;
      case '7':
        this.checkOrder(idx, tok, 'Seksi 3', state, 7);
        this.ctx.sec3_has_7 = true;
        if (!/^7(\d{4}|\/\/\/\/)$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Hujan 24 Jam 7R24R24R24R24 ('${tok}') tidak valid.`, 'Gunakan 7 diikuti 4 digit curah hujan 24 jam dalam persepuluhan mm.');
        } else {
          const r24 = tok.slice(1, 5);
          const desc = r24 === '////' ? 'Tidak terukur' : (r24 === '9999' ? 'Trace (< 0.05 mm)' : `${(parseInt(r24, 10) / 10.0).toFixed(1)} mm`);
          this.addDecoded('Seksi 3 (Regional)', tok, `Curah Hujan Kumulatif 24 Jam (R24): ${desc}`);
        }
        break;
      case '8':
        this.checkOrder(idx, tok, 'Seksi 3', state, 8, true);
        this.ctx.sec3_has_8 = true;
        if (!/^8[0-9/][0-9/](\d{2}|\/\/)$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Lapisan Awan 8NChshs ('${tok}') tidak valid menurut Tabel WMO 2700, 0500, 1677.`, 'Gunakan 8 + Ns (0–9 atau /) + C (0–9 atau /) + hshs (00–50, 56–89, atau //).');
        } else {
          const ns = tok[1], c = tok[2], hs = tok.slice(3, 5);
          if (hs !== '//' && parseInt(hs, 10) >= 51 && parseInt(hs, 10) <= 55) {
            this.addDiag(idx, tok, 'Seksi 3', 'error', `Kode tinggi dasar awan hshs = '${hs}' tidak digunakan dalam Tabel WMO 1677 (51–55 dicadangkan).`, 'Gunakan 00–50 atau 56–89.');
          }
          this.ctx.sec3_cloud_layers.push({ idx, tok, ns, c, hs, meters: getCloudLayerMeters(hs) });
          this.addDecoded('Seksi 3 (Regional)', tok, `Lapisan Awan Individual: Jumlah=${ns} okta | Jenis=${CLOUD_GENUS_MAP[c] || '-'} | Tinggi Dasar=${decodeCloudLayerHeight(hs)}`);
        }
        break;
      case '9':
        this.checkOrder(idx, tok, 'Seksi 3', state, 9, true);
        if (!/^9\d{4}$/.test(tok)) {
          this.addDiag(idx, tok, 'Seksi 3', 'error', `Format Fenomena Khusus 9SpSpspsp ('${tok}') tidak valid.`, 'Gunakan 9 diikuti 4 digit sandi fenomena khusus.');
        } else {
          this.addDecoded('Seksi 3 (Regional)', tok, `Fenomena Khusus Regional (SpSp=${tok.slice(1, 3)}, spsp=${tok.slice(3, 5)})`);
        }
        break;
      default:
        this.addDiag(idx, tok, 'Seksi 3', 'error', `Kelompok '${tok}' tidak dikenali di Seksi 3 (WMO FM-12).`, 'Periksa kembali sandi kelompok Seksi 3.');
    }
  }

  parseSection4(idx, tok) {
    if (!/^[0-9/]{5}$/.test(tok)) {
      this.addDiag(idx, tok, 'Seksi 4', 'error', `Format Awan Bawah Stasiun N'C'H'H'Ct ('${tok}') tidak valid.`, "Wajib 5 karakter angka atau '/' pada Seksi 4.");
      return;
    }
    const hh = tok.slice(2, 4);
    this.addDecoded('Seksi 4 (Pegunungan)', tok,
      `Awan Bawah Stasiun: Jumlah=${tok[0]} okta | Jenis=${CLOUD_GENUS_MAP[tok[1]] || '-'} | Ketinggian Puncak=${hh === '//' ? '-' : parseInt(hh, 10) * 100 + ' m'} | Karakteristik=${tok[4]}`
    );
  }

  parseSection5(idx, tok) {
    if (!/^[0-9A-Z/]{5}$/.test(tok)) {
      this.addDiag(idx, tok, 'Seksi 5', 'error', `Format kelompok nasional Seksi 5 ('${tok}') wajib 5 karakter.`, 'Pastikan kelompok nasional BMKG berjumlah tepat 5 karakter.');
      return;
    }
    this.addDecoded('Seksi 5 (Nasional)', tok, `Kelompok Data Nasional / Internal ME-48 BMKG (${tok})`);
  }

  runCrossGroupValidation() {
    const { iR, ix, h, vv, N, gg, yy } = this.ctx;

    // 0. Konsistensi Header GTS vs Seksi 0 (WMO-386)
    if (this.ctx.hdr_yy !== null && yy !== null && this.ctx.hdr_yy !== yy) {
      this.addDiag(-1, 'Header GTS / Seksi 0', 'Lintas Seksi', 'warning',
        `Tanggal pada Header GTS (${String(this.ctx.hdr_yy).padStart(2, '0')}) berbeda dengan tanggal pada Seksi 0 (${String(yy).padStart(2, '0')}).`,
        'Pastikan tanggal UTC pada header buletin sama dengan YYGGiw.'
      );
    }
    if (this.ctx.hdr_gg !== null && gg !== null && this.ctx.hdr_gg !== gg) {
      this.addDiag(-1, 'Header GTS / Seksi 0', 'Lintas Seksi', 'warning',
        `Jam pada Header GTS (${String(this.ctx.hdr_gg).padStart(2, '0')} UTC) berbeda dengan jam pada Seksi 0 (${String(gg).padStart(2, '0')} UTC).`,
        'Pastikan jam pengamatan pada header buletin sama dengan YYGGiw.'
      );
    }
    if (this.ctx.hdr_tt === 'SM' && gg !== null && ![0, 6, 12, 18].includes(gg)) {
      this.addDiag(-1, 'SM / GG', 'Header GTS', 'warning',
        `Header 'SM' (WMO-386) diperuntukkan bagi jam sinoptik utama (00, 06, 12, 18 UTC), sedangkan laporan ini jam ${String(gg).padStart(2, '0')} UTC.`,
        'Gunakan SI untuk jam intermediet (03, 09, 15, 21 UTC) atau SN untuk jam non-standar.'
      );
    }

    // 1. Aturan Tabel WMO 1819: Konsistensi iR vs 6RRRtR
    if (iR === '0' && (!this.ctx.sec1_has_6 || !this.ctx.sec3_has_6)) {
      this.addDiag(-1, 'iR=0', 'Lintas Seksi', 'error',
        'Aturan Tabel WMO 1819: Indikator iR = 0 mewajibkan kelompok 6RRRtR dilaporkan di Seksi 1 DAN Seksi 3.',
        'Tambahkan 6RRRtR pada kedua seksi, atau ubah iR menjadi 1 (hanya Seksi 1) atau 2 (hanya Seksi 3).'
      );
    } else if (iR === '1') {
      if (!this.ctx.sec1_has_6) this.addDiag(-1, 'iR=1', 'Lintas Seksi', 'error', 'Aturan Tabel WMO 1819: Indikator iR = 1 mewajibkan kelompok 6RRRtR ada di Seksi 1.', 'Tambahkan 6RRRtR di Seksi 1 atau ubah iR = 3.');
      if (this.ctx.sec3_has_6) this.addDiag(-1, 'iR=1', 'Lintas Seksi', 'error', 'Aturan Tabel WMO 1819: Indikator iR = 1 melarang kelompok 6RRRtR muncul di Seksi 3.', 'Hapus 6RRRtR di Seksi 3 atau ubah iR = 0.');
    } else if (iR === '2') {
      if (!this.ctx.sec3_has_6) this.addDiag(-1, 'iR=2', 'Lintas Seksi', 'error', 'Aturan Tabel WMO 1819: Indikator iR = 2 mewajibkan kelompok 6RRRtR ada di Seksi 3.', 'Tambahkan 6RRRtR di Seksi 3.');
      if (this.ctx.sec1_has_6) this.addDiag(-1, 'iR=2', 'Lintas Seksi', 'error', 'Aturan Tabel WMO 1819: Indikator iR = 2 melarang kelompok 6RRRtR muncul di Seksi 1.', 'Hapus 6RRRtR di Seksi 1 atau ubah iR = 0.');
    } else if ((iR === '3' || iR === '4') && (this.ctx.sec1_has_6 || this.ctx.sec3_has_6)) {
      this.addDiag(-1, `iR=${iR}`, 'Lintas Seksi', 'error', `Aturan Tabel WMO 1819: Indikator iR = ${iR} melarang adanya kelompok 6RRRtR di Seksi 1 maupun Seksi 3.`, 'Hapus kelompok 6RRRtR atau ubah iR menjadi 0, 1, atau 2.');
    }

    // 2. Aturan Tabel WMO 1860: Konsistensi ix vs 7wwW1W2
    if (['1', '4', '7'].includes(ix) && !this.ctx.sec1_has_7) {
      this.addDiag(-1, `ix=${ix}`, 'Lintas Seksi', 'error', `Aturan Tabel WMO 1860: Indikator ix = ${ix} mewajibkan kelompok cuaca 7wwW1W2 dilaporkan di Seksi 1.`, 'Tambahkan kelompok 7wwW1W2 atau ubah ix menjadi 2 / 5.');
    } else if (ix !== null && !['1', '4', '7'].includes(ix) && this.ctx.sec1_has_7) {
      this.addDiag(-1, `ix=${ix}`, 'Lintas Seksi', 'error', `Aturan Tabel WMO 1860: Indikator ix = ${ix} melarang kelompok cuaca 7wwW1W2 dilaporkan.`, 'Ubah ix menjadi 1 (berawak) atau 4/7 (otomatis).');
    }

    // 3. Aturan WMO Reg. 12.2.7: Awan N vs h, 8NhCLCMCH, & 8NChshs
    const tok8Sec1Idx = this.tokens.findIndex(t => t.section === 'Seksi 1' && t.clean.startsWith('8'));
    const tok8Sec1 = tok8Sec1Idx >= 0 ? this.tokens[tok8Sec1Idx].clean : null;

    if (N === '0') {
      if (h !== null && h !== '9' && h !== '/') {
        this.addDiag(-1, `h=${h} / N=0`, 'Lintas Seksi', 'warning', `Aturan Tabel WMO 1600: Jika tidak ada awan (N = 0), kode h seharusnya 9 (≥ 2.500 m atau tidak ada awan).`, 'Ubah h menjadi 9 jika langit cerah (N = 0).');
      }
      if (this.ctx.sec1_has_8) {
        this.addDiag(tok8Sec1Idx, tok8Sec1 || '8xxxx', 'Lintas Seksi', 'error', 'Aturan WMO Reg. 12.2.7.1: Jika N = 0 (cerah), kelompok 8NhCLCMCH di Seksi 1 wajib dihilangkan.', 'Hapus kelompok 8NhCLCMCH jika langit cerah (N = 0).');
      }
      if (this.ctx.sec3_has_8) {
        this.addDiag(-1, 'N=0', 'Lintas Seksi', 'error', 'Aturan WMO Reg. 12.4.10: Jika N = 0 (cerah), kelompok lapisan awan 8NChshs di Seksi 3 tidak boleh dilaporkan.', 'Hapus seluruh kelompok 8NChshs di Seksi 3.');
      }
    } else if (N === '9') {
      if (tok8Sec1 !== null && tok8Sec1 !== '8////') {
        this.addDiag(tok8Sec1Idx, tok8Sec1, 'Lintas Seksi', 'error', `Aturan WMO Reg. 12.2.7.2: Jika langit tertutup kabut/asap (N = 9), kelompok awan Seksi 1 wajib '8////' (ditemukan '${tok8Sec1}').`, "Ubah kelompok awan menjadi '8////'.");
      }
    } else if (N !== null && N !== '/') {
      if (tok8Sec1 !== null && tok8Sec1[1] !== '/' && parseInt(tok8Sec1[1], 10) > parseInt(N, 10)) {
        this.addDiag(tok8Sec1Idx, tok8Sec1, 'Lintas Seksi', 'error', `Jumlah awan rendah/menengah Nh (${tok8Sec1[1]}) tidak boleh lebih besar dari tutupan awan total N (${N}).`, 'Pastikan nilai Nh <= N.');
      }
      this.ctx.sec3_cloud_layers.forEach(layer => {
        if (layer.ns !== '/' && parseInt(layer.ns, 10) > parseInt(N, 10)) {
          this.addDiag(layer.idx, layer.tok, 'Lintas Seksi', 'error', `Jumlah lapisan awan Ns (${layer.ns}) pada '${layer.tok}' melebihi tutupan awan total N (${N}).`, 'Pastikan setiap Ns <= N.');
        }
      });
    }

    // Aturan WMO Reg. 12.4.10.2: Urutan lapisan awan 8NChshs disusun dari ketinggian terendah ke tertinggi
    if (this.ctx.sec3_cloud_layers.length > 1) {
      for (let i = 1; i < this.ctx.sec3_cloud_layers.length; i++) {
        const prev = this.ctx.sec3_cloud_layers[i - 1];
        const curr = this.ctx.sec3_cloud_layers[i];
        if (prev.meters !== null && curr.meters !== null && curr.meters < prev.meters) {
          this.addDiag(curr.idx, curr.tok, 'Seksi 3', 'error',
            `Aturan WMO Reg. 12.4.10.2: Lapisan awan '${curr.tok}' (${curr.meters} m) lebih rendah dari lapisan sebelumnya '${prev.tok}' (${prev.meters} m).`,
            'Susun kelompok 8NChshs dari lapisan awan terendah ke tertinggi.'
          );
        }
      }
    }

    // 4. Aturan Tabel WMO 4677: Cuaca (ww) vs N & Jarak Pandang (VV)
    if (this.ctx.ww !== null && this.ctx.ww !== '//') {
      const wwInt = parseInt(this.ctx.ww, 10);
      if (wwInt >= 50 && wwInt <= 99 && N === '0') {
        this.addDiag(-1, `ww=${this.ctx.ww}`, 'Lintas Seksi', 'error', `Presipitasi saat pengamatan (ww = ${this.ctx.ww}) tidak konsisten dengan langit cerah N = 0.`, 'Perbaiki nilai N sesuai tutupan awan aktual.');
      }
      if (vv !== null) {
        const visM = getVisibilityMeters(vv);
        if (visM !== null) {
          if (wwInt === 10 && visM < 1000.0) {
            this.addDiag(-1, `ww=10 / VV=${vv}`, 'Lintas Seksi', 'error', 'Aturan Tabel WMO 4677: Sandi ww = 10 (Mist) didefinisikan untuk jarak pandang ≥ 1.000 m.', 'Jika jarak pandang < 1.000 m, gunakan sandi kabut (Fog: ww = 42–47).');
          } else if (wwInt >= 42 && wwInt <= 49 && visM >= 1000.0) {
            this.addDiag(-1, `ww=${this.ctx.ww} / VV=${vv}`, 'Lintas Seksi', 'error', `Aturan Tabel WMO 4677: Sandi ww = ${this.ctx.ww} (Fog/Kabut) didefinisikan untuk jarak pandang < 1.000 m.`, 'Jika jarak pandang ≥ 1.000 m, gunakan ww = 10 (Mist).');
          }
        }
      }
    }

    // 5. Hukum Termodinamika Dasar: Suhu titik embun Td <= suhu udara T
    if (this.ctx.temp !== null && this.ctx.dewpoint !== null && this.ctx.dewpoint > this.ctx.temp) {
      this.addDiag(-1, '1snTTT / 2snTdTdTd', 'Lintas Seksi', 'error',
        `Suhu titik embun (${this.ctx.dewpoint.toFixed(1)}°C) melebihi suhu udara bola kering (${this.ctx.temp.toFixed(1)}°C).`,
        'Secara fisis suhu titik embun selalu <= suhu udara. Periksa kembali kelompok 1 dan 2.'
      );
    }

    // 6. Aturan WMO Region V / ME-48 BMKG: 555ss wajib diikuti 5F24F24F24F24
    if (this.ctx.expect_5F24) {
      this.addDiag(-1, '333 555ss', 'Seksi 3', 'error',
        'Aturan WMO Region V / ME-48 BMKG: Kelompok 5F24F24F24F24 wajib dimasukkan setelah 555ss.',
        'Tambahkan kelompok 5F24F24F24F24 (contoh: 51560) tepat setelah 55508.'
      );
    }

    // 7. Jadwal Pelaporan Standar ME-48 BMKG / WMO Region V pada Seksi 3 (00 UTC & 12 UTC)
    if (gg !== null) {
      if (this.ctx.sec3_has_2 && gg !== 0) {
        this.addDiag(-1, '333 2snTnTnTn', 'Aturan ME-48 BMKG', 'warning',
          `Suhu minimum (2snTnTnTn) dilaporkan pada ${String(gg).padStart(2, '0')}:00 UTC. Standar ME-48 BMKG dilaporkan pada 00:00 UTC.`,
          'Pastikan jam pengamatan pada Seksi 0 adalah 00 UTC jika mengirim suhu minimum.'
        );
      }
      if (this.ctx.sec3_has_7 && gg !== 0) {
        this.addDiag(-1, '333 7R24R24R24R24', 'Aturan ME-48 BMKG', 'warning',
          `Curah hujan 24 jam (7R24R24R24R24) dilaporkan pada ${String(gg).padStart(2, '0')}:00 UTC. Standar ME-48 BMKG dilaporkan pada 00:00 UTC.`,
          'Pastikan jam pengamatan adalah 00 UTC untuk laporan hujan 24 jam.'
        );
      }
      if (this.ctx.sec3_has_1 && gg !== 12) {
        this.addDiag(-1, '333 1snTxTxTx', 'Aturan ME-48 BMKG', 'warning',
          `Suhu maksimum (1snTxTxTx) dilaporkan pada ${String(gg).padStart(2, '0')}:00 UTC. Standar ME-48 BMKG dilaporkan pada 12:00 UTC.`,
          'Pastikan jam pengamatan pada Seksi 0 adalah 12 UTC jika mengirim suhu maksimum.'
        );
      }
    }
  }
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const rawText = String(body.synop_text || '');
    const validator = new SynopValidatorJS();
    const result = validator.validate(rawText);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Gagal memproses berita SYNOP di server.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}