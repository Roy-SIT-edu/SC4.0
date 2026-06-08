# GSK Cold-Chain Warehouse Orchestrator

AI-powered warehouse digital twin interface for a Supply Chain 4.0 assignment. The app helps a Senior Warehouse Operations Planner assess whether to prioritise an urgent biologics shipment for Changi Cargo while protecting FEFO fulfilment, cold-chain integrity, SLA performance, inventory expiry risk, and picker workload.

## Assignment Scenario

The warehouse receives an urgent biologics shipment request for Changi Cargo. Prioritising that shipment may protect a tight SLA, but it can also consume trained picker capacity, increase cold-room congestion, raise temperature excursion exposure, and delay FEFO fulfilment for short-dated SKUs.

This first version uses simulated data only. It is designed as a demo-safe decision-support prototype, not as an autonomous warehouse execution system.

## Key Features

- AI Agent Chat with deterministic state-based responses.
- Warehouse Digital Twin Map with cold rooms, QA Hold, packing, dispatch, and Changi Priority Lane.
- Live Risk Dashboard for FEFO, cold-chain, SLA, picker workload, expiry risk, confidence, and overall risk.
- What-if controls for urgency, picker availability, congestion, order volume, SLA pressure, and temperature deviation risk.
- Recommendation modes: Fastest fulfilment, Lowest FEFO risk, and Balanced cold-chain plan.
- Run Demo Scenario button that simulates the urgent Changi biologics decision.
- Action Generator for warehouse instruction, supervisor approval note, and customer update message.
- Audit Trail for scenario decisions, risk scores, recommendation mode, action, and approval flag.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- React
- lucide-react icons

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> Tip: In VS Code, use `Terminal` → `Run Task...` and choose `Start Dev Server` to launch the app inside the editor.

## Terminate the App

To stop the development server, go to the terminal running `npm run dev` and press `Ctrl+C`.

If you started the app from the VS Code task runner, use the `Terminate Task` command from the command palette or the trash icon in the terminal pane.

## Optional OpenAI API Integration

The AI Agent can call the OpenAI Responses API when an API key is present. The app still works without a key and falls back to deterministic local recommendation logic.

Create a local `.env.local` file if you want to enable the optional integration:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

`OPENAI_API_KEY` is read only by the server route. Do not commit `.env.local` or real secrets.

## Build

```bash
npm run build
```

## Demo Flow

1. Open the app and review the control tower first screen.
2. Click `Run Demo Scenario`.
3. Review the updated risk dashboard, amber FEFO highlights, Changi priority lane, and AI recommendation.
4. Change sliders to test workload, congestion, SLA pressure, or temperature deviation risk.
5. Switch between recommendation modes to compare trade-offs.
6. Use the Action Generator outputs as the operational artefacts for the assignment discussion.
7. Check the Audit Trail for logged scenario decisions.

## Limitations

- All data is simulated and deterministic.
- No live WMS, ERP, TMS, IoT sensor, weather, flight, or cargo API is connected.
- OpenAI API usage is optional. Missing keys or failed API calls use the deterministic fallback.
- The risk model is a transparent assignment model, not a validated GxP decision engine.
- Audit entries are stored only in browser state for the current session.
- No authentication, persistence, or role-based workflow is included in this first version.

## Hallucination And Human-Approval Guardrails

- The AI Agent can call OpenAI only when `OPENAI_API_KEY` is configured.
- Recommendations fall back to explicit TypeScript rules in local app state whenever the key is missing or a call fails.
- Every response includes assumptions, confidence score, rejected alternatives, and a human approval warning.
- Generated actions are decision-support drafts only.
- A Senior Warehouse Operations Planner or delegated supervisor must approve any real operational action.
