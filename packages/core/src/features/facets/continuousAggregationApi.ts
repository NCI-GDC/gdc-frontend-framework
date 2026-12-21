/**
 * Types and functions to support continuous Aggregations for numeric range data
 */

import { Buckets } from "../gdcapi/types";
import { isObject } from "src/ts-utils";

export interface RangeBuckets {
  readonly range: Buckets;
}

/**
 * Returns true if aggregation object contains a range member.
 * Is a typescript validating function for RangeBucket type
 * @param aggregation - object to test
 * @returns true if object has the members needed for RangeBucket
 */
export const isRangeBucketsAggregation = (
  aggregation: unknown,
): aggregation is RangeBuckets => {
  return !!aggregation && isObject(aggregation) && "range" in aggregation;
};
