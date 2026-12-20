import fs from "fs";
import path from "path";
import crypto from "crypto";
import { neon } from "@neondatabase/serverless";
import { Customer, DatabaseSchema, SegmentRule } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function getNeonClient() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  return neon(url);
}

function createEmptyDb(): DatabaseSchema {
  return {
    tenants: [],
    users: [],
    stores: [],
    customers: [],
    segments: [],
    whatsappModules: [],
    templates: [],
    messageJobs: [],
    widgets: [],
    consentLogs: [],
    subscriptions: [],
    invoices: [],
    auditLogs: [],
    contactSubmissions: [],
    partnerApplications: [],
    surveyResponses: [],
    blogPosts: [],
    customerStories: [],
    processedWebhookKeys: [],
  };
}

export function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      const empty = createEmptyDb();
      fs.writeFileSync(DB_PATH, JSON.stringify(empty, null, 2), "utf-8");
      return empty;
    }
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return { ...createEmptyDb(), ...parsed };
  } catch {
    return createEmptyDb();
  }
}

export function writeDb(db: DatabaseSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf-8");
    fs.renameSync(tmpPath, DB_PATH);
  } catch {
    // Ignore read-only filesystem errors on serverless platforms (e.g. Vercel)
  }

  // Sync to Neon Postgres asynchronously when DATABASE_URL is configured
  const sql = getNeonClient();
  if (sql) {
    sql`
      INSERT INTO bikrichat_state (id, data, updated_at)
      VALUES ('primary', ${JSON.stringify(db)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    `.catch(() => {});
  }
}

export async function readDbAsync(): Promise<DatabaseSchema> {
  const sql = getNeonClient();
  if (sql) {
    try {
      const rows = (await sql`SELECT data FROM bikrichat_state WHERE id = 'primary' LIMIT 1`) as {
        data?: Partial<DatabaseSchema>;
      }[];
      if (rows.length > 0 && rows[0].data) {
        return { ...createEmptyDb(), ...rows[0].data };
      }
    } catch {
      // Fallback to local file store if Neon is unreachable
    }
  }
  return readDb();
}

export async function writeDbAsync(db: DatabaseSchema): Promise<void> {
  writeDb(db);
  const sql = getNeonClient();
  if (sql) {
    try {
      await sql`
        INSERT INTO bikrichat_state (id, data, updated_at)
        VALUES ('primary', ${JSON.stringify(db)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
      `;
    } catch {
      // Local JSON already persisted
    }
  }
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

export function generateSecret(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(18).toString("hex")}`;
}

export function appendAuditLog(
  db: DatabaseSchema,
  params: {
    tenantId: string;
    userId?: string;
    userEmail?: string;
    action: string;
    details: string;
  }
) {
  db.auditLogs.unshift({
    id: generateId("aud"),
    tenantId: params.tenantId,
    userId: params.userId,
    userEmail: params.userEmail,
    action: params.action,
    details: params.details,
    createdAt: new Date().toISOString(),
  });
}

/**
 * Parses a natural-language segmentation sentence into structured SegmentRules.
 * Example: "Hot Audience: ordered in the last 7 days" -> last_order_days <= 7
 */
export function parseNaturalLanguageSegment(sentence: string): SegmentRule[] {
  const lower = sentence.toLowerCase();
  const rules: SegmentRule[] = [];

  const daysMatch = lower.match(/last\s+(\d+)\s+days?/);
  if (daysMatch) {
    rules.push({
      field: "last_order_days",
      operator: "lte",
      value: Number(daysMatch[1]),
    });
  }

  const spentMatch = lower.match(/(?:spent|over|above|more than)\s+\$?(\d+)/);
  if (spentMatch) {
    rules.push({
      field: "total_spent",
      operator: "gte",
      value: Number(spentMatch[1]),
    });
  }

  const ordersMatch = lower.match(/(\d+)\+?\s+orders?/);
  if (ordersMatch) {
    rules.push({
      field: "order_count",
      operator: "gte",
      value: Number(ordersMatch[1]),
    });
  }

  if (lower.includes("never ordered") || lower.includes("no orders") || lower.includes("haven't ordered")) {
    rules.push({
      field: "order_count",
      operator: "eq",
      value: 0,
    });
  }

  if (lower.includes("whatsapp") || lower.includes("opted in") || lower.includes("consent")) {
    rules.push({
      field: "whatsapp_consent",
      operator: "eq",
      value: true,
    });
  }

  if (lower.includes("birthday")) {
    rules.push({
      field: "has_birthday",
      operator: "eq",
      value: true,
    });
  }

  if (rules.length === 0) {
    // Fallback to tag match on the last meaningful word
    const tokens = lower.replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((t) => t.length > 2);
    const keyword = tokens[tokens.length - 1] || "vip";
    rules.push({
      field: "tag",
      operator: "contains",
      value: keyword,
    });
  }

  return rules;
}

export function evaluateSegment(customers: Customer[], rules: SegmentRule[]): Customer[] {
  const now = Date.now();
  return customers.filter((customer) => {
    return rules.every((rule) => {
      if (rule.field === "order_count") {
        const count = customer.orders.length;
        const target = Number(rule.value);
        if (rule.operator === "gte") return count >= target;
        if (rule.operator === "lte") return count <= target;
        return count === target;
      }
      if (rule.field === "total_spent") {
        const spent = customer.orders.reduce((acc, o) => acc + o.amount, 0);
        const target = Number(rule.value);
        if (rule.operator === "gte") return spent >= target;
        if (rule.operator === "lte") return spent <= target;
        return spent === target;
      }
      if (rule.field === "last_order_days") {
        if (customer.orders.length === 0) return false;
        const latest = Math.max(...customer.orders.map((o) => new Date(o.createdAt).getTime()));
        const daysAgo = (now - latest) / (1000 * 60 * 60 * 24);
        const target = Number(rule.value);
        if (rule.operator === "lte") return daysAgo <= target;
        if (rule.operator === "gte") return daysAgo >= target;
        return Math.floor(daysAgo) === target;
      }
      if (rule.field === "whatsapp_consent") {
        return customer.whatsappConsent === Boolean(rule.value);
      }
      if (rule.field === "has_birthday") {
        return Boolean(customer.birthday) === Boolean(rule.value);
      }
      if (rule.field === "tag") {
        const val = String(rule.value).toLowerCase();
        return customer.tags.some((t) => t.toLowerCase().includes(val));
      }
      return true;
    });
  });
}
