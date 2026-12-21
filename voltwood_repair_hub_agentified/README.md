# Voltwood Repair Hub, agentified

A unique repair-first agentified website for diagnosing household faults, comparing services, reserving repair tools and booking or cancelling demo appointments.

Run from the repository root:

```shell
node skills/agentify-website/scripts/serve_site.mjs examples/voltwood_repair_hub_agentified --port 8084 --open-as 127.0.0.1
```

Open `http://127.0.0.1:8084/`.

## Try it

1. Use **Diagnose** to select an appliance and symptom.
2. Review the safe checklist and recommended repair service.
3. Choose a service, date and time in **Book**.
4. Enter your name and phone to create a demo booking code.
5. Use **My booking** to look up or cancel the booking.
6. Open **Ask the Hub**, add an Otari or compatible BYOK key in AI model settings, and try the sample questions.

The assistant also shows an **Connect an Otari account** card:

- **Connect with Otari** starts Otari sign-in when the page is opened directly over HTTPS or on localhost.
- **Enter API key** reveals a dedicated API-key field. Paste the key from the Otari dashboard; the page fills the Otari region URL and `openai/gpt-oss-120b`, saves the setup in this browser, and starts the assistant.

## Agent behavior

The network has one front agent and one repair diagnostic specialist.

It can:

- answer from the live page catalog and availability;
- produce a grounded, safety-first checklist;
- reserve a tool for an available date;
- book a diagnostic after a visitor confirms the real service, date, time and fee;
- look up a booking;
- cancel a booking after visitor confirmation.

It refuses unsupported work such as emergency electrical jobs, gas appliance repair, refrigerant handling and in-home data recovery.

Appointments, bookings and tool loans stay in page memory and clear on refresh. No payment or real reservation is made.

## Network

- Network name: `voltwood_repair_hub`
- Front agent: `repair_hub_assistant`
- Specialist: `repair_diagnostic_specialist`
- Local network URL: `http://127.0.0.1:8084/voltwood_repair_hub`

The visitor's messages and page data are sent to the provider they select. No provider key is shared with the site owner.

## Build and test

Rebuild after changing the HOCON or manifest:

```shell
node skills/agentify-website/scripts/build_network.mjs examples/voltwood_repair_hub_agentified/voltwood_repair_hub.hocon --manifest examples/voltwood_repair_hub_agentified/agent-manifest.json
node skills/agentify-website/scripts/build_network.mjs examples/voltwood_repair_hub_agentified/voltwood_repair_hub.hocon --manifest examples/voltwood_repair_hub_agentified/agent-manifest.json --check
node --test "examples/voltwood_repair_hub_agentified/tests/*.test.mjs"
```

## Files

- `index.html` — repair service, diagnostic and booking interface
- `styles.css` — responsive Voltwood visual system
- `js/app.js` — catalog, diagnostic rules, booking state and page operations
- `site-actions.js` — maps the page operations to `website_*` tools
- `site.js` — mounts the runtime and defines irreversible-action dialogs
- `voltwood_repair_hub.hocon` — agent network source
- `voltwood_repair_hub.network.json` — generated network
- `agent-manifest.json` and `links.json` — discovery and linking metadata
- `runtime/` — browser runtime
- `tests/` — Node test suite

Replace demo data and storage with approved repair inventory and a backend before accepting real bookings.
