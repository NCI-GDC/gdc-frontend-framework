import { useDeepCompareEffect } from "use-deep-compare";
import MiniSearch from "minisearch";
import {
  selectCohortBuilderConfig,
  useCoreSelector,
  selectFacetDefinition,
  fieldNameToTitle,
  useEnumFacetsQuery,
} from "@gff/core";
import { getFacetInfo, upload_facets } from "@/features/cohortBuilder/utils";
import { useCohortBuilderFacetArgs } from "../facets/hooks";

export const STOP_WORDS = new Set(["of", "or"]);
export const TOKENIZE_STRING = /[\n\r\s,\-_]+/u;

export interface FacetSearchDocument {
  name: string;
  category: string;
  categoryKey: string;
  description: string;
  enum: string[];
}

export const miniSearch = new MiniSearch<FacetSearchDocument>({
  fields: ["name", "description", "enum"], // fields to index for full-text search
  storeFields: ["name", "category", "categoryKey", "description", "enum", "id"], // fields to return with search results
  tokenize: (string) => string.split(TOKENIZE_STRING), // indexing tokenizer
  processTerm: (term) => (STOP_WORDS.has(term) ? null : term.toLowerCase()), // index term processing
  searchOptions: {
    boost: {
      name: 1.5,
    },
  },
});

export const useFacetSearch = (): MiniSearch<FacetSearchDocument> => {
  const tabsConfig = useCoreSelector((state) =>
    selectCohortBuilderConfig(state),
  );
  const facets = useCoreSelector((state) => selectFacetDefinition(state));

  const args = useCohortBuilderFacetArgs();
  // there are no fields until the facet dictionary loads
  const { currentData: facetResults } = useEnumFacetsQuery(args, {
    skip: args.fields.length === 0,
  });

  useDeepCompareEffect(() => {
    miniSearch.removeAll();

    const searchDocuments = [];

    Object.entries(tabsConfig).forEach(([categoryKey, category]) => {
      getFacetInfo(category.facets, {
        ...(facets.data || {}),
        ...upload_facets,
      }).forEach((facet) => {
        const result = facetResults?.[facet.field];
        searchDocuments.push({
          name: facet.name ?? fieldNameToTitle(facet.field),
          enum: Object.keys(result?.buckets || {}),
          category: category.label,
          categoryKey,
          description: facet.description,
          id: facet.field,
        });
      });
    });

    miniSearch.addAll(searchDocuments);
  }, [tabsConfig, facetResults, facets]);

  return miniSearch;
};

export const useFacetTabLoaded = (tab: string) => {
  const tabsConfig = useCoreSelector((state) =>
    selectCohortBuilderConfig(state),
  );
  const args = useCohortBuilderFacetArgs();
  // there are no fields until the facet dictionary loads
  const { isSuccess, isFetching } = useEnumFacetsQuery(args, {
    skip: args.fields.length === 0,
  });
  const facetTab = tabsConfig[tab];

  if (tab === "custom" || tab === "genomic_filters") {
    return true;
  }

  if (facetTab?.facets === undefined) {
    return false;
  }

  return isSuccess && !isFetching;
};
