import { combineReducers } from "redux";
import { facetDictionaryReducer } from "./facetDictionarySlice";
import { usefulFacetsReducer } from "./usefulFacetsSlice";

export const fileCaseGenesMutationsFacetReducers = combineReducers({
  dictionary: facetDictionaryReducer,
  usefulFacets: usefulFacetsReducer,
});
