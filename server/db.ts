import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

// Create a dummy connection pool if no URL is provided or connection fails
// This prevents the app from crashing in the preview environment
let poolConnection;

try {
  if (process.env.DATABASE_URL) {
    poolConnection = mysql.createPool({
      uri: process.env.DATABASE_URL,
    });
  } else {
    console.warn("DATABASE_URL is not set. Using dummy connection for preview.");
    // Create a dummy pool that will fail on query but allow app startup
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
