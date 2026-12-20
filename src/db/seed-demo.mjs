import dotenv from "dotenv";
import pg from "pg";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const { Pool } = pg;
dotenv.config({ path: ".env.local", quiet: true });
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required.");

const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 10_000, statement_timeout: 10_000 });
const listings = [
  {
    title: "Mini-pelle compacte — démonstration",
    description: "Mini-pelle compacte pour travaux de terrassement. Annonce de démonstration LocalBrico.",
    subcategory: "Terrassement",
    city: "Casablanca",
    day: 850,
    week: 5100,
    month: 16000,
    featured: true,
  },
  {
    title: "Bétonnière de chantier — démonstration",
    description: "Bétonnière fiable pour les petits et moyens chantiers. Annonce de démonstration LocalBrico.",
    subcategory: "Bétonnière",
    city: "Rabat",
    day: 180,
    week: 1080,
    month: 3400,
    featured: false,
  },
  {
    title: "Groupe électrogène — démonstration",
    description: "Groupe électrogène portable pour chantier et événements. Annonce de démonstration LocalBrico.",
    subcategory: "Électricité",
    city: "Marrakech",
    day: 250,
    week: 1500,
    month: 4700,
    featured: false,
  },
];

const client = await pool.connect();
try {
  await client.query("BEGIN");
  let result = await client.query(
    `INSERT INTO users (name, email, password_hash, city, role, verification_status)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (email) DO NOTHING RETURNING id`,
    [
      "LocalBrico Demo",
      "demo-preview@exemple.invalid",
      await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10),
      "Casablanca",
      "owner",
      "verified",
    ],
  );
  let ownerId = result.rows[0]?.id;
  if (!ownerId) {
    result = await client.query("SELECT id FROM users WHERE email = $1", ["demo-preview@exemple.invalid"]);
    ownerId = result.rows[0]?.id;
  }
  if (!ownerId) throw new Error("Could not create or find the demo owner.");

  let inserted = 0;
  for (const listing of listings) {
    const exists = await client.query(
      "SELECT id FROM equipment WHERE owner_id = $1 AND title = $2 LIMIT 1",
      [ownerId, listing.title],
    );
    if (exists.rowCount) continue;
    await client.query(
      `INSERT INTO equipment
       (owner_id, title, description, category, subcategory, city, price_day, price_week, price_month, manufacturer, images, status, featured)
       VALUES ($1, $2, $3, 'construction', $4, $5, $6, $7, $8, 'LocalBrico Demo', $9::jsonb, 'active', $10)`,
      [
        ownerId,
        listing.title,
        listing.description,
        listing.subcategory,
        listing.city,
        listing.day,
        listing.week,
        listing.month,
        JSON.stringify(["/banner-equipment.jpg"]),
        listing.featured,
      ],
    );
    inserted++;
  }
  await client.query("COMMIT");
  console.log(`Added ${inserted} demo listings. Existing data was left unchanged.`);
} catch (error) {
  await client.query("ROLLBACK");
  const message = String(error?.message ?? error).replace(databaseUrl, "[database URL redacted]");
  console.error(`Demo data setup failed: ${message}`);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
