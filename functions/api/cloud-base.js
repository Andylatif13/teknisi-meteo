// functions/api/cloud-base.js

function lambertWm1(x) {
  const minVal = -1 / Math.E;
  if (x < minVal || x >= 0) return NaN;
  let w = x < -0.33 ? Math.log(-x) - Math.log(-Math.log(-x)) : -1 - Math.sqrt(2 * (1 + Math.E * x));
  for (let i = 0; i < 50; i++) {
    const ew = Math.exp(w);
    const wew = w * ew;
    const f = wew - x;
    const fp = ew * (w + 1);
    const fpp = ew * (w + 2);
    const dw = f / (fp - (f * fpp) / (2 * fp));
    w -= dw;
    if (Math.abs(dw) < 1e-12) break;
  }
  return w;
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const T_C = parseFloat(body.temp);
    const mode = body.mode || 'td';

    // Input opsional: QFE (hPa) & Elevasi (m dpl)
    const qfeRaw = parseFloat(body.qfe);
    const elevRaw = parseFloat(body.elev);
    const hasCustomQfe = !isNaN(qfeRaw) && qfeRaw > 300 && qfeRaw < 1100;
    const hasCustomElev = !isNaN(elevRaw) && elevRaw > 0;

    const p0 = hasCustomQfe ? qfeRaw : 1013.25;
    const z0 = hasCustomElev ? elevRaw : 0.0;

    if (isNaN(T_C)) {
      return new Response(JSON.stringify({ error: "Suhu udara harus berupa angka yang valid." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const T = T_C + 273.15;

    // Konstanta Termodinamika Romps (2017) & Bolton (1980)
    const g = 9.80665, Ra = 287.05, Rv = 461.5;
    const cpa = 1005.0, cpv = 1870.0, cvl = 4190.0;
    const L0 = 2.501e6, Ttrip = 273.16, etrip = 611.65;

    const esRomps = (temp) =>
      etrip * Math.pow(temp / Ttrip, (cpv - cvl) / Rv) *
      Math.exp(((L0 - (cpv - cvl) * Ttrip) / Rv) * (1 / Ttrip - 1 / temp));

    const eSat = esRomps(T);
    let eActual, RH, Td, Td_C;

    if (mode === 'rh') {
      const rhInput = parseFloat(body.rh);
      if (isNaN(rhInput) || rhInput <= 0 || rhInput > 100) {
        return new Response(JSON.stringify({ error: "Kelembapan relatif (RH) harus di antara 1% hingga 100%." }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      RH = rhInput / 100;
      eActual = RH * eSat;
      const e_hPa = eActual / 100;
      const lnRatio = Math.log(e_hPa / 6.112);
      Td_C = (243.5 * lnRatio) / (17.67 - lnRatio);
      Td = Td_C + 273.15;
    } else {
      Td_C = parseFloat(body.td);
      if (isNaN(Td_C)) {
        return new Response(JSON.stringify({ error: "Suhu titik embun (Td) harus berupa angka yang valid." }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      if (Td_C > T_C) {
        return new Response(JSON.stringify({ error: "Suhu titik embun (Td) tidak boleh lebih tinggi dari suhu udara (T)." }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      Td = Td_C + 273.15;
      eActual = esRomps(Td);
      RH = eActual / eSat;
    }

    // 1. Romps (2017) Moist-Air Heat Capacity
    const p0_Pa = p0 * 100;
    const qv = (Ra / Rv) * eActual / (p0_Pa - eActual + (Ra / Rv) * eActual);
    const cpm = (1 - qv) * cpa + qv * cpv;
    const Rm = (1 - qv) * Ra + qv * Rv;
    const am = (cpm / Rm) + ((cvl - cpv) / Rv);
    const bm = -(L0 - (cpv - cvl) * Ttrip) / (Rv * T);
    const cm = bm / am;
    const argm = Math.pow(RH, 1 / am) * cm * Math.exp(cm);
    const Wm = lambertWm1(argm);
    const T_cb_moist = (cm / Wm) * T;
    const z_AGL_moist = (cpm / g) * (T - T_cb_moist);
    const z_ASL_moist = z0 + z_AGL_moist;
    const p_cb_moist = p0 * Math.pow(T_cb_moist / T, cpm / Rm);

    // 2. Bolton (1980)
    const T_cb_bolton = 1 / (1 / (Td - 56.0) + Math.log(T / Td) / 800.0) + 56.0;
    const z_AGL_bolton = (cpa / g) * (T - T_cb_bolton);
    const z_ASL_bolton = z0 + z_AGL_bolton;
    const p_cb_bolton = p0 * Math.pow(T_cb_bolton / T, cpa / Ra);

    const result = {
      rh_percent: (RH * 100).toFixed(1),
      td_celsius: Td_C.toFixed(1),
      p0_used: p0.toFixed(1),
      z0_used: z0.toFixed(0),
      show_asl: hasCustomElev,
      romps_moist: {
        T_cb: (T_cb_moist - 273.15).toFixed(2),
        z_AGL: z_AGL_moist.toFixed(1),
        z_ASL: z_ASL_moist.toFixed(1),
        p_cb: p_cb_moist.toFixed(1)
      },
      bolton: {
        T_cb: (T_cb_bolton - 273.15).toFixed(2),
        z_AGL: z_AGL_bolton.toFixed(1),
        z_ASL: z_ASL_bolton.toFixed(1),
        p_cb: p_cb_bolton.toFixed(1)
      }
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: "Terjadi kesalahan saat memproses data di server." }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}