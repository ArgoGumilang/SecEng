// Versi yang sudah diperbaiki dari aplikasi demo (branch "fixed").
const express = require("express");
const { execFile } = require("child_process");
const mysql = require("mysql2");

const app = express();
app.disable("x-powered-by");

// [Perbaikan 1] Secret dibaca dari environment variable, bukan di-hardcode
const API_SECRET_KEY = process.env.API_SECRET_KEY;

// Pool tidak membuka koneksi sampai ada query pertama
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: "app",
  password: process.env.DB_PASSWORD,
  database: "demo",
});

// [Perbaikan 2] Parameterized query -> input user tidak lagi menjadi bagian SQL
app.get("/user", (req, res) => {
  const name = String(req.query.name || "");
  db.query("SELECT * FROM users WHERE name = ?", [name], (err, rows) => {
    if (err) return res.status(500).json({ error: "database error" });
    res.json(rows);
  });
});

// [Perbaikan 3] execFile (tanpa shell) + validasi hostname dengan whitelist karakter
const HOSTNAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9.-]{0,252}$/;
app.get("/ping", (req, res) => {
  const host = String(req.query.host || "127.0.0.1");
  if (!HOSTNAME_RE.test(host)) {
    return res.status(400).json({ error: "invalid host" });
  }
  execFile("ping", ["-c", "1", host], (err, stdout) => {
    if (err) return res.status(502).json({ error: "ping failed" });
    res.type("text/plain").send(stdout);
  });
});

// [Perbaikan 4] Respons JSON, bukan HTML yang disusun dari input user
app.get("/hello", (req, res) => {
  res.json({ message: "Hello " + String(req.query.name || "world") });
});

// [Perbaikan 5] Endpoint /calc (eval pada input user) dihapus

app.listen(3000, "0.0.0.0", () => console.log("listening on :3000"));
