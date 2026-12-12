export const version = '0.1.0-dev'
export const repo = 'https://github.com/PipalAI/pipal-root'
export const docs = (page: string) => `${repo}/blob/main/docs/${page}`

export const resources = [
  { label: 'Get started', href: '/get-started/', description: 'Build the archive, check its digest and verify your first developer login.' },
  { label: 'Choose a server', href: '/platform/', description: 'Estimate disk space and memory. Check the Ubuntu and processor requirements against recorded test runs.' },
  { label: 'Daily development', href: '/daily-use/', description: 'Set up a project, leave a terminal running and open a private web preview from your laptop.' },
  { label: 'CLI and configuration', href: '/reference/', description: 'Look up a command, TOML key, file location or exit code and see what changes on the host.' },
  { label: 'Security and trust', href: '/security/', description: 'Follow the SSH keys, privileges and software downloads across the two accounts.' },
  { label: 'Operations and recovery', href: '/recovery/', description: 'Read a health report, recover from an interrupted install and check the machine after a reboot.' },
  { label: 'Inside the engine', href: '/architecture/', description: 'Trace a resource through inspection, confirmation, a fresh check and the final write.' },
  { label: 'Build on Root', href: '/extend/', description: 'Compile a custom binary with your own packages, files and operations.' },
] as const
