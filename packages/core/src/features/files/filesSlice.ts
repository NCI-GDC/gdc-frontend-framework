import { Middleware, Reducer } from "@reduxjs/toolkit";
import { castDraft } from "immer";
import { endpointSlice } from "../gdcapi";
import { buildCohortGqlOperator, FilterSet } from "src/features/cohort";
import { GdcApiRequest, GdcApiResponse } from "../gdcapi/types";
import { FileDefaults } from "../gdcapi/types";
import { mapFileData } from "./utils";

export const filesApiSlice = endpointSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFiles: builder.query({
      query: (request: GdcApiRequest) => ({
        request,
        endpoint: "files",
        fetchAll: false,
      }),
      transformResponse: (response: GdcApiResponse<FileDefaults>) => {
        if (response.warnings && Object.keys(response.warnings).length > 0)
          return {
            files: [],
            pagination: undefined,
          };

        return {
          files: castDraft(mapFileData(response?.data?.hits ?? [])),
          pagination: response.data.pagination,
        };
      },
    }),
    hasSlideImages: builder.query<
      boolean,
      { cohortFilters: FilterSet; repositoryFilters: FilterSet }
    >({
      query: ({ cohortFilters, repositoryFilters }) => {
        const gqlRepositoryFilters = buildCohortGqlOperator(repositoryFilters);
        return {
          request: {
            size: 0,
            case_filters: buildCohortGqlOperator(cohortFilters),
            filters: {
              op: "and",
              content: [
                {
                  op: "=",
                  content: { field: "files.data_type", value: "Slide Image" },
                },
                ...(gqlRepositoryFilters ? [gqlRepositoryFilters] : []),
              ],
            },
          },
          endpoint: "files",
        };
      },
      transformResponse: (response: GdcApiResponse) =>
        response.data.pagination.total > 0,
    }),
  }),
});
export const { useGetFilesQuery, useHasSlideImagesQuery } = filesApiSlice;

export const filesApiSliceMiddleware = filesApiSlice.middleware as Middleware;
export const filesApiSliceReducerPath: string = filesApiSlice.reducerPath;
export const filesApiReducer: Reducer = filesApiSlice.reducer as Reducer;
