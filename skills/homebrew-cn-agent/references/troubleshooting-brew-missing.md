# Brew Not Found Troubleshooting

Use this flow when the user reports `command not found: brew`, `brew: command not found`, PATH issues, or follows up with diagnostic output.

For a symptom or a single missing-command line, answer directly. Explain that the shell cannot find `brew` and that the installation state still needs to be checked. If the operating system is unknown, ask for it or give one read-only check. When the user provides detailed output or settings, analyze that evidence without claiming to inspect their computer.

## Apple Silicon

Apple Silicon macOS installs Homebrew under `/opt/homebrew`, not `/usr/local`.

If the message mentions M1, M2, M3, M4, Apple Silicon, or arm64:

- Explain the default prefix difference.
- Do not immediately persist changes to `~/.zshrc`.
- First request or analyze read-only troubleshooting output.
- If pasted output already shows `Homebrew <version>`, `/opt/homebrew/bin/brew`, or PATH containing `/opt/homebrew/bin`, state that the current terminal is already OK.

If output is inconclusive, provide only temporary validation commands:

```zsh
command -v brew || echo "brew-not-in-PATH"
brew --version
echo "$PATH"
```

Generate persistent repair commands only after the target prefix and shell profile are clear.

Keep PATH repair separate from mirror configuration. `brew.env` contains mirror `NAME=value` settings, not `eval` or `brew shellenv` commands. If the CLI works but BrewUI fails or downloads slowly, follow `desktop-setup.md` instead of appending more PATH or mirror exports to shell profiles.

## Default And Custom Prefixes

- macOS Apple Silicon: `/opt/homebrew` (13 bytes); shell injection is `eval "$(/opt/homebrew/bin/brew shellenv)"`.
- macOS Intel: `/usr/local` (10 bytes); shell injection is `eval "$(/usr/local/bin/brew shellenv)"`.
- Linux: `/home/linuxbrew/.linuxbrew` (26 bytes); shell injection is `eval "$(/home/linuxbrew/.linuxbrew/bin/brew shellenv)"`.
- Custom `--path <目录>` (e.g. rootless `~/.brew` on Linux or `/opt/brew`): shell injection is `eval "$(<目录>/bin/brew shellenv)"`. If a user installed without `sudo` via `-p` / `--path`, check `<目录>/bin/brew` as well rather than assuming only the default prefix exists.

## Shell Profiles

- macOS default: `~/.zshrc`; bash users may use `~/.bash_profile` or `~/.bashrc`.
- Linux default: `~/.bashrc`; zsh users may use `~/.zshrc`.
