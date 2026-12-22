import { coreStore } from "src/store";
import { graphqlAPISlice } from "src/features/gdcapi/gdcgraphql";
import { totalCountsApiSlice } from "./totalCountsSlice";

const totalCountsResponse = {
  data: {
    viewer: {
      projects: {
        aggregations: {
          primary_site: { buckets: [{ key: "kidney" }, { key: "lung" }] },
        },
        hits: { total: 70 },
      },
      annotations: { hits: { total: 9000 } },
      repository: { files: { hits: { total: 900 } } },
      explore: {
        cases: { hits: { total: 10000 } },
        genes: { hits: { total: 20000 } },
        ssms: { hits: { total: 30000 } },
      },
    },
  },
};

describe("total counts endpoint", () => {
  let respondTo: () => unknown;
  jest
    .spyOn(global, "fetch")
    .mockImplementation(
      jest.fn(() =>
        Promise.resolve({ ok: true, json: () => respondTo() }),
      ) as jest.Mock,
    );

  const fetchTotalCounts = () =>
    coreStore.dispatch(
      totalCountsApiSlice.endpoints.totalCounts.initiate(undefined, {
        subscribe: false,
      }),
    );

  afterAll(() => {
    coreStore.dispatch(graphqlAPISlice.util.resetApiState());
  });

  beforeEach(() => {
    coreStore.dispatch(graphqlAPISlice.util.resetApiState());
    respondTo = () => totalCountsResponse;
  });

  test("returns the totals", async () => {
    const { data } = await fetchTotalCounts();

    expect(data).toEqual({
      caseCounts: 10000,
      fileCounts: 900,
      genesCounts: 20000,
      mutationCounts: 30000,
      projectsCounts: 70,
      primarySiteCounts: 2,
      annotationCounts: 9000,
    });
  });

  test("fails when the query returns errors", async () => {
    respondTo = () => ({ errors: { counts: "query timed out" } });

    const { error } = await fetchTotalCounts();

    expect(error).toBe(JSON.stringify({ counts: "query timed out" }));
  });
});
