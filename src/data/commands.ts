import init from './cli/fresh-cloud-init.txt?raw'
import plan from './cli/fresh-cloud-plan.txt?raw'
import apply from './cli/fresh-cloud-apply.txt?raw'
import clean from './cli/fresh-cloud-clean-plan.txt?raw'
import doctor from './cli/fresh-cloud-doctor.txt?raw'
import upgrade from './cli/upgrade-codex.txt?raw'

// Root's transcript test joins the full plan to the output of apply --yes.
// Illustrate the interactive prompt between the plan and the command log.
const confirmation = 'Apply these changes? [y/N] y'
const interactiveApply = [plan.trimEnd(), confirmation, apply].join('\n')

// Keep the full test transcripts for the reader. For the short view, trim
// long explanations and show selected resource IDs from the same fixture.
function resources(output: string, status: string) {
  const lines = output.trim().split('\n')
  return [
    ...lines.filter(line => line.startsWith('  ' + status))
      .slice(0, 7).map(line => line.split('  ').slice(0, 3).join('  ').trimEnd()),
    '  …', '', lines.at(-1)!
  ].join('\n')
}

export const examples = [
  {
    id: 'init', args: 'init --developer dev', label: 'Create a configuration',
    explanation: 'Write a starter TOML file. If there’s a file in place, Root leaves it alone.',
    output: init, excerpt: init.trim(),
  },
  {
    id: 'plan', args: 'plan', label: 'Preview the changes',
    explanation: 'Compare the configuration with the machine. A plan shows every pending change without writing to the server.',
    output: plan, excerpt: resources(plan, 'pending'),
  },
  {
    id: 'apply', args: 'apply', label: 'Approve the plan',
    explanation: 'Review the plan at the prompt. After you confirm, Root logs the commands it runs and prints the steps left to you.',
    output: interactiveApply,
    excerpt: ['…', plan.trim().split('\n').at(-1), confirmation, '…',
      ...apply.split('\n').filter(line => line.startsWith('Applying ')).slice(0, 5), '…'].join('\n'),
  },
  {
    id: 'status', args: 'status', label: 'Check the result',
    explanation: 'See what’s in place and what still needs work. Here the machine already matches the configuration.',
    // Stock status and plan share the same output. The clean plan fixture
    // shows the state after a successful apply.
    output: clean, excerpt: resources(clean, 'present'),
  },
  {
    id: 'doctor', args: 'doctor', label: 'Inspect host health',
    explanation: 'Get eleven findings, including disk space, memory and SSH policy. This example shows a fresh host before setup.',
    output: doctor,
    excerpt: doctor.trim().split('\n').filter(line => line.startsWith('  '))
      .map(line => line.slice(0, 33).trimEnd()).join('\n'),
  },
  {
    id: 'upgrade', args: 'upgrade codex', label: 'Preview an upgrade',
    explanation: 'Preview the pinned Codex release without installing it. Add --latest to check the publisher’s stable release.',
    output: upgrade, excerpt: upgrade.trim(),
  },
]
