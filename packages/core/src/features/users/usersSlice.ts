import { createAction } from "@reduxjs/toolkit";
import { isEqual, mapValues } from "lodash";
import { coreCreateApiWithoutUserAuthTag } from "src/coreCreateApi";
import { CoreState } from "src/store";
import { GDC_AUTH } from "../../constants";

export interface UserInfo {
  projects: {
    phs_ids: Record<string, Array<string>>;
    gdc_ids: Record<string, Array<string>>;
  };
  username: string;
}

export interface UserAuthResponse<D> {
  readonly data: D;
  readonly status: number;
}

export async function fetchAuth({
  endpoint,
  isJSON = false,
}: {
  endpoint: string;
  isJSON: boolean;
}) {
  const response = await fetch(`${GDC_AUTH}/${endpoint}`, {
    credentials: "same-origin",
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (response.ok) {
    return {
      data: isJSON ? await response.json() : await response.text(),
      status: response.status,
    };
  }

  return {
    status: response.status,
    data: null,
  };
}

// /auth/user returns each project's permissions in no fixed order
export const sortPermissions = (
  response: UserAuthResponse<UserInfo>,
): UserAuthResponse<UserInfo> => {
  if (response.data === null) return response;
  const projects = mapValues(response.data.projects, (ids) =>
    mapValues(ids, (permissions) => [...permissions].sort()),
  );
  return { ...response, data: { ...response.data, projects } };
};

const userAuthApi = coreCreateApiWithoutUserAuthTag({
  reducerPath: "userAuthApi",
  refetchOnFocus: true,
  refetchOnMountOrArgChange: 1800,
  baseQuery: async ({ endpoint, isJSON }) => {
    try {
      const result = await fetchAuth({ endpoint, isJSON });
      // a 401 just means not logged in and any other error status is a real failure
      if (result.status >= 400 && result.status !== 401)
        return { error: { status: result.status } };
      return { data: result };
    } catch (error) {
      return { error: { status: "FETCH_ERROR", error: String(error) } };
    }
  },
  endpoints: (builder) => ({
    fetchToken: builder.query<UserAuthResponse<string>, void>({
      query: () => ({ endpoint: "token/refresh" }),
    }),
    fetchUserDetails: builder.query<UserAuthResponse<UserInfo>, void>({
      query: () => ({ endpoint: "user", isJSON: true }),
      transformResponse: sortPermissions,
    }),
  }),
});

export const userAuthChanged = createAction("userAuth/changed");

const selectUserDetails = userAuthApi.endpoints.fetchUserDetails.select();

// undefined until /auth/user first answers, null when it answers 401 (logged out)
export const selectUserAuth = (
  state: CoreState,
): UserInfo | null | undefined => {
  const response = selectUserDetails(state).data;
  return response?.data;
};

// before is undefined until /auth/user first answers, and that answer isn't a login or logout
export const isUserAuthChange = (
  before: UserInfo | null | undefined,
  after: UserInfo | null | undefined,
): boolean => before !== undefined && !isEqual(before, after);

export const {
  useFetchUserDetailsQuery,
  useLazyFetchTokenQuery,
  useLazyFetchUserDetailsQuery,
} = userAuthApi;
export const userAuthApiMiddleware = userAuthApi.middleware;
export const userAuthApiReducerPath = userAuthApi.reducerPath;
export const userAuthApiReducer = userAuthApi.reducer;
