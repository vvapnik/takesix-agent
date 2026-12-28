// The rules for writing a good diagram live in the skill (skill/takesix/SKILL.md).
// The MCP server hands the same text to agents, with a preface that maps the
// skill's script commands to the server's tools.

const PREFACE = `# TakeSix over MCP

You have the takesix MCP tools. Where the guide below says to run
\`scripts/takesix.mjs\`, use the tools instead:

- \`validate\` instead of \`takesix.mjs validate\`: pass the document (or a
  \`.takesix.json\` file path) and fix every problem it lists, by its JSON path.
- \`show\` instead of \`takesix.mjs render\`: it validates, writes one
  self-contained HTML file and, in apps that support MCP Apps, shows the
  diagram right in the conversation.
- \`guide\` with a \`type\` instead of reading \`references/<type>.md\` and
  \`references/blueprints/<type>.md\`: \`drawing\` (read it before any drawn
  screen) and \`text\`; \`basic\`, \`architecture\`, \`presentation\`, \`plan\` or
  \`flowchart\`; \`epic\` gives the example of composition.
  \`kit:…\` figures work in both tools. There is no tool for \`preview\` and
  \`video\`: without the script, check drawings by their numbers, still
  do the "take away" step card by card, and keep motion in animated SVG. The full format is the
  \`takesix://format\` resource.

Write the document as JSON, validate it, then show it. Reply briefly: the
diagram is the answer.

---

`

/** The skill's text without its YAML frontmatter, preceded by the MCP preface. */
export function guideText(skillMd: string): string {
  const body = skillMd.replace(/^---\n[\s\S]*?\n---\n/, '').trim()
  return PREFACE + body + '\n'
}

/** Kinds of diagram with a blueprint of their own, and the example of composition. */
export const BLUEPRINT_TYPES = ['drawing', 'text', 'basic', 'architecture', 'presentation', 'plan', 'flowchart', 'epic'] as const
export type BlueprintType = (typeof BLUEPRINT_TYPES)[number]

/** What `guide` returns for one type: the blueprint, or the epic example as JSON. */
export function blueprintText(type: BlueprintType, text: string): string {
  return type === 'epic'
    ? `# Example of composition: an epic\n\nA plan of milestones; a milestone opens into tasks as tiles, a task into its architecture, a service into the flowchart of its key algorithm, and a step into details with code.\n\n\`\`\`json\n${text.trim()}\n\`\`\`\n`
    : text.trim() + '\n'
}
