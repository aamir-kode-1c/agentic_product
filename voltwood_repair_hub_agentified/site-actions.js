// Registers Voltwood Repair Hub operations with the agent runtime.
import { App } from "./js/app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.diagnoseAction());
    actions.register(SiteActions.assessRepairValueAction());
    actions.register(SiteActions.reserveToolAction());
    actions.register(SiteActions.bookAction());
    actions.register(SiteActions.lookUpAction());
    actions.register(SiteActions.cancelAction());
  }

  static readStateAction() {
    return {
      name: "get_repair_hub_state",
      description: "Read today's date, the repair services, diagnostic prices, tool library, available dates and times, current bookings and tool loans, page facts and unsupported services. Call it before answering or making a booking.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static diagnoseAction() {
    return {
      name: "run_diagnostic",
      description: "Create a safe grounded diagnostic checklist for an appliance and symptom. Does not inspect or repair the item.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["appliance", "symptom", "urgency"],
        properties: {
          appliance: { type: "string", enum: ["washing-machine", "dishwasher", "refrigerator", "small-appliance"] },
          symptom: { type: "string", enum: ["leaking", "not-starting", "unusual-noise", "not-cooling", "other"] },
          urgency: { type: "string", enum: ["today", "soon", "flexible"] },
        },
      },
      execute: (args) => App.page.diagnose(args),
    };
  }

  static assessRepairValueAction() {
    return {
      name: "assess_repair_value",
      description: "Compare a visitor-provided repair quote with a comparable replacement price using Voltwood's clearly disclosed demo heuristic. Does not estimate repair costs or guarantee repair success.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["appliance", "repairQuote", "replacementPrice"],
        properties: {
          appliance: { type: "string", enum: ["washing-machine", "dishwasher", "refrigerator", "small-appliance"] },
          repairQuote: { type: "number", minimum: 0.01, maximum: 100000 },
          replacementPrice: { type: "number", minimum: 0.01, maximum: 100000 },
        },
      },
      execute: (args) => App.page.assessRepairValue(args),
    };
  }

  static reserveToolAction() {
    return {
      name: "reserve_tool",
      description: "Reserve a listed tool for an available date. This is reversible on the page; no customer details are collected.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["toolId", "date"],
        properties: {
          toolId: { type: "string", enum: App.page.toolIds() },
          date: { type: "string", format: "date" },
        },
      },
      execute: (args) => App.page.reserveTool(args),
    };
  }

  static bookAction() {
    return {
      name: "book_diagnostic",
      description: "Book a diagnostic for the listed service, date and time. Ask for the required details, read get_repair_hub_state in the same turn for the current version, and let the browser confirm before it runs.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["serviceId", "date", "time", "customerName", "customerPhone", "lastName", "expectedVersion"],
        properties: {
          serviceId: { type: "string", enum: App.page.catalogIds() },
          date: { type: "string", format: "date" },
          time: { type: "string", enum: ["09:00", "11:30", "14:00", "16:30"] },
          customerName: { type: "string", minLength: 1, maxLength: 80 },
          customerPhone: { type: "string", minLength: 7, maxLength: 30 },
          lastName: { type: "string", minLength: 1, maxLength: 80 },
          problem: { type: "string", maxLength: 300 },
          expectedVersion: { type: "integer", minimum: 0 },
        },
      },
      execute: (args) => App.page.bookDiagnostic(args),
    };
  }

  static lookUpAction() {
    return {
      name: "look_up_booking",
      description: "Look up a booking by code and last name. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["code", "lastName"],
        properties: {
          code: { type: "string", minLength: 3, maxLength: 12 },
          lastName: { type: "string", minLength: 1, maxLength: 80 },
        },
      },
      execute: (args) => App.page.lookUpBooking(args),
    };
  }

  static cancelAction() {
    return {
      name: "cancel_booking",
      description: "Cancel a confirmed booking. The browser asks for confirmation before this action runs.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["code", "lastName"],
        properties: {
          code: { type: "string", minLength: 3, maxLength: 12 },
          lastName: { type: "string", minLength: 1, maxLength: 80 },
        },
      },
      execute: (args) => App.page.cancelBooking(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
