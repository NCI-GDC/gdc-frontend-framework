import { GQLIndexType, GQLDocType } from "./types";
import { Bucket } from "../gdcapi/types";

export const convertFacetNameToGQL: (x: string) => string = (x: string) =>
  x.replaceAll(".", "__");

export interface AliasedFieldQuery {
  facetName: string;
  alias?: string;
}

/**
 * Builds a GraphQL request for a set of Fields. This is an improvement on the above
 * as it requested the number of GDC API requests.
 * @param facetNames - array of \{ facetNames, and optionally an alias\}
 * @param docType - "cases" | "files" | "genes" | "projects" | "ssms" | "annotations"
 * @param index - which GraphQL index to query
 * @param useCaseFilters - whether to use case filters or not
 */
export const buildGraphGLBucketsQuery = (
  facetNames: ReadonlyArray<AliasedFieldQuery>,
  docType: GQLDocType,
  index?: GQLIndexType,
  useCaseFilters = false,
): string => {
  const queriedFacets = facetNames.map((facet: AliasedFieldQuery) => {
    return facet.alias !== undefined
      ? `${convertFacetNameToGQL(facet.alias)} : ${convertFacetNameToGQL(
          facet.facetName,
        )}`
      : convertFacetNameToGQL(facet.facetName);
  });

  if (index === undefined)
    return `
    query QueryBucketCounts($caseFilters: FiltersArgument, $filters: FiltersArgument) {
     viewer {
             ${docType} {
              aggregations(
                case_filters: $caseFilters,
                filters:$filters,
                aggregations_filter_themselves: false
              ) {
                 ${queriedFacets
                   .map((x) => {
                     return x + "{buckets { doc_count key }}";
                   })
                   .join(", ")}
                }
           }
        }
     }`;
  else
    return `query QueryBucketCounts(${
      useCaseFilters ? "$case_filters: FiltersArgument, " : ""
    }$filters: FiltersArgument) {
      viewer {
          ${index} {
            ${docType} {
              aggregations(
                ${useCaseFilters ? "case_filters: $case_filters," : ""}
                filters:$filters,
                aggregations_filter_themselves: false
              ) {
                 ${queriedFacets
                   .map((x) => {
                     return x + "{buckets { doc_count key }}";
                   })
                   .join(", ")}
              }
            }
          }
        }
      }
  `;
};

export interface FacetBucketsResult {
  readonly buckets?: Record<string, number>;
  readonly error?: string;
}

export const bucketsToCounts = (
  buckets: ReadonlyArray<Bucket>,
): Record<string, number> =>
  Object.fromEntries(buckets.map(({ key, doc_count }) => [key, doc_count]));
