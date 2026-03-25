"use node";
import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

export const sendDiscordWebhook = internalAction({
  args: {
    orderId: v.id("orders"),
    productName: v.string(),
    customerName: v.string(),
    customerContact: v.string(),
    quantity: v.number(),
    totalPrice: v.number(),
    notes: v.string(),
  },
  handler: async (ctx, args) => {
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (!webhookUrl) {
      console.error("DISCORD_WEBHOOK_URL not set");
      return;
    }

    const embed = {
      title: "🛒 طلب جديد - COLT Store",
      color: 0x8b0000,
      fields: [
        { name: "📦 المنتج", value: args.productName, inline: true },
        { name: "👤 اسم الزبون", value: args.customerName, inline: true },
        { name: "📞 التواصل", value: args.customerContact, inline: true },
        { name: "🔢 الكمية", value: String(args.quantity), inline: true },
        { name: "💰 السعر الإجمالي", value: `$${args.totalPrice.toFixed(2)}`, inline: true },
        ...(args.notes ? [{ name: "📝 ملاحظات", value: args.notes, inline: false }] : []),
      ],
      footer: { text: `COLT Store • ${new Date().toLocaleString("ar-SA")}` },
      timestamp: new Date().toISOString(),
    };

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed] }),
    });

    if (response.ok) {
      await ctx.runMutation(internal.orders.markDiscordSent, { orderId: args.orderId });
    }
  },
});
