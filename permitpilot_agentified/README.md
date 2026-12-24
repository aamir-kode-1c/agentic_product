# PermitPilot

PermitPilot is a source-linked, agentic planning assistant for small businesses starting or changing activities in the Netherlands. It turns a business type, municipality, and a few activity choices into a conditional checklist, then helps the visitor prepare questions for the responsible authority.

PermitPilot is a planning aid, not a government service, legal adviser, permit checker, or application portal. Its role is to organize the work and link to official sources—not to decide whether a business may operate or which permit is legally required.

## What it does

PermitPilot turns a business type, municipality, and selected project activities into a conditional, source-linked planning checklist. It helps visitors identify registration, local-regulation, environment-plan, permit, notification, and sector-specific checks without making the permit decision for them.

The app also provides Dutch-to-English term explanations, drafts questions for the responsible municipality, saves plans in the browser, and exports shareable summaries or print-ready plans. All guidance remains subject to official confirmation.

## Why it exists

Small-business permit questions are split between national guidance, municipality-specific rules, location-specific environment plans, and sector-specific requirements. Founders often need to figure out which authority or official tool to ask before they can make progress.

PermitPilot gives a founder a source-linked pre-flight checklist for those questions. Its agent network can organize a project by topic, explain common Dutch permitting terms in English, and draft questions for the municipality. The visitor reviews all suggestions and remains responsible for checking the current official requirements.

## Features

### Project planner

The planner asks for:

- Business type: retail, professional services, hospitality, or other.
- Municipality (`gemeente`), entered by the visitor and not independently verified.
- Whether the project may involve physical work, a change of use, an environmental activity, advertising/signage, public-space use, or alcohol service.
- An optional project name.

It builds a checklist grouped under:

1. **KVK & business setup**
2. **Municipality / APV**
3. **Environment plan (`omgevingsplan`)**
4. **Omgevingsloket**

Each check has a status, an explanation of when it may apply, and links to official sources. Work the visitor did not select stays conditional rather than being presented as required.

### Printable and shareable plan

After creating a plan, the visitor can:

- Print the checklist or choose **Save as PDF** in the browser's print dialog.
- Copy a plain-text summary containing the project name, municipality, topic-grouped checks, statuses, open questions, and official source URLs.

The export does not include a street address. Review the summary before sharing it.

### Municipality email draft

PermitPilot can draft a scope-aware email with questions for the selected municipality. The visitor can edit the subject and message, add the exact location if appropriate, and copy it into their own email app.

- PermitPilot does not identify or invent a recipient address.
- PermitPilot does not send the email or claim that the municipality was contacted.

### Dutch-English plain-language help

The page includes an English glossary of common Dutch terms, with links to the official sources behind the explanations. Terms include `gemeente`, `APV`, `omgevingsplan`, `Omgevingsloket`, `omgevingsvergunning`, `melding`, `KVK`, and `Handelsregister`.

Visitors can also paste a relevant excerpt from a Dutch official letter into the assistant and ask for a plain-English explanation. The assistant is instructed to preserve important Dutch terms, distinguish what the excerpt explicitly says from what remains uncertain, and link relevant official guidance. It cannot authenticate a letter or determine its legal effect.

**Privacy:** redact names, addresses, case numbers, and other personal details before pasting a letter into chat. Chat content is sent to the AI provider configured in the assistant.

### Saved plans

Visitors can explicitly save a generated checklist in the current browser tab and remove it later. Plans are held in page memory only; refreshing the tab clears them. No account or remote database is used for saved demo plans.

## Official source catalogue

Source summaries in the demo were checked on 2026-12-24 and may become outdated. Open the current official guidance before making decisions.

| Source | Used for |
| --- | --- |
| [Permits for your business](https://business.gov.nl/business-location/establishing-or-relocating-a-business/permits-for-your-business/) | National starting points for business, municipality, environment, and sector permits. |
| [Registering your business](https://business.gov.nl/starting-your-business/registering-your-business/) | KVK registration and possible tax-registration follow-up. |
| [KVK Business Register](https://www.kvk.nl/inschrijven/) | Official business-registration information. |
| [Filing business tax returns](https://business.gov.nl/finance-and-taxes/filing-tax-returns/) | Business tax starting points. |
| [Environment plan and business location](https://business.gov.nl/business-location/environment-plan/) | Why to check the municipality's environment plan for the exact location. |
| [Omgevingsloket permit and notification check](https://omgevingswet.overheid.nl/checken-aanvragen) | Official location- and activity-based checks and application routes. |
| [Municipal APV guidance](https://ondernemersplein.overheid.nl/wetten-en-regels/algemene-plaatselijke-verordening-apv/) | Municipality-specific General Local By-law background. |
| [Search official local regulations](https://lokaleregelgeving.overheid.nl/zoeken) | Search published local rules by municipality or postcode. |

## How the agentic application works

The user-facing planner is deterministic: `PermitPilotPage` validates inputs and builds checklists, email drafts, and export summaries from the same project details and source catalogue. This keeps the core planner usable even when no AI provider is configured.

The browser agent uses the same page logic through website actions:

| Action | Purpose |
| --- | --- |
| `get_permit_guidance` | Read jurisdiction notes, source catalogue, glossary, and limitations. |
| `build_project_plan` | Build a source-linked checklist for a business type, municipality, and stated activities. |
| `draft_municipality_email` | Generate an editable email draft; it never sends email. |
| `save_project_plan` | Save a plan in the current tab when explicitly requested. |
| `get_saved_project_plans` | Read plans held in the current tab. |
| `remove_saved_project_plan` | Remove one saved plan. |

The front agent delegates relevant questions to three specialists:

- **Municipality and proposed-use specialist** — organizes municipality, environment-plan, and location questions.
- **Project-scope specialist** — organizes building, environmental-activity, advertising, and public-space questions.
- **Business-administration specialist** — explains KVK and tax-registration starting points without deciding obligations.

The agent instructions require source grounding, preserve conditional checklist statuses, and prohibit claims that PermitPilot has contacted an authority or made a permit decision.

## Run locally

From the repository root:

```shell
node server.js --site permitpilot --port 8086
```

Open <http://127.0.0.1:8086/>. The root server defaults to Voltwood; `--site permitpilot` selects PermitPilot. The server also accepts `--host HOST`; environment variables `PORT` and `HOST` set defaults when command-line flags are omitted.

The planner, glossary, email-draft builder, and export tools work without a model API key. To use model-backed chat, open the assistant's settings and configure a supported AI provider. The configured provider receives the visitor's chat prompts and pasted letter excerpts. Do not paste secrets or unnecessary personal information.

No package installation is required for the documented test command; it uses Node's built-in test runner.

## Tests

From the repository root:

```shell
node --test "permitpilot_agentified/tests/*.test.mjs"
```

The tests cover:

- Netherlands jurisdiction and required municipality validation.
- Conditional checklist generation, topic grouping, and official source links.
- Scope-aware municipality email drafting and ensuring drafts are not sent.
- Export summaries with grouped checks, source URLs, and open questions.
- Dutch glossary terms and their official source links.
- Reversible tab-local save/remove behavior.
- Action registration, supported action schemas, and consistency across the agent manifest and network configuration.

Tests do not call a live language model or official government services.

## Deployment

The repository's GitHub Pages workflow runs the PermitPilot test suite and publishes the contents of `permitpilot_agentified/` at the Pages site root. For this public repository, the site URL is:

```shell
https://aamir-kode-1c.github.io/agentic_product/
```

The workflow can be started by a push to `main` or manually from the repository's Actions tab. The local development server serves PermitPilot:

```shell
node server.js --port 8086
```

## Project layout

```text
permitpilot_agentified/
├── index.html                 Planner, source library, glossary, and assistant UI
├── styles.css                 Responsive page, planner, and print styles
├── js/
│   └── app.js                 Sources, glossary, planner, exports, and saved plans
├── site.js                    Starts the browser agent runtime
├── site-actions.js            Exposes planner functions as browser-agent actions
├── permitpilot.hocon          Agent roles, policies, and instructions
├── permitpilot.network.json   Runtime network configuration
├── agent-manifest.json        Site discovery, deployment, and action configuration
├── bridge/                    Browser action bridge
├── runtime/                   Bundled browser agent runtime
└── tests/
    └── permitpilot.test.mjs   Planner, glossary, export, and agent configuration tests
```

The browser runtime is copied from the Voltwood example and includes its Apache-2.0 license. Keep `permitpilot.hocon`, `permitpilot.network.json`, and `agent-manifest.json` in sync when changing agent names, sample queries, or website actions.

## Boundaries and limitations

- PermitPilot is an independent demonstration, not affiliated with Dutch government agencies. It is not legal advice, a permit determination, or a complete list of approvals.
- The municipality is user-provided. PermitPilot does not verify it, look up an address, query Omgevingsloket, inspect a site, or determine whether an activity is allowed.
- Use the exact address and activity details directly in official location-checking tools. The form intentionally does not collect a street address.
- Requirements depend on the location, activity, municipality, legal form, and current rules. Sector-specific topics such as food safety, alcohol eligibility, fire safety, and professional licences require separate official checks.
- PermitPilot does not estimate fees or timelines, submit applications, contact authorities, send email, or authenticate official letters.
- Email drafts and summaries are generated from visitor-provided project details. Review them and verify all relevant information before use.
- Saved plans are temporary page state and clear when the tab is refreshed. Chat prompts and details the visitor shares go to the AI provider selected in the runtime.
