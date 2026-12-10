import test from "node:test";
import assert from "node:assert/strict";
import { validateMongoUri } from "../config/db.js";

test("accepts a complete Atlas connection string", () => {
  assert.doesNotThrow(() => validateMongoUri(
    "mongodb+srv://dbuser:secret@cluster0.example.mongodb.net/cravecart"
  ));
});

test("rejects Atlas URIs with missing database credentials", () => {
  assert.throws(
    () => validateMongoUri("mongodb+srv://:secret@cluster0.example.mongodb.net/cravecart"),
    /database username and password/
  );
});

test("rejects Atlas example hostnames that were not replaced", () => {
  assert.throws(
    () => validateMongoUri("mongodb+srv://dbuser:secret@CLUSTER.mongodb.net/cravecart"),
    /placeholder host/
  );
});

test("accepts local MongoDB URIs without credentials", () => {
  assert.doesNotThrow(() => validateMongoUri("mongodb://127.0.0.1:27017/cravecart"));
});
