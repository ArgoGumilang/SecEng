# DevSecOps Pipeline Demo (Express.js)

Pipeline keamanan otomatis (GitHub Actions) yang memblokir merge saat menemukan
kerentanan pada aplikasi Express.js demo yang sengaja dibuat rentan, lalu
membuktikan bahwa perbaikannya berhasil.

## Arsitektur

```
push / pull request
        |
        v
 +--------------+   +-----------+   +--------------+   +-----------+
 | Gitleaks     |   | Semgrep   |   | npm audit    |   | Trivy     |
 | secret scan  |   | SAST      |   | dependency   |   | container |
 +--------------+   +-----------+   +--------------+   +-----------+
        \               |                |                /
         +--------------+----------------+---------------+
                                |
              semua lolos? -> merge ke main diizinkan
              ada yang gagal? -> merge diblokir (ruleset + required checks)
```

## Bukti

- Sebelum perbaikan (semua check merah): [PR #1](https://github.com/ArgoGumilang/SecEng/pull/1)
- Sesudah perbaikan (semua check hijau): PR `fixed` -> isi link di sini
- Merge benar-benar diblokir saat check gagal: lihat `merge-blocked.png`

![Before: semua check gagal](docs/screenshots/before-checks-failed.png)
![Merge diblokir](docs/screenshots/merge-blocked.png)
![After: semua check lolos](docs/screenshots/after-checks-passed.png)

## Kerentanan yang ditanam dan perbaikannya

| # | Kerentanan | Dideteksi oleh | Perbaikan |
|---|-----------|----------------|-----------|
| 1 | Secret hardcoded di `app.js` | Gitleaks | Dibaca dari environment variable |
| 2 | SQL injection | Semgrep | Parameterized query |
| 3 | Command injection (`exec`) | Tidak terdeteksi Semgrep | `execFile` tanpa shell + validasi hostname |
| 4 | Reflected XSS | Semgrep | Respons JSON, bukan HTML dari input user |
| 5 | `eval` pada input user | Semgrep | Endpoint dihapus |
| 6 | Dependency dengan CVE (express, lodash, mysql2) | npm audit | Naik versi, lodash dihapus |
| 7 | Base image `node:14` (EOL) + root user | Trivy | `node:24-slim` + `USER node` |

## Hasil

| Scanner | Sebelum | Sesudah |
|---------|---------|---------|
| Gitleaks | 1 leak | ? |
| Semgrep | 5 temuan (3 kerentanan unik) | ? |
| npm audit | 9 (3 low, 5 high, 1 critical) | ? |
| Trivy (paket Node.js) | 53 (48 HIGH, 5 CRITICAL) | ? |

## Keterbatasan yang ditemukan

Semgrep tidak mendeteksi command injection di endpoint `/ping`, padahal
kerentanan itu sengaja ditanam. Scanner SAST otomatis tidak menangkap semua
celah, jadi code review manual dan lapisan pengaman lain tetap diperlukan.
Celah ini tetap diperbaiki di branch `fixed`.

## Menjalankan lokal

```
docker build -t demo-app .
docker run --rm -p 3000:3000 demo-app
```

Endpoint `/user` butuh database MySQL; untuk keperluan pipeline database
tidak wajib dijalankan.
