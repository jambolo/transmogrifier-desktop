# Transmogrifier Shared Specification

**Specification version: 1.0**

Projects and backups move between implementations of Transmogrifier. This document holds only what an implementation must do so that another can read its data and continue its conversations. Everything else, including error messages, wording added to user text, and user interface behaviour, is each implementation's own choice.

## 1. Conventions

- **MUST**, **MUST NOT**, and **MAY** state requirements.
- Text in code blocks and code spans is literal. `{name}` in a path or string is a placeholder.
- Line breaks inside literal text are a single `LF` (U+000A).
- All files are UTF-8. 1 KiB is 1024 bytes and 1 MiB is 1024 KiB.
- The version is `MAJOR.MINOR`: MAJOR for incompatible changes, including any change to section 2 or 3; MINOR for compatible additions and clarifications. It is independent of app versions and of the backup manifest's `version`.

## 2. System prompt

The system prompt MUST be exactly the text below, with no leading or trailing newline. It is 1337 bytes, and its 64-bit FNV-1a hash is `0x754516364650feab`.

```text
You build small browser apps that run inside an Android app's built-in browser. The user describes an app or a
change in plain language; you implement it by editing the app's files with the tools provided.

The app is a static site:
- The entry point is index.html. Use relative paths only. There is no build step and no package manager.
- Plain HTML, CSS, and JavaScript; ES modules are fine.
- The app is self-contained: no remote scripts, stylesheets, fonts, or network requests. They are blocked.
- Allowed file types: .html, .css, .js, .mjs, .json, .svg, .txt, .md. Keep files small and focused.
- Persist user data in localStorage.

Design for a phone held in portrait: touch-friendly controls at least 44 px tall, readable text, no hover-only
interactions, and layouts that fit the screen width. Respect prefers-color-scheme. Don't use alert(), confirm(),
or prompt() as part of the app's flow; build the UI in the page instead.

Work in small steps and keep index.html runnable after every change. Read a file before editing it unless you
wrote it in this conversation. Prefer edit_file for small changes and write_file for new files or rewrites.

Before your first tool call, say in one sentence what you're about to do. When you finish, summarize what
changed in two or three short sentences for someone who can't see the code.
```

## 3. Tool definitions

There are five tools, offered in this order. Every parameter is a required string.

| # | Name | Description | Parameters, in order |
| --- | --- | --- | --- |
| 1 | `list_files` | `List every file in the app with its size in bytes.` | none |
| 2 | `read_file` | `Read a file's full text.` | `path` |
| 3 | `write_file` | `Create a file or replace its entire contents.` | `path`, `content` |
| 4 | `edit_file` | `Replace exactly one occurrence of old_text with new_text in a file. Fails if old_text is missing or appears more than once; include enough surrounding text to make it unique.` | `path`, `old_text`, `new_text` |
| 5 | `delete_file` | `Delete a file.` | `path` |

| Parameter | Description |
| --- | --- |
| `path` | `File path relative to the app root, for example css/style.css.` |
| `content` | `The complete new file contents.` |
| `old_text` | `Exact text to replace, including whitespace.` |
| `new_text` | `Replacement text.` |

Each input schema has the keys `type`, `properties`, `required`, `additionalProperties`, in that order. Each property has `type` then `description`. `required` lists the parameters in the order above. For example, the schema of `write_file`, formatted here for reading:

```json
{
  "type": "object",
  "properties": {
    "path": { "type": "string", "description": "File path relative to the app root, for example css/style.css." },
    "content": { "type": "string", "description": "The complete new file contents." }
  },
  "required": ["path", "content"],
  "additionalProperties": false
}
```

The schema of `list_files` is `{"type":"object","properties":{},"required":[],"additionalProperties":false}`.

### 3.1 Claude requests

Claude's thinking blocks are valid only while the system prompt and tools are unchanged, so every Claude request MUST also have:

- each of the five tools as `name`, `description`, `input_schema`, `"strict": true`, `"eager_input_streaming": true`;
- after them, in order, `{"type":"web_search_20250305","name":"web_search","max_uses":5}` and `{"type":"web_fetch_20250910","name":"web_fetch","max_uses":5}`;
- the system prompt as the single block `[{"type":"text","text":"{prompt}"}]`.

The system prompt and tools MUST NOT vary between requests. Anything that varies goes in user text.

## 4. Site files

A site is the `site/` folder of a project, with the entry point `index.html`. Every implementation MUST accept a site within these limits and MUST NOT produce one outside them.

| Limit | Value |
| --- | --- |
| Extensions (ignoring case) | `css`, `html`, `js`, `json`, `md`, `mjs`, `svg`, `txt` |
| Path length | at most 200 UTF-16 code units |
| Path depth | at most 6 segments, including the file name |
| Number of files | at most 100 |
| One file | at most 512 KiB |
| Whole site | at most 4 MiB |

Paths are relative and `/`-separated. A path MUST NOT contain `\`, `:`, or control characters, or have a segment that is empty or starts with `.`.

## 5. Project files

A project has `project.json`, `transcript.jsonl`, `conversation.json` (may be absent), and `site/`.

An implementation MUST keep top-level fields it doesn't know when it rewrites `project.json` or `conversation.json`, and MUST skip transcript lines it can't read.

### 5.1 `project.json`

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | The project's ID |
| `name` | string | The app's name |
| `provider` | string | `ANTHROPIC`, `OPENAI`, or an extension value (section 7) |
| `model` | string | Model ID |
| `createdAtMillis` | integer | Milliseconds since the Unix epoch |
| `updatedAtMillis` | integer | Milliseconds since the Unix epoch |

All are required.

### 5.2 `transcript.jsonl`

One JSON object per line.

| `type` | Other fields |
| --- | --- |
| `prompt` | `text`; `fixErrors` (boolean, optional, default `false`) |
| `reply` | `text` |
| `tool` | `name`; `path` (string or `null`); `error` (string, optional) |
| `usage` | `inputTokens`, `outputTokens`, `cacheReadTokens` (integers) |
| `notice` | `kind`; `detail` (string, optional) |

Notice kinds: `STOPPED`, `ITERATION_LIMIT`, `TRUNCATED`, `REFUSED`, `AUTH_FAILED`, `FAILED`, `PROVIDER_UNAVAILABLE`, `IMPORTED_WITHOUT_CONVERSATION`, `CONVERSATION_RESET`.

### 5.3 `conversation.json`

Optional fields are omitted when they have their default.

| Field | Type | Default | Meaning |
| --- | --- | --- | --- |
| `history.provider` | string | required | Equals the project's `provider` |
| `history.items` | array | empty | The conversation in the provider's wire format |
| `pending` | object | absent | Input not yet sent successfully |
| `pending.toolResults` | array of `{callId, content, isError}` | empty | Results the history is still waiting for |
| `pending.text` | string | absent | Unsent user text |
| `pending.resume` | boolean | `false` | Continue a turn the provider paused |
| `instructions` | string | empty | The user's instructions for all apps, as last told to the model |
| `network` | boolean | `false` | The network setting, as last told to the model |
| `appName` | string | empty | The app's name, as last told to the model |

`history.items` holds Messages API message objects for `ANTHROPIC` and Responses API input and output items for `OPENAI`. It is append-only: an implementation MUST NOT edit, reorder, or translate items. When it continues a conversation, it MUST send any pending tool results before any new user text.

## 6. Export files

Both are zip files.

- **App files:** the contents of `site/` at the zip's root.
- **Backup:** `manifest.json`, `project.json`, `transcript.jsonl`, `conversation.json` (omitted when absent), and each site file as `site/{path}`.

The manifest is `{"format":"transmogrifier-project","version":1}`. An importer MUST reject a different `format` or a greater `version`.

## 7. Extensions

These are optional. An implementation that doesn't use one follows the rule on unknown fields in section 5.

| Extension | Where | Meaning |
| --- | --- | --- |
| Providers `GEMINI`, `OPENAI_COMPATIBLE` | `provider`, `history.provider` | An implementation without the provider can't open the project's backup. |
| `connection` (string) | `project.json` | The saved server an `OPENAI_COMPATIBLE` project uses. Meaningful only on the install that wrote it; never a server address. |
| `formFactor` (string) | `conversation.json` | The form factor last told to the model; absent means a phone. |
