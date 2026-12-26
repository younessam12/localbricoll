import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  date,
  jsonb,
  doublePrecision,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ──────────────────────────────────────────────
// Users
// ──────────────────────────────────────────────
export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
  phone: varchar("phone", { length: 40 }),
  city: varchar("city", { length: 80 }),
  language: varchar("language", { length: 2 }).notNull().default("ar"),
  role: varchar("role", { length: 20 }).notNull().default("both"), // owner | renter | both
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  plan: varchar("plan", { length: 20 }).notNull().default("free"), // free | pro | business
  subscriptionStatus: varchar("subscription_status", { length: 20 }).notNull().default("inactive"), // inactive | active
  subscriptionStartAt: timestamp("subscription_start_at", { withTimezone: true }),
  subscriptionEndAt: timestamp("subscription_end_at", { withTimezone: true }),
  isAdmin: boolean("is_admin").notNull().default(false),
  isBlocked: boolean("is_blocked").notNull().default(false),
  accountStatus: varchar("account_status", { length: 20 }).notNull().default("active"),
  banReason: text("ban_reason"),
  bannedAt: timestamp("banned_at", { withTimezone: true }),
  fraudFlag: boolean("fraud_flag").notNull().default(false),
  verificationStatus: varchar("verification_status", { length: 20 }).notNull().default("unverified"), // unverified | pending | verified | rejected
  verificationRejectionReason: text("verification_rejection_reason"),
  identityStatus: varchar("identity_status", { length: 20 }).notNull().default("unverified"),
  identitySubmittedAt: timestamp("identity_submitted_at", { withTimezone: true }),
  identityReviewedAt: timestamp("identity_reviewed_at", { withTimezone: true }),
  identityRejectionReason: text("identity_rejection_reason"),
  identityNoticeSeenAt: timestamp("identity_notice_seen_at", { withTimezone: true }),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  ratingAvg: doublePrecision("rating_avg").notNull().default(0),
  rentalsCount: integer("rentals_count").notNull().default(0),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const subscriptionRequests = pgTable(
  "subscription_requests",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    plan: varchar("plan", { length: 20 }).notNull().default("pro"),
    status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | approved | cancelled
    paymentMethod: varchar("payment_method", { length: 40 }),
    receiptReference: text("receipt_reference"),
    subscriptionStartAt: timestamp("subscription_start_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
    durationMonths: integer("duration_months"),
    priceMad: integer("price_mad"),
    requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewedById: uuid("reviewed_by_id").references(() => users.id, { onDelete: "set null" }),
  },
  (t) => ({
    userIdx: index("subscription_requests_user_idx").on(t.userId),
    statusIdx: index("subscription_requests_status_idx").on(t.status),
  })
);

// ──────────────────────────────────────────────
// Identity Verifications
// ──────────────────────────────────────────────
export const identityVerifications = pgTable(
  "identity_verifications",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    documentType: varchar("document_type", { length: 20 }).notNull(), // id_card | passport
    idFrontImage: text("id_front_image").notNull(),
    idBackImage: text("id_back_image"),
    selfieImage: text("selfie_image").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | approved | rejected
    rejectionReason: text("rejection_reason"),
    reviewedById: uuid("reviewed_by_id").references(() => users.id, { onDelete: "set null" }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("identity_verifications_user_idx").on(t.userId),
    statusIdx: index("identity_verifications_status_idx").on(t.status),
  })
);

export const identityDocuments = pgTable(
  "identity_documents",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
    documentType: varchar("document_type", { length: 20 }).notNull().default("id_card"),
    idFrontUrl: text("id_front_url").notNull(),
    idBackUrl: text("id_back_url"),
    selfieUrl: text("selfie_url").notNull(),
    aiFaceScore: integer("ai_face_score"),
    aiOcrName: text("ai_ocr_name"),
    aiOcrCin: varchar("ai_ocr_cin", { length: 32 }),
    aiNameMatch: boolean("ai_name_match"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ createdIdx: index("identity_documents_created_idx").on(t.createdAt) })
);

// ──────────────────────────────────────────────
// Equipment
// ──────────────────────────────────────────────
export const equipment = pgTable(
  "equipment",
  {
    id: uuid().primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 180 }).notNull(),
    description: text("description").notNull(),
    category: varchar("category", { length: 40 }).notNull(),
    subcategory: varchar("subcategory", { length: 80 }),
    city: varchar("city", { length: 80 }).notNull(),
    address: varchar("address", { length: 220 }),
    priceDay: integer("price_day").notNull(),
    priceWeek: integer("price_week").notNull(),
    priceMonth: integer("price_month").notNull(),
    manufacturer: varchar("manufacturer", { length: 120 }),
    yearMade: integer("year_made"),
    weight: varchar("weight", { length: 60 }),
    consumption: varchar("consumption", { length: 120 }),
    images: jsonb("images").$type<string[]>().notNull().default([]),
    status: varchar("status", { length: 20 }).notNull().default("active"), // pending | active | rejected
    rejectionReason: text("rejection_reason"),
    featured: boolean("featured").notNull().default(false),
    views: integer("views").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    categoryIdx: index("equipment_category_idx").on(t.category),
    cityIdx: index("equipment_city_idx").on(t.city),
    statusIdx: index("equipment_status_idx").on(t.status),
    ownerIdx: index("equipment_owner_idx").on(t.ownerId),
  })
);

// ──────────────────────────────────────────────
// Bookings
// ──────────────────────────────────────────────
export const bookings = pgTable(
  "bookings",
  {
    id: uuid().primaryKey().defaultRandom(),
    equipmentId: uuid("equipment_id")
      .notNull()
      .references(() => equipment.id, { onDelete: "cascade" }),
    renterId: uuid("renter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    days: integer("days").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    dailyPrice: integer("daily_price").notNull(),
    subtotal: integer("subtotal").notNull(),
    insurance: boolean("insurance").notNull().default(false),
    insuranceAmount: integer("insurance_amount").notNull().default(0),
    commission: integer("commission").notNull().default(0),
    total: integer("total").notNull(),
    payout: integer("payout").notNull().default(0),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    equipmentIdx: index("bookings_equipment_idx").on(t.equipmentId),
    renterIdx: index("bookings_renter_idx").on(t.renterId),
    ownerIdx: index("bookings_owner_idx").on(t.ownerId),
    statusIdx: index("bookings_status_idx").on(t.status),
  })
);

// ──────────────────────────────────────────────
// Payments
// ──────────────────────────────────────────────
export const payments = pgTable("payments", {
  id: uuid().primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .unique()
    .references(() => bookings.id, { onDelete: "cascade" }),
  renterId: uuid("renter_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  commission: integer("commission").notNull().default(0),
  insuranceAmount: integer("insurance_amount").notNull().default(0),
  payout: integer("payout").notNull().default(0),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | held | paid | refunded
  method: varchar("method", { length: 60 }).notNull().default("بطاقة بنكية"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
});

// ──────────────────────────────────────────────
// Reviews
// ──────────────────────────────────────────────
export const reviews = pgTable("reviews", {
  id: uuid().primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .unique()
    .references(() => bookings.id, { onDelete: "cascade" }),
  equipmentId: uuid("equipment_id")
    .notNull()
    .references(() => equipment.id, { onDelete: "cascade" }),
  renterId: uuid("renter_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ──────────────────────────────────────────────
// Favorites
// ──────────────────────────────────────────────
export const favorites = pgTable(
  "favorites",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    equipmentId: uuid("equipment_id")
      .notNull()
      .references(() => equipment.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userEquipmentUnique: uniqueIndex("favorites_user_equipment_idx").on(t.userId, t.equipmentId),
  })
);

// ──────────────────────────────────────────────
// Messages
// ──────────────────────────────────────────────
export const messages = pgTable(
  "messages",
  {
    id: uuid().primaryKey().defaultRandom(),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    receiverId: uuid("receiver_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    equipmentId: uuid("equipment_id").references(() => equipment.id, { onDelete: "set null" }),
    content: text("content").notNull(),
    imageUrl: text("image_url"),
    read: boolean("read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    senderIdx: index("messages_sender_idx").on(t.senderId),
    receiverIdx: index("messages_receiver_idx").on(t.receiverId),
  })
);

// ──────────────────────────────────────────────
// Disputes
// ──────────────────────────────────────────────
export const disputes = pgTable("disputes", {
  id: uuid().primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id, { onDelete: "cascade" }),
  openedById: uuid("opened_by_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  againstId: uuid("against_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reason: varchar("reason", { length: 200 }).notNull(),
  description: text("description").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("open"), // open | resolved | closed
  resolution: text("resolution"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ──────────────────────────────────────────────
// Payouts
// ──────────────────────────────────────────────
export const payouts = pgTable("payouts", {
  id: uuid().primaryKey().defaultRandom(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  method: varchar("method", { length: 60 }).notNull().default("تحويل بنكي"),
  status: varchar("status", { length: 20 }).notNull().default("requested"), // requested | paid
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ──────────────────────────────────────────────
// Password Reset Tokens
// ──────────────────────────────────────────────
export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("password_reset_tokens_user_idx").on(t.userId),
  })
);

// ──────────────────────────────────────────────
// Private Site Owner Admin Config
// ──────────────────────────────────────────────
export const adminSettings = pgTable("admin_settings", {
  id: varchar("id", { length: 32 }).primaryKey(), // singleton: "owner"
  email: varchar("email", { length: 160 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  sessionVersion: integer("session_version").notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ownerAdmin = pgTable("owner_admin", {
  id: varchar("id", { length: 32 }).primaryKey().default("owner"),
  email: varchar("email", { length: 160 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  sessionVersion: integer("session_version").notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reports = pgTable("reports", {
  id: uuid().primaryKey().defaultRandom(),
  reporterId: uuid("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reportedUserId: uuid("reported_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  listingId: uuid("listing_id").references(() => equipment.id, { onDelete: "set null" }),
  commentId: uuid("comment_id"),
  reason: varchar("reason", { length: 80 }).notNull(),
  details: text("details").notNull(),
  evidenceUrls: jsonb("evidence_urls").$type<string[]>().notNull().default([]),
  status: varchar("status", { length: 20 }).notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  adminNote: text("admin_note"),
}, (t) => ({
  reportedIdx: index("reports_reported_user_idx").on(t.reportedUserId, t.createdAt),
  statusIdx: index("reports_status_created_idx").on(t.status, t.createdAt),
}));

export const appeals = pgTable("appeals", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  banAt: timestamp("ban_at", { withTimezone: true }).notNull(),
  message: text("message").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
}, (t) => ({
  userBanUnique: uniqueIndex("appeals_user_ban_unique").on(t.userId, t.banAt),
  statusIdx: index("appeals_status_created_idx").on(t.status, t.createdAt),
}));

export const accountNotifications = pgTable("account_notifications", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 180 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 30 }).notNull().default("moderation"),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  href: text("href"),
  listingId: uuid("listing_id").references(() => equipment.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  readAt: timestamp("read_at", { withTimezone: true }),
}, (t) => ({ userCreatedIdx: index("account_notifications_user_created_idx").on(t.userId, t.createdAt) }));

export const follows = pgTable("follows", {
  id: uuid().primaryKey().defaultRandom(),
  followerId: uuid("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followingId: uuid("following_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  pairUnique: uniqueIndex("follows_pair_unique").on(t.followerId, t.followingId),
  followingIdx: index("follows_following_idx").on(t.followingId, t.createdAt),
  followerIdx: index("follows_follower_idx").on(t.followerId, t.createdAt),
}));

export const listingComments = pgTable("listing_comments", {
  id: uuid().primaryKey().defaultRandom(),
  listingId: uuid("listing_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  parentId: uuid("parent_id"),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({ listingCreatedIdx: index("listing_comments_listing_created_idx").on(t.listingId, t.createdAt) }));

export const commentLikes = pgTable("comment_likes", {
  id: uuid().primaryKey().defaultRandom(),
  commentId: uuid("comment_id").notNull().references(() => listingComments.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({ pairUnique: uniqueIndex("comment_likes_pair_unique").on(t.commentId, t.userId) }));

export const blocks = pgTable("blocks", {
  id: uuid().primaryKey().defaultRandom(),
  blockerId: uuid("blocker_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  blockedId: uuid("blocked_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({ pairUnique: uniqueIndex("blocks_pair_unique").on(t.blockerId, t.blockedId) }));

export const chatPresence = pgTable("chat_presence", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  typingToId: uuid("typing_to_id").references(() => users.id, { onDelete: "cascade" }),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
});

// ──────────────────────────────────────────────
// Site Branding & Settings (Managed by Owner Admin)
// ──────────────────────────────────────────────
export const siteSettings = pgTable("site_settings", {
  id: varchar("id", { length: 32 }).primaryKey(), // singleton: "default"
  siteName: varchar("site_name", { length: 80 }).notNull().default("RENTIX.MA"),
  tagline: varchar("tagline", { length: 120 }).notNull().default("MATÉRIEL & CHANTIER"),
  logoUrl: text("logo_url"),
  heroPhotoUrl: text("hero_photo_url"),
  contactPhone: varchar("contact_phone", { length: 40 }).notNull().default("+212 522 00 00 00"),
  contactEmail: varchar("contact_email", { length: 120 }).notNull().default("support@localbrico.ma"),
  contactCity: varchar("contact_city", { length: 80 }).notNull().default("الدار البيضاء، المغرب"),
  announcementText: text("announcement_text"),
  announcementLink: text("announcement_link"),
  announcementEndsAt: timestamp("announcement_ends_at", { withTimezone: true }),
  announcementEnabled: boolean("announcement_enabled").notNull().default(false),
  announcementTranslations: jsonb("announcement_translations").$type<{ fr?: string; ar?: string; en?: string }>().notNull().default({}),
  promoBanners: jsonb("promo_banners").$type<Array<{
    id: string;
    copy: { fr: { label: string; title: string; subtitle: string; buttonText: string }; ar: { label: string; title: string; subtitle: string; buttonText: string }; en: { label: string; title: string; subtitle: string; buttonText: string } };
    buttonLink: string;
    backgroundColor: string;
    imageUrl: string | null;
    startsAt: string | null;
    endsAt: string | null;
    active: boolean;
    order: number;
  }>>().notNull().default([]),
  promoBannersConfigured: boolean("promo_banners_configured").notNull().default(false),
  planPrices: jsonb("plan_prices").$type<{ "1": number; "3": number; "6": number; "12": number }>().notNull().default({ "1": 99, "3": 249, "6": 449, "12": 799 }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ──────────────────────────────────────────────
// Live Visitor & Activity Logs
// ──────────────────────────────────────────────
export const activityLogs = pgTable(
  "activity_logs",
  {
    id: uuid().primaryKey().defaultRandom(),
    eventType: varchar("event_type", { length: 40 }).notNull(),
    path: varchar("path", { length: 240 }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    userName: varchar("user_name", { length: 120 }),
    userEmail: varchar("user_email", { length: 160 }),
    ip: varchar("ip", { length: 64 }),
    userAgent: text("user_agent"),
    meta: text("meta"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    createdIdx: index("activity_logs_created_idx").on(t.createdAt),
    eventIdx: index("activity_logs_event_idx").on(t.eventType),
  })
);

// ──────────────────────────────────────────────
// Relations
// ──────────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  equipment: many(equipment, { relationName: "owner_equipment" }),
  bookingsAsRenter: many(bookings, { relationName: "renter_bookings" }),
  bookingsAsOwner: many(bookings, { relationName: "owner_bookings" }),
  reviewsWritten: many(reviews, { relationName: "renter_reviews" }),
  favorites: many(favorites),
  payouts: many(payouts),
  sentMessages: many(messages, { relationName: "sent_messages" }),
  receivedMessages: many(messages, { relationName: "received_messages" }),
  disputesOpened: many(disputes, { relationName: "opened_disputes" }),
  disputesAgainst: many(disputes, { relationName: "against_disputes" }),
  identityVerifications: many(identityVerifications, { relationName: "user_verifications" }),
  reviewedVerifications: many(identityVerifications, { relationName: "reviewed_verifications" }),
  identityDocuments: many(identityDocuments),
  subscriptionRequests: many(subscriptionRequests),
}));

export const equipmentRelations = relations(equipment, ({ one, many }) => ({
  owner: one(users, { fields: [equipment.ownerId], references: [users.id], relationName: "owner_equipment" }),
  bookings: many(bookings),
  reviews: many(reviews),
  favorites: many(favorites),
}));

export const bookingsRelations = relations(bookings, ({ one, many: hasMany }) => ({
  equipment: one(equipment, { fields: [bookings.equipmentId], references: [equipment.id] }),
  renter: one(users, { fields: [bookings.renterId], references: [users.id], relationName: "renter_bookings" }),
  owner: one(users, { fields: [bookings.ownerId], references: [users.id], relationName: "owner_bookings" }),
  review: one(reviews, { fields: [bookings.id], references: [reviews.bookingId] }),
  disputes: hasMany(disputes),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  booking: one(bookings, { fields: [payments.bookingId], references: [bookings.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  equipment: one(equipment, { fields: [reviews.equipmentId], references: [equipment.id] }),
  renter: one(users, { fields: [reviews.renterId], references: [users.id], relationName: "renter_reviews" }),
  booking: one(bookings, { fields: [reviews.bookingId], references: [bookings.id] }),
}));

export const disputesRelations = relations(disputes, ({ one }) => ({
  booking: one(bookings, { fields: [disputes.bookingId], references: [bookings.id] }),
  opener: one(users, { fields: [disputes.openedById], references: [users.id], relationName: "opened_disputes" }),
  against: one(users, { fields: [disputes.againstId], references: [users.id], relationName: "against_disputes" }),
}));

export const payoutsRelations = relations(payouts, ({ one }) => ({
  owner: one(users, { fields: [payouts.ownerId], references: [users.id] }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
  equipment: one(equipment, { fields: [favorites.equipmentId], references: [equipment.id] }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, { fields: [messages.senderId], references: [users.id], relationName: "sent_messages" }),
  receiver: one(users, { fields: [messages.receiverId], references: [users.id], relationName: "received_messages" }),
  equipment: one(equipment, { fields: [messages.equipmentId], references: [equipment.id] }),
}));

export const identityVerificationsRelations = relations(identityVerifications, ({ one }) => ({
  user: one(users, { fields: [identityVerifications.userId], references: [users.id], relationName: "user_verifications" }),
  reviewer: one(users, { fields: [identityVerifications.reviewedById], references: [users.id], relationName: "reviewed_verifications" }),
}));

export const identityDocumentsRelations = relations(identityDocuments, ({ one }) => ({
  user: one(users, { fields: [identityDocuments.userId], references: [users.id] }),
}));

export const subscriptionRequestsRelations = relations(subscriptionRequests, ({ one }) => ({
  user: one(users, { fields: [subscriptionRequests.userId], references: [users.id] }),
  reviewer: one(users, { fields: [subscriptionRequests.reviewedById], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type Equipment = typeof equipment.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Dispute = typeof disputes.$inferSelect;
export type Payout = typeof payouts.$inferSelect;
export type IdentityVerification = typeof identityVerifications.$inferSelect;
export type SubscriptionRequest = typeof subscriptionRequests.$inferSelect;
