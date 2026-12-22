export type UserRole = "merchant_admin" | "merchant_member" | "partner" | "super_admin";

export type MessagingChannel = "messenger" | "instagram" | "whatsapp";

export type LocaleCode =
  | "en"
  | "tr"
  | "ar"
  | "de"
  | "es"
  | "pt-BR"
  | "fr"
  | "it"
  | "ru"
  | "id";

export interface Tenant {
  id: string;
  name: string;
  referredByPartnerId?: string;
  createdAt: string;
  dataRetentionDays: number;
}

export interface User {
  id: string;
  tenantId: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface Store {
  id: string;
  tenantId: string;
  name: string;
  domain: string;
  currency: string;
  timezone: string;
  webhookSecret: string;
  apiKey: string;
  whatsappNumber?: string;
  keepExistingWhatsappApp?: boolean;
  createdAt: string;
}

export interface CustomerOrder {
  id: string;
  amount: number;
  currency: string;
  status: "received" | "preparing" | "shipped" | "delivered" | "cancelled";
  trackingUrl?: string;
  items: string[];
  createdAt: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  storeId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  messengerId?: string;
  instagramId?: string;
  birthday?: string;
  messengerConsent?: boolean;
  instagramConsent?: boolean;
  whatsappConsent: boolean;
  emailConsent: boolean;
  consentUpdatedAt: string;
  orders: CustomerOrder[];
  tags: string[];
  createdAt: string;
}

export interface SegmentRule {
  field: "order_count" | "last_order_days" | "total_spent" | "whatsapp_consent" | "tag" | "has_birthday";
  operator: "gte" | "lte" | "eq" | "contains";
  value: string | number | boolean;
}

export interface Segment {
  id: string;
  tenantId: string;
  name: string;
  naturalLanguageQuery?: string;
  rules: SegmentRule[];
  createdAt: string;
}

export interface WhatsAppModuleConfig {
  id: string;
  tenantId: string;
  moduleSlug: string;
  enabled: boolean;
  delayMinutes: number;
  frequencyCapPerWeek: number;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // e.g. "22:00"
  quietHoursEnd: string;   // e.g. "08:00"
  templateId?: string;
  couponCode?: string;
  discountPercent?: number;
  chatFlowRules?: { keyword: string; reply: string; routeTo?: string }[];
  updatedAt: string;
}

export interface MessageTemplate {
  id: string;
  tenantId: string;
  name: string;
  category: "marketing" | "utility" | "authentication";
  language: LocaleCode;
  headerImageUrl?: string;
  body: string;
  urlButtonLabel?: string;
  urlButtonLink?: string;
  quickReplies: string[];
  status: "draft" | "pending_approval" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

export interface MessageJob {
  id: string;
  tenantId: string;
  storeId?: string;
  customerId?: string;
  channel?: MessagingChannel;
  recipientPhone: string;
  moduleSlug: string;
  templateId?: string;
  body: string;
  status: "queued" | "sent" | "delivered" | "read" | "clicked" | "failed" | "dead_letter";
  attempts: number;
  maxAttempts: number;
  attributedRevenue: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  id: string;
  tenantId: string;
  customerId?: string;
  channel: MessagingChannel;
  senderId: string;
  senderName: string;
  direction: "inbound" | "outbound";
  body: string;
  status: "received" | "sent" | "delivered" | "read" | "failed";
  replySource?: "manual" | "chat_flow" | "llm" | "campaign";
  error?: string;
  createdAt: string;
}

export interface ConsentLog {
  id: string;
  tenantId?: string;
  identifier: string; // phone, email, PSID, or IGSID
  channel: "messenger" | "instagram" | "whatsapp" | "email" | "sms" | "all";
  status: "opted_in" | "opted_out";
  source: "unsubscribe_page" | "keyword" | "merchant_admin" | "contact_form";
  evidence: string;
  createdAt: string;
}

export interface ModuleSubscription {
  id: string;
  tenantId: string;
  moduleSlug: string;
  moduleType: "whatsapp";
  status: "trialing" | "active" | "cancelled";
  monthlyPriceUsd: number;
  trialEndsAt: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  tenantId: string;
  amountUsd: number;
  status: "draft" | "paid" | "void";
  description: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  userId?: string;
  userEmail?: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneCountryCode: string;
  phone: string;
  website?: string;
  company?: string;
  referralSource?: string;
  message: string;
  privacyAccepted: boolean;
  marketingConsent: boolean;
  createdAt: string;
}

export interface PartnerApplication {
  id: string;
  name: string;
  email: string;
  company: string;
  website?: string;
  clientCount?: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  published: boolean;
  createdAt: string;
}

export interface CustomerStory {
  id: string;
  slug: string;
  companyName: string;
  industry: string;
  headline: string;
  summary: string;
  body: string;
  published: boolean;
  createdAt: string;
}

export interface DatabaseSchema {
  tenants: Tenant[];
  users: User[];
  stores: Store[];
  customers: Customer[];
  segments: Segment[];
  whatsappModules: WhatsAppModuleConfig[];
  templates: MessageTemplate[];
  messageJobs: MessageJob[];
  messages: ConversationMessage[];
  consentLogs: ConsentLog[];
  subscriptions: ModuleSubscription[];
  invoices: Invoice[];
  auditLogs: AuditLog[];
  contactSubmissions: ContactSubmission[];
  partnerApplications: PartnerApplication[];
  blogPosts: BlogPost[];
  customerStories: CustomerStory[];
  processedWebhookKeys: string[];
}
