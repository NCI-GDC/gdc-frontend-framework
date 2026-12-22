import {
  GraphQLApiResponse,
  graphqlAPISlice,
} from "src/features/gdcapi/gdcgraphql";

const CountsGraphQLQuery = `
  query totalCountsQuery($filters: FiltersArgument) {
  viewer {
      projects {
      aggregations {
        primary_site {
          buckets {
            key
          }
        }
      }
      hits(first: 0) {
        total
      }
    }
    annotations {
      hits(first: 0) {
        total
      }
    }
    repository {
      files {
        hits(case_filters: $filters, first: 0) {
          total
        }
      }
    },
    explore {
      cases {
        hits(case_filters: $filters, first: 0) {
          total
        }
      },
      genes {
        hits(case_filters: $filters, first: 0) {
          total
        }
      },
      ssms {
        hits(case_filters: $filters, first: 0) {
          total
        }
      }
    }
  }
}`;

export interface TotalCounts {
  readonly caseCounts: number;
  readonly fileCounts: number;
  readonly genesCounts: number;
  readonly mutationCounts: number;
  readonly projectsCounts: number;
  readonly primarySiteCounts: number;
  readonly annotationCounts: number;
}

export const totalCountsApiSlice = graphqlAPISlice.injectEndpoints({
  endpoints: (builder) => ({
    totalCounts: builder.query<TotalCounts, void>({
      queryFn: async (_args, _queryApi, _extraOptions, fetchWithBQ) => {
        const result = await fetchWithBQ({
          graphQLQuery: CountsGraphQLQuery,
          graphQLFilters: {},
        });
        if (result.error) return { error: result.error };

        const response = result.data as GraphQLApiResponse<any>;
        if (response.errors && Object.keys(response.errors).length > 0)
          return { error: JSON.stringify(response.errors) };

        return {
          data: {
            caseCounts: response.data.viewer.explore.cases.hits.total,
            genesCounts: response.data.viewer.explore.genes.hits.total,
            mutationCounts: response.data.viewer.explore.ssms.hits.total,
            fileCounts: response.data.viewer.repository.files.hits.total,
            projectsCounts: response.data.viewer.projects.hits.total,
            primarySiteCounts:
              response.data.viewer.projects.aggregations.primary_site.buckets
                .length,
            annotationCounts: response.data.viewer.annotations.hits.total,
          },
        };
      },
    }),
  }),
});

export const { useTotalCountsQuery } = totalCountsApiSlice;
