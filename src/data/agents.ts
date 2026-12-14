import { repo } from './site'

export const skill = repo + '/blob/main/.agents/skills/pipal-root/SKILL.md'
export const personal = repo + '/tree/main/examples/personal'

export const requests = {
  setup: {
    task: 'Set up a new server',
    prompt: `Help me set up my new Ubuntu server for Node.js development using ${repo}. I want a terminal I can reconnect to. Show me what you’d change and wait for my approval.`,
    reply: 'I’d use mise for Node.js and herdr-core to keep your terminal running after you disconnect. The starter also includes Docker and Codex. Do you want either of those?',
    link: 'Walk through first setup',
  },
  health: {
    task: 'Check my servers',
    prompt: `Check my servers using the operator skill from ${repo}. Tell me what needs attention on each machine and what you couldn’t verify. Don’t change anything.`,
    reply: 'The dev box matches its configuration. On the server, Ubuntu is requesting a reboot. I couldn’t check root’s SSH policy from the developer account. I left both machines running.',
    link: 'Read a health check',
  },
  upgrade: {
    task: 'Update a tool',
    prompt: `Preview a Codex upgrade on my development server using ${repo}. Compare the installed version with the one pinned by Root. Don’t install anything yet.`,
    reply: 'Codex is on 0.9.0. This build of Root pins 0.175.0. Upgrading would switch the Codex launcher and keep the old version on disk. No other tools would change.',
    link: 'Review a tool upgrade',
  },
  discourse: {
    task: 'Build for Discourse',
    prompt: `Help me build a machine for Discourse development. Review and test the local example in ${repo} and explain what it would install. Don’t deploy it.`,
    reply: 'The Discourse build adds three things to stock Root. It keeps your user services running, sets up rootless Docker and installs the dv CLI. You still choose which project to run.',
    link: 'Explore the Discourse recipes',
  },
}

export type RequestId = keyof typeof requests
