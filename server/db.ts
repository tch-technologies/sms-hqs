import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

// Create a connection pool using individual environment variables
let poolConnection;

const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

try {
  if (dbConfig.host && dbConfig.user && dbConfig.password && dbConfig.database) {
    poolConnection = mysql.createPool(dbConfig);
  } else {
    console.warn("Database credentials are not fully set. Using dummy connection for preview.");
    poolConnection = {
      getConnection: () => { throw new Error("Database not connected"); },
      query: () => { throw new Error("Database not connected"); },
      execute: () => { throw new Error("Database not connected"); },
    } as any;
  }
} catch (e) {
  console.error("Failed to initialize database pool:", e);
  poolConnection = {
    getConnection: () => { throw new Error("Database not connected"); },
    query: () => { throw new Error("Database not connected"); },
    execute: () => { throw new Error("Database not connected"); },
  } as any;
}

export const db = drizzle(poolConnection, { schema, mode: 'default' });
