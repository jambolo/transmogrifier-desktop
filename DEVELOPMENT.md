# Development

How to build, test, and change Transmogrifier.

## Requirements

- [Rust](https://rustup.rs/) (stable) and [Node.js](https://nodejs.org/) (LTS) with [pnpm](https://pnpm.io/)
- Windows: the MSVC build tools and the WebView2 runtime (part of Windows 10 and later)
- Linux: Tauri's system libraries (WebKitGTK 4.1 and friends) and OpenSSL headers; see the [Tauri prerequisites](https://tauri.app/start/prerequisites/). On Debian or Ubuntu:

  ```bash
  sudo apt-get install -y libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
  ```

Tauri doesn't cross-compile: build the Windows app on Windows and the Linux app on Linux.

## Building

```bash
pnpm install
pnpm tauri dev      # run the app with hot reload for the front end
pnpm tauri build    # build installers for the current platform
```

Installers are written to `target/release/bundle/`. To build and check without packaging:

```bash
pnpm build                                   # type-check and bundle the front end into dist/
cargo build --workspace --all-targets
```

Build the front end first: `tauri::generate_context!` embeds `dist/` at compile time, so the Rust build fails without it.

Formatting and linting:

```bash
cargo fmt --all
cargo clippy --workspace --all-targets -- -D warnings
pnpm lint
pnpm format          # or pnpm format:check
```

Rust lines are at most 132 characters (`rustfmt.toml`); TypeScript follows `.prettierrc.json`.

## Tests

- **Core tests** (`src-core`) run with `cargo test --workspace`. They need no window, network, or API key: provider tests replay SSE fixtures from `src-core/tests/fixtures`, and the generation loop runs against a scripted provider.
- **Shell tests** (`src-tauri`) pin the JSON shapes the front end reads.
- **Front-end tests** (`src/**/*.test.ts`) run with `pnpm test` in jsdom. `api.test.ts` checks each command's name and arguments with Tauri's IPC mocks; `main.test.ts` drives the views against a mocked `api` module.

Nothing automated opens a real window. After changing `runner.rs`, the `site` protocol, or the reporter script, run the app and open a generated app on both platforms.

Coverage:

```bash
cargo llvm-cov --workspace --lcov --output-path lcov.info
pnpm coverage
```

## CI

GitHub Actions (`.github/workflows/ci.yml`) builds and tests both stacks on Linux, Windows, and macOS for every push to `master`, `develop`, and `release/**` and for every pull request. Formatting and lint checks run on pull requests. Pushes to `develop` also upload coverage from both stacks to Codecov, which needs the repository secret `CODECOV_TOKEN`.

`.github/workflows/cd.yml` runs when `package.json` changes on `master`: it builds and tests, tags `v<version>` if that tag doesn't exist, and merges `master` into `develop`. When it created a new tag, a `publish` job then builds the installers on Windows (NSIS `.exe`) and Linux (`.deb`, `.rpm`, and AppImage) with `tauri-apps/tauri-action` and attaches them to a GitHub release for that tag. The installers are unsigned. The bundle formats are set in `bundle.targets` in `src-tauri/tauri.conf.json`.

To release: bump `version` in `package.json`, `src-tauri/tauri.conf.json`, and both crate `Cargo.toml`s in one commit on the `release/*` branch, verify the build, and merge to `master` with `--no-ff`.

## Architecture

| Layer | Responsibility |
| --- | --- |
| `src-core` | All application logic and its tests. No Tauri dependency. |
| `src-tauri` | The shell: owns the windows, exposes the core as commands, defines the JSON protocol |
| `src` | The front end. `api.ts` is the only module that imports `@tauri-apps/api` and mirrors the protocol types |

Core modules:

| Module | Responsibility |
| --- | --- |
| `llm` | Provider-neutral `LlmProvider` trait, with `anthropic`, `openai`, `gemini`, and `chat_completions` adapters over `reqwest` |
| `agent` | Generation loop (`AgentEngine`), system prompt, tool definitions and executor |
| `project` | Project storage (files, metadata, conversation history) and zip export/import |
| `settings` | Connections to AI services (provider, server address, model), limits, and the `SecretStore` trait for API keys |
| `runtime` | Serving a generated app (file lookup, content security policy) and its console |

The shell has `main.rs` (state, commands, protocol types), `runner.rs` (windows for generated apps), `shortcut.rs` (desktop shortcuts and the launch argument), and `secrets.rs` (the credential store). The front end has one module per view under `src/views`, `strings.ts` for all interface wording, and `dom.ts` for element helpers and dialogs.

Long work never runs on the UI thread: a generation is a task on the async runtime that reports progress to the main window as `generation` events and ends with `generation-finished`; file dialogs, zips, and the credential store run under `spawn_blocking`.

### The shared specification

Transmogrifier has more than one implementation, and projects and backups move between them. The data they share, and what it means, is defined in [docs/sharing-specification.md](docs/sharing-specification.md), which has its own version number: the system prompt and tool definitions, the site limits, the backup contents and each provider's history format, and the zip format. It doesn't say what an implementation does with that data; this app's choices, such as how it resets an outdated conversation or announces its form factor, are in [docs/design-notes.md](docs/design-notes.md).

Tests in `agent/prompt.rs` and `project/store.rs` pin parts of it. A failing pin test there usually means the specification changed here alone; `store.rs` also pins key order, which the specification leaves open. Change every implementation together or not at all, and update the document and its version in the same change.

### Key invariants

- Conversation history is stored per provider in that provider's own wire format, as opaque append-only JSON. Never translate it between providers or edit it: Claude's thinking blocks must round-trip unchanged.
- The model changes the generated site only through tools (`list_files`, `read_file`, `write_file`, `edit_file`, `delete_file`). `Workspace` rejects absolute paths, `..`, disallowed extensions, and over-limit writes, and these rejections go back to the model as error tool results.
- API keys are kept in the system credential store through the `keyring` crate and never leave `settings`, `llm`, and `secrets.rs`. `settings.json` and the front end hold only the last four characters. Server addresses aren't secrets and are kept in `settings.json`.
- A server's address lives only in `settings.json`, never in a project or a backup. A project names a connection by ID, and the ID only selects among the user's own connections that speak the project's format, so an imported archive can't send a saved key anywhere.
- Only the `main` window may invoke commands. The invoke handler in `main.rs` refuses every other window, and no capability lists them. Tauri counts the `site` protocol as a local origin, so this guard, not the origin, is what keeps generated code away from the commands.
- The system prompt and tool definitions must stay byte-identical between requests so prompt caching hits.

### Adding an LLM provider

Providers are adapters behind `LlmProvider`, and each wire format stays inside its own `llm` submodule. To add one:

1. Add a variant, with its default model, to `ProviderId`. If the user must supply its address, add it to `uses_endpoint`; otherwise give it a built-in connection in `BUILT_IN` in `settings.rs`.
2. Implement `LlmProvider` in a new `llm/<name>.rs`, or reuse an existing adapter if the wire format is the same. Map the service's errors to `LlmError`, and store history in the provider's own wire format.
3. Add its arm to `llm::adapter`.
4. Add it to `ProviderId` and `PROVIDERS` in `src/api.ts` (and to `usesEndpoint` if it has an address), and its entry, with the services it covers, to `PROVIDER_INFO` and `DEFAULT_MODELS` in `src/strings.ts`; the compiler flags any that are missing. The settings page builds a card for each connection from those.

## Branding

The identity is documented in [docs/branding](docs/branding/README.md). The theme is `src/styles.css`, interface wording is `src/strings.ts`, and the icon set in `src-tauri/icons/` is generated with:

```bash
pnpm tauri icon docs/branding/assets/icons/app-icon.svg
```
