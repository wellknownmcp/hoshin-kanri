/**
 * Tool names retired in 5.0.0 (docs/sprint-tools-5.md, decision D1).
 *
 * Each old name stays callable in 5.0.x, absent from tools/list: the call is rewritten into the
 * new tool and its arguments, runs through the very same handler, and the answer carries a
 * `deprecated` field naming what to call instead. Removed in 5.1.0. Shared by both transports
 * (HTTP and local), so an alias answers the same everywhere.
 */

export const TOOL_ALIASES = {
  list_objectives: { use: 'get_matrix_data', set: { view: 'elements' } },
  get_matrix_summary: { use: 'get_matrix_data', set: { view: 'summary' } },
  get_matrix_completeness: { use: 'get_matrix_data', set: { view: 'completeness' } },
  // add_idea never took an idea_id: dropping it keeps an old call from editing an idea.
  add_idea: { use: 'upsert_idea', drop: ['idea_id'] },
  // update_idea without idea_id would create an idea under the new name: refused instead.
  update_idea: { use: 'upsert_idea', requires: 'idea_id' },
  archive_matrix: {
    use: 'update_matrix',
    map: ({ matrix_id, archived }) => ({ matrix_id, archived: archived !== false }),
  },
  set_matrix_parent: {
    use: 'update_matrix',
    map: ({ matrix_id, parent_matrix_id }) => ({ matrix_id, parent_matrix_id: parent_matrix_id ?? '' }),
  },
  show_site_comparison: { use: 'show_roadmap', set: { view: 'comparison' } },
  diagnose_theme_deployment: { use: 'get_management_architecture', set: { focus: 'theme' } },
  suggest_meeting_for_topic: { use: 'get_management_architecture', set: { focus: 'topic' } },
};

/**
 * The call to run for a tool name: { name, args, deprecated } for an alias,
 * { name, args, deprecated: null } otherwise, { error, alias } when an alias lacks what it needs.
 */
export function resolveToolCall(name, args = {}) {
  const alias = Object.prototype.hasOwnProperty.call(TOOL_ALIASES, name) ? TOOL_ALIASES[name] : null;
  const given = args && typeof args === 'object' ? args : {};
  if (!alias) return { name, args: given, deprecated: null };
  if (alias.requires && !given[alias.requires]) {
    return { error: `${alias.requires} is required (${name} is now ${alias.use})`, alias: name };
  }
  let next = alias.map ? alias.map(given) : { ...given };
  for (const key of alias.drop ?? []) delete next[key];
  next = { ...next, ...(alias.set ?? {}) };
  return {
    name: alias.use,
    args: next,
    deprecated: {
      tool: name,
      use: alias.use,
      args: next,
      note: `${name} is retired and will stop answering in 5.1.0: call ${alias.use} with these arguments.`,
    },
  };
}

/** Adds the deprecation notice to a tool's answer, wherever the model reads it. */
export function withDeprecation(result, deprecated) {
  if (!deprecated || !result || typeof result !== 'object' || Array.isArray(result)) return result;
  // A view (show_roadmap) is read through its summary: the notice goes there.
  if (result.view && result.summary && typeof result.summary === 'object') {
    return { ...result, summary: { ...result.summary, deprecated } };
  }
  return { ...result, deprecated };
}

/**
 * The answer get_management_architecture gives (5.0.0: the three v1 diagnostics are one tool).
 * focus picks it; without focus the arguments do: a theme → theme, a topic → topic.
 */
export function architectureFocus(args = {}) {
  if (args.focus) return args.focus;
  if (args.theme_id || args.theme_name) return 'theme';
  if (args.topic) return 'topic';
  return 'overview';
}
