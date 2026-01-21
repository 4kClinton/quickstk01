import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const generateUploadUrl = mutation({
    args: {},
    handler: async (ctx) => {
        return await ctx.storage.generateUploadUrl();
    },
});

export const saveKYCDocument = mutation({
    args: {
        userId: v.id("users"),
        storageId: v.id("_storage"),
        fileType: v.union(
            v.literal("passport_photo"),
            v.literal("id_front"),
            v.literal("id_back"),
            v.literal("kra_pin"),
            v.literal("business_permit")
        ),
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("kycDocuments", {
            userId: args.userId,
            storageId: args.storageId,
            fileType: args.fileType,
            status: "pending",
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });

        // Update user status
        await ctx.db.patch(args.userId, {
            kycStatus: "submitted",
            updatedAt: Date.now(),
        });
    },
});
