import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

globalThis.document = {
  addEventListener() {},
  querySelector() { return null; },
};

const { PermitPilotPage } = await import("../js/app.js");
const { registerActions } = await import("../site-actions.js");
const { parseHocon } = await import("../runtime/hocon.js");
const { ActionRegistry } = await import("../runtime/actions.js");

const project = (overrides = {}) => ({
  projectType: "retail",
  municipality: "Utrecht",
  ...overrides,
});

test("project plans scope location and activity checks without deciding permit outcomes", () => {
  const page = new PermitPilotPage();
  const result = page.buildProjectPlan(project({
    projectName: "Canal-side shop",
    physicalWork: true,
    changeOfUse: true,
    environmentalActivity: true,
    newSign: true,
  }));

  assert.equal(result.ok, true);
  assert.equal(result.projectName, "Canal-side shop");
  assert.equal(result.jurisdiction, "The Netherlands");
  assert.equal(result.municipality, "Utrecht");
  assert.deepEqual([...new Set(result.steps.map((step) => step.topic))], [
    "KVK & business setup",
    "Municipality / APV",
    "Environment plan (omgevingsplan)",
    "Omgevingsloket",
  ]);
  assert.equal(result.steps.find((step) => step.id === "environmentCheck").status, "next");
  assert.equal(result.steps.find((step) => step.id === "environmentPlan").status, "verify");
  assert.match(result.steps.find((step) => step.id === "localRules").detail, /For Utrecht:/);
  assert.ok(result.steps.some((step) => step.sources.some((source) => source.url === "https://omgevingswet.overheid.nl/checken-aanvragen")));
  assert.match(result.caveat, /not a permit determination/i);
});

test("municipality is required and unselected activity checks remain conditional", () => {
  const page = new PermitPilotPage();
  assert.equal(page.buildProjectPlan({ projectType: "professional" }).field, "municipality");

  const result = page.buildProjectPlan(project({ projectType: "professional" }));
  assert.equal(result.ok, true);
  assert.equal(result.steps.find((step) => step.id === "environmentCheck").status, "conditional");
  assert.equal(result.steps.find((step) => step.id === "sector").status, "conditional");
  assert.equal(result.steps.find((step) => step.id === "publicSpace").status, "conditional");
  assert.equal(result.steps.find((step) => step.id === "alcohol").status, "conditional");
  assert.equal(result.scope.physicalWork, false);
});

test("hospitality, public-space use and alcohol scope surface relevant local checks", () => {
  const page = new PermitPilotPage();
  const result = page.buildProjectPlan(project({
    projectType: "hospitality",
    publicSpaceUse: true,
    servesAlcohol: true,
  }));

  assert.equal(result.steps.find((step) => step.id === "sector").status, "next");
  assert.equal(result.steps.find((step) => step.id === "publicSpace").status, "next");
  assert.equal(result.steps.find((step) => step.id === "alcohol").status, "next");
});

test("municipality email draft is scope-aware, editable text and never sent", () => {
  const page = new PermitPilotPage();
  const draft = page.draftMunicipalityEmail(project({
    projectName: "Canal Cafe",
    projectType: "hospitality",
    physicalWork: true,
    publicSpaceUse: true,
    servesAlcohol: true,
  }));

  assert.equal(draft.ok, true);
  assert.equal(draft.notSent, true);
  assert.match(draft.subject, /Canal Cafe.*Utrecht/);
  assert.match(draft.body, /environment plan/);
  assert.match(draft.body, /building or renovation work/);
  assert.match(draft.body, /public-space use/);
  assert.match(draft.body, /sell or serve alcohol/);
  assert.match(draft.body, /\[full business address and postcode\]/);
  assert.match(draft.recipientHint, /official website/);
  assert.doesNotMatch(draft.recipientHint, /@/);

  const safeDraft = page.draftMunicipalityEmail(project({
    projectName: "Studio\r\nBcc: someone@example.com",
    municipality: "Utrecht\nBcc: someone@example.com",
  }));
  assert.equal(safeDraft.ok, true);
  assert.doesNotMatch(safeDraft.subject, /[\r\n]/);
});

test("plan export includes topic-grouped checks, source links and open questions", () => {
  const page = new PermitPilotPage();
  const exported = page.buildPlanExport(project({
    projectName: "Canal-side shop",
    physicalWork: true,
    publicSpaceUse: true,
  }));

  assert.equal(exported.ok, true);
  assert.deepEqual(exported.topics.map((topic) => topic.title), [
    "KVK & business setup",
    "Municipality / APV",
    "Environment plan (omgevingsplan)",
    "Omgevingsloket",
  ]);
  assert.ok(exported.openQuestions.length >= exported.topics.length);
  assert.match(exported.summary, /Canal-side shop/);
  assert.match(exported.summary, /OPEN QUESTIONS TO CONFIRM/);
  assert.match(exported.summary, /https:\/\/omgevingswet\.overheid\.nl/);
  assert.match(exported.summary, /does not include a verified address or permit decision/i);
});

test("guidance uses Dutch official sources and preserves location-specific limitations", () => {
  const page = new PermitPilotPage();
  const guidance = page.getGuidance();
  const sourceIds = guidance.sources.map((source) => source.id);
  assert.ok(sourceIds.includes("kvk-registration"));
  assert.ok(sourceIds.includes("environment-plan"));
  assert.ok(sourceIds.includes("omgevingsloket"));
  assert.ok(sourceIds.includes("municipal-apv"));
  assert.ok(guidance.sources.every((source) => source.url.startsWith("https://")));
  assert.ok(guidance.sources.every((source) => source.checked === "2026-12-24"));
  assert.ok(guidance.limitations.some((limitation) => /does not verify the municipality/i.test(limitation)));
  const terms = guidance.dutchTerms;
  assert.ok(terms.some((term) => term.term === "APV (Algemene Plaatselijke Verordening)"));
  assert.ok(terms.some((term) => term.term === "omgevingsplan"));
  assert.ok(terms.some((term) => term.term === "Omgevingsloket"));
  assert.ok(terms.every((term) => term.sources.length && term.sources.every((source) => source.url.startsWith("https://"))));
});

test("project planning validates supported types, municipality and typed scope values", () => {
  const page = new PermitPilotPage();
  assert.equal(page.buildProjectPlan(project({ projectType: "food-service" })).field, "projectType");
  assert.equal(page.buildProjectPlan(project({ municipality: " " })).field, "municipality");
  assert.equal(page.buildProjectPlan(project({ municipality: "x".repeat(101) })).field, "municipality");
  assert.equal(page.buildProjectPlan(project({ servesAlcohol: "yes" })).field, "servesAlcohol");
  assert.equal(page.buildProjectPlan(project({ projectName: "x".repeat(81) })).field, "projectName");
});

test("saved plans are reversible and use page-local identifiers", () => {
  const page = new PermitPilotPage();
  const saved = page.saveProjectPlan(project({ projectType: "other", projectName: "Launch" }));
  assert.equal(saved.ok, true);
  assert.equal(saved.id, "PP-0001");
  assert.equal(page.getSavedPlans().length, 1);
  assert.deepEqual(page.removeSavedPlan({ planId: saved.id }), { ok: true, planId: saved.id });
  assert.equal(page.getSavedPlans().length, 0);
  assert.equal(page.removeSavedPlan({ planId: saved.id }).ok, false);
});

test("agent actions, network and manifest expose the same planner", async () => {
  const network = JSON.parse(await readFile(new URL("../permitpilot.network.json", import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
  const hocon = parseHocon(await readFile(new URL("../permitpilot.hocon", import.meta.url), "utf8"));
  assert.equal(manifest.networks[0].name, "permitpilot");
  assert.deepEqual(manifest.networks[0].sample_queries, network.metadata.sample_queries);
  assert.deepEqual(hocon.metadata.sample_queries, network.metadata.sample_queries);
  assert.ok(manifest.actions.agentTools.includes("build_project_plan"));
  assert.ok(manifest.actions.agentTools.includes("draft_municipality_email"));
  assert.ok(network.tools.some((tool) => tool.name === "website_build_project_plan"));
  assert.ok(network.tools.some((tool) => tool.name === "website_draft_municipality_email"));
  assert.deepEqual(
    network.tools.filter((tool) => tool.toolbox).map((tool) => tool.name).sort(),
    manifest.actions.agentTools.map((name) => `website_${name}`).sort(),
  );

  const definitions = [];
  await registerActions({ register(definition) { definitions.push(definition); } });
  assert.deepEqual(definitions.map((definition) => definition.name), [
    "get_permit_guidance",
    "build_project_plan",
    "draft_municipality_email",
    "save_project_plan",
    "get_saved_project_plans",
    "remove_saved_project_plan",
  ]);
  assert.equal(definitions.find((definition) => definition.name === "save_project_plan").effect, "write");
  for (const name of ["build_project_plan", "draft_municipality_email", "save_project_plan"]) {
    assert.deepEqual(definitions.find((definition) => definition.name === name).inputSchema.required, ["projectType", "municipality"]);
  }

  const registry = new ActionRegistry();
  const scope = { base: "https://permitpilot.example", network: "permitpilot" };
  await registerActions({ register(definition) { registry.register(scope, definition); } });
  assert.equal(registry.catalog(scope).length, definitions.length);
});
