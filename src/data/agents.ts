import { repo } from './site'

export const skill = repo + '/blob/main/.agents/skills/pipal-root/SKILL.md'
export const personal = repo + '/tree/main/examples/personal'

export const requests = {
  setup: {
    task: 'Set up a new server',
    prompt: `Use ${repo} to prepare an Ubuntu development server for Node.js. I want a new developer account, Git and a terminal I can reconnect to. Build and test it locally. Show me the proposal and wait for my approval before connecting to the server.`,
    reply: 'I copied the personal starter, enabled account creation, ran the tests and built the binary locally. I’d add Git, herdr-core and a mise config for Node.js. Other switches, including Docker and Codex, stay off. I’ll wait for your approval before connecting to any server.',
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
