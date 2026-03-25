import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

const applicationTables = {
  products: defineTable({
    name: v.string(),
    description: v.string(),
    price: v.number(),
    category: v.string(),
    imageUrl: v.optional(v.string()),
    discount: v.optional(v.number()),
    inStock: v.boolean(),
    isActive: v.boolean(),
  }).index("by_category", ["category"]).index("by_active", ["isActive"]),

  orders: defineTable({
    productId: v.id("products"),
    productName: v.string(),
    customerName: v.string(),
    customerContact: v.string(),
    quantity: v.number(),
    totalPrice: v.number(),
    notes: v.optional(v.string()),
    status: v.string(),
    discordSent: v.boolean(),
  }),

  adminSettings: defineTable({
    key: v.string(),
    value: v.string(),
  }).index("by_key", ["key"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
