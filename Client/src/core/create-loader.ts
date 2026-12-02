import type { LoaderFunction, LoaderFunctionArgs } from "react-router-dom";
import { queryClientContext } from "./query-client-context";
import type { QueryClient } from "@tanstack/react-query";

type AppLoader<T> = (
  args: Omit<LoaderFunctionArgs, "context">,
  queryClient: QueryClient,
) => T | Promise<T>;

export function createLoader<T>(loader: AppLoader<T>): LoaderFunction {
  return function (args: LoaderFunctionArgs) {
    const queryClient = args.context.get(queryClientContext);
    return loader(args, queryClient) as LoaderFunction;
  };
}
