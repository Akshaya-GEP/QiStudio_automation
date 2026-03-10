# Playwright BDD Automation

Browser automation for the Portal Engine using **Playwright** and **Cucumber** (BDD). Use this to run login flows, create agents via JSON, validate AI responses, and run end-to-end scenarios.

---

## Quick run (see the browser)

From the **`playwright_automation`** folder:

```bash
npm run bdd:json-agent:headed
```

This runs **5 test cases** (Agent creation flow) with the browser visible.  
Other commands below can be run with `:headed` to see the browser (e.g. `npm run bdd:login:headed`).

---

## Prerequisites

- **Node.js** (v18+)
- **npm** (from the `playwright_automation` folder run `npm install` once)

---

## Setup

1. **Go to the automation folder**
   ```bash
   cd playwright_automation
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**  
   Copy or create a `.env` in `playwright_automation` with:
   - `BASE_URL` – Portal URL
   - `USER_ID` – Login user
   - `PASSWORD` – Login password  
   Optional: `JUDGE_API_KEY` for LLM-based answer validation.



---

### `bdd/` — Cucumber (BDD) tests

Gherkin features, test data, and step definitions.

```text
bdd/
├── features/                    # Gherkin .feature files (scenarios)
│   ├── auth/
│   │   └── login.feature         # Login flow
│   ├── core/
│   │   ├── AgentCreation.feature
│   │   ├── JsonAgent.feature     # JSON Agent flow (5 scenarios)
│   │   └── workflow.feature
│   ├── nodes/                    # Node-level tests (LLM, Rule, Agent tools)
│   │   ├── AgentMCPTools.feature
│   │   ├── AgentSharedTools.feature
│   │   ├── AgentSystemTools.feature
│   │   ├── LLMNode.feature
│   │   ├── NodeSuite.feature
│   │   └── RuleNode.feature
│   ├── scenarios/
│   │   └── CreateRunDelete.feature   # E2E create → run → delete
│   ├── templates/
│   │   └── MasterTemplate.feature     # Reusable template
│   └── validation/
│       ├── LLMValidation.feature      # LLM-as-judge validation
│       └── RunValidation.feature
│
├── data/                        # JSON payloads and test data
│   ├── core/                    # Agent/workflow definitions for core flows
│   │   ├── agent.json
│   │   ├── agent creation.json
│   │   └── llm_node.json
│   ├── nodes/                   # Per-node scenario data (positive/negative)
│   │   ├── agent-mcp-tools/     # positive.json, negative.json
│   │   ├── agent-shared-tools/
│   │   ├── agent-system-tools/
│   │   ├── guardrail/
│   │   ├── llm-node/
│   │   ├── rule-node/
│   │   └── suite.json
│   ├── tools/
│   │   ├── shared tools.json
│   │   └── system tools.json
│   └── validation/              # Conversation turns for validation tests
│       ├── conversation-turns.example.json
│       ├── llm-node-turns.json
│       └── rule-node-turns.json
│
├── step-definitions/            # TypeScript step implementations
│   ├── auth/
│   │   └── login.steps.ts
│   ├── core/
│   │   ├── AgentCreation.steps.ts
│   │   ├── JsonAgent.steps.ts
│   │   └── workflow.steps.ts
│   ├── scenarios/
│   │   └── CreateRunDelete.steps.ts
│   ├── validation/
│   │   ├── LLMValidation.steps.ts
│   │   └── RunValidation.steps.ts
│   └── UnifiedFramework.steps.ts   # Unified step (API + UI + validation)
│
└── support/
    └── hooks.ts                 # Before/After: browser, context, screenshot on failure
```

---

### `pages/` — Page objects and UI helpers

Reusable UI abstractions used by step definitions.

```text
pages/
├── auth/
│   ├── LoginPage.ts
│   └── loginhelper.ts
├── components/
│   └── Sidebar.ts
├── config/
│   ├── DomainConfigPage.ts
│   └── domainhelper.ts
├── orchestration/               # Orchestration / graph editor UI
│   ├── AgentNodePanel.ts
│   ├── GraphEditorPage.ts
│   ├── GuardrailNodePanel.ts
│   ├── JsonViewPanel.ts
│   ├── LLMNodePanel.ts
│   ├── NodesPanel.ts
│   ├── OrchestrationHomePage.ts
│   └── PropertiesPanel.ts
└── loginPage.ts
```

---

### `utils/` — Shared utilities

| File | Purpose |
|------|--------|
| `env.ts` | Load and validate `.env` (e.g. `getLoginEnv()`, `getMissingRequiredEnvVars()`) |
| `llmValidator.ts` | 3-layer validation: structure → keywords → LLM judge |
| `agentResponseValidator.ts` | Agent response validation helpers |
| `turnGenerator.ts` | Generate conversation turns for validation |
| `uiUtils.ts` | UI interaction helpers |
| `logger.ts` | Logging |
| `config.ts` | Config / constants |

---

### `tests/` — Standalone Playwright specs (non-Cucumber)

Optional `.spec.ts` tests (auth, workflow, domain config). Main automation runs via BDD commands above.

```text
tests/
├── auth/
│   ├── debug-flow.spec.ts
│   ├── debug-login.spec.ts
│   ├── login.spec.ts
│   └── save-auth-state.spec.ts
├── agentic/
│   └── workflow.spec.ts
├── domain/
│   └── domain-config.spec.ts
└── helpers/
    └── env.ts
```

---

## Writing new test cases

Follow these steps to add a new BDD scenario: add test data, write the feature scenario, optionally add response validation, and run by tag or npm script.

---

### Step 1 — Add test data

| Data type | Location | Use |
|-----------|----------|-----|
| Agent/workflow JSON | `bdd/data/core/` | Core flows (e.g. `my-agent.json`) |
| Node-specific payloads | `bdd/data/nodes/<node-type>/` | `positive.json`, `negative.json` per node |
| Conversation turns | `bdd/data/validation/` | LLM or run validation tests |

In the feature file, reference files by path from the project root (e.g. `bdd/data/core/my-agent.json`).

---

### Step 2 — Add a feature scenario

- **New feature:** Create a `.feature` file under `bdd/features/` in the appropriate folder: `auth/`, `core/`, `nodes/`, `scenarios/`, `validation/`, or `templates/`.
- **Existing feature:** Add a new `Scenario:` to an existing `.feature` file.

Add a **tag** on the feature or scenario (e.g. `@my_suite`) so you can run it with `--tags @my_suite`.

**Minimal scenario (login → create workflow → paste JSON → run → chat):**

```gherkin
@my_tag
Feature: My Agent Flow

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  Scenario: Create agent and get a response
    When I navigate to Agentic Orchestrations
    And I click to Create a new agent workflow
    And I wait for the properties panel to load
    When I set the agent name to "New Agent"
    And I set the agent description to "Description"
    And I close the properties panel
    And I save the properties panel
    Then the orchestration canvas should be visible
    When I open the JSON editor
    And I paste the agent JSON from "bdd/data/core/my-agent.json"
    And I click Sync changes
    And I close the JSON editor
    And I save the agent workflow
    And I run the agent workflow
    Then the chat interface should be visible
    When I type and send message "Your question here" in the chat
    Then I receive a response in the chat
```

---

### Step 3 — Add response validation (optional)

To assert that the AI reply meets length, keyword, and optional semantic rules, replace the last step with the **unified validation step** and a rules table.

**Example:**

```gherkin
    When I type and send message "What is procurement?" in the chat
    Then the agent should correctly answer the query "What is procurement?" with these rules:
      | Rule           | Value                                   |
      | minLength      | 50                                      |
      | keywords       | goods, services, buying, organization   |
      | minKeywords    | 2                                       |
      | expectedIntent | explanation of procurement process      |
```

**Rules table reference:**

| Rule | Description | Example |
|------|--------------|---------|
| `minLength` | Minimum response length (chars) | `50` |
| `maxLength` | Maximum length (optional) | `5000` |
| `keywords` | Comma-separated phrases that must appear (case-insensitive) | `goods, services` |
| `minKeywords` | Minimum number of those keywords required | `2` |
| `expectedIntent` | Intent used for Phase 3 LLM Judge (optional) | `explanation of procurement` |
| `status` | Expected API HTTP status (default `200`) | `200` |

This step waits for the chat API response, captures the reply in the UI, and runs the [3-phase LLM validation](#llm-validation--3-phases-detailed). Any failing phase fails the scenario.

---

### Step 4 — Add custom steps (only if needed)

Most scenarios use existing steps from:

- `bdd/step-definitions/auth/login.steps.ts`
- `bdd/step-definitions/core/` (AgentCreation, JsonAgent, workflow)
- `bdd/step-definitions/UnifiedFramework.steps.ts`

To add a **new step** (e.g. a custom UI action):

1. Implement it in the appropriate file under `bdd/step-definitions/`, or create a new `*.steps.ts` file there.
2. Follow the same pattern: `When('I do something with {string}', async function (this: CustomWorld, param: string) { ... });`
3. Use `this.page` for Playwright and reuse `pages/` and `utils/` where possible.

---

### Step 5 — Run the test

**By tag (from `playwright_automation`):**

```bash
node --import tsx ./node_modules/@cucumber/cucumber/bin/cucumber-js bdd/features --import bdd/support/hooks.ts --import bdd/step-definitions/**/*.steps.ts --tags @my_tag
```

**With browser visible:** prefix with `npx cross-env HEADED=1` or add a script in `package.json` (see existing `bdd:json-agent` / `bdd:json-agent:headed` for the pattern).

---

## LLM validation — 3 phases (detailed)

When you use the step **“the agent should correctly answer the query … with these rules:”**, the framework runs a **3-phase validation** on the agent’s reply. Implemented in `utils/llmValidator.ts`.

### Overview

Validation runs in order: **Phase 1 → Phase 2 → Phase 3**. If Phase 1 or 2 fails, the test fails immediately. Phase 3 is optional (only when `expectedIntent` is set and judge API is configured).

| Phase   | Name           | Purpose                                      | Required |
|--------|----------------|-----------------------------------------------|----------|
| **1**  | Structural     | Basic sanity: non-empty, length, no errors    | Yes      |
| **2**  | Keyword/Topic  | Must (and must-not) contain specified phrases | Yes      |
| **3**  | LLM-as-Judge   | Semantic score vs expected intent             | No (optional) |

---

### Phase 1 — Structural validation

**Goal:** Ensure the response is a real answer, not empty or broken.

Checks:

1. **Non-empty** — Response text is not blank after trim.
2. **Minimum length** — Length ≥ `minLength` from the rules table (default 10).
3. **Maximum length** — If `maxLength` is set, length must not exceed it.
4. **No error indicators** — Response must not contain phrases like:  
   `error occurred`, `something went wrong`, `unable to process`, `i cannot`, `failed to`, `internal server error`, `500`, `timeout`, `undefined`, `null`, `[object object]`.

If any of these fail, the scenario fails with a clear reason (e.g. “Response too short”, “Response contains error indicators: …”).

---

### Phase 2 — Keyword / topic validation

**Goal:** Ensure the response mentions the right concepts (required phrases) and does not contain forbidden ones.

- **Required keywords** — You list phrases in the rules table (`keywords`). The response is checked **case-insensitively**. You can require:
  - **All** keywords (default), or
  - **At least N** via `minKeywords` (e.g. `minKeywords = 2` means at least 2 of the listed keywords must appear).
- **Forbidden keywords** — If you ever add support for “must not contain” in the rule, that would be checked here; currently the main use is required + `minKeywords`.

If the required-keyword count is below the threshold, or a forbidden phrase appears, the scenario fails (e.g. “Only 1/3 keywords found. Need at least 2. Missing: …”).

---

### Phase 3 — LLM-as-Judge (optional)

**Goal:** Score how well the **meaning** of the response matches the **expected intent**, using an external LLM.

- **When it runs:** Only if the rules table includes **`expectedIntent`** and the judge API is configured in `.env`.
- **What it does:**
  1. Sends a prompt to the judge API with: **user message**, **expected intent**, and **actual response**.
  2. Asks the LLM to rate “how well the actual response fulfils the expected intent” on a scale of **1–10**.
  3. Expects a JSON reply: `{"score": <1-10>, "rationale": "..."}`.
- **Pass/fail:** If **score ≥ threshold**, Phase 3 passes. Default threshold is **7** (overridable via `JUDGE_PASS_THRESHOLD` in `.env`).
- **If judge is not configured or fails:** The step skips Phase 3 and does not fail the test because of it (other phases still apply).

**Environment variables for Phase 3:**

| Variable               | Purpose                                  | Example / default   |
|------------------------|------------------------------------------|-----------------------|
| `JUDGE_API_URL`        | Endpoint for the judge LLM (e.g. OpenAI) | Your API URL          |
| `JUDGE_API_KEY`        | Auth for that API                        | Your API key          |
| `JUDGE_PASS_THRESHOLD` | Minimum score (1–10) to pass             | `7` (default)        |
| `JUDGE_MODEL`          | Model name for the judge call            | `gpt-4o-mini` (default) |

---

### How the three phases fit together

1. **Phase 1** runs first. If the response is empty, too short, or contains error phrases, the test **fails** and Phase 2/3 are not run.
2. **Phase 2** runs next. If keyword/minKeywords (or forbidden) checks fail, the test **fails** and Phase 3 is not run.
3. **Phase 3** runs only if `expectedIntent` is set and judge API is configured. If the judge score is below the threshold, the test **fails**.

The framework also computes an overall **score (0–100)** for reporting: roughly 30% from structure, 40% from keywords, 30% from the judge (when used). The scenario passes only when **all phases that ran** pass (no failure reasons).

---

## Git and pushing to a new repository

### .gitignore

The repository root (parent of `playwright_automation`) has a `.gitignore` that excludes:

- `node_modules/`
- `.env` and `.env.*` (keep secrets out of the repo; use `.env.example` as a template)
- `playwright_automation/test-results/*` (failure screenshots; folder kept via `.gitkeep`)
- Playwright report folders: `playwright-report/`, `blob-report/`, `.playwright/`
- Build outputs, logs, coverage, and common editor/OS files

Do not commit `.env` or `node_modules`. Copy `.env.example` to `.env` locally and fill in values.

### Push code to a new Git repository

Run these from the **repository root** (the folder that contains `playwright_automation`, not inside `playwright_automation`).

**1. Initialize Git (if this is not already a git repo):**

```bash
git init
```

**2. Add the new remote (replace with your repo URL):**

```bash
git remote add origin https://github.com/YOUR_ORG/YOUR_REPO.git
```

For SSH:

```bash
git remote add origin git@github.com:YOUR_ORG/YOUR_REPO.git
```

**3. Stage, commit, and push:**

```bash
git add .
git status
git commit -m "Initial commit: Playwright BDD automation"
git branch -M main
git push -u origin main
```

**4. If the remote already has content (e.g. README or license):**

```bash
git pull origin main --allow-unrelated-histories
# Resolve any conflicts, then:
git push -u origin main
```

**5. To push only the `playwright_automation` folder as the root of a new repo:**

Create a new repo and push only that subfolder:

```bash
cd playwright_automation
git init
git remote add origin https://github.com/YOUR_ORG/YOUR_REPO.git
git add .
git commit -m "Initial commit: Playwright BDD automation"
git branch -M main
git push -u origin main
```

Add a `.gitignore` inside `playwright_automation` that includes at least: `node_modules/`, `.env`, `.env.*`, `test-results/*`, `!test-results/.gitkeep`, and any report folders you use.

---

