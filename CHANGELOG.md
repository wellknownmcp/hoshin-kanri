# Changelog

## Plugin 1.6.2 — 2026-12-04

Server unchanged (5.0.4).

### Changed

- Skill `build-x-matrix`: a new section, "Teach as you build". Most people who build their first
  matrix learn the method at the same time, so the agent says in one or two plain sentences why the
  method asks for each step, then asks the question.
- For a new matrix, the skill creates it first and gives its `matrix_id` to `set_strategic_context`
  and every tool after it: without it, the draft of the frame went to the default matrix.
- The purpose is asked only for a matrix that covers the whole organization; from a business-unit or
  site matrix, the agent leaves it to the people who own it.

## 5.0.4 — 2026-12-02

### Changed

- `purposeScope` in `get_matrix_data` is there even when the organization has no purpose yet: an
  agent reads before its first write that the purpose is one text for every active matrix. With a
  purpose, the warning says that writing it again proposes a new text for all of them.
- The `purpose` argument of `set_strategic_context` says it replaces the purpose of every matrix once
  validated.

## 5.0.3 — 2026-12-02

From a fourth run by the same third-party MCP client. Plugin 1.6.1.

### Changed

- `get_agenda` without `matrix_id`, in an organization with several active matrices, reads the default
  matrix; `matrix_id: "all"` reads the whole organization. The response says which in `scope`, and
  `byMatrix` counts what is due in every matrix whatever the scope. Items of the organization (a cadence
  without a review, the purpose) and the calendar stay in every scope. An unknown `matrix_id` is an
  error in both transports. The resource `hoshin://agenda` and the notifications stay organization-wide.
  The `agent-heartbeat` skill and the `heartbeat` help ask for `matrix_id: "all"`.
- `get_matrix_data` (views `full` and `summary`) carries `purposeScope` when the organization has a
  purpose, validated or proposed: it frames every active matrix. Not in an external reading.
- The score text explains the indicator balance: each objective and initiative counts 1 with a result
  and a performance KPI, 1/2 with one type only, 0 with none.

## 5.0.2 — 2026-12-02

From a third run by the same third-party MCP client.

### Changed

- The completeness score speaks of long-term objectives, not visions, for north lines: in its
  `aiContext` text, the `chains.incomplete` suggestion and the quadrant label (the vision is the
  written text, set with `set_strategic_context`). The suggestion parameter keeps its name `vision`.
- Past the three elements it names, the indicator balance adds one suggestion, `balance.more`, with
  the count of objectives and initiatives still lacking a KPI type; `details.indicatorBalance.unbalancedElements`
  lists them all.

## 5.0.1 — 2026-12-02

From a second run by a third-party MCP client (Grok) on 5.0.0.

### Added

- `get_matrix_data` (views `full` and `summary`) returns `pendingDraft`: what of the written frame
  waits for a person (sections of the matrix, the purpose), since when, and the link where it is
  validated. Read only through the summary, a draft looked like nothing had been written, and an
  agent wrote the frame again. Always `null` in local mode, which has no validation step.
- `set_strategic_context` with a purpose returns `purposeScope`: the purpose belongs to the
  organization, and with more than one active matrix the answer says it will frame all of them.
- `get_agenda`: each item carries `matrixName`, and `byMatrix` counts the items due per matrix
  (`matrixId` null: the organization). Read without `matrix_id`, the agenda still covers the whole
  organization, now with each item's matrix named. An overdue action counts under the matrix of
  its element; with `matrix_id`, reviews of another matrix are no longer listed as due.
- `pendingDraft` also gives `validatePurposeUrl` when the purpose waits.

### Fixed

- `get_matrix_data` with `audience: "external"` and a view other than `full` returned internal
  data (counts, element rows, ideas, the frame with its drafts): since 5.0.0 the views ignored the
  audience. It is now refused; the `full` view applies the filter of a public link and carries the
  completeness score too.

## 5.0.0 — 2026-12-02

Fewer tools, shorter descriptions: 44 tools become 36, and the tool list an agent loads drops from
59 KB to 36 KB. Nothing a tool did is lost: the detail the descriptions carried is in `get_help`
topic `tools`, and every retired name still answers until 5.1.0.

### Changed

- `get_matrix_data` takes `view`: `full` (default, as before), `summary`, `elements` (the element
  rows, filtered by `quadrant` and `status`; without `matrix_id`, those of every matrix) and
  `completeness` (the score and its suggestions).
- `upsert_idea` adds an idea, or triages one when `idea_id` is given.
- `update_matrix` renames a matrix, archives it or brings it back, attaches it under the matrix of
  the level above or detaches it; only what is given changes, and `null` counts as not given (only an
  empty `parent_matrix_id` detaches). Renaming is new: no tool did it.
- `show_roadmap` takes `view`: `site` (default) or `comparison` (the sites side by side).
- `get_management_architecture` takes `focus`: `overview` (default), `theme` (is a theme deployed
  from vision to operational meetings) or `topic` (which meeting fits a topic). Without `focus`, a
  `theme_id`/`theme_name` means `theme` and a `topic` means `topic`.
- Tool descriptions are short; `get_help` topic `tools` holds the reading guides (indicator board,
  agenda, external audience, sharing, roadmap translation rights).
- The hosted server writes one journal line per tool call: tool, alias used, organization id,
  transport, protocol era, failed or not. Never the arguments nor the result. The local mode writes
  nothing (its stdout is the protocol channel).

### Deprecated (answered until 5.1.0)

A retired name is absent from `tools/list` but still callable, in hosted and local mode. It runs the
new tool with the arguments below, and the answer carries `deprecated`: the new tool and the exact
arguments to call it with.

| Retired name | Call instead |
|---|---|
| `list_objectives` | `get_matrix_data` with `view: "elements"` (same `matrix_id`, `quadrant`, `status`) |
| `get_matrix_summary` | `get_matrix_data` with `view: "summary"` (same `include_correlations`) |
| `get_matrix_completeness` | `get_matrix_data` with `view: "completeness"` |
| `add_idea` | `upsert_idea` without `idea_id` |
| `update_idea` | `upsert_idea` with `idea_id` (refused without it, rather than creating an idea) |
| `archive_matrix` | `update_matrix` with `archived` (default `true`, as before) |
| `set_matrix_parent` | `update_matrix` with `parent_matrix_id` (empty string detaches) |
| `show_site_comparison` | `show_roadmap` with `view: "comparison"` |
| `diagnose_theme_deployment` | `get_management_architecture` with `focus: "theme"` |
| `suggest_meeting_for_topic` | `get_management_architecture` with `focus: "topic"` |

### Plugin 1.6.0

The skills name the new tools (`build-x-matrix`, `plant-pulse-to-matrix`, `strategy-cockpit`,
`weekly-sync`).

## 4.10.1 — 2026-12-02

### Fixed

- `set_correlation` (hosted mode) returned `"correlation": null` on every write: the API answers with
  the correlation itself, not under a `correlation` key. It now returns the correlation it wrote (ids,
  titles, strength). The local mode was not affected.
- `upsert_element` called north "3-5 year vision", while `get_help` says north lines are long-term
  objectives that serve the vision (the vision itself is text, written with `set_strategic_context`).
  Both now say long-term objectives.
- The recommended number of elements per quadrant now matches what the completeness score counts:
  north 3 to 5, east 3 to 7, south 5 to 10, west 3 to 6 (it said "3 to 5" for every quadrant).
- A KPI with readings takes its current value from its latest reading. `upsert_element` with a
  different `current_value` wrote it beside the readings, so the value and its history could disagree;
  it is now refused (`KPI_HAS_READINGS`) in hosted and local mode, and a new value goes through
  `update_element_status` (`current_value` with `period`). Sending the stored value back still passes.

### Changed

- Completeness score, indicator balance: partial credit. An initiative (or an objective, through its
  initiatives) linked to both a result and a performance KPI counts 1, to one type only 1/2, to none 0.
  All-or-nothing counted an initiative measured by its leading indicator alone as a failure. Suggestions
  list elements with no KPI first. Same rule in hosted and local mode; see docs/completeness-score.md.
- `whoami` adds a plain-words `plan.note` when the plan limits are shown but not enforced (beta).
- `get_matrix_summary` says it carries no element titles, points to `get_matrix_data` for the full
  state, and tells where an unvalidated draft of the written frame sits
  (`strategicContext.matrix.draft`).
- `get_help` topic `modeling` states the indicator balance rule of the score (an annual objective or an
  initiative is balanced when it reaches one result KPI and one performance KPI) and warns against links
  added only to raise it.
- `get_help` topic `companions`: which of the agent's other tools to pair with Hoshin, family by family
  (KPI readings, initiatives, reviews, written frame).

### Added

- The plugin's skills can be served over MCP (`io.modelcontextprotocol/skills`, SEP-2640:
  `skills/list`, `skills/get`, `skill://` resources), off unless `MCP_SKILLS=on`.

## 4.10.0 — 2026-11-18 (since 4.8.1)

### Added

- **Indicator board**: `get_kpi_board` reads every KPI of a matrix month by month, grouped under the
  annual objective it measures through the initiatives it is linked to. A reading due for the last
  closed period and absent is a cell of its own (`missing`); an objective nothing measures and a KPI
  tied to no objective both show. Hosted and local mode (the local mode has no directory of people, so
  no owner name).
- `set_kpi_definition` takes `direction` (`up` when higher is better, `down` when lower is better). The
  board gives a verdict — trend improving or worsening, target met or not — only with it; without it the
  trend is "up" or "down" and the tool tells the agent to ask rather than guess.
- **Written frame of a strategy** (4.9.0): `set_strategic_context` writes the organization's purpose and,
  per matrix, the vision, the context and the tradeoffs. It writes a draft and returns the link where a
  person validates it; validation happens in the app, never through a token. `get_matrix_data` and
  `get_matrix_summary` return `strategicContext`; an external reading only carries validated text marked
  shared. `get_agenda` reports a draft waiting for more than seven days
  (`strategic_context_to_validate`). The local mode has no validation step and says so.
- Plugin 1.3.0: the skills use the board for a review agenda and a weekly sync, record the direction of
  a KPI when they define it, and start a matrix with its written frame.
- Plugin 1.4.0: `coach-an-initiative`, a one-to-one with the owner of an initiative. Claude asks five
  questions, brings the facts of the matrix and of the indicator board, never proposes the step, and
  writes the cycle in the notes of the initiative. After the coaching kata described by Mike Rother
  (*Toyota Kata*, 2009); "kata" is his word, not an official Toyota procedure. The same guidance is in
  `get_help` topic `coaching`, for clients without the plugin.
- Plugin 1.4.1: `run-review-cycle` offers four questions before a review is recorded (what did we
  expect, what happened, why the difference, what do we keep and change), answered by the participants
  and written in the notes. After the US Army after-action review (Training Circular 25-20, 1993). The
  same guidance is in `get_help` topic `workflows`.
- Plugin 1.5.0 (2026-11-19): each skill stands alone, for agents that install a skill without the
  plugin. Every `SKILL.md` says where its tools come from (the hosted connector or the local mode, and
  what the local mode does not have), and every skill has a README. `build-x-matrix` uses the quadrant
  sizes the completeness score reads, calls out an activity given as a KPI, keeps a proposal as a draft
  until the people who carry it have answered (catchball), and comes with an example read on the demo
  matrix. `get_help` topic `local` lists everything the local mode lacks.

### Fixed

- `get_agenda` with `matrix_id`: `recentReviews` listed the last completed reviews of the whole
  organization, so an agent working on one matrix could read another committee's decisions. They are
  now the reviews of that matrix, or attached to none, in hosted and local mode.

### Security

- Dependencies updated within their declared ranges: body-parser 1.20.9 (denial of service on a
  malformed JSON body), proxy-addr 2.0.8, hono 4.13 and @hono/node-server (through
  `@modelcontextprotocol/node`), zod 4.6.7, express 4.22.3. `pnpm audit` reports no known
  vulnerability. No code change; the hosted server runs these versions since 2026-11-15.

## 4.8.1 — 2026-11-13

### Fixed

- Hosted mode: `update_element_status` dropped `origin_tool`, `origin_ref` and `extracted_at`, so a KPI
  reading was stored without its source. The handler now passes every argument on.
- Plugin 1.1.2: `plant-pulse-to-matrix` says how a PPM KPI comes from the quality component, names the
  KPIs the plant records cannot give, and makes one idea per recurring pattern.

## 4.8.0 — 2026-11-13 (since 4.5.0)

### Breaking

- No tool both reads and writes any more, as the Claude connectors directory requires.
  `share_matrix` only creates a public link (its `action` argument is gone): `list_matrix_shares` lists
  the links of a matrix, `revoke_matrix_share` ends one. `translate_roadmap` only writes and refuses a
  call with no text: `get_roadmap_translation` reads what is stored for a language.

### Added

- Every tool carries a `title`, on the tool and in its annotations.
- **Excellence roadmap** (hosted only): a maturity grid assessed site by site, each site being a matrix of
  the cascade. `get_excellence_roadmap`, `assess_roadmap_item` (a level and its evidence, in the site's
  draft self-assessment), `get_roadmap_translation` and `translate_roadmap` (one grid, several languages;
  writing a translation needs an organization admin), and two MCP App views on `ui://hoshin/roadmap`:
  `show_roadmap` (one site, item by item) and `show_site_comparison` (sites side by side). `get_agenda`
  reports the roadmap items that need attention. In local mode these tools answer that the roadmap lives
  in the hosted app.
- **Plugin 1.1.1**: the `plant-pulse-to-matrix` skill, which carries a plant agent's daily records (the
  Claude for Manufacturing morning plant pulse and Quality Register, read with the Artifact and ArtifactData
  tools) up to the site matrix.

### Security (hosted HTTP transport only)

- Sessions are capped per organization (`MCP_MAX_SESSIONS_PER_ORG`, 200), whatever number of credentials it holds.
  When the session map is full, the organization holding the most sessions gives up its least recently used one,
  so a newcomer is always admitted (`lib/session-room.js`).
- A session kept alive by an open stream has its credential validated again after 12 hours without a request
  (`MCP_SESSION_STREAM_IDLE_MS`), and is closed if it is refused.

## 4.5.0 — 2026-11-08 (since 3.1.0)

### Breaking (4.0.0)

- The stdio bridge to the hosted API (`hoshin-kanri-mcp-remote`) is retired: connect to
  `https://hoshin.app/mcp` over HTTP, with OAuth or an API token in the `Authorization` header.
- Built on the MCP SDK v2. Two protocol revisions are served: 2026-07-28 (stateless, `server/discover`)
  and 2025-11-25 (`initialize`, sessions).

### Added

- **Claude plugin** (`mcp-server/plugin/hoshin-kanri`, marketplace at the repository root): the hosted
  connector and six skills.
- **`show_matrix`**: the X-Matrix and its initiative cards as an MCP App (SEP-1865, `ui://hoshin/matrix`),
  displayed in the conversation by hosts that support it; text elsewhere.
- **Review cycle**: `get_agenda` (and the `hoshin://agenda` resource), `schedule_review`,
  `record_review` (decisions as stated, a snapshot of the matrix), `get_review`, `upsert_cadence`.
- **KPI readings by period** with their source (`origin_tool`, `origin_ref`, `extracted_at`) and a
  provisional or final status; a progress log for objectives and initiatives.
- **`upsert_initiative_sheet`**, **`set_kpi_definition`**, **`list_members`**.
- **What may leave an organization**: elements marked `internal`, `get_matrix_data`
  `audience: "external"`, `share_matrix` `hide_figures` and `full_sheets`.
- **`export_matrix_image`**: the matrix as SVG or PNG, vision at the bottom or on top, or one page per
  initiative.
- **Repair**: `archive_matrix`, `delete_matrix` (exact name required), `delete_element`.
- **Identity and help**: `whoami`, `get_help` (the manual, for clients that show neither the server
  instructions nor the prompts), `report_missing_capability`.

### Fixed

- The server instructions named the quadrants the other way round from the writing tools: north = vision,
  east = annual objectives, south = initiatives, west = KPIs.

## 3.1.0

### Added — strategy deployed across levels

- **`get_cascade`** and **`set_matrix_parent`**. Hoshin kanri is deployed
  floor by floor: what the group decides this year (annual objectives,
  initiatives) becomes what a business unit must achieve, then a site. A matrix
  can now point to the matrix above it, and an element to the element of the
  parent matrix it deploys. `get_cascade` returns the tree, and for each
  parent → children edge: what was taken up and by whom, what nobody took up,
  the children's objectives anchored to nothing above, and a coverage
  percentage. Cancelled and completed elements are left out of the counts.
- **`create_matrix`** takes `parent_matrix_id`; **`upsert_element`** takes
  `parent_element_id` (an empty string removes the link). Links are refused on
  the matrix itself, in a cycle, beyond four levels, or to an element outside
  the direct parent matrix. Moving a matrix under another parent clears the
  element links that no longer point into it.
- Local JSON mode implements both tools, with the same rules. The analysis is
  a pure module (`lib/cascade.js`) kept identical to the hosted one by a parity
  test.

### Fixed

- Local JSON mode: changing an element's quadrant through `upsert_element` now
  moves it to the new quadrant instead of leaving it filed under the old one.

### Security

- **An HTTP session is bound to the principal that opened it.** The
  `Mcp-Session-Id` alone used to be enough to drive a session, and `GET` /
  `DELETE /mcp` asked for no token. Every request now needs a Bearer whose
  principal (API token, or OAuth user + client) matches the session; anything
  else gets `404 SESSION_NOT_FOUND`. A session is only created by an
  `initialize` request, with caps per principal (`MCP_MAX_SESSIONS_PER_PRINCIPAL`,
  default 50, least recently used evicted) and in total
  (`MCP_MAX_SESSIONS_TOTAL`, default 2000).
- **Tool ids can no longer leave their resource.** Ids such as `matrix_id` or
  `share_id` are interpolated into API paths, and `fetch` resolves `..` and cuts
  at `?` or `#`: a crafted id could turn one tool into a call on another
  endpoint with the user's token. `lib/safe-endpoint.js` now refuses any path
  segment outside `[A-Za-z0-9_-]` and any query string a tool could not have
  built, in both remote transports. Local JSON mode refuses unsafe matrix ids
  the same way, so an id cannot point outside the data directory.

## 3.0.0

### Added — an agent can now build a strategy, not only read one

- **`create_matrix`**, **`upsert_element`** and **`set_correlation`**. Until now
  the server could read a matrix, score it, diagnose a theme and move a status
  forward, but the structure itself had to be typed into a web UI. An agent can
  now start from nothing: create the matrix, add each objective, KPI and
  initiative, wire the adjacent quadrants, then ask
  `get_matrix_completeness` what is still missing.

  `upsert_element` creates when given a `quadrant` and a `title`, and updates
  when given an `element_id`. `set_correlation` with `strength: "none"` removes a
  link. Both accept an optional `matrix_id` and otherwise target the default
  matrix.

### Fixed

- **Local JSON mode hung on every element write.** `updateElement` held the
  per-matrix lock and then called `saveMatrix`, which waited for that same lock:
  a non-reentrant mutex waiting on its own caller. `update_element_status` — the
  only write path sovereign mode had — never returned. The mutex is now
  reentrant, and local writes are covered by tests that run under a timeout, so a
  hang fails instead of stalling.
- **Tool schemas advertised values the API rejects.** `add_idea` failed on its
  own default: it offered
  `conversation | team_meeting | customer_feedback | market_analysis | internal_audit | other`
  where the API accepted
  `team_meeting | client_feedback | market_watch | internal | other` — two values
  in common out of six. `conversation` is now a first-class source (for an
  agent-first product it is the most informative provenance there is) and the
  enums are aligned. `on_hold`, offered by `list_objectives` and
  `update_element_status`, never existed on the API side and is gone.

### Breaking

- **`get_matrix_completeness` returns structured suggestions.** `suggestions`
  was `string[]`; it is now an array of `{ code, params, message }`. Read
  `message` for the English prose an assistant can relay verbatim — it is the
  direct replacement for the old string. Use `code` + `params` to render the
  suggestion in another language.

  ```diff
  - "suggestions": ["Ajouter 1 élément(s) dans Initiatives …"]
  + "suggestions": [{
  +   "code": "coverage.low",
  +   "params": { "quadrant": "south", "count": 1 },
  +   "message": "Add 1 element(s) to Initiatives (South) to reach the recommended minimum"
  + }]
  ```

  The twelve codes and their params are documented in
  [docs/completeness-score.md](docs/completeness-score.md#the-suggestion-contract).

### Fixed

- **The score answers in English.** `suggestions` and `aiContext` were emitted in
  French while the rest of the agent surface is English, so an English-speaking
  user in sovereign local mode received a French diagnosis. `levelLabel` is now
  English too; the `level` keys (`bon`, `incomplet`, …) are unchanged, they are
  stable API identifiers.
- **"Add 0 element(s)".** The coverage suggestion counted the elements missing to
  reach the *hard minimum* instead of the recommended range, so a quadrant just
  under the range was told to add zero elements.
- **Idle sessions are swept** (Streamable HTTP transport). Clients are supposed
  to end a session with `DELETE /mcp` and often do not; every abandoned session
  kept a transport, an MCP server instance and a bearer token alive for the
  lifetime of the process. Sessions holding an open SSE stream are exempt.
  Tunable with `MCP_SESSION_IDLE_MS` (default 30 min) and `MCP_SESSION_SWEEP_MS`
  (default 5 min); `GET /health` now reports the live session count.

### Changed

- The version advertised over MCP is read from `package.json`, so the three
  transports, the npm package and the registry manifest cannot drift apart.

## 2.0.1

First release of this repository. The MCP server was previously published from a
private monorepo; the code it shipped is unchanged. See the
[registry entry](https://registry.modelcontextprotocol.io) for
`io.github.wellknownmcp/hoshin-kanri`.
