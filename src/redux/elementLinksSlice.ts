import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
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
import { collectParentIds, stripEmptyChildren } from "../utils/tree";

interface ElementLinksState {
  ontology: Ontology | null;
  courseTree: CourseTreeNode[];
  competenceTree: CompetenceNode[];
  links: CompetenceLink[];
  selectedElementId: string | null;
  expandedKeys: string[];
  expandedInitialized: boolean;
  loading: boolean;
  error: string | null;
  mutationLoading: boolean;
}

const initialState: ElementLinksState = {
  ontology: null,
  courseTree: [],
  competenceTree: [],
  links: [],
  selectedElementId: null,
  expandedKeys: [],
  expandedInitialized: false,
  loading: false,
  error: null,
  mutationLoading: false,
};

export const fetchElementLinksData = createAsyncThunk<
  {
    course: Awaited<ReturnType<typeof getCourseTree>>;
    competencies: Awaited<ReturnType<typeof getCompetenceTree>>;
    links: CompetenceLink[];
  },
  string
>("elementLinks/fetch", async (ontologyId) => {
  const [course, competencies, links] = await Promise.all([
    getCourseTree(ontologyId),
    getCompetenceTree(ontologyId),
    getOntologyLinks(ontologyId),
  ]);
  return { course, competencies, links };
});

export const createElementLinkThunk = createAsyncThunk<
  CompetenceLink,
  { ontologyId: string; elementId: string; data: { competence_id: string; weight: number } }
>("elementLinks/create", async ({ ontologyId, elementId, data }) =>
  createLink(ontologyId, elementId, data),
);

export const updateElementLinkThunk = createAsyncThunk<
  CompetenceLink,
  { ontologyId: string; elementId: string; linkId: string; data: { weight: number } }
>("elementLinks/update", async ({ ontologyId, elementId, linkId, data }) =>
  updateLink(ontologyId, elementId, linkId, data),
);

export const deleteElementLinkThunk = createAsyncThunk<
  void,
  { ontologyId: string; elementId: string; linkId: string }
>("elementLinks/delete", async ({ ontologyId, elementId, linkId }) => {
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

const elementLinksSlice = createSlice({
  name: "elementLinks",
  initialState,
  reducers: {
    setSelectedElement(state, action: PayloadAction<string | null>) {
      state.selectedElementId = action.payload;
    },
    setExpandedKeys(state, action: PayloadAction<string[]>) {
      state.expandedKeys = action.payload;
      state.expandedInitialized = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchElementLinksData.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.ontology = null;
        state.courseTree = [];
        state.competenceTree = [];
        state.links = [];
        state.selectedElementId = null;
        state.expandedKeys = [];
        state.expandedInitialized = false;
      })
      .addCase(fetchElementLinksData.fulfilled, (state, action) => {
        state.loading = false;
        state.ontology = action.payload.course.ontology;
        state.courseTree = action.payload.course.tree;
        state.competenceTree = stripEmptyChildren(action.payload.competencies.tree);
        state.links = action.payload.links;
        if (!state.expandedInitialized) {
          state.expandedKeys = collectParentIds(state.competenceTree);
          state.expandedInitialized = true;
        }
      })
      .addCase(fetchElementLinksData.rejected, (state, action) => {
        state.loading = false;
        state.error = rejectMessage(action.error);
      })
      .addCase(createElementLinkThunk.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(createElementLinkThunk.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.links = upsertLink(state.links, action.payload);
      })
      .addCase(createElementLinkThunk.rejected, (state) => {
        state.mutationLoading = false;
      })
      .addCase(updateElementLinkThunk.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(updateElementLinkThunk.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.links = state.links.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateElementLinkThunk.rejected, (state) => {
        state.mutationLoading = false;
      })
      .addCase(deleteElementLinkThunk.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(deleteElementLinkThunk.fulfilled, (state, action) => {
        state.mutationLoading = false;
        state.links = state.links.filter((item) => item.id !== action.meta.arg.linkId);
      })
      .addCase(deleteElementLinkThunk.rejected, (state) => {
        state.mutationLoading = false;
      });
  },
});

export const { setSelectedElement, setExpandedKeys } = elementLinksSlice.actions;
export default elementLinksSlice.reducer;
