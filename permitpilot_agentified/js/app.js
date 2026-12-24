const SOURCES = [
  {
    id: "business-permits",
    title: "Permits for your business",
    authority: "Business.gov.nl",
    url: "https://business.gov.nl/business-location/establishing-or-relocating-a-business/permits-for-your-business/",
    fact: "Permit needs depend on the business, profession and activities. The guide separates environment and planning permits, municipality permits, and sector-specific permits.",
    checked: "2026-12-24",
  },
  {
    id: "business-registration",
    title: "Registering your business",
    authority: "Business.gov.nl",
    url: "https://business.gov.nl/starting-your-business/registering-your-business/",
    fact: "Business.gov.nl explains that starting a business involves registration with KVK and, depending on the situation, possibly the Netherlands Tax Administration.",
    checked: "2026-12-24",
  },
  {
    id: "business-taxes",
    title: "Filing business tax returns",
    authority: "Business.gov.nl",
    url: "https://business.gov.nl/finance-and-taxes/filing-tax-returns/",
    fact: "Tax responsibilities depend on the business and the entrepreneur's circumstances; use official tax guidance rather than assuming one registration path.",
    checked: "2026-12-24",
  },
  {
    id: "environment-plan",
    title: "Environment plan and business location",
    authority: "Business.gov.nl",
    url: "https://business.gov.nl/business-location/environment-plan/",
    fact: "The municipality's environment plan sets out what is permitted at a location; check the exact site and proposed activity.",
    checked: "2026-12-24",
  },
  {
    id: "omgevingsloket",
    title: "Environment and planning permit check",
    authority: "Dutch government Omgevingsloket",
    url: "https://omgevingswet.overheid.nl/checken-aanvragen",
    fact: "The official portal provides permit and notification checks, location-specific rules and application routes under the Environment and Planning Act.",
    checked: "2026-12-24",
  },
  {
    id: "municipal-apv",
    title: "Municipal General Local By-law (APV)",
    authority: "Ondernemersplein / Netherlands Enterprise Agency",
    url: "https://ondernemersplein.overheid.nl/wetten-en-regels/algemene-plaatselijke-verordening-apv/",
    fact: "Every municipality has its own APV for local public-order and safety rules; examples include terraces, markets, parking and advertising.",
    checked: "2026-12-24",
  },
  {
    id: "local-regulations",
    title: "Search local rules by municipality or postcode",
    authority: "Dutch government Local Regulations portal",
    url: "https://lokaleregelgeving.overheid.nl/zoeken",
    fact: "The official portal lets users search published rules from municipalities, provinces, water boards and regional authorities, including by postcode.",
    checked: "2026-12-24",
  },
  {
    id: "kvk-registration",
    title: "KVK Business Register",
    authority: "Netherlands Chamber of Commerce (KVK)",
    url: "https://www.kvk.nl/inschrijven/",
    fact: "KVK provides business-registration routes and information; whether registration applies depends on the entrepreneur's circumstances.",
    checked: "2026-12-24",
  },
];

const PROJECT_TYPES = {
  retail: "Retail shop",
  professional: "Professional services",
  hospitality: "Hospitality business",
  other: "Other small business",
};

const CHECK_TOPICS = {
  kvk: "KVK & business setup",
  municipality: "Municipality / APV",
  environmentPlan: "Environment plan (omgevingsplan)",
  omgevingsloket: "Omgevingsloket",
};

const DUTCH_TERMS = [
  {
    term: "gemeente",
    meaning: "Municipality: the local government responsible for many location-specific rules and services.",
    sourceIds: ["local-regulations", "municipal-apv"],
  },
  {
    term: "APV (Algemene Plaatselijke Verordening)",
    meaning: "A municipality's General Local By-law. Its rules vary by municipality and may cover local activities such as terraces, markets and advertising.",
    sourceIds: ["municipal-apv"],
  },
  {
    term: "omgevingsplan",
    meaning: "The municipality's environment plan. Check the exact location and proposed business activity; this guide does not determine whether a use is allowed.",
    sourceIds: ["environment-plan"],
  },
  {
    term: "Omgevingsloket",
    meaning: "The official online portal for checking location-specific permit and notification requirements and following the relevant application route.",
    sourceIds: ["omgevingsloket"],
  },
  {
    term: "omgevingsvergunning",
    meaning: "Environment and planning permit. Whether one is needed depends on the specific activity and location; use the official check rather than assuming.",
    sourceIds: ["omgevingsloket", "business-permits"],
  },
  {
    term: "melding",
    meaning: "Notification to an authority about an activity. A notification is not the same as a permit; follow the official check for the requirements that apply.",
    sourceIds: ["omgevingsloket"],
  },
  {
    term: "KVK / Handelsregister",
    meaning: "KVK is the Netherlands Chamber of Commerce; the Handelsregister is its Business Register. Registration requirements depend on the business and circumstances.",
    sourceIds: ["kvk-registration", "business-registration"],
  },
  {
    term: "aanvraag",
    meaning: "Application or request. Submitting an application does not itself mean it has been approved.",
    sourceIds: ["omgevingsloket"],
  },
];

const OPEN_QUESTIONS = {
  jurisdiction: (municipality) => `Which authority is responsible for this exact business address in ${municipality}?`,
  registration: () => "Which KVK registration and tax steps apply to my legal form and circumstances?",
  localRules: (municipality) => `Which permits, notifications or exemptions in ${municipality}'s local rules could apply to my activities?`,
  environmentPlan: () => "Is my proposed business use consistent with the environment plan for this exact address?",
  environmentCheck: () => "For my planned activities at this address, does Omgevingsloket show a permit, notification or other requirement?",
  sector: () => "Which additional requirements apply to this profession or sector?",
  publicSpace: () => "Which local rules and application steps apply to my proposed use of public space?",
  alcohol: () => "If I plan to sell or serve alcohol, which official guidance and local procedure should I follow?",
  assistance: () => "Which municipal department or official source should I contact to confirm unresolved questions?",
};

const singleLine = (value) => value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();

const GUIDANCE_STEPS = {
  jurisdiction: {
    topicId: "municipality",
    title: "Confirm the municipality and exact business location",
    detail: "The municipality name is visitor-provided and has not been verified. Rules depend on the exact address and the competent local authority.",
    sourceIds: ["business-permits", "local-regulations"],
    when: "Before committing to a location",
  },
  registration: {
    topicId: "kvk",
    title: "Check KVK registration and tax follow-up",
    detail: "Most businesses register with KVK and may also need to register with the Netherlands Tax Administration. Confirm which route applies to your legal form and situation.",
    sourceIds: ["business-registration", "kvk-registration", "business-taxes"],
    when: "Before starting business activities",
  },
  localRules: {
    topicId: "municipality",
    title: "Check local rules for the selected municipality",
    detail: "Each gemeente has its own APV. Search for the municipality's rules and ask the gemeente whether your activities need a permit, notification or exemption.",
    sourceIds: ["municipal-apv", "local-regulations"],
    when: "For the municipality where the business will operate",
  },
  environmentPlan: {
    topicId: "environmentPlan",
    title: "Check the location's environment plan (omgevingsplan)",
    detail: "The municipality's environment plan sets out what is allowed at a location. Check the proposed business use against the exact site's rules.",
    sourceIds: ["environment-plan", "omgevingsloket"],
    when: "For every business location",
  },
  environmentCheck: {
    topicId: "omgevingsloket",
    title: "Run the activity and location through Omgevingsloket",
    detail: "Use the official check with the exact address and planned activities. Follow its result for whether a permit, notification or no further action applies; PermitPilot does not run the check.",
    sourceIds: ["omgevingsloket", "business-permits"],
    when: "If building, renovating, changing use, placing advertising or carrying out an activity that may affect the environment",
  },
  sector: {
    topicId: "municipality",
    title: "Check sector-specific licences",
    detail: "Some professions and sectors have additional rules. Hospitality businesses may need to check municipal operating, alcohol and terrace requirements; this demo does not determine which apply.",
    sourceIds: ["business-permits", "municipal-apv"],
    when: "If operating in a regulated profession or sector",
  },
  publicSpace: {
    topicId: "municipality",
    title: "Check permissions for using public space",
    detail: "Terraces, market stalls, pavement displays and similar uses may be covered by local APV rules. Ask the municipality about the proposed location and activity.",
    sourceIds: ["municipal-apv", "local-regulations"],
    when: "If using a terrace, stall or other public space",
  },
  alcohol: {
    topicId: "municipality",
    title: "Check alcohol-sale or serving requirements",
    detail: "If the business will sell or serve alcohol, verify the current national and municipal requirements with the responsible authorities. PermitPilot does not assess eligibility.",
    sourceIds: ["business-permits", "municipal-apv"],
    when: "If selling or serving alcohol",
  },
  assistance: {
    topicId: "municipality",
    title: "Confirm open questions with the municipality",
    detail: "Rules and permit routes can differ between municipalities. Contact the gemeente directly if the official tools or local regulations do not resolve your question.",
    sourceIds: ["business-permits", "local-regulations"],
    when: "Optional; recommended when uncertain",
  },
};

export class PermitPilotPage {
  constructor() {
    this.savedPlans = [];
    this.nextPlanNumber = 1;
  }

  getGuidance() {
    return {
      jurisdiction: "The Netherlands; local rules depend on the municipality and location",
      lastChecked: "2026-12-24",
      projectTypes: Object.entries(PROJECT_TYPES).map(([id, name]) => ({ id, name })),
      sources: SOURCES.map((source) => ({ ...source })),
      dutchTerms: DUTCH_TERMS.map(({ sourceIds, ...term }) => ({
        ...term,
        sources: sourceIds.map((sourceId) => {
          const source = SOURCES.find((entry) => entry.id === sourceId);
          return { title: source.title, authority: source.authority, url: source.url };
        }),
      })),
      scopeQuestions: [
        "Which municipality and exact location will the business use?",
        "Will you build, renovate, change the use or carry out an activity that may affect the environment?",
        "Will you use public space, install advertising or serve alcohol?",
      ],
      limitations: [
        "This guide is not a permit decision, legal advice or a complete list of approvals.",
        "PermitPilot does not verify the municipality, query an address in Omgevingsloket, submit applications or contact an authority.",
        "Sector-specific requirements, including food safety, alcohol eligibility, fire and professional licences, require separate official checks.",
      ],
    };
  }

  buildProjectPlan(details) {
    if (!details || !Object.hasOwn(PROJECT_TYPES, details.projectType)) {
      return { ok: false, reason: "Choose a supported small-business project type.", field: "projectType" };
    }
    if (typeof details.municipality !== "string" || !details.municipality.trim() || details.municipality.trim().length > 100) {
      return { ok: false, reason: "Enter the municipality where the business will operate (100 characters or fewer).", field: "municipality" };
    }
    if (details.projectName !== undefined && (typeof details.projectName !== "string" || details.projectName.trim().length > 80)) {
      return { ok: false, reason: "Project name must be 80 characters or fewer.", field: "projectName" };
    }
    for (const field of ["physicalWork", "changeOfUse", "environmentalActivity", "newSign", "publicSpaceUse", "servesAlcohol"]) {
      if (details[field] !== undefined && typeof details[field] !== "boolean") {
        return { ok: false, reason: `The ${field} scope choice must be true or false.`, field };
      }
    }

    const hasEnvironmentScope = Boolean(
      details.physicalWork
      || details.changeOfUse
      || details.environmentalActivity
      || details.newSign,
    );
    const municipality = details.municipality.trim();
    const steps = [
      this.makeStep("registration", "verify", municipality),
      this.makeStep("jurisdiction", "verify", municipality),
      this.makeStep("localRules", "verify", municipality),
      this.makeStep("sector", details.projectType === "hospitality" ? "next" : "conditional", municipality),
      this.makeStep("publicSpace", details.publicSpaceUse ? "next" : "conditional", municipality),
      this.makeStep("alcohol", details.servesAlcohol ? "next" : "conditional", municipality),
      this.makeStep("assistance", "optional", municipality),
      this.makeStep("environmentPlan", "verify", municipality),
      this.makeStep("environmentCheck", hasEnvironmentScope ? "next" : "conditional", municipality),
    ];

    return {
      ok: true,
      projectName: details.projectName?.trim() || PROJECT_TYPES[details.projectType],
      projectType: details.projectType,
      projectTypeLabel: PROJECT_TYPES[details.projectType],
      municipality,
      jurisdiction: "The Netherlands",
      scope: {
        physicalWork: Boolean(details.physicalWork),
        changeOfUse: Boolean(details.changeOfUse),
        environmentalActivity: Boolean(details.environmentalActivity),
        newSign: Boolean(details.newSign),
        publicSpaceUse: Boolean(details.publicSpaceUse),
        servesAlcohol: Boolean(details.servesAlcohol),
      },
      steps,
      caveat: "This is a source-linked planning checklist, not a permit determination. Local rules depend on your municipality, exact address and activity; confirm the current result with the responsible authorities.",
    };
  }

  draftMunicipalityEmail(details) {
    const plan = this.buildProjectPlan(details);
    if (!plan.ok) return plan;

    const projectName = singleLine(plan.projectName);
    const projectType = singleLine(plan.projectTypeLabel).toLowerCase();
    const municipality = singleLine(plan.municipality);
    const subjectProject = details.projectName?.trim() ? `${projectName} (${projectType})` : projectType;
    const questions = [
      `How can I check whether the proposed ${projectType} use is compatible with the environment plan at [full business address and postcode]?`,
      "Should I use Omgevingsloket for this location and these activities, and are there municipality-specific permits or notifications I should check?",
    ];

    if (plan.scope.physicalWork) questions.push("For the planned building or renovation work, which official checks and supporting documents should I review?");
    if (plan.scope.changeOfUse) questions.push("For the proposed change of use, what location-specific process or review should I follow?");
    if (plan.scope.environmentalActivity) questions.push("For the planned activity that may affect the environment, which official check or notification route should I use?");
    if (plan.scope.newSign) questions.push("For the planned advertising or signage, are there municipality-specific rules or APV checks for its location?");
    if (plan.scope.publicSpaceUse) questions.push("For the planned public-space use, such as a terrace or stall, which local rules and application steps should I check?");
    if (plan.projectType === "hospitality") questions.push("For a hospitality business, which local operating or sector-specific requirements should I verify?");
    if (plan.scope.servesAlcohol) questions.push("If I plan to sell or serve alcohol, which official guidance and local procedure should I consult?");

    questions.push(
      "What documents should I prepare, and where can I find the current application, fee and processing-time information?",
      "If another department or authority handles any of these questions, could you please direct me to the right contact?",
    );

    return {
      ok: true,
      notSent: true,
      recipientHint: `Find the relevant department's contact details on ${municipality}'s official website.`,
      subject: `Question about a planned ${subjectProject} in ${municipality}`,
      body: [
        "Dear [relevant municipal department],",
        "",
        `I am planning ${projectName} (${projectType}) in ${municipality}. I would appreciate guidance on the official checks for the exact location and planned activities.`,
        "",
        "Could you please advise:",
        ...questions.map((question) => `- ${question}`),
        "",
        "Thank you,",
        "[Your name]",
      ].join("\n"),
    };
  }

  buildPlanExport(details) {
    const plan = this.buildProjectPlan(details);
    if (!plan.ok) return plan;

    const topics = Object.entries(CHECK_TOPICS)
      .map(([id, title]) => ({
        id,
        title,
        steps: plan.steps.filter((step) => step.topicId === id),
      }))
      .filter((topic) => topic.steps.length);
    const openQuestions = topics.flatMap((topic) => topic.steps.map((step) => ({
      topic: topic.title,
      status: step.status,
      question: step.openQuestion,
    })));
    const projectName = singleLine(plan.projectName);
    const municipality = singleLine(plan.municipality);
    const statusLabel = (status) => status === "next" ? "Review next" : status === "conditional" ? "Conditional" : status === "optional" ? "Optional" : "Verify";
    const generatedOn = new Date().toISOString().slice(0, 10);
    const lines = [
      "PERMITPILOT — BUSINESS PROJECT PLANNING SUMMARY",
      `Project: ${projectName}`,
      `Municipality: ${municipality}, Netherlands`,
      `Prepared: ${generatedOn}`,
      "",
      "CHECKLIST BY TOPIC",
    ];

    for (const topic of topics) {
      lines.push("", topic.title);
      for (const step of topic.steps) {
        lines.push(`- [ ] ${step.title} (${statusLabel(step.status)})`);
        lines.push(`  ${step.when}: ${step.detail}`);
        for (const source of step.sources) lines.push(`  Source: ${source.title} — ${source.url}`);
      }
    }

    lines.push("", "OPEN QUESTIONS TO CONFIRM");
    for (const item of openQuestions) lines.push(`- [${item.topic}; ${statusLabel(item.status)}] ${item.question}`);
    lines.push("", plan.caveat, "This summary does not include a verified address or permit decision.");

    return {
      ok: true,
      projectName,
      municipality,
      generatedOn,
      topics,
      openQuestions,
      caveat: plan.caveat,
      summary: lines.join("\n"),
    };
  }

  makeStep(id, status, municipality) {
    const step = GUIDANCE_STEPS[id];
    return {
      id,
      topicId: step.topicId,
      topic: CHECK_TOPICS[step.topicId],
      title: step.title,
      openQuestion: OPEN_QUESTIONS[id](singleLine(municipality)),
      detail: id === "localRules"
        ? `For ${municipality}: ${step.detail}`
        : step.detail,
      when: step.when,
      status,
      sources: step.sourceIds.map((sourceId) => {
        const source = SOURCES.find((entry) => entry.id === sourceId);
        return { title: source.title, authority: source.authority, url: source.url, checked: source.checked };
      }),
    };
  }

  saveProjectPlan(details) {
    const plan = this.buildProjectPlan(details);
    if (!plan.ok) return plan;
    const savedPlan = {
      id: `PP-${String(this.nextPlanNumber++).padStart(4, "0")}`,
      ...plan,
    };
    this.savedPlans.push(savedPlan);
    this.notifySavedPlansChanged();
    return this.copyPlan(savedPlan);
  }

  removeSavedPlan(details) {
    const index = this.savedPlans.findIndex((plan) => plan.id === details?.planId);
    if (index === -1) return { ok: false, reason: "No saved project matched that plan ID.", field: "planId" };
    const [removed] = this.savedPlans.splice(index, 1);
    this.notifySavedPlansChanged();
    return { ok: true, planId: removed.id };
  }

  getSavedPlans() {
    return this.savedPlans.map((plan) => this.copyPlan(plan));
  }

  notifySavedPlansChanged() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("permitpilot:saved-plans-changed"));
    }
  }

  copyPlan(plan) {
    return { ...plan, scope: { ...plan.scope }, steps: plan.steps.map((step) => ({ ...step, sources: step.sources.map((source) => ({ ...source })) })) };
  }
}

export class App {
  static page = new PermitPilotPage();
}

if (typeof window !== "undefined") {
  window.PermitPilot = App;
}

function renderPlan(plan, target) {
  target.replaceChildren();
  const heading = document.createElement("h3");
  heading.textContent = `${plan.projectName} · ${plan.municipality}, Netherlands`;
  target.append(heading);

  const notice = document.createElement("p");
  notice.className = "plan-caveat";
  notice.textContent = plan.caveat;
  target.append(notice);

  for (const [topicId, topic] of Object.entries(CHECK_TOPICS)) {
    const topicSteps = plan.steps.filter((step) => step.topicId === topicId);
    if (!topicSteps.length) continue;

    const group = document.createElement("section");
    group.className = "check-topic";
    const topicHeading = document.createElement("h4");
    topicHeading.textContent = topic;
    group.append(topicHeading);
    const list = document.createElement("ol");
    list.className = "plan-list";
    for (const step of topicSteps) {
      const item = document.createElement("li");
      const status = document.createElement("span");
      status.className = `step-status status-${step.status}`;
      status.textContent = step.status === "next" ? "Review next" : step.status === "conditional" ? "If it applies" : step.status === "optional" ? "Optional" : "Verify";
      const title = document.createElement("h5");
      title.textContent = step.title;
      const detail = document.createElement("p");
      detail.textContent = `${step.when}: ${step.detail}`;
      item.append(status, title, detail);
      const sources = document.createElement("ul");
      sources.className = "source-links";
      for (const source of step.sources) {
        const sourceItem = document.createElement("li");
        const link = document.createElement("a");
        link.href = source.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = `${source.title} · ${source.authority}`;
        sourceItem.append(link);
        sources.append(sourceItem);
      }
      item.append(sources);
      list.append(item);
    }
    group.append(list);
    target.append(group);
  }
}

function renderPrintablePlan(exportData, target) {
  target.replaceChildren();
  const heading = document.createElement("h1");
  heading.textContent = "PermitPilot planning summary";
  const project = document.createElement("p");
  project.textContent = `Project: ${exportData.projectName}`;
  const location = document.createElement("p");
  location.textContent = `Municipality: ${exportData.municipality}, Netherlands · Prepared: ${exportData.generatedOn}`;
  const caveat = document.createElement("p");
  caveat.className = "print-caveat";
  caveat.textContent = `${exportData.caveat} This summary does not include a verified address or permit decision.`;
  target.append(heading, project, location, caveat);

  const checklistHeading = document.createElement("h2");
  checklistHeading.textContent = "Checklist by topic";
  target.append(checklistHeading);
  for (const topic of exportData.topics) {
    const topicHeading = document.createElement("h3");
    topicHeading.textContent = topic.title;
    target.append(topicHeading);
    const steps = document.createElement("ul");
    for (const step of topic.steps) {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = `[${step.status === "next" ? "Review next" : step.status === "conditional" ? "Conditional" : step.status === "optional" ? "Optional" : "Verify"}] ${step.title}`;
      const detail = document.createElement("p");
      detail.textContent = `${step.when}: ${step.detail}`;
      item.append(title, detail);
      const sources = document.createElement("ul");
      for (const source of step.sources) {
        const sourceItem = document.createElement("li");
        const link = document.createElement("a");
        link.href = source.url;
        link.textContent = `${source.title} — ${source.url}`;
        sourceItem.append(link);
        sources.append(sourceItem);
      }
      item.append(sources);
      steps.append(item);
    }
    target.append(steps);
  }

  const questionsHeading = document.createElement("h2");
  questionsHeading.textContent = "Open questions to confirm";
  const questions = document.createElement("ul");
  for (const question of exportData.openQuestions) {
    const item = document.createElement("li");
    item.textContent = `[${question.topic}] ${question.question}`;
    questions.append(item);
  }
  target.append(questionsHeading, questions);
}

function renderSourceLibrary() {
  const container = document.querySelector("#source-list");
  const sources = App.page.getGuidance().sources;
  for (const source of sources) {
    const card = document.createElement("article");
    card.className = "source-card";
    const authority = document.createElement("p");
    authority.className = "eyebrow";
    authority.textContent = source.authority;
    const title = document.createElement("h3");
    title.textContent = source.title;
    const fact = document.createElement("p");
    fact.textContent = source.fact;
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open official source";
    const checked = document.createElement("small");
    checked.textContent = `Source checked ${source.checked}`;
    card.append(authority, title, fact, link, checked);
    container.append(card);
  }
}

function renderDutchGlossary() {
  const container = document.querySelector("#dutch-term-list");
  const terms = App.page.getGuidance().dutchTerms;
  for (const term of terms) {
    const card = document.createElement("article");
    card.className = "source-card";
    const title = document.createElement("h3");
    title.lang = "nl";
    title.textContent = term.term;
    const meaning = document.createElement("p");
    meaning.textContent = term.meaning;
    const sources = document.createElement("ul");
    sources.className = "source-links";
    for (const source of term.sources) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `Official source: ${source.title}`;
      item.append(link);
      sources.append(item);
    }
    card.append(title, meaning, sources);
    container.append(card);
  }
}

function planFormDetails() {
  return {
    projectName: document.querySelector("#project-name").value,
    projectType: document.querySelector("#project-type").value,
    municipality: document.querySelector("#municipality").value,
    physicalWork: document.querySelector("#physical-work").checked,
    changeOfUse: document.querySelector("#change-of-use").checked,
    environmentalActivity: document.querySelector("#environmental-activity").checked,
    newSign: document.querySelector("#new-sign").checked,
    publicSpaceUse: document.querySelector("#public-space-use").checked,
    servesAlcohol: document.querySelector("#serves-alcohol").checked,
  };
}

function renderSavedPlans() {
  const container = document.querySelector("#saved-projects");
  container.replaceChildren();
  const plans = App.page.getSavedPlans();
  if (!plans.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Saved plans stay in this browser tab and clear when you refresh.";
    container.append(empty);
    return;
  }
  for (const plan of plans) {
    const card = document.createElement("article");
    card.className = "saved-plan";
    const title = document.createElement("h3");
    title.textContent = plan.projectName;
    const meta = document.createElement("p");
    meta.textContent = `${plan.id} · ${plan.steps.length} planning steps`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "button-secondary remove-plan";
    remove.dataset.planId = plan.id;
    remove.textContent = "Remove saved plan";
    card.append(title, meta, remove);
    container.append(card);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#project-form");
  const result = document.querySelector("#project-result");
  const saveButton = document.querySelector("#save-project-plan");
  const draftButton = document.querySelector("#draft-municipality-email");
  const emailDraftPanel = document.querySelector("#municipality-email-draft");
  const emailSubject = document.querySelector("#municipality-email-subject");
  const emailBody = document.querySelector("#municipality-email-body");
  const emailDraftStatus = document.querySelector("#municipality-email-status");
  const printButton = document.querySelector("#print-project-plan");
  const copySummaryButton = document.querySelector("#copy-project-summary");
  const summaryPreview = document.querySelector("#project-summary-preview");
  const summaryText = document.querySelector("#project-summary-text");
  const exportStatus = document.querySelector("#project-export-status");
  const printablePlan = document.querySelector("#printable-project-plan");
  let currentPlanDetails = null;

  form.addEventListener("input", () => {
    currentPlanDetails = null;
    saveButton.hidden = true;
    draftButton.hidden = true;
    emailDraftPanel.hidden = true;
    printButton.hidden = true;
    copySummaryButton.hidden = true;
    summaryPreview.hidden = true;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const details = planFormDetails();
    const plan = App.page.buildProjectPlan(details);
    if (!plan.ok) {
      result.textContent = plan.reason;
      saveButton.hidden = true;
      draftButton.hidden = true;
      emailDraftPanel.hidden = true;
      printButton.hidden = true;
      copySummaryButton.hidden = true;
      summaryPreview.hidden = true;
      return;
    }
    currentPlanDetails = details;
    renderPlan(plan, result);
    saveButton.hidden = false;
    draftButton.hidden = false;
    emailDraftPanel.hidden = true;
    printButton.hidden = false;
    copySummaryButton.hidden = false;
    summaryPreview.hidden = true;
  });

  draftButton.addEventListener("click", () => {
    if (!currentPlanDetails) return;
    const draft = App.page.draftMunicipalityEmail(currentPlanDetails);
    if (!draft.ok) {
      emailDraftStatus.textContent = draft.reason;
      return;
    }
    emailSubject.value = draft.subject;
    emailBody.value = draft.body;
    emailDraftStatus.textContent = `${draft.recipientHint} This draft is not sent by PermitPilot. Add the exact address if relevant, review and edit the text, then copy it into your email app.`;
    emailDraftPanel.hidden = false;
  });

  document.querySelector("#copy-municipality-email").addEventListener("click", async () => {
    const draftText = `Subject: ${emailSubject.value}\n\n${emailBody.value}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable.");
      await navigator.clipboard.writeText(draftText);
      emailDraftStatus.textContent = "Draft copied. Review it in your email app before sending.";
    } catch (error) {
      emailDraftStatus.textContent = `Could not copy the draft (${error.message}). Select the subject and message above to copy them manually.`;
    }
  });

  function preparePlanExport() {
    if (!currentPlanDetails) return null;
    const exportData = App.page.buildPlanExport(currentPlanDetails);
    if (!exportData.ok) {
      exportStatus.textContent = exportData.reason;
      return null;
    }
    summaryText.value = exportData.summary;
    summaryPreview.hidden = false;
    return exportData;
  }

  copySummaryButton.addEventListener("click", async () => {
    if (!preparePlanExport()) return;
    try {
      if (!globalThis.navigator?.clipboard?.writeText) throw new Error("Clipboard access is unavailable.");
      await globalThis.navigator.clipboard.writeText(summaryText.value);
      exportStatus.textContent = "Summary copied. Review it before sharing.";
    } catch (error) {
      exportStatus.textContent = `Could not copy the summary (${error.message}). Select the preview text to copy it manually.`;
    }
  });

  printButton.addEventListener("click", () => {
    const exportData = preparePlanExport();
    if (!exportData) return;
    if (typeof window.print !== "function") {
      exportStatus.textContent = "Printing is unavailable in this browser. Copy the shareable summary instead.";
      return;
    }
    renderPrintablePlan(exportData, printablePlan);
    printablePlan.hidden = false;
    printablePlan.setAttribute("aria-hidden", "false");
    window.print();
  });

  window.addEventListener("afterprint", () => {
    printablePlan.hidden = true;
    printablePlan.setAttribute("aria-hidden", "true");
  });

  saveButton.addEventListener("click", () => {
    if (!currentPlanDetails) return;
    const saved = App.page.saveProjectPlan(currentPlanDetails);
    if (!saved.ok) {
      result.textContent = saved.reason;
      return;
    }
    saveButton.hidden = true;
    renderSavedPlans();
  });

  document.querySelector("#saved-projects").addEventListener("click", (event) => {
    const button = event.target.closest(".remove-plan");
    if (!button) return;
    const removed = App.page.removeSavedPlan({ planId: button.dataset.planId });
    if (!removed.ok) {
      document.querySelector("#saved-project-status").textContent = removed.reason;
      return;
    }
    document.querySelector("#saved-project-status").textContent = "Saved plan removed.";
    renderSavedPlans();
  });

  window.addEventListener("permitpilot:saved-plans-changed", renderSavedPlans);
  renderSavedPlans();
  renderSourceLibrary();
  renderDutchGlossary();
});
