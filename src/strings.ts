// Interface wording. Voice and vocabulary follow docs/branding/03-voice-and-messaging.md.

import { usesEndpoint } from './api';
import type { Connection, Effort, KeyTestFailure, NoticeKind, ProviderId, TranscriptEntry } from './api';

export const text = {
  appName: 'Transmogrifier',
  tagline: 'Little apps. For right now.',
  welcome: 'A scorekeeper for tonight. A checklist for the weekend. Describe a little app you would like to use.',

  back: 'Back',
  cancel: 'Cancel',
  clear: 'Clear',
  close: 'Close',
  ok: 'OK',
  rename: 'Rename',
  save: 'Save',
  settings: 'Settings',
  show: 'Show',
  hide: 'Hide',

  // Projects
  yourApps: 'Your apps',
  appsLifecycle: 'Your apps stay until you delete them.',
  version: (version: string) => `Version ${version}`,
  newApp: 'New app',
  importApp: 'Import app',
  emptyAppsTitle: 'What needs a little app?',
  noApps: 'Start with something small. A scorekeeper, a packing list, a lunch picker.',
  name: 'App name',
  nameHint: "Something you'll recognize later.",
  service: 'AI service',
  model: 'Model',
  noServiceReady: 'Connect an AI service in Settings first.',
  changeService: 'Change AI service',
  changeServiceTitle: (name: string) => `Change the AI service for “${name}”?`,
  changeServiceBody:
    "The app and its files are kept. If the new service is a different kind, the conversation is reset and your AI service starts again from the app's files.",
  serviceChanged: 'AI service changed.',
  serviceMissing: 'AI service not set up',
  chooseService: 'Choose AI service',
  moreOptions: (name: string) => `More options for ${name}`,
  exportSite: 'Export app files',
  backUp: 'Back up',
  createShortcut: 'Add desktop shortcut',
  shortcutCreated: 'Added a shortcut to your desktop.',
  shortcutFailed: (detail: string) => `Couldn't add the shortcut: ${detail}`,
  shortcutAppMissing: 'The app this shortcut opens no longer exists.',
  resetConversation: 'Reset conversation',
  resetTitle: (name: string) => `Reset the conversation for “${name}”?`,
  resetBody:
    "Your AI service forgets the conversation and starts again from the app's files. The app and its files are kept. Reset when requests grow too long for your service's limits, or when changes keep going wrong. After a reset, say what you want changed, since the AI service no longer remembers earlier decisions.",
  resetDone: 'Conversation reset. The app is unchanged.',
  deleteApp: 'Delete app',
  keepApp: 'Keep app',
  deleteTitle: (name: string) => `Delete “${name}”?`,
  deleteBody: "This removes the app, its files, and its conversation from this computer. This can't be undone.",
  exported: (path: string) => `Saved to ${path}`,
  exportFailed: (detail: string) => `Couldn't save the file: ${detail}`,
  importFailed: (detail: string) => `Couldn't import the app: ${detail}`,
  importConversationTitle: (name: string) => `Import “${name}” with its conversation?`,
  importConversationBody:
    "With the conversation, your AI service remembers how the app was made. Without it, your AI service starts again from the app's files. If changes fail after importing with the conversation, import again without it.",
  importServiceTitle: (name: string) => `Which AI service should change “${name}”?`,
  importServiceBody: 'These app files come without a conversation. Choose the service and model for changes to the app.',
  importWithConversation: 'With conversation',
  importWithoutConversation: 'Without',
  projectSubtitle: (when: string, provider: string) => `Edited ${when} · ${provider}`,
  justNow: 'just now',

  // Workspace
  run: 'Open app',
  showApp: 'Show app',
  closeApp: 'Close app',
  reload: 'Reload',
  tabFiles: (count: number) => `Files (${count})`,
  tabErrors: 'Error details',
  chatEmpty: 'Describe a little app you would like to use. You can ask for changes as you go.',
  promptHint: 'Describe an app or a change',
  firstRequest: 'What should your app do?',
  changeRequest: 'What would you like to change?',
  makeApp: 'Make app',
  send: 'Send',
  stop: 'Stop',
  fixErrors: 'Try to fix it',
  fixDisclosure: 'Sends error details and relevant app context to your AI service. Usage charges apply.',
  thinking: 'Making your app…',
  toolPreparing: 'Preparing a change…',
  continueGeneration: 'Continue',
  openSettings: 'Open settings',
  noFiles: 'Your app files will appear here after you describe what to make.',
  fileUnreadable: "This file can't be read.",
  noErrors: 'No errors so far.',
  consoleEmpty: 'Open the app to see its log here. Errors can be sent to your AI service to fix.',
  networkBlocked:
    'This app tried to use the network, but network access for apps is turned off. Turn it on in Settings, under Advanced, then reload.',
  openLinkTitle: 'Open this link in your browser?',
  open: 'Open',
  projectMissing: 'This app no longer exists.',

  // Settings
  services: 'Connect an AI service',
  setupDisclosure:
    "Most AI services need an API key and bill that account for creating and changing apps. A chat subscription doesn't include this API usage. A model running on your own computer is free to use.",
  serviceReady: 'Ready',
  serviceNeedsModel: 'Needs a model',
  serviceNotSetUp: 'Not set up',
  worksWith: 'Works with',
  servicePerApp: 'You choose the service and model for each app when you make it.',
  addServer: 'Add a service or local model',
  addServerHelp:
    "Any hosted service or local model server that accepts OpenAI's chat completions format. Choose one to fill in its name and address, or enter your own. The model must support tool calling.",
  hostedPresets: 'Hosted services',
  localPresets: 'On your computer',
  usePreset: (name: string) => `Use the name and address for ${name}`,
  serverName: 'Name',
  add: 'Add',
  serverAddFailed: (detail: string) => `Couldn't add the service. ${detail}`,
  serverHelp: 'Save an API key if the service needs one, then check the connection and choose a model that supports tool calling.',
  renameServer: 'Rename',
  removeServer: 'Remove',
  removeServerTitle: (name: string) => `Remove “${name}”?`,
  removeServerBody:
    'Its address and key are forgotten. Apps made with it keep their files, and need another AI service before they can be changed.',
  apiKey: 'API key',
  apiKeyHelp: (source: string) => `A connection key from ${source}. Paste it here to let Transmogrifier make and change apps.`,
  replaceKey: 'Replace key',
  clearKey: 'Clear key',
  keyMissing: 'No key saved',
  keyMissingServer: "No key saved. A local server usually doesn't need one.",
  keySaved: (hint: string) => `Saved key ending in …${hint}`,
  address: 'Server address',
  addressHelp: 'Where requests are sent. It usually ends in /v1.',
  addressSaveFailed: (detail: string) => `Couldn't save the address. ${detail}`,
  test: 'Check connection',
  keyTesting: 'Checking connection…',
  keyTestPassed: (count: number) =>
    count === 1 ? 'Connected. Your key works with 1 model.' : `Connected. Your key works with ${count} models.`,
  serverTestPassed: (count: number) =>
    count === 1 ? 'Connected. The server has 1 model.' : `Connected. The server has ${count} models.`,
  keySaveFailed: (detail: string) => `Couldn't save the key. ${detail}`,
  defaultModel: 'Model for new apps',
  modelHelp: 'Check the connection to choose from the models you can use.',
  chooseModel: 'Choose a model',
  modelNeeded: "Check the connection to choose from the server's models, or type a model's name.",
  advancedSettings: 'Advanced settings',
  hideAdvancedSettings: 'Hide advanced settings',
  advancedHelp: 'Choose how your AI service works. The defaults are ready to use.',
  effort: 'Thinking effort',
  effortHelp: 'More thinking can take longer and cost more. OpenAI-compatible services and local models use their own setting.',
  limits: 'Limits',
  limitsHelp:
    'These limits control how much work each request can do. They are not spending limits. OpenAI-compatible services and local models set their own reply limit.',
  maxToolIterations: 'Steps per request',
  maxOutputTokens: 'Reply limit (tokens)',
  range: (low: number, high: number) => `${low.toLocaleString()} to ${high.toLocaleString()}`,
  appInstructions: 'Instructions for all apps',
  appInstructionsHelp:
    'Your AI service follows these in every app, for example "Use large text" or "Make the apps in Spanish." Changes apply from each app\'s next request.',
  characterCount: (count: number, max: number) => `${count.toLocaleString()} / ${max.toLocaleString()}`,
  appNetwork: 'Network access for apps',
  appNetworkLabel: 'Let apps use the network',
  appNetworkHelp:
    'Apps can then load data, images, and media from other secure (https) websites. Scripts, styles, and fonts from other sites stay blocked. Off by default; applies the next time you open an app. Your AI service still avoids network calls unless you ask for them.',
};

export const MAX_APP_INSTRUCTIONS_LENGTH = 4_000;
export const TOOL_ITERATIONS_RANGE = [1, 200] as const;
export const OUTPUT_TOKENS_RANGE = [1_024, 128_000] as const;

/** Built-in model for a provider with no saved choice; mirrors `ProviderId::default_model` in the core. */
export const DEFAULT_MODELS: Record<ProviderId, string> = {
  ANTHROPIC: 'claude-opus-5-5',
  OPENAI: 'gpt-6.1-sol',
  GEMINI: 'gemini-4-carbon',
  OPENAI_COMPATIBLE: '',
};

/** A service a provider's adapter reaches, with its usual address when the user must enter one. */
export interface ProviderService {
  name: string;
  endpoint?: string;
}

/** Well-known servers a connection can be added for. */
export const SERVER_PRESETS = {
  hosted: [
    { name: 'OpenRouter', endpoint: 'https://openrouter.ai/api/v1' },
    { name: 'Groq', endpoint: 'https://api.groq.com/openai/v1' },
    { name: 'Together AI', endpoint: 'https://api.together.xyz/v1' },
    { name: 'Fireworks AI', endpoint: 'https://api.fireworks.ai/inference/v1' },
    { name: 'Mistral', endpoint: 'https://api.mistral.ai/v1' },
    { name: 'DeepSeek', endpoint: 'https://api.deepseek.com/v1' },
    { name: 'xAI', endpoint: 'https://api.x.ai/v1' },
    { name: 'Cerebras', endpoint: 'https://api.cerebras.ai/v1' },
  ],
  local: [
    { name: 'Ollama', endpoint: 'http://localhost:11434/v1' },
    { name: 'LM Studio', endpoint: 'http://localhost:1234/v1' },
    { name: 'llama.cpp', endpoint: 'http://localhost:8080/v1' },
    { name: 'vLLM', endpoint: 'http://localhost:8000/v1' },
    { name: 'Jan', endpoint: 'http://localhost:1337/v1' },
  ],
} as const satisfies Record<string, readonly ProviderService[]>;

interface ProviderInfo {
  label: string;
  /** The company that issues the provider's API keys and bills for them. */
  keySource: string;
  help: string;
  /** The major services the adapter covers. */
  services: readonly ProviderService[];
}

const PROVIDER_INFO: Record<ProviderId, ProviderInfo> = {
  ANTHROPIC: {
    label: 'Claude',
    keySource: 'Anthropic',
    help: text.apiKeyHelp('Anthropic'),
    services: [{ name: 'Anthropic API' }],
  },
  OPENAI: {
    label: 'ChatGPT',
    keySource: 'OpenAI',
    help: text.apiKeyHelp('OpenAI'),
    services: [{ name: 'OpenAI API' }],
  },
  GEMINI: {
    label: 'Gemini',
    keySource: 'Google',
    help: text.apiKeyHelp('Google AI Studio'),
    services: [{ name: 'Google AI Studio (Gemini API)' }],
  },
  OPENAI_COMPATIBLE: {
    label: 'OpenAI-compatible',
    keySource: 'the service',
    help: text.serverHelp,
    services: [...SERVER_PRESETS.hosted, ...SERVER_PRESETS.local],
  },
};

export function providerLabel(provider: ProviderId): string {
  return PROVIDER_INFO[provider].label;
}

/** The company that issues the provider's API keys and bills for them. */
export function providerKeySource(provider: ProviderId): string {
  return PROVIDER_INFO[provider].keySource;
}

/** What the provider is and what it needs, for its settings card. */
export function providerHelp(provider: ProviderId): string {
  return PROVIDER_INFO[provider].help;
}

/** The major services the provider's adapter covers. */
export function providerServices(provider: ProviderId): readonly ProviderService[] {
  return PROVIDER_INFO[provider].services;
}

/** What the user calls a connection: a server's own name, or a built-in connection's provider. */
export function connectionLabel(connection: Connection): string {
  return connection.name || providerLabel(connection.protocol);
}

/** The model new apps use with a connection: the user's choice, or the provider's default. */
export function connectionModel(connection: Connection): string {
  return connection.model || DEFAULT_MODELS[connection.protocol];
}

export function effortLabel(effort: Effort): string {
  const labels: Record<Effort, string> = {
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
    XHIGH: 'Extra high',
    MAX: 'Max',
  };
  return labels[effort];
}

/** Activity-log line for a tool call, in progress (`running`) or finished. */
export function toolLabel(name: string, path: string | null, running: boolean): string {
  // A file tool's path streams in after its name.
  if (running && path === null && name !== 'list_files') return text.toolPreparing;
  const target = path ?? '';
  switch (name) {
    case 'list_files':
      return running ? 'Listing files…' : 'Listed files';
    case 'read_file':
      return running ? `Reading ${target}…` : `Read ${target}`;
    case 'write_file':
      return running ? `Writing ${target}…` : `Wrote ${target}`;
    case 'edit_file':
      return running ? `Editing ${target}…` : `Edited ${target}`;
    case 'delete_file':
      return running ? `Deleting ${target}…` : `Deleted ${target}`;
    default:
      return [name, path].filter(Boolean).join(' ');
  }
}

export function retryingLabel(delaySeconds: number, reason: string): string {
  const unit = delaySeconds === 1 ? 'second' : 'seconds';
  return `Trying again in ${delaySeconds} ${unit}: ${reason}`;
}

export function usageLabel(entry: Extract<TranscriptEntry, { type: 'usage' }>): string {
  const count = (value: number) => value.toLocaleString();
  return `Usage: ${count(entry.inputTokens)} input · ${count(entry.outputTokens)} output · ${count(entry.cacheReadTokens)} cached tokens`;
}

export function noticeText(kind: NoticeKind, detail?: string): string {
  switch (kind) {
    case 'STOPPED':
      return "Stopped. You can continue when you're ready.";
    case 'ITERATION_LIMIT':
      return 'This request reached its step limit. You can continue or ask for a smaller change.';
    case 'TRUNCATED':
      return 'The reply was too long to finish. Ask for a smaller change or adjust the limit in Settings.';
    case 'REFUSED':
      return "The AI service couldn't help with this request. Try a different description.";
    case 'AUTH_FAILED':
      return "Your AI service couldn't accept this key. Check it in Settings.";
    case 'FAILED':
      return `This request couldn't finish: ${detail ?? ''}`;
    case 'PROVIDER_UNAVAILABLE':
      return "This app's AI service isn't set up on this computer. Choose another to keep changing the app.";
    case 'IMPORTED_WITHOUT_CONVERSATION':
      return "Imported without its conversation. Your AI service starts again from the app's files.";
    case 'CONVERSATION_RESET':
      return `Conversation reset.${detail ? ` ${detail}` : ''} Your AI service starts again from the app's files.`;
  }
}

/** Notices that mean something went wrong, as opposed to a pause. */
export function noticeIsError(kind: NoticeKind): boolean {
  return kind === 'FAILED' || kind === 'AUTH_FAILED' || kind === 'PROVIDER_UNAVAILABLE';
}

/** Why a check of a named service failed. */
function serviceErrorText(provider: ProviderId, error: KeyTestFailure): string {
  const service = providerLabel(provider);
  switch (error.kind) {
    case 'MISSING_KEY':
      return 'No key is saved. Paste your key above and save it.';
    case 'INVALID_KEY':
      return `${service} didn't recognize this key. Check that you copied all of it, or create a new one.`;
    case 'PERMISSION_DENIED':
      return `This key isn't allowed to use ${service}. Check its permissions in your ${providerKeySource(provider)} account.`;
    case 'RATE_LIMITED':
      return `${service} is getting too many requests from this key. Wait a minute and try again.`;
    case 'OVERLOADED':
      return `${service} is busy right now. Try again in a few minutes.`;
    case 'SERVER':
      return `${service} had a problem on its end. Try again later.`;
    case 'REJECTED':
      return `${service} refused the request.`;
    case 'NETWORK':
      switch (error.network) {
        case 'HOST_NOT_FOUND':
          return `Couldn't find the ${service} server. Check that you're connected to the internet.`;
        case 'TIMED_OUT':
          return `${service} took too long to respond. Check your connection and try again.`;
        case 'CONNECTION_REFUSED':
          return `Couldn't connect to ${service}. Check your connection, or try another network.`;
        case 'INSECURE':
          return `Couldn't make a secure connection to ${service}. Check that this computer's date and time are right, or try another network.`;
        default:
          return `The connection to ${service} failed. Check your connection and try again.`;
      }
  }
}

/** Why a check of a server at the user's own address failed. */
function serverErrorText(error: KeyTestFailure): string {
  switch (error.kind) {
    case 'MISSING_KEY':
    case 'INVALID_KEY':
      return "The server didn't accept the API key. Check the key, or save one if the server needs it.";
    case 'PERMISSION_DENIED':
      return "This key isn't allowed to use the server. Check its permissions with the service.";
    case 'RATE_LIMITED':
      return 'The server is getting too many requests. Wait a minute and try again.';
    case 'OVERLOADED':
      return 'The server is busy right now. Try again in a few minutes.';
    case 'SERVER':
      return 'The server had a problem on its end. Try again later.';
    case 'REJECTED':
      return 'The server refused the request. Check the address; it usually ends in /v1.';
    case 'NETWORK':
      switch (error.network) {
        case 'HOST_NOT_FOUND':
          return "Couldn't find the server. Check the address.";
        case 'TIMED_OUT':
          return 'The server took too long to respond. Check that it is running.';
        case 'CONNECTION_REFUSED':
          return "Couldn't connect to the server. Check that it is running and that the address is right.";
        case 'INSECURE':
          return "Couldn't make a secure connection to the server. If it doesn't use https, start the address with http://.";
        default:
          return 'The connection to the server failed. Check the address and try again.';
      }
  }
}

/** Why a connection check failed, in plain language, with the service's own detail when it gave one. */
export function keyErrorText(provider: ProviderId, error: KeyTestFailure): string {
  const explanation = usesEndpoint(provider) ? serverErrorText(error) : serviceErrorText(provider, error);
  if (error.status === null) return explanation;
  const code = error.detail ? `Error ${error.status}: ${error.detail}` : `Error ${error.status}`;
  return `${explanation} ${code}`;
}

/** "5 minutes ago", "yesterday", and so on. */
export function relativeTime(millis: number, now: number = Date.now()): string {
  const seconds = Math.round((millis - now) / 1000);
  if (Math.abs(seconds) < 60) return text.justNow;
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['minute', 60],
    ['hour', 60 * 60],
    ['day', 60 * 60 * 24],
    ['month', 60 * 60 * 24 * 30],
    ['year', 60 * 60 * 24 * 365],
  ];
  let [unit, size] = units[0];
  for (const candidate of units) {
    if (Math.abs(seconds) >= candidate[1]) [unit, size] = candidate;
  }
  return format.format(Math.round(seconds / size), unit);
}
