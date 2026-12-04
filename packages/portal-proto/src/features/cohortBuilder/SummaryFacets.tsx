import { EnumFacet } from "@gff/portal-components";
import { GQLDocType, GQLIndexType } from "@gff/core";
import {
  useClearFilters,
  useTotalCounts,
  useUpdateFacetFilter,
  FacetDocTypeToLabelsMap,
  useEnumFacetBuckets,
  useSelectFieldFilter,
} from "@/features/facets/hooks";
import tw from "tailwind-styled-components";
import { useFieldNameToTitle } from "./queryExpressionHooks";
import { EnumFacetChart } from "../charts/EnumFacetChart";
import { useSearchEnumTerms } from "./hooks";
import { useCohortFacetFilters } from "./utils";

export interface SummaryFacetInfo {
  readonly field: string;
  readonly name: string;
  readonly docType: GQLDocType;
  readonly indexType: GQLIndexType;
}

interface SummaryFacetProps {
  readonly fields: ReadonlyArray<SummaryFacetInfo>;
}

export const SummaryFacetHeader = tw.div`
flex items-start justify-between flex-nowrap px-1.5 border-base- border-b-1`;

export const SummaryFacetHeaderLabel = tw.div`
text-primary-darkest font-heading font-semibold text-[1.25em] wrap-break-word py-2
`;

export const SummaryFacetIconButton = tw.button`
text-red
font-bold
py-2
px-1
rounded
inline-flex
items-center
hover:text-primary-darker
`;

type SummaryFacetQueryOptions = {
  readonly docType: GQLDocType;
  readonly indexType: GQLIndexType;
  readonly fields: ReadonlyArray<string>;
};

const useSummaryFacetValues = (
  field: string,
  { docType, indexType, fields }: SummaryFacetQueryOptions,
) => {
  const cohortFilters = useCohortFacetFilters();
  return useEnumFacetBuckets(field, {
    fields,
    docType,
    indexType,
    filters: cohortFilters,
  });
};

export const SummaryFacets: React.FC<SummaryFacetProps> = ({
  fields,
}: SummaryFacetProps) => {
  const queryOptions: SummaryFacetQueryOptions = {
    docType: fields[0].docType,
    indexType: fields[0].indexType,
    fields: fields.map((entry) => entry.field),
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {fields.map((entry, index) => {
        return (
          <EnumFacet
            field={entry.field}
            valueLabel={FacetDocTypeToLabelsMap[entry.docType]}
            facetName={entry.name}
            startShowingData={false}
            key={`summary-chart-${entry.field}-${index}`}
            hideIfEmpty={false}
            hooks={{
              useUpdateFacetFilters: useUpdateFacetFilter,
              useTotalCounts,
              useClearFilter: useClearFilters,
              useGetEnumFacetData: useSummaryFacetValues,
              useFieldNameToTitle,
              useSearchEnumTerms,
              useGetFacetFilters: useSelectFieldFilter,
            }}
            queryOptions={queryOptions}
            Chart={EnumFacetChart}
            variant="summary"
          />
        );
      })}
    </div>
  );
};

export default SummaryFacets;
