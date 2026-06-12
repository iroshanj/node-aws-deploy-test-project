import { Pool } from "pg";
import { env } from "./env";

const pool = new Pool({
    host: env.DB_HOST,
    port: Number(env.DB_PORT),
    user: env.DB_USER,
    password: String(env.DB_PASSWORD),
    database: env.DB_NAME,
});

export default pool;