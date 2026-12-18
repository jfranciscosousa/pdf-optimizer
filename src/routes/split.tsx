import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/split")({
  component: RedirectPage,
});

function RedirectPage() {
  return null;
}
