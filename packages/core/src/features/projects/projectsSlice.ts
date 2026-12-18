import { Middleware, Reducer } from "@reduxjs/toolkit";
import { endpointSlice } from "../gdcapi";
import {
  GdcApiRequest,
  GdcApiResponse,
  ProjectDefaults,
} from "../gdcapi/types";

export const projectsApiSlice = endpointSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProjects: builder.query({
      query: (request: GdcApiRequest) => ({
        request,
        endpoint: "projects",
        fetchAll: false,
      }),
      transformResponse: (response: GdcApiResponse<ProjectDefaults>) => {
        if (response.data.hits)
          return {
            projectData: [...response.data.hits],
            pagination: response.data.pagination,
          };
        return {
          projectData: undefined,
        };
      },
    }),
    hasControlledAccess: builder.query<boolean, string>({
      query: (projectId) => ({
        request: {
          size: 0,
          filters: {
            op: "and",
            content: [
              {
                op: "=",
                content: {
                  field: "files.cases.project.project_id",
                  value: projectId,
                },
              },
              {
                op: "=",
                content: { field: "files.access", value: "controlled" },
              },
            ],
          },
        },
        endpoint: "files",
      }),
      transformResponse: (response: GdcApiResponse) =>
        response.data.pagination.total > 0,
    }),
  }),
});

export const { useGetProjectsQuery, useHasControlledAccessQuery } =
  projectsApiSlice;

export const projectApiSliceMiddleware =
  projectsApiSlice.middleware as Middleware;
export const projectsApiSliceReducerPath: string = projectsApiSlice.reducerPath;
export const projectsApiReducer: Reducer = projectsApiSlice.reducer as Reducer;
