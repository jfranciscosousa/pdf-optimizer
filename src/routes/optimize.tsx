import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/optimize")({
  component: RedirectPage,
});

function RedirectPage() {
  return null;
}
