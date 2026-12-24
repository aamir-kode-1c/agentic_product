# Voltwood Repair Hub

Voltwood Repair Hub is an agentified repair and reuse website built for the worldwide agentic web. Its hackathon use case is a circularity concierge: it helps households decide whether a repair is worth exploring before replacing an appliance, then connects that decision to safe diagnostics, local services, tool reservations and appointments.

The project demonstrates:

- grounded agent responses from the site's own data;
- a transparent repair-versus-replace comparison based on the visitor's own prices;
- browser-based site actions rather than a separate application backend;
- reversible and irreversible actions;
- visitor consent before appointments and cancellations;
- BYOK LLM setup with Otari;
- an open, static agent manifest and network;
- browser conformance and scripted agent tests.

## Demo video

Watch the 21-second project walkthrough:

- [MP4 demo](./assets/voltwood_repair_hub_demo.mp4)
- [WebM demo](./assets/voltwood_repair_hub_demo.webm)

The walkthrough shows the Voltwood overview, safe repair diagnosis, repair services, demo booking, and embedded assistant setup. The repair-value comparison is a new interactive demo feature.

This is a demonstration project. It does not provide real technical advice, real repairs, payment, or permanent booking storage.

## Features

### Repair diagnostics

Visitors can select:

- washing machine;
- dishwasher;
- refrigerator;
- small appliance;
- symptom;
- urgency.

The assistant provides a safety warning and a short, non-invasive checklist. It recommends a supported service but does not claim to identify or repair the exact fault remotely.

### Circularity check

Enter a repair quote and a comparable replacement price to see their ratio, price difference, and a clear next-step suggestion. The demo heuristic suggests repair-first at 40% or less of replacement cost, comparing options up to 65%, and considering replacement above that. The agent uses the same calculator and explains the rule.

This is a decision aid, not a repair quote or guarantee. It compares only the supplied prices and does not account for repair lifespan, warranty, energy use, installation, parts, or personal priorities. It does not claim a carbon saving; avoiding a replacement is only a possibility if the repair succeeds.

### Repair services

The page offers:

- appliance diagnostic;
- cooling and refrigeration diagnostic;
- electrical safety check.

The catalog includes prices, durations, categories, specialties, and descriptions.

### Tool library

Visitors can reserve two demo tool kits:

- digital multimeter kit;
- washing-machine diagnostic kit.

Tool reservations are reversible in the page data and do not collect customer details.

### Appointment booking

The assistant or the page can create a demo diagnostic booking with:

- service;
- date;
- time;
- customer name;
- phone number;
- problem summary.

Appointments require confirmation before they run. Booking data stays only in page memory.

### Booking management

Visitors can:

- look up a booking by code and last name;
- cancel a confirmed booking;
- confirm cancellations in the runtime dialog.

Page refresh clears new bookings and tool loans.

### Agent network

The network has two agents:

- `repair_hub_assistant` — front agent for visitor requests;
- `repair_diagnostic_specialist` — specialist for safe diagnostics.

The assistant exposes these page tools:

| Tool | Effect | Purpose |
|---|---|---|
| `website_get_repair_hub_state` | Read | Catalog, availability, bookings, loans and page facts |
| `website_run_diagnostic` | Read | Grounded symptom checklist |
| `website_assess_repair_value` | Read | Compare visitor-provided repair and replacement prices with the disclosed demo heuristic |
| `website_reserve_tool` | Write | Reserve a demo tool |
| `website_book_diagnostic` | Irreversible | Book a diagnostic |
| `website_look_up_booking` | Read | Find a booking |
| `website_cancel_booking` | Irreversible | Cancel a booking |

## Project structure

```text
voltwood_repair_hub_agentified/
├── index.html
├── styles.css
├── favicon.svg
├── chat-follow.js
├── site.js
├── site-actions.js
├── js/
│   └── app.js
├── runtime/
├── bridge/
├── tests/
│   └── repair.test.mjs
├── voltwood_repair_hub.hocon
├── voltwood_repair_hub.network.json
├── agent-manifest.json
├── agent-mcp.json
├── links.json
└── .well-known/
```

Key files:

- `index.html` — page structure and Voltwood Otari setup card;
- `js/app.js` — catalog, diagnostics, availability, and in-memory state;
- `site-actions.js` — exposes page operations to the agent runtime;
- `site.js` — mounts the assistant and defines confirmation dialogs;
- `voltwood_repair_hub.hocon` — agent network source of truth;
- `voltwood_repair_hub.network.json` — generated network;
- `agent-manifest.json` — discovery, LLM, deployment, and action metadata;
- `runtime/` — browser agent runtime;
- `tests/repair.test.mjs` — focused Node tests.

## Requirements

- Node.js 22 or newer;
- a modern browser;
- an Otari API key for real model calls;
- no frontend build step.

The demo uses plain HTML, CSS, and JavaScript modules.

## Run locally

From the repository root:

```shell
node server.js
```

Open:

```text
http://127.0.0.1:8084/
```

Do not open `index.html` using `file://`. JavaScript modules and runtime fetches require an HTTP server.

## Configure Otari

Voltwood defaults to the EU Otari gateway:

- Provider: Otari
- Router: `https://eu.api.otari.ai/api/v1`
- Model: `openai/gpt-oss-120b`

The API key is never stored in this repository or the manifest.

### Enter an API key from the GUI

1. Open Voltwood.
2. Find **Connect an Otari account**.
3. Select **Enter API key**.
4. Paste the API key from the Otari dashboard.
5. Select **Save and start with Otari**.

The key is saved in browser-local BYOK storage and sent only to the configured Otari API.

You can also configure the runtime through **AI model settings**:

- API key;
- Provider URL;
- Model;
- Setup name.

For the manual endpoint shown in the Otari dashboard:

```shell
curl 'https://eu.api.otari.ai/api/v1/chat/completions' \
  -H "Authorization: Bearer $OTARI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"openai/gpt-oss-120b","messages":[{"role":"user","content":"Hello"}]}'
```

Use an EU API key with the EU gateway. Using a key and gateway from different regions can return an authentication or region error.

### Delete the key

In **AI model settings**, use:

- **Delete setup** for the saved profile, or
- your browser's site-data controls to remove all browser storage.

Do not paste an API key into chat messages or source files.

## Use the page

1. Select an appliance and symptom.
2. Review the suggested safety checklist.
3. Compare a repair quote with a comparable replacement price.
4. Compare repair services.
5. Select a date and time.
6. Enter a name and phone number.
7. Confirm the booking dialog.
8. Look up or cancel the booking using its code and last name.

Example assistant prompts:

- “My washing machine is leaking. What should I check safely?”
- “A repair quote is $145 and a comparable washer costs $520. Is repair worth considering?”
- “Compare the appliance and cooling repair services.”
- “Reserve the washing machine diagnostic kit for the first available date.”
- “Book an appliance diagnostic next Thursday at 11:30.”
- “What services does Voltwood not support?”

## Build and check the network

Rebuild after changing the HOCON or manifest:

```shell
node skills/agentify-website/scripts/build_network.mjs \
  examples/voltwood_repair_hub_agentified/voltwood_repair_hub.hocon \
  --manifest examples/voltwood_repair_hub_agentified/agent-manifest.json
```

Check for generated-file drift:

```shell
node skills/agentify-website/scripts/build_network.mjs \
  examples/voltwood_repair_hub_agentified/voltwood_repair_hub.hocon \
  --manifest examples/voltwood_repair_hub_agentified/agent-manifest.json \
  --check
```

Do not edit generated network or discovery files directly. Change `.hocon` or `agent-manifest.json`, then rebuild.

## Tests

Run the Voltwood test suite:

```shell
node --test "voltwood_repair_hub_agentified/tests/*.test.mjs"
```

The tests cover:

- safe diagnostic checklists;
- repair-versus-replace thresholds, service recommendations and invalid input;
- grounded service recommendations;
- availability and stale-version checks;
- demo booking, lookup, and cancellation;
- tool reservation;
- confirmation dialog labels;
- network and manifest consistency;
- action registration.

The tests use no real LLM provider.

## Browser conformance

Use the repository conformance checker with a local page:

```shell
node conformance/check_site.mjs \
  http://127.0.0.1:8084/ \
  --local-site \
  --scripted-only \
  --timeout 60000
```

Provide a Chrome or Chromium executable if the environment does not find one:

```shell
node conformance/check_site.mjs \
  http://127.0.0.1:8084/ \
  --local-site \
  --scripted-only \
  --timeout 60000 \
  --chrome /path/to/chrome
```

`--scripted-only` verifies page wiring and runtime behavior without calling a real model. A real-provider test requires a live key and normal key setup.

## GitHub Codespaces

When served inside Codespaces, set port 8084 to public:

```shell
gh codespace ports visibility 8084:public \
  -c <codespace-name>
```

Then open the HTTPS forwarded URL, for example:

```text
https://<codespace-name>-8084.app.github.dev/
```

Codespaces forwarding is temporary and the public port requires a GitHub Codespaces warning-page acknowledgement.

## Static hosting

Voltwood is a static bundle. Host the complete folder on HTTPS static hosting.

The published host must serve:

- `agent-manifest.json`;
- `voltwood_repair_hub.network.json`;
- `links.json`;
- `agent-mcp.json`;
- `.well-known/nsdeploy.json`;
- `.well-known/nsdeploy-agent.json`;
- `runtime/sandbox-worker.js`.

Set `Access-Control-Allow-Origin: *` on public manifest, network, links, discovery, and MCP JSON files. Set this CSP for the sandbox worker:

```text
default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

Do not publish an API key in the hosted files.

## State and privacy

Voltwood keeps demo state in browser memory:

- appointments;
- tool loans;
- booking codes;
- customer names and phone numbers.

Refreshing clears demo records. The application does not:

- send customer details to a payment provider;
- place real appointments;
- store data in a database;
- call a real repair company;
- collect payment.

Visitor chat and page data read by the runtime are sent to the selected LLM provider. The API key remains in browser storage and is sent only to the configured provider.

## Safety boundaries

The assistant must not present itself as a definitive remote diagnosis or suggest unsafe invasive work.

The demo does not support:

- emergency electrical work;
- gas appliance repair;
- refrigerant handling;
- in-home data recovery;
- guaranteed same-hour arrival.

Visitors should stop and contact emergency services for fire, smoke, flooding near electrical systems, exposed wiring, or immediate danger.

## Known limitations

- static demo with no persistent backend;
- in-memory customer data;
- no real technician dispatch;
- no real payment or inventory system;
- no weather or parts inventory integration;
- no durable booking cancellation tracking;
- LLM availability and model support depend on the selected Otari region and API key.

## Production work required

Before real use, add:

- authenticated backend APIs;
- a secure database;
- encrypted customer storage;
- real technician scheduling;
- payment integration;
- real tool inventory;
- SMS or email confirmation;
- cancellation and refund rules;
- technician vetting and license checks;
- audit logs;
- monitoring and rate limits;
- regional privacy and data-retention policies.

## License

See the runtime license in [runtime/LICENSE.txt](./runtime/LICENSE.txt). Use and distribute project assets according to the license and any asset-specific licenses.
