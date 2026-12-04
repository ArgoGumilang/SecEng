// Aplikasi demo SENGAJA RENTAN - hanya untuk menguji pipeline DevSecOps.
// JANGAN dideploy ke internet.
const express = require("express");
const { exec } = require("child_process");
const mysql = require("mysql2");

const app = express();

// [Temuan 1] Secret hardcoded -> dideteksi Gitleaks
const API_SECRET_KEY = "a8f5f167f44f4964e6c998dee827110c";

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: "app",
  password: process.env.DB_PASSWORD,
  database: "demo",
});

// [Temuan 2] SQL injection (string concatenation) -> dideteksi Semgrep
app.get("/user", (req, res) => {
  const query = "SELECT * FROM users WHERE name = '" + req.query.name + "'";
  db.query(query, (err, rows) => res.json(err ? { error: err.message } : rows));
});

// [Temuan 3] Command injection (exec dengan input user) -> dideteksi Semgrep
app.get("/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (err, stdout) => res.send(stdout));
});

// [Temuan 4] Reflected XSS (input user langsung ke respons HTML) -> dideteksi Semgrep
app.get("/hello", (req, res) => {
  res.send("<h1>Hello " + req.query.name + "</h1>");
});

// [Temuan 5] eval pada input user -> dideteksi Semgrep
app.get("/calc", (req, res) => {
  res.send(String(eval(req.query.expr)));
});

app.listen(3000, "0.0.0.0", () => console.log("listening on :3000"));
