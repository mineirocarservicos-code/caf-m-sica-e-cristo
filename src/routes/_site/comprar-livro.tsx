import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/comprar-livro")({
  component: () => <Navigate to="/livro" replace />,
});
