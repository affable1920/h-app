import { QueryClient } from "@tanstack/react-query";
import { createContext } from "react-router-dom";

export const queryClientContext = createContext<QueryClient>();
