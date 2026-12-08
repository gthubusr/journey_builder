import { z } from "zod";

/**
 * All environment configuration, read and validated in ONE place.
 *
 * Vite exposes variables prefixed with VITE_ on `import.meta.env` (see
 * .env.example). A bad value fails fast at startup with a readable message
 * instead of surfacing later as a confusing network error.
 */
const envSchema = z.object({
  VITE_API_BASE_URL: z.url().default("http://localhost:3000"),
  VITE_TENANT_ID: z.string().min(1).default("1"),
  VITE_BLUEPRINT_ID: z.string().min(1).default("bp_01jk766tckfwx84xjcxazggzyc"),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
});

export interface AppEnv {
  apiBaseUrl: string;
  tenantId: string;
  blueprintId: string;
  apiTimeoutMs: number;
}

export function parseEnv(source: Record<string, unknown>): AppEnv {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n${z.prettifyError(result.error)}`,
    );
  }
  const parsed = result.data;
  return {
    apiBaseUrl: parsed.VITE_API_BASE_URL,
    tenantId: parsed.VITE_TENANT_ID,
    blueprintId: parsed.VITE_BLUEPRINT_ID,
    apiTimeoutMs: parsed.VITE_API_TIMEOUT_MS,
  };
}

export const env: AppEnv = parseEnv(import.meta.env);
