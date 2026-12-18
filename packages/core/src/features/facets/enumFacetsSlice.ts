import { GraphQLApiResponse, graphqlAPISlice } from "../gdcapi/gdcgraphql";
import { buildCohortGqlOperator, FilterSet } from "../cohort";
import {
  bucketsToCounts,
  buildGraphGLBucketsQuery,
  convertFacetNameToGQL,
  FacetBucketsResult,
} from "./facetApiGQL";
import { GQLIndexType, GQLDocType } from "./types";
import { isBucketsAggregation } from "../gdcapi/utils";
import { ERROR_UNHANDLED_AGGREGATION } from "../../constants";

export interface EnumFacetsArgs {
  readonly fields: ReadonlyArray<string>;
  readonly docType: GQLDocType;
  readonly indexType: GQLIndexType;
  readonly caseFilters?: FilterSet;
  readonly filters?: FilterSet;
}

export const enumFacetsApiSlice = graphqlAPISlice.injectEndpoints({
  endpoints: (builder) => ({
    enumFacets: builder.query<
      Record<string, FacetBucketsResult>,
      EnumFacetsArgs
    >({
      query: ({ fields, docType, indexType, caseFilters, filters }) => {
        // the API wants the field without its doc type, and the alias keeps the full name
        const aliasedFields = fields.map((field) => ({
          facetName: field.replace(`${docType}.`, ""),
          alias: field,
        }));
        const hasCaseFilters = caseFilters !== undefined;
        return {
          graphQLQuery: buildGraphGLBucketsQuery(
            aliasedFields,
            docType,
            indexType,
            hasCaseFilters,
          ),
          graphQLFilters: {
            case_filters: buildCohortGqlOperator(caseFilters),
            filters: buildCohortGqlOperator(filters),
          },
        };
      },
      transformResponse: (
        response: GraphQLApiResponse<any>,
        _,
        { fields, docType, indexType },
      ) => {
        if (response.errors && Object.keys(response.errors).length > 0) {
          const error = JSON.stringify(response.errors);
          return Object.fromEntries(fields.map((field) => [field, { error }]));
        }

        const aggregations =
          response.data?.viewer?.[indexType]?.[docType]?.aggregations;
        return Object.fromEntries(
          fields.map((field) => {
            const aggregation = aggregations?.[convertFacetNameToGQL(field)];
            if (isBucketsAggregation(aggregation)) {
              return [field, { buckets: bucketsToCounts(aggregation.buckets) }];
            }
            return [field, { error: ERROR_UNHANDLED_AGGREGATION }];
          }),
        );
      },
    }),
  }),
});

export const { useEnumFacetsQuery } = enumFacetsApiSlice;
