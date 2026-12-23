import type { CompetenceNode, CourseTreeNode } from "../types/api";

export interface FlatCompetence {
  node: CompetenceNode;
  depth: number;
}

export interface FlatCourseElement {
  node: CourseTreeNode;
  depth: number;
}

export function stripEmptyChildren(nodes: CompetenceNode[]): CompetenceNode[] {
  return nodes.map((node) => {
    const children = stripEmptyChildren(node.children ?? []);
    const normalized: CompetenceNode = { ...node };
    if (children.length > 0) {
      normalized.children = children;
    } else {
      delete normalized.children;
    }
    return normalized;
  });
}

export function collectParentIds(nodes: CompetenceNode[]): string[] {
  const result: string[] = [];
  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      result.push(node.id);
      result.push(...collectParentIds(node.children));
    }
  }
  return result;
}

export function flattenCompetenceTree(
  nodes: CompetenceNode[],
  depth = 0,
): FlatCompetence[] {
  const result: FlatCompetence[] = [];
  for (const node of nodes) {
    result.push({ node, depth });
    if (node.children && node.children.length > 0) {
      result.push(...flattenCompetenceTree(node.children, depth + 1));
    }
  }
  return result;
}

export function flattenCourseTree(
  nodes: CourseTreeNode[],
  depth = 0,
): FlatCourseElement[] {
  const result: FlatCourseElement[] = [];
  for (const node of nodes) {
    result.push({ node, depth });
    if (node.children && node.children.length > 0) {
      result.push(...flattenCourseTree(node.children, depth + 1));
    }
  }
  return result;
}

export function findCourseNode(
  nodes: CourseTreeNode[],
  id: string,
): CourseTreeNode | null {
  for (const node of nodes) {
    if (node.id === id) {
      return node;
    }
    const found = findCourseNode(node.children ?? [], id);
    if (found) {
      return found;
    }
  }
  return null;
}
