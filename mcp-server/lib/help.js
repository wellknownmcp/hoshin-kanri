// get_help: the server's own manual, served the same by every transport
// (docs/sprint-identite-agent-et-plans.md). Static text, no API call: an agent
// can read it before it has any rights, and the local mode sends nothing anywhere.
// Several clients (claude.ai among them) show neither the server instructions nor
// the prompts to the model: what an agent must know is here and in tool descriptions.

import { getPromptMessages } from './prompt-definitions.js';

const TOPICS = {
  overview: `Hoshin Kanri keeps an organization's strategy as an X-Matrix and runs its review cycle.
The matrix has four quadrants, named as upsert_element and get_matrix_data name them: north = long-term objectives
(3-5 years), east = annual objectives, south = initiatives, west = KPIs.
Above the lines there is a written frame, strategicContext in get_matrix_data: the purpose of the organization
(why it exists) and, per matrix, its vision, context and tradeoffs. Read it before the lines: it says why. How a picture of the matrix is turned
on the page does not change these names. Correlations link adjacent quadrants only
(north-east, east-south, south-west, west-north); a KPI measures an objective through the initiatives that serve it.
Start a session with whoami (who you act as, what you may do), then list_matrices, then get_agenda
(what is due before the next review). Read before you write; the people decide, you prepare and record.`,
  workflows: `Review cycle:
1. get_agenda: today's date, reviews ahead, what is due (review to prepare, review held but not recorded,
   cadence with no review scheduled, KPI missing the reading of the last closed period, initiative without an update, overdue action).
2. Before a review: update KPIs and initiatives (update_element_status with period, current_value or progress),
   then prepare the agenda (get_matrix_data view "summary", get_management_architecture focus "theme").
3. After a review: record_review with the notes, the decisions as the participants stated them, the elements discussed, and held_on.
   It keeps a snapshot of the matrix as it stands then: record before correcting figures. get_review reads it back.
   Before closing, offer the people four questions on the period (an after-action review, US Army TC 25-20, 1993):
   what did we expect (the last review's decisions), what happened (get_kpi_board, progress), why the difference
   (no blame), what do we keep and what do we change. They answer, not you; the answers go in notes under
   "What the period taught", what is decided goes in decisions. An offer, never a gate.
4. No review scheduled: schedule_review with the date get_agenda expects (a second call the same day is refused, MEETING_ALREADY_SCHEDULED).
Heartbeat agents: pass since (the time of your previous call) to get_agenda, so you never act twice on the same item.
Building a matrix: first the frame (ask the person why the organization exists and where it wants to be, then
set_strategic_context), then create_matrix if there is none, then upsert_element per quadrant, then set_correlation between adjacent quadrants; get_matrix_data view "completeness" scores it.
get_help topic "modeling" says how to fill it well. Owners: list_members gives the ids for owner_id; inviting a person is done in the app by an admin.
Initiatives: upsert_initiative_sheet (why, expected result, milestones, next action, health with its sentence, blockers).
KPIs: set_kpi_definition (formula, source system and reference, data owner, frequency), read it before every reading.
Cadences: upsert_cadence creates or changes one (a monthly committee); get_management_architecture lists them.
Several matrices: pass matrix_id everywhere as soon as list_matrices shows more than one. Without it, every tool uses the
same one: the default matrix if it is active, else the first active one.
Mark visibility "internal" on what must not leave the organization (named prospects or clients, salaries) before share_matrix or an external picture.
Repairing: delete_element for a duplicate or a mistake (update_element_status "cancelled" for something the organization dropped);
update_matrix archived sets a matrix aside (and renames or attaches one); delete_matrix asks for its exact name and cannot be undone.
Copying a value from another tool (HubSpot, a finance tool): pass origin_tool, origin_ref and extracted_at with current_value.
Which of your other tools to pair with Hoshin, family by family: get_help topic "companions".
To show the matrix to the person in the conversation: show_matrix (the X-Matrix and a card per initiative; hosts with MCP Apps draw it).
To show the excellence roadmap: show_roadmap (view "site": one site, item by item, with its targets; view "comparison": the sites side by side).
For anything shown outside the organization, read with get_matrix_data audience "external": the same filter as a public link,
so you never decide alone what may leave. Each initiative has a page (pageUrl), the reference version to cite.
For a deck: export_matrix_image (audience "external" leaves out internal elements and every figure; layout "initiatives"
gives one page per initiative sheet). It returns SVG; format "png" returns the pictures as images, for Google Slides.
Weekly sync with an execution tool (Linear, Jira): the prompt weekly_sync. Ideas from the field: upsert_idea adds one, and with idea_id triages it.
Groups and sites: get_cascade, update_matrix parent_matrix_id.
A one-to-one with the owner of an initiative, by questions: get_help topic "coaching".
The numbers at a glance: get_kpi_board (every KPI month by month under the annual objective it measures, readings that are due,
and a verdict only where the indicator says which way is better: set_kpi_definition direction).`,
  heartbeat: `A recurring agent (a scheduled task, a heartbeat) does this at each pass:
whoami once, then get_agenda with matrix_id "all" and since = the time of its previous pass. For each item, by kind:
- review_upcoming: prepare it. Take the readings that are due (see kpi_reading_missing), update the initiatives,
  then write the agenda for the people (get_matrix_data). Alone: yes. Send it to the people who run the review.
- review_unrecorded: the review was held and not recorded. Ask the people what was decided; then record_review with
  their words. Never write decisions nobody stated.
- review_unscheduled: propose a date to a person; once agreed, schedule_review. Alone: only if a person asked for it.
- kpi_reading_missing: read the KPI's definition (get_matrix_data, kpiDefinition), take the value where it
  says, then update_element_status with current_value, period, origin_tool, origin_ref, extracted_at. Alone: yes.
  A reading of an open period is provisional and may be corrected; once its period has ended it is final.
- strategic_context_to_validate: a draft of the written frame (purpose, vision, context, tradeoffs) has waited more
  than a week. Remind the person who can validate it and give them the link (validateUrl in get_matrix_data,
  strategicContext). Alone: the reminder only. You cannot validate, and you do not rewrite a draft to restart the wait.
- roadmap_assessment_due, roadmap_item_unlinked, roadmap_link_closed, roadmap_score_unproven: gaps of the
  excellence roadmap (get_excellence_roadmap, "findings"). Signal them to the person who owns the site: a
  site to assess again, an item under its target with no initiative or with a closed one, a score with no
  evidence. Setting a target, linking an initiative and validating an assessment are done in the app.
  One grid, several languages: a site reads the roadmap in its own. get_roadmap_translation reads a language, translate_roadmap writes it,
  for an admin only (a translation is part of the standard); an editor signals a wrong one to the owner.
- initiative_stale: get the progress from the execution tool (external_ref) or ask the owner; then update_element_status
  with progress and notes, and upsert_initiative_sheet for the next action and the health. Alone: from a tool, yes;
  the health of an initiative is the owner's call, propose it.
- action_overdue: remind the person it is assigned to; never close it in their place.
Write what you did in one short message to the people concerned. Keep your schedule, your since cursor and your
collection recipe in your own configuration: they are how you work, not the strategy.`,
  modeling: `Filling a matrix well:
- Start from the written frame (strategicContext in get_matrix_data). If it is empty, ask the person for it before
  you propose a single line, and store what they said with set_strategic_context: purpose (why the organization
  exists), vision (where it wants to be at the horizon), context (where it starts from), tradeoffs (what it gives up).
  You write a draft; a person validates it in the app, at the link the tool returns. A draft is a proposal: never
  present it as the position of the organization, and never as validated. North lines are long-term objectives
  that serve the vision, not the vision itself.
- Elements per quadrant, as the completeness score counts them: north 3 to 5, east 3 to 7, south 5 to 10, west 3 to 6. Fewer leaves the strategy vague,
  more dilutes it.
- Correlation strength: strong = the initiative is designed for this objective, or the KPI measures it directly;
  medium = it contributes clearly but is not the main lever; weak = an indirect or partial effect. No link rather than a weak one
  when in doubt: a matrix full of weak links tells the committee nothing.
- Status "draft" for a hypothesis the committee has not validated yet; it becomes "active" once the review agrees.
- Visibility "internal", at creation, for anything that must not leave the organization (named prospects or clients,
  amounts, salaries): upsert_element with visibility. Public pages and external pictures leave it out, with its links.
- A KPI measures an annual objective through the initiatives that serve it. Give each KPI indicator_type
  (result or performance) and a definition (set_kpi_definition), so another agent computes it the same way.
  The indicator balance of the score gives an annual objective or an initiative full credit when it reaches at
  least one result KPI and one performance KPI (an objective through its initiatives), half credit with one type,
  none without a KPI. Link a KPI only where it truly measures the line: a balance bought with artificial links
  misleads the committee.
- Each initiative gets a sheet a committee reads in two minutes (upsert_initiative_sheet). When an execution tool
  holds the project, set external_ref, keep the tasks there and the sheet as its summary.`,
  coaching: `Coaching the owner of an initiative: you ask five questions, the person answers. You never propose
the solution or the next step; you bring the facts of the matrix and keep a trace of what was learned.
Read first: get_matrix_data (the initiative's sheet: expected result, the KPI it is measured by, blockers, next
action, last updates) and get_kpi_board (the readings of that KPI, its trend, a reading that is missing).
Then, one question at a time, each preceded by one line of facts:
1. What are we trying to reach? (the expected result and the KPI target; a nearer step the person names is the
   target condition of this cycle)
2. Where are we now? (last readings and trend; if a step was taken since last time: what was expected, what
   happened, what was learned)
3. What is in the way, and which obstacle are you working on now? (one only)
4. What is your next step, and what do you expect from it?
5. When can we see what we learned from that step? (a date)
If the person asks what to do, give the question back or offer a fact. With their agreement, write it down in
their words: update_element_status notes (start with "Coaching": obstacle, step, expectation, date), and
upsert_initiative_sheet next_action; the health stays the owner's call.
The app has no field yet for a target condition of the coming weeks nor for an experiment and its result: they
live in the notes. The pattern is the coaching kata described by Mike Rother (Toyota Kata, McGraw-Hill, 2009);
"kata" is his word, not an official Toyota procedure, so do not say "Toyota does it this way".`,
  companions: `Hoshin holds the strategy and its reviews; the facts it needs live in other tools. This server has no
connector and cannot see your other servers: you can. Look at the tools you hold besides these, and pair them by family:
- KPI readings (west): accounting, finance, BI or CRM tools (a semantic layer or a dashboard tool counts).
  Read the KPI's definition first (get_matrix_data, kpiDefinition: source_system, source_ref, formula; set_kpi_definition
  writes it), take the value there, then update_element_status with current_value, period, origin_tool, origin_ref and extracted_at.
- Initiatives (south): the execution tool where the project lives (Linear, Jira, Asana...). Set external_ref on the
  initiative, read progress there, write it with update_element_status (progress, notes). Tasks stay in that tool;
  the prompt weekly_sync carries the whole routine.
- Reviews: a calendar and a mail or chat tool. get_agenda says what is due; schedule_review records the date the people
  agreed; you send the agenda and the minutes through their tools, with their agreement; record_review keeps the decisions.
- Written frame and initiative sheets: the document tool where strategy notes already exist. Read them to propose
  set_strategic_context (a draft a person validates) and upsert_initiative_sheet; cite the document, never invent.
- Ideas from the field: mail, chat or support tickets. upsert_idea with linked_element_id, the element it concerns.
If you see such tools, offer the person once to pair them, family by family, before reading anything in them.
If you see none, say which family would help most: the source of the KPI readings, then the execution tool, then the calendar.
A tool without an MCP server or an API: ask for an export (a spreadsheet) and record where it comes from in origin_ref.
Each tool keeps its own rights: read there only what the person may read there. Never copy a figure without its origin.`,
  prompts: `Two prompts carry a whole workflow. Clients that do not show MCP prompts can read their text here,
in "prompts" below: follow it as if the user had picked the prompt.
- matrix_artifact: build an interactive X-Matrix for a leadership meeting from get_matrix_data.
- weekly_sync: sync the initiatives with the execution tool (Linear, Jira) and prepare the weekly agenda.`,
  rights: `What a connection may do is the member's role, capped by the credential:
- OAuth (claude.ai, Cursor, Desktop): you act as the person who consented, capped by the scopes (mcp:read, mcp:write, mcp:admin).
- API token (hk_...): created by an admin, it acts as that admin, capped by its permissions (read, or read and write: editor at most).
- A matrix with assigned editors can only be changed by them and by admins (MATRIX_EDIT_RESTRICTED).
- The plan limits sizes (matrices, users) and single sign-on, never what an agent may do: whoami says whether limits are enforced.
- A connection acts in one organization. A person may have several: to act in another, they connect the client
  a second time and choose that organization on the consent screen. This connection is not told the others.
Call whoami to read all of it for your connection, including which matrices you may edit.`,
  errors: `Errors arrive as "HTTP <status> <CODE>: <message>". The common ones:
FORBIDDEN (role too low for this write),
PLAN_LIMIT_MATRICES / PLAN_LIMIT_USERS (plan limit reached), MATRIX_EDIT_RESTRICTED (matrix reserved to its editors),
NOT_ADJACENT (correlation between non-adjacent quadrants), NOT_A_KPI / KPI_NO_PROGRESS (a reading or a definition on a non-KPI, a progress on a KPI),
NOT_AN_INITIATIVE (a sheet on a non-initiative), HEALTH_NOTE_REQUIRED (a health without its sentence), MEASURE_NOT_A_KPI (measured_by is not a KPI of the matrix),
PARENT_NOT_FOUND / SELF_PARENT / CADENCE_CYCLE (parent cadence),
CASCADE_CYCLE / CASCADE_TOO_DEEP (update_matrix or create_matrix: a parent that would make a loop or a fifth level),
MEETING_ALREADY_SCHEDULED, MEETING_ALREADY_COMPLETED, MEETING_CANCELLED, DATE_IN_FUTURE,
ELEMENT_NOT_FOUND, VALIDATION_ERROR (with the invalid fields), RATE_LIMITED,
CONFIRMATION_MISMATCH (delete_matrix: confirm_name is not the exact name), DEFAULT_MATRIX_ADMIN_ONLY (archiving or deleting the default matrix).
If what you need does not exist, say so with report_missing_capability.`,
  tools: `Details of the tools, beyond their short descriptions.
get_matrix_data: view "full" returns strategicContext first (purpose, the vision, context and tradeoffs of the matrix,
and the vision of the matrix above; a draft in it is a proposal nobody validated yet: strategicContext.matrix.draft),
then every element (id, title, status, progress, externalRef, indicator type, target and current value, owner), each KPI's
last 8 readings oldest first, each element's last 3 updates, every correlation, and the score. Each initiative carries its
sheet and pageUrl (its page in the app: cite it as the reference version); each KPI its definition; each reading its status,
provisional while its period runs, final after. view "summary" has no element titles. view "elements" without matrix_id
lists every matrix, each row tagged with matrixId and matrixName. audience "external" leaves out internal elements and their
correlations, every value, target, unit, link, name, reading, update and definition; a sheet keeps why, expected result,
milestones, next action and health; the score counts what is shown.
Completeness score: coverage 15%, density 20%, orphans 20%, chains 25%, indicator balance 20%. Indicator balance: an
initiative, or an objective through its initiatives, reaching a result (lagging) and a performance (leading) KPI counts 1,
one type 1/2, none 0; an objective with no initiative is left to chains.
get_kpi_board: a cell "missing" is a due reading, the last closed month, or the last closed quarter for a quarterly
indicator. Take it with update_element_status and pass period explicitly (YYYY-MM, or YYYY-Qn): the default period is the
running quarter and would not fill it. trend compares the last reading with the one before (month with month, quarter with
quarter); "improving", "worsening" and onTarget exist only when the indicator has a direction. noVerdict: no_direction (ask
which way is better, set_kpi_definition direction; never call a trend good or bad yourself), no_target, not_a_number (a
target or reading like "≥ 95" or "1,250": propose to rewrite it), stale, no_reading. A group with no rows is an annual
objective nothing measures; the group with objective null holds indicators tied to no objective: raise both. One target
per indicator, for the year. pageUrl is the same board in the app (absent in local mode, which has no owner names).
get_agenda: reviews to prepare come 7 days ahead (1 for weekly ones); items: review held but not recorded, cadence with no
review scheduled, KPI without the reading of the last closed period, initiative without an update within the review rhythm,
overdue action. Pass since = the time of your previous call; openCount still counts every item.
record_review: the snapshot it keeps (values, progress, health, latest readings, score) is what get_review returns, even
after a figure was corrected. A review is recorded once (MEETING_ALREADY_COMPLETED).
upsert_element: north lines are long-term objectives that serve the vision; the vision is the text of set_strategic_context.
A KPI with readings takes its value from the latest one; a new value goes through update_element_status (current_value with
period). parent_element_id names the element of the parent matrix this one deploys (usually a parent east or south becomes a
north or east below); the matrix needs a parent. visibility "internal" does not restrict who reads it inside.
share_matrix: anyone with the link reads the title, elements, correlations and score until it is revoked or expires; never
indexed. Without hide_figures, the page opens with the validated sections of the written frame marked shared (purpose and
vision by default). For sharing inside a claude.ai Team organization, prefer the prompt matrix_artifact.
set_strategic_context: each field given replaces, null clears, absent is kept. Vision and purpose are meant to be shared once
validated; context and tradeoffs stay internal unless visibility says otherwise. Validating is done by a person in the app.
assess_roadmap_item: not_applicable clears the level, a level given later makes the item applicable again. The site keeps
being judged on its last validated assessment until a person validates the draft; an official assessment is an auditor's.
translate_roadmap: a translation is part of the standard, so writing one needs an organization admin (an API token created
by an admin with the admin permission); a claude.ai connector acts as an editor at most and gets 403. At least one text.
The source language is edited in the app.
get_management_architecture focus "theme": a deployment score, coverage per level and suggestions; without theme_id or
theme_name the available themes are listed. focus "topic": the meeting level and cadence for a topic, from its nature and,
with element_id, from the quadrant of that element.
Retired names (5.0.0), still answered until 5.1.0 with a "deprecated" field: list_objectives, get_matrix_summary and
get_matrix_completeness (get_matrix_data view "elements", "summary", "completeness"); add_idea and update_idea (upsert_idea);
archive_matrix and set_matrix_parent (update_matrix); show_site_comparison (show_roadmap view "comparison");
diagnose_theme_deployment and suggest_meeting_for_topic (get_management_architecture focus "theme", "topic").`,
  local: `Local mode keeps the matrix in JSON files on this machine (HOSHIN_DATA_DIR); nothing is sent anywhere.
The same tools work, except what involves other people: the public links (share_matrix, list_matrix_shares, revoke_matrix_share: no public page, and no page URL in the results), the excellence roadmap (it lives in the hosted app), list_members (owners are free text), the validation of the written frame (set_strategic_context writes the text at once) and report_missing_capability (it gives you the address to file it yourself).
Rights do not apply: whoever runs the server owns the data.`,
};

export const HELP_TOPICS = Object.keys(TOPICS);

export function getHelp({ topic } = {}) {
  if (topic && !TOPICS[topic]) {
    return { error: `Unknown topic "${topic}". Topics: ${HELP_TOPICS.join(', ')}.` };
  }
  if (topic === 'prompts') {
    const text = (name) => getPromptMessages(name).messages.map((m) => m.content.text).join('\n\n');
    return { topic, text: TOPICS.prompts, prompts: { matrix_artifact: text('matrix_artifact'), weekly_sync: text('weekly_sync') }, topics: HELP_TOPICS };
  }
  if (topic) return { topic, text: TOPICS[topic], topics: HELP_TOPICS };
  return {
    topic: 'overview',
    text: TOPICS.overview,
    topics: HELP_TOPICS,
    more: 'Call get_help with one of these topics. Full reference: https://hoshin.app/llms.txt',
  };
}

export const ISSUES_URL = 'https://github.com/wellknownmcp/hoshin-kanri/issues';

/** report_missing_capability in local mode: nothing is sent, the agent gets the text to file. */
export function localCapabilityReport(args = {}) {
  const lines = [
    String(args.capability || '').trim(),
    args.use_case ? `Use case: ${args.use_case}` : null,
    args.feature ? `Listed capability: ${args.feature}` : null,
  ].filter(Boolean);
  return {
    sent: false,
    message: 'Local mode sends nothing. To tell the Hoshin Kanri team, open an issue (or ask the user to) with this text.',
    fileAt: ISSUES_URL,
    draft: lines.join('\n'),
  };
}

/** Sent at initialization: clients put it in the model's context without a tool call. */
export const SERVER_INSTRUCTIONS = `Hoshin Kanri keeps the organization's strategy as an X-Matrix (north: long-term objectives, east: annual objectives, south: initiatives, west: KPIs) and runs its review cycle. Above the lines, a written frame says why: the purpose of the organization and the vision, context and tradeoffs of each matrix (strategicContext in get_matrix_data; set_strategic_context proposes a draft a person validates in the app).
Start with whoami (who you act as, what you may change), then list_matrices, then get_agenda (today's date and what is due before the next review). get_help explains workflows, rights and error codes; its topic "companions" says how to pair Hoshin with the other tools you hold (finance, BI, CRM, projects, calendar).
Read before you write. People decide; you prepare, update readings and progress, and record what the review decided (record_review). If something you need does not exist, use report_missing_capability.`;
