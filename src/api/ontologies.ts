import { apiFetch } from "./client";
import type {
  CompetencesTreeResponse,
  CourseTreeResponse,
  Ontology,
  OntologyLists,
  OntologyModel,
} from "../types/api";

export function getOntologyModels(compatibleOnly = false): Promise<OntologyModel[]> {
  const query = compatibleOnly ? "?compatible=true" : "";
  return apiFetch<OntologyModel[]>(`/api/ontology-models/${query}`);
}

export function getOntologies(modelNames: string[]): Promise<OntologyLists> {
  const query = modelNames.length
    ? `?models=${modelNames.map((name) => encodeURIComponent(name)).join(",")}`
    : "";
  return apiFetch<OntologyLists>(`/api/ontologies/${query}`);
}

export function getOntologyDetail(id: string): Promise<Ontology> {
  return apiFetch<Ontology>(`/api/ontologies/${id}/`);
}

export function getCourseTree(id: string): Promise<CourseTreeResponse> {
  return apiFetch<CourseTreeResponse>(`/api/ontologies/${id}/tree/`);
}

export function getCompetenceTree(id: string): Promise<CompetencesTreeResponse> {
  return apiFetch<CompetencesTreeResponse>(`/api/ontologies/${id}/competencies/`);
}
