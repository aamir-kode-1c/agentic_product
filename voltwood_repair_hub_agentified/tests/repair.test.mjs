import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

globalThis.document = {
  addEventListener() {},
  querySelector() { return null; },
};

const { App } = await import("../js/app.js");
const { registerActions } = await import("../site-actions.js");
const { AssistantMount } = await import("../site.js");

test("diagnostic gives a grounded checklist and repair recommendation", () => {
  const result = App.page.diagnose({
    appliance: "washing-machine",
    symptom: "leaking",
    urgency: "soon",
  });
  assert.equal(result.ok, true);
  assert.equal(result.recommendedServiceId, "appliance-diagnostic");
  assert.ok(result.checklist.length >= 3);
  assert.match(result.safety, /power/i);
});

test("repair value comparison applies its disclosed thresholds to visitor prices", () => {
  const repairFirst = App.page.assessRepairValue({
    appliance: "washing-machine",
    repairQuote: 200,
    replacementPrice: 500,
  });
  assert.equal(repairFirst.ok, true);
  assert.equal(repairFirst.recommendation, "repair-first");
  assert.equal(repairFirst.repairCostSharePercent, 40);
  assert.equal(repairFirst.priceDifference, 300);
  assert.equal(repairFirst.recommendedServiceId, "appliance-diagnostic");
  assert.match(repairFirst.caveat, /lifespan/i);

  const compareOptions = App.page.assessRepairValue({
    appliance: "refrigerator",
    repairQuote: 325,
    replacementPrice: 500,
  });
  assert.equal(compareOptions.repairCostSharePercent, 65);
  assert.equal(compareOptions.recommendation, "compare-options");
  assert.equal(compareOptions.recommendedServiceId, "cooling-repair");

  const aboveCompareThreshold = App.page.assessRepairValue({
    appliance: "refrigerator",
    repairQuote: 325.01,
    replacementPrice: 500,
  });
  assert.equal(aboveCompareThreshold.recommendation, "replacement-consideration");

  const replacement = App.page.assessRepairValue({
    appliance: "dishwasher",
    repairQuote: 400,
    replacementPrice: 500,
  });
  assert.equal(replacement.recommendation, "replacement-consideration");
  assert.equal(replacement.priceDifference, 100);
});

test("repair value comparison rejects unsupported appliances and invalid prices", () => {
  assert.equal(App.page.assessRepairValue({
    appliance: "gas-boiler",
    repairQuote: 100,
    replacementPrice: 500,
  }).ok, false);
  assert.equal(App.page.assessRepairValue({
    appliance: "dishwasher",
    repairQuote: 0.009,
    replacementPrice: 500,
  }).field, "repairQuote");
  assert.equal(App.page.assessRepairValue({
    appliance: "dishwasher",
    repairQuote: 100,
    replacementPrice: Infinity,
  }).field, "replacementPrice");
});

test("booking validates availability and the page version", () => {
  const state = App.page.getState();
  const date = state.availability[0].date;
  const valid = {
    serviceId: "appliance-diagnostic",
    date,
    time: "11:30",
    customerName: "Sam Lee",
    customerPhone: "555-0100",
    lastName: "Lee",
    problem: "Water leaks during the spin cycle",
    expectedVersion: state.pageVersion,
  };
  const checked = App.page.checkBooking(valid);
  assert.equal(checked.ok, true);

  const stale = { ...valid, expectedVersion: state.pageVersion + 99 };
  assert.equal(App.page.checkBooking(stale).ok, false);
});

test("booking, lookup and cancellation stay in page state", () => {
  const state = App.page.getState();
  const booked = App.page.bookDiagnostic({
    serviceId: "appliance-diagnostic",
    date: state.availability[0].date,
    time: "14:00",
    customerName: "Avery Khan",
    customerPhone: "555-0101",
    lastName: "Khan",
    problem: "Door seal leaks",
    expectedVersion: state.pageVersion,
  });
  assert.equal(booked.ok, true);
  assert.match(booked.code, /^VR-[A-Z0-9]{4}$/);

  const lookup = App.page.lookUpBooking({ code: booked.code, lastName: "Khan" });
  assert.equal(lookup.ok, true);
  assert.equal(lookup.status, "confirmed");

  const cancelled = App.page.cancelBooking({ code: booked.code, lastName: "Khan" });
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.status, "cancelled");
});

test("tool reservations are grounded and reversible", () => {
  const state = App.page.getState();
  const loan = App.page.reserveTool({
    toolId: "multimeter-kit",
    date: state.availability[0].date,
  });
  assert.equal(loan.ok, true);
  assert.equal(loan.status, "reserved");
  assert.equal(App.page.getState().loans.length, 1);
});

test("confirmation dialogs have specific repair words", () => {
  assert.equal(AssistantMount.DIALOGS.book_diagnostic.confirm, "Book the diagnostic");
  assert.equal(AssistantMount.DIALOGS.cancel_booking.confirm, "Cancel the booking");
});

test("network and manifest agree and the action module registers all tools", async () => {
  const network = JSON.parse(await readFile(new URL("../voltwood_repair_hub.network.json", import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
  assert.match(network.metadata.description, /Diagnose/i);
  assert.equal(manifest.networks[0].name, "voltwood_repair_hub");
  assert.deepEqual(
    manifest.networks[0].sample_queries,
    network.metadata.sample_queries,
  );
  assert.ok(manifest.actions.agentTools.includes("assess_repair_value"));
  assert.ok(network.tools.some((tool) => tool.name === "website_assess_repair_value"));

  const names = [];
  await registerActions({
    register(definition) { names.push(definition.name); },
  });
  assert.deepEqual(names, [
    "get_repair_hub_state",
    "run_diagnostic",
    "assess_repair_value",
    "reserve_tool",
    "book_diagnostic",
    "look_up_booking",
    "cancel_booking",
  ]);
});
