import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";

// Layout das páginas públicas (não aparece na URL).
export const Route = createFileRoute("/_site")({
  component: () => <SiteLayout />,
});
