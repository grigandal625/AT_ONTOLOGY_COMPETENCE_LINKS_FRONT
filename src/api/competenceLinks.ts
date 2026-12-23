import { apiFetch } from "./client";
import type { CompetenceLink } from "../types/api";

export interface CreateLinkPayload {
  competence_id: string;
  weight: number;
}

export function getOntologyLinks(ontologyId: string): Promise<CompetenceLink[]> {
  return apiFetch<CompetenceLink[]>(`/api/ontologies/${ontologyId}/competence-links/`);
}

export function getElementLinks(
  ontologyId: string,
  elementId: string,
): Promise<CompetenceLink[]> {
  return apiFetch<CompetenceLink[]>(
    `/api/ontologies/${ontologyId}/elements/${elementId}/competence-links/`,
  );
}

export function createLink(
  ontologyId: string,
  elementId: string,
  payload: CreateLinkPayload,
): Promise<CompetenceLink> {
  return apiFetch<CompetenceLink>(
    `/api/ontologies/${ontologyId}/elements/${elementId}/competence-links/`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function updateLink(
  ontologyId: string,
  elementId: string,
  linkId: string,
  payload: { weight: number },
): Promise<CompetenceLink> {
  return apiFetch<CompetenceLink>(
    `/api/ontologies/${ontologyId}/elements/${elementId}/competence-links/${linkId}/`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteLink(
  ontologyId: string,
  elementId: string,
  linkId: string,
): Promise<void> {
  return apiFetch<void>(
    `/api/ontologies/${ontologyId}/elements/${elementId}/competence-links/${linkId}/`,
    { method: "DELETE" },
  );
}
