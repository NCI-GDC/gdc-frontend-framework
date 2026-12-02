/**
 * Types and functions to support continuous Aggregations for numeric range data
 */

import { bucketsToCounts, FacetBucketsResult } from "./facetApiGQL";
import { ERROR_UNHANDLED_AGGREGATION } from "../../constants";
import { Buckets, Stats } from "../gdcapi/types";
import { isObject } from "src/ts-utils";

export interface RangeBuckets extends Stats {
  readonly range: Buckets;
}

/**
 * Returns true if aggregation object contains both a range and a stats member.
 * Is a typescript validating function for RangeBucket type
 * @param aggregation - object to test
 * @returns true if object has the members needed for RangeBucket
 */
export const isRangeBucketsAggregation = (
  aggregation: unknown,
): aggregation is RangeBuckets => {
  return (
    !!aggregation &&
    isObject(aggregation) &&
    "range" in aggregation &&
    "stats" in aggregation
  );
};

export const parseRangeAggregation = (
  aggregation: unknown,
): FacetBucketsResult =>
  isRangeBucketsAggregation(aggregation)
    ? { buckets: bucketsToCounts(aggregation.range.buckets) }
    : { error: ERROR_UNHANDLED_AGGREGATION };
