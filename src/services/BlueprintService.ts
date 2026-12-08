import { blueprintGraphDtoSchema } from "@/api/dto/blueprintGraph.dto";
import { blueprintGraphPath, type BlueprintRef } from "@/api/endpoints";
import { toBlueprint } from "@/api/mappers/blueprintMapper";
import { parseResponseBody } from "@/api/validation";
import type { Blueprint } from "@/domain/models/blueprint";
import type { HttpClient } from "@/lib/http/HttpClient";

/**
 * Loads blueprints. The pipeline for every call is:
 *
 *   HttpClient.get  ->  Zod validation  ->  mapper  ->  Blueprint (domain model)
 *
 * The HttpClient is passed in (dependency injection) so tests can supply a
 * fake one and no test needs a running server.
 */
export class BlueprintService {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  async getBlueprint(ref: BlueprintRef, signal?: AbortSignal): Promise<Blueprint> {
    const path = blueprintGraphPath(ref);
    const body = await this.http.get(path, { signal });
    const dto = parseResponseBody(
      blueprintGraphDtoSchema,
      body,
      this.http.buildUrl(path),
    );
    return toBlueprint(dto);
  }
}
