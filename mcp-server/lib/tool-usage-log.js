/**
 * One journal line per tool call of the hosted server (docs/sprint-tools-5.md, decision D2):
 * which tools serve, measured instead of guessed. The line names the tool, the alias it came
 * through, the organization id, the transport and the protocol era. Never the arguments nor
 * the result: they hold the strategy of a client. PM2 keeps stdout in its out log.
 * The local mode does not call this: its stdout is the protocol channel, and nothing leaves it.
 */
export function toolCallLine({ tool, alias = null, organizationId = null, transport, era = null, failed = false, at = new Date() }) {
  return JSON.stringify({
    evt: 'tool_call',
    at: at.toISOString(),
    tool,
    alias,
    org: organizationId,
    transport,
    era,
    failed: Boolean(failed),
  });
}
