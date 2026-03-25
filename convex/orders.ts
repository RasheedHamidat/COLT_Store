import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";

export const place = mutation({
  args: {
    productId: v.id("products"),
    customerName: v.string(),
    customerContact: v.string(),
    quantity: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");

    const finalPrice = product.discount
      ? product.price * (1 - product.discount / 100)
      : product.price;
    const totalPrice = finalPrice * args.quantity;

    const orderId = await ctx.db.insert("orders", {
      productId: args.productId,
      productName: product.name,
      customerName: args.customerName,
      customerContact: args.customerContact,
      quantity: args.quantity,
      totalPrice,
      notes: args.notes,
      status: "pending",
      discordSent: false,
    });

    await ctx.scheduler.runAfter(0, internal.ordersActions.sendDiscordWebhook, {
      orderId,
      productName: product.name,
      customerName: args.customerName,
      customerContact: args.customerContact,
      quantity: args.quantity,
      totalPrice,
      notes: args.notes ?? "",
    });

    return orderId;
  },
});

export const markDiscordSent = internalMutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orderId, { discordSent: true });
  },
});

export const listOrders = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("orders").order("desc").collect();
  },
});
