import { GraphQLApiResponse, graphqlAPISlice } from "../gdcapi/gdcgraphql";
import { buildCohortGqlOperator, FilterSet } from "../cohort";
import {
  bucketsToCounts,
  convertFacetNameToGQL,
  FacetBucketsResult,
} from "./facetApiGQL";
import { GQLIndexType, GQLDocType } from "./types";
import { isRangeBucketsAggregation } from "./continuousAggregationApi";
import { NumericFromTo } from "../gdcapi/filters";
import { ERROR_UNHANDLED_AGGREGATION } from "../../constants";

export const buildContinuousAggregationRangeOnlyQuery = (
  field: string,
  itemType: GQLDocType,
  indexType: GQLIndexType,
  alias?: string,
): string => {
  const queriedFacet =
    alias !== undefined
      ? `${convertFacetNameToGQL(alias)} : ${convertFacetNameToGQL(field)}`
      : convertFacetNameToGQL(field);

  return `
  query ContinuousAggregationQuery($caseFilters: FiltersArgument, $filters: FiltersArgument, $filters2: FiltersArgument) {
  viewer {
    ${indexType} {
      ${itemType} {
        aggregations(case_filters: $caseFilters, filters: $filters) {
          ${queriedFacet} {
           stats {
                Min : min
                Max: max
                Mean: avg
                SD: std_deviation
                count
            }
            range(ranges: $filters2) {
              buckets {
                doc_count
                key
              }
            }
          }
        }
      }
    }
  }
}
`;
};

export interface RangeFacetArgs {
  readonly field: string;
  readonly ranges: ReadonlyArray<NumericFromTo>;
  readonly docType: GQLDocType;
  readonly indexType: GQLIndexType;
  readonly caseFilters?: FilterSet;
  readonly filters?: FilterSet;
}

export const rangeFacetApiSlice = graphqlAPISlice.injectEndpoints({
  endpoints: (builder) => ({
    rangeFacet: builder.query<FacetBucketsResult, RangeFacetArgs>({
      query: ({ field, ranges, docType, indexType, caseFilters, filters }) => ({
        graphQLQuery: buildContinuousAggregationRangeOnlyQuery(
          field.replace(`${docType}.`, ""),
          docType,
          indexType,
          field,
        ),
        graphQLFilters: {
          caseFilters: buildCohortGqlOperator(caseFilters) ?? {},
          filters: buildCohortGqlOperator(filters) ?? {},
          filters2: { op: "range", content: [{ ranges }] },
        },
      }),
      transformResponse: (
        response: GraphQLApiResponse<any>,
        _,
        { field, docType, indexType },
      ) => {
        if (response.errors && Object.keys(response.errors).length > 0) {
          return { error: JSON.stringify(response.errors) };
        }

        const aggregation =
          response.data?.viewer?.[indexType]?.[docType]?.aggregations?.[
            convertFacetNameToGQL(field)
          ];
        if (!isRangeBucketsAggregation(aggregation)) {
          return { error: ERROR_UNHANDLED_AGGREGATION };
        }
        return { buckets: bucketsToCounts(aggregation.range.buckets) };
      },
    }),
  }),
});

export const { useRangeFacetQuery } = rangeFacetApiSlice;
