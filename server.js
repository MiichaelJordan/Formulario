const express = require("express");
const path = require("path");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Upload de imagens
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Banco de dados
if (!fs.existsSync("database.db")) fs.writeFileSync("database.db", "");
const db = new sqlite3.Database("database.db");

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS estabelecimentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_fantasia TEXT NOT NULL,
    cnpj TEXT,
    categoria TEXT NOT NULL,
    cep TEXT NOT NULL,
    rua TEXT,
    numero TEXT,
    complemento TEXT,
    referencia TEXT,
    telefone TEXT,
    site TEXT,
    dias_funcionamento TEXT,
    horario_abertura TEXT,
    horario_fechamento TEXT,
    imagem TEXT
  )`);
});

app.post("/salvar", upload.single("imagem"), (req, res) => {
  const {
    nome_fantasia,
    cnpj,
    categoria,
    cep,
    rua,
    numero,
    complemento,
    referencia,
    telefone,
    site,
    dias_funcionamento,
    horario_abertura,
    horario_fechamento,
  } = req.body;

  const imagem = req.file ? req.file.filename : null;

  if (!nome_fantasia || !categoria || !cep || !imagem) {
    return res.status(400).send("Campos obrigatórios não preenchidos!");
  }

  db.run(
    `INSERT INTO estabelecimentos (
      nome_fantasia, cnpj, categoria, cep, rua, numero, complemento,
      referencia, telefone, site, dias_funcionamento,
      horario_abertura, horario_fechamento, imagem
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nome_fantasia,
      cnpj,
      categoria,
      cep,
      rua,
      numero,
      complemento,
      referencia,
      telefone,
      site,
      dias_funcionamento,
      horario_abertura,
      horario_fechamento,
      imagem,
    ],
    (err) => {
      if (err) return res.status(500).send("Erro ao salvar no banco.");
      res.redirect("/");
    }
  );
});

app.listen(PORT, () =>
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`)
);
