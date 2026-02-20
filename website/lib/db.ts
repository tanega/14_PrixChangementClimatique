import { DuckDBConnection, DuckDBInstance } from "@duckdb/node-api";
import path from "path";

const envDbPath = process.env.DUCKDB_PATH;
const defaultDbPath = path.join(process.cwd(), "../database/data.duckdb");
const DB_PATH = envDbPath || defaultDbPath;
const GEOJSON_PATH = path.join(
  process.cwd(),
  "public/geojson/communes.geojson",
);

let connectionPromise: Promise<DuckDBConnection> | null = null;

async function createConnection(): Promise<DuckDBConnection> {
  const instance = await DuckDBInstance.create(DB_PATH);
  const connection = await instance.connect();

  await connection.run(`INSTALL spatial`);
  await connection.run(`LOAD spatial`);

  return connection;
}

async function getConnection(): Promise<DuckDBConnection> {
  if (!connectionPromise) {
    connectionPromise = createConnection().catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  return connectionPromise;
}

async function communesTableExists(): Promise<boolean> {
  const connection = await getConnection();
  const result = await connection.runAndReadAll(`
    SELECT count(*) AS n
    FROM information_schema.tables
    WHERE table_name = 'communes'
  `);
  const rows = result.getRowObjects();
  return Number(rows[0]?.n) > 0;
}

async function initCommunes(): Promise<void> {
  const connection = await getConnection();
  await connection.run(`DROP TABLE IF EXISTS communes`);
  await connection.run(`
    CREATE TABLE communes AS
    SELECT
      com_code[1] AS com_code,
      com_name[1] AS com_name,
      com_current_code[1] AS com_current_code,
      dep_code[1] AS dep_code,
      dep_name[1] AS dep_name,
      reg_code[1] AS reg_code,
      reg_name[1] AS reg_name,
      arrdep_code[1] AS arrdep_code,
      arrdep_name[1] AS arrdep_name,
      epci_code[1] AS epci_code,
      epci_name[1] AS epci_name,
      ze2020_code[1] AS ze2020_code,
      ze2020_name[1] AS ze2020_name,
      bv2022_code[1] AS bv2022_code,
      bv2022_name[1] AS bv2022_name,
      com_name_upper,
      com_name_lower,
      com_area_code,
      com_type,
      com_is_mountain_area,
      com_siren_code,
      geo_point_2d
    FROM ST_Read('${GEOJSON_PATH}')
  `);
}

export { getConnection, communesTableExists, initCommunes };
