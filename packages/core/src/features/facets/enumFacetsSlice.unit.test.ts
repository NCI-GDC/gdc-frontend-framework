import { enumFacetsApiSlice } from "./enumFacetsSlice";
import { coreStore } from "../../store";
import { graphqlAPISlice } from "../gdcapi/gdcgraphql";

const genesResponse = {
  data: {
    viewer: {
      explore: {
        genes: {
          aggregations: {
            genes__biotype: {
              buckets: [
                { key: "protein_coding", doc_count: 10 },
                { key: "lncRNA", doc_count: 3 },
              ],
            },
            genes__is_cancer_gene_census: {
              buckets: [{ key: "1", doc_count: 5 }],
            },
          },
        },
      },
    },
  },
};

const projectsResponse = {
  data: {
    viewer: {
      projects: {
        aggregations: {
          projects__primary_site: {
            buckets: [
              { key: "Breast", doc_count: 12 },
              { key: "Lung", doc_count: 9 },
            ],
          },
        },
      },
    },
  },
};

describe("enum facets endpoint", () => {
  let respondTo: () => unknown;
  jest
    .spyOn(global, "fetch")
    .mockImplementation(
      jest.fn(() =>
        Promise.resolve({ ok: true, json: () => respondTo() }),
      ) as jest.Mock,
    );

  const fetchGenesFacets = () =>
    coreStore.dispatch(
      enumFacetsApiSlice.endpoints.enumFacets.initiate(
        {
          fields: ["genes.biotype", "genes.is_cancer_gene_census"],
          docType: "genes",
          indexType: "explore",
        },
        { subscribe: false },
      ),
    );

  afterAll(() => {
    coreStore.dispatch(graphqlAPISlice.util.resetApiState());
  });

  beforeEach(() => {
    coreStore.dispatch(graphqlAPISlice.util.resetApiState());
    respondTo = () => genesResponse;
  });

  test("returns the counts for each field", async () => {
    const { data } = await fetchGenesFacets();

    expect(data).toEqual({
      "genes.biotype": { buckets: { protein_coding: 10, lncRNA: 3 } },
      "genes.is_cancer_gene_census": { buckets: { "1": 5 } },
    });
  });

  test("returns the counts for a doc type without an index", async () => {
    respondTo = () => projectsResponse;

    const { data } = await coreStore.dispatch(
      enumFacetsApiSlice.endpoints.enumFacets.initiate(
        { fields: ["projects.primary_site"], docType: "projects" },
        { subscribe: false },
      ),
    );

    expect(data).toEqual({
      "projects.primary_site": { buckets: { Breast: 12, Lung: 9 } },
    });
  });

  test("returns an error for each field when the query returns errors", async () => {
    respondTo = () => ({ errors: { filters: "bad filter" } });

    const { data } = await fetchGenesFacets();

    expect(data).toEqual({
      "genes.biotype": { error: JSON.stringify({ filters: "bad filter" }) },
      "genes.is_cancer_gene_census": {
        error: JSON.stringify({ filters: "bad filter" }),
      },
    });
  });
});
