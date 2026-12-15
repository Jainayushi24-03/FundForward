import assert from "node:assert/strict";
import test from "node:test";
import { canAccess } from "../../src/lib/security/access";

test("only active users with the matching dashboard role have access", () => {
  const roles = ["DONOR", "FUNDRAISER", "ADMIN"] as const;
  for (const target of roles) {
    assert.equal(canAccess(null, target), false);
    for (const role of roles) {
      assert.equal(canAccess({ role, status: "ACTIVE" }, target), target === role);
      for (const status of ["SUSPENDED", "DEACTIVATED"]) {
        assert.equal(canAccess({ role, status }, target), false);
      }
    }
  }
});
