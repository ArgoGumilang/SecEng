# DevSecOps Pipeline Demo (Express.js)

Pipeline keamanan otomatis (GitHub Actions) yang memblokir merge saat menemukan
kerentanan pada aplikasi Express.js demo yang sengaja dibuat rentan.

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
                     semua lolos? -> merge diizinkan
```

## Kerentanan yang ditanam

| # | Kerentanan | File | Dideteksi oleh |
|---|-----------|------|----------------|
| 1 | Secret hardcoded | app.js | Gitleaks |
| 2 | SQL injection | app.js | Semgrep |
| 3 | Command injection | app.js | Semgrep |
| 4 | Reflected XSS | app.js | Semgrep |
| 5 | eval pada input user | app.js | Semgrep |
| 6 | Dependency dengan CVE (express, lodash, mysql2) | package.json | npm audit |
| 7 | Base image EOL / root user | Dockerfile | Trivy |

## Alur kerja

1. Branch `vulnerable`: pipeline GAGAL -> screenshot hasilnya.
2. Branch `fixed`: perbaiki satu per satu -> pipeline LULUS.
3. Catat hasil di tabel bawah.

## Hasil (isi setelah dijalankan)

| Scanner | Temuan sebelum | Temuan sesudah |
|---------|---------------|----------------|
| Gitleaks | ? | 0 |
| Semgrep | ? | 0 |
| npm audit | ? | 0 |
| Trivy | ? | 0 |

## Menjalankan lokal

```
docker build -t demo-app .
docker run --rm -p 3000:3000 demo-app
```

Endpoint `/user` butuh database MySQL; untuk keperluan pipeline, database
tidak wajib dijalankan.

> Peringatan: aplikasi ini rentan secara sengaja. Jangan dipublikasikan.
