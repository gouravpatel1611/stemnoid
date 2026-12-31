import { RouterProvider } from "react-router/dom";
import { DataProvider } from "@/data/DataProvider";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { DialogProvider } from "@/shared/ui/DialogProvider";
import { ToastProvider } from "@/shared/ui/ToastProvider";
import { router } from "./router";

export const App = () => (
  <ThemeProvider><AuthProvider><DataProvider><ToastProvider><DialogProvider><RouterProvider router={router} /></DialogProvider></ToastProvider></DataProvider></AuthProvider></ThemeProvider>
);
