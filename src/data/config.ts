// Schema 1. Defaults match examples/minimal.toml for a new developer.
export const switches = [
  { section: 'machine', name: 'create_developer', label: 'Create the developer', hint: 'Create a missing account without sudo.' },
  { section: 'shell', name: 'path_block', label: 'Bash PATH', hint: 'Add local tools and mise shims to ~/.bashrc.' },
  { section: 'agents', name: 'codex', label: 'Codex CLI', hint: 'Install Codex. Sign in as the developer.' },
  { section: 'baseline', name: 'ssh', label: 'Key-only SSH', hint: 'Disable password logins and X11 forwarding.' },
  { section: 'baseline', name: 'firewall', label: 'UFW firewall', hint: 'Allow SSH ports before enabling the firewall.' },
  { section: 'baseline', name: 'tuning', label: 'Host tuning', hint: 'Configure swap and kernel settings.' },
  { section: 'baseline', name: 'tailscale', label: 'Tailscale', hint: 'Install the client. Join your network manually.' },
  { section: 'docker', name: 'rootless', label: 'Rootless Docker', hint: 'Prepare Docker for setup as the developer.' },
].map(option => ({ ...option, enabled: option.name !== 'tailscale' }))

export type Line = { key?: string; value?: string; section?: string }
export const lines: Line[] = [{ key: 'schema_version', value: '1' }]
for (const [index, item] of switches.entries()) {
  if (switches[index - 1]?.section !== item.section) {
    lines.push({}, { section: item.section })
  }
  if (item.section === 'machine') lines.push({ key: 'developer', value: '"dev"' })
  lines.push({ key: item.name, value: String(item.enabled) })
}
