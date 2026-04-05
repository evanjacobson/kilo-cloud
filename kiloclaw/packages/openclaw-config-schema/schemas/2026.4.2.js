// dist/prototype-keys-C9Ot198c.js
var BLOCKED_OBJECT_KEYS = new Set([
  "__proto__",
  "prototype",
  "constructor"
]);

// dist/types.secrets-DTXJhyWe.js
var DEFAULT_SECRET_PROVIDER_ALIAS = "default";
var ENV_SECRET_TEMPLATE_RE = /^\$\{([A-Z][A-Z0-9_]{0,127})\}$/;
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isSecretRef(value) {
  if (!isRecord(value))
    return false;
  if (Object.keys(value).length !== 3)
    return false;
  return (value.source === "env" || value.source === "file" || value.source === "exec") && typeof value.provider === "string" && value.provider.trim().length > 0 && typeof value.id === "string" && value.id.trim().length > 0;
}
function isLegacySecretRefWithoutProvider(value) {
  if (!isRecord(value))
    return false;
  return (value.source === "env" || value.source === "file" || value.source === "exec") && typeof value.id === "string" && value.id.trim().length > 0 && value.provider === undefined;
}
function parseEnvTemplateSecretRef(value, provider = DEFAULT_SECRET_PROVIDER_ALIAS) {
  if (typeof value !== "string")
    return null;
  const match = ENV_SECRET_TEMPLATE_RE.exec(value.trim());
  if (!match)
    return null;
  return {
    source: "env",
    provider: provider.trim() || "default",
    id: match[1]
  };
}
function coerceSecretRef(value, defaults) {
  if (isSecretRef(value))
    return value;
  if (isLegacySecretRefWithoutProvider(value)) {
    const provider = value.source === "env" ? defaults?.env ?? "default" : value.source === "file" ? defaults?.file ?? "default" : defaults?.exec ?? "default";
    return {
      source: value.source,
      provider,
      id: value.id
    };
  }
  const envTemplate = parseEnvTemplateSecretRef(value, defaults?.env);
  if (envTemplate)
    return envTemplate;
  return null;
}
function hasConfiguredSecretInput(value, defaults) {
  if (normalizeSecretInputString(value))
    return true;
  return coerceSecretRef(value, defaults) !== null;
}
function normalizeSecretInputString(value) {
  if (typeof value !== "string")
    return;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

// dist/exec-safety-CEA5xuGF.js
var SHELL_METACHARS = /[;&|`$<>]/;
var CONTROL_CHARS = /[\r\n]/;
var QUOTE_CHARS = /["']/;
var BARE_NAME_PATTERN = /^[A-Za-z0-9._+-]+$/;
function isLikelyPath(value) {
  if (value.startsWith(".") || value.startsWith("~"))
    return true;
  if (value.includes("/") || value.includes("\\"))
    return true;
  return /^[A-Za-z]:[\\/]/.test(value);
}
function isSafeExecutableValue(value) {
  if (!value)
    return false;
  const trimmed = value.trim();
  if (!trimmed)
    return false;
  if (trimmed.includes("\x00"))
    return false;
  if (CONTROL_CHARS.test(trimmed))
    return false;
  if (SHELL_METACHARS.test(trimmed))
    return false;
  if (QUOTE_CHARS.test(trimmed))
    return false;
  if (isLikelyPath(trimmed))
    return true;
  if (trimmed.startsWith("-"))
    return false;
  return BARE_NAME_PATTERN.test(trimmed);
}

// dist/ref-contract-BW7up38N.js
var FILE_SECRET_REF_SEGMENT_PATTERN = /^(?:[^~]|~0|~1)*$/;
var EXEC_SECRET_REF_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,255}$/;
function isValidFileSecretRefId(value) {
  if (value === "value")
    return true;
  if (!value.startsWith("/"))
    return false;
  return value.slice(1).split("/").every((segment) => FILE_SECRET_REF_SEGMENT_PATTERN.test(segment));
}
function validateExecSecretRefId(value) {
  if (!EXEC_SECRET_REF_ID_PATTERN.test(value))
    return {
      ok: false,
      reason: "pattern"
    };
  for (const segment of value.split("/"))
    if (segment === "." || segment === "..")
      return {
        ok: false,
        reason: "traversal-segment"
      };
  return { ok: true };
}
function isValidExecSecretRefId(value) {
  return validateExecSecretRefId(value).ok;
}
function formatExecSecretRefIdValidationMessage() {
  return [
    "Exec secret reference id must match /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,255}$/",
    'and must not include "." or ".." path segments',
    '(example: "vault/openai/api-key").'
  ].join(" ");
}

// dist/zod-schema.sensitive-UYE6KH9T.js
import { z } from "zod";
var sensitive = z.registry();

// dist/zod-schema.core-CXF6BzE1.js
import { z as z2 } from "zod";
var MODEL_APIS = [
  "openai-completions",
  "openai-responses",
  "openai-codex-responses",
  "anthropic-messages",
  "google-generative-ai",
  "github-copilot",
  "bedrock-converse-stream",
  "ollama",
  "azure-openai-responses"
];
var AllowDenyActionSchema = z2.union([z2.literal("allow"), z2.literal("deny")]);
var AllowDenyChatTypeSchema = z2.union([
  z2.literal("direct"),
  z2.literal("group"),
  z2.literal("channel"),
  z2.literal("dm")
]).optional();
function createAllowDenyChannelRulesSchema() {
  return z2.object({
    default: AllowDenyActionSchema.optional(),
    rules: z2.array(z2.object({
      action: AllowDenyActionSchema,
      match: z2.object({
        channel: z2.string().optional(),
        chatType: AllowDenyChatTypeSchema,
        keyPrefix: z2.string().optional(),
        rawKeyPrefix: z2.string().optional()
      }).strict().optional()
    }).strict()).optional()
  }).strict().optional();
}
var ENV_SECRET_REF_ID_PATTERN = /^[A-Z][A-Z0-9_]{0,127}$/;
var SECRET_PROVIDER_ALIAS_PATTERN = /^[a-z][a-z0-9_-]{0,63}$/;
var WINDOWS_ABS_PATH_PATTERN = /^[A-Za-z]:[\\/]/;
var WINDOWS_UNC_PATH_PATTERN = /^\\\\[^\\]+\\[^\\]+/;
function isAbsolutePath(value) {
  return value.startsWith("/") || WINDOWS_ABS_PATH_PATTERN.test(value) || WINDOWS_UNC_PATH_PATTERN.test(value);
}
var EnvSecretRefSchema = z2.object({
  source: z2.literal("env"),
  provider: z2.string().regex(SECRET_PROVIDER_ALIAS_PATTERN, 'Secret reference provider must match /^[a-z][a-z0-9_-]{0,63}$/ (example: "default").'),
  id: z2.string().regex(ENV_SECRET_REF_ID_PATTERN, 'Env secret reference id must match /^[A-Z][A-Z0-9_]{0,127}$/ (example: "OPENAI_API_KEY").')
}).strict();
var FileSecretRefSchema = z2.object({
  source: z2.literal("file"),
  provider: z2.string().regex(SECRET_PROVIDER_ALIAS_PATTERN, 'Secret reference provider must match /^[a-z][a-z0-9_-]{0,63}$/ (example: "default").'),
  id: z2.string().refine(isValidFileSecretRefId, 'File secret reference id must be an absolute JSON pointer (example: "/providers/openai/apiKey"), or "value" for singleValue mode.')
}).strict();
var ExecSecretRefSchema = z2.object({
  source: z2.literal("exec"),
  provider: z2.string().regex(SECRET_PROVIDER_ALIAS_PATTERN, 'Secret reference provider must match /^[a-z][a-z0-9_-]{0,63}$/ (example: "default").'),
  id: z2.string().refine(isValidExecSecretRefId, formatExecSecretRefIdValidationMessage())
}).strict();
var SecretRefSchema = z2.discriminatedUnion("source", [
  EnvSecretRefSchema,
  FileSecretRefSchema,
  ExecSecretRefSchema
]);
var SecretInputSchema = z2.union([z2.string(), SecretRefSchema]);
var SecretsEnvProviderSchema = z2.object({
  source: z2.literal("env"),
  allowlist: z2.array(z2.string().regex(ENV_SECRET_REF_ID_PATTERN)).max(256).optional()
}).strict();
var SecretsFileProviderSchema = z2.object({
  source: z2.literal("file"),
  path: z2.string().min(1),
  mode: z2.union([z2.literal("singleValue"), z2.literal("json")]).optional(),
  timeoutMs: z2.number().int().positive().max(120000).optional(),
  maxBytes: z2.number().int().positive().max(20 * 1024 * 1024).optional()
}).strict();
var SecretsExecProviderSchema = z2.object({
  source: z2.literal("exec"),
  command: z2.string().min(1).refine((value) => isSafeExecutableValue(value), "secrets.providers.*.command is unsafe.").refine((value) => isAbsolutePath(value), "secrets.providers.*.command must be an absolute path."),
  args: z2.array(z2.string().max(1024)).max(128).optional(),
  timeoutMs: z2.number().int().positive().max(120000).optional(),
  noOutputTimeoutMs: z2.number().int().positive().max(120000).optional(),
  maxOutputBytes: z2.number().int().positive().max(20 * 1024 * 1024).optional(),
  jsonOnly: z2.boolean().optional(),
  env: z2.record(z2.string(), z2.string()).optional(),
  passEnv: z2.array(z2.string().regex(ENV_SECRET_REF_ID_PATTERN)).max(128).optional(),
  trustedDirs: z2.array(z2.string().min(1).refine((value) => isAbsolutePath(value), "trustedDirs entries must be absolute paths.")).max(64).optional(),
  allowInsecurePath: z2.boolean().optional(),
  allowSymlinkCommand: z2.boolean().optional()
}).strict();
var SecretProviderSchema = z2.discriminatedUnion("source", [
  SecretsEnvProviderSchema,
  SecretsFileProviderSchema,
  SecretsExecProviderSchema
]);
var SecretsConfigSchema = z2.object({
  providers: z2.object({}).catchall(SecretProviderSchema).optional(),
  defaults: z2.object({
    env: z2.string().regex(SECRET_PROVIDER_ALIAS_PATTERN).optional(),
    file: z2.string().regex(SECRET_PROVIDER_ALIAS_PATTERN).optional(),
    exec: z2.string().regex(SECRET_PROVIDER_ALIAS_PATTERN).optional()
  }).strict().optional(),
  resolution: z2.object({
    maxProviderConcurrency: z2.number().int().positive().max(16).optional(),
    maxRefsPerProvider: z2.number().int().positive().max(4096).optional(),
    maxBatchBytes: z2.number().int().positive().max(5 * 1024 * 1024).optional()
  }).strict().optional()
}).strict().optional();
var ModelApiSchema = z2.enum(MODEL_APIS);
var ModelCompatSchema = z2.object({
  supportsStore: z2.boolean().optional(),
  supportsDeveloperRole: z2.boolean().optional(),
  supportsReasoningEffort: z2.boolean().optional(),
  supportsUsageInStreaming: z2.boolean().optional(),
  supportsTools: z2.boolean().optional(),
  supportsStrictMode: z2.boolean().optional(),
  maxTokensField: z2.union([z2.literal("max_completion_tokens"), z2.literal("max_tokens")]).optional(),
  thinkingFormat: z2.union([
    z2.literal("openai"),
    z2.literal("openrouter"),
    z2.literal("zai"),
    z2.literal("qwen"),
    z2.literal("qwen-chat-template")
  ]).optional(),
  requiresToolResultName: z2.boolean().optional(),
  requiresAssistantAfterToolResult: z2.boolean().optional(),
  requiresThinkingAsText: z2.boolean().optional(),
  toolSchemaProfile: z2.string().optional(),
  unsupportedToolSchemaKeywords: z2.array(z2.string().min(1)).optional(),
  nativeWebSearchTool: z2.boolean().optional(),
  toolCallArgumentsEncoding: z2.string().optional(),
  requiresMistralToolIds: z2.boolean().optional(),
  requiresOpenAiAnthropicToolPayload: z2.boolean().optional()
}).strict().optional();
var ModelDefinitionSchema = z2.object({
  id: z2.string().min(1),
  name: z2.string().min(1),
  api: ModelApiSchema.optional(),
  reasoning: z2.boolean().optional(),
  input: z2.array(z2.union([z2.literal("text"), z2.literal("image")])).optional(),
  cost: z2.object({
    input: z2.number().optional(),
    output: z2.number().optional(),
    cacheRead: z2.number().optional(),
    cacheWrite: z2.number().optional()
  }).strict().optional(),
  contextWindow: z2.number().positive().optional(),
  maxTokens: z2.number().positive().optional(),
  headers: z2.record(z2.string(), z2.string()).optional(),
  compat: ModelCompatSchema
}).strict();
var ModelProviderSchema = z2.object({
  baseUrl: z2.string().min(1),
  apiKey: SecretInputSchema.optional().register(sensitive),
  auth: z2.union([
    z2.literal("api-key"),
    z2.literal("aws-sdk"),
    z2.literal("oauth"),
    z2.literal("token")
  ]).optional(),
  api: ModelApiSchema.optional(),
  injectNumCtxForOpenAICompat: z2.boolean().optional(),
  headers: z2.record(z2.string(), SecretInputSchema.register(sensitive)).optional(),
  authHeader: z2.boolean().optional(),
  models: z2.array(ModelDefinitionSchema)
}).strict();
var BedrockDiscoverySchema = z2.object({
  enabled: z2.boolean().optional(),
  region: z2.string().optional(),
  providerFilter: z2.array(z2.string()).optional(),
  refreshInterval: z2.number().int().nonnegative().optional(),
  defaultContextWindow: z2.number().int().positive().optional(),
  defaultMaxTokens: z2.number().int().positive().optional()
}).strict().optional();
var ModelsConfigSchema = z2.object({
  mode: z2.union([z2.literal("merge"), z2.literal("replace")]).optional(),
  providers: z2.record(z2.string(), ModelProviderSchema).optional(),
  bedrockDiscovery: BedrockDiscoverySchema
}).strict().optional();
var GroupChatSchema = z2.object({
  mentionPatterns: z2.array(z2.string()).optional(),
  historyLimit: z2.number().int().positive().optional()
}).strict().optional();
var DmConfigSchema = z2.object({ historyLimit: z2.number().int().min(0).optional() }).strict();
var IdentitySchema = z2.object({
  name: z2.string().optional(),
  theme: z2.string().optional(),
  emoji: z2.string().optional(),
  avatar: z2.string().optional()
}).strict().optional();
var QueueModeSchema = z2.union([
  z2.literal("steer"),
  z2.literal("followup"),
  z2.literal("collect"),
  z2.literal("steer-backlog"),
  z2.literal("steer+backlog"),
  z2.literal("queue"),
  z2.literal("interrupt")
]);
var QueueDropSchema = z2.union([
  z2.literal("old"),
  z2.literal("new"),
  z2.literal("summarize")
]);
var ReplyToModeSchema = z2.union([
  z2.literal("off"),
  z2.literal("first"),
  z2.literal("all")
]);
var TypingModeSchema = z2.union([
  z2.literal("never"),
  z2.literal("instant"),
  z2.literal("thinking"),
  z2.literal("message")
]);
var GroupPolicySchema = z2.enum([
  "open",
  "disabled",
  "allowlist"
]);
var DmPolicySchema = z2.enum([
  "pairing",
  "allowlist",
  "open",
  "disabled"
]);
var BlockStreamingCoalesceSchema = z2.object({
  minChars: z2.number().int().positive().optional(),
  maxChars: z2.number().int().positive().optional(),
  idleMs: z2.number().int().nonnegative().optional()
}).strict();
var ReplyRuntimeConfigSchemaShape = {
  historyLimit: z2.number().int().min(0).optional(),
  dmHistoryLimit: z2.number().int().min(0).optional(),
  dms: z2.record(z2.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z2.number().int().positive().optional(),
  chunkMode: z2.enum(["length", "newline"]).optional(),
  blockStreaming: z2.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  responsePrefix: z2.string().optional(),
  mediaMaxMb: z2.number().positive().optional()
};
var BlockStreamingChunkSchema = z2.object({
  minChars: z2.number().int().positive().optional(),
  maxChars: z2.number().int().positive().optional(),
  breakPreference: z2.union([
    z2.literal("paragraph"),
    z2.literal("newline"),
    z2.literal("sentence")
  ]).optional()
}).strict();
var MarkdownTableModeSchema = z2.enum([
  "off",
  "bullets",
  "code",
  "block"
]);
var MarkdownConfigSchema = z2.object({ tables: MarkdownTableModeSchema.optional() }).strict().optional();
var TtsProviderSchema = z2.string().min(1);
var TtsModeSchema = z2.enum(["final", "all"]);
var TtsAutoSchema = z2.enum([
  "off",
  "always",
  "inbound",
  "tagged"
]);
var TtsProviderConfigSchema = z2.object({ apiKey: SecretInputSchema.optional().register(sensitive) }).catchall(z2.union([
  z2.string(),
  z2.number(),
  z2.boolean(),
  z2.null(),
  z2.array(z2.unknown()),
  z2.record(z2.string(), z2.unknown())
]));
var TtsConfigSchema = z2.object({
  auto: TtsAutoSchema.optional(),
  enabled: z2.boolean().optional(),
  mode: TtsModeSchema.optional(),
  provider: TtsProviderSchema.optional(),
  summaryModel: z2.string().optional(),
  modelOverrides: z2.object({
    enabled: z2.boolean().optional(),
    allowText: z2.boolean().optional(),
    allowProvider: z2.boolean().optional(),
    allowVoice: z2.boolean().optional(),
    allowModelId: z2.boolean().optional(),
    allowVoiceSettings: z2.boolean().optional(),
    allowNormalization: z2.boolean().optional(),
    allowSeed: z2.boolean().optional()
  }).strict().optional(),
  providers: z2.record(z2.string(), TtsProviderConfigSchema).optional(),
  prefsPath: z2.string().optional(),
  maxTextLength: z2.number().int().min(1).optional(),
  timeoutMs: z2.number().int().min(1000).max(120000).optional()
}).strict().optional();
var HumanDelaySchema = z2.object({
  mode: z2.union([
    z2.literal("off"),
    z2.literal("natural"),
    z2.literal("custom")
  ]).optional(),
  minMs: z2.number().int().nonnegative().optional(),
  maxMs: z2.number().int().nonnegative().optional()
}).strict();
var CliBackendWatchdogModeSchema = z2.object({
  noOutputTimeoutMs: z2.number().int().min(1000).optional(),
  noOutputTimeoutRatio: z2.number().min(0.05).max(0.95).optional(),
  minMs: z2.number().int().min(1000).optional(),
  maxMs: z2.number().int().min(1000).optional()
}).strict().optional();
var CliBackendSchema = z2.object({
  command: z2.string(),
  args: z2.array(z2.string()).optional(),
  output: z2.union([
    z2.literal("json"),
    z2.literal("text"),
    z2.literal("jsonl")
  ]).optional(),
  resumeOutput: z2.union([
    z2.literal("json"),
    z2.literal("text"),
    z2.literal("jsonl")
  ]).optional(),
  input: z2.union([z2.literal("arg"), z2.literal("stdin")]).optional(),
  maxPromptArgChars: z2.number().int().positive().optional(),
  env: z2.record(z2.string(), z2.string()).optional(),
  clearEnv: z2.array(z2.string()).optional(),
  modelArg: z2.string().optional(),
  modelAliases: z2.record(z2.string(), z2.string()).optional(),
  sessionArg: z2.string().optional(),
  sessionArgs: z2.array(z2.string()).optional(),
  resumeArgs: z2.array(z2.string()).optional(),
  sessionMode: z2.union([
    z2.literal("always"),
    z2.literal("existing"),
    z2.literal("none")
  ]).optional(),
  sessionIdFields: z2.array(z2.string()).optional(),
  systemPromptArg: z2.string().optional(),
  systemPromptMode: z2.union([z2.literal("append"), z2.literal("replace")]).optional(),
  systemPromptWhen: z2.union([
    z2.literal("first"),
    z2.literal("always"),
    z2.literal("never")
  ]).optional(),
  imageArg: z2.string().optional(),
  imageMode: z2.union([z2.literal("repeat"), z2.literal("list")]).optional(),
  serialize: z2.boolean().optional(),
  reliability: z2.object({ watchdog: z2.object({
    fresh: CliBackendWatchdogModeSchema,
    resume: CliBackendWatchdogModeSchema
  }).strict().optional() }).strict().optional()
}).strict();
var normalizeAllowFrom = (values) => (values ?? []).map((v) => String(v).trim()).filter(Boolean);
var requireOpenAllowFrom = (params) => {
  if (params.policy !== "open")
    return;
  if (normalizeAllowFrom(params.allowFrom).includes("*"))
    return;
  params.ctx.addIssue({
    code: z2.ZodIssueCode.custom,
    path: params.path,
    message: params.message
  });
};
var requireAllowlistAllowFrom = (params) => {
  if (params.policy !== "allowlist")
    return;
  if (normalizeAllowFrom(params.allowFrom).length > 0)
    return;
  params.ctx.addIssue({
    code: z2.ZodIssueCode.custom,
    path: params.path,
    message: params.message
  });
};
var MSTeamsReplyStyleSchema = z2.enum(["thread", "top-level"]);
var RetryConfigSchema = z2.object({
  attempts: z2.number().int().min(1).optional(),
  minDelayMs: z2.number().int().min(0).optional(),
  maxDelayMs: z2.number().int().min(0).optional(),
  jitter: z2.number().min(0).max(1).optional()
}).strict().optional();
var QueueModeBySurfaceSchema = z2.object({
  whatsapp: QueueModeSchema.optional(),
  telegram: QueueModeSchema.optional(),
  discord: QueueModeSchema.optional(),
  irc: QueueModeSchema.optional(),
  slack: QueueModeSchema.optional(),
  mattermost: QueueModeSchema.optional(),
  signal: QueueModeSchema.optional(),
  imessage: QueueModeSchema.optional(),
  msteams: QueueModeSchema.optional(),
  webchat: QueueModeSchema.optional()
}).strict().optional();
var DebounceMsBySurfaceSchema = z2.record(z2.string(), z2.number().int().nonnegative()).optional();
var QueueSchema = z2.object({
  mode: QueueModeSchema.optional(),
  byChannel: QueueModeBySurfaceSchema,
  debounceMs: z2.number().int().nonnegative().optional(),
  debounceMsByChannel: DebounceMsBySurfaceSchema,
  cap: z2.number().int().positive().optional(),
  drop: QueueDropSchema.optional()
}).strict().optional();
var InboundDebounceSchema = z2.object({
  debounceMs: z2.number().int().nonnegative().optional(),
  byChannel: DebounceMsBySurfaceSchema
}).strict().optional();
var TranscribeAudioSchema = z2.object({
  command: z2.array(z2.string()).superRefine((value, ctx) => {
    const executable = value[0];
    if (!isSafeExecutableValue(executable))
      ctx.addIssue({
        code: z2.ZodIssueCode.custom,
        path: [0],
        message: "expected safe executable name or path"
      });
  }),
  timeoutSeconds: z2.number().int().positive().optional()
}).strict().optional();
var HexColorSchema = z2.string().regex(/^#?[0-9a-fA-F]{6}$/, "expected hex color (RRGGBB)");
var ExecutableTokenSchema = z2.string().refine(isSafeExecutableValue, "expected safe executable name or path");
var MediaUnderstandingScopeSchema = createAllowDenyChannelRulesSchema();
var MediaUnderstandingCapabilitiesSchema = z2.array(z2.union([
  z2.literal("image"),
  z2.literal("audio"),
  z2.literal("video")
])).optional();
var MediaUnderstandingAttachmentsSchema = z2.object({
  mode: z2.union([z2.literal("first"), z2.literal("all")]).optional(),
  maxAttachments: z2.number().int().positive().optional(),
  prefer: z2.union([
    z2.literal("first"),
    z2.literal("last"),
    z2.literal("path"),
    z2.literal("url")
  ]).optional()
}).strict().optional();
var DeepgramAudioSchema = z2.object({
  detectLanguage: z2.boolean().optional(),
  punctuate: z2.boolean().optional(),
  smartFormat: z2.boolean().optional()
}).strict().optional();
var ProviderOptionValueSchema = z2.union([
  z2.string(),
  z2.number(),
  z2.boolean()
]);
var ProviderOptionsSchema = z2.record(z2.string(), z2.record(z2.string(), ProviderOptionValueSchema)).optional();
var MediaUnderstandingRuntimeFields = {
  prompt: z2.string().optional(),
  timeoutSeconds: z2.number().int().positive().optional(),
  language: z2.string().optional(),
  providerOptions: ProviderOptionsSchema,
  deepgram: DeepgramAudioSchema,
  baseUrl: z2.string().optional(),
  headers: z2.record(z2.string(), z2.string()).optional()
};
var MediaUnderstandingModelSchema = z2.object({
  provider: z2.string().optional(),
  model: z2.string().optional(),
  capabilities: MediaUnderstandingCapabilitiesSchema,
  type: z2.union([z2.literal("provider"), z2.literal("cli")]).optional(),
  command: z2.string().optional(),
  args: z2.array(z2.string()).optional(),
  maxChars: z2.number().int().positive().optional(),
  maxBytes: z2.number().int().positive().optional(),
  ...MediaUnderstandingRuntimeFields,
  profile: z2.string().optional(),
  preferredProfile: z2.string().optional()
}).strict().optional();
var ToolsMediaUnderstandingSchema = z2.object({
  enabled: z2.boolean().optional(),
  scope: MediaUnderstandingScopeSchema,
  maxBytes: z2.number().int().positive().optional(),
  maxChars: z2.number().int().positive().optional(),
  ...MediaUnderstandingRuntimeFields,
  attachments: MediaUnderstandingAttachmentsSchema,
  models: z2.array(MediaUnderstandingModelSchema).optional(),
  echoTranscript: z2.boolean().optional(),
  echoFormat: z2.string().optional()
}).strict().optional();
var ToolsMediaSchema = z2.object({
  models: z2.array(MediaUnderstandingModelSchema).optional(),
  concurrency: z2.number().int().positive().optional(),
  image: ToolsMediaUnderstandingSchema.optional(),
  audio: ToolsMediaUnderstandingSchema.optional(),
  video: ToolsMediaUnderstandingSchema.optional()
}).strict().optional();
var LinkModelSchema = z2.object({
  type: z2.literal("cli").optional(),
  command: z2.string().min(1),
  args: z2.array(z2.string()).optional(),
  timeoutSeconds: z2.number().int().positive().optional()
}).strict();
var ToolsLinksSchema = z2.object({
  enabled: z2.boolean().optional(),
  scope: MediaUnderstandingScopeSchema,
  maxLinks: z2.number().int().positive().optional(),
  timeoutSeconds: z2.number().int().positive().optional(),
  models: z2.array(LinkModelSchema).optional()
}).strict().optional();
var NativeCommandsSettingSchema = z2.union([z2.boolean(), z2.literal("auto")]);
var ProviderCommandsSchema = z2.object({
  native: NativeCommandsSettingSchema.optional(),
  nativeSkills: NativeCommandsSettingSchema.optional()
}).strict().optional();

// dist/parse-duration-F8fHfuom.js
var DURATION_MULTIPLIERS = {
  ms: 1,
  s: 1000,
  m: 60000,
  h: 3600000,
  d: 86400000
};
function parseDurationMs(raw, opts) {
  const trimmed = String(raw ?? "").trim().toLowerCase();
  if (!trimmed)
    throw new Error("invalid duration (empty)");
  const single = /^(\d+(?:\.\d+)?)(ms|s|m|h|d)?$/.exec(trimmed);
  if (single) {
    const value = Number(single[1]);
    if (!Number.isFinite(value) || value < 0)
      throw new Error(`invalid duration: ${raw}`);
    const unit = single[2] ?? opts?.defaultUnit ?? "ms";
    const ms2 = Math.round(value * DURATION_MULTIPLIERS[unit]);
    if (!Number.isFinite(ms2))
      throw new Error(`invalid duration: ${raw}`);
    return ms2;
  }
  let totalMs = 0;
  let consumed = 0;
  for (const match of trimmed.matchAll(/(\d+(?:\.\d+)?)(ms|s|m|h|d)/g)) {
    const [full, valueRaw, unitRaw] = match;
    const index = match.index ?? -1;
    if (!full || !valueRaw || !unitRaw || index < 0)
      throw new Error(`invalid duration: ${raw}`);
    if (index !== consumed)
      throw new Error(`invalid duration: ${raw}`);
    const value = Number(valueRaw);
    if (!Number.isFinite(value) || value < 0)
      throw new Error(`invalid duration: ${raw}`);
    const multiplier = DURATION_MULTIPLIERS[unitRaw];
    if (!multiplier)
      throw new Error(`invalid duration: ${raw}`);
    totalMs += value * multiplier;
    consumed += full.length;
  }
  if (consumed !== trimmed.length || consumed === 0)
    throw new Error(`invalid duration: ${raw}`);
  const ms = Math.round(totalMs);
  if (!Number.isFinite(ms))
    throw new Error(`invalid duration: ${raw}`);
  return ms;
}

// dist/network-mode-Dm6Ar_5D.js
function normalizeNetworkMode(network) {
  return network?.trim().toLowerCase() || undefined;
}
function getBlockedNetworkModeReason(params) {
  const normalized = normalizeNetworkMode(params.network);
  if (!normalized)
    return null;
  if (normalized === "host")
    return "host";
  if (normalized.startsWith("container:") && params.allowContainerNamespaceJoin !== true)
    return "container_namespace_join";
  return null;
}

// dist/zod-schema.agent-runtime-CU_Pv2Jd.js
import { z as z3 } from "zod";
var AgentModelSchema = z3.union([z3.string(), z3.object({
  primary: z3.string().optional(),
  fallbacks: z3.array(z3.string()).optional()
}).strict()]);
var HeartbeatSchema = z3.object({
  every: z3.string().optional(),
  activeHours: z3.object({
    start: z3.string().optional(),
    end: z3.string().optional(),
    timezone: z3.string().optional()
  }).strict().optional(),
  model: z3.string().optional(),
  session: z3.string().optional(),
  includeReasoning: z3.boolean().optional(),
  target: z3.string().optional(),
  directPolicy: z3.union([z3.literal("allow"), z3.literal("block")]).optional(),
  to: z3.string().optional(),
  accountId: z3.string().optional(),
  prompt: z3.string().optional(),
  ackMaxChars: z3.number().int().nonnegative().optional(),
  suppressToolErrorWarnings: z3.boolean().optional(),
  lightContext: z3.boolean().optional(),
  isolatedSession: z3.boolean().optional()
}).strict().superRefine((val, ctx) => {
  if (!val.every)
    return;
  try {
    parseDurationMs(val.every, { defaultUnit: "m" });
  } catch {
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["every"],
      message: "invalid duration (use ms, s, m, h)"
    });
  }
  const active = val.activeHours;
  if (!active)
    return;
  const timePattern = /^([01]\d|2[0-3]|24):([0-5]\d)$/;
  const validateTime = (raw, opts, path) => {
    if (!raw)
      return;
    if (!timePattern.test(raw)) {
      ctx.addIssue({
        code: z3.ZodIssueCode.custom,
        path: ["activeHours", path],
        message: 'invalid time (use "HH:MM" 24h format)'
      });
      return;
    }
    const [hourStr, minuteStr] = raw.split(":");
    const hour = Number(hourStr);
    const minute = Number(minuteStr);
    if (hour === 24 && minute !== 0) {
      ctx.addIssue({
        code: z3.ZodIssueCode.custom,
        path: ["activeHours", path],
        message: "invalid time (24:00 is the only allowed 24:xx value)"
      });
      return;
    }
    if (hour === 24 && !opts.allow24)
      ctx.addIssue({
        code: z3.ZodIssueCode.custom,
        path: ["activeHours", path],
        message: "invalid time (start cannot be 24:00)"
      });
  };
  validateTime(active.start, { allow24: false }, "start");
  validateTime(active.end, { allow24: true }, "end");
}).optional();
var SandboxDockerSchema = z3.object({
  image: z3.string().optional(),
  containerPrefix: z3.string().optional(),
  workdir: z3.string().optional(),
  readOnlyRoot: z3.boolean().optional(),
  tmpfs: z3.array(z3.string()).optional(),
  network: z3.string().optional(),
  user: z3.string().optional(),
  capDrop: z3.array(z3.string()).optional(),
  env: z3.record(z3.string(), z3.string()).optional(),
  setupCommand: z3.union([z3.string(), z3.array(z3.string())]).transform((value) => Array.isArray(value) ? value.join(`
`) : value).optional(),
  pidsLimit: z3.number().int().positive().optional(),
  memory: z3.union([z3.string(), z3.number()]).optional(),
  memorySwap: z3.union([z3.string(), z3.number()]).optional(),
  cpus: z3.number().positive().optional(),
  ulimits: z3.record(z3.string(), z3.union([
    z3.string(),
    z3.number(),
    z3.object({
      soft: z3.number().int().nonnegative().optional(),
      hard: z3.number().int().nonnegative().optional()
    }).strict()
  ])).optional(),
  seccompProfile: z3.string().optional(),
  apparmorProfile: z3.string().optional(),
  dns: z3.array(z3.string()).optional(),
  extraHosts: z3.array(z3.string()).optional(),
  binds: z3.array(z3.string()).optional(),
  dangerouslyAllowReservedContainerTargets: z3.boolean().optional(),
  dangerouslyAllowExternalBindSources: z3.boolean().optional(),
  dangerouslyAllowContainerNamespaceJoin: z3.boolean().optional()
}).strict().superRefine((data, ctx) => {
  if (data.binds)
    for (let i = 0;i < data.binds.length; i += 1) {
      const bind = data.binds[i]?.trim() ?? "";
      if (!bind) {
        ctx.addIssue({
          code: z3.ZodIssueCode.custom,
          path: ["binds", i],
          message: "Sandbox security: bind mount entry must be a non-empty string."
        });
        continue;
      }
      const firstColon = bind.indexOf(":");
      const source = (firstColon <= 0 ? bind : bind.slice(0, firstColon)).trim();
      if (!source.startsWith("/"))
        ctx.addIssue({
          code: z3.ZodIssueCode.custom,
          path: ["binds", i],
          message: `Sandbox security: bind mount "${bind}" uses a non-absolute source path "${source}". Only absolute POSIX paths are supported for sandbox binds.`
        });
    }
  const blockedNetworkReason = getBlockedNetworkModeReason({
    network: data.network,
    allowContainerNamespaceJoin: data.dangerouslyAllowContainerNamespaceJoin === true
  });
  if (blockedNetworkReason === "host")
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["network"],
      message: 'Sandbox security: network mode "host" is blocked. Use "bridge" or "none" instead.'
    });
  if (blockedNetworkReason === "container_namespace_join")
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["network"],
      message: 'Sandbox security: network mode "container:*" is blocked by default. Use a custom bridge network, or set dangerouslyAllowContainerNamespaceJoin=true only when you fully trust this runtime.'
    });
  if (data.seccompProfile?.trim().toLowerCase() === "unconfined")
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["seccompProfile"],
      message: 'Sandbox security: seccomp profile "unconfined" is blocked. Use a custom seccomp profile file or omit this setting.'
    });
  if (data.apparmorProfile?.trim().toLowerCase() === "unconfined")
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["apparmorProfile"],
      message: 'Sandbox security: apparmor profile "unconfined" is blocked. Use a named AppArmor profile or omit this setting.'
    });
}).optional();
var SandboxBrowserSchema = z3.object({
  enabled: z3.boolean().optional(),
  image: z3.string().optional(),
  containerPrefix: z3.string().optional(),
  network: z3.string().optional(),
  cdpPort: z3.number().int().positive().optional(),
  cdpSourceRange: z3.string().optional(),
  vncPort: z3.number().int().positive().optional(),
  noVncPort: z3.number().int().positive().optional(),
  headless: z3.boolean().optional(),
  enableNoVnc: z3.boolean().optional(),
  allowHostControl: z3.boolean().optional(),
  autoStart: z3.boolean().optional(),
  autoStartTimeoutMs: z3.number().int().positive().optional(),
  binds: z3.array(z3.string()).optional()
}).superRefine((data, ctx) => {
  if (data.network?.trim().toLowerCase() === "host")
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["network"],
      message: 'Sandbox security: browser network mode "host" is blocked. Use "bridge" or a custom bridge network instead.'
    });
}).strict().optional();
var SandboxPruneSchema = z3.object({
  idleHours: z3.number().int().nonnegative().optional(),
  maxAgeDays: z3.number().int().nonnegative().optional()
}).strict().optional();
var ToolPolicySchema = z3.object({
  allow: z3.array(z3.string()).optional(),
  alsoAllow: z3.array(z3.string()).optional(),
  deny: z3.array(z3.string()).optional()
}).strict().superRefine((value, ctx) => {
  if (value.allow && value.allow.length > 0 && value.alsoAllow && value.alsoAllow.length > 0)
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      message: "tools policy cannot set both allow and alsoAllow in the same scope (merge alsoAllow into allow, or remove allow and use profile + alsoAllow)"
    });
}).optional();
var TrimmedOptionalConfigStringSchema = z3.preprocess((value) => {
  if (typeof value !== "string")
    return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}, z3.string().optional());
var CodexAllowedDomainsSchema = z3.array(z3.string()).transform((values) => {
  const deduped = [...new Set(values.map((value) => value.trim()).filter((value) => value.length > 0))];
  return deduped.length > 0 ? deduped : undefined;
}).optional();
var CodexUserLocationSchema = z3.object({
  country: TrimmedOptionalConfigStringSchema,
  region: TrimmedOptionalConfigStringSchema,
  city: TrimmedOptionalConfigStringSchema,
  timezone: TrimmedOptionalConfigStringSchema
}).strict().transform((value) => {
  return value.country || value.region || value.city || value.timezone ? value : undefined;
}).optional();
var ToolsWebSearchSchema = z3.object({
  enabled: z3.boolean().optional(),
  provider: z3.string().optional(),
  maxResults: z3.number().int().positive().optional(),
  timeoutSeconds: z3.number().int().positive().optional(),
  cacheTtlMinutes: z3.number().nonnegative().optional(),
  apiKey: SecretInputSchema.optional().register(sensitive),
  openaiCodex: z3.object({
    enabled: z3.boolean().optional(),
    mode: z3.union([z3.literal("cached"), z3.literal("live")]).optional(),
    allowedDomains: CodexAllowedDomainsSchema,
    contextSize: z3.union([
      z3.literal("low"),
      z3.literal("medium"),
      z3.literal("high")
    ]).optional(),
    userLocation: CodexUserLocationSchema
  }).strict().optional()
}).strict().optional();
var ToolsWebFetchSchema = z3.object({
  enabled: z3.boolean().optional(),
  provider: z3.string().optional(),
  maxChars: z3.number().int().positive().optional(),
  maxCharsCap: z3.number().int().positive().optional(),
  maxResponseBytes: z3.number().int().positive().optional(),
  timeoutSeconds: z3.number().int().positive().optional(),
  cacheTtlMinutes: z3.number().nonnegative().optional(),
  maxRedirects: z3.number().int().nonnegative().optional(),
  userAgent: z3.string().optional(),
  readability: z3.boolean().optional(),
  firecrawl: z3.object({
    enabled: z3.boolean().optional(),
    apiKey: SecretInputSchema.optional().register(sensitive),
    baseUrl: z3.string().optional(),
    onlyMainContent: z3.boolean().optional(),
    maxAgeMs: z3.number().int().nonnegative().optional(),
    timeoutSeconds: z3.number().int().positive().optional()
  }).strict().optional()
}).strict().optional();
var ToolsWebXSearchSchema = z3.object({
  enabled: z3.boolean().optional(),
  model: z3.string().optional(),
  inlineCitations: z3.boolean().optional(),
  maxTurns: z3.number().int().optional(),
  timeoutSeconds: z3.number().int().positive().optional(),
  cacheTtlMinutes: z3.number().nonnegative().optional()
}).strict().optional();
var ToolsWebSchema = z3.object({
  search: ToolsWebSearchSchema,
  fetch: ToolsWebFetchSchema,
  x_search: ToolsWebXSearchSchema
}).strict().optional();
var ToolProfileSchema = z3.union([
  z3.literal("minimal"),
  z3.literal("coding"),
  z3.literal("messaging"),
  z3.literal("full")
]).optional();
function addAllowAlsoAllowConflictIssue(value, ctx, message) {
  if (value.allow && value.allow.length > 0 && value.alsoAllow && value.alsoAllow.length > 0)
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      message
    });
}
var ToolPolicyWithProfileSchema = z3.object({
  allow: z3.array(z3.string()).optional(),
  alsoAllow: z3.array(z3.string()).optional(),
  deny: z3.array(z3.string()).optional(),
  profile: ToolProfileSchema
}).strict().superRefine((value, ctx) => {
  addAllowAlsoAllowConflictIssue(value, ctx, "tools.byProvider policy cannot set both allow and alsoAllow in the same scope (merge alsoAllow into allow, or remove allow and use profile + alsoAllow)");
});
var ElevatedAllowFromSchema = z3.record(z3.string(), z3.array(z3.union([z3.string(), z3.number()]))).optional();
var ToolExecApplyPatchSchema = z3.object({
  enabled: z3.boolean().optional(),
  workspaceOnly: z3.boolean().optional(),
  allowModels: z3.array(z3.string()).optional()
}).strict().optional();
var ToolExecSafeBinProfileSchema = z3.object({
  minPositional: z3.number().int().nonnegative().optional(),
  maxPositional: z3.number().int().nonnegative().optional(),
  allowedValueFlags: z3.array(z3.string()).optional(),
  deniedFlags: z3.array(z3.string()).optional()
}).strict();
var ToolExecBaseShape = {
  host: z3.enum([
    "auto",
    "sandbox",
    "gateway",
    "node"
  ]).optional(),
  security: z3.enum([
    "deny",
    "allowlist",
    "full"
  ]).optional(),
  ask: z3.enum([
    "off",
    "on-miss",
    "always"
  ]).optional(),
  node: z3.string().optional(),
  pathPrepend: z3.array(z3.string()).optional(),
  safeBins: z3.array(z3.string()).optional(),
  strictInlineEval: z3.boolean().optional(),
  safeBinTrustedDirs: z3.array(z3.string()).optional(),
  safeBinProfiles: z3.record(z3.string(), ToolExecSafeBinProfileSchema).optional(),
  backgroundMs: z3.number().int().positive().optional(),
  timeoutSec: z3.number().int().positive().optional(),
  cleanupMs: z3.number().int().positive().optional(),
  notifyOnExit: z3.boolean().optional(),
  notifyOnExitEmptySuccess: z3.boolean().optional(),
  applyPatch: ToolExecApplyPatchSchema
};
var AgentToolExecSchema = z3.object({
  ...ToolExecBaseShape,
  approvalRunningNoticeMs: z3.number().int().nonnegative().optional()
}).strict().optional();
var ToolExecSchema = z3.object(ToolExecBaseShape).strict().optional();
var ToolFsSchema = z3.object({ workspaceOnly: z3.boolean().optional() }).strict().optional();
var ToolLoopDetectionDetectorSchema = z3.object({
  genericRepeat: z3.boolean().optional(),
  knownPollNoProgress: z3.boolean().optional(),
  pingPong: z3.boolean().optional()
}).strict().optional();
var ToolLoopDetectionSchema = z3.object({
  enabled: z3.boolean().optional(),
  historySize: z3.number().int().positive().optional(),
  warningThreshold: z3.number().int().positive().optional(),
  criticalThreshold: z3.number().int().positive().optional(),
  globalCircuitBreakerThreshold: z3.number().int().positive().optional(),
  detectors: ToolLoopDetectionDetectorSchema
}).strict().superRefine((value, ctx) => {
  if (value.warningThreshold !== undefined && value.criticalThreshold !== undefined && value.warningThreshold >= value.criticalThreshold)
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["criticalThreshold"],
      message: "tools.loopDetection.warningThreshold must be lower than criticalThreshold."
    });
  if (value.criticalThreshold !== undefined && value.globalCircuitBreakerThreshold !== undefined && value.criticalThreshold >= value.globalCircuitBreakerThreshold)
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["globalCircuitBreakerThreshold"],
      message: "tools.loopDetection.criticalThreshold must be lower than globalCircuitBreakerThreshold."
    });
}).optional();
var SandboxSshSchema = z3.object({
  target: z3.string().min(1).optional(),
  command: z3.string().min(1).optional(),
  workspaceRoot: z3.string().min(1).optional(),
  strictHostKeyChecking: z3.boolean().optional(),
  updateHostKeys: z3.boolean().optional(),
  identityFile: z3.string().min(1).optional(),
  certificateFile: z3.string().min(1).optional(),
  knownHostsFile: z3.string().min(1).optional(),
  identityData: SecretInputSchema.optional().register(sensitive),
  certificateData: SecretInputSchema.optional().register(sensitive),
  knownHostsData: SecretInputSchema.optional().register(sensitive)
}).strict().optional();
var AgentSandboxSchema = z3.object({
  mode: z3.union([
    z3.literal("off"),
    z3.literal("non-main"),
    z3.literal("all")
  ]).optional(),
  backend: z3.string().min(1).optional(),
  workspaceAccess: z3.union([
    z3.literal("none"),
    z3.literal("ro"),
    z3.literal("rw")
  ]).optional(),
  sessionToolsVisibility: z3.union([z3.literal("spawned"), z3.literal("all")]).optional(),
  scope: z3.union([
    z3.literal("session"),
    z3.literal("agent"),
    z3.literal("shared")
  ]).optional(),
  perSession: z3.boolean().optional(),
  workspaceRoot: z3.string().optional(),
  docker: SandboxDockerSchema,
  ssh: SandboxSshSchema,
  browser: SandboxBrowserSchema,
  prune: SandboxPruneSchema
}).strict().superRefine((data, ctx) => {
  if (getBlockedNetworkModeReason({
    network: data.browser?.network,
    allowContainerNamespaceJoin: data.docker?.dangerouslyAllowContainerNamespaceJoin === true
  }) === "container_namespace_join")
    ctx.addIssue({
      code: z3.ZodIssueCode.custom,
      path: ["browser", "network"],
      message: 'Sandbox security: browser network mode "container:*" is blocked by default. Set sandbox.docker.dangerouslyAllowContainerNamespaceJoin=true only when you fully trust this runtime.'
    });
}).optional();
var CommonToolPolicyFields = {
  profile: ToolProfileSchema,
  allow: z3.array(z3.string()).optional(),
  alsoAllow: z3.array(z3.string()).optional(),
  deny: z3.array(z3.string()).optional(),
  byProvider: z3.record(z3.string(), ToolPolicyWithProfileSchema).optional()
};
var AgentToolsSchema = z3.object({
  ...CommonToolPolicyFields,
  elevated: z3.object({
    enabled: z3.boolean().optional(),
    allowFrom: ElevatedAllowFromSchema
  }).strict().optional(),
  exec: AgentToolExecSchema,
  fs: ToolFsSchema,
  loopDetection: ToolLoopDetectionSchema,
  sandbox: z3.object({ tools: ToolPolicySchema }).strict().optional()
}).strict().superRefine((value, ctx) => {
  addAllowAlsoAllowConflictIssue(value, ctx, "agent tools cannot set both allow and alsoAllow in the same scope (merge alsoAllow into allow, or remove allow and use profile + alsoAllow)");
}).optional();
var MemorySearchSchema = z3.object({
  enabled: z3.boolean().optional(),
  sources: z3.array(z3.union([z3.literal("memory"), z3.literal("sessions")])).optional(),
  extraPaths: z3.array(z3.string()).optional(),
  qmd: z3.object({ extraCollections: z3.array(z3.object({
    path: z3.string(),
    name: z3.string().optional(),
    pattern: z3.string().optional()
  }).strict()).optional() }).strict().optional(),
  multimodal: z3.object({
    enabled: z3.boolean().optional(),
    modalities: z3.array(z3.union([
      z3.literal("image"),
      z3.literal("audio"),
      z3.literal("all")
    ])).optional(),
    maxFileBytes: z3.number().int().positive().optional()
  }).strict().optional(),
  experimental: z3.object({ sessionMemory: z3.boolean().optional() }).strict().optional(),
  provider: z3.string().optional(),
  remote: z3.object({
    baseUrl: z3.string().optional(),
    apiKey: SecretInputSchema.optional().register(sensitive),
    headers: z3.record(z3.string(), z3.string()).optional(),
    batch: z3.object({
      enabled: z3.boolean().optional(),
      wait: z3.boolean().optional(),
      concurrency: z3.number().int().positive().optional(),
      pollIntervalMs: z3.number().int().nonnegative().optional(),
      timeoutMinutes: z3.number().int().positive().optional()
    }).strict().optional()
  }).strict().optional(),
  fallback: z3.string().optional(),
  model: z3.string().optional(),
  outputDimensionality: z3.number().int().positive().optional(),
  local: z3.object({
    modelPath: z3.string().optional(),
    modelCacheDir: z3.string().optional()
  }).strict().optional(),
  store: z3.object({
    driver: z3.literal("sqlite").optional(),
    path: z3.string().optional(),
    fts: z3.object({ tokenizer: z3.union([z3.literal("unicode61"), z3.literal("trigram")]).optional() }).strict().optional(),
    vector: z3.object({
      enabled: z3.boolean().optional(),
      extensionPath: z3.string().optional()
    }).strict().optional()
  }).strict().optional(),
  chunking: z3.object({
    tokens: z3.number().int().positive().optional(),
    overlap: z3.number().int().nonnegative().optional()
  }).strict().optional(),
  sync: z3.object({
    onSessionStart: z3.boolean().optional(),
    onSearch: z3.boolean().optional(),
    watch: z3.boolean().optional(),
    watchDebounceMs: z3.number().int().nonnegative().optional(),
    intervalMinutes: z3.number().int().nonnegative().optional(),
    sessions: z3.object({
      deltaBytes: z3.number().int().nonnegative().optional(),
      deltaMessages: z3.number().int().nonnegative().optional(),
      postCompactionForce: z3.boolean().optional()
    }).strict().optional()
  }).strict().optional(),
  query: z3.object({
    maxResults: z3.number().int().positive().optional(),
    minScore: z3.number().min(0).max(1).optional(),
    hybrid: z3.object({
      enabled: z3.boolean().optional(),
      vectorWeight: z3.number().min(0).max(1).optional(),
      textWeight: z3.number().min(0).max(1).optional(),
      candidateMultiplier: z3.number().int().positive().optional(),
      mmr: z3.object({
        enabled: z3.boolean().optional(),
        lambda: z3.number().min(0).max(1).optional()
      }).strict().optional(),
      temporalDecay: z3.object({
        enabled: z3.boolean().optional(),
        halfLifeDays: z3.number().int().positive().optional()
      }).strict().optional()
    }).strict().optional()
  }).strict().optional(),
  cache: z3.object({
    enabled: z3.boolean().optional(),
    maxEntries: z3.number().int().positive().optional()
  }).strict().optional()
}).strict().optional();
var AgentRuntimeAcpSchema = z3.object({
  agent: z3.string().optional(),
  backend: z3.string().optional(),
  mode: z3.enum(["persistent", "oneshot"]).optional(),
  cwd: z3.string().optional()
}).strict().optional();
var AgentRuntimeSchema = z3.union([z3.object({ type: z3.literal("embedded") }).strict(), z3.object({
  type: z3.literal("acp"),
  acp: AgentRuntimeAcpSchema
}).strict()]).optional();
var AgentEntrySchema = z3.object({
  id: z3.string(),
  default: z3.boolean().optional(),
  name: z3.string().optional(),
  workspace: z3.string().optional(),
  agentDir: z3.string().optional(),
  model: AgentModelSchema.optional(),
  thinkingDefault: z3.enum([
    "off",
    "minimal",
    "low",
    "medium",
    "high",
    "xhigh",
    "adaptive"
  ]).optional(),
  reasoningDefault: z3.enum([
    "on",
    "off",
    "stream"
  ]).optional(),
  fastModeDefault: z3.boolean().optional(),
  skills: z3.array(z3.string()).optional(),
  memorySearch: MemorySearchSchema,
  humanDelay: HumanDelaySchema.optional(),
  heartbeat: HeartbeatSchema,
  identity: IdentitySchema,
  groupChat: GroupChatSchema,
  subagents: z3.object({
    allowAgents: z3.array(z3.string()).optional(),
    model: z3.union([z3.string(), z3.object({
      primary: z3.string().optional(),
      fallbacks: z3.array(z3.string()).optional()
    }).strict()]).optional(),
    thinking: z3.string().optional(),
    requireAgentId: z3.boolean().optional()
  }).strict().optional(),
  sandbox: AgentSandboxSchema,
  params: z3.record(z3.string(), z3.unknown()).optional(),
  tools: AgentToolsSchema,
  runtime: AgentRuntimeSchema
}).strict();
var ToolsSchema = z3.object({
  ...CommonToolPolicyFields,
  web: ToolsWebSchema,
  media: ToolsMediaSchema,
  links: ToolsLinksSchema,
  sessions: z3.object({ visibility: z3.enum([
    "self",
    "tree",
    "agent",
    "all"
  ]).optional() }).strict().optional(),
  loopDetection: ToolLoopDetectionSchema,
  message: z3.object({
    allowCrossContextSend: z3.boolean().optional(),
    crossContext: z3.object({
      allowWithinProvider: z3.boolean().optional(),
      allowAcrossProviders: z3.boolean().optional(),
      marker: z3.object({
        enabled: z3.boolean().optional(),
        prefix: z3.string().optional(),
        suffix: z3.string().optional()
      }).strict().optional()
    }).strict().optional(),
    broadcast: z3.object({ enabled: z3.boolean().optional() }).strict().optional()
  }).strict().optional(),
  agentToAgent: z3.object({
    enabled: z3.boolean().optional(),
    allow: z3.array(z3.string()).optional()
  }).strict().optional(),
  elevated: z3.object({
    enabled: z3.boolean().optional(),
    allowFrom: ElevatedAllowFromSchema
  }).strict().optional(),
  exec: ToolExecSchema,
  fs: ToolFsSchema,
  subagents: z3.object({ tools: ToolPolicySchema }).strict().optional(),
  sandbox: z3.object({ tools: ToolPolicySchema }).strict().optional(),
  sessions_spawn: z3.object({ attachments: z3.object({
    enabled: z3.boolean().optional(),
    maxTotalBytes: z3.number().optional(),
    maxFiles: z3.number().optional(),
    maxFileBytes: z3.number().optional(),
    retainOnSessionKeep: z3.boolean().optional()
  }).strict().optional() }).strict().optional()
}).strict().superRefine((value, ctx) => {
  addAllowAlsoAllowConflictIssue(value, ctx, "tools cannot set both allow and alsoAllow in the same scope (merge alsoAllow into allow, or remove allow and use profile + alsoAllow)");
}).optional();

// dist/scp-host-CBy_0u0O.js
var SSH_TOKEN = /^[A-Za-z0-9._-]+$/;
var BRACKETED_IPV6 = /^\[[0-9A-Fa-f:.%]+\]$/;
var WHITESPACE = /\s/;
var SCP_REMOTE_PATH_UNSAFE_CHARS = new Set([
  "\\",
  "'",
  '"',
  "`",
  "$",
  ";",
  "|",
  "&",
  "<",
  ">"
]);
function hasControlOrWhitespace(value) {
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code <= 31 || code === 127 || WHITESPACE.test(char))
      return true;
  }
  return false;
}
function normalizeScpRemoteHost(value) {
  if (typeof value !== "string")
    return;
  const trimmed = value.trim();
  if (!trimmed)
    return;
  if (hasControlOrWhitespace(trimmed))
    return;
  if (trimmed.startsWith("-") || trimmed.includes("/") || trimmed.includes("\\"))
    return;
  const firstAt = trimmed.indexOf("@");
  const lastAt = trimmed.lastIndexOf("@");
  let user;
  let host = trimmed;
  if (firstAt !== -1) {
    if (firstAt !== lastAt || firstAt === 0 || firstAt === trimmed.length - 1)
      return;
    user = trimmed.slice(0, firstAt);
    host = trimmed.slice(firstAt + 1);
    if (!SSH_TOKEN.test(user))
      return;
  }
  if (!host || host.startsWith("-") || host.includes("@"))
    return;
  if (host.includes(":") && !BRACKETED_IPV6.test(host))
    return;
  if (!SSH_TOKEN.test(host) && !BRACKETED_IPV6.test(host))
    return;
  return user ? `${user}@${host}` : host;
}
function isSafeScpRemoteHost(value) {
  return normalizeScpRemoteHost(value) !== undefined;
}

// dist/telegram-custom-commands-BqZlb_xX.js
var TELEGRAM_COMMAND_NAME_PATTERN = /^[a-z0-9_]{1,32}$/;
function normalizeTelegramCommandName(value) {
  const trimmed = value.trim();
  if (!trimmed)
    return "";
  return (trimmed.startsWith("/") ? trimmed.slice(1) : trimmed).trim().toLowerCase().replace(/-/g, "_");
}
function normalizeTelegramCommandDescription(value) {
  return value.trim();
}
function resolveTelegramCustomCommands(params) {
  const entries = Array.isArray(params.commands) ? params.commands : [];
  const reserved = params.reservedCommands ?? /* @__PURE__ */ new Set;
  const checkReserved = params.checkReserved !== false;
  const checkDuplicates = params.checkDuplicates !== false;
  const seen = /* @__PURE__ */ new Set;
  const resolved = [];
  const issues = [];
  for (let index = 0;index < entries.length; index += 1) {
    const entry = entries[index];
    const normalized = normalizeTelegramCommandName(String(entry?.command ?? ""));
    if (!normalized) {
      issues.push({
        index,
        field: "command",
        message: "Telegram custom command is missing a command name."
      });
      continue;
    }
    if (!TELEGRAM_COMMAND_NAME_PATTERN.test(normalized)) {
      issues.push({
        index,
        field: "command",
        message: `Telegram custom command "/${normalized}" is invalid (use a-z, 0-9, underscore; max 32 chars).`
      });
      continue;
    }
    if (checkReserved && reserved.has(normalized)) {
      issues.push({
        index,
        field: "command",
        message: `Telegram custom command "/${normalized}" conflicts with a native command.`
      });
      continue;
    }
    if (checkDuplicates && seen.has(normalized)) {
      issues.push({
        index,
        field: "command",
        message: `Telegram custom command "/${normalized}" is duplicated.`
      });
      continue;
    }
    const description = normalizeTelegramCommandDescription(String(entry?.description ?? ""));
    if (!description) {
      issues.push({
        index,
        field: "description",
        message: `Telegram custom command "/${normalized}" is missing a description.`
      });
      continue;
    }
    if (checkDuplicates)
      seen.add(normalized);
    resolved.push({
      command: normalized,
      description
    });
  }
  return {
    commands: resolved,
    issues
  };
}

// node:path
function assertPath(path) {
  if (typeof path !== "string")
    throw TypeError("Path must be a string. Received " + JSON.stringify(path));
}
function normalizeStringPosix(path, allowAboveRoot) {
  var res = "", lastSegmentLength = 0, lastSlash = -1, dots = 0, code;
  for (var i = 0;i <= path.length; ++i) {
    if (i < path.length)
      code = path.charCodeAt(i);
    else if (code === 47)
      break;
    else
      code = 47;
    if (code === 47) {
      if (lastSlash === i - 1 || dots === 1)
        ;
      else if (lastSlash !== i - 1 && dots === 2) {
        if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
          if (res.length > 2) {
            var lastSlashIndex = res.lastIndexOf("/");
            if (lastSlashIndex !== res.length - 1) {
              if (lastSlashIndex === -1)
                res = "", lastSegmentLength = 0;
              else
                res = res.slice(0, lastSlashIndex), lastSegmentLength = res.length - 1 - res.lastIndexOf("/");
              lastSlash = i, dots = 0;
              continue;
            }
          } else if (res.length === 2 || res.length === 1) {
            res = "", lastSegmentLength = 0, lastSlash = i, dots = 0;
            continue;
          }
        }
        if (allowAboveRoot) {
          if (res.length > 0)
            res += "/..";
          else
            res = "..";
          lastSegmentLength = 2;
        }
      } else {
        if (res.length > 0)
          res += "/" + path.slice(lastSlash + 1, i);
        else
          res = path.slice(lastSlash + 1, i);
        lastSegmentLength = i - lastSlash - 1;
      }
      lastSlash = i, dots = 0;
    } else if (code === 46 && dots !== -1)
      ++dots;
    else
      dots = -1;
  }
  return res;
}
function _format(sep, pathObject) {
  var dir = pathObject.dir || pathObject.root, base = pathObject.base || (pathObject.name || "") + (pathObject.ext || "");
  if (!dir)
    return base;
  if (dir === pathObject.root)
    return dir + base;
  return dir + sep + base;
}
function resolve() {
  var resolvedPath = "", resolvedAbsolute = false, cwd;
  for (var i = arguments.length - 1;i >= -1 && !resolvedAbsolute; i--) {
    var path;
    if (i >= 0)
      path = arguments[i];
    else {
      if (cwd === undefined)
        cwd = process.cwd();
      path = cwd;
    }
    if (assertPath(path), path.length === 0)
      continue;
    resolvedPath = path + "/" + resolvedPath, resolvedAbsolute = path.charCodeAt(0) === 47;
  }
  if (resolvedPath = normalizeStringPosix(resolvedPath, !resolvedAbsolute), resolvedAbsolute)
    if (resolvedPath.length > 0)
      return "/" + resolvedPath;
    else
      return "/";
  else if (resolvedPath.length > 0)
    return resolvedPath;
  else
    return ".";
}
function normalize(path) {
  if (assertPath(path), path.length === 0)
    return ".";
  var isAbsolute = path.charCodeAt(0) === 47, trailingSeparator = path.charCodeAt(path.length - 1) === 47;
  if (path = normalizeStringPosix(path, !isAbsolute), path.length === 0 && !isAbsolute)
    path = ".";
  if (path.length > 0 && trailingSeparator)
    path += "/";
  if (isAbsolute)
    return "/" + path;
  return path;
}
function isAbsolute(path) {
  return assertPath(path), path.length > 0 && path.charCodeAt(0) === 47;
}
function join() {
  if (arguments.length === 0)
    return ".";
  var joined;
  for (var i = 0;i < arguments.length; ++i) {
    var arg = arguments[i];
    if (assertPath(arg), arg.length > 0)
      if (joined === undefined)
        joined = arg;
      else
        joined += "/" + arg;
  }
  if (joined === undefined)
    return ".";
  return normalize(joined);
}
function relative(from, to) {
  if (assertPath(from), assertPath(to), from === to)
    return "";
  if (from = resolve(from), to = resolve(to), from === to)
    return "";
  var fromStart = 1;
  for (;fromStart < from.length; ++fromStart)
    if (from.charCodeAt(fromStart) !== 47)
      break;
  var fromEnd = from.length, fromLen = fromEnd - fromStart, toStart = 1;
  for (;toStart < to.length; ++toStart)
    if (to.charCodeAt(toStart) !== 47)
      break;
  var toEnd = to.length, toLen = toEnd - toStart, length = fromLen < toLen ? fromLen : toLen, lastCommonSep = -1, i = 0;
  for (;i <= length; ++i) {
    if (i === length) {
      if (toLen > length) {
        if (to.charCodeAt(toStart + i) === 47)
          return to.slice(toStart + i + 1);
        else if (i === 0)
          return to.slice(toStart + i);
      } else if (fromLen > length) {
        if (from.charCodeAt(fromStart + i) === 47)
          lastCommonSep = i;
        else if (i === 0)
          lastCommonSep = 0;
      }
      break;
    }
    var fromCode = from.charCodeAt(fromStart + i), toCode = to.charCodeAt(toStart + i);
    if (fromCode !== toCode)
      break;
    else if (fromCode === 47)
      lastCommonSep = i;
  }
  var out = "";
  for (i = fromStart + lastCommonSep + 1;i <= fromEnd; ++i)
    if (i === fromEnd || from.charCodeAt(i) === 47)
      if (out.length === 0)
        out += "..";
      else
        out += "/..";
  if (out.length > 0)
    return out + to.slice(toStart + lastCommonSep);
  else {
    if (toStart += lastCommonSep, to.charCodeAt(toStart) === 47)
      ++toStart;
    return to.slice(toStart);
  }
}
function _makeLong(path) {
  return path;
}
function dirname(path) {
  if (assertPath(path), path.length === 0)
    return ".";
  var code = path.charCodeAt(0), hasRoot = code === 47, end = -1, matchedSlash = true;
  for (var i = path.length - 1;i >= 1; --i)
    if (code = path.charCodeAt(i), code === 47) {
      if (!matchedSlash) {
        end = i;
        break;
      }
    } else
      matchedSlash = false;
  if (end === -1)
    return hasRoot ? "/" : ".";
  if (hasRoot && end === 1)
    return "//";
  return path.slice(0, end);
}
function basename(path, ext) {
  if (ext !== undefined && typeof ext !== "string")
    throw TypeError('"ext" argument must be a string');
  assertPath(path);
  var start = 0, end = -1, matchedSlash = true, i;
  if (ext !== undefined && ext.length > 0 && ext.length <= path.length) {
    if (ext.length === path.length && ext === path)
      return "";
    var extIdx = ext.length - 1, firstNonSlashEnd = -1;
    for (i = path.length - 1;i >= 0; --i) {
      var code = path.charCodeAt(i);
      if (code === 47) {
        if (!matchedSlash) {
          start = i + 1;
          break;
        }
      } else {
        if (firstNonSlashEnd === -1)
          matchedSlash = false, firstNonSlashEnd = i + 1;
        if (extIdx >= 0)
          if (code === ext.charCodeAt(extIdx)) {
            if (--extIdx === -1)
              end = i;
          } else
            extIdx = -1, end = firstNonSlashEnd;
      }
    }
    if (start === end)
      end = firstNonSlashEnd;
    else if (end === -1)
      end = path.length;
    return path.slice(start, end);
  } else {
    for (i = path.length - 1;i >= 0; --i)
      if (path.charCodeAt(i) === 47) {
        if (!matchedSlash) {
          start = i + 1;
          break;
        }
      } else if (end === -1)
        matchedSlash = false, end = i + 1;
    if (end === -1)
      return "";
    return path.slice(start, end);
  }
}
function extname(path) {
  assertPath(path);
  var startDot = -1, startPart = 0, end = -1, matchedSlash = true, preDotState = 0;
  for (var i = path.length - 1;i >= 0; --i) {
    var code = path.charCodeAt(i);
    if (code === 47) {
      if (!matchedSlash) {
        startPart = i + 1;
        break;
      }
      continue;
    }
    if (end === -1)
      matchedSlash = false, end = i + 1;
    if (code === 46) {
      if (startDot === -1)
        startDot = i;
      else if (preDotState !== 1)
        preDotState = 1;
    } else if (startDot !== -1)
      preDotState = -1;
  }
  if (startDot === -1 || end === -1 || preDotState === 0 || preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)
    return "";
  return path.slice(startDot, end);
}
function format(pathObject) {
  if (pathObject === null || typeof pathObject !== "object")
    throw TypeError('The "pathObject" argument must be of type Object. Received type ' + typeof pathObject);
  return _format("/", pathObject);
}
function parse(path) {
  assertPath(path);
  var ret = { root: "", dir: "", base: "", ext: "", name: "" };
  if (path.length === 0)
    return ret;
  var code = path.charCodeAt(0), isAbsolute2 = code === 47, start;
  if (isAbsolute2)
    ret.root = "/", start = 1;
  else
    start = 0;
  var startDot = -1, startPart = 0, end = -1, matchedSlash = true, i = path.length - 1, preDotState = 0;
  for (;i >= start; --i) {
    if (code = path.charCodeAt(i), code === 47) {
      if (!matchedSlash) {
        startPart = i + 1;
        break;
      }
      continue;
    }
    if (end === -1)
      matchedSlash = false, end = i + 1;
    if (code === 46) {
      if (startDot === -1)
        startDot = i;
      else if (preDotState !== 1)
        preDotState = 1;
    } else if (startDot !== -1)
      preDotState = -1;
  }
  if (startDot === -1 || end === -1 || preDotState === 0 || preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
    if (end !== -1)
      if (startPart === 0 && isAbsolute2)
        ret.base = ret.name = path.slice(1, end);
      else
        ret.base = ret.name = path.slice(startPart, end);
  } else {
    if (startPart === 0 && isAbsolute2)
      ret.name = path.slice(1, startDot), ret.base = path.slice(1, end);
    else
      ret.name = path.slice(startPart, startDot), ret.base = path.slice(startPart, end);
    ret.ext = path.slice(startDot, end);
  }
  if (startPart > 0)
    ret.dir = path.slice(0, startPart - 1);
  else if (isAbsolute2)
    ret.dir = "/";
  return ret;
}
var sep = "/";
var delimiter = ":";
var posix = ((p) => (p.posix = p, p))({ resolve, normalize, isAbsolute, join, relative, _makeLong, dirname, basename, extname, format, parse, sep, delimiter, win32: null, posix: null });
var path_default = posix;

// dist/zod-schema.providers-core-BAIqS6Ox.js
import { z as z4 } from "zod";
function normalizeStreamingMode(value) {
  if (typeof value !== "string")
    return null;
  return value.trim().toLowerCase() || null;
}
function parseStreamingMode(value) {
  const normalized = normalizeStreamingMode(value);
  if (normalized === "off" || normalized === "partial" || normalized === "block" || normalized === "progress")
    return normalized;
  return null;
}
function parseDiscordPreviewStreamMode(value) {
  const parsed = parseStreamingMode(value);
  if (!parsed)
    return null;
  return parsed === "progress" ? "partial" : parsed;
}
function parseSlackLegacyDraftStreamMode(value) {
  const normalized = normalizeStreamingMode(value);
  if (normalized === "replace" || normalized === "status_final" || normalized === "append")
    return normalized;
  return null;
}
function mapSlackLegacyDraftStreamModeToStreaming(mode) {
  if (mode === "append")
    return "block";
  if (mode === "status_final")
    return "progress";
  return "partial";
}
function resolveTelegramPreviewStreamMode(params = {}) {
  const parsedStreaming = parseStreamingMode(params.streaming);
  if (parsedStreaming) {
    if (parsedStreaming === "progress")
      return "partial";
    return parsedStreaming;
  }
  const legacy = parseDiscordPreviewStreamMode(params.streamMode);
  if (legacy)
    return legacy;
  if (typeof params.streaming === "boolean")
    return params.streaming ? "partial" : "off";
  return "partial";
}
function resolveDiscordPreviewStreamMode(params = {}) {
  const parsedStreaming = parseDiscordPreviewStreamMode(params.streaming);
  if (parsedStreaming)
    return parsedStreaming;
  const legacy = parseDiscordPreviewStreamMode(params.streamMode);
  if (legacy)
    return legacy;
  if (typeof params.streaming === "boolean")
    return params.streaming ? "partial" : "off";
  return "off";
}
function resolveSlackStreamingMode(params = {}) {
  const parsedStreaming = parseStreamingMode(params.streaming);
  if (parsedStreaming)
    return parsedStreaming;
  const legacyStreamMode = parseSlackLegacyDraftStreamMode(params.streamMode);
  if (legacyStreamMode)
    return mapSlackLegacyDraftStreamModeToStreaming(legacyStreamMode);
  if (typeof params.streaming === "boolean")
    return params.streaming ? "partial" : "off";
  return "partial";
}
function resolveSlackNativeStreaming(params = {}) {
  if (typeof params.nativeStreaming === "boolean")
    return params.nativeStreaming;
  if (typeof params.streaming === "boolean")
    return params.streaming;
  return true;
}
var ChannelHeartbeatVisibilitySchema = z4.object({
  showOk: z4.boolean().optional(),
  showAlerts: z4.boolean().optional(),
  useIndicator: z4.boolean().optional()
}).strict().optional();
var ChannelHealthMonitorSchema = z4.object({ enabled: z4.boolean().optional() }).strict().optional();
var WILDCARD_SEGMENT = "*";
var WINDOWS_DRIVE_ABS_RE = /^[A-Za-z]:\//;
var WINDOWS_DRIVE_ROOT_RE = /^[A-Za-z]:$/;
function normalizePosixAbsolutePath(value) {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("\x00"))
    return;
  const normalized = path_default.posix.normalize(trimmed.replaceAll("\\", "/"));
  if (!(normalized.startsWith("/") || WINDOWS_DRIVE_ABS_RE.test(normalized)) || normalized === "/")
    return;
  const withoutTrailingSlash = normalized.endsWith("/") ? normalized.slice(0, -1) : normalized;
  if (WINDOWS_DRIVE_ROOT_RE.test(withoutTrailingSlash))
    return;
  return withoutTrailingSlash;
}
function splitPathSegments(value) {
  return value.split("/").filter(Boolean);
}
function isValidInboundPathRootPattern(value) {
  const normalized = normalizePosixAbsolutePath(value);
  if (!normalized)
    return false;
  const segments = splitPathSegments(normalized);
  if (segments.length === 0)
    return false;
  return segments.every((segment) => segment === WILDCARD_SEGMENT || !segment.includes("*"));
}
function forEachEnabledAccount(accounts, run) {
  if (!accounts)
    return;
  for (const [accountId, account] of Object.entries(accounts)) {
    if (!account || account.enabled === false)
      continue;
    run(accountId, account);
  }
}
function validateTelegramWebhookSecretRequirements(value, ctx) {
  const baseWebhookUrl = typeof value.webhookUrl === "string" ? value.webhookUrl.trim() : "";
  const hasBaseWebhookSecret = hasConfiguredSecretInput(value.webhookSecret);
  if (baseWebhookUrl && !hasBaseWebhookSecret)
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      message: "channels.telegram.webhookUrl requires channels.telegram.webhookSecret",
      path: ["webhookSecret"]
    });
  forEachEnabledAccount(value.accounts, (accountId, account) => {
    if (!(typeof account.webhookUrl === "string" ? account.webhookUrl.trim() : ""))
      return;
    if (!hasConfiguredSecretInput(account.webhookSecret) && !hasBaseWebhookSecret)
      ctx.addIssue({
        code: z4.ZodIssueCode.custom,
        message: "channels.telegram.accounts.*.webhookUrl requires channels.telegram.webhookSecret or channels.telegram.accounts.*.webhookSecret",
        path: [
          "accounts",
          accountId,
          "webhookSecret"
        ]
      });
  });
}
function validateSlackSigningSecretRequirements(value, ctx) {
  const baseMode = value.mode === "http" || value.mode === "socket" ? value.mode : "socket";
  if (baseMode === "http" && !hasConfiguredSecretInput(value.signingSecret))
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      message: 'channels.slack.mode="http" requires channels.slack.signingSecret',
      path: ["signingSecret"]
    });
  forEachEnabledAccount(value.accounts, (accountId, account) => {
    if ((account.mode === "http" || account.mode === "socket" ? account.mode : baseMode) !== "http")
      return;
    if (!hasConfiguredSecretInput(account.signingSecret ?? value.signingSecret))
      ctx.addIssue({
        code: z4.ZodIssueCode.custom,
        message: 'channels.slack.accounts.*.mode="http" requires channels.slack.signingSecret or channels.slack.accounts.*.signingSecret',
        path: [
          "accounts",
          accountId,
          "signingSecret"
        ]
      });
  });
}
var ToolPolicyBySenderSchema = z4.record(z4.string(), ToolPolicySchema).optional();
var DiscordIdSchema = z4.union([z4.string(), z4.number()]).transform((value, ctx) => {
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value < 0) {
      ctx.addIssue({
        code: z4.ZodIssueCode.custom,
        message: `Discord ID "${String(value)}" is not a valid non-negative safe integer. Wrap it in quotes in your config file.`
      });
      return z4.NEVER;
    }
    return String(value);
  }
  return value;
}).pipe(z4.string());
var DiscordIdListSchema = z4.array(DiscordIdSchema);
var TelegramInlineButtonsScopeSchema = z4.enum([
  "off",
  "dm",
  "group",
  "all",
  "allowlist"
]);
var TelegramIdListSchema = z4.array(z4.union([z4.string(), z4.number()]));
var TelegramCapabilitiesSchema = z4.union([z4.array(z4.string()), z4.object({ inlineButtons: TelegramInlineButtonsScopeSchema.optional() }).strict()]);
var SlackCapabilitiesSchema = z4.union([z4.array(z4.string()), z4.object({ interactiveReplies: z4.boolean().optional() }).strict()]);
var TelegramErrorPolicySchema = z4.enum([
  "always",
  "once",
  "silent"
]).optional();
var TelegramTopicSchema = z4.object({
  requireMention: z4.boolean().optional(),
  disableAudioPreflight: z4.boolean().optional(),
  groupPolicy: GroupPolicySchema.optional(),
  skills: z4.array(z4.string()).optional(),
  enabled: z4.boolean().optional(),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  systemPrompt: z4.string().optional(),
  agentId: z4.string().optional(),
  errorPolicy: TelegramErrorPolicySchema,
  errorCooldownMs: z4.number().int().nonnegative().optional()
}).strict();
var TelegramGroupSchema = z4.object({
  requireMention: z4.boolean().optional(),
  disableAudioPreflight: z4.boolean().optional(),
  groupPolicy: GroupPolicySchema.optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  skills: z4.array(z4.string()).optional(),
  enabled: z4.boolean().optional(),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  systemPrompt: z4.string().optional(),
  topics: z4.record(z4.string(), TelegramTopicSchema.optional()).optional(),
  errorPolicy: TelegramErrorPolicySchema,
  errorCooldownMs: z4.number().int().nonnegative().optional()
}).strict();
var AutoTopicLabelSchema = z4.union([z4.boolean(), z4.object({
  enabled: z4.boolean().optional(),
  prompt: z4.string().optional()
}).strict()]).optional();
var TelegramDirectSchema = z4.object({
  dmPolicy: DmPolicySchema.optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  skills: z4.array(z4.string()).optional(),
  enabled: z4.boolean().optional(),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  systemPrompt: z4.string().optional(),
  topics: z4.record(z4.string(), TelegramTopicSchema.optional()).optional(),
  errorPolicy: TelegramErrorPolicySchema,
  errorCooldownMs: z4.number().int().nonnegative().optional(),
  requireTopic: z4.boolean().optional(),
  autoTopicLabel: AutoTopicLabelSchema
}).strict();
var TelegramCustomCommandSchema = z4.object({
  command: z4.string().overwrite(normalizeTelegramCommandName),
  description: z4.string().overwrite(normalizeTelegramCommandDescription)
}).strict();
var validateTelegramCustomCommands = (value, ctx) => {
  if (!value.customCommands || value.customCommands.length === 0)
    return;
  const { issues } = resolveTelegramCustomCommands({
    commands: value.customCommands,
    checkReserved: false,
    checkDuplicates: false
  });
  for (const issue of issues)
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      path: [
        "customCommands",
        issue.index,
        issue.field
      ],
      message: issue.message
    });
};
function normalizeTelegramStreamingConfig(value) {
  value.streaming = resolveTelegramPreviewStreamMode(value);
  delete value.streamMode;
}
function normalizeDiscordStreamingConfig(value) {
  value.streaming = resolveDiscordPreviewStreamMode(value);
  delete value.streamMode;
}
function normalizeSlackStreamingConfig(value) {
  value.nativeStreaming = resolveSlackNativeStreaming(value);
  value.streaming = resolveSlackStreamingMode(value);
  delete value.streamMode;
}
var TelegramAccountSchemaBase = z4.object({
  name: z4.string().optional(),
  capabilities: TelegramCapabilitiesSchema.optional(),
  execApprovals: z4.object({
    enabled: z4.boolean().optional(),
    approvers: TelegramIdListSchema.optional(),
    agentFilter: z4.array(z4.string()).optional(),
    sessionFilter: z4.array(z4.string()).optional(),
    target: z4.enum([
      "dm",
      "channel",
      "both"
    ]).optional()
  }).strict().optional(),
  markdown: MarkdownConfigSchema,
  enabled: z4.boolean().optional(),
  commands: ProviderCommandsSchema,
  customCommands: z4.array(TelegramCustomCommandSchema).optional(),
  configWrites: z4.boolean().optional(),
  dmPolicy: DmPolicySchema.optional().default("pairing"),
  botToken: SecretInputSchema.optional().register(sensitive),
  tokenFile: z4.string().optional(),
  replyToMode: ReplyToModeSchema.optional(),
  groups: z4.record(z4.string(), TelegramGroupSchema.optional()).optional(),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  defaultTo: z4.union([z4.string(), z4.number()]).optional(),
  groupAllowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  direct: z4.record(z4.string(), TelegramDirectSchema.optional()).optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  streaming: z4.union([z4.boolean(), z4.enum([
    "off",
    "partial",
    "block",
    "progress"
  ])]).optional(),
  blockStreaming: z4.boolean().optional(),
  draftChunk: BlockStreamingChunkSchema.optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  streamMode: z4.enum([
    "off",
    "partial",
    "block"
  ]).optional(),
  mediaMaxMb: z4.number().positive().optional(),
  timeoutSeconds: z4.number().int().positive().optional(),
  retry: RetryConfigSchema,
  network: z4.object({
    autoSelectFamily: z4.boolean().optional(),
    dnsResultOrder: z4.enum(["ipv4first", "verbatim"]).optional()
  }).strict().optional(),
  proxy: z4.string().optional(),
  webhookUrl: z4.string().optional().describe("Public HTTPS webhook URL registered with Telegram for inbound updates. This must be internet-reachable and requires channels.telegram.webhookSecret."),
  webhookSecret: SecretInputSchema.optional().describe("Secret token sent to Telegram during webhook registration and verified on inbound webhook requests. Telegram returns this value for verification; this is not the gateway auth token and not the bot token.").register(sensitive),
  webhookPath: z4.string().optional().describe("Local webhook route path served by the gateway listener. Defaults to /telegram-webhook."),
  webhookHost: z4.string().optional().describe("Local bind host for the webhook listener. Defaults to 127.0.0.1; keep loopback unless you intentionally expose direct ingress."),
  webhookPort: z4.number().int().nonnegative().optional().describe("Local bind port for the webhook listener. Defaults to 8787; set to 0 to let the OS assign an ephemeral port."),
  webhookCertPath: z4.string().optional().describe("Path to the self-signed certificate (PEM) to upload to Telegram during webhook registration. Required for self-signed certs (direct IP or no domain)."),
  actions: z4.object({
    reactions: z4.boolean().optional(),
    sendMessage: z4.boolean().optional(),
    poll: z4.boolean().optional(),
    deleteMessage: z4.boolean().optional(),
    editMessage: z4.boolean().optional(),
    sticker: z4.boolean().optional(),
    createForumTopic: z4.boolean().optional(),
    editForumTopic: z4.boolean().optional()
  }).strict().optional(),
  threadBindings: z4.object({
    enabled: z4.boolean().optional(),
    idleHours: z4.number().nonnegative().optional(),
    maxAgeHours: z4.number().nonnegative().optional(),
    spawnSubagentSessions: z4.boolean().optional(),
    spawnAcpSessions: z4.boolean().optional()
  }).strict().optional(),
  reactionNotifications: z4.enum([
    "off",
    "own",
    "all"
  ]).optional(),
  reactionLevel: z4.enum([
    "off",
    "ack",
    "minimal",
    "extensive"
  ]).optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  linkPreview: z4.boolean().optional(),
  silentErrorReplies: z4.boolean().optional(),
  responsePrefix: z4.string().optional(),
  ackReaction: z4.string().optional(),
  errorPolicy: TelegramErrorPolicySchema,
  errorCooldownMs: z4.number().int().nonnegative().optional(),
  apiRoot: z4.string().url().optional(),
  autoTopicLabel: AutoTopicLabelSchema
}).strict();
var TelegramAccountSchema = TelegramAccountSchemaBase.superRefine((value, ctx) => {
  normalizeTelegramStreamingConfig(value);
  validateTelegramCustomCommands(value, ctx);
});
var TelegramConfigSchema = TelegramAccountSchemaBase.extend({
  accounts: z4.record(z4.string(), TelegramAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional()
}).superRefine((value, ctx) => {
  normalizeTelegramStreamingConfig(value);
  requireOpenAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.telegram.dmPolicy="open" requires channels.telegram.allowFrom to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.telegram.dmPolicy="allowlist" requires channels.telegram.allowFrom to contain at least one sender ID'
  });
  validateTelegramCustomCommands(value, ctx);
  if (value.accounts)
    for (const [accountId, account] of Object.entries(value.accounts)) {
      if (!account)
        continue;
      const effectivePolicy = account.dmPolicy ?? value.dmPolicy;
      const effectiveAllowFrom = account.allowFrom ?? value.allowFrom;
      requireOpenAllowFrom({
        policy: effectivePolicy,
        allowFrom: effectiveAllowFrom,
        ctx,
        path: [
          "accounts",
          accountId,
          "allowFrom"
        ],
        message: 'channels.telegram.accounts.*.dmPolicy="open" requires channels.telegram.accounts.*.allowFrom (or channels.telegram.allowFrom) to include "*"'
      });
      requireAllowlistAllowFrom({
        policy: effectivePolicy,
        allowFrom: effectiveAllowFrom,
        ctx,
        path: [
          "accounts",
          accountId,
          "allowFrom"
        ],
        message: 'channels.telegram.accounts.*.dmPolicy="allowlist" requires channels.telegram.accounts.*.allowFrom (or channels.telegram.allowFrom) to contain at least one sender ID'
      });
    }
  if (!value.accounts) {
    validateTelegramWebhookSecretRequirements(value, ctx);
    return;
  }
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    if (account.enabled === false)
      continue;
    const effectiveDmPolicy = account.dmPolicy ?? value.dmPolicy;
    const effectiveAllowFrom = Array.isArray(account.allowFrom) ? account.allowFrom : value.allowFrom;
    requireOpenAllowFrom({
      policy: effectiveDmPolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.telegram.accounts.*.dmPolicy="open" requires channels.telegram.allowFrom or channels.telegram.accounts.*.allowFrom to include "*"'
    });
    requireAllowlistAllowFrom({
      policy: effectiveDmPolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.telegram.accounts.*.dmPolicy="allowlist" requires channels.telegram.allowFrom or channels.telegram.accounts.*.allowFrom to contain at least one sender ID'
    });
  }
  validateTelegramWebhookSecretRequirements(value, ctx);
});
var DiscordDmSchema = z4.object({
  enabled: z4.boolean().optional(),
  policy: DmPolicySchema.optional(),
  allowFrom: DiscordIdListSchema.optional(),
  groupEnabled: z4.boolean().optional(),
  groupChannels: DiscordIdListSchema.optional()
}).strict();
var DiscordGuildChannelSchema = z4.object({
  allow: z4.boolean().optional(),
  requireMention: z4.boolean().optional(),
  ignoreOtherMentions: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  skills: z4.array(z4.string()).optional(),
  enabled: z4.boolean().optional(),
  users: DiscordIdListSchema.optional(),
  roles: DiscordIdListSchema.optional(),
  systemPrompt: z4.string().optional(),
  includeThreadStarter: z4.boolean().optional(),
  autoThread: z4.boolean().optional(),
  autoThreadName: z4.enum(["message", "generated"]).optional(),
  autoArchiveDuration: z4.union([
    z4.enum([
      "60",
      "1440",
      "4320",
      "10080"
    ]),
    z4.literal(60),
    z4.literal(1440),
    z4.literal(4320),
    z4.literal(10080)
  ]).optional()
}).strict();
var DiscordGuildSchema = z4.object({
  slug: z4.string().optional(),
  requireMention: z4.boolean().optional(),
  ignoreOtherMentions: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  reactionNotifications: z4.enum([
    "off",
    "own",
    "all",
    "allowlist"
  ]).optional(),
  users: DiscordIdListSchema.optional(),
  roles: DiscordIdListSchema.optional(),
  channels: z4.record(z4.string(), DiscordGuildChannelSchema.optional()).optional()
}).strict();
var DiscordUiSchema = z4.object({ components: z4.object({ accentColor: HexColorSchema.optional() }).strict().optional() }).strict().optional();
var DiscordVoiceAutoJoinSchema = z4.object({
  guildId: z4.string().min(1),
  channelId: z4.string().min(1)
}).strict();
var DiscordVoiceSchema = z4.object({
  enabled: z4.boolean().optional(),
  autoJoin: z4.array(DiscordVoiceAutoJoinSchema).optional(),
  daveEncryption: z4.boolean().optional(),
  decryptionFailureTolerance: z4.number().int().min(0).optional(),
  tts: TtsConfigSchema.optional()
}).strict().optional();
var DiscordAccountSchema = z4.object({
  name: z4.string().optional(),
  capabilities: z4.array(z4.string()).optional(),
  markdown: MarkdownConfigSchema,
  enabled: z4.boolean().optional(),
  commands: ProviderCommandsSchema,
  configWrites: z4.boolean().optional(),
  token: SecretInputSchema.optional().register(sensitive),
  proxy: z4.string().optional(),
  allowBots: z4.union([z4.boolean(), z4.literal("mentions")]).optional(),
  dangerouslyAllowNameMatching: z4.boolean().optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  streaming: z4.union([z4.boolean(), z4.enum([
    "off",
    "partial",
    "block",
    "progress"
  ])]).optional(),
  streamMode: z4.enum([
    "partial",
    "block",
    "off"
  ]).optional(),
  draftChunk: BlockStreamingChunkSchema.optional(),
  maxLinesPerMessage: z4.number().int().positive().optional(),
  mediaMaxMb: z4.number().positive().optional(),
  retry: RetryConfigSchema,
  actions: z4.object({
    reactions: z4.boolean().optional(),
    stickers: z4.boolean().optional(),
    emojiUploads: z4.boolean().optional(),
    stickerUploads: z4.boolean().optional(),
    polls: z4.boolean().optional(),
    permissions: z4.boolean().optional(),
    messages: z4.boolean().optional(),
    threads: z4.boolean().optional(),
    pins: z4.boolean().optional(),
    search: z4.boolean().optional(),
    memberInfo: z4.boolean().optional(),
    roleInfo: z4.boolean().optional(),
    roles: z4.boolean().optional(),
    channelInfo: z4.boolean().optional(),
    voiceStatus: z4.boolean().optional(),
    events: z4.boolean().optional(),
    moderation: z4.boolean().optional(),
    channels: z4.boolean().optional(),
    presence: z4.boolean().optional()
  }).strict().optional(),
  replyToMode: ReplyToModeSchema.optional(),
  dmPolicy: DmPolicySchema.optional(),
  allowFrom: DiscordIdListSchema.optional(),
  defaultTo: z4.string().optional(),
  dm: DiscordDmSchema.optional(),
  guilds: z4.record(z4.string(), DiscordGuildSchema.optional()).optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  execApprovals: z4.object({
    enabled: z4.boolean().optional(),
    approvers: DiscordIdListSchema.optional(),
    agentFilter: z4.array(z4.string()).optional(),
    sessionFilter: z4.array(z4.string()).optional(),
    cleanupAfterResolve: z4.boolean().optional(),
    target: z4.enum([
      "dm",
      "channel",
      "both"
    ]).optional()
  }).strict().optional(),
  agentComponents: z4.object({ enabled: z4.boolean().optional() }).strict().optional(),
  ui: DiscordUiSchema,
  slashCommand: z4.object({ ephemeral: z4.boolean().optional() }).strict().optional(),
  threadBindings: z4.object({
    enabled: z4.boolean().optional(),
    idleHours: z4.number().nonnegative().optional(),
    maxAgeHours: z4.number().nonnegative().optional(),
    spawnSubagentSessions: z4.boolean().optional(),
    spawnAcpSessions: z4.boolean().optional()
  }).strict().optional(),
  intents: z4.object({
    presence: z4.boolean().optional(),
    guildMembers: z4.boolean().optional()
  }).strict().optional(),
  voice: DiscordVoiceSchema,
  pluralkit: z4.object({
    enabled: z4.boolean().optional(),
    token: SecretInputSchema.optional().register(sensitive)
  }).strict().optional(),
  responsePrefix: z4.string().optional(),
  ackReaction: z4.string().optional(),
  ackReactionScope: z4.enum([
    "group-mentions",
    "group-all",
    "direct",
    "all",
    "off",
    "none"
  ]).optional(),
  activity: z4.string().optional(),
  status: z4.enum([
    "online",
    "dnd",
    "idle",
    "invisible"
  ]).optional(),
  autoPresence: z4.object({
    enabled: z4.boolean().optional(),
    intervalMs: z4.number().int().positive().optional(),
    minUpdateIntervalMs: z4.number().int().positive().optional(),
    healthyText: z4.string().optional(),
    degradedText: z4.string().optional(),
    exhaustedText: z4.string().optional()
  }).strict().optional(),
  activityType: z4.union([
    z4.literal(0),
    z4.literal(1),
    z4.literal(2),
    z4.literal(3),
    z4.literal(4),
    z4.literal(5)
  ]).optional(),
  activityUrl: z4.string().url().optional(),
  inboundWorker: z4.object({ runTimeoutMs: z4.number().int().nonnegative().optional() }).strict().optional(),
  eventQueue: z4.object({
    listenerTimeout: z4.number().int().positive().optional(),
    maxQueueSize: z4.number().int().positive().optional(),
    maxConcurrency: z4.number().int().positive().optional()
  }).strict().optional()
}).strict().superRefine((value, ctx) => {
  normalizeDiscordStreamingConfig(value);
  const activityText = typeof value.activity === "string" ? value.activity.trim() : "";
  const hasActivity = Boolean(activityText);
  const hasActivityType = value.activityType !== undefined;
  const activityUrl = typeof value.activityUrl === "string" ? value.activityUrl.trim() : "";
  const hasActivityUrl = Boolean(activityUrl);
  if ((hasActivityType || hasActivityUrl) && !hasActivity)
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      message: "channels.discord.activity is required when activityType or activityUrl is set",
      path: ["activity"]
    });
  if (value.activityType === 1 && !hasActivityUrl)
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      message: "channels.discord.activityUrl is required when activityType is 1 (Streaming)",
      path: ["activityUrl"]
    });
  if (hasActivityUrl && value.activityType !== 1)
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      message: "channels.discord.activityType must be 1 (Streaming) when activityUrl is set",
      path: ["activityType"]
    });
  const autoPresenceInterval = value.autoPresence?.intervalMs;
  const autoPresenceMinUpdate = value.autoPresence?.minUpdateIntervalMs;
  if (typeof autoPresenceInterval === "number" && typeof autoPresenceMinUpdate === "number" && autoPresenceMinUpdate > autoPresenceInterval)
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      message: "channels.discord.autoPresence.minUpdateIntervalMs must be less than or equal to channels.discord.autoPresence.intervalMs",
      path: ["autoPresence", "minUpdateIntervalMs"]
    });
});
var DiscordConfigSchema = DiscordAccountSchema.extend({
  accounts: z4.record(z4.string(), DiscordAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional()
}).superRefine((value, ctx) => {
  const dmPolicy = value.dmPolicy ?? value.dm?.policy ?? "pairing";
  const allowFrom = value.allowFrom ?? value.dm?.allowFrom;
  const allowFromPath = value.allowFrom !== undefined ? ["allowFrom"] : ["dm", "allowFrom"];
  requireOpenAllowFrom({
    policy: dmPolicy,
    allowFrom,
    ctx,
    path: [...allowFromPath],
    message: 'channels.discord.dmPolicy="open" requires channels.discord.allowFrom (or channels.discord.dm.allowFrom) to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: dmPolicy,
    allowFrom,
    ctx,
    path: [...allowFromPath],
    message: 'channels.discord.dmPolicy="allowlist" requires channels.discord.allowFrom (or channels.discord.dm.allowFrom) to contain at least one sender ID'
  });
  if (!value.accounts)
    return;
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    const effectivePolicy = account.dmPolicy ?? account.dm?.policy ?? value.dmPolicy ?? value.dm?.policy ?? "pairing";
    const effectiveAllowFrom = account.allowFrom ?? account.dm?.allowFrom ?? value.allowFrom ?? value.dm?.allowFrom;
    requireOpenAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.discord.accounts.*.dmPolicy="open" requires channels.discord.accounts.*.allowFrom (or channels.discord.allowFrom) to include "*"'
    });
    requireAllowlistAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.discord.accounts.*.dmPolicy="allowlist" requires channels.discord.accounts.*.allowFrom (or channels.discord.allowFrom) to contain at least one sender ID'
    });
  }
});
var GoogleChatDmSchema = z4.object({
  enabled: z4.boolean().optional(),
  policy: DmPolicySchema.optional().default("pairing"),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional()
}).strict().superRefine((value, ctx) => {
  requireOpenAllowFrom({
    policy: value.policy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.googlechat.dm.policy="open" requires channels.googlechat.dm.allowFrom to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: value.policy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.googlechat.dm.policy="allowlist" requires channels.googlechat.dm.allowFrom to contain at least one sender ID'
  });
});
var GoogleChatGroupSchema = z4.object({
  enabled: z4.boolean().optional(),
  allow: z4.boolean().optional(),
  requireMention: z4.boolean().optional(),
  users: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  systemPrompt: z4.string().optional()
}).strict();
var GoogleChatAccountSchema = z4.object({
  name: z4.string().optional(),
  capabilities: z4.array(z4.string()).optional(),
  enabled: z4.boolean().optional(),
  configWrites: z4.boolean().optional(),
  allowBots: z4.boolean().optional(),
  dangerouslyAllowNameMatching: z4.boolean().optional(),
  requireMention: z4.boolean().optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  groupAllowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  groups: z4.record(z4.string(), GoogleChatGroupSchema.optional()).optional(),
  defaultTo: z4.string().optional(),
  serviceAccount: z4.union([
    z4.string(),
    z4.record(z4.string(), z4.unknown()),
    SecretRefSchema
  ]).optional().register(sensitive),
  serviceAccountRef: SecretRefSchema.optional().register(sensitive),
  serviceAccountFile: z4.string().optional(),
  audienceType: z4.enum(["app-url", "project-number"]).optional(),
  audience: z4.string().optional(),
  appPrincipal: z4.string().optional(),
  webhookPath: z4.string().optional(),
  webhookUrl: z4.string().optional(),
  botUser: z4.string().optional(),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  streamMode: z4.enum([
    "replace",
    "status_final",
    "append"
  ]).optional().default("replace"),
  mediaMaxMb: z4.number().positive().optional(),
  replyToMode: ReplyToModeSchema.optional(),
  actions: z4.object({ reactions: z4.boolean().optional() }).strict().optional(),
  dm: GoogleChatDmSchema.optional(),
  healthMonitor: ChannelHealthMonitorSchema,
  typingIndicator: z4.enum([
    "none",
    "message",
    "reaction"
  ]).optional(),
  responsePrefix: z4.string().optional()
}).strict();
var GoogleChatConfigSchema = GoogleChatAccountSchema.extend({
  accounts: z4.record(z4.string(), GoogleChatAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional()
});
var SlackDmSchema = z4.object({
  enabled: z4.boolean().optional(),
  policy: DmPolicySchema.optional(),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  groupEnabled: z4.boolean().optional(),
  groupChannels: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  replyToMode: ReplyToModeSchema.optional()
}).strict();
var SlackChannelSchema = z4.object({
  enabled: z4.boolean().optional(),
  allow: z4.boolean().optional(),
  requireMention: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  allowBots: z4.boolean().optional(),
  users: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  skills: z4.array(z4.string()).optional(),
  systemPrompt: z4.string().optional()
}).strict();
var SlackThreadSchema = z4.object({
  historyScope: z4.enum(["thread", "channel"]).optional(),
  inheritParent: z4.boolean().optional(),
  initialHistoryLimit: z4.number().int().min(0).optional()
}).strict();
var SlackReplyToModeByChatTypeSchema = z4.object({
  direct: ReplyToModeSchema.optional(),
  group: ReplyToModeSchema.optional(),
  channel: ReplyToModeSchema.optional()
}).strict();
var SlackAccountSchema = z4.object({
  name: z4.string().optional(),
  mode: z4.enum(["socket", "http"]).optional(),
  signingSecret: SecretInputSchema.optional().register(sensitive),
  webhookPath: z4.string().optional(),
  capabilities: SlackCapabilitiesSchema.optional(),
  execApprovals: z4.object({
    enabled: z4.boolean().optional(),
    approvers: z4.array(z4.union([z4.string(), z4.number()])).optional(),
    agentFilter: z4.array(z4.string()).optional(),
    sessionFilter: z4.array(z4.string()).optional(),
    target: z4.enum([
      "dm",
      "channel",
      "both"
    ]).optional()
  }).strict().optional(),
  markdown: MarkdownConfigSchema,
  enabled: z4.boolean().optional(),
  commands: ProviderCommandsSchema,
  configWrites: z4.boolean().optional(),
  botToken: SecretInputSchema.optional().register(sensitive),
  appToken: SecretInputSchema.optional().register(sensitive),
  userToken: SecretInputSchema.optional().register(sensitive),
  userTokenReadOnly: z4.boolean().optional().default(true),
  allowBots: z4.boolean().optional(),
  dangerouslyAllowNameMatching: z4.boolean().optional(),
  requireMention: z4.boolean().optional(),
  groupPolicy: GroupPolicySchema.optional(),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  streaming: z4.union([z4.boolean(), z4.enum([
    "off",
    "partial",
    "block",
    "progress"
  ])]).optional(),
  nativeStreaming: z4.boolean().optional(),
  streamMode: z4.enum([
    "replace",
    "status_final",
    "append"
  ]).optional(),
  mediaMaxMb: z4.number().positive().optional(),
  reactionNotifications: z4.enum([
    "off",
    "own",
    "all",
    "allowlist"
  ]).optional(),
  reactionAllowlist: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  replyToMode: ReplyToModeSchema.optional(),
  replyToModeByChatType: SlackReplyToModeByChatTypeSchema.optional(),
  thread: SlackThreadSchema.optional(),
  actions: z4.object({
    reactions: z4.boolean().optional(),
    messages: z4.boolean().optional(),
    pins: z4.boolean().optional(),
    search: z4.boolean().optional(),
    permissions: z4.boolean().optional(),
    memberInfo: z4.boolean().optional(),
    channelInfo: z4.boolean().optional(),
    emojiList: z4.boolean().optional()
  }).strict().optional(),
  slashCommand: z4.object({
    enabled: z4.boolean().optional(),
    name: z4.string().optional(),
    sessionPrefix: z4.string().optional(),
    ephemeral: z4.boolean().optional()
  }).strict().optional(),
  dmPolicy: DmPolicySchema.optional(),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  defaultTo: z4.string().optional(),
  dm: SlackDmSchema.optional(),
  channels: z4.record(z4.string(), SlackChannelSchema.optional()).optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  responsePrefix: z4.string().optional(),
  ackReaction: z4.string().optional(),
  typingReaction: z4.string().optional()
}).strict().superRefine((value) => {
  normalizeSlackStreamingConfig(value);
});
var SlackConfigSchema = SlackAccountSchema.safeExtend({
  mode: z4.enum(["socket", "http"]).optional().default("socket"),
  signingSecret: SecretInputSchema.optional().register(sensitive),
  webhookPath: z4.string().optional().default("/slack/events"),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  accounts: z4.record(z4.string(), SlackAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional()
}).superRefine((value, ctx) => {
  const dmPolicy = value.dmPolicy ?? value.dm?.policy ?? "pairing";
  const allowFrom = value.allowFrom ?? value.dm?.allowFrom;
  const allowFromPath = value.allowFrom !== undefined ? ["allowFrom"] : ["dm", "allowFrom"];
  requireOpenAllowFrom({
    policy: dmPolicy,
    allowFrom,
    ctx,
    path: [...allowFromPath],
    message: 'channels.slack.dmPolicy="open" requires channels.slack.allowFrom (or channels.slack.dm.allowFrom) to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: dmPolicy,
    allowFrom,
    ctx,
    path: [...allowFromPath],
    message: 'channels.slack.dmPolicy="allowlist" requires channels.slack.allowFrom (or channels.slack.dm.allowFrom) to contain at least one sender ID'
  });
  const baseMode = value.mode ?? "socket";
  if (!value.accounts) {
    validateSlackSigningSecretRequirements(value, ctx);
    return;
  }
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    if (account.enabled === false)
      continue;
    const accountMode = account.mode ?? baseMode;
    const effectivePolicy = account.dmPolicy ?? account.dm?.policy ?? value.dmPolicy ?? value.dm?.policy ?? "pairing";
    const effectiveAllowFrom = account.allowFrom ?? account.dm?.allowFrom ?? value.allowFrom ?? value.dm?.allowFrom;
    requireOpenAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.slack.accounts.*.dmPolicy="open" requires channels.slack.accounts.*.allowFrom (or channels.slack.allowFrom) to include "*"'
    });
    requireAllowlistAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.slack.accounts.*.dmPolicy="allowlist" requires channels.slack.accounts.*.allowFrom (or channels.slack.allowFrom) to contain at least one sender ID'
    });
    if (accountMode !== "http")
      continue;
  }
  validateSlackSigningSecretRequirements(value, ctx);
});
var SignalGroupEntrySchema = z4.object({
  requireMention: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema
}).strict();
var SignalGroupsSchema = z4.record(z4.string(), SignalGroupEntrySchema.optional()).optional();
var SignalAccountSchemaBase = z4.object({
  name: z4.string().optional(),
  capabilities: z4.array(z4.string()).optional(),
  markdown: MarkdownConfigSchema,
  enabled: z4.boolean().optional(),
  configWrites: z4.boolean().optional(),
  account: z4.string().optional(),
  accountUuid: z4.string().optional(),
  httpUrl: z4.string().optional(),
  httpHost: z4.string().optional(),
  httpPort: z4.number().int().positive().optional(),
  cliPath: ExecutableTokenSchema.optional(),
  autoStart: z4.boolean().optional(),
  startupTimeoutMs: z4.number().int().min(1000).max(120000).optional(),
  receiveMode: z4.union([z4.literal("on-start"), z4.literal("manual")]).optional(),
  ignoreAttachments: z4.boolean().optional(),
  ignoreStories: z4.boolean().optional(),
  sendReadReceipts: z4.boolean().optional(),
  dmPolicy: DmPolicySchema.optional().default("pairing"),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  defaultTo: z4.string().optional(),
  groupAllowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  groups: SignalGroupsSchema,
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  mediaMaxMb: z4.number().int().positive().optional(),
  reactionNotifications: z4.enum([
    "off",
    "own",
    "all",
    "allowlist"
  ]).optional(),
  reactionAllowlist: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  actions: z4.object({ reactions: z4.boolean().optional() }).strict().optional(),
  reactionLevel: z4.enum([
    "off",
    "ack",
    "minimal",
    "extensive"
  ]).optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  responsePrefix: z4.string().optional()
}).strict();
var SignalAccountSchema = SignalAccountSchemaBase;
var SignalConfigSchema = SignalAccountSchemaBase.extend({
  accounts: z4.record(z4.string(), SignalAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional()
}).superRefine((value, ctx) => {
  requireOpenAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.signal.dmPolicy="open" requires channels.signal.allowFrom to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.signal.dmPolicy="allowlist" requires channels.signal.allowFrom to contain at least one sender ID'
  });
  if (!value.accounts)
    return;
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    const effectivePolicy = account.dmPolicy ?? value.dmPolicy;
    const effectiveAllowFrom = account.allowFrom ?? value.allowFrom;
    requireOpenAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.signal.accounts.*.dmPolicy="open" requires channels.signal.accounts.*.allowFrom (or channels.signal.allowFrom) to include "*"'
    });
    requireAllowlistAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.signal.accounts.*.dmPolicy="allowlist" requires channels.signal.accounts.*.allowFrom (or channels.signal.allowFrom) to contain at least one sender ID'
    });
  }
});
var IrcGroupSchema = z4.object({
  requireMention: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  skills: z4.array(z4.string()).optional(),
  enabled: z4.boolean().optional(),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  systemPrompt: z4.string().optional()
}).strict();
var IrcNickServSchema = z4.object({
  enabled: z4.boolean().optional(),
  service: z4.string().optional(),
  password: SecretInputSchema.optional().register(sensitive),
  passwordFile: z4.string().optional(),
  register: z4.boolean().optional(),
  registerEmail: z4.string().optional()
}).strict();
var IrcAccountSchemaBase = z4.object({
  name: z4.string().optional(),
  capabilities: z4.array(z4.string()).optional(),
  markdown: MarkdownConfigSchema,
  enabled: z4.boolean().optional(),
  configWrites: z4.boolean().optional(),
  host: z4.string().optional(),
  port: z4.number().int().min(1).max(65535).optional(),
  tls: z4.boolean().optional(),
  nick: z4.string().optional(),
  username: z4.string().optional(),
  realname: z4.string().optional(),
  password: SecretInputSchema.optional().register(sensitive),
  passwordFile: z4.string().optional(),
  nickserv: IrcNickServSchema.optional(),
  channels: z4.array(z4.string()).optional(),
  dmPolicy: DmPolicySchema.optional().default("pairing"),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  defaultTo: z4.string().optional(),
  groupAllowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  groups: z4.record(z4.string(), IrcGroupSchema.optional()).optional(),
  mentionPatterns: z4.array(z4.string()).optional(),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  mediaMaxMb: z4.number().positive().optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  responsePrefix: z4.string().optional()
}).strict();
function refineIrcAllowFromAndNickserv(value, ctx) {
  requireOpenAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.irc.dmPolicy="open" requires channels.irc.allowFrom to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.irc.dmPolicy="allowlist" requires channels.irc.allowFrom to contain at least one sender ID'
  });
  if (value.nickserv?.register && !value.nickserv.registerEmail?.trim())
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      path: ["nickserv", "registerEmail"],
      message: "channels.irc.nickserv.register=true requires channels.irc.nickserv.registerEmail"
    });
}
var IrcAccountSchema = IrcAccountSchemaBase.superRefine((value, ctx) => {
  if (value.nickserv?.register && !value.nickserv.registerEmail?.trim())
    ctx.addIssue({
      code: z4.ZodIssueCode.custom,
      path: ["nickserv", "registerEmail"],
      message: "channels.irc.nickserv.register=true requires channels.irc.nickserv.registerEmail"
    });
});
var IrcConfigSchema = IrcAccountSchemaBase.extend({
  accounts: z4.record(z4.string(), IrcAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional()
}).superRefine((value, ctx) => {
  refineIrcAllowFromAndNickserv(value, ctx);
  if (!value.accounts)
    return;
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    const effectivePolicy = account.dmPolicy ?? value.dmPolicy;
    const effectiveAllowFrom = account.allowFrom ?? value.allowFrom;
    requireOpenAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.irc.accounts.*.dmPolicy="open" requires channels.irc.accounts.*.allowFrom (or channels.irc.allowFrom) to include "*"'
    });
    requireAllowlistAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.irc.accounts.*.dmPolicy="allowlist" requires channels.irc.accounts.*.allowFrom (or channels.irc.allowFrom) to contain at least one sender ID'
    });
  }
});
var IMessageAccountSchemaBase = z4.object({
  name: z4.string().optional(),
  capabilities: z4.array(z4.string()).optional(),
  markdown: MarkdownConfigSchema,
  enabled: z4.boolean().optional(),
  configWrites: z4.boolean().optional(),
  cliPath: ExecutableTokenSchema.optional(),
  dbPath: z4.string().optional(),
  remoteHost: z4.string().refine(isSafeScpRemoteHost, "expected SSH host or user@host (no spaces/options)").optional(),
  service: z4.union([
    z4.literal("imessage"),
    z4.literal("sms"),
    z4.literal("auto")
  ]).optional(),
  region: z4.string().optional(),
  dmPolicy: DmPolicySchema.optional().default("pairing"),
  allowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  defaultTo: z4.string().optional(),
  groupAllowFrom: z4.array(z4.union([z4.string(), z4.number()])).optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  includeAttachments: z4.boolean().optional(),
  attachmentRoots: z4.array(z4.string().refine(isValidInboundPathRootPattern, "expected absolute path root")).optional(),
  remoteAttachmentRoots: z4.array(z4.string().refine(isValidInboundPathRootPattern, "expected absolute path root")).optional(),
  mediaMaxMb: z4.number().int().positive().optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  groups: z4.record(z4.string(), z4.object({
    requireMention: z4.boolean().optional(),
    tools: ToolPolicySchema,
    toolsBySender: ToolPolicyBySenderSchema
  }).strict().optional()).optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  responsePrefix: z4.string().optional()
}).strict();
var IMessageAccountSchema = IMessageAccountSchemaBase;
var IMessageConfigSchema = IMessageAccountSchemaBase.extend({
  accounts: z4.record(z4.string(), IMessageAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional()
}).superRefine((value, ctx) => {
  requireOpenAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.imessage.dmPolicy="open" requires channels.imessage.allowFrom to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.imessage.dmPolicy="allowlist" requires channels.imessage.allowFrom to contain at least one sender ID'
  });
  if (!value.accounts)
    return;
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    const effectivePolicy = account.dmPolicy ?? value.dmPolicy;
    const effectiveAllowFrom = account.allowFrom ?? value.allowFrom;
    requireOpenAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.imessage.accounts.*.dmPolicy="open" requires channels.imessage.accounts.*.allowFrom (or channels.imessage.allowFrom) to include "*"'
    });
    requireAllowlistAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.imessage.accounts.*.dmPolicy="allowlist" requires channels.imessage.accounts.*.allowFrom (or channels.imessage.allowFrom) to contain at least one sender ID'
    });
  }
});
var BlueBubblesAllowFromEntry = z4.union([z4.string(), z4.number()]);
var BlueBubblesActionSchema = z4.object({
  reactions: z4.boolean().optional(),
  edit: z4.boolean().optional(),
  unsend: z4.boolean().optional(),
  reply: z4.boolean().optional(),
  sendWithEffect: z4.boolean().optional(),
  renameGroup: z4.boolean().optional(),
  setGroupIcon: z4.boolean().optional(),
  addParticipant: z4.boolean().optional(),
  removeParticipant: z4.boolean().optional(),
  leaveGroup: z4.boolean().optional(),
  sendAttachment: z4.boolean().optional()
}).strict().optional();
var BlueBubblesGroupConfigSchema = z4.object({
  requireMention: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema
}).strict();
var BlueBubblesAccountSchemaBase = z4.object({
  name: z4.string().optional(),
  capabilities: z4.array(z4.string()).optional(),
  markdown: MarkdownConfigSchema,
  configWrites: z4.boolean().optional(),
  enabled: z4.boolean().optional(),
  serverUrl: z4.string().optional(),
  password: SecretInputSchema.optional().register(sensitive),
  webhookPath: z4.string().optional(),
  dmPolicy: DmPolicySchema.optional().default("pairing"),
  allowFrom: z4.array(BlueBubblesAllowFromEntry).optional(),
  groupAllowFrom: z4.array(BlueBubblesAllowFromEntry).optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  mediaMaxMb: z4.number().int().positive().optional(),
  mediaLocalRoots: z4.array(z4.string()).optional(),
  sendReadReceipts: z4.boolean().optional(),
  allowPrivateNetwork: z4.boolean().optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  groups: z4.record(z4.string(), BlueBubblesGroupConfigSchema.optional()).optional(),
  enrichGroupParticipantsFromContacts: z4.boolean().optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  responsePrefix: z4.string().optional()
}).strict();
var BlueBubblesAccountSchema = BlueBubblesAccountSchemaBase;
var BlueBubblesConfigSchema = BlueBubblesAccountSchemaBase.extend({
  accounts: z4.record(z4.string(), BlueBubblesAccountSchema.optional()).optional(),
  defaultAccount: z4.string().optional(),
  actions: BlueBubblesActionSchema
}).superRefine((value, ctx) => {
  requireOpenAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.bluebubbles.dmPolicy="open" requires channels.bluebubbles.allowFrom to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.bluebubbles.dmPolicy="allowlist" requires channels.bluebubbles.allowFrom to contain at least one sender ID'
  });
  if (!value.accounts)
    return;
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    const effectivePolicy = account.dmPolicy ?? value.dmPolicy;
    const effectiveAllowFrom = account.allowFrom ?? value.allowFrom;
    requireOpenAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.bluebubbles.accounts.*.dmPolicy="open" requires channels.bluebubbles.accounts.*.allowFrom (or channels.bluebubbles.allowFrom) to include "*"'
    });
    requireAllowlistAllowFrom({
      policy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.bluebubbles.accounts.*.dmPolicy="allowlist" requires channels.bluebubbles.accounts.*.allowFrom (or channels.bluebubbles.allowFrom) to contain at least one sender ID'
    });
  }
});
var MSTeamsChannelSchema = z4.object({
  requireMention: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  replyStyle: MSTeamsReplyStyleSchema.optional()
}).strict();
var MSTeamsTeamSchema = z4.object({
  requireMention: z4.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema,
  replyStyle: MSTeamsReplyStyleSchema.optional(),
  channels: z4.record(z4.string(), MSTeamsChannelSchema.optional()).optional()
}).strict();
var MSTeamsConfigSchema = z4.object({
  enabled: z4.boolean().optional(),
  capabilities: z4.array(z4.string()).optional(),
  dangerouslyAllowNameMatching: z4.boolean().optional(),
  markdown: MarkdownConfigSchema,
  configWrites: z4.boolean().optional(),
  appId: z4.string().optional(),
  appPassword: SecretInputSchema.optional().register(sensitive),
  tenantId: z4.string().optional(),
  webhook: z4.object({
    port: z4.number().int().positive().optional(),
    path: z4.string().optional()
  }).strict().optional(),
  dmPolicy: DmPolicySchema.optional().default("pairing"),
  allowFrom: z4.array(z4.string()).optional(),
  defaultTo: z4.string().optional(),
  groupAllowFrom: z4.array(z4.string()).optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  textChunkLimit: z4.number().int().positive().optional(),
  chunkMode: z4.enum(["length", "newline"]).optional(),
  blockStreaming: z4.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  mediaAllowHosts: z4.array(z4.string()).optional(),
  mediaAuthAllowHosts: z4.array(z4.string()).optional(),
  requireMention: z4.boolean().optional(),
  historyLimit: z4.number().int().min(0).optional(),
  dmHistoryLimit: z4.number().int().min(0).optional(),
  dms: z4.record(z4.string(), DmConfigSchema.optional()).optional(),
  replyStyle: MSTeamsReplyStyleSchema.optional(),
  teams: z4.record(z4.string(), MSTeamsTeamSchema.optional()).optional(),
  mediaMaxMb: z4.number().positive().optional(),
  sharePointSiteId: z4.string().optional(),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema,
  responsePrefix: z4.string().optional(),
  welcomeCard: z4.boolean().optional(),
  promptStarters: z4.array(z4.string()).optional(),
  groupWelcomeCard: z4.boolean().optional(),
  feedbackEnabled: z4.boolean().optional(),
  feedbackReflection: z4.boolean().optional(),
  feedbackReflectionCooldownMs: z4.number().int().min(0).optional()
}).strict().superRefine((value, ctx) => {
  requireOpenAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.msteams.dmPolicy="open" requires channels.msteams.allowFrom to include "*"'
  });
  requireAllowlistAllowFrom({
    policy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    path: ["allowFrom"],
    message: 'channels.msteams.dmPolicy="allowlist" requires channels.msteams.allowFrom to contain at least one sender ID'
  });
});

// dist/zod-schema.providers-whatsapp-BalsDAhH.js
import { z as z5 } from "zod";
var ToolPolicyBySenderSchema2 = z5.record(z5.string(), ToolPolicySchema).optional();
var WhatsAppGroupEntrySchema = z5.object({
  requireMention: z5.boolean().optional(),
  tools: ToolPolicySchema,
  toolsBySender: ToolPolicyBySenderSchema2
}).strict().optional();
var WhatsAppGroupsSchema = z5.record(z5.string(), WhatsAppGroupEntrySchema).optional();
var WhatsAppAckReactionSchema = z5.object({
  emoji: z5.string().optional(),
  direct: z5.boolean().optional().default(true),
  group: z5.enum([
    "always",
    "mentions",
    "never"
  ]).optional().default("mentions")
}).strict().optional();
var WhatsAppSharedSchema = z5.object({
  enabled: z5.boolean().optional(),
  capabilities: z5.array(z5.string()).optional(),
  markdown: MarkdownConfigSchema,
  configWrites: z5.boolean().optional(),
  sendReadReceipts: z5.boolean().optional(),
  messagePrefix: z5.string().optional(),
  responsePrefix: z5.string().optional(),
  dmPolicy: DmPolicySchema.optional().default("pairing"),
  selfChatMode: z5.boolean().optional(),
  allowFrom: z5.array(z5.string()).optional(),
  defaultTo: z5.string().optional(),
  groupAllowFrom: z5.array(z5.string()).optional(),
  groupPolicy: GroupPolicySchema.optional().default("allowlist"),
  historyLimit: z5.number().int().min(0).optional(),
  dmHistoryLimit: z5.number().int().min(0).optional(),
  dms: z5.record(z5.string(), DmConfigSchema.optional()).optional(),
  textChunkLimit: z5.number().int().positive().optional(),
  chunkMode: z5.enum(["length", "newline"]).optional(),
  blockStreaming: z5.boolean().optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  groups: WhatsAppGroupsSchema,
  ackReaction: WhatsAppAckReactionSchema,
  reactionLevel: z5.enum([
    "off",
    "ack",
    "minimal",
    "extensive"
  ]).optional(),
  debounceMs: z5.number().int().nonnegative().optional().default(0),
  heartbeat: ChannelHeartbeatVisibilitySchema,
  healthMonitor: ChannelHealthMonitorSchema
});
function enforceOpenDmPolicyAllowFromStar(params) {
  if (params.dmPolicy !== "open")
    return;
  if ((Array.isArray(params.allowFrom) ? params.allowFrom : []).map((v) => String(v).trim()).filter(Boolean).includes("*"))
    return;
  params.ctx.addIssue({
    code: z5.ZodIssueCode.custom,
    path: params.path ?? ["allowFrom"],
    message: params.message
  });
}
function enforceAllowlistDmPolicyAllowFrom(params) {
  if (params.dmPolicy !== "allowlist")
    return;
  if ((Array.isArray(params.allowFrom) ? params.allowFrom : []).map((v) => String(v).trim()).filter(Boolean).length > 0)
    return;
  params.ctx.addIssue({
    code: z5.ZodIssueCode.custom,
    path: params.path ?? ["allowFrom"],
    message: params.message
  });
}
var WhatsAppAccountSchema = WhatsAppSharedSchema.extend({
  name: z5.string().optional(),
  enabled: z5.boolean().optional(),
  authDir: z5.string().optional(),
  mediaMaxMb: z5.number().int().positive().optional()
}).strict();
var WhatsAppConfigSchema = WhatsAppSharedSchema.extend({
  accounts: z5.record(z5.string(), WhatsAppAccountSchema.optional()).optional(),
  defaultAccount: z5.string().optional(),
  mediaMaxMb: z5.number().int().positive().optional().default(50),
  actions: z5.object({
    reactions: z5.boolean().optional(),
    sendMessage: z5.boolean().optional(),
    polls: z5.boolean().optional()
  }).strict().optional()
}).strict().superRefine((value, ctx) => {
  enforceOpenDmPolicyAllowFromStar({
    dmPolicy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    message: 'channels.whatsapp.dmPolicy="open" requires channels.whatsapp.allowFrom to include "*"'
  });
  enforceAllowlistDmPolicyAllowFrom({
    dmPolicy: value.dmPolicy,
    allowFrom: value.allowFrom,
    ctx,
    message: 'channels.whatsapp.dmPolicy="allowlist" requires channels.whatsapp.allowFrom to contain at least one sender ID'
  });
  if (!value.accounts)
    return;
  for (const [accountId, account] of Object.entries(value.accounts)) {
    if (!account)
      continue;
    const effectivePolicy = account.dmPolicy ?? value.dmPolicy;
    const effectiveAllowFrom = account.allowFrom ?? value.allowFrom;
    enforceOpenDmPolicyAllowFromStar({
      dmPolicy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.whatsapp.accounts.*.dmPolicy="open" requires channels.whatsapp.accounts.*.allowFrom (or channels.whatsapp.allowFrom) to include "*"'
    });
    enforceAllowlistDmPolicyAllowFrom({
      dmPolicy: effectivePolicy,
      allowFrom: effectiveAllowFrom,
      ctx,
      path: [
        "accounts",
        accountId,
        "allowFrom"
      ],
      message: 'channels.whatsapp.accounts.*.dmPolicy="allowlist" requires channels.whatsapp.accounts.*.allowFrom (or channels.whatsapp.allowFrom) to contain at least one sender ID'
    });
  }
});

// dist/zod-schema-BhtI_Tfx.js
import { z as z6 } from "zod";
var UNIT_MULTIPLIERS = {
  b: 1,
  kb: 1024,
  k: 1024,
  mb: 1024 ** 2,
  m: 1024 ** 2,
  gb: 1024 ** 3,
  g: 1024 ** 3,
  tb: 1024 ** 4,
  t: 1024 ** 4
};
function parseByteSize(raw, opts) {
  const trimmed = String(raw ?? "").trim().toLowerCase();
  if (!trimmed)
    throw new Error("invalid byte size (empty)");
  const m = /^(\d+(?:\.\d+)?)([a-z]+)?$/.exec(trimmed);
  if (!m)
    throw new Error(`invalid byte size: ${raw}`);
  const value = Number(m[1]);
  if (!Number.isFinite(value) || value < 0)
    throw new Error(`invalid byte size: ${raw}`);
  const multiplier = UNIT_MULTIPLIERS[(m[2] ?? opts?.defaultUnit ?? "b").toLowerCase()];
  if (!multiplier)
    throw new Error(`invalid byte size unit: ${raw}`);
  const bytes = Math.round(value * multiplier);
  if (!Number.isFinite(bytes))
    throw new Error(`invalid byte size: ${raw}`);
  return bytes;
}
function parseNonNegativeByteSize(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    const int = Math.floor(value);
    return int >= 0 ? int : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed)
      return null;
    try {
      const bytes = parseByteSize(trimmed, { defaultUnit: "b" });
      return bytes >= 0 ? bytes : null;
    } catch {
      return null;
    }
  }
  return null;
}
function isValidNonNegativeByteSizeString(value) {
  return parseNonNegativeByteSize(value) !== null;
}
var AgentDefaultsSchema = z6.object({
  params: z6.record(z6.string(), z6.unknown()).optional(),
  model: AgentModelSchema.optional(),
  imageModel: AgentModelSchema.optional(),
  imageGenerationModel: AgentModelSchema.optional(),
  pdfModel: AgentModelSchema.optional(),
  pdfMaxBytesMb: z6.number().positive().optional(),
  pdfMaxPages: z6.number().int().positive().optional(),
  models: z6.record(z6.string(), z6.object({
    alias: z6.string().optional(),
    params: z6.record(z6.string(), z6.unknown()).optional(),
    streaming: z6.boolean().optional()
  }).strict()).optional(),
  workspace: z6.string().optional(),
  repoRoot: z6.string().optional(),
  skipBootstrap: z6.boolean().optional(),
  bootstrapMaxChars: z6.number().int().positive().optional(),
  bootstrapTotalMaxChars: z6.number().int().positive().optional(),
  bootstrapPromptTruncationWarning: z6.union([
    z6.literal("off"),
    z6.literal("once"),
    z6.literal("always")
  ]).optional(),
  userTimezone: z6.string().optional(),
  timeFormat: z6.union([
    z6.literal("auto"),
    z6.literal("12"),
    z6.literal("24")
  ]).optional(),
  envelopeTimezone: z6.string().optional(),
  envelopeTimestamp: z6.union([z6.literal("on"), z6.literal("off")]).optional(),
  envelopeElapsed: z6.union([z6.literal("on"), z6.literal("off")]).optional(),
  contextTokens: z6.number().int().positive().optional(),
  cliBackends: z6.record(z6.string(), CliBackendSchema).optional(),
  memorySearch: MemorySearchSchema,
  contextPruning: z6.object({
    mode: z6.union([z6.literal("off"), z6.literal("cache-ttl")]).optional(),
    ttl: z6.string().optional(),
    keepLastAssistants: z6.number().int().nonnegative().optional(),
    softTrimRatio: z6.number().min(0).max(1).optional(),
    hardClearRatio: z6.number().min(0).max(1).optional(),
    minPrunableToolChars: z6.number().int().nonnegative().optional(),
    tools: z6.object({
      allow: z6.array(z6.string()).optional(),
      deny: z6.array(z6.string()).optional()
    }).strict().optional(),
    softTrim: z6.object({
      maxChars: z6.number().int().nonnegative().optional(),
      headChars: z6.number().int().nonnegative().optional(),
      tailChars: z6.number().int().nonnegative().optional()
    }).strict().optional(),
    hardClear: z6.object({
      enabled: z6.boolean().optional(),
      placeholder: z6.string().optional()
    }).strict().optional()
  }).strict().optional(),
  llm: z6.object({ idleTimeoutSeconds: z6.number().int().nonnegative().optional().describe("Idle timeout for LLM streaming responses in seconds. If no token is received within this time, the request is aborted. Set to 0 to disable. Default: 60 seconds.") }).strict().optional(),
  compaction: z6.object({
    mode: z6.union([z6.literal("default"), z6.literal("safeguard")]).optional(),
    reserveTokens: z6.number().int().nonnegative().optional(),
    keepRecentTokens: z6.number().int().positive().optional(),
    reserveTokensFloor: z6.number().int().nonnegative().optional(),
    maxHistoryShare: z6.number().min(0.1).max(0.9).optional(),
    customInstructions: z6.string().optional(),
    identifierPolicy: z6.union([
      z6.literal("strict"),
      z6.literal("off"),
      z6.literal("custom")
    ]).optional(),
    identifierInstructions: z6.string().optional(),
    recentTurnsPreserve: z6.number().int().min(0).max(12).optional(),
    qualityGuard: z6.object({
      enabled: z6.boolean().optional(),
      maxRetries: z6.number().int().nonnegative().optional()
    }).strict().optional(),
    postIndexSync: z6.enum([
      "off",
      "async",
      "await"
    ]).optional(),
    postCompactionSections: z6.array(z6.string()).optional(),
    model: z6.string().optional(),
    timeoutSeconds: z6.number().int().positive().optional(),
    memoryFlush: z6.object({
      enabled: z6.boolean().optional(),
      softThresholdTokens: z6.number().int().nonnegative().optional(),
      forceFlushTranscriptBytes: z6.union([z6.number().int().nonnegative(), z6.string().refine(isValidNonNegativeByteSizeString, "Expected byte size string like 2mb")]).optional(),
      prompt: z6.string().optional(),
      systemPrompt: z6.string().optional()
    }).strict().optional(),
    notifyUser: z6.boolean().optional()
  }).strict().optional(),
  embeddedPi: z6.object({ projectSettingsPolicy: z6.union([
    z6.literal("trusted"),
    z6.literal("sanitize"),
    z6.literal("ignore")
  ]).optional() }).strict().optional(),
  thinkingDefault: z6.union([
    z6.literal("off"),
    z6.literal("minimal"),
    z6.literal("low"),
    z6.literal("medium"),
    z6.literal("high"),
    z6.literal("xhigh"),
    z6.literal("adaptive")
  ]).optional(),
  verboseDefault: z6.union([
    z6.literal("off"),
    z6.literal("on"),
    z6.literal("full")
  ]).optional(),
  elevatedDefault: z6.union([
    z6.literal("off"),
    z6.literal("on"),
    z6.literal("ask"),
    z6.literal("full")
  ]).optional(),
  blockStreamingDefault: z6.union([z6.literal("off"), z6.literal("on")]).optional(),
  blockStreamingBreak: z6.union([z6.literal("text_end"), z6.literal("message_end")]).optional(),
  blockStreamingChunk: BlockStreamingChunkSchema.optional(),
  blockStreamingCoalesce: BlockStreamingCoalesceSchema.optional(),
  humanDelay: HumanDelaySchema.optional(),
  timeoutSeconds: z6.number().int().positive().optional(),
  mediaMaxMb: z6.number().positive().optional(),
  imageMaxDimensionPx: z6.number().int().positive().optional(),
  typingIntervalSeconds: z6.number().int().positive().optional(),
  typingMode: TypingModeSchema.optional(),
  heartbeat: HeartbeatSchema,
  maxConcurrent: z6.number().int().positive().optional(),
  subagents: z6.object({
    maxConcurrent: z6.number().int().positive().optional(),
    maxSpawnDepth: z6.number().int().min(1).max(5).optional().describe("Maximum nesting depth for sub-agent spawning. 1 = no nesting (default), 2 = sub-agents can spawn sub-sub-agents."),
    maxChildrenPerAgent: z6.number().int().min(1).max(20).optional().describe("Maximum number of active children a single agent session can spawn (default: 5)."),
    archiveAfterMinutes: z6.number().int().min(0).optional(),
    model: AgentModelSchema.optional(),
    thinking: z6.string().optional(),
    runTimeoutSeconds: z6.number().int().min(0).optional(),
    announceTimeoutMs: z6.number().int().positive().optional(),
    requireAgentId: z6.boolean().optional()
  }).strict().optional(),
  sandbox: AgentSandboxSchema
}).strict().optional();
var AgentsSchema = z6.object({
  defaults: z6.lazy(() => AgentDefaultsSchema).optional(),
  list: z6.array(AgentEntrySchema).optional()
}).strict().optional();
var BindingMatchSchema = z6.object({
  channel: z6.string(),
  accountId: z6.string().optional(),
  peer: z6.object({
    kind: z6.union([
      z6.literal("direct"),
      z6.literal("group"),
      z6.literal("channel"),
      z6.literal("dm")
    ]),
    id: z6.string()
  }).strict().optional(),
  guildId: z6.string().optional(),
  teamId: z6.string().optional(),
  roles: z6.array(z6.string()).optional()
}).strict();
var RouteBindingSchema = z6.object({
  type: z6.literal("route").optional(),
  agentId: z6.string(),
  comment: z6.string().optional(),
  match: BindingMatchSchema
}).strict();
var AcpBindingSchema = z6.object({
  type: z6.literal("acp"),
  agentId: z6.string(),
  comment: z6.string().optional(),
  match: BindingMatchSchema,
  acp: z6.object({
    mode: z6.enum(["persistent", "oneshot"]).optional(),
    label: z6.string().optional(),
    cwd: z6.string().optional(),
    backend: z6.string().optional()
  }).strict().optional()
}).strict().superRefine((value, ctx) => {
  const peerId = value.match.peer?.id?.trim() ?? "";
  if (!peerId) {
    ctx.addIssue({
      code: z6.ZodIssueCode.custom,
      path: ["match", "peer"],
      message: "ACP bindings require match.peer.id to target a concrete conversation."
    });
    return;
  }
  const channel = value.match.channel.trim().toLowerCase();
  if (channel !== "discord" && channel !== "telegram" && channel !== "feishu") {
    ctx.addIssue({
      code: z6.ZodIssueCode.custom,
      path: ["match", "channel"],
      message: 'ACP bindings currently support only "discord", "telegram", and "feishu" channels.'
    });
    return;
  }
  if (channel === "telegram" && !/^-\d+:topic:\d+$/.test(peerId))
    ctx.addIssue({
      code: z6.ZodIssueCode.custom,
      path: [
        "match",
        "peer",
        "id"
      ],
      message: "Telegram ACP bindings require canonical topic IDs in the form -1001234567890:topic:42."
    });
  if (channel === "feishu") {
    const peerKind = value.match.peer?.kind;
    const isDirectId = (peerKind === "direct" || peerKind === "dm") && /^[^:]+$/.test(peerId) && !peerId.startsWith("oc_") && !peerId.startsWith("on_");
    const isTopicId = peerKind === "group" && /^oc_[^:]+:topic:[^:]+(?::sender:ou_[^:]+)?$/.test(peerId);
    if (!isDirectId && !isTopicId)
      ctx.addIssue({
        code: z6.ZodIssueCode.custom,
        path: [
          "match",
          "peer",
          "id"
        ],
        message: "Feishu ACP bindings require direct peer IDs for DMs or topic IDs in the form oc_group:topic:om_root[:sender:ou_xxx]."
      });
  }
});
var BindingsSchema = z6.array(z6.union([RouteBindingSchema, AcpBindingSchema])).optional();
var BroadcastStrategySchema = z6.enum(["parallel", "sequential"]);
var BroadcastSchema = z6.object({ strategy: BroadcastStrategySchema.optional() }).catchall(z6.array(z6.string())).optional();
var AudioSchema = z6.object({ transcription: TranscribeAudioSchema }).strict().optional();
var ExecApprovalForwardTargetSchema = z6.object({
  channel: z6.string().min(1),
  to: z6.string().min(1),
  accountId: z6.string().optional(),
  threadId: z6.union([z6.string(), z6.number()]).optional()
}).strict();
var ExecApprovalForwardingSchema = z6.object({
  enabled: z6.boolean().optional(),
  mode: z6.union([
    z6.literal("session"),
    z6.literal("targets"),
    z6.literal("both")
  ]).optional(),
  agentFilter: z6.array(z6.string()).optional(),
  sessionFilter: z6.array(z6.string()).optional(),
  targets: z6.array(ExecApprovalForwardTargetSchema).optional()
}).strict().optional();
var ApprovalsSchema = z6.object({
  exec: ExecApprovalForwardingSchema,
  plugin: ExecApprovalForwardingSchema
}).strict().optional();
var InstallSourceSchema = z6.union([
  z6.literal("npm"),
  z6.literal("archive"),
  z6.literal("path"),
  z6.literal("clawhub")
]);
var PluginInstallSourceSchema = z6.union([InstallSourceSchema, z6.literal("marketplace")]);
var InstallRecordShape = {
  source: InstallSourceSchema,
  spec: z6.string().optional(),
  sourcePath: z6.string().optional(),
  installPath: z6.string().optional(),
  version: z6.string().optional(),
  resolvedName: z6.string().optional(),
  resolvedVersion: z6.string().optional(),
  resolvedSpec: z6.string().optional(),
  integrity: z6.string().optional(),
  shasum: z6.string().optional(),
  resolvedAt: z6.string().optional(),
  installedAt: z6.string().optional(),
  clawhubUrl: z6.string().optional(),
  clawhubPackage: z6.string().optional(),
  clawhubFamily: z6.union([z6.literal("code-plugin"), z6.literal("bundle-plugin")]).optional(),
  clawhubChannel: z6.union([
    z6.literal("official"),
    z6.literal("community"),
    z6.literal("private")
  ]).optional()
};
var PluginInstallRecordShape = {
  ...InstallRecordShape,
  source: PluginInstallSourceSchema,
  marketplaceName: z6.string().optional(),
  marketplaceSource: z6.string().optional(),
  marketplacePlugin: z6.string().optional()
};
function isSafeRelativeModulePath(raw) {
  const value = raw.trim();
  if (!value)
    return false;
  if (value.startsWith("/") || /^[A-Za-z]:[\\\/]/.test(value))
    return false;
  if (value.startsWith("~"))
    return false;
  if (value.includes(":"))
    return false;
  if (value.split(/[\\/]+/g).some((part) => part === ".."))
    return false;
  return true;
}
var SafeRelativeModulePathSchema = z6.string().refine(isSafeRelativeModulePath, "module must be a safe relative path (no absolute paths)");
var HookMappingSchema = z6.object({
  id: z6.string().optional(),
  match: z6.object({
    path: z6.string().optional(),
    source: z6.string().optional()
  }).optional(),
  action: z6.union([z6.literal("wake"), z6.literal("agent")]).optional(),
  wakeMode: z6.union([z6.literal("now"), z6.literal("next-heartbeat")]).optional(),
  name: z6.string().optional(),
  agentId: z6.string().optional(),
  sessionKey: z6.string().optional().register(sensitive),
  messageTemplate: z6.string().optional(),
  textTemplate: z6.string().optional(),
  deliver: z6.boolean().optional(),
  allowUnsafeExternalContent: z6.boolean().optional(),
  channel: z6.string().trim().min(1).optional(),
  to: z6.string().optional(),
  model: z6.string().optional(),
  thinking: z6.string().optional(),
  timeoutSeconds: z6.number().int().positive().optional(),
  transform: z6.object({
    module: SafeRelativeModulePathSchema,
    export: z6.string().optional()
  }).strict().optional()
}).strict().optional();
var InternalHookHandlerSchema = z6.object({
  event: z6.string(),
  module: SafeRelativeModulePathSchema,
  export: z6.string().optional()
}).strict();
var HookConfigSchema = z6.object({
  enabled: z6.boolean().optional(),
  env: z6.record(z6.string(), z6.string()).optional()
}).passthrough();
var HookInstallRecordSchema = z6.object({
  ...InstallRecordShape,
  hooks: z6.array(z6.string()).optional()
}).strict();
var InternalHooksSchema = z6.object({
  enabled: z6.boolean().optional(),
  handlers: z6.array(InternalHookHandlerSchema).optional(),
  entries: z6.record(z6.string(), HookConfigSchema).optional(),
  load: z6.object({ extraDirs: z6.array(z6.string()).optional() }).strict().optional(),
  installs: z6.record(z6.string(), HookInstallRecordSchema).optional()
}).strict().optional();
var HooksGmailSchema = z6.object({
  account: z6.string().optional(),
  label: z6.string().optional(),
  topic: z6.string().optional(),
  subscription: z6.string().optional(),
  pushToken: z6.string().optional().register(sensitive),
  hookUrl: z6.string().optional(),
  includeBody: z6.boolean().optional(),
  maxBytes: z6.number().int().positive().optional(),
  renewEveryMinutes: z6.number().int().positive().optional(),
  allowUnsafeExternalContent: z6.boolean().optional(),
  serve: z6.object({
    bind: z6.string().optional(),
    port: z6.number().int().positive().optional(),
    path: z6.string().optional()
  }).strict().optional(),
  tailscale: z6.object({
    mode: z6.union([
      z6.literal("off"),
      z6.literal("serve"),
      z6.literal("funnel")
    ]).optional(),
    path: z6.string().optional(),
    target: z6.string().optional()
  }).strict().optional(),
  model: z6.string().optional(),
  thinking: z6.union([
    z6.literal("off"),
    z6.literal("minimal"),
    z6.literal("low"),
    z6.literal("medium"),
    z6.literal("high")
  ]).optional()
}).strict().optional();
var ChannelModelByChannelSchema = z6.record(z6.string(), z6.record(z6.string(), z6.string())).optional();
var directChannelRuntimeSchemas = new Map([
  ["bluebubbles", { safeParse: (value) => BlueBubblesConfigSchema.safeParse(value) }],
  ["discord", { safeParse: (value) => DiscordConfigSchema.safeParse(value) }],
  ["googlechat", { safeParse: (value) => GoogleChatConfigSchema.safeParse(value) }],
  ["imessage", { safeParse: (value) => IMessageConfigSchema.safeParse(value) }],
  ["irc", { safeParse: (value) => IrcConfigSchema.safeParse(value) }],
  ["msteams", { safeParse: (value) => MSTeamsConfigSchema.safeParse(value) }],
  ["signal", { safeParse: (value) => SignalConfigSchema.safeParse(value) }],
  ["slack", { safeParse: (value) => SlackConfigSchema.safeParse(value) }],
  ["telegram", { safeParse: (value) => TelegramConfigSchema.safeParse(value) }],
  ["whatsapp", { safeParse: (value) => WhatsAppConfigSchema.safeParse(value) }]
]);
function addLegacyChannelAcpBindingIssues(value, ctx, path = []) {
  if (!value || typeof value !== "object")
    return;
  if (Array.isArray(value)) {
    value.forEach((entry, index) => addLegacyChannelAcpBindingIssues(entry, ctx, [...path, index]));
    return;
  }
  const record = value;
  const bindings = record.bindings;
  if (bindings && typeof bindings === "object" && !Array.isArray(bindings)) {
    const acp = bindings.acp;
    if (acp && typeof acp === "object")
      ctx.addIssue({
        code: z6.ZodIssueCode.custom,
        path: [
          ...path,
          "bindings",
          "acp"
        ],
        message: "Legacy channel-local ACP bindings were removed; use top-level bindings[] entries."
      });
  }
  for (const [key, entry] of Object.entries(record))
    addLegacyChannelAcpBindingIssues(entry, ctx, [...path, key]);
}
function normalizeBundledChannelConfigs(value, ctx) {
  if (!value)
    return value;
  let next;
  for (const [channelId, runtimeSchema] of directChannelRuntimeSchemas) {
    if (!Object.prototype.hasOwnProperty.call(value, channelId))
      continue;
    const parsed = runtimeSchema.safeParse(value[channelId]);
    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          message: issue.message ?? `Invalid channels.${channelId} config.`,
          path: [channelId, ...Array.isArray(issue.path) ? issue.path : []]
        });
      continue;
    }
    next ??= { ...value };
    next[channelId] = parsed.data;
  }
  return next ?? value;
}
var ChannelsSchema = z6.object({
  defaults: z6.object({
    groupPolicy: GroupPolicySchema.optional(),
    heartbeat: ChannelHeartbeatVisibilitySchema
  }).strict().optional(),
  modelByChannel: ChannelModelByChannelSchema
}).passthrough().superRefine((value, ctx) => {
  addLegacyChannelAcpBindingIssues(value, ctx);
}).transform((value, ctx) => normalizeBundledChannelConfigs(value, ctx)).optional();
var SessionResetConfigSchema = z6.object({
  mode: z6.union([z6.literal("daily"), z6.literal("idle")]).optional(),
  atHour: z6.number().int().min(0).max(23).optional(),
  idleMinutes: z6.number().int().positive().optional()
}).strict();
var SessionSendPolicySchema = createAllowDenyChannelRulesSchema();
var SessionSchema = z6.object({
  scope: z6.union([z6.literal("per-sender"), z6.literal("global")]).optional(),
  dmScope: z6.union([
    z6.literal("main"),
    z6.literal("per-peer"),
    z6.literal("per-channel-peer"),
    z6.literal("per-account-channel-peer")
  ]).optional(),
  identityLinks: z6.record(z6.string(), z6.array(z6.string())).optional(),
  resetTriggers: z6.array(z6.string()).optional(),
  idleMinutes: z6.number().int().positive().optional(),
  reset: SessionResetConfigSchema.optional(),
  resetByType: z6.object({
    direct: SessionResetConfigSchema.optional(),
    dm: SessionResetConfigSchema.optional(),
    group: SessionResetConfigSchema.optional(),
    thread: SessionResetConfigSchema.optional()
  }).strict().optional(),
  resetByChannel: z6.record(z6.string(), SessionResetConfigSchema).optional(),
  store: z6.string().optional(),
  typingIntervalSeconds: z6.number().int().positive().optional(),
  typingMode: TypingModeSchema.optional(),
  parentForkMaxTokens: z6.number().int().nonnegative().optional(),
  mainKey: z6.string().optional(),
  sendPolicy: SessionSendPolicySchema.optional(),
  agentToAgent: z6.object({ maxPingPongTurns: z6.number().int().min(0).max(5).optional() }).strict().optional(),
  threadBindings: z6.object({
    enabled: z6.boolean().optional(),
    idleHours: z6.number().nonnegative().optional(),
    maxAgeHours: z6.number().nonnegative().optional()
  }).strict().optional(),
  maintenance: z6.object({
    mode: z6.enum(["enforce", "warn"]).optional(),
    pruneAfter: z6.union([z6.string(), z6.number()]).optional(),
    pruneDays: z6.number().int().positive().optional(),
    maxEntries: z6.number().int().positive().optional(),
    rotateBytes: z6.union([z6.string(), z6.number()]).optional(),
    resetArchiveRetention: z6.union([
      z6.string(),
      z6.number(),
      z6.literal(false)
    ]).optional(),
    maxDiskBytes: z6.union([z6.string(), z6.number()]).optional(),
    highWaterBytes: z6.union([z6.string(), z6.number()]).optional()
  }).strict().superRefine((val, ctx) => {
    if (val.pruneAfter !== undefined)
      try {
        parseDurationMs(String(val.pruneAfter).trim(), { defaultUnit: "d" });
      } catch {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: ["pruneAfter"],
          message: "invalid duration (use ms, s, m, h, d)"
        });
      }
    if (val.rotateBytes !== undefined)
      try {
        parseByteSize(String(val.rotateBytes).trim(), { defaultUnit: "b" });
      } catch {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: ["rotateBytes"],
          message: "invalid size (use b, kb, mb, gb, tb)"
        });
      }
    if (val.resetArchiveRetention !== undefined && val.resetArchiveRetention !== false)
      try {
        parseDurationMs(String(val.resetArchiveRetention).trim(), { defaultUnit: "d" });
      } catch {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: ["resetArchiveRetention"],
          message: "invalid duration (use ms, s, m, h, d)"
        });
      }
    if (val.maxDiskBytes !== undefined)
      try {
        parseByteSize(String(val.maxDiskBytes).trim(), { defaultUnit: "b" });
      } catch {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: ["maxDiskBytes"],
          message: "invalid size (use b, kb, mb, gb, tb)"
        });
      }
    if (val.highWaterBytes !== undefined)
      try {
        parseByteSize(String(val.highWaterBytes).trim(), { defaultUnit: "b" });
      } catch {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: ["highWaterBytes"],
          message: "invalid size (use b, kb, mb, gb, tb)"
        });
      }
  }).optional()
}).strict().optional();
var MessagesSchema = z6.object({
  messagePrefix: z6.string().optional(),
  responsePrefix: z6.string().optional(),
  groupChat: GroupChatSchema,
  queue: QueueSchema,
  inbound: InboundDebounceSchema,
  ackReaction: z6.string().optional(),
  ackReactionScope: z6.enum([
    "group-mentions",
    "group-all",
    "direct",
    "all",
    "off",
    "none"
  ]).optional(),
  removeAckAfterReply: z6.boolean().optional(),
  statusReactions: z6.object({
    enabled: z6.boolean().optional(),
    emojis: z6.object({
      thinking: z6.string().optional(),
      tool: z6.string().optional(),
      coding: z6.string().optional(),
      web: z6.string().optional(),
      done: z6.string().optional(),
      error: z6.string().optional(),
      stallSoft: z6.string().optional(),
      stallHard: z6.string().optional(),
      compacting: z6.string().optional()
    }).strict().optional(),
    timing: z6.object({
      debounceMs: z6.number().int().min(0).optional(),
      stallSoftMs: z6.number().int().min(0).optional(),
      stallHardMs: z6.number().int().min(0).optional(),
      doneHoldMs: z6.number().int().min(0).optional(),
      errorHoldMs: z6.number().int().min(0).optional()
    }).strict().optional()
  }).strict().optional(),
  suppressToolErrors: z6.boolean().optional(),
  tts: TtsConfigSchema
}).strict().optional();
var CommandsSchema = z6.object({
  native: NativeCommandsSettingSchema.optional().default("auto"),
  nativeSkills: NativeCommandsSettingSchema.optional().default("auto"),
  text: z6.boolean().optional(),
  bash: z6.boolean().optional(),
  bashForegroundMs: z6.number().int().min(0).max(30000).optional(),
  config: z6.boolean().optional(),
  mcp: z6.boolean().optional(),
  plugins: z6.boolean().optional(),
  debug: z6.boolean().optional(),
  restart: z6.boolean().optional().default(true),
  useAccessGroups: z6.boolean().optional(),
  ownerAllowFrom: z6.array(z6.union([z6.string(), z6.number()])).optional(),
  ownerDisplay: z6.enum(["raw", "hash"]).optional().default("raw"),
  ownerDisplaySecret: z6.string().optional().register(sensitive),
  allowFrom: ElevatedAllowFromSchema.optional()
}).strict().optional().default(() => ({
  native: "auto",
  nativeSkills: "auto",
  restart: true,
  ownerDisplay: "raw"
}));
var BrowserSnapshotDefaultsSchema = z6.object({ mode: z6.literal("efficient").optional() }).strict().optional();
var NodeHostSchema = z6.object({ browserProxy: z6.object({
  enabled: z6.boolean().optional(),
  allowProfiles: z6.array(z6.string()).optional()
}).strict().optional() }).strict().optional();
var MemoryQmdPathSchema = z6.object({
  path: z6.string(),
  name: z6.string().optional(),
  pattern: z6.string().optional()
}).strict();
var MemoryQmdSessionSchema = z6.object({
  enabled: z6.boolean().optional(),
  exportDir: z6.string().optional(),
  retentionDays: z6.number().int().nonnegative().optional()
}).strict();
var MemoryQmdUpdateSchema = z6.object({
  interval: z6.string().optional(),
  debounceMs: z6.number().int().nonnegative().optional(),
  onBoot: z6.boolean().optional(),
  waitForBootSync: z6.boolean().optional(),
  embedInterval: z6.string().optional(),
  commandTimeoutMs: z6.number().int().nonnegative().optional(),
  updateTimeoutMs: z6.number().int().nonnegative().optional(),
  embedTimeoutMs: z6.number().int().nonnegative().optional()
}).strict();
var MemoryQmdLimitsSchema = z6.object({
  maxResults: z6.number().int().positive().optional(),
  maxSnippetChars: z6.number().int().positive().optional(),
  maxInjectedChars: z6.number().int().positive().optional(),
  timeoutMs: z6.number().int().nonnegative().optional()
}).strict();
var MemoryQmdMcporterSchema = z6.object({
  enabled: z6.boolean().optional(),
  serverName: z6.string().optional(),
  startDaemon: z6.boolean().optional()
}).strict();
var LoggingLevelSchema = z6.union([
  z6.literal("silent"),
  z6.literal("fatal"),
  z6.literal("error"),
  z6.literal("warn"),
  z6.literal("info"),
  z6.literal("debug"),
  z6.literal("trace")
]);
var MemoryQmdSchema = z6.object({
  command: z6.string().optional(),
  mcporter: MemoryQmdMcporterSchema.optional(),
  searchMode: z6.union([
    z6.literal("query"),
    z6.literal("search"),
    z6.literal("vsearch")
  ]).optional(),
  searchTool: z6.string().trim().min(1).optional(),
  includeDefaultMemory: z6.boolean().optional(),
  paths: z6.array(MemoryQmdPathSchema).optional(),
  sessions: MemoryQmdSessionSchema.optional(),
  update: MemoryQmdUpdateSchema.optional(),
  limits: MemoryQmdLimitsSchema.optional(),
  scope: SessionSendPolicySchema.optional()
}).strict();
var MemorySchema = z6.object({
  backend: z6.union([z6.literal("builtin"), z6.literal("qmd")]).optional(),
  citations: z6.union([
    z6.literal("auto"),
    z6.literal("on"),
    z6.literal("off")
  ]).optional(),
  qmd: MemoryQmdSchema.optional()
}).strict().optional();
var HttpUrlSchema = z6.string().url().refine((value) => {
  const protocol = new URL(value).protocol;
  return protocol === "http:" || protocol === "https:";
}, "Expected http:// or https:// URL");
var ResponsesEndpointUrlFetchShape = {
  allowUrl: z6.boolean().optional(),
  urlAllowlist: z6.array(z6.string()).optional(),
  allowedMimes: z6.array(z6.string()).optional(),
  maxBytes: z6.number().int().positive().optional(),
  maxRedirects: z6.number().int().nonnegative().optional(),
  timeoutMs: z6.number().int().positive().optional()
};
var SkillEntrySchema = z6.object({
  enabled: z6.boolean().optional(),
  apiKey: SecretInputSchema.optional().register(sensitive),
  env: z6.record(z6.string(), z6.string()).optional(),
  config: z6.record(z6.string(), z6.unknown()).optional()
}).strict();
var PluginEntrySchema = z6.object({
  enabled: z6.boolean().optional(),
  hooks: z6.object({ allowPromptInjection: z6.boolean().optional() }).strict().optional(),
  subagent: z6.object({
    allowModelOverride: z6.boolean().optional(),
    allowedModels: z6.array(z6.string()).optional()
  }).strict().optional(),
  config: z6.record(z6.string(), z6.unknown()).optional()
}).strict();
var TalkProviderEntrySchema = z6.object({
  voiceId: z6.string().optional(),
  voiceAliases: z6.record(z6.string(), z6.string()).optional(),
  modelId: z6.string().optional(),
  outputFormat: z6.string().optional(),
  apiKey: SecretInputSchema.optional().register(sensitive)
}).catchall(z6.unknown());
var TalkSchema = z6.object({
  provider: z6.string().optional(),
  providers: z6.record(z6.string(), TalkProviderEntrySchema).optional(),
  voiceId: z6.string().optional(),
  voiceAliases: z6.record(z6.string(), z6.string()).optional(),
  modelId: z6.string().optional(),
  outputFormat: z6.string().optional(),
  apiKey: SecretInputSchema.optional().register(sensitive),
  interruptOnSpeech: z6.boolean().optional(),
  silenceTimeoutMs: z6.number().int().positive().optional()
}).strict().superRefine((talk, ctx) => {
  const provider = talk.provider?.trim().toLowerCase();
  const providers = talk.providers ? Object.keys(talk.providers) : [];
  if (provider && providers.length > 0 && !(provider in talk.providers))
    ctx.addIssue({
      code: z6.ZodIssueCode.custom,
      path: ["provider"],
      message: `talk.provider must match a key in talk.providers (missing "${provider}")`
    });
  if (!provider && providers.length > 1)
    ctx.addIssue({
      code: z6.ZodIssueCode.custom,
      path: ["provider"],
      message: "talk.provider is required when talk.providers defines multiple providers"
    });
});
var McpServerSchema = z6.object({
  command: z6.string().optional(),
  args: z6.array(z6.string()).optional(),
  env: z6.record(z6.string(), z6.union([
    z6.string(),
    z6.number(),
    z6.boolean()
  ])).optional(),
  cwd: z6.string().optional(),
  workingDirectory: z6.string().optional(),
  url: HttpUrlSchema.optional(),
  headers: z6.record(z6.string(), z6.union([
    z6.string().register(sensitive),
    z6.number(),
    z6.boolean()
  ]).register(sensitive)).optional()
}).catchall(z6.unknown());
var McpConfigSchema = z6.object({ servers: z6.record(z6.string(), McpServerSchema).optional() }).strict().optional();
var OpenClawSchema = z6.object({
  $schema: z6.string().optional(),
  meta: z6.object({
    lastTouchedVersion: z6.string().optional(),
    lastTouchedAt: z6.union([z6.string(), z6.number().transform((n, ctx) => {
      const d = new Date(n);
      if (Number.isNaN(d.getTime())) {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          message: "Invalid timestamp"
        });
        return z6.NEVER;
      }
      return d.toISOString();
    })]).optional()
  }).strict().optional(),
  env: z6.object({
    shellEnv: z6.object({
      enabled: z6.boolean().optional(),
      timeoutMs: z6.number().int().nonnegative().optional()
    }).strict().optional(),
    vars: z6.record(z6.string(), z6.string()).optional()
  }).catchall(z6.string()).optional(),
  wizard: z6.object({
    lastRunAt: z6.string().optional(),
    lastRunVersion: z6.string().optional(),
    lastRunCommit: z6.string().optional(),
    lastRunCommand: z6.string().optional(),
    lastRunMode: z6.union([z6.literal("local"), z6.literal("remote")]).optional()
  }).strict().optional(),
  diagnostics: z6.object({
    enabled: z6.boolean().optional(),
    flags: z6.array(z6.string()).optional(),
    stuckSessionWarnMs: z6.number().int().positive().optional(),
    otel: z6.object({
      enabled: z6.boolean().optional(),
      endpoint: z6.string().optional(),
      protocol: z6.union([z6.literal("http/protobuf"), z6.literal("grpc")]).optional(),
      headers: z6.record(z6.string(), z6.string()).optional(),
      serviceName: z6.string().optional(),
      traces: z6.boolean().optional(),
      metrics: z6.boolean().optional(),
      logs: z6.boolean().optional(),
      sampleRate: z6.number().min(0).max(1).optional(),
      flushIntervalMs: z6.number().int().nonnegative().optional()
    }).strict().optional(),
    cacheTrace: z6.object({
      enabled: z6.boolean().optional(),
      filePath: z6.string().optional(),
      includeMessages: z6.boolean().optional(),
      includePrompt: z6.boolean().optional(),
      includeSystem: z6.boolean().optional()
    }).strict().optional()
  }).strict().optional(),
  logging: z6.object({
    level: LoggingLevelSchema.optional(),
    file: z6.string().optional(),
    maxFileBytes: z6.number().int().positive().optional(),
    consoleLevel: LoggingLevelSchema.optional(),
    consoleStyle: z6.union([
      z6.literal("pretty"),
      z6.literal("compact"),
      z6.literal("json")
    ]).optional(),
    redactSensitive: z6.union([z6.literal("off"), z6.literal("tools")]).optional(),
    redactPatterns: z6.array(z6.string()).optional()
  }).strict().optional(),
  cli: z6.object({ banner: z6.object({ taglineMode: z6.union([
    z6.literal("random"),
    z6.literal("default"),
    z6.literal("off")
  ]).optional() }).strict().optional() }).strict().optional(),
  update: z6.object({
    channel: z6.union([
      z6.literal("stable"),
      z6.literal("beta"),
      z6.literal("dev")
    ]).optional(),
    checkOnStart: z6.boolean().optional(),
    auto: z6.object({
      enabled: z6.boolean().optional(),
      stableDelayHours: z6.number().nonnegative().max(168).optional(),
      stableJitterHours: z6.number().nonnegative().max(168).optional(),
      betaCheckIntervalHours: z6.number().positive().max(24).optional()
    }).strict().optional()
  }).strict().optional(),
  browser: z6.object({
    enabled: z6.boolean().optional(),
    evaluateEnabled: z6.boolean().optional(),
    cdpUrl: z6.string().optional(),
    remoteCdpTimeoutMs: z6.number().int().nonnegative().optional(),
    remoteCdpHandshakeTimeoutMs: z6.number().int().nonnegative().optional(),
    color: z6.string().optional(),
    executablePath: z6.string().optional(),
    headless: z6.boolean().optional(),
    noSandbox: z6.boolean().optional(),
    attachOnly: z6.boolean().optional(),
    cdpPortRangeStart: z6.number().int().min(1).max(65535).optional(),
    defaultProfile: z6.string().optional(),
    snapshotDefaults: BrowserSnapshotDefaultsSchema,
    ssrfPolicy: z6.object({
      allowPrivateNetwork: z6.boolean().optional(),
      dangerouslyAllowPrivateNetwork: z6.boolean().optional(),
      allowedHostnames: z6.array(z6.string()).optional(),
      hostnameAllowlist: z6.array(z6.string()).optional()
    }).strict().optional(),
    profiles: z6.record(z6.string().regex(/^[a-z0-9-]+$/, "Profile names must be alphanumeric with hyphens only"), z6.object({
      cdpPort: z6.number().int().min(1).max(65535).optional(),
      cdpUrl: z6.string().optional(),
      userDataDir: z6.string().optional(),
      driver: z6.union([
        z6.literal("openclaw"),
        z6.literal("clawd"),
        z6.literal("existing-session")
      ]).optional(),
      attachOnly: z6.boolean().optional(),
      color: HexColorSchema
    }).strict().refine((value) => value.driver === "existing-session" || value.cdpPort || value.cdpUrl, { message: "Profile must set cdpPort or cdpUrl" }).refine((value) => value.driver === "existing-session" || !value.userDataDir, { message: 'Profile userDataDir is only supported with driver="existing-session"' })).optional(),
    extraArgs: z6.array(z6.string()).optional()
  }).strict().optional(),
  ui: z6.object({
    seamColor: HexColorSchema.optional(),
    assistant: z6.object({
      name: z6.string().max(50).optional(),
      avatar: z6.string().max(200).optional()
    }).strict().optional()
  }).strict().optional(),
  secrets: SecretsConfigSchema,
  auth: z6.object({
    profiles: z6.record(z6.string(), z6.object({
      provider: z6.string(),
      mode: z6.union([
        z6.literal("api_key"),
        z6.literal("oauth"),
        z6.literal("token")
      ]),
      email: z6.string().optional(),
      displayName: z6.string().optional()
    }).strict()).optional(),
    order: z6.record(z6.string(), z6.array(z6.string())).optional(),
    cooldowns: z6.object({
      billingBackoffHours: z6.number().positive().optional(),
      billingBackoffHoursByProvider: z6.record(z6.string(), z6.number().positive()).optional(),
      billingMaxHours: z6.number().positive().optional(),
      failureWindowHours: z6.number().positive().optional(),
      overloadedProfileRotations: z6.number().int().nonnegative().optional(),
      overloadedBackoffMs: z6.number().int().nonnegative().optional(),
      rateLimitedProfileRotations: z6.number().int().nonnegative().optional()
    }).strict().optional()
  }).strict().optional(),
  acp: z6.object({
    enabled: z6.boolean().optional(),
    dispatch: z6.object({ enabled: z6.boolean().optional() }).strict().optional(),
    backend: z6.string().optional(),
    defaultAgent: z6.string().optional(),
    allowedAgents: z6.array(z6.string()).optional(),
    maxConcurrentSessions: z6.number().int().positive().optional(),
    stream: z6.object({
      coalesceIdleMs: z6.number().int().nonnegative().optional(),
      maxChunkChars: z6.number().int().positive().optional(),
      repeatSuppression: z6.boolean().optional(),
      deliveryMode: z6.union([z6.literal("live"), z6.literal("final_only")]).optional(),
      hiddenBoundarySeparator: z6.union([
        z6.literal("none"),
        z6.literal("space"),
        z6.literal("newline"),
        z6.literal("paragraph")
      ]).optional(),
      maxOutputChars: z6.number().int().positive().optional(),
      maxSessionUpdateChars: z6.number().int().positive().optional(),
      tagVisibility: z6.record(z6.string(), z6.boolean()).optional()
    }).strict().optional(),
    runtime: z6.object({
      ttlMinutes: z6.number().int().positive().optional(),
      installCommand: z6.string().optional()
    }).strict().optional()
  }).strict().optional(),
  models: ModelsConfigSchema,
  nodeHost: NodeHostSchema,
  agents: AgentsSchema,
  tools: ToolsSchema,
  bindings: BindingsSchema,
  broadcast: BroadcastSchema,
  audio: AudioSchema,
  media: z6.object({
    preserveFilenames: z6.boolean().optional(),
    ttlHours: z6.number().int().min(1).max(168).optional()
  }).strict().optional(),
  messages: MessagesSchema,
  commands: CommandsSchema,
  approvals: ApprovalsSchema,
  session: SessionSchema,
  cron: z6.object({
    enabled: z6.boolean().optional(),
    store: z6.string().optional(),
    maxConcurrentRuns: z6.number().int().positive().optional(),
    retry: z6.object({
      maxAttempts: z6.number().int().min(0).max(10).optional(),
      backoffMs: z6.array(z6.number().int().nonnegative()).min(1).max(10).optional(),
      retryOn: z6.array(z6.enum([
        "rate_limit",
        "overloaded",
        "network",
        "timeout",
        "server_error"
      ])).min(1).optional()
    }).strict().optional(),
    webhook: HttpUrlSchema.optional(),
    webhookToken: SecretInputSchema.optional().register(sensitive),
    sessionRetention: z6.union([z6.string(), z6.literal(false)]).optional(),
    runLog: z6.object({
      maxBytes: z6.union([z6.string(), z6.number()]).optional(),
      keepLines: z6.number().int().positive().optional()
    }).strict().optional(),
    failureAlert: z6.object({
      enabled: z6.boolean().optional(),
      after: z6.number().int().min(1).optional(),
      cooldownMs: z6.number().int().min(0).optional(),
      mode: z6.enum(["announce", "webhook"]).optional(),
      accountId: z6.string().optional()
    }).strict().optional(),
    failureDestination: z6.object({
      channel: z6.string().optional(),
      to: z6.string().optional(),
      accountId: z6.string().optional(),
      mode: z6.enum(["announce", "webhook"]).optional()
    }).strict().optional()
  }).strict().superRefine((val, ctx) => {
    if (val.sessionRetention !== undefined && val.sessionRetention !== false)
      try {
        parseDurationMs(String(val.sessionRetention).trim(), { defaultUnit: "h" });
      } catch {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: ["sessionRetention"],
          message: "invalid duration (use ms, s, m, h, d)"
        });
      }
    if (val.runLog?.maxBytes !== undefined)
      try {
        parseByteSize(String(val.runLog.maxBytes).trim(), { defaultUnit: "b" });
      } catch {
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: ["runLog", "maxBytes"],
          message: "invalid size (use b, kb, mb, gb, tb)"
        });
      }
  }).optional(),
  hooks: z6.object({
    enabled: z6.boolean().optional(),
    path: z6.string().optional(),
    token: z6.string().optional().register(sensitive),
    defaultSessionKey: z6.string().optional(),
    allowRequestSessionKey: z6.boolean().optional(),
    allowedSessionKeyPrefixes: z6.array(z6.string()).optional(),
    allowedAgentIds: z6.array(z6.string()).optional(),
    maxBodyBytes: z6.number().int().positive().optional(),
    presets: z6.array(z6.string()).optional(),
    transformsDir: z6.string().optional(),
    mappings: z6.array(HookMappingSchema).optional(),
    gmail: HooksGmailSchema,
    internal: InternalHooksSchema
  }).strict().optional(),
  web: z6.object({
    enabled: z6.boolean().optional(),
    heartbeatSeconds: z6.number().int().positive().optional(),
    reconnect: z6.object({
      initialMs: z6.number().positive().optional(),
      maxMs: z6.number().positive().optional(),
      factor: z6.number().positive().optional(),
      jitter: z6.number().min(0).max(1).optional(),
      maxAttempts: z6.number().int().min(0).optional()
    }).strict().optional()
  }).strict().optional(),
  channels: ChannelsSchema,
  discovery: z6.object({
    wideArea: z6.object({
      enabled: z6.boolean().optional(),
      domain: z6.string().optional()
    }).strict().optional(),
    mdns: z6.object({ mode: z6.enum([
      "off",
      "minimal",
      "full"
    ]).optional() }).strict().optional()
  }).strict().optional(),
  canvasHost: z6.object({
    enabled: z6.boolean().optional(),
    root: z6.string().optional(),
    port: z6.number().int().positive().optional(),
    liveReload: z6.boolean().optional()
  }).strict().optional(),
  talk: TalkSchema.optional(),
  gateway: z6.object({
    port: z6.number().int().positive().optional(),
    mode: z6.union([z6.literal("local"), z6.literal("remote")]).optional(),
    bind: z6.union([
      z6.literal("auto"),
      z6.literal("lan"),
      z6.literal("loopback"),
      z6.literal("custom"),
      z6.literal("tailnet")
    ]).optional(),
    customBindHost: z6.string().optional(),
    controlUi: z6.object({
      enabled: z6.boolean().optional(),
      basePath: z6.string().optional(),
      root: z6.string().optional(),
      allowedOrigins: z6.array(z6.string()).optional(),
      dangerouslyAllowHostHeaderOriginFallback: z6.boolean().optional(),
      allowInsecureAuth: z6.boolean().optional(),
      dangerouslyDisableDeviceAuth: z6.boolean().optional()
    }).strict().optional(),
    auth: z6.object({
      mode: z6.union([
        z6.literal("none"),
        z6.literal("token"),
        z6.literal("password"),
        z6.literal("trusted-proxy")
      ]).optional(),
      token: SecretInputSchema.optional().register(sensitive),
      password: SecretInputSchema.optional().register(sensitive),
      allowTailscale: z6.boolean().optional(),
      rateLimit: z6.object({
        maxAttempts: z6.number().optional(),
        windowMs: z6.number().optional(),
        lockoutMs: z6.number().optional(),
        exemptLoopback: z6.boolean().optional()
      }).strict().optional(),
      trustedProxy: z6.object({
        userHeader: z6.string().min(1, "userHeader is required for trusted-proxy mode"),
        requiredHeaders: z6.array(z6.string()).optional(),
        allowUsers: z6.array(z6.string()).optional()
      }).strict().optional()
    }).strict().optional(),
    trustedProxies: z6.array(z6.string()).optional(),
    allowRealIpFallback: z6.boolean().optional(),
    tools: z6.object({
      deny: z6.array(z6.string()).optional(),
      allow: z6.array(z6.string()).optional()
    }).strict().optional(),
    webchat: z6.object({ chatHistoryMaxChars: z6.number().int().positive().max(500000).optional() }).strict().optional(),
    channelHealthCheckMinutes: z6.number().int().min(0).optional(),
    channelStaleEventThresholdMinutes: z6.number().int().min(1).optional(),
    channelMaxRestartsPerHour: z6.number().int().min(1).optional(),
    tailscale: z6.object({
      mode: z6.union([
        z6.literal("off"),
        z6.literal("serve"),
        z6.literal("funnel")
      ]).optional(),
      resetOnExit: z6.boolean().optional()
    }).strict().optional(),
    remote: z6.object({
      url: z6.string().optional(),
      transport: z6.union([z6.literal("ssh"), z6.literal("direct")]).optional(),
      token: SecretInputSchema.optional().register(sensitive),
      password: SecretInputSchema.optional().register(sensitive),
      tlsFingerprint: z6.string().optional(),
      sshTarget: z6.string().optional(),
      sshIdentity: z6.string().optional()
    }).strict().optional(),
    reload: z6.object({
      mode: z6.union([
        z6.literal("off"),
        z6.literal("restart"),
        z6.literal("hot"),
        z6.literal("hybrid")
      ]).optional(),
      debounceMs: z6.number().int().min(0).optional(),
      deferralTimeoutMs: z6.number().int().min(0).optional()
    }).strict().optional(),
    tls: z6.object({
      enabled: z6.boolean().optional(),
      autoGenerate: z6.boolean().optional(),
      certPath: z6.string().optional(),
      keyPath: z6.string().optional(),
      caPath: z6.string().optional()
    }).optional(),
    http: z6.object({
      endpoints: z6.object({
        chatCompletions: z6.object({
          enabled: z6.boolean().optional(),
          maxBodyBytes: z6.number().int().positive().optional(),
          maxImageParts: z6.number().int().nonnegative().optional(),
          maxTotalImageBytes: z6.number().int().positive().optional(),
          images: z6.object({ ...ResponsesEndpointUrlFetchShape }).strict().optional()
        }).strict().optional(),
        responses: z6.object({
          enabled: z6.boolean().optional(),
          maxBodyBytes: z6.number().int().positive().optional(),
          maxUrlParts: z6.number().int().nonnegative().optional(),
          files: z6.object({
            ...ResponsesEndpointUrlFetchShape,
            maxChars: z6.number().int().positive().optional(),
            pdf: z6.object({
              maxPages: z6.number().int().positive().optional(),
              maxPixels: z6.number().int().positive().optional(),
              minTextChars: z6.number().int().nonnegative().optional()
            }).strict().optional()
          }).strict().optional(),
          images: z6.object({ ...ResponsesEndpointUrlFetchShape }).strict().optional()
        }).strict().optional()
      }).strict().optional(),
      securityHeaders: z6.object({ strictTransportSecurity: z6.union([z6.string(), z6.literal(false)]).optional() }).strict().optional()
    }).strict().optional(),
    push: z6.object({ apns: z6.object({ relay: z6.object({
      baseUrl: z6.string().optional(),
      timeoutMs: z6.number().int().positive().optional()
    }).strict().optional() }).strict().optional() }).strict().optional(),
    nodes: z6.object({
      browser: z6.object({
        mode: z6.union([
          z6.literal("auto"),
          z6.literal("manual"),
          z6.literal("off")
        ]).optional(),
        node: z6.string().optional()
      }).strict().optional(),
      allowCommands: z6.array(z6.string()).optional(),
      denyCommands: z6.array(z6.string()).optional()
    }).strict().optional()
  }).strict().superRefine((gateway, ctx) => {
    const effectiveHealthCheckMinutes = gateway.channelHealthCheckMinutes ?? 5;
    if (gateway.channelStaleEventThresholdMinutes != null && effectiveHealthCheckMinutes !== 0 && gateway.channelStaleEventThresholdMinutes < effectiveHealthCheckMinutes)
      ctx.addIssue({
        code: z6.ZodIssueCode.custom,
        path: ["channelStaleEventThresholdMinutes"],
        message: "channelStaleEventThresholdMinutes should be >= channelHealthCheckMinutes to avoid delayed stale detection"
      });
  }).optional(),
  memory: MemorySchema,
  mcp: McpConfigSchema,
  skills: z6.object({
    allowBundled: z6.array(z6.string()).optional(),
    load: z6.object({
      extraDirs: z6.array(z6.string()).optional(),
      watch: z6.boolean().optional(),
      watchDebounceMs: z6.number().int().min(0).optional()
    }).strict().optional(),
    install: z6.object({
      preferBrew: z6.boolean().optional(),
      nodeManager: z6.union([
        z6.literal("npm"),
        z6.literal("pnpm"),
        z6.literal("yarn"),
        z6.literal("bun")
      ]).optional()
    }).strict().optional(),
    limits: z6.object({
      maxCandidatesPerRoot: z6.number().int().min(1).optional(),
      maxSkillsLoadedPerSource: z6.number().int().min(1).optional(),
      maxSkillsInPrompt: z6.number().int().min(0).optional(),
      maxSkillsPromptChars: z6.number().int().min(0).optional(),
      maxSkillFileBytes: z6.number().int().min(0).optional()
    }).strict().optional(),
    entries: z6.record(z6.string(), SkillEntrySchema).optional()
  }).strict().optional(),
  plugins: z6.object({
    enabled: z6.boolean().optional(),
    allow: z6.array(z6.string()).optional(),
    deny: z6.array(z6.string()).optional(),
    load: z6.object({ paths: z6.array(z6.string()).optional() }).strict().optional(),
    slots: z6.object({
      memory: z6.string().optional(),
      contextEngine: z6.string().optional()
    }).strict().optional(),
    entries: z6.record(z6.string(), PluginEntrySchema).optional(),
    installs: z6.record(z6.string(), z6.object({ ...PluginInstallRecordShape }).strict()).optional()
  }).strict().optional()
}).strict().superRefine((cfg, ctx) => {
  const agents = cfg.agents?.list ?? [];
  if (agents.length === 0)
    return;
  const agentIds = new Set(agents.map((agent) => agent.id));
  const broadcast = cfg.broadcast;
  if (!broadcast)
    return;
  for (const [peerId, ids] of Object.entries(broadcast)) {
    if (peerId === "strategy")
      continue;
    if (!Array.isArray(ids))
      continue;
    for (let idx = 0;idx < ids.length; idx += 1) {
      const agentId = ids[idx];
      if (!agentIds.has(agentId))
        ctx.addIssue({
          code: z6.ZodIssueCode.custom,
          path: [
            "broadcast",
            peerId,
            idx
          ],
          message: `Unknown agent id "${agentId}" (not in agents.list).`
        });
    }
  }
});
export {
  OpenClawSchema
};
