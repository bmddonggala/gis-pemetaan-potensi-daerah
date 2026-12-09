# Website Pemetaan Potensi Desa Berbasis GIS

Aplikasi web *full-stack* untuk mengelola dan menampilkan peta interaktif potensi desa serta data spasial berbasis **GoLang**, **React (TypeScript)**, **Leaflet.js**, dan **Tailwind CSS**.

## Fitur Utama
- **Peta Interaktif & Editor Geometri (GIS):** Menampilkan peta dasar, *layer* batas/geometri wilayah, *marker* potensi desa, parser GeoJSON, serta editor geometri interaktif.
- **Autentikasi & RBAC:** Login berbasis JWT (JSON Web Token) dengan pengelolaan **Roles**, **Permissions**, dan **Users** serta *middleware* otorisasi.
- **Manajemen Data Potensi & Kategori:** Operasi CRUD lengkap untuk data peta (`Maps`), kategori potensi (`Categories`), dan pengaturan aplikasi (`Settings`), dilengkapi paginasi, pencarian, dan *filtering*.
- **Dashboard & Halaman Publik:** *Dashboard* statistik admin serta tampilan peta publik dengan *sidebar* kategori dan *map viewer*.
- **Siap Deployment VPS:** Disertai alur *build* dan *deployment* ke VPS Ubuntu menggunakan NGINX, `systemd`, dan SSL (Certbot / Let's Encrypt).

## Tech Stack
- **Backend:** GoLang, GORM, MySQL, JWT
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Leaflet.js, TanStack Query, Zustand, React Router
- **Infrastructure:** Ubuntu VPS, NGINX, `systemd`, Certbot / Let's Encrypt

## Panduan Singkat Menjalankan Lokal
1. **Clone / Unduh Source Code**
   ```bash
   git clone [https://github.com/bmddonggala/gis-pemetaan-potensi-daerah.git](https://github.com/bmddonggala/gis-pemetaan-potensi-daerah.git)
   cd gis-pemetaan-potensi-daerah
   ```
2. **Jalankan Backend (`backend-gis`)**
   - Salin file konfigurasi `.env` (jika ada `.env.example`) dan sesuaikan pengaturan database MySQL.
   - Masuk ke folder `backend-gis` lalu jalankan aplikasi GoLang.
3. **Jalankan Frontend (`frontend-gis`)**
   - Masuk ke folder `frontend-gis`, instal *dependencies* (`npm install`), lalu sesuaikan *base URL* API backend.
   - Jalankan server pengembangan (`npm run dev`).

## Lisensi
Dibagikan secara gratis sebagai referensi pembelajaran dan pengembangan (*open-source*).
