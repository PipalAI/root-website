export const version = '0.1.0-dev'
export const modulePath = 'github.com/PipalAI/root'
export const repo = `https://${modulePath}`
export const clone = `git clone ${repo}.git pipal-root`
export const docs = (page: string) => `${repo}/blob/main/docs/${page}`

// The filename and the command embedded in help and service units must agree.
export const buildCustom = (name: string) =>
  `CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -o ${name} \\
  -ldflags '-X ${modulePath}/internal/paths.Command=${name}' .`

export const resources = [
  { label: 'Start with an agent', href: '/docs/agents/', description: 'Give your agent the repository link, describe your server and review what it proposes. Try a health check or a tool upgrade.' },
  { label: 'Install from source', href: '/docs/get-started/', description: 'Follow the manual steps to build the archive, check its digest and verify your first developer login.' },
  { label: 'Choose a server', href: '/docs/platform/', description: 'Estimate disk space and memory. Check the Ubuntu and processor requirements against recorded test runs.' },
  { label: 'Daily development', href: '/docs/daily-use/', description: 'Open a project, ask an agent to check the server and reconnect to a running terminal.' },
  { label: 'CLI and configuration', href: '/docs/reference/', description: 'Look up commands, JSON reports, TOML settings, file locations and exit codes.' },
  { label: 'Security and trust', href: '/docs/security/', description: 'Follow the SSH keys, privileges and software downloads across the two accounts.' },
  { label: 'Operations and recovery', href: '/docs/recovery/', description: 'Upgrade a Workbench tool, recover from an interrupted install and check the machine after a reboot.' },
  { label: 'Inside the engine', href: '/docs/architecture/', description: 'Trace a resource through inspection, confirmation, a fresh check and the final write.' },
  { label: 'Build on Root', href: '/docs/extend/', description: 'Compile a custom binary with your own packages, files and operations.' },
  { label: 'Recipes for Discourse', href: '/docs/recipes/', description: 'Combine three reusable components to start rootless Docker, install the dv CLI and check both after a reboot.' },
] as const
