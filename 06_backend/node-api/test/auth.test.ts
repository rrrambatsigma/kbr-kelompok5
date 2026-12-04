import assert from "node:assert/strict";
import test from "node:test";

import {
  hashPassword,
  normalizeEmail,
  validateEmail,
  validatePassword,
  verifyPassword,
} from "../src/services/auth.service.js";

test("auth: email dinormalisasi dan divalidasi", () => {
  assert.equal(normalizeEmail("  Petani@Example.COM "), "petani@example.com");
  assert.equal(validateEmail("petani@example.com"), true);
  assert.equal(validateEmail("bukan-email"), false);
});

test("auth: validasi panjang kata sandi", () => {
  assert.equal(validatePassword("pendek"), "Kata sandi minimal 8 karakter.");
  assert.equal(validatePassword("cukuppanjang"), null);
});

test("auth: hash scrypt bisa diverifikasi", async () => {
  const hash = await hashPassword("rahasia-tani-123");
  assert.match(hash, /^scrypt\$[0-9a-f]+\$[0-9a-f]+$/);
  assert.equal(await verifyPassword("rahasia-tani-123", hash), true);
  assert.equal(await verifyPassword("salah", hash), false);
});
