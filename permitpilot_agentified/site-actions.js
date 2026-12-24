// Exposes PermitPilot's source catalogue and project planner to the browser agent.
import { App } from "./js/app.js";

const PROJECT_TYPES = ["retail", "professional", "hospitality", "other"];
const SCOPE_PROPERTIES = {
  physicalWork: { type: "boolean", description: "Whether building, renovation or other physical work is planned." },
  changeOfUse: { type: "boolean", description: "Whether the use of the business location may change." },
  environmentalActivity: { type: "boolean", description: "Whether an activity that may affect the environment is planned." },
  newSign: { type: "boolean", description: "Whether advertising or signage will be placed or changed." },
  publicSpaceUse: { type: "boolean", description: "Whether the business will use public space, such as a terrace or market stall." },
  servesAlcohol: { type: "boolean", description: "Whether the business will sell or serve alcohol." },
};

function projectSchema(required = []) {
  return {
    type: "object",
    additionalProperties: false,
    required,
    properties: {
      projectType: { type: "string", enum: PROJECT_TYPES },
      municipality: { type: "string", minLength: 1, maxLength: 100 },
      projectName: { type: "string", maxLength: 80 },
      ...SCOPE_PROPERTIES,
    },
  };
}

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_permit_guidance",
      description: "Read PermitPilot's Netherlands jurisdiction, official source catalog, scope questions and coverage limitations.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getGuidance(),
    });
    actions.register({
      name: "build_project_plan",
      description: "Create a source-linked checklist from the visitor's project type and stated work scope. This is a planning aid, not a permit determination.",
      effect: "read",
      inputSchema: projectSchema(["projectType", "municipality"]),
      execute: (args) => App.page.buildProjectPlan(args),
    });
    actions.register({
      name: "draft_municipality_email",
      description: "Draft questions for the visitor to review and edit before sending to their municipality. This action never sends email.",
      effect: "read",
      inputSchema: projectSchema(["projectType", "municipality"]),
      execute: (args) => App.page.draftMunicipalityEmail(args),
    });
    actions.register({
      name: "save_project_plan",
      description: "Save a checklist derived from the supplied project details in this browser tab. Only use when the visitor explicitly asks to save it; it is reversible and clears on refresh.",
      effect: "write",
      inputSchema: projectSchema(["projectType", "municipality"]),
      execute: (args) => App.page.saveProjectPlan(args),
    });
    actions.register({
      name: "get_saved_project_plans",
      description: "Read the saved project checklists currently held in this browser tab.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getSavedPlans(),
    });
    actions.register({
      name: "remove_saved_project_plan",
      description: "Remove one saved PermitPilot checklist from this browser tab.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["planId"],
        properties: { planId: { type: "string", minLength: 1, maxLength: 12 } },
      },
      execute: (args) => App.page.removeSavedPlan(args),
    });
  }
}

export const registerActions = SiteActions.registerActions;
