-- better-auth >= 1.7 only signs in with a credential account whose accountId equals the user id.
-- Seeded accounts used a random accountId, so align them.
UPDATE "account" SET "accountId" = "userId" WHERE "providerId" = 'credential' AND "accountId" <> "userId";
