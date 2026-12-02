// Skills over MCP (SEP-2640, extension io.modelcontextprotocol/skills; public beta in Claude
// since 2026-11-24): the server serves the plugin's skills next to its tools, so a person who
// adds the connector by hand gets the same how-to as the one who installs the plugin, and a
// corrected skill reaches everyone at the next deploy. One source: plugin/hoshin-kanri/skills/,
// the folder the plugin ships (claude-plugin.test.ts keeps it valid).
//
// The SDK does the work (`ext/skills`: listing, sha256 digests, sizes, frontmatter checks,
// reads confined to the published manifest). Its `attach` expects the high-level McpServer;
// this server is built on the low-level Server, so a small host object gives `attach` the
// two things it uses: the Server, and a place to register the reader of skill files, which
// our own resources/read handler (lib/agenda-resource.js) calls for skill:// URIs.
//
// Off unless MCP_SKILLS=on: what claude.ai does when the plugin and the connector serve skills
// of the same name is not specified (docs/sprint-skills-mcp.md); it is tried before it is on.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ProtocolError, ProtocolErrorCode } from '@modelcontextprotocol/server';
import { loadSkills } from '@modelcontextprotocol/server/ext/skills/node';

export const SKILLS_ROOT = fileURLToPath(new URL('../plugin/hoshin-kanri/skills/', import.meta.url));
export const SKILLS_PREFIX = 'hoshin';
export const SKILL_URI_PREFIX = `skill://${SKILLS_PREFIX}/`;

export function skillsEnabled(env = process.env) {
  return env.MCP_SKILLS === 'on';
}

/**
 * The catalog of the plugin's skills, or null when skills are off or the folder is absent
 * (the npm package of the local mode does not ship the plugin). Loaded once, at startup:
 * the files change only with a deploy. strict: a skill that breaks the specification fails
 * the start instead of disappearing from the list.
 */
export async function loadSkillCatalog({ root = SKILLS_ROOT, enabled = skillsEnabled() } = {}) {
  if (!enabled) return null;
  if (!existsSync(root)) {
    console.error(`skills: ${root} not found, no skills served`);
    return null;
  }
  return loadSkills(root, {
    prefix: SKILLS_PREFIX,
    strict: true,
    // The same skills for every connection, and they change only with a deploy.
    cacheHint: { ttlMs: 60 * 60 * 1000, cacheScope: 'public' },
  });
}

/**
 * Serves the catalog on a low-level Server, before it connects: skills/list, skills/get and
 * the capability. Returns the reader for skill:// files, to call from resources/read, or null
 * when there is no catalog.
 */
export function attachSkills(server, catalog) {
  if (!catalog) return null;
  let read = null;
  const host = {
    server,
    isConnected: () => false,
    registerResource: (_name, _template, _metadata, reader) => {
      read = reader;
    },
  };
  catalog.attach(host);
  if (!read) throw new Error('skills: the SDK did not register its file reader');
  // Not listed in resources/list (the files are found through skills/list), and served without the
  // registration's cache hint: skills/list and skills/get carry it.
  return (uri, ctx) => {
    let parsed;
    try {
      parsed = new URL(uri);
    } catch {
      throw new ProtocolError(ProtocolErrorCode.InvalidParams, `Invalid resource URI: ${uri}`);
    }
    return read(parsed, {}, ctx);
  };
}
