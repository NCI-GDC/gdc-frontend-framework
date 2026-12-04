import React, { JSX } from "react";
import {
  useClearProjectsFilters,
  useSelectFieldFilter,
  useUpdateProjectsFacetFilter,
  useProjectEnumData,
  useToggleAllProjectFilters,
  useFilterExpandedState,
  useToggleExpandProjectFilter,
  useAllFiltersCollapsed,
  useClearAllProjectFilters,
} from "@/features/projectsCenter/hooks";
import { useTotalCounts } from "@/features/facets/hooks";
import FilterFacets from "./filters.json";
import FilterPanel from "@/features/facets/FilterPanel";
import { useAppSelector } from "./appApi";
import { selectFiltersAppliedCount } from "./projectCenterFiltersSlice";
import { useFieldNameToTitle } from "../cohortBuilder/queryExpressionHooks";
import { useSearchEnumTerms } from "../cohortBuilder/hooks";

export const ProjectFacetPanel = (): JSX.Element => {
  const ProjectFacetHooks = {
    useGetEnumFacetData: useProjectEnumData,
    useUpdateFacetFilters: useUpdateProjectsFacetFilter,
    useGetFacetFilters: useSelectFieldFilter,
    useClearFilter: useClearProjectsFilters,
    useTotalCounts: useTotalCounts,
    useToggleExpandFilter: useToggleExpandProjectFilter,
    useFilterExpanded: useFilterExpandedState,
    useFieldNameToTitle,
    useSearchEnumTerms,
  };

  const allFiltersCollapsed = useAllFiltersCollapsed();
  const toggleAllFiltersExpanded = useToggleAllProjectFilters();
  const clearAllFilters = useClearAllProjectFilters();
  const filtersAppliedCount = useAppSelector(selectFiltersAppliedCount);

  return (
    <FilterPanel
      facetDefinitions={FilterFacets.project}
      facetHooks={ProjectFacetHooks}
      valueLabel="Projects"
      app="projects-center"
      toggleAllFiltersExpanded={toggleAllFiltersExpanded}
      allFiltersCollapsed={allFiltersCollapsed}
      handleClearAll={clearAllFilters}
      filtersAppliedCount={filtersAppliedCount}
      queryOptions={{ docType: "projects" }}
    />
  );
};

export default ProjectFacetPanel;
