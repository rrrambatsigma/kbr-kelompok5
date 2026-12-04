import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";

import { closePool, query } from "../src/db/pool.js";
import {
  authenticate,
  createSession,
  createUser,
  deleteSession,
  getUserBySessionToken,
} from "../src/services/auth.service.js";

const integrationEnabled = (process.env.DATABASE_URL ?? "").trim() !== "";

test(
  "auth integration: register, duplicate, login, session, logout",
  { skip: !integrationEnabled },
  async () => {
    const email = `integration-${randomUUID()}@example.com`;
    const password = "rahasia-integrasi-123";
    let userId: string | null = null;

    try {
      const user = await createUser({
        name: "Integration Test",
        email,
        password,
      });
      userId = user.id;
      assert.equal(user.email, email);

      await assert.rejects(
        () =>
          createUser({
            name: "Duplicate Test",
            email,
            password,
          }),
        /sudah terdaftar/i
      );

      const authenticated = await authenticate(email, password);
      assert.equal(authenticated.id, user.id);

      await assert.rejects(
        () => authenticate(email, "password-salah"),
        /salah/i
      );

      const session = await createSession(user.id);
      const current = await getUserBySessionToken(session.token);
      assert.equal(current?.id, user.id);

      const userRow = await query<{ password_hash: string }>(
        "SELECT password_hash FROM users WHERE id = $1",
        [user.id]
      );
      assert.match(userRow.rows[0]?.password_hash ?? "", /^scrypt\$/);
      assert.notEqual(userRow.rows[0]?.password_hash, password);

      const sessionRow = await query<{ token_hash: string }>(
        "SELECT token_hash FROM sessions WHERE user_id = $1",
        [user.id]
      );
      assert.notEqual(sessionRow.rows[0]?.token_hash, session.token);

      await query(
        "UPDATE sessions SET expires_at = now() - interval '1 minute' WHERE user_id = $1",
        [user.id]
      );
      assert.equal(await getUserBySessionToken(session.token), null);

      await deleteSession(session.token);
      assert.equal(await getUserBySessionToken(session.token), null);
    } finally {
      if (userId !== null) {
        await query("DELETE FROM users WHERE id = $1", [userId]);
      }
      await closePool();
    }
  }
);
