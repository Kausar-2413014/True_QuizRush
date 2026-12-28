# Catatan Library Frontend (FE-Library) — QuizRush

Dokumen ini mencatat daftar *library* frontend yang direncanakan untuk digunakan pada aplikasi `my-app` (Next.js).

---

## Daftar Library yang Akan Digunakan

| No | Library | Kegunaan | Rencana Penerapan di QuizRush |
|---:|---|---|---|
| 1 | **Zod** | Validasi skema & tipe data form | Validasi input form Login, Sign Up, Edit Profil (`/Account`), Buat/Edit Quiz (`/Createquiz`), serta form Kelas & Tugas. |
| 2 | **React Hook Form** | Manajemen state & validasi form | Integrasi bersama Zod (`@hookform/resolvers`) untuk mengelola form agar lebih rapi, minim re-render, dan mudah menampilkan pesan error. |
| 3 | **Axios** | *Fetching*, mengambil, dan mengirim data HTTP (API) | Alternatif/pengganti `fetch` pada `app/lib/api-client.ts` dengan dukungan *interceptor* untuk token JWT, penanganan error global (401/403), dan upload file (`FormData`). |
| 4 | **useDebounce** | Optimalisasi UX pencarian (*search*) | Menunda eksekusi filter/request pencarian saat pengguna mengetik pada *search bar* global (`DashboardNavbar`), pencarian `/Dashboard`, `/Shop`, `/Progress`, dan `/Admin`. |

---

## Rencana Instalasi

```bash
cd my-app
pnpm add zod react-hook-form @hookform/resolvers axios use-debounce
```

> **Catatan:** Saat ini *library* di atas belum terpasang di `my-app/package.json`. Daftar ini berfungsi sebagai acuan pengembangan selanjutnya.
