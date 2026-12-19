import { closeSync, mkdirSync, openSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import type { DatabaseSync } from "node:sqlite";

const create = /^CREATE (TABLE|INDEX) (?!IF NOT EXISTS)/i;
const addColumn = /^ALTER TABLE (\w+) ADD COLUMN (\w+)\b/i;

/**
 * Apply the hosted database migrations without replaying them: tables and indexes are
 * created only if missing, and ALTER TABLE adds only the columns a table lacks.
 */
export function migrate(db: DatabaseSync, folder?: string) {
  // Tests pass their own folder. The default stays statically scoped so builds trace only drizzle/.
  const files = (
    folder
      ? readdirSync(/* turbopackIgnore: true */ folder)
      : readdirSync(join(process.cwd(), "drizzle"))
  )
    .filter((name) => /^\d{4}_.+\.sql$/.test(name))
    .sort();
  for (const file of files) {
    const sql = folder
      ? readFileSync(/* turbopackIgnore: true */ join(folder, file), "utf8")
      : readFileSync(join(process.cwd(), "drizzle", file), "utf8");
    for (const statement of sql
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean)) {
      const alter = addColumn.exec(statement);
      if (alter) {
        const [, table, column] = alter;
        const columns = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
        if (columns.some((c) => c.name === column)) continue;
      }
      db.exec(statement.replace(create, "CREATE $1 IF NOT EXISTS "));
    }
  }
}

/**
 * Run one parameterized statement against the project database, applying migrations first.
 * The database lives outside public/ and survives Next builds and restarts.
 */
export async function runStatement(sql: string, values: string[]): Promise<number> {
  const { DatabaseSync } = await import("node:sqlite");
  const filename = resolve(
    /* turbopackIgnore: true */ process.env.DEVTREL_DB_PATH || ".data/inquiries.sqlite",
  );
  if (filename.startsWith(resolve("public") + sep)) {
    throw new Error("Choose a private directory for the inquiry database.");
  }

  mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  closeSync(openSync(/* turbopackIgnore: true */ filename, "a", 0o600));
  const db = new DatabaseSync(filename);
  try {
    db.exec("PRAGMA busy_timeout = 3000");
    migrate(db);
    return Number(db.prepare(sql).run(...values).changes);
  } finally {
    db.close();
  }
}

export const saveInquiry = runStatement;
