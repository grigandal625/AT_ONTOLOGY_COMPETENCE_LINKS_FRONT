import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ApiError, getErrorMessage } from "../api/client";
import {
  createLink,
  deleteLink,
  getOntologyLinks,
  updateLink,
} from "../api/competenceLinks";
import { getCompetenceTree, getCourseTree } from "../api/ontologies";
import type {
  CompetenceLink,
  CompetenceNode,
  CourseTreeNode,
  Ontology,
} from "../types/api";
import { stripEmptyChildren } from "../utils/tree";

interface MatrixState {
  ontology: Ontology | null;
  courseTree: CourseTreeNode[];
  competenceTree: CompetenceNode[];
  links: CompetenceLink[];
  loading: boolean;
  error: string | null;
  mutationLoading: boolean;
}

const initialState: MatrixState = {
  ontology: null,
  courseTree: [],
  competenceTree: [],
  links: [],
  loading: false,
  error: null,
  mutationLoading: false,
};

export const fetchMatrixData = createAsyncThunk<
  {
    course: Awaited<ReturnType<typeof getCourseTree>>;
    competencies: Awaited<ReturnType<typeof getCompetenceTree>>;
    links: CompetenceLink[];
  },
  string
>("matrix/fetch", async (ontologyId) => {
  const [course, competencies, links] = await Promise.all([
    getCourseTree(ontologyId),
    getCompetenceTree(ontologyId),
    getOntologyLinks(ontologyId),
  ]);
  return { course, competencies, links };
});

export const createMatrixLinkThunk = createAsyncThunk<
  CompetenceLink,
  { ontologyId: string; elementId: string; data: { competence_id: string; weight: number } }
>("matrix/create", async ({ ontologyId, elementId, data }) =>
  createLink(ontologyId, elementId, data),
);

export const updateMatrixLinkThunk = createAsyncThunk<
  CompetenceLink,
  { ontologyId: string; elementId: string; linkId: string; data: { weight: number } }
>("matrix/update", async ({ ontologyId, elementId, linkId, data }) =>
  updateLink(ontologyId, elementId, linkId, data),
);

export const deleteMatrixLinkThunk = createAsyncThunk<
  void,
  { ontologyId: string; elementId: string; linkId: string }
>("matrix/delete", async ({ ontologyId, elementId, linkId }) => {
  await deleteLink(ontologyId, elementId, linkId);
});

function rejectMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return getErrorMessage(error);
}

function upsertLink(links: CompetenceLink[], link: CompetenceLink): CompetenceLink[] {
  const rest = links.filter(
    (item) =>
      item.id !== link.id &&
      !(item.element_id === link.element_id && item.competence_id === link.competence_id),
  );
  return [...rest, link];
}

const matrixSlice = createSlice({
  name: "matrix",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMatrixData.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.ontology = null;
        state.courseTree = [];
        state.competenceTree = [];
        state.links = [];
      })
      .addCase(fetchMatrixData.fulfilled, (state, action) => {
        state.loading = false;
        state.ontology = action.payload.course.ontology;
        state.courseTree = action.payload.course.tree;
        state.competenceTree = stripEmptyChildren(action.payload.competencies.tree);
        state.links = action.payload.links;
      })
      .addCase(fetchMatrixData.rejected, (state, action) => {
        state.loading = false;
        state.error = rejectMessage(action.error);
      })
      .addCase(createMatrixLinkThunk.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(createMatrixLinkThunk.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.links = upsertLink(state.links, action.payload);
      })
      .addCase(createMatrixLinkThunk.rejected, (state) => {
        state.mutationLoading = false;
      })
      .addCase(updateMatrixLinkThunk.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(updateMatrixLinkThunk.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.links = state.links.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateMatrixLinkThunk.rejected, (state) => {
        state.mutationLoading = false;
      })
      .addCase(deleteMatrixLinkThunk.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(deleteMatrixLinkThunk.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.links = state.links.filter((item) => item.id !== action.meta.arg.linkId);
      })
      .addCase(deleteMatrixLinkThunk.rejected, (state) => {
        state.mutationLoading = false;
      });
  },
});

export default matrixSlice.reducer;
