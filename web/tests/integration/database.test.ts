import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { prisma } from "../../src/lib/prisma";

test("campaign lifecycle, finance and platform relations", async () => {
  const rollback = new Error("rollback test data");
  const slug = randomUUID();
  try {
    await assert.rejects(prisma.$transaction(async (db) => {
      const admin = await db.user.create({ data: { email: slug+"-admin@example.org", role: "ADMIN" } });
      const user = await db.user.create({
        data: {
          email: slug+"@example.org", role: "FUNDRAISER",
          profile: { create: { city: "Mumbai" } },
          kycVerifications: { create: { reviewer: { connect: { id: admin.id } } } }
        },
        include: { profile: true, kycVerifications: true }
      });
      assert.equal(user.profile?.city, "Mumbai");
      assert.equal(user.kycVerifications[0].reviewedById, admin.id);
      const campaign = await db.campaign.create({
        data: {
          title: "Test", slug, description: "Example", goalAmount: "150.25",
          category: { create: { name: slug, slug } },
          fundraiser: { connect: { id: user.id } },
          updates: { create: { title: "Update", content: "Test", authorId: user.id } }
        },
        include: { updates: true }
      });
      assert.equal(campaign.status, "DRAFT");
      assert.equal(campaign.updates.length, 1);
      const donation = await db.donation.create({
        data: { campaignId: campaign.id, amount: "10.25", idempotencyKey: slug }
      });
      const payment = await db.payment.create({
        data: {
          donationId: donation.id, providerOrderId: slug, idempotencyKey: slug,
          amount: donation.amount, status: "SUCCEEDED"
        }
      });
      const refund = await db.refund.create({
        data: { paymentId: payment.id, amount: "2.50", idempotencyKey: slug }
      });
      assert.equal(refund.amount.toFixed(2), "2.50");
      const withdrawal = await db.withdrawal.create({
        data: { campaignId: campaign.id, requestedById: user.id, amount: "5", idempotencyKey: slug }
      });
      assert.equal(withdrawal.status, "PENDING");
      const userId = user.id;
      const campaignId = campaign.id;
      const account = await db.bankAccount.create({
        data: { userId, providerReference: slug, lastFour: "0123" }
      });
      const destination = { bankAccountId: account.id, requestedById: userId };
      await db.withdrawal.update({ where: { id: withdrawal.id }, data: destination });
      await db.document.create({
        data: { ownerId: userId, kycId: user.kycVerifications[0].id, storageKey: slug, mediaType: "application/pdf" }
      });
      await db.fraudAnalysis.create({
        data: { campaignId, modelVersion: "test", score: 10, rationale: "Fixture" }
      });
      const chat = await db.chatSession.create({
        data: { userId, messages: { create: { role: "USER", content: "Hello" } } },
        include: { messages: true }
      });
      assert.equal(chat.messages.length, 1);
      await db.notification.create({ data: { userId, type: "UPDATE", message: "Test" } });
      await db.bookmark.create({ data: { campaignId, userId } });
      await db.comment.create({ data: { campaignId, authorId: userId, body: "Test" } });
      const report = await db.report.create({ data: { campaignId, reporterId: userId, reason: "Example" } });
      assert.equal(report.status, "OPEN");
      await db.auditLog.create({
        data: { actorId: userId, action: "CREATE", entityType: "Report", entityId: report.id }
      });
      const event = { provider: "test", eventId: slug, eventType: "paid", paymentId: payment.id };
      const inserted = await db.webhookEvent.createMany({ data: [event, event], skipDuplicates: true });
      assert.equal(inserted.count, 1);
      await db.$executeRawUnsafe("SAVEPOINT owner_check");
      await assert.rejects(
        db.withdrawal.update({ where: { id: withdrawal.id }, data: { requestedById: admin.id } }),
        { code: "P2003" }
      );
      await db.$executeRawUnsafe("ROLLBACK TO SAVEPOINT owner_check");
      await db.expense.create({
        data: { campaignId: campaign.id, recordedById: user.id, description: "Supplies",
          incurredAt: new Date(), amount: "1.25" }
      });
      throw rollback;
    }), error => error === rollback);
  } finally {
    await prisma.$disconnect();
  }
});
