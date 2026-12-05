# Transmogrifier Sharing Specification

**Specification version: 1.2**

Projects and backups move between implementations of Transmogrifier. This document holds only what an implementation must do so that another can read its backups and continue their conversations. Everything else is each implementation's own choice, including how it stores projects on its own device, its error messages, the wording it adds to user text, and its user interface.

## 1. Conventions

- **MUST**, **MUST NOT**, **SHOULD**, and **MAY** state requirements.
- Text in code blocks and code spans is literal. `{name}` in a path or string is a placeholder.
- Line breaks inside code blocks are a single `LF` (U+000A), whatever line endings this file is stored with.
- All files are UTF-8. Sizes are counted in bytes of UTF-8. 1 KiB is 1024 bytes and 1 MiB is 1024 KiB.
- The version is `MAJOR.MINOR`: MAJOR for incompatible changes, including any change to section 2 or 3; MINOR for compatible additions and clarifications. A change that older importers must reject increases the manifest `version` (section 6), and every such change is MAJOR. Otherwise the two numbers are independent of each other and of app versions.

## 2. System prompt

The system prompt MUST be exactly the text below, for every provider, with no leading or trailing newline. It is 1337 bytes, and its 64-bit FNV-1a hash is `0x754516364650feab`.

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

The system prompt and tool definitions MUST NOT vary between requests. Anything that varies goes in user text.

## 3. Tool definitions

There are five tools, offered in this order, for every provider. Every parameter is a required string, and `path` is a site path (section 4).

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

OpenAI requests also have `{"type":"web_search"}` after the five tools.

### 3.1 Claude requests

Claude's thinking blocks are valid only while the system prompt and tools are unchanged, so every Claude request MUST also have:

- each of the five tools as `name`, `description`, `input_schema`, `"strict": true`, `"eager_input_streaming": true`;
- after them, in order, `{"type":"web_search_20250305","name":"web_search","max_uses":5}` and `{"type":"web_fetch_20250910","name":"web_fetch","max_uses":5}`;
- the system prompt as the single block `[{"type":"text","text":"{prompt}"}]`.

## 4. Site files

A site is the app's files, with the entry point `index.html`. An implementation MUST NOT produce a site outside these limits.

| Limit | Value |
| --- | --- |
| Extensions (ignoring case) | `css`, `html`, `js`, `json`, `md`, `mjs`, `svg`, `txt` |
| Path length | at most 200 UTF-16 code units |
| Path depth | at most 6 segments, including the file name |
| Number of files | at most 100 |
| One file | at most 512 KiB |
| Whole site | at most 4 MiB |

Paths are relative and `/`-separated. A path MUST NOT contain `\`, `:`, or control characters, or have a segment that is empty or starts with `.`.

An implementation MUST accept any site within these rules, except that it MAY reject a path its platform can't store as a file. On Windows, for example, that includes the characters `< > " | ? *`, segments that end in a space or `.`, reserved names such as `CON` and `AUX`, and two paths that differ only in case. A rejected path SHOULD fail the whole import with a message that names it, rather than losing a file.

## 5. Backup contents

A backup holds `project.json`, `transcript.jsonl`, `conversation.json` (absent when the project has no conversation), and the site. Fields that aren't required have the stated default when absent.

When it imports a backup, an implementation MUST keep the top-level fields it doesn't know in `project.json` and `conversation.json`, and write them back unchanged whenever it exports that project again. A conversation that is discarded or replaced takes its unknown fields with it. It MUST skip transcript lines it can't read, including lines that lack a required field.

A field added in a MINOR version must stay true when an implementation that doesn't know it continues the conversation or changes the fields it does know. A field SHOULD be designed to meet this, for example by recording what its value applies to. A field that can't meet it is a MAJOR change and needs a greater manifest version, written only in backups that contain the field.

### 5.1 `project.json`

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | string | yes | The project's ID |
| `name` | string | yes | The app's name |
| `provider` | string | yes | `ANTHROPIC`, `OPENAI`, or an optional provider (section 7) |
| `model` | string | yes | Model ID |
| `createdAtMillis` | integer | yes | Milliseconds since the Unix epoch |
| `updatedAtMillis` | integer | yes | Milliseconds since the Unix epoch |
| `connection` | string | no | See section 7 |

### 5.2 `transcript.jsonl`

One JSON object per line. Fields are required unless marked optional.

| `type` | Other fields |
| --- | --- |
| `prompt` | `text`; `fixErrors` (boolean, optional, default `false`) |
| `reply` | `text` |
| `tool` | `name`; `path` (string or `null`, present either way); `error` (string, optional) |
| `usage` | `inputTokens`, `outputTokens`, `cacheReadTokens` (integers) |
| `notice` | `kind`; `detail` (string, optional) |

Notice kinds: `STOPPED`, `ITERATION_LIMIT`, `TRUNCATED`, `REFUSED`, `AUTH_FAILED`, `FAILED`, `PROVIDER_UNAVAILABLE`, `IMPORTED_WITHOUT_CONVERSATION`, `CONVERSATION_RESET`.

### 5.3 `conversation.json`

| Field | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `history.provider` | string | yes | | Equals the project's `provider` |
| `history.items` | array | no | empty | The conversation in the provider's wire format (5.4) |
| `pending` | object | no | none | Input not yet sent successfully |
| `pending.toolResults` | array | no | empty | Results the history is still waiting for. Each has `callId` (string), `content` (string), and `isError` (boolean), all required. |
| `pending.text` | string | no | none | Unsent user text |
| `pending.resume` | boolean | no | `false` | Continue a turn the provider paused |
| `instructions` | string | no | empty | The user's instructions for all apps, as last told to the model |
| `network` | boolean | no | `false` | The network setting, as last told to the model |
| `appName` | string | no | empty | The app's name, as last told to the model |
| `formFactor` | string | no | `phone` | The form factor last told to the model: `phone` or `desktop` |
| `specMajorVersion` | integer | no | `1` | The MAJOR version of this specification the conversation was started under (section 5.5) |

A `pending` object MUST NOT be empty: it has at least one tool result, text, or `"resume": true`.

The system prompt describes a phone. Before it sends user text, an implementation MUST tell the model its own form factor in that text when it differs from `formFactor`, and then record its own in `formFactor`.

### 5.4 History

`history.items` is append-only: an implementation MUST NOT edit, reorder, or translate the stored items. When it continues a conversation, it MUST send any pending tool results before any new user text.

| `provider` | `history.items` holds | Before replaying the items, a reader MUST |
| --- | --- | --- |
| `ANTHROPIC` | Messages API request messages, `{"role", "content"}`, with the assistant's content blocks as received, except after a fallback (below) | Drop each `server_tool_use` block whose `id` matches no `*_tool_result` block's `tool_use_id` in the same message |
| `OPENAI` | Responses API input items and output items, output items as received. Written with `"store": false` and `"include": ["reasoning.encrypted_content"]`, so no item depends on state kept by OpenAI. | Remove every field whose value is `null`, at any depth |
| `GEMINI` | `generateContent` `contents` entries. Adjacent parts that hold only text MAY be joined; a part with a `thoughtSignature` MUST be kept exactly as received. Every content has at least one part. | Nothing |
| `OPENAI_COMPATIBLE` | Chat Completions messages, without the system message. Every tool call's `function.arguments` is a string holding a JSON object, `{}` when the model's arguments weren't one. | Nothing |

The reader's changes apply only to the request it sends; the stored items stay unchanged.

For `ANTHROPIC`, before storing an assistant message that contains a `fallback` block, a writer MUST drop the last `fallback` block and every non-text block before it.

For `GEMINI`, a function call's ID is its `id`, or `call_{content}_{part}` when the `id` is absent or empty. `{content}` is the index of its content in `history.items` and `{part}` the index of its part as stored, both counting from 0. `pending.toolResults[].callId` uses this ID.

### 5.5 Conversations from another major version

A conversation's history is valid only with the system prompt and tools it was started with (sections 2 and 3), and those change only with the MAJOR version. When an implementation starts a conversation, it MUST record its own MAJOR version in `specMajorVersion`.

Before it sends a conversation to a provider, an implementation MUST compare `specMajorVersion` with its own MAJOR version. If they differ, it MUST NOT send the history. Instead it:

1. discards the conversation, with every field in section 5.3, as if `conversation.json` were absent, so the settings recorded there are told to the model again;
2. appends a `CONVERSATION_RESET` notice to `transcript.jsonl`;
3. starts a new conversation under its own MAJOR version, with any pending `text` as its first user text. Pending tool results and `resume` are dropped with the history.

The site and the transcript are kept. The check is made only when the conversation is about to be continued, not when a project is opened, imported, or exported, so a project passed on unchanged can still be continued by an implementation of the MAJOR version that started it.

## 6. Export files

Both are zip files. Entry names are UTF-8 and `/`-separated, and entries are Stored or Deflate. Folder entries are optional, and readers ignore them.

- **App files:** the site's files at the zip's root.
- **Backup:** `manifest.json`, the files of section 5 at the zip's root, and each site file as `site/{path}`.

`manifest.json` is a JSON object:

| Field | Type | Value |
| --- | --- | --- |
| `format` | string | `transmogrifier-project` |
| `version` | integer | The lowest version that covers what the backup contains; currently `1` |

An importer MUST reject a different `format` or a greater `version`, and MUST ignore other manifest fields.

## 7. Optional providers

An implementation MAY support these providers. One that doesn't can't import a backup that uses them, but can still import that project's app files.

| Provider | Service |
| --- | --- |
| `GEMINI` | Google's Gemini API |
| `OPENAI_COMPATIBLE` | Any server that speaks Chat Completions |

`connection` in `project.json` names the saved server an `OPENAI_COMPATIBLE` project uses. It is meaningful only on the install that wrote it and is never a server address. A project without it uses the user's only server, if there is one. Readers ignore it on a project with any other provider.

## 8. Version history

| Version | Changes |
| --- | --- |
| 1.2 | Added `specMajorVersion` to `conversation.json` and the rule for conversations started under another MAJOR version (section 5.5). |
| 1.1 | Written for desktop and Android. |
| 1.0 | First version (implicit, before this document). |
