import { z } from "zod";
import { InvalidResponseError } from "@/lib/http/errors";

/**
 * Checks untrusted response data against a Zod schema. Returns typed data
 * or throws InvalidResponseError listing exactly which fields are wrong.
 */
export function parseResponseBody<T>(
  schema: z.ZodType<T>,
  data: unknown,
  url: string,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new InvalidResponseError(
      `Unexpected response shape from ${url}:\n${z.prettifyError(result.error)}`,
      url,
      { cause: result.error },
    );
  }
  return result.data;
}
