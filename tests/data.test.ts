import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CHALLENGES,
  LEGACY_TEAM_MAP,
  TEAMS,
  canonicalTeam,
} from "../src/data.ts";

describe("roster + challenge data", () => {
  it("has unique, non-empty team ids and names", () => {
    assert.ok(TEAMS.length > 0);
    assert.equal(new Set(TEAMS.map((t) => t.id)).size, TEAMS.length);
    assert.equal(new Set(TEAMS.map((t) => t.name)).size, TEAMS.length);
    for (const team of TEAMS) {
      assert.ok(team.id.trim().length > 0);
      assert.ok(team.name.trim().length > 0);
    }
  });

  it("has unique challenges with positive step targets", () => {
    assert.ok(CHALLENGES.length > 0);
    assert.equal(new Set(CHALLENGES.map((c) => c.id)).size, CHALLENGES.length);
    for (const challenge of CHALLENGES) {
      assert.ok(challenge.name.trim().length > 0);
      assert.ok(Number.isInteger(challenge.target) && challenge.target > 0);
    }
  });

  it("maps every legacy alias onto a canonical team", () => {
    const canonicalNames = new Set(TEAMS.map((t) => t.name));
    for (const [alias, target] of Object.entries(LEGACY_TEAM_MAP)) {
      assert.ok(canonicalNames.has(target), `${alias} -> ${target}`);
    }
  });
});

describe("canonicalTeam", () => {
  it("handles empty input", () => {
    assert.equal(canonicalTeam(undefined), "");
    assert.equal(canonicalTeam(null), "");
    assert.equal(canonicalTeam(""), "");
    assert.equal(canonicalTeam("   "), "");
  });

  it("normalises case and whitespace for canonical teams", () => {
    assert.equal(canonicalTeam("care"), "Care");
    assert.equal(canonicalTeam("  UEM  "), "UEM");
    assert.equal(canonicalTeam("cxe lt"), "CxE LT");
  });

  it("folds legacy aliases onto the current roster", () => {
    assert.equal(canonicalTeam("Threat Protection"), "MTP");
    assert.equal(canonicalTeam("purview / nishan"), "Purview");
    assert.equal(canonicalTeam("Shared Services / Kim"), "Shared Services");
  });

  it("passes unknown teams through unchanged", () => {
    assert.equal(canonicalTeam("Volunteers"), "Volunteers");
  });
});
