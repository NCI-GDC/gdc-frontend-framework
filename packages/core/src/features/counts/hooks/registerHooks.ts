import CountHookRegistry from "../countHooksRegistry";
import { useSequenceReadCaseCountQuery } from "./sequenceReadCaseCount";
import { useSsmsCaseCountQuery } from "./ssmsCaseCount";
import { useCnvOrSsmCaseCountQuery } from "./cnvOrSsmCaseCount";
import { useGeneExpressionCaseCountQuery } from "./geneExpressionCaseCount";
import { useMafFileCountQuery } from "./mafFileCount";

// register Default Hooks for various Counts
export const registerDefaultCountsHooks = () => {
  const instance = CountHookRegistry.getInstance();
  // register the default hooks.
  try {
    instance.registerHook(
      "sequenceReadCaseCount",
      useSequenceReadCaseCountQuery,
    );
    instance.registerHook("ssmCaseCount", useSsmsCaseCountQuery);
    instance.registerHook("cnvOrSsmCaseCount", useCnvOrSsmCaseCountQuery);
    instance.registerHook(
      "geneExpressionCaseCount",
      useGeneExpressionCaseCountQuery,
    );
    instance.registerHook("mafFileCount", useMafFileCountQuery);
  } catch (error: any) {
    console.error(error.message);
  }
};
