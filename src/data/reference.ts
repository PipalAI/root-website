import { lines } from './config'
import firstPlan from './cli/fresh-cloud-plan.txt?raw'
import repeatPlan from './cli/fresh-cloud-clean-plan.txt?raw'
import diagnosis from './cli/fresh-cloud-doctor.txt?raw'

export const commands = [
  { id: 'version', user: 'Anyone', task: 'Identify the binary and its configuration schema.' },
  { id: 'init', user: 'Root to write', task: 'Preview or create the starter file.' },
  { id: 'plan', user: 'Developer or root', task: 'See what would change.' },
  { id: 'apply', user: 'Root', task: 'Review and make the changes.' },
  { id: 'upgrade', user: 'Root to install', task: 'Preview or upgrade one Workbench tool.' },
  { id: 'status', user: 'Developer or root', task: 'Inspect the whole machine or one compiled script.' },
  { id: 'doctor', user: 'Anyone', task: 'Check the health of the host.' },
  { id: 'secret', user: 'Root', task: 'Store or rotate a named secret.' },
  { id: 'operations', user: 'Anyone', task: 'Discover compiled operations without running them.' },
  { id: 'run', user: 'Root', task: 'Invoke an operation in a custom build.' },
]

export const sections = [
  { id: 'commands', title: 'Commands' },
  ...commands.map(({ id }) => ({ id, title: id })),
  { id: 'json', title: 'JSON reports' },
  { id: 'compact', title: 'Compact reports' },
  { id: 'configuration', title: 'TOML configuration' },
  { id: 'options', title: 'Options' },
  { id: 'files', title: 'Files on the server' },
  { id: 'exit-codes', title: 'Exit codes' },
]

// Use the same values as the configuration builder, for a missing dev account.
export const starter = lines.map(({ key, value, section }) => {
  if (section) return `[${section}]`
  return key ? `${key} = ${value}` : ''
}).join('\n')

// Fail visibly if a CLI transcript changes rather than showing an empty example.
function transcriptLine(output: string, text: string) {
  const line = output.split('\n').find(line => line.includes(text))
  if (!line) throw new Error(`Missing CLI transcript line for ${text}`)
  return line.trim()
}
export const projectBefore = transcriptLine(firstPlan, 'workbench/home:projects')
export const projectAfter = transcriptLine(repeatPlan, 'workbench/home:projects')
export const doctorSummary = transcriptLine(diagnosis, 'Summary')

export const findings = [
  ['Platform', 'Ubuntu 26.04 on amd64. An arm64 machine gets a warning when you enable experimental support.'],
  ['Systemd', 'The first process is systemd and the system reports a running state.'],
  ['Configuration', 'Invalid TOML fails the check. An untrusted file or parent directory raises a warning.'],
  ['Developer account', 'The developer has a login shell and an accessible home, or Root can create the account.'],
  ['Developer sudo', 'Root checks the developer’s effective sudo permissions. Existing access raises a warning.'],
  ['Root SSH', 'Root checks whether SSH permits password authentication and how root can log in.'],
  ['Disk', 'Root warns when space or inode use reaches 85% on / or /var. Less than 1 GiB free on either path fails the check.'],
  ['Memory', 'Less than 512 MiB available raises a warning.'],
  ['Apt and dpkg', 'The package audit reports any incomplete installations.'],
  ['Security updates', 'Root checks the schedule and sources for unattended upgrades. The report does not list pending updates.'],
  ['Reboot', 'A request from Ubuntu to reboot raises a warning. You choose when to restart.'],
]

export const options = [
  ['--config PATH', 'doctor, plan, apply, upgrade, status, secret, run', 'Read a different TOML file for this invocation.'],
  ['--developer NAME', 'init', 'Set the developer name in the starter.'],
  ['--print', 'init', 'Print the starter to standard output without creating a file.'],
  ['--json', 'doctor, plan, status, operations', 'Write one structured report to standard output. Incompatible with --compact.'],
  ['--compact', 'doctor, plan, apply, status', 'Hide passing checks and present resources. Shorten apply progress and next steps.'],
  ['--exit-code', 'plan, status', 'Return 10 for pending changes. Status also counts scripts needing attention.'],
  ['--yes', 'apply, upgrade', 'Approve apply without a prompt or execute the selected tool upgrade.'],
  ['--expect-plan ID', 'apply --yes', 'Require the pending plan to match the ID from the reviewed root report.'],
  ['--latest', 'upgrade', 'Look up the stable release and SHA-256 from the publisher.'],
  ['--allow-experimental-platform', 'All commands', 'Opt in to Ubuntu 26.04 on arm64 for this command.'],
  ['--no-color', 'All commands', 'Disable terminal colors. Setting NO_COLOR (even empty) or TERM=dumb also works. Redirected streams and logs stay plain.'],
  ['-h, --help', 'All commands', 'Show usage and exit.'],
]

export const files = [
  ['/usr/local/bin/pipal-root', 'The installer links this command to /opt/pipal-root/current/bin/pipal-root.'],
  ['/usr/local/bin/NAME', 'A custom build from install-custom.sh, with one NAME.previous backup and a .NAME.pipal-root.sha256 receipt.'],
  ['/etc/pipal-root/config.toml', 'The default configuration. Root creates it with mode 0644.'],
  ['/etc/pipal-root-machine', 'Owner-provisioned claim for a bound custom build. Stock Root needs no claim.'],
  ['/etc/pipal-root/secrets/NAME', 'One root-owned file per secret, mode 0600.'],
  ['/var/lib/pipal-root/', 'Root-owned directory for the lock, logs and last attempts, mode 0755.'],
  ['/var/lib/pipal-root/lock', 'The lock shared by apply, confirmed upgrades and run, mode 0600.'],
  ['/var/lib/pipal-root/logs/', 'Command logs for apply, confirmed upgrades and run. Each file has a UTC timestamp, a run ID and mode 0640.'],
  ['/var/lib/pipal-root/last-COMPONENT.NAME', 'The most recent attempt for a named operation, mode 0644.'],
]

export const exitCodes = [
  ['0', 'The command completed. Check for waiting items even with --exit-code. Plain plan and status can also have pending items.'],
  ['1', 'A check failed, inspection stopped, access was refused, confirmation was declined or a change failed. Read the diagnostic and check the log if Root printed a path.'],
  ['2', 'Check the arguments, configuration or input. For a named secret, verify the name and input length.'],
  ['3', 'The platform is unsupported or a command that writes to the host cannot find systemd as PID 1.'],
  ['4', 'Another apply, confirmed upgrade, operation or custom install holds the lock. Wait for it to finish before trying again.'],
  ['10', 'With --exit-code, plan found pending work or status found an item needing attention, including a previous failure.'],
  ['124', 'A dispatched operation timed out or was canceled.'],
]
