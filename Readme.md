# PermitPilot

PermitPilot is a source-linked agentic planning assistant for small businesses in the Netherlands. See the [full project guide](./permitpilot_agentified/README.md) for features, official sources, architecture, privacy boundaries, setup, tests, and deployment details.

## What it does

PermitPilot helps small-business owners prepare for Dutch permit and approval questions by turning a project description into a source-linked checklist. It:

- Collects the business type, municipality, and planned activities.
- Builds a conditional checklist covering KVK registration, local rules, environment plans, Omgevingsloket checks, and sector-specific follow-up.
- Links each step to relevant official Dutch guidance.
- Explains common Dutch terms in plain English.
- Drafts municipality questions and exports a reviewable project summary.
- Keeps the final permit decision with the user and directs unresolved questions to the responsible authority.

PermitPilot does not verify a municipality or exact address, determine whether an activity is allowed, submit applications, or contact authorities.

## How we built it

PermitPilot is a static, browser-first application with a lightweight Node.js server and an agentic planning runtime.

- **Project planner:** JavaScript builds deterministic checklists from the selected business type, municipality, and activities. It preserves conditional statuses and links every step to an official-source catalogue.
- **Browser interface:** HTML, CSS, and vanilla JavaScript provide the planner, glossary, saved-plan workspace, email-draft editor, copy/export tools, and print view.
- **Agent network:** A front-desk assistant delegates municipality, project-scope, and business-administration questions to specialized agent roles. The network instructions enforce source grounding and prevent permit determinations or application actions.
- **Website actions:** The deterministic planner is exposed to the browser agent through tools for guidance lookup, checklist generation, email drafting, and tab-local plan management.
- **Runtime and serving:** The browser runtime loads PermitPilot's manifest and network configuration; a small Node.js HTTP server provides static files and CORS support for the agent.
- **Deployment and verification:** GitHub Pages hosts the static app, and Node's built-in test runner covers planning logic, source links, exports, and agent configuration.

The core experience works without an AI provider. Configuring a model enables conversational chat, but official-source checks and the user-facing planner remain grounded in the application's source catalogue.

## Technology stack

- **Frontend:** HTML5, CSS3, and vanilla JavaScript.
- **Application module:** Browser-native ES modules, with no frontend package or framework dependency.
- **Local server:** Node.js HTTP server using built-in modules.
- **Agent runtime:** Browser-based agent runtime with HOCON network configuration and JSON manifests.
- **AI providers:** Configurable OpenAI-compatible providers, including supported OpenRouter and Otari connections.
- **Testing:** Node.js built-in test runner.
- **Deployment:** GitHub Actions and GitHub Pages.
- **Primary data:** Static source catalogues, glossary entries, and project-planning rules stored in JavaScript and JSON/HOCON configuration.

## What's next

- Verify and expand municipality-specific source coverage across the Netherlands.
- Add exact-address and environment-plan checks through official location-aware tools.
- Improve authentication and accessibility for saved plans and shared summaries.
- Expand sector-specific guidance for hospitality, retail, professional services, and regulated professions.
- Add automated source freshness checks and clearer review dates for official guidance.
- Continue validating the assistant against real-world questions while preserving its conditional, non-legal-advice boundaries.

Run locally from the repository root:

```shell
node server.js --port 8086
```

Open `http://127.0.0.1:8086/`. The GitHub Pages root opens PermitPilot; the app is also available directly at `/permitpilot_agentified/`.
