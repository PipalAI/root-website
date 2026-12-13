import { clone, version } from './site'

export type Step = {
  title: string
  body: string
  blocks: {
    context: 'Local' | 'Server · root' | 'Server · dev'
    code: string
    note?: string
  }[]
}

const release = `pipal-root-${version}-linux-amd64`

export const steps: Step[] = [
  {
    title: 'Build from source',
    body: 'Clone the repository on your local machine. Review the checkout before running the build.',
    blocks: [
      {
        context: 'Local',
        code: `${clone} && cd pipal-root`,
      },
      {
        context: 'Local',
        code: 'go run ./packaging/build-release.go -out dist',
        note: 'The build prints two SHA-256 checksums. Keep the one for the amd64 archive.',
      },
    ],
  },
  {
    title: 'Copy the archive',
    body: 'Replace 203.0.113.10 throughout this guide with your server address. Create a private directory for root and transfer the amd64 archive.',
    blocks: [
      {
        context: 'Local',
        code: `ssh root@203.0.113.10 'install -d -m 0700 /root/pipal-root-release' &&
scp dist/${release}.tar.gz root@203.0.113.10:/root/pipal-root-release/`,
      },
    ],
  },
  {
    title: 'Verify the checksum',
    body: 'Open a root session and keep it open until you have tested both logins. Calculate the checksum on the server.',
    blocks: [
      {
        context: 'Local',
        code: 'ssh root@203.0.113.10',
      },
      {
        context: 'Server · root',
        code: `cd /root/pipal-root-release &&
sha256sum ${release}.tar.gz`,
        note: 'Compare the full result with the amd64 checksum from your local build. Stop here if they differ.',
      },
    ],
  },
  {
    title: 'Preview and install',
    body: 'Unpack the verified archive. The dry run shows where the installer will put the binary and its launcher.',
    blocks: [
      {
        context: 'Server · root',
        code: `tar -xzf ${release}.tar.gz &&
cd ${release} &&
./install.sh --dry-run`,
        note: 'Review the preview and resolve any errors before installing.',
      },
      {
        context: 'Server · root',
        code: './install.sh && pipal-root doctor',
        note: 'Resolve any failed health checks before continuing.',
      },
    ],
  },
  {
    title: 'Review the configuration',
    body: 'Create a starter file for the developer account. If a configuration already exists, Root leaves it in place.',
    blocks: [
      {
        context: 'Server · root',
        code: `pipal-root init --developer dev &&
cat /etc/pipal-root/config.toml`,
        note: 'Keep create_developer enabled only if you want Root to create dev. Review the SSH, firewall, tuning, shell, Codex and Docker settings.',
      },
    ],
  },
  {
    title: 'Plan and apply',
    body: 'Read the proposed changes. Apply has no rollback, so back up any existing data before proceeding.',
    blocks: [
      {
        context: 'Server · root',
        code: 'pipal-root plan',
        note: 'Edit the configuration and run the plan again if anything looks wrong.',
      },
      {
        context: 'Server · root',
        code: 'pipal-root apply',
        note: 'Confirm the plan at the prompt. Save the log path and the next steps printed at the end.',
      },
    ],
  },
  {
    title: 'Test both logins',
    body: 'Use a second local terminal to test fresh SSH connections with your keys. Leave the original root session open.',
    blocks: [
      {
        context: 'Local',
        code: `ssh dev@203.0.113.10 id -un
ssh root@203.0.113.10 id -un`,
        note: 'Expect dev and then root. If either login fails, use the original session to fix access before disconnecting.',
      },
    ],
  },
  {
    title: 'Start working as dev',
    body: 'Log in as the developer. Install Node, let Neovim finish downloading its plugins, then quit the editor and set your Git identity.',
    blocks: [
      {
        context: 'Local',
        code: 'ssh dev@203.0.113.10',
      },
      {
        context: 'Server · dev',
        code: 'mise install && nvim && git config --global --edit',
        note: 'If you enabled Codex, run codex login. If you enabled rootless Docker and it still needs setup, check the prerequisites before running dockerd-rootless-setuptool.sh install.',
      },
    ],
  },
]
