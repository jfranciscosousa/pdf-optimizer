import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/merge")({
  component: RedirectPage,
});

function RedirectPage() {
  return null;
}
