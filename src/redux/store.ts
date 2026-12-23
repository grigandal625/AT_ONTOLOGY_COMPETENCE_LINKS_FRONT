import { configureStore } from "@reduxjs/toolkit";
import elementLinksReducer from "./elementLinksSlice";
import matrixReducer from "./matrixSlice";
import ontologiesReducer from "./ontologiesSlice";

const store = configureStore({
  reducer: {
    ontologies: ontologiesReducer,
    elementLinks: elementLinksReducer,
    matrix: matrixReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
