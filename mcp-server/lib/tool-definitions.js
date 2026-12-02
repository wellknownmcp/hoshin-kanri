/**
 * MCP Tool Definitions for Hoshin Kanri
 * Shared between stdio, streamable-http, and local modes.
 *
 * 5.0.0 (docs/sprint-tools-5.md): 36 tools, short descriptions. What a description used to
 * explain at length is in get_help topic "tools"; retired names are aliases (lib/tool-aliases.js).
 */

export function getQuadrantLabel(quadrant) {
  const labels = {
    north: 'Long-term Strategic Objectives (3-5 years)',
    east: 'Annual Objectives',
    south: 'Actions & Projects',
    west: 'KPIs & Metrics'
  };
  return labels[quadrant] || quadrant;
}

// Links from a line to third-party tools (docs/sprint-liens-externes.md): a free label and a
// free reference, several per line. Hoshin keeps them and gives them back, it does not check
// what they point to. Same limits as src/lib/external-links.ts.
const LINKS_PARAM = {
  type: 'array',
  maxItems: 20,
  items: {
    type: 'object',
    properties: {
      label: { type: 'string', maxLength: 80, description: 'e.g. "Jira", "A3", "Drive"' },
      ref: { type: 'string', maxLength: 500, description: 'A URL, a ticket or project number, a path' },
    },
    required: ['label', 'ref'],
    additionalProperties: false,
  },
  description: 'Links to third-party tools. REPLACES the current list: read it first and send it back with your additions; [] clears it.',
};

const MATRIX_ID = { type: 'string', description: 'UUID of the matrix (default: the default matrix)' };
const ROADMAP_ID = { type: 'string', description: 'UUID of the roadmap; optional when there is one' };
const LOCALES = ['en', 'fr', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'cs', 'ro', 'tr', 'zh', 'ja'];

export const tools = [
  {
    name: 'whoami',
    description:
      'Who you act as: organization, member, the role of this connection (capped by token permissions or OAuth scopes), plan and limits, and which matrices you may edit. Call it first, then list_matrices and get_agenda.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'get_help',
    description:
      'The manual of this server. Topics: workflows, heartbeat (what to do with each get_agenda item), modeling, coaching, companions (tools to pair with), prompts, rights, errors, local, tools (details of each tool). Without a topic: the overview.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: { type: 'string', enum: ['overview', 'workflows', 'heartbeat', 'modeling', 'coaching', 'companions', 'prompts', 'rights', 'errors', 'local', 'tools'], description: 'One topic; omit for the overview.' }
      }
    }
  },
  {
    name: 'list_matrices',
    description:
      'The X-Matrices of the organization: id, name, default or not, parent matrix in a cascade (group → business unit → site), size. Start here when the user names a matrix: other tools take its matrix_id and default to the default matrix.',
    inputSchema: {
      type: 'object',
      properties: {
        include_archived: { type: 'boolean', description: 'Also list archived matrices (default false)' }
      }
    }
  },
  {
    name: 'get_matrix_data',
    description: `Read an X-Matrix: its frame, elements, links, values and score, whole or as one view. view "full" (default): the written frame (strategicContext, read it first), every element with status, progress, values, owner, last readings and updates, initiative sheets and KPI definitions, every correlation, and the completeness score. view "summary": counts per quadrant, key correlations, frame, ideas. view "elements": the element rows, filtered by quadrant and status; without matrix_id, those of every matrix. view "completeness": the score and its five metrics with suggestions. In the frame, what set_strategic_context wrote sits in draft until a person validates it; vision, context and tradeoffs stay null until then, and pendingDraft (full and summary) says what waits: never write it again.
Pass audience "external" for anything shown outside the organization: the filter of a public link applies.`,
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: { type: 'string', description: 'UUID of the matrix (default: the default matrix; for view "elements", every matrix)' },
        view: { type: 'string', enum: ['full', 'summary', 'elements', 'completeness'], description: 'What to read (default full)' },
        quadrant: { type: 'string', enum: ['north', 'east', 'south', 'west', 'all'], description: 'view "elements": north = long-term objectives, east = annual objectives, south = initiatives, west = KPIs (default all)' },
        status: { type: 'string', enum: ['draft', 'active', 'completed', 'cancelled', 'all'], description: 'view "elements": filter by status (default all)' },
        include_correlations: { type: 'boolean', description: 'view "summary": include correlations (default true)' },
        audience: { type: 'string', enum: ['internal', 'external'], description: 'external (view full only, which carries the score too): no internal elements, values, targets, names, readings or definitions (default internal)' },
        lang: { type: 'string', description: 'Two-letter language of the organization purpose, when translated' }
      }
    }
  },
  {
    name: 'get_kpi_board',
    description:
      'The indicator board of a matrix: each KPI month by month, grouped under the annual objective it measures, with target, readings, trend and onTarget. A cell "missing" is a due reading; onTarget null comes with noVerdict (e.g. no_direction: ask which way is better, set_kpi_definition). Reading guide: get_help topic "tools".',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: MATRIX_ID,
        months: { type: 'integer', minimum: 3, maximum: 12, description: 'Closed months to go back at most (default 6)' }
      }
    }
  },
  {
    name: 'get_cascade',
    description:
      'The deployment below a matrix (group → business units → sites), level by level: what each level took up from the one above, what nobody took up, lower priorities that name nothing above, and a coverage percentage. For "is our strategy deployed in the sites?" or a catchball.',
    inputSchema: {
      type: 'object',
      properties: { matrix_id: { type: 'string', description: 'UUID of the top matrix to read (default: the default matrix)' } }
    }
  },
  {
    name: 'get_agenda',
    description:
      'Where the organization stands in its review cycle: today (UTC), reviews ahead, last reviews and their decisions, and what is due (review to prepare or record, missing KPI reading, initiative without update, overdue action). Each item has a stable key and names its matrix; with several matrices it reads the default one (scope says which) and byMatrix counts what is due in every matrix. Pass since to get only what is new. Call it first in any follow-up session and at every heartbeat (get_help topic "heartbeat").',
    inputSchema: {
      type: 'object',
      properties: {
        since: { type: 'string', description: 'ISO date or datetime of your previous call: only items due after it' },
        horizon_days: { type: 'number', description: 'How far ahead the calendar looks, 1 to 180 days (default 30)' },
        matrix_id: { type: 'string', description: 'A matrix, or "all" for the whole organization (a heartbeat). Default: the default matrix when there are several active ones. Items of the organization (a cadence, the purpose) and the calendar are always there' }
      }
    }
  },
  {
    name: 'get_management_architecture',
    description:
      'The review system. focus "overview" (default): every cadence by level (strategic down to execution), with frequency, scope and tracked quadrants, and their ids. focus "theme": whether a strategic theme is deployed from vision to operational meetings, with a score. focus "topic": the meeting level and cadence that fit a topic.',
    inputSchema: {
      type: 'object',
      properties: {
        focus: { type: 'string', enum: ['overview', 'theme', 'topic'], description: 'What to answer (default: overview, or theme/topic when their arguments are given)' },
        theme_id: { type: 'string', description: 'focus "theme": UUID of the theme' },
        theme_name: { type: 'string', description: 'focus "theme": name of the theme (alternative to theme_id)' },
        topic: { type: 'string', description: 'focus "topic": the topic to find a meeting for' },
        element_id: { type: 'string', description: 'focus "topic": UUID of the element the topic relates to (optional)' }
      }
    }
  },
  {
    name: 'get_review',
    description:
      'A recorded review: date, notes, decisions, and the snapshot of the matrix taken when it was recorded (values, progress, health, latest readings, score), to see what a decision was based on. Review ids come from get_agenda.',
    inputSchema: {
      type: 'object',
      properties: { review_id: { type: 'string', description: 'UUID of the review (required)' } },
      required: ['review_id']
    }
  },
  {
    name: 'search_ideas',
    description: 'Search the ideas inbox by text, status, priority or tags.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Text search in title and description' },
        status: { type: 'string', enum: ['inbox', 'reviewing', 'accepted', 'rejected', 'implemented', 'all'], description: 'Filter by status (default all)' },
        priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical', 'all'], description: 'Filter by priority' },
        tags: { type: 'array', items: { type: 'string' }, description: 'Filter by tags (any match)' },
        limit: { type: 'integer', minimum: 1, maximum: 100, description: 'Maximum results (default 20)' }
      }
    }
  },
  {
    name: 'list_members',
    description:
      'The active members of the organization, id and name: the id is owner_id in upsert_element. Inviting a person is done by an admin in the app. No members in local mode.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'show_matrix',
    description:
      'Show the X-Matrix to the person in the conversation: the matrix drawn and a card per initiative. Displayed by hosts with MCP Apps (claude.ai web), as text elsewhere. To build your own view, read get_matrix_data. audience "external" when the screen is shared outside.',
    _meta: { ui: { resourceUri: 'ui://hoshin/matrix' } },
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: MATRIX_ID,
        audience: { type: 'string', enum: ['internal', 'external'], description: 'internal (default) or external: the filter of a public link' },
        orientation: { type: 'string', enum: ['bottom', 'top'], description: 'bottom (default): vision at the bottom; top: as the app' },
        lang: { type: 'string', enum: ['en', 'fr'], description: 'Language of the labels (default: the account language)' }
      }
    }
  },
  {
    name: 'export_matrix_image',
    description:
      'Draw the X-Matrix for a deck or report: SVG by default (PowerPoint, Keynote), format "png" for Google Slides. layout "initiatives": one page per initiative sheet. audience "external" leaves out internal elements, values, names and blockers.',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: MATRIX_ID,
        audience: { type: 'string', enum: ['internal', 'external'], description: 'internal (default) or external' },
        lang: { type: 'string', enum: ['en', 'fr'], description: 'Language of the labels (default: the account language)' },
        layout: { type: 'string', enum: ['matrix', 'initiatives'], description: 'matrix (default) or one page per initiative' },
        orientation: { type: 'string', enum: ['bottom', 'top'], description: 'bottom (default): vision at the bottom, as most templates; top: as the app' },
        format: { type: 'string', enum: ['svg', 'png'], description: 'svg (default) or png' }
      }
    }
  },
  {
    name: 'create_matrix',
    description:
      'Create an X-Matrix, then fill it with upsert_element and set_correlation. The first matrix becomes the default. For a site or business unit, pass parent_matrix_id (4 levels at most).',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Name, e.g. "Strategy 2027" (required)' },
        description: { type: 'string', description: 'What this deployment covers' },
        period_type: {
          type: 'string',
          // Must stay identical to MATRIX_PERIOD_TYPES in src/lib/enums.ts.
          enum: ['annual', 'quarterly', 'custom'],
          description: 'Planning horizon (default annual); multi-year = custom with period_start and period_end'
        },
        period_start: { type: 'string', description: 'YYYY-MM-DD' },
        period_end: { type: 'string', description: 'YYYY-MM-DD' },
        is_default: { type: 'boolean', description: 'Make it the default matrix' },
        parent_matrix_id: { type: 'string', description: 'UUID of the matrix of the level above' }
      },
      required: ['name']
    }
  },
  {
    name: 'update_matrix',
    description:
      'Change a matrix: rename it, archive it or bring it back (nothing is deleted), attach it under the matrix of the level above or detach it (links to the old parent are cleared). Only what is given changes; null counts as not given. Attaching is refused if it would create a loop or a fifth level. Archiving the default matrix needs an admin. Prefer archiving to delete_matrix.',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: { type: 'string', description: 'UUID of the matrix (required)' },
        name: { type: 'string', description: 'New name' },
        archived: { type: 'boolean', description: 'true archives, false brings it back' },
        parent_matrix_id: { type: 'string', description: 'UUID of the matrix above; empty string detaches' }
      },
      required: ['matrix_id']
    }
  },
  {
    name: 'upsert_element',
    description:
      'Create an element, or update one with element_id. north = long-term objectives (the vision itself is text: set_strategic_context), east = annual objectives, south = initiatives, west = KPIs (give indicator_type). Sizes the score expects: N 3-5, E 3-7, S 5-10, W 3-6. "draft" for an unvalidated hypothesis; visibility "internal" at creation for what must not leave the organization.',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: MATRIX_ID,
        element_id: { type: 'string', description: 'UUID of the element to update; omit to create' },
        quadrant: { type: 'string', enum: ['north', 'east', 'south', 'west'], description: 'Required when creating' },
        title: { type: 'string', description: 'Required when creating' },
        description: { type: 'string', description: 'Rationale, scope' },
        status: { type: 'string', enum: ['draft', 'active', 'completed', 'cancelled'], description: 'Default active' },
        target_value: { type: 'string', description: 'e.g. "38"' },
        current_value: { type: 'string', description: 'e.g. "31". A KPI with readings takes its value from them: use update_element_status (KPI_HAS_READINGS)' },
        unit: { type: 'string', description: 'e.g. "%", "k€", "days"' },
        indicator_type: { type: 'string', enum: ['result', 'performance'], description: 'West only: result = lagging, performance = leading' },
        external_ref: { type: 'string', description: 'URL or key of the project in the execution tool' },
        links: LINKS_PARAM,
        owner_id: { type: 'string', description: 'UUID of the owner (list_members); empty string clears' },
        due_date: { type: 'string', description: 'YYYY-MM-DD; empty string clears' },
        parent_element_id: { type: 'string', description: 'Cascade: UUID of the element of the parent matrix this one deploys; empty string removes' },
        visibility: { type: 'string', enum: ['shared', 'internal'], description: 'internal: never on a public page or external export (default shared)' }
      }
    }
  },
  {
    name: 'set_correlation',
    description:
      'Link two elements of adjacent quadrants (north↔east, east↔south, south↔west, north↔west), or unlink them with strength "none". Other pairs are refused (NOT_ADJACENT): a vision reaches a KPI through an objective and an initiative.',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: { type: 'string', description: 'UUID of the matrix (default: the matrix of the elements)' },
        from_element_id: { type: 'string', description: 'UUID of the first element (required)' },
        to_element_id: { type: 'string', description: 'UUID of the second element (required)' },
        strength: { type: 'string', enum: ['none', 'weak', 'medium', 'strong'], description: '"none" removes the correlation' }
      },
      required: ['from_element_id', 'to_element_id', 'strength']
    }
  },
  {
    name: 'update_element_status',
    description:
      'Record what happened to an element: status, a KPI reading for a period (current quarter by default; the same period again corrects it), the progress of an initiative or objective with a comment. Pass origin_tool and origin_ref when you copied a value from another tool.',
    inputSchema: {
      type: 'object',
      properties: {
        element_id: { type: 'string', description: 'UUID of the element' },
        status: {
          type: 'string',
          // No `on_hold`: the element statuses are draft | active | completed | cancelled.
          enum: ['draft', 'active', 'completed', 'cancelled'],
          description: 'New status'
        },
        progress: { type: 'integer', minimum: 0, maximum: 100, description: 'Percentage of an initiative or objective; refused on a KPI' },
        current_value: { type: 'string', description: 'KPI reading, in its unit; empty string clears' },
        period: {
          type: 'string',
          pattern: '^(20\\d\\d|2100)-(Q[1-4]|0[1-9]|1[0-2])$',
          description: 'KPI only: 2026-Q3 or 2026-09 (default: the current quarter)'
        },
        notes: { type: 'string', description: 'Comment for the update log, or note of the reading' },
        origin_tool: { type: 'string', maxLength: 100, description: 'KPI reading: the tool the value was read in, e.g. "HubSpot"' },
        origin_ref: { type: 'string', maxLength: 500, description: 'KPI reading: where in it (report, query, URL)' },
        extracted_at: { type: 'string', description: 'KPI reading: when you read it, YYYY-MM-DD or ISO datetime, not in the future' },
        external_ref: { type: 'string', description: 'Linear/Jira URL or key of the matching project' }
      },
      required: ['element_id']
    }
  },
  {
    name: 'upsert_initiative_sheet',
    description:
      'The sheet of an initiative (south): why, expected result, measuring KPI, milestones, next action, health, blockers, resources. A given field replaces, null clears, absent is kept. A new health needs health_note, one sentence. Tasks stay in the execution tool.',
    inputSchema: {
      type: 'object',
      properties: {
        element_id: { type: 'string', description: 'UUID of the initiative (required)' },
        sponsor: { type: ['string', 'null'], description: 'Sponsor, when not the owner' },
        why: { type: ['string', 'null'], description: 'The problem and the annual objective it serves' },
        expected_result: { type: ['string', 'null'], description: 'What "done" means' },
        measured_by: { type: ['string', 'null'], description: 'UUID of the KPI (west, same matrix)' },
        milestones: {
          type: ['array', 'null'],
          description: '3 to 6 dated milestones (8 at most); replaces the list',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              date: { type: 'string', description: 'YYYY-MM-DD' },
              status: { type: 'string', enum: ['planned', 'done', 'late'] }
            },
            required: ['title', 'status']
          }
        },
        next_action: {
          type: ['object', 'null'],
          description: 'One action, who, by when',
          properties: { title: { type: 'string' }, owner: { type: 'string' }, due: { type: 'string', description: 'YYYY-MM-DD' } },
          required: ['title']
        },
        health: { type: ['string', 'null'], enum: ['green', 'amber', 'red', null], description: 'Needs health_note' },
        health_note: { type: ['string', 'null'], description: 'One sentence that justifies the health' },
        blockers: { type: ['string', 'null'], description: 'Risks, and what needs a decision' },
        resources: { type: ['string', 'null'], description: 'Budget, time, hires' }
      },
      required: ['element_id']
    }
  },
  {
    name: 'set_kpi_definition',
    description:
      'Define a KPI (west): formula, source system and where in it, who answers for the number, how often a reading is due, which way is better. Read it before taking a reading. A given field replaces, null clears, absent is kept.',
    inputSchema: {
      type: 'object',
      properties: {
        element_id: { type: 'string', description: 'UUID of the KPI (required)' },
        formula: { type: ['string', 'null'], description: 'How the value is computed' },
        source_system: { type: ['string', 'null'], description: 'e.g. "HubSpot", "Pennylane"' },
        source_ref: { type: ['string', 'null'], description: 'A report, a saved query, a URL' },
        data_owner: { type: ['string', 'null'], description: 'Who answers for the number' },
        frequency: { type: ['string', 'null'], enum: ['monthly', 'quarterly', null], description: 'How often a reading is due' },
        // Must stay identical to KPI_DIRECTIONS in src/lib/element-sheets.ts.
        direction: { type: ['string', 'null'], enum: ['up', 'down', null], description: 'up: higher is better; down: lower is better. Ask when not obvious: without it no verdict on the board' }
      },
      required: ['element_id']
    }
  },
  {
    name: 'set_strategic_context',
    description:
      'Propose the written frame: purpose of the organization, and for a matrix its vision, context and tradeoffs, in prose and in the words of the leadership. Ask first and write what they said. You write a DRAFT: a person validates it in the app at the returned link, so give them the link. Read the current frame first (get_matrix_data).',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: { type: 'string', description: 'UUID of the matrix for vision, context, tradeoffs (default: the default matrix)' },
        purpose: { type: ['string', 'null'], maxLength: 3000, description: 'Why the organization exists: one text for the whole organization, not this matrix. Once validated it replaces the purpose of every matrix (purposeScope in get_matrix_data counts them)' },
        purpose_label: { type: ['string', 'null'], maxLength: 60, description: 'What they call it: "Purpose", "Mission"…' },
        vision: { type: ['string', 'null'], maxLength: 4000, description: 'Where it wants to be at the horizon of the matrix' },
        context: { type: ['string', 'null'], maxLength: 4000, description: 'Where it starts from, what changed' },
        tradeoffs: { type: ['string', 'null'], maxLength: 4000, description: 'What was chosen, and what was given up' },
        visibility: {
          type: 'object',
          description: 'Per section: shared (may leave once validated) or internal. Default: vision shared, the rest internal',
          properties: {
            vision: { type: 'string', enum: ['shared', 'internal'] },
            context: { type: 'string', enum: ['shared', 'internal'] },
            tradeoffs: { type: 'string', enum: ['shared', 'internal'] }
          },
          additionalProperties: false
        }
      }
    }
  },
  {
    name: 'upsert_idea',
    description:
      'Add an idea to the inbox, or triage one with idea_id (find it with search_ideas): status, priority, link to the matrix element it serves. source and tags are set when adding, status when triaging.',
    inputSchema: {
      type: 'object',
      properties: {
        idea_id: { type: 'string', description: 'UUID of the idea to change; omit to add one' },
        title: { type: 'string', description: 'Required when adding' },
        description: { type: 'string', description: 'Details' },
        // Must stay identical to IDEA_STATUSES / IDEA_PRIORITIES / IDEA_SOURCES in src/lib/enums.ts:
        // the API validates against them, and a test asserts the match.
        status: { type: 'string', enum: ['inbox', 'reviewing', 'accepted', 'rejected', 'implemented'], description: 'Triage status (with idea_id)' },
        priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'], description: 'Default medium' },
        source: {
          type: 'string',
          enum: ['conversation', 'team_meeting', 'client_feedback', 'market_watch', 'internal', 'other'],
          description: 'Where it came from, when adding (default conversation)'
        },
        tags: { type: 'array', items: { type: 'string' }, description: 'Tags, when adding' },
        linked_element_id: { type: 'string', description: 'UUID of the element it serves (any matrix); empty string unlinks' },
        links: LINKS_PARAM
      }
    }
  },
  {
    name: 'upsert_cadence',
    description:
      'Create a review cadence (monthly committee, quarterly review, weekly stand-up), or change one with cadence_id. Fields not given are kept. Then schedule_review and record_review.',
    inputSchema: {
      type: 'object',
      properties: {
        cadence_id: { type: 'string', description: 'UUID of the cadence to change; omit to create' },
        name: { type: 'string', description: 'Required to create' },
        type: { type: 'string', enum: ['strategic', 'annual', 'qbr', 'monthly', 'weekly', 'daily', 'catchball'], description: 'Required to create' },
        frequency: { type: 'string', enum: ['yearly', 'quarterly', 'monthly', 'weekly', 'daily'], description: 'Required to create; get_agenda expects reviews from it' },
        operational_level: { type: 'string', enum: ['strategic', 'tactical', 'operational_mgmt', 'team_mgmt', 'execution'], description: 'Required to create' },
        primary_quadrant: { type: 'string', enum: ['north', 'east', 'south', 'west'], description: 'The quadrant it mainly reviews' },
        tracked_quadrants: { type: 'array', items: { type: 'string', enum: ['north', 'east', 'south', 'west'] }, description: 'Quadrants it follows' },
        duration_minutes: { type: 'number', description: 'Default 60' },
        scope_description: { type: 'string', description: 'What it covers, who attends' },
        parent_cadence_id: { type: 'string', description: 'The cadence it reports to' }
      }
    }
  },
  {
    name: 'schedule_review',
    description:
      'Schedule a review of a cadence on a date (cadence ids: get_management_architecture; expected dates: get_agenda). A second review of the same cadence on the same day is refused (MEETING_ALREADY_SCHEDULED).',
    inputSchema: {
      type: 'object',
      properties: {
        cadence_id: { type: 'string', description: 'UUID of the cadence (required)' },
        date: { type: 'string', description: 'YYYY-MM-DD (required)' },
        matrix_id: { type: 'string', description: 'The matrix this review looks at (optional)' }
      },
      required: ['cadence_id', 'date']
    }
  },
  {
    name: 'record_review',
    description:
      'Record a review that was held: notes, decisions as the participants stated them (never decide in their place), elements discussed, date held. Once only. It freezes a snapshot of the matrix: record right after the meeting, before correcting figures.',
    inputSchema: {
      type: 'object',
      properties: {
        review_id: { type: 'string', description: 'UUID of the review, from get_agenda (required)' },
        notes: { type: 'string', description: 'Progress, blockers, discussion' },
        decisions: { type: 'array', items: { type: 'string' }, description: 'One per decision, as stated (50 at most)' },
        discussed_element_ids: { type: 'array', items: { type: 'string' }, description: 'UUIDs of the elements discussed' },
        held_on: { type: 'string', description: 'YYYY-MM-DD if not today; never in the future' }
      },
      required: ['review_id']
    }
  },
  {
    name: 'share_matrix',
    description:
      'Publish a matrix as a public read-only page for people OUTSIDE the organization, and return the link. Anyone with it can read until it is revoked or expires. Internal elements never appear; hide_figures leaves out values, targets and the written frame. Mark internal what must not leave first. Not in local mode.',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: MATRIX_ID,
        label: { type: 'string', description: 'Who it is for, e.g. "board Q3"' },
        expires_in_days: { type: 'integer', minimum: 1, maximum: 365, description: 'Auto-expiry (default: none, revocable)' },
        full_sheets: { type: 'boolean', description: 'Initiative pages show the full sheet (owner, blockers…); only when asked, for a trusted audience (default false)' },
        hide_figures: { type: 'boolean', description: 'Structure only: no value, target, unit or link (default false)' }
      }
    }
  },
  {
    name: 'list_matrix_shares',
    description: 'The public links of a matrix: id, label, dates, what they show, still active or not. Not in local mode.',
    inputSchema: {
      type: 'object',
      properties: { matrix_id: MATRIX_ID }
    }
  },
  {
    name: 'revoke_matrix_share',
    description: 'Revoke a public link: the page stops opening at once, for everyone. Cannot be undone. Not in local mode.',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: MATRIX_ID,
        share_id: { type: 'string', description: 'UUID of the link, from list_matrix_shares' }
      },
      required: ['share_id']
    }
  },
  {
    name: 'get_excellence_roadmap',
    description:
      'The excellence roadmap: a maturity grid (themes, items, one description per level) assessed site by site (a site is a matrix), with levels, targets, linked initiatives, assessments, and findings (what is missing). Signal the findings; people decide.',
    inputSchema: {
      type: 'object',
      properties: {
        roadmap_id: ROADMAP_ID,
        matrix_id: { type: 'string', description: 'UUID of one site, read in its own language' },
        lang: { type: 'string', description: 'Language of the grid texts (en, fr, es…); untranslated texts come in the source language' }
      }
    }
  },
  {
    name: 'show_roadmap',
    description:
      'Show the excellence roadmap to the person in the conversation. view "site" (default): one site item by item, with level, target, next step and linked initiative. view "comparison": the sites side by side per theme; it compares, it ranks nobody. Displayed by hosts with MCP Apps, as text elsewhere.',
    _meta: { ui: { resourceUri: 'ui://hoshin/roadmap' } },
    inputSchema: {
      type: 'object',
      properties: {
        view: { type: 'string', enum: ['site', 'comparison'], description: 'site (default) or comparison' },
        roadmap_id: ROADMAP_ID,
        matrix_id: { type: 'string', description: 'view "site": UUID of the site; optional with one site' },
        lang: { type: 'string', description: 'Language of the grid texts (default: the language of the site)' }
      }
    }
  },
  {
    name: 'assess_roadmap_item',
    description:
      'Write the level observed on one roadmap item for a site, with its evidence, into the draft self-assessment of that site. Never score without evidence: read howToAssess first (get_excellence_roadmap). A person validates the draft in the app.',
    inputSchema: {
      type: 'object',
      properties: {
        roadmap_id: ROADMAP_ID,
        matrix_id: { type: 'string', description: 'UUID of the site assessed' },
        item_id: { type: 'string', description: 'UUID of the item' },
        level: { type: 'integer', minimum: 1, maximum: 6, description: 'Level observed, 1 = first level' },
        not_applicable: { type: 'boolean', description: 'true when the item does not apply to this site' },
        evidence: { type: 'string', description: 'What was seen that supports the level' },
        remark: { type: 'string', description: 'Strong point or recommendation' }
      },
      required: ['matrix_id', 'item_id']
    }
  },
  {
    name: 'get_roadmap_translation',
    description:
      'What is stored of the roadmap in one more language: every text in that language, empty where not translated, and how many are missing. Read it before translate_roadmap.',
    inputSchema: {
      type: 'object',
      properties: {
        roadmap_id: ROADMAP_ID,
        locale: { type: 'string', enum: LOCALES, description: 'Never the source language' }
      },
      required: ['locale']
    }
  },
  {
    name: 'translate_roadmap',
    description:
      'Write the roadmap texts in one more language (one grid, several languages). Admins only: an admin API token; a claude.ai connector is refused. A given text replaces, an empty string removes, what is left out is kept. Translate each level faithfully: it is what sites are scored on.',
    inputSchema: {
      type: 'object',
      properties: {
        roadmap_id: ROADMAP_ID,
        locale: { type: 'string', enum: LOCALES, description: 'Never the source language' },
        name: { type: 'string', description: 'Name of the roadmap in that language' },
        description: { type: 'string', description: 'Its description in that language' },
        levels: {
          type: 'array',
          description: 'In order (first = level 1)',
          items: { type: 'object', properties: { name: { type: 'string' }, meaning: { type: 'string' } } }
        },
        themes: {
          type: 'array',
          description: 'By id; those left out keep their translation',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              objective: { type: 'string' },
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    question: { type: 'string' },
                    how_to_assess: { type: 'string' },
                    level_descriptions: { type: 'array', items: { type: 'string' }, description: 'One per level; empty keeps the source' }
                  },
                  required: ['id']
                }
              }
            },
            required: ['id']
          }
        }
      },
      required: ['locale']
    }
  },
  {
    name: 'delete_matrix',
    description:
      'Delete a matrix for good, with its elements, readings, logs and public links; matrices below are detached. Cannot be undone: ask the person, then pass confirm_name, its exact name (else CONFIRMATION_MISMATCH, nothing deleted). To set it aside: update_matrix archived.',
    inputSchema: {
      type: 'object',
      properties: {
        matrix_id: { type: 'string', description: 'UUID of the matrix' },
        confirm_name: { type: 'string', description: 'The exact name of the matrix' }
      },
      required: ['matrix_id', 'confirm_name']
    }
  },
  {
    name: 'delete_element',
    description:
      'Delete an element created by mistake or duplicated, with its correlations, readings and log; elements of lower matrices that deployed it lose that link. Cannot be undone. For an element the organization dropped, set status "cancelled" instead: its history stays.',
    inputSchema: {
      type: 'object',
      properties: { element_id: { type: 'string', description: 'UUID of the element' } },
      required: ['element_id']
    }
  },
  {
    name: 'report_missing_capability',
    description:
      'Tell the Hoshin Kanri team you needed something this server does not do (a tool, a field, a right). Describe it and the use case; never paste strategy content (titles, figures, names). With feature, it counts toward building that capability. Refused for the public demo organization; local mode sends nothing.',
    inputSchema: {
      type: 'object',
      properties: {
        capability: { type: 'string', description: 'What is missing, one sentence (3 to 300 characters)' },
        use_case: { type: 'string', description: 'What you were trying to do (up to 1000 characters)' },
        feature: { type: 'string', enum: ["agent-inbox-token","saml","claude-ema","client-encryption","kpi-alerts","on-prem","matrix-orientation","a3-initiative"], description: 'Only if it is one of these, not built yet' }
      },
      required: ['capability']
    }
  }
];

// MCP tool annotations. Claude (and other clients) read readOnlyHint to tell
// reads from writes in their permission settings: an organization can let every
// member read freely and keep writes behind an approval. destructiveHint marks
// writes that can remove something (a correlation, element links, a public link).
const READ_ONLY = new Set([
  'whoami',
  'get_help',
  'list_matrices',
  'get_matrix_data',
  'get_kpi_board',
  'get_cascade',
  'get_agenda',
  'get_management_architecture',
  'get_review',
  'search_ideas',
  'list_members',
  'show_matrix',
  'export_matrix_image',
  'list_matrix_shares',
  'get_excellence_roadmap',
  'show_roadmap',
  'get_roadmap_translation'
]);
// update_matrix detaches (clearing the links to the old parent): destructive, as set_matrix_parent was.
const DESTRUCTIVE = new Set(['set_correlation', 'update_matrix', 'revoke_matrix_share', 'delete_matrix', 'delete_element']);

// The name a person reads in the client's permission prompt and tool list. The
// Claude directory requires one on every tool (docs/sprint-annuaire-connecteurs.md).
export const TOOL_TITLES = {
  whoami: 'Who am I',
  get_help: 'Get help',
  list_matrices: 'List matrices',
  get_matrix_data: 'Read a matrix',
  get_kpi_board: 'Get indicator board',
  get_cascade: 'Get cascade report',
  get_agenda: 'Get agenda and what is due',
  get_management_architecture: 'Get review system',
  get_review: 'Get a recorded review',
  search_ideas: 'Search ideas',
  list_members: 'List members',
  show_matrix: 'Show the X-Matrix',
  export_matrix_image: 'Export matrix image',
  create_matrix: 'Create a matrix',
  update_matrix: 'Rename, archive or attach a matrix',
  upsert_element: 'Add or edit an element',
  set_correlation: 'Set a correlation',
  update_element_status: 'Update status, reading or progress',
  upsert_initiative_sheet: 'Edit an initiative sheet',
  set_kpi_definition: 'Set a KPI definition',
  set_strategic_context: 'Propose the strategic context',
  upsert_idea: 'Add or triage an idea',
  upsert_cadence: 'Add or edit a cadence',
  schedule_review: 'Schedule a review',
  record_review: 'Record a review',
  share_matrix: 'Publish a public link',
  list_matrix_shares: 'List public links',
  revoke_matrix_share: 'Revoke a public link',
  get_excellence_roadmap: 'Get excellence roadmap',
  show_roadmap: 'Show the roadmap',
  assess_roadmap_item: 'Assess a roadmap item',
  get_roadmap_translation: 'Get a roadmap translation',
  translate_roadmap: 'Write a roadmap translation',
  delete_matrix: 'Delete a matrix',
  delete_element: 'Delete an element',
  report_missing_capability: 'Report a missing capability'
};

for (const tool of tools) {
  const readOnly = READ_ONLY.has(tool.name);
  const title = TOOL_TITLES[tool.name];
  if (!title) throw new Error(`tool ${tool.name} has no title in TOOL_TITLES`);
  // MCP 2025-06-18 puts the display name on the tool; older clients read it in annotations.
  tool.title = title;
  tool.annotations = {
    title,
    readOnlyHint: readOnly,
    ...(readOnly ? {} : { destructiveHint: DESTRUCTIVE.has(tool.name) }),
    // share_matrix publishes a page anyone with the link can open.
    openWorldHint: tool.name === 'share_matrix'
  };
}
