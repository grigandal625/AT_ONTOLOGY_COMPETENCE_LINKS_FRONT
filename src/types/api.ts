export type CourseElementType = "section" | "subsection" | "topic" | "subtopic";

export interface OntologyModel {
  id: string;
  name: string;
  label: string | null;
  description: string | null;
  compatible: boolean;
  errors: string[];
}

export interface Ontology {
  id: string;
  name: string;
  label: string | null;
  description: string | null;
  user_id: number | null;
  elements_count?: number;
}

export interface OntologyLists {
  public: Ontology[];
  personal: Ontology[];
}

export interface CourseTreeNode {
  id: string;
  name: string;
  label: string | null;
  description: string | null;
  type: CourseElementType;
  type_label: string;
  parent_id: string | null;
  warning: string | null;
  children: CourseTreeNode[];
}

export interface CourseTreeResponse {
  ontology: Ontology;
  tree: CourseTreeNode[];
}

export interface CompetenceNode {
  id: string;
  name: string;
  label: string | null;
  code: string;
  description: string;
  parent_id: string | null;
  children?: CompetenceNode[];
}

export interface CompetencesTreeResponse {
  ontology: Ontology;
  tree: CompetenceNode[];
}

export interface CompetenceLink {
  id: string;
  element_id: string;
  competence_id: string;
  weight: number | null;
}

export interface ModelSettingsValues {
  course_element_type_name: string;
  section_type_name: string;
  subsection_type_name: string;
  topic_type_name: string;
  subtopic_type_name: string;
  competence_type_name: string;
  hierarchy_relationship_type_name: string;
  agregation_relationship_type_name: string;
  association_relationship_type_name: string;
  weak_relationship_type_name: string;
  competence_hierarchy_relationship_type_name: string;
  competence_to_element_relationship_type_name: string;
  section_question_field_name: string;
  subsection_question_field_name: string;
  topic_question_field_name: string;
  subtopic_question_field_name: string;
  competence_code_field_name: string;
  competence_description_field_name: string;
  competence_to_element_weight_field_name: string;
}

export type ModelSettingsDefaults = ModelSettingsValues;

export interface SaveModelSettingsData extends ModelSettingsValues {
  ontology_model_name: string;
}

export interface ModelSettings extends SaveModelSettingsData {
  id: string;
}
