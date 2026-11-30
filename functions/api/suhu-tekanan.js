// functions/api/suhu-tekanan.js

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const calcType = body.type || 'heat_index';

    // =========================================================================
    // 1. HEAT INDEX (INDEKS PANAS / SUHU TERASA — NOAA / ROTH-FUSCH REGRESSION)
    // =========================================================================
    if (calcType === 'heat_index') {
      const T_C = parseFloat(body.temp);
      const RH = parseFloat(body.rh);

      if (isNaN(T_C) || isNaN(RH) || RH < 1 || RH > 100) {
        return new Response(JSON.stringify({ error: 'Masukkan suhu udara (°C) dan kelembapan relatif (1% – 100%) yang valid.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const T_F = (T_C * 9 / 5) + 32;
      // Rumus cepat Steadman
      let HI_F = 0.5 * (T_F + 61.0 + ((T_F - 68.0) * 1.2) + (RH * 0.094));

      // Jika rata-rata >= 80°F (~26.7°C), gunakan persamaan regresi penuh Rothfusz (NOAA)
      if (((HI_F + T_F) / 2) >= 80.0) {
        HI_F = -42.379
          + 2.04901523 * T_F
          + 10.14333127 * RH
          - 0.22475541 * T_F * RH
          - 0.00683783 * T_F * T_F
          - 0.05481717 * RH * RH
          + 0.00122874 * T_F * T_F * RH
          + 0.00085282 * T_F * RH * RH
          - 0.00000199 * T_F * T_F * RH * RH;

        if (RH < 13 && T_F >= 80 && T_F <= 112) {
          HI_F -= ((13 - RH) / 4) * Math.sqrt((17 - Math.abs(T_F - 95)) / 17);
        } else if (RH > 85 && T_F >= 80 && T_F <= 87) {
          HI_F += ((RH - 85) / 10) * ((87 - T_F) / 5);
        }
      }

      const HI_C = (HI_F - 32) * 5 / 9;

      // Kategori Peringatan Kesehatan NOAA / BMKG
      let category = 'Nyaman / Aman';
      let badgeColor = 'safe';
      let advice = 'Kondisi termal normal. Tetap jaga hidrasi saat beraktivitas di luar ruangan.';

      if (HI_C >= 54.0) {
        category = 'Sangat Berbahaya (Extreme Danger)';
        badgeColor = 'extreme';
        advice = 'Risiko sangat tinggi serangan panas (Heatstroke) dalam waktu singkat. Hindari aktivitas luar ruangan.';
      } else if (HI_C >= 41.0) {
        category = 'Bahaya (Danger)';
        badgeColor = 'danger';
        advice = 'Berpotensi menyebabkan kram panas dan kelelahan panas (Heat Exhaustion). Kurangi aktivitas fisik berat di bawah terik matahari.';
      } else if (HI_C >= 32.0) {
        category = 'Hati-hati Ekstra (Extreme Caution)';
        badgeColor = 'warning';
        advice = 'Kelelahan panas mungkin terjadi jika terpapar sinar matahari dalam waktu lama. Perbanyak minum air putih.';
      } else if (HI_C >= 27.0) {
        category = 'Waspada (Caution)';
        badgeColor = 'caution';
        advice = 'Rasa gerah mulai meningkat pada aktivitas berkepanjangan.';
      }

      return new Response(JSON.stringify({
        hi_c: HI_C.toFixed(1),
        temp_c: T_C.toFixed(1),
        rh: RH.toFixed(0),
        category,
        badgeColor,
        advice
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // =========================================================================
    // 2. WIND CHILL (SUHU DINGIN ANGIN — STANDAR NWS / ENVIRONMENT CANADA)
    // =========================================================================
    if (calcType === 'wind_chill') {
      const T_C = parseFloat(body.temp);
      const windVal = parseFloat(body.wind);
      const windUnit = body.wind_unit || 'kmh';

      if (isNaN(T_C) || isNaN(windVal) || windVal < 0) {
        return new Response(JSON.stringify({ error: 'Masukkan suhu udara (°C) dan kecepatan angin (≥ 0) yang valid.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Konversi kecepatan angin ke km/jam
      let v_kmh = windVal;
      if (windUnit === 'knot') v_kmh = windVal * 1.852;
      else if (windUnit === 'ms') v_kmh = windVal * 3.6;

      let WC_C = T_C;
      let noteFormula = '';

      // Rumus Wind Chill NWS berlaku untuk T <= 10°C dan kecepatan angin > 4.8 km/jam
      if (T_C <= 10.0 && v_kmh > 4.8) {
        const vPow = Math.pow(v_kmh, 0.16);
        WC_C = 13.12 + 0.6215 * T_C - 11.37 * vPow + 0.3965 * T_C * vPow;
        noteFormula = 'Dihitung menggunakan persamaan Wind Chill standar WMO/NWS.';
      } else {
        noteFormula = 'Efek pendinginan angin signifikan berlaku saat suhu ≤ 10°C dan angin > 4.8 km/jam (2.6 knot).';
      }

      let category = 'Dingin Normal';
      let badgeColor = 'safe';
      let advice = 'Gunakan jaket standar apabila berada di dataran tinggi atau pegunungan.';

      if (WC_C <= -27.0) {
        category = 'Bahaya Radang Dingin (Frostbite < 15 Menit)';
        badgeColor = 'danger';
        advice = 'Kulit terbuka dapat mengalami frostbite dalam hitungan menit. Wajib perlengkapan cuaca ekstrem.';
      } else if (WC_C <= -10.0) {
        category = 'Sangat Dingin (Risiko Hipotermia Tinggi)';
        badgeColor = 'warning';
        advice = 'Gunakan pakaian berlapis tahan angin (windbreaker), sarung tangan, dan penutup kepala.';
      } else if (WC_C <= 5.0) {
        category = 'Dingin Menusuk';
        badgeColor = 'caution';
        advice = 'Waspada penurunan suhu tubuh (hipotermia) pada pendakian gunung jika pakaian basah.';
      }

      return new Response(JSON.stringify({
        wc_c: WC_C.toFixed(1),
        temp_c: T_C.toFixed(1),
        v_kmh: v_kmh.toFixed(1),
        category,
        badgeColor,
        advice,
        noteFormula
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // =========================================================================
    // 3. REDUKSI BAROMETRIK STASIUN (QFE, QNH ICAO, DAN QFF WMO)
    // =========================================================================
    if (calcType === 'pressure') {
      const pInput = parseFloat(body.pressure);
      const pType = body.p_type || 'qfe'; // 'qfe' atau 'qnh'
      const elev = parseFloat(body.elev);
      const T_C = parseFloat(body.temp);
      const RH = isNaN(parseFloat(body.rh)) ? 75.0 : parseFloat(body.rh);

      if (isNaN(pInput) || pInput < 400 || pInput > 1100 || isNaN(elev) || isNaN(T_C)) {
        return new Response(JSON.stringify({ error: 'Masukkan tekanan udara (400–1100 hPa), elevasi stasiun (m), dan suhu udara (°C) yang valid.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Konstanta Atmosfer Standar ICAO & WMO
      const g = 9.80665;
      const Rd = 287.05;
      const T0_ISA = 288.15; // 15°C dalam Kelvin
      const L_ISA = 0.0065;  // Lapse rate standar 6.5 K/km
      const P0_ISA = 1013.25;

      let QFE, QNH;

      // Hitung QFE & QNH berdasarkan persamaan altimetri ICAO Doc 7488
      if (pType === 'qfe') {
        QFE = pInput;
        const term = Math.pow(QFE / P0_ISA, (Rd * L_ISA) / g) - (L_ISA * elev) / T0_ISA;
        QNH = P0_ISA * Math.pow(term, g / (Rd * L_ISA));
      } else {
        QNH = pInput;
        const term = Math.pow(QNH / P0_ISA, (Rd * L_ISA) / g) + (L_ISA * elev) / T0_ISA;
        QFE = P0_ISA * Math.pow(term, g / (Rd * L_ISA));
      }

      // Hitung QFF (Reduksi ke permukaan laut menggunakan suhu aktual & kelembapan stasiun — WMO)
      const T_K = T_C + 273.15;
      const es = 6.112 * Math.exp((17.67 * T_C) / (T_C + 243.5));
      const e = (Math.min(100, Math.max(0, RH)) / 100.0) * es;
      // Suhu virtual rata-rata kolom udara antara stasiun dan permukaan laut
      const Tv_station = T_K * (1.0 + 0.378 * (e / QFE));
      const Tv_mean = Tv_station + (0.5 * L_ISA * elev);
      const QFF = QFE * Math.exp((g * elev) / (Rd * Tv_mean));

      // Sandi SYNOP 3P0P0P0P0 dan 4PPPP
      const formatSynopP = (prefix, val) => {
        const tenths = Math.round(val * 10) % 10000;
        return prefix + String(tenths).padStart(4, '0');
      };

      return new Response(JSON.stringify({
        qfe: QFE.toFixed(1),
        qnh: QNH.toFixed(1),
        qnh_floor: Math.floor(QNH), // QNH METAR/SPECI selalu dibulatkan ke bawah (ICAO Annex 3)
        qff: QFF.toFixed(1),
        synop_3: formatSynopP('3', QFE),
        synop_4: formatSynopP('4', QFF),
        metar_q: 'Q' + String(Math.floor(QNH)).padStart(4, '0'),
        elev: elev.toFixed(1),
        temp: T_C.toFixed(1)
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ error: 'Tipe kalkulasi tidak dikenali.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Terjadi kesalahan saat memproses perhitungan di server.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}