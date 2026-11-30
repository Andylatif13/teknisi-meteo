# 🌤️ Teknisi Meteo — Kalkulator Cuaca & Atmosfer Praktis

**Teknisi Meteo** adalah aplikasi web interaktif untuk melakukan perhitungan cuaca dan kondisi atmosfer secara cepat dan akurat berdasarkan data pengamatan permukaan. Dirancang dengan tampilan sederhana agar mudah digunakan oleh pelajar, pengamat cuaca, pegiat alam bebas, maupun masyarakat umum.

🔗 **Akses Aplikasi:** [https://teknisi-meteo.pages.dev](https://teknisi-meteo.pages.dev) *(sesuaikan dengan tautan Cloudflare Pages Anda)*

---

## ✨ Fitur Utama

### 1. Kalkulator Ketinggian Dasar Awan (*Cloud Base Height*)
Memperkirakan ketinggian mulai terbentuknya awan (baik diukur dari permukaan tanah maupun dari permukaan laut) berdasarkan data cuaca lokal:
* **Input Mudah Dipahami:** Cukup masukkan suhu udara, suhu titik embun, ketinggian lokasi, dan tekanan udara setempat.
* **Perbandingan 3 Metode Ilmiah:** Menampilkan hasil perbandingan antara metode **Romps (Udara Kering)**, **Romps (Udara Lembap)**, dan **Metode Bolton**.
* **Visualisasi Grafik Interaktif:** Dilengkapi grafik batang untuk membandingkan perkiraan ketinggian dasar awan secara visual.

### 2. Penyesuaian Tekanan Udara *(Segera Hadir)*
* Modul kalkulasi untuk menyesuaikan pembacaan tekanan udara stasiun cuaca (**QFE, QFF, dan QNH**) terhadap ketinggian wilayah.

---

## 🛠️ Teknologi & Arsitektur

Aplikasi ini memisahkan bagian tampilan (*frontend*) dan mesin perhitungan (*backend*) agar performa tetap ringan dan rumus kalkulasi berjalan aman di sisi server:

* **Frontend:** HTML5, CSS3, JavaScript, & Chart.js
* **Backend:** Cloudflare Pages Functions (Serverless API)
* **Hosting & Deployment:** Cloudflare Pages

---

## 📁 Struktur Proyek

```text
teknisi-meteo/
├── index.html                  # Halaman beranda utama
├── cloud-base-height.html      # Halaman kalkulator ketinggian dasar awan
├── functions/
│   └── api/
│       └── cloud-base.js       # Server API untuk mesin perhitungan cuaca
└── README.md                   # Dokumentasi proyek
```

---

## 📚 Referensi Ilmiah

Perhitungan meteorologi pada aplikasi ini mengacu pada publikasi ilmiah:
* **Romps, D. M. (2017).** *Exact Expression for the Lifting Condensation Level*. Journal of the Atmospheric Sciences.
* **Bolton, D. (1980).** *The Computation of Equivalent Potential Temperature*. Monthly Weather Review.

---

## 👤 Pembuat

Dikembangkan oleh **Daenk with Someone** &bull; *Teknisi Meteo*