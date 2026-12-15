import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { prisma } from "../../src/lib/prisma";

test("fundraiser profile, independent review and campaign updates", async () => {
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
      throw rollback;
    }), error => error === rollback);
  } finally {
    await prisma.$disconnect();
  }
});
