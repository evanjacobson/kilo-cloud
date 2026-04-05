import type { z } from 'zod';

/**
 * Supported openclaw versions with pre-built schemas.
 * Add new versions by running the build script against the openclaw fork
 * and placing the output in schemas/<version>.js.
 */
export const SUPPORTED_VERSIONS = ['2026.4.2'] as const;
export type SupportedVersion = (typeof SUPPORTED_VERSIONS)[number];

export interface OpenClawSchemaModule {
  OpenClawSchema: z.ZodType<Record<string, unknown>>;
}

// In-memory cache of loaded schemas
const cache = new Map<string, OpenClawSchemaModule>();

/**
 * Dynamically load the OpenClaw config Zod schema for a specific version.
 * Returns null if the version is not supported.
 *
 * The schema is loaded once and cached in memory for subsequent calls.
 * Next.js code-splits each version into a separate chunk — only the
 * requested version's chunk is downloaded.
 */
export async function loadSchema(
  version: string,
): Promise<OpenClawSchemaModule | null> {
  const cached = cache.get(version);
  if (cached) return cached;

  let mod: OpenClawSchemaModule;

  // Each case is a separate dynamic import so Next.js can code-split them.
  // When adding a new version, add a case here and the schema file to schemas/.
  switch (version) {
    case '2026.4.2':
      mod = (await import('../schemas/2026.4.2.js')) as OpenClawSchemaModule;
      break;
    default:
      return null;
  }

  cache.set(version, mod);
  return mod;
}

/**
 * Check if a version has a pre-built schema available.
 */
export function isVersionSupported(version: string): version is SupportedVersion {
  return (SUPPORTED_VERSIONS as readonly string[]).includes(version);
}
