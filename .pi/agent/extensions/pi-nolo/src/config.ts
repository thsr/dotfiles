import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import type { NoloConfig } from "./types.js";
import { DEFAULT_SAFE_PREFIXES } from "./safety.js";

export { DEFAULT_SAFE_PREFIXES } from "./safety.js";

// --- Defaults ---

// Checked against the full command string before splitting.
// Catches constructs that are dangerous regardless of which command uses them.
export const DEFAULT_DANGEROUS_PATTERNS = [
  "`",          // backtick command substitution
  "\\$\\(",    // $() command substitution
  "\\brm\\b",
  "\\bsudo\\b",
  "\\beval\\b",
  "\\bsource\\b",
];

// Checked against each individual segment after splitting on shell operators.
// Catches dangerous flags or calls that appear within otherwise-safe commands.
// Keeping these per-segment avoids false positives such as \bsh\b matching
// a .sh filename in a git show or grep argument.
export const DEFAULT_SEGMENT_DANGEROUS_PATTERNS = [
  "^sh\\b",                            // sh used as a command
  "^bash\\b",                          // bash used as a command
  "^exec\\b",                          // exec shell builtin
  // find actions that execute, delete, or write directly to a file
  "[ \\t]-(?:exec|execdir|ok|okdir|delete|fprint|fprint0|fprintf|fls)\\b",
  "[ \\t]-(?:x|X)\\b",                   // fd -x/-X (exec)
  "[ \\t]--(?:exec|exec-batch)\\b",       // fd --exec/--exec-batch
  "\\bsystem\\s*\\(",                  // awk system() call
];

// Default YOLO-cycle shortcut. Configurable via `shortcut` in nolo.json.
export const DEFAULT_SHORTCUT = "ctrl+y";

// Default for the scope-writes toggle. Configurable via `defaultScopeWrites`.
export const DEFAULT_SCOPE_WRITES = false;

// Default for strict non-interactive mode. Configurable via
// `strictNonInteractive` in nolo.json or the NOLO_STRICT env var.
export const DEFAULT_STRICT_NON_INTERACTIVE = false;

// --- Loader ---

function loadJsonFile(path: string): Partial<NoloConfig> | null {
  try {
    if (!existsSync(path)) return null;
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    return null;
  }
}

export interface LoadedConfig {
  safePrefixes: string[];
  dangerousRegexes: RegExp[];
  segmentDangerousRegexes: RegExp[];
  shortcut: string;
  defaultScopeWrites: boolean;
  strictNonInteractive: boolean;
}

export interface LoadConfigOptions {
  /** Override config roots (primarily for hermetic tests). */
  homeDir?: string;
  projectDir?: string;
  /** Override env source (primarily for hermetic tests). */
  env?: Record<string, string | undefined>;
}

export function loadConfig(opts: LoadConfigOptions = {}): LoadedConfig {
  const globalPath = join(opts.homeDir ?? homedir(), ".pi", "agent", "nolo.json");
  const projectPath = join(opts.projectDir ?? ".", ".pi", "nolo.json");

  const globalCfg = loadJsonFile(globalPath);
  const projectCfg = loadJsonFile(projectPath);

  // Merge safe prefixes: union of defaults + global + project
  let safePrefixes = [...DEFAULT_SAFE_PREFIXES];
  if (globalCfg?.safePrefixes) {
    safePrefixes = [...new Set([...safePrefixes, ...globalCfg.safePrefixes])];
  }
  if (projectCfg?.safePrefixes) {
    safePrefixes = [...new Set([...safePrefixes, ...projectCfg.safePrefixes])];
  }

  // Dangerous patterns: project overrides global overrides defaults
  let dangerousPatterns: string[] = DEFAULT_DANGEROUS_PATTERNS;
  if (globalCfg?.dangerousPatterns) dangerousPatterns = globalCfg.dangerousPatterns;
  if (projectCfg?.dangerousPatterns) dangerousPatterns = projectCfg.dangerousPatterns;

  // Segment dangerous patterns: same override semantics
  let segmentDangerousPatterns: string[] = DEFAULT_SEGMENT_DANGEROUS_PATTERNS;
  if (globalCfg?.segmentDangerousPatterns) {
    segmentDangerousPatterns = globalCfg.segmentDangerousPatterns;
  }
  if (projectCfg?.segmentDangerousPatterns) {
    segmentDangerousPatterns = projectCfg.segmentDangerousPatterns;
  }

  // Shortcut: project overrides global overrides default. Only accept a
  // non-empty string so malformed values fall back to the default.
  let shortcut = DEFAULT_SHORTCUT;
  if (typeof globalCfg?.shortcut === "string" && globalCfg.shortcut.trim()) {
    shortcut = globalCfg.shortcut;
  }
  if (typeof projectCfg?.shortcut === "string" && projectCfg.shortcut.trim()) {
    shortcut = projectCfg.shortcut;
  }

  // Scope-writes default: project overrides global overrides default.
  let defaultScopeWrites = DEFAULT_SCOPE_WRITES;
  if (typeof globalCfg?.defaultScopeWrites === "boolean") {
    defaultScopeWrites = globalCfg.defaultScopeWrites;
  }
  if (typeof projectCfg?.defaultScopeWrites === "boolean") {
    defaultScopeWrites = projectCfg.defaultScopeWrites;
  }

  // Strict non-interactive: project overrides global overrides default;
  // the NOLO_STRICT env var overrides everything.
  let strictNonInteractive = DEFAULT_STRICT_NON_INTERACTIVE;
  if (typeof globalCfg?.strictNonInteractive === "boolean") {
    strictNonInteractive = globalCfg.strictNonInteractive;
  }
  if (typeof projectCfg?.strictNonInteractive === "boolean") {
    strictNonInteractive = projectCfg.strictNonInteractive;
  }
  const envStrict = (opts.env ?? process.env).NOLO_STRICT;
  if (envStrict !== undefined) {
    strictNonInteractive = envStrict === "1" || envStrict.toLowerCase() === "true";
  }

  return {
    safePrefixes,
    dangerousRegexes: dangerousPatterns.map((p) => new RegExp(p)),
    segmentDangerousRegexes: segmentDangerousPatterns.map((p) => new RegExp(p)),
    shortcut,
    defaultScopeWrites,
    strictNonInteractive,
  };
}
