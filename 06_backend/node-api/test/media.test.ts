import assert from "node:assert/strict";
import test from "node:test";

import { imageFor } from "../src/services/media.service.js";

test("media: foto tanaman dan gejala terbaca dari registry", () => {
  const plant = imageFor("plant", "Padi");
  assert.notEqual(plant, null);
  assert.equal(plant?.url, "/media/plants/padi.webp");
  assert.match(plant?.license ?? "", /CC|Public domain/i);
  assert.ok((plant?.sourceUrl ?? "").includes("commons.wikimedia.org"));

  const symptom = imageFor("symptom", "BercakDaun");
  assert.notEqual(symptom, null);
  assert.equal(symptom?.url, "/media/symptoms/bercak-daun.webp");
  assert.ok((symptom?.alt ?? "").length > 0);
});

test("media: entitas tanpa foto mengembalikan null", () => {
  assert.equal(imageFor("symptom", "MalaiPatah"), null);
  assert.equal(imageFor("plant", "TanamanTidakAda"), null);
});
