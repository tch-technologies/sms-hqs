import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  // In a real scenario, we'd throw. For this preview environment without MySQL, 
  // we'll log a warning and let it fail gracefully if accessed.
  console.warn("DATABASE_URL is not set. MySQL connection will fail.");
}

export const poolConnection = mysql.createPool({
  uri: process.env.DATABASE_URL || "mysql://root:password@localhost:3306/student_db",
});

export const db = drizzle(poolConnection, { schema, mode: 'default' });
