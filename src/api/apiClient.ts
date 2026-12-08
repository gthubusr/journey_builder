import { env } from "@/config/env";
import { HttpClient } from "@/lib/http/HttpClient";

/** The app's shared HttpClient, configured from the environment. */
export const apiClient = new HttpClient({
  baseUrl: env.apiBaseUrl,
  timeoutMs: env.apiTimeoutMs,
});
