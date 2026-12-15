import {
  EnumOperandValue,
  FilterSet,
  Operation,
  useCoreSelector,
  selectCurrentCohortFilters,
  selectFacetDefinition,
  usePrevious,
  NumericFromTo,
  FetchDataActionCreator,
  selectCurrentCohortId,
  UseAppDataHook,
  UseAppDataResponse,
} from "@gff/core";
import { useCallback, useEffect } from "react";
import { ThunkDispatch, AnyAction } from "@reduxjs/toolkit";
import isEqual from "lodash/isEqual";
import { ActionCreatorWithPayload } from "@reduxjs/toolkit";
import {
  useEnumFacetBuckets,
  useRangeFacetBuckets,
} from "@/features/facets/hooks";
import { AppDataSelector } from "@/features/repositoryApp/appApi";
import { getDefaultFacets } from "@/features/repositoryApp/repositoryConfigSlice";
import { getFacetInfo } from "@/features/cohortBuilder/utils";

import {
  useAppSelector,
  useAppDispatch,
} from "@/features/repositoryApp/appApi";
import {
  selectFilters,
  selectFiltersByName,
  updateRepositoryFilter,
  removeRepositoryFilter,
  clearRepositoryFilters,
} from "@/features/repositoryApp/repositoryFiltersSlice";
import {
  toggleFilter,
  toggleAllFilters,
  selectFilterExpanded,
  selectAllFiltersCollapsed,
} from "./repositoryFilterExpandedSlice";

export const useRepositoryFilters = (): FilterSet => {
  return useAppSelector((state) => selectFilters(state));
};

/**
 * removes the filter from the repository current/active filters
 */
export const useClearRepositoryFilters = () => {
  const dispatch = useAppDispatch();
  return (field: string) => {
    dispatch(removeRepositoryFilter(field));
  };
};

export const useClearAllRepositoryFilters = () => {
  const dispatch = useAppDispatch();
  return useCallback(() => {
    dispatch(clearRepositoryFilters());
  }, [dispatch]);
};

export const useToggleExpandFilter = () => {
  const dispatch = useAppDispatch();
  return (field: string, expanded: boolean) => {
    dispatch(toggleFilter({ field, expanded }));
  };
};

export const useToggleAllProjectFilters = () => {
  const dispatch = useAppDispatch();
  return (expanded: boolean) => {
    dispatch(toggleAllFilters(expanded));
  };
};

export const useFilterExpandedState = (field: string) => {
  return useAppSelector((state) => selectFilterExpanded(state, field));
};

export const useAllFiltersCollapsed = () => {
  return useAppSelector((state) => selectAllFiltersCollapsed(state));
};

type updateEnumFiltersFunc = (
  enumerationFilters: EnumOperandValue,
  field: string,
  dispatch: ThunkDispatch<any, undefined, AnyAction>,
  updateFilter: ActionCreatorWithPayload<
    { field: string; operation: Operation },
    string
  >,
  removeFilter: ActionCreatorWithPayload<string, string>,
) => void;
/**
 * Adds an enumeration filter to cohort filters
 * @param dispatch - CoreDispatch instance
 * @param enumerationFilters - values to update
 * @param field - field to update
 * @param updateFilter - action to update a filter's operands
 * @param removeFilter - action to remove a filter
 */
// TODO: this is can be used for all Enum Facets and needs be moved to facets/hooks
export const updateEnumerationFilters: updateEnumFiltersFunc = (
  enumerationFilters: EnumOperandValue,
  field: string,
  dispatch: ThunkDispatch<any, undefined, AnyAction>,
  updateFilter: ActionCreatorWithPayload<
    { field: string; operation: Operation },
    string
  >,
  removeFilter: ActionCreatorWithPayload<string, string>,
) => {
  // undefined just return
  if (enumerationFilters === undefined) return;
  if (enumerationFilters.length > 0) {
    dispatch(
      updateFilter({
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
    dispatch(removeFilter(field));
  }
};

export const useRepositoryEnumData = (field: string) => {
  const defaultFacets = getDefaultFacets();
  const facets = useCoreSelector((state) => selectFacetDefinition(state));
  // default cards share one request. Each custom card has its own, so adding
  // or removing one doesn't reload the others
  const fields = defaultFacets.includes(field)
    ? getFacetInfo(defaultFacets, facets.data)
        .filter((facet) => facet.facet_type === "enum")
        .map((facet) => facet.field)
    : [field];
  const cohortFilters = useCoreSelector((state) =>
    selectCurrentCohortFilters(state),
  );
  const repositoryFilters = useRepositoryFilters();
  return useEnumFacetBuckets(field, {
    fields,
    docType: "files",
    indexType: "repository",
    caseFilters: cohortFilters,
    filters: repositoryFilters,
  });
};

export const useRepositoryRangeFacet = (
  field: string,
  ranges: ReadonlyArray<NumericFromTo>,
) => {
  const cohortFilters = useCoreSelector((state) =>
    selectCurrentCohortFilters(state),
  );
  const repositoryFilters = useRepositoryFilters();
  return useRangeFacetBuckets({
    field,
    ranges,
    docType: "files",
    indexType: "repository",
    caseFilters: cohortFilters,
    filters: repositoryFilters,
  });
};

export const useUpdateRepositoryFacetFilter = () => {
  const dispatch = useAppDispatch();
  // update the filter for this facet
  return useCallback(
    (field: string, operation: Operation) => {
      dispatch(updateRepositoryFilter({ field: field, operation: operation }));
    },
    [dispatch],
  );
};

export const useRemoveRepositoryFacetFilter = () => {
  const dispatch = useAppDispatch();
  // update the filter for this facet
  return useCallback(
    (field: string) => {
      dispatch(removeRepositoryFilter(field));
    },
    [dispatch],
  );
};

//  Selector Hooks for getting repository filters by name
export const useSelectFieldFilter = (field: string): Operation => {
  return useAppSelector((state) => selectFiltersByName(state, field));
};

export const useClearLocalFilterWhenCohortChanges = (): void => {
  const cohortId = useCoreSelector((state) => selectCurrentCohortId(state));

  const appDispatch = useAppDispatch();
  const prevId = usePrevious(cohortId);

  useEffect(() => {
    if (prevId && !isEqual(prevId, cohortId)) {
      appDispatch(clearRepositoryFilters());
    }
  }, [prevId, cohortId, appDispatch]);
};

export const createUseAppDataHook = <P, C, A, T>(
  fetchDataActionCreator: FetchDataActionCreator<P, C, A>,
  dataSelector: AppDataSelector<T>,
): UseAppDataHook<P, C, T> => {
  return (params: P, config?: C): UseAppDataResponse<T> => {
    const appDispatch = useAppDispatch();
    const { data, status, error } = useAppSelector(dataSelector);
    const action = fetchDataActionCreator(params, config);
    const prevParams = usePrevious<P>(params);

    useEffect(() => {
      if (status === "uninitialized" || !isEqual(prevParams, params)) {
        // createDispatchHook types forces the input to AnyAction, which is
        // not compatible with thunk actions. hence, the `as any` cast. ;(
        appDispatch(action as any); // eslint-disable-line
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, appDispatch, action, params, prevParams]);
    return {
      data,
      error,
      isUninitialized: status === "uninitialized",
      isFetching: status === "pending",
      isSuccess: status === "fulfilled",
      isError: status === "rejected",
    };
  };
};
