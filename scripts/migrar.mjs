// Aplica as migrações pendentes do banco, em ordem de nome de arquivo.
// Cada migração roda dentro de uma transação e fica registrada na tabela "migracoes",
// de modo que rodar o comando duas vezes não repete nada.
//
//   DATABASE_URL=postgres://... npm run migrar          aplica o que falta
//   DATABASE_URL=postgres://... npm run migrar -- --ver só lista o que falta
//   DATABASE_URL=postgres://... npm run migrar -- --marcar-ate=<arquivo.sql>
//        registra como já aplicadas as migrações até esse arquivo, inclusive, sem executá-las.
//        Use uma única vez, logo depois de restaurar um banco que já tem o esquema até ali;
//        em seguida rode o comando normal para aplicar o que vier depois.
import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) { console.error("Defina DATABASE_URL."); process.exit(1); }
const soVer = process.argv.includes("--ver");
const marcarAte = (process.argv.find((a) => a.startsWith("--marcar-ate=")) || "").split("=")[1] || "";

const dir = new URL("../netlify/database/migrations/", import.meta.url);
const arquivos = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

const cli = new pg.Client({ connectionString: url });
await cli.connect();
try {
  await cli.query(`CREATE TABLE IF NOT EXISTS migracoes (
    nome TEXT PRIMARY KEY,
    aplicada_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  const { rows } = await cli.query("SELECT nome FROM migracoes");
  const feitas = new Set(rows.map((r) => r.nome));
  const pendentes = arquivos.filter((f) => !feitas.has(f));

  if (!pendentes.length) { console.log("Nada pendente. " + feitas.size + " migrações já aplicadas."); process.exit(0); }
  console.log("Pendentes (" + pendentes.length + "):"); pendentes.forEach((f) => console.log("  " + f));
  if (soVer) process.exit(0);

  if (marcarAte) {
    if (!arquivos.includes(marcarAte)) { console.error("Não existe a migração " + marcarAte + "."); process.exit(1); }
    const marcar = pendentes.filter((f) => f <= marcarAte);
    for (const f of marcar) await cli.query("INSERT INTO migracoes(nome) VALUES($1)", [f]);
    console.log("Registradas como aplicadas, sem executar: " + marcar.length + ".");
    console.log("Rode o comando sem --marcar-ate para aplicar as seguintes.");
    process.exit(0);
  }

  for (const f of pendentes) {
    const sql = readFileSync(new URL(f, dir), "utf8");
    await cli.query("BEGIN");
    try {
      await cli.query(sql);
      await cli.query("INSERT INTO migracoes(nome) VALUES($1)", [f]);
      await cli.query("COMMIT");
      console.log("aplicada: " + f);
    } catch (e) {
      await cli.query("ROLLBACK");
      console.error("falhou em " + f + ": " + e.message);
      process.exit(1);
    }
  }
  console.log("Pronto.");
} finally { await cli.end(); }
