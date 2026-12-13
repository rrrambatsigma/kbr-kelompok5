import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import {
  CONDITION_THRESHOLD_RANGES,
  SWRL_M3_CONDITION_CLASSES,
} from "../src/services/knowledge.service.js";

test("kategori M3 yang dipetakan ke SWRL punya ambang dan kelas ontology", () => {
  const catalog = readFileSync(
    resolve(process.cwd(), "../../04_ontology/ontology_md.ttl"),
    "utf8"
  );

  for (const [condition, swrlClass] of Object.entries(
    SWRL_M3_CONDITION_CLASSES
  )) {
    assert.ok(
      CONDITION_THRESHOLD_RANGES[condition] !== undefined,
      `ambang kategori M3 tidak ditemukan: ${condition}`
    );
    assert.match(
      catalog,
      new RegExp(`kbr:${swrlClass}\\b`),
      `kelas SWRL tidak ditemukan di catalog: ${swrlClass}`
    );
  }
});

test("ambang pH M3 selaras dengan katalog SWRL", () => {
  assert.deepEqual(CONDITION_THRESHOLD_RANGES["KondisiTanahAsam"], {
    min: null,
    max: 6.5,
    unit: "pH",
  });
  assert.deepEqual(CONDITION_THRESHOLD_RANGES["KondisiTanahNetral"], {
    min: 6.5,
    max: 7.5,
    unit: "pH",
  });
  assert.deepEqual(CONDITION_THRESHOLD_RANGES["KondisiTanahBasa"], {
    min: 7.5,
    max: null,
    unit: "pH",
  });
});
