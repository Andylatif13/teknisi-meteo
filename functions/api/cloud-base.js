<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kalkulator Ketinggian Dasar Awan — Teknisi Meteo</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    :root {
      --primary: #0f4c81;
      --secondary: #1e88e5;
      --bg: #f4f7fa;
      --card: #ffffff;
      --text: #1f2937;
      --muted: #6b7280;
      --border: #e5e7eb;
    }
    * { box-sizing: border-box; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); line-height: 1.5; display: flex; flex-direction: column; min-height: 100vh; }
    header {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
      padding: 1.75rem 1rem 1.4rem;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    header h1 { margin: 0; font-size: 1.85rem; letter-spacing: 0.5px; }
    header p { margin: 0.35rem 0 0; opacity: 0.94; font-size: 0.95rem; }
    nav { margin-top: 1.1rem; display: flex; justify-content: center; gap: 0.75rem; flex-wrap: wrap; }
    nav a {
      color: white;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      padding: 0.4rem 0.9rem;
      background: rgba(255,255,255,0.16);
      border-radius: 6px;
      transition: background 0.2s;
    }
    nav a:hover, nav a.active { background: rgba(255,255,255,0.32); }
    .container { max-width: 1020px; margin: 1.5rem auto; padding: 0 1rem; flex: 1; width: 100%; }
    .grid { display: grid; grid-template-columns: 1fr 1.45fr; gap: 1.5rem; }
    @media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }
    .card {
      background: var(--card);
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
      border: 1px solid var(--border);
    }
    h2 { margin-top: 0; font-size: 1.15rem; color: var(--primary); border-bottom: 2px solid var(--bg); padding-bottom: 0.5rem; }
    .form-group { margin-bottom: 0.95rem; }
    label { display: block; font-size: 0.9rem; font-weight: 600; margin-bottom: 0.25rem; }
    .hint { font-size: 0.78rem; color: var(--muted); display: block; margin-top: 0.2rem; }
    input {
      width: 100%;
      padding: 0.58rem 0.75rem;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 0.95rem;
    }
    input:focus { outline: none; border-color: var(--secondary); box-shadow: 0 0 0 3px rgba(30,136,229,0.15); }
    button {
      width: 100%;
      padding: 0.78rem;
      background: var(--primary);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      margin-top: 0.4rem;
    }
    button:hover { background: var(--secondary); }
    button:disabled { background: #94a3b8; cursor: not-allowed; }
    .ref-note {
      margin-top: 0.85rem;
      padding: 0.65rem 0.8rem;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 0.78rem;
      color: var(--muted);
      line-height: 1.45;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; font-size: 0.88rem; }
    th, td { padding: 0.65rem 0.45rem; text-align: left; border-bottom: 1px solid var(--border); }
    th { background: #f8fafc; color: var(--primary); font-weight: 600; }
    .highlight { font-weight: 700; color: var(--primary); }
    .chart-box { margin-top: 1.4rem; height: 265px; }
    .info-pill {
      background: #eef6ff;
      border-left: 4px solid var(--secondary);
      padding: 0.65rem 0.9rem;
      border-radius: 6px;
      font-size: 0.88rem;
      margin-bottom: 1rem;
    }
    footer {
      text-align: center;
      padding: 1.5rem 1rem;
      margin-top: 2rem;
      color: var(--muted);
      font-size: 0.9rem;
      border-top: 1px solid var(--border);
      background: var(--card);
    }
    footer strong { color: var(--primary); }
  </style>
</head>
<body>

<header>
  <h1>Teknisi Meteo</h1>
  <p>Kalkulator Estimasi Ketinggian Dasar Awan</p>
  <nav>
    <a href="index.html">Beranda</a>
    <a href="cloud-base-height.html" class="active">Ketinggian Dasar Awan</a>
  </nav>
</header>

<div class="container">
  <div class="grid">
    <div class="card">
      <h2>Data Pengamatan Cuaca</h2>
      <div class="form-group">
        <label for="temp">Suhu Udara (°C)</label>
        <input type="number" id="temp" step="0.1" value="31.0" />
        <span class="hint">Suhu udara yang terbaca di lokasi pengamatan</span>
      </div>
      <div class="form-group">
        <label for="td">Suhu Titik Embun (°C)</label>
        <input type="number" id="td" step="0.1" value="26.1" />
        <span class="hint">Suhu saat uap air mulai mengembun (nilainya tidak melebihi suhu udara)</span>
      </div>
      <div class="form-group">
        <label for="zSensor">Ketinggian Lokasi / Sensor Suhu (meter dpl)</label>
        <input type="number" id="zSensor" step="0.1" value="3.0" />
        <span class="hint">Ketinggian tanah atau alat ukur suhu di atas permukaan laut</span>
      </div>
      <div class="form-group">
        <label for="qfe">Tekanan Udara Setempat (hPa)</label>
        <input type="number" id="qfe" step="0.1" value="1006.7" />
        <span class="hint">Tekanan udara yang terbaca langsung pada alat barometer (QFE)</span>
      </div>
      <div class="form-group">
        <label for="zBaro">Ketinggian Alat Tekanan Udara (meter dpl)</label>
        <input type="number" id="zBaro" step="0.1" value="23.0" />
        <span class="hint">Ketinggian posisi barometer di atas permukaan laut</span>
      </div>

      <button id="btnHitung" onclick="analisisCloudBase()">Hitung Ketinggian Awan</button>

      <div class="ref-note">
        <strong>Referensi Ilmiah:</strong> Romps, D. M. (2017), <em>Journal of the Atmospheric Sciences</em> &amp; Bolton (1980)
      </div>
    </div>

    <div class="card">
      <h2>Hasil Perkiraan Ketinggian Dasar Awan</h2>
      <div class="info-pill" id="summaryInfo">Sedang menghitung data cuaca...</div>

      <table>
        <thead>
          <tr>
            <th>Hasil Perhitungan</th>
            <th>Romps (Udara Kering)</th>
            <th>Romps (Udara Lembap)</th>
            <th>Metode Bolton</th>
          </tr>
        </thead>
        <tbody id="resultTable"></tbody>
      </table>

      <div class="chart-box">
        <canvas id="cloudBaseChart"></canvas>
      </div>
    </div>
  </div>
</div>

<footer>
  <strong>Teknisi Meteo</strong> &bull; Dibuat oleh <strong>Daenk with Someone</strong>
</footer>

<script>
  let chartInstance = null;

  async function analisisCloudBase() {
    const btn = document.getElementById('btnHitung');
    const summaryInfo = document.getElementById('summaryInfo');

    const payload = {
      temp: document.getElementById('temp').value,
      td: document.getElementById('td').value,
      zSensor: document.getElementById('zSensor').value,
      qfe: document.getElementById('qfe').value,
      zBaro: document.getElementById('zBaro').value
    };

    btn.disabled = true;
    btn.textContent = "Sedang Menghitung...";

    try {
      const response = await fetch('/api/cloud-base', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Terjadi kesalahan pada data yang dimasukkan.");
        summaryInfo.innerHTML = `<span style="color:#dc2626;">Perhatian: ${data.error}</span>`;
        return;
      }

      summaryInfo.innerHTML =
        `Kelembapan Udara: <strong>${data.rh_percent}%</strong> &bull; ` +
        `Tekanan Udara Awal (pada ketinggian ${data.zSensor} m): <strong>${data.p0_hpa} hPa</strong>`;

      document.getElementById('resultTable').innerHTML = `
        <tr>
          <td>Suhu pada Dasar Awan</td>
          <td>${data.romps_dry.T_cb} °C</td>
          <td>${data.romps_moist.T_cb} °C</td>
          <td>${data.bolton.T_cb} °C</td>
        </tr>
        <tr>
          <td>Ketinggian Awan dari Tanah</td>
          <td class="highlight">${data.romps_dry.z_AGL} m</td>
          <td class="highlight">${data.romps_moist.z_AGL} m</td>
          <td class="highlight">${data.bolton.z_AGL} m</td>
        </tr>
        <tr>
          <td>Ketinggian Awan dari Permukaan Laut</td>
          <td class="highlight">${data.romps_dry.z_ASL} m</td>
          <td class="highlight">${data.romps_moist.z_ASL} m</td>
          <td class="highlight">${data.bolton.z_ASL} m</td>
        </tr>
        <tr>
          <td>Tekanan Udara pada Dasar Awan</td>
          <td>${data.romps_dry.p_cb} hPa</td>
          <td>${data.romps_moist.p_cb} hPa</td>
          <td>${data.bolton.p_cb} hPa</td>
        </tr>
      `;

      const ctx = document.getElementById('cloudBaseChart').getContext('2d');
      if (chartInstance) chartInstance.destroy();
      chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Dari Permukaan Tanah', 'Dari Permukaan Laut'],
          datasets: [
            { label: 'Romps (Udara Kering)', data: [data.romps_dry.z_AGL, data.romps_dry.z_ASL], backgroundColor: '#0f4c81' },
            { label: 'Romps (Udara Lembap)', data: [data.romps_moist.z_AGL, data.romps_moist.z_ASL], backgroundColor: '#1e88e5' },
            { label: 'Metode Bolton', data: [data.bolton.z_AGL, data.bolton.z_ASL], backgroundColor: '#64b5f6' }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, title: { display: true, text: 'Ketinggian Dasar Awan (meter)' } } }
        }
      });

    } catch (err) {
      summaryInfo.innerHTML = `<span style="color:#dc2626;">Gagal terhubung ke server perhitungan. Pastikan website dijalankan melalui Wrangler atau Cloudflare Pages.</span>`;
    } finally {
      btn.disabled = false;
      btn.textContent = "Hitung Ketinggian Awan";
    }
  }

  window.onload = analisisCloudBase;
</script>

</body>
</html>