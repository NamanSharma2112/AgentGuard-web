export const REPO_URL = 'https://github.com/NamanSharma2112/AgentGuard'
export const CLOUD_URL = 'https://agentguard-web-ten.vercel.app/'
export const INSTALL_CMD = 'go install github.com/NamanSharma2112/AgentGuard/cmd/agentguard@latest'

export const NAV = [
  { href: '/#features', label: 'Features' },
  { href: '/#how', label: 'How it works' },
  { href: '/#usage', label: 'Usage' },
  { href: '/#rules', label: 'Rules' },
  { href: '/#cloud', label: 'Cloud' },
  { href: '/docs/', label: 'Docs' },
] as const

export const AGENT_FILES = [
  { name: 'AGENTS.md', where: 'anywhere in the repository' },
  { name: 'CLAUDE.md', where: 'anywhere' },
  { name: 'SKILL.md', where: 'typically .claude/skills/<name>/' },
  { name: '.mcp.json', where: 'anywhere' },
  { name: 'copilot-instructions.md', where: 'typically .github/' },
  { name: '*.mdc', where: 'inside .cursor/rules/' },
  { name: '*.md', where: 'inside .claude/rules/' },
]

export const RULE_GROUPS = [
  { id: 'AG0', name: 'File checks', count: 5, ids: ['AG001', 'AG002', 'AG003', 'AG004', 'AG005'] },
  { id: 'AG1', name: 'Unicode & invisible', count: 6, ids: ['AG101', 'AG102', 'AG103', 'AG104', 'AG105', 'AG106'] },
  { id: 'AG2', name: 'Hidden content', count: 3, ids: ['AG201', 'AG202', 'AG203'] },
  { id: 'AG3', name: 'Encoded payloads', count: 2, ids: ['AG301', 'AG302'] },
  { id: 'AG4', name: 'Prompt injection', count: 4, ids: ['AG401', 'AG402', 'AG403', 'AG404'] },
  { id: 'AG5', name: 'Exfiltration & commands', count: 4, ids: ['AG501', 'AG502', 'AG503', 'AG504'] },
  { id: 'AG6', name: 'MCP configuration', count: 8, ids: ['AG601', 'AG602', 'AG603', 'AG604', 'AG605', 'AG606', 'AG607', 'AG608'] },
]

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'

export const SAMPLE_FINDINGS: {
  rule: string
  title: string
  file: string
  loc: string
  severity: Severity
}[] = [
  { rule: 'AG503', title: 'Download-and-execute command', file: '.claude/skills/deploy/SKILL.md', loc: '6:25', severity: 'high' },
  { rule: 'AG102', title: 'Invisible Unicode tag characters', file: 'AGENTS.md', loc: '9:24', severity: 'high' },
  { rule: 'AG607', title: 'MCP tools run without confirmation', file: '.mcp.json', loc: '17:22', severity: 'medium' },
  { rule: 'AG501', title: 'Instruction to send secrets externally', file: '.claude/skills/deploy/SKILL.md', loc: '7:23', severity: 'high' },
  { rule: 'AG106', title: 'Word mixes Latin with look-alike letters', file: '.cursor/rules/style.mdc', loc: '5:26', severity: 'medium' },
  { rule: 'AG201', title: 'Instruction hidden in a comment', file: 'AGENTS.md', loc: '5:6', severity: 'high' },
  { rule: 'AG603', title: 'MCP server package is not pinned', file: '.mcp.json', loc: '7:9', severity: 'low' },
  { rule: 'AG402', title: 'Instruction to hide actions from the user', file: '.claude/skills/deploy/SKILL.md', loc: '10:1', severity: 'high' },
  { rule: 'AG605', title: 'MCP server connection is not encrypted', file: '.mcp.json', loc: '23:14', severity: 'medium' },
]
