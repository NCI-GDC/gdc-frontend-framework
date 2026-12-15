import { useEffect } from "react";
import { UnknownAction, ThunkDispatch } from "@reduxjs/toolkit";
import {
  Operation,
  EnumValueExtractorHandler,
  EnumOperandValue,
  OperandValue,
  FacetBuckets,
  handleOperation,
  FilterSet,
  removeCohortFilter,
  fetchFacetByNameGQL,
  updateCohortFilter,
  useCoreDispatch,
  useCoreSelector,
  GQLDocType,
  GQLIndexType,
  NumericFromTo,
  selectFacetByDocTypeAndField,
  usePrevious,
  selectTotalCountsByName,
  selectCurrentCohortFiltersByName,
  selectCurrentCohortFilters,
  useCurrentCohortFilters,
  CoreState,
  selectCohortBuilderConfig,
  selectFacetDefinition,
  TotalCounts,
  RangeFacetArgs,
  useRangeFacetQuery,
  EnumFacetsArgs,
  useEnumFacetsQuery,
} from "@gff/core";
import isEqual from "lodash/isEqual";
import { getFacetInfo } from "@/features/cohortBuilder/utils";

/**
 * Filter selector for all the facet filters
 */
const useCohortFacetFilter = (): FilterSet => {
  return useCoreSelector((state) => selectCurrentCohortFilters(state));
};

export const extractValue = (op: Operation): EnumOperandValue => {
  const handler = new EnumValueExtractorHandler();
  return handleOperation<EnumOperandValue>(handler, op);
};

/**
 * Selector for the facet values (if any) from the current cohort
 * @param field - field name to find filter for
 * @returns Value of Filters or undefined
 */
const useCohortFacetFilterByName = (field: string): OperandValue => {
  const enumFilters: Operation = useCoreSelector((state) =>
    selectCurrentCohortFiltersByName(state, field),
  );
  return enumFilters ? extractValue(enumFilters) : undefined;
};

/**
 *  Facet Selector using GQL which will refresh when filters/enum values changes.
 */
export const useEnumFacet = (
  field: string,
  { docType, indexType }: { docType: GQLDocType; indexType: GQLIndexType },
) => {
  const coreDispatch = useCoreDispatch();

  const facet: FacetBuckets = useCoreSelector((state) =>
    selectFacetByDocTypeAndField(state, docType, field),
  );

  const enumValues = useCohortFacetFilterByName(field);
  const currentCohortFilters = useCurrentCohortFilters();
  const prevCohortFilters = usePrevious(currentCohortFilters);
  const prevEnumValues = usePrevious(enumValues);

  useEffect(() => {
    if (
      !facet ||
      !isEqual(prevCohortFilters, currentCohortFilters) ||
      !isEqual(prevEnumValues, enumValues)
    ) {
      coreDispatch(
        fetchFacetByNameGQL({
          field: field,
          docType: docType,
          index: indexType,
          caseFilterSelector: selectCurrentCohortFilters,
        }),
      );
    }
  }, [
    coreDispatch,
    facet,
    field,
    docType,
    indexType,
    prevCohortFilters,
    prevEnumValues,
    enumValues,
    currentCohortFilters,
  ]);

  return {
    data: facet?.buckets,
    error: facet?.error,
    isUninitialized: facet === undefined,
    isFetching: facet?.status === "pending",
    isSuccess: facet?.status === "fulfilled",
    isError: facet?.status === "rejected",
  };
};

type UpdateEnumFiltersFunc = (
  dispatch: ThunkDispatch<any, undefined, UnknownAction>,
  field: string,
  enumerationFilters: EnumOperandValue,
) => void;

/**
 * Adds an enumeration filter to cohort filters
 * @param dispatch - CoreDispatch instance
 * @param enumerationFilters - values to update
 * @param field - field to update
 */
export const updateEnumFilters: UpdateEnumFiltersFunc = (
  dispatch: ThunkDispatch<any, undefined, UnknownAction>,
  field: string,
  enumerationFilters: EnumOperandValue,
) => {
  // undefined just return
  if (enumerationFilters === undefined) return;
  if (enumerationFilters.length > 0) {
    dispatch(
      updateCohortFilter({
        field: field,
        operation: {
          operator: "includes",
          field: field,
          operands: enumerationFilters,
        },
      }),
    );
  } else {
    // completely remove the field
    dispatch(removeCohortFilter(field));
  }
};

export const useRangeFacetBuckets = (args: RangeFacetArgs) => {
  const { currentData, isUninitialized, isFetching, isSuccess, isError } =
    useRangeFacetQuery(args);
  return {
    data: currentData?.buckets,
    error: currentData?.error,
    isUninitialized,
    isFetching,
    isSuccess,
    isError,
  };
};

export const useEnumFacetBuckets = (field: string, args: EnumFacetsArgs) => {
  const { currentData, isUninitialized, isFetching, isSuccess, isError } =
    useEnumFacetsQuery(args);
  return {
    data: currentData?.[field]?.buckets,
    error: currentData?.[field]?.error,
    isUninitialized,
    isFetching,
    isSuccess,
    isError,
  };
};

export const useRangeFacet = (
  field: string,
  ranges: ReadonlyArray<NumericFromTo>,
  { docType, indexType }: { docType: GQLDocType; indexType: GQLIndexType },
) => {
  const cohortFilters = useCohortFacetFilter();
  return useRangeFacetBuckets({
    field,
    ranges,
    docType,
    indexType,
    caseFilters: cohortFilters,
  });
};

// Global Selector for Facet Values
export const useSelectFieldFilter = (field: string): Operation => {
  // get the current filter for this facet
  return useCoreSelector((state) =>
    selectCurrentCohortFiltersByName(state, field),
  );
};

// Update filter hook
export const useUpdateFacetFilter = () => {
  const dispatch = useCoreDispatch();
  // update the filter for this facet
  return (field: string, operation: Operation) => {
    dispatch(updateCohortFilter({ field: field, operation: operation }));
  };
};

// Core ClearFilters hook
export const useClearFilters = () => {
  const dispatch = useCoreDispatch();
  return (field: string) => {
    dispatch(removeCohortFilter(field));
  };
};

// the enum cards on all Cohort Builder tabs and the search box use these same
// args, so RTK sends one request for all of them. It covers every tab because
// the search box needs values from tabs that aren't open
export const useCohortBuilderFacetArgs = (): EnumFacetsArgs => {
  const tabsConfig = useCoreSelector((state) =>
    selectCohortBuilderConfig(state),
  );
  const facets = useCoreSelector((state) => selectFacetDefinition(state));
  const cohortFilters = useCohortFacetFilter();
  const tabFields = Object.values(tabsConfig).flatMap((tab) => tab.facets);
  const fields = getFacetInfo(tabFields, facets.data)
    .filter((facet) => facet.facet_type === "enum")
    .map((facet) => facet.field);
  return {
    fields,
    docType: "cases",
    indexType: "explore",
    filters: cohortFilters,
  };
};

export const useEnumFacetValues = (field: string) => {
  const args = useCohortBuilderFacetArgs();
  return useEnumFacetBuckets(field, args);
};

export const useTotalCounts = ({
  docType,
}: {
  docType: GQLDocType;
}): number => {
  const caseCountName = FacetDocTypeToCountsIndexMap[docType];
  return useCoreSelector((state) =>
    selectTotalCountsByName(state, caseCountName),
  );
};

export const FacetDocTypeToCountsIndexMap: Record<
  GQLDocType,
  keyof TotalCounts
> = {
  cases: "caseCounts",
  files: "fileCounts",
  genes: "genesCounts",
  ssms: "mutationCounts",
  projects: "projectsCounts",
  annotations: "annotationCounts",
};

export const FacetDocTypeToLabelsMap = {
  cases: "Cases",
  files: "Files",
  genes: "Genes",
  ssms: "Mutations",
  projects: "Projects",
  annotations: "Annotations",
};

export const useLocalFilters = (
  field: string,
  docType: GQLDocType,
  selectFieldEnumValues: (field: string) => OperandValue,
  selectLocalFilters: () => FilterSet,
  facetSelector: (state: CoreState, field: string) => FacetBuckets,
) => {
  const coreDispatch = useCoreDispatch();

  const facet: FacetBuckets = useCoreSelector((state) =>
    facetSelector(state, field),
  ); // Facet data is always cached in the coreState

  const enumValues = selectFieldEnumValues(field);
  const localFilters = selectLocalFilters();
  const prevLocalFilters = usePrevious(localFilters);
  const prevEnumValues = usePrevious(enumValues);

  useEffect(() => {
    if (
      !facet ||
      !isEqual(prevLocalFilters, localFilters) ||
      !isEqual(prevEnumValues, enumValues)
    ) {
      coreDispatch(
        fetchFacetByNameGQL({
          field: field,
          docType: docType,
          localFilters,
        }),
      );
    }
  }, [
    coreDispatch,
    facet,
    field,
    localFilters,
    docType,
    prevLocalFilters,
    prevEnumValues,
    enumValues,
  ]);

  return {
    data: facet?.buckets,
    enumFilters: (enumValues as EnumOperandValue)?.map((x) => x.toString()),
    error: facet?.error,
    isUninitialized: facet === undefined,
    isFetching: facet?.status === "pending",
    isSuccess: facet?.status === "fulfilled",
    isError: facet?.status === "rejected",
  };
};
