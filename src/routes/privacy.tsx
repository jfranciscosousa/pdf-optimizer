import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  component: RedirectPage,
});

function RedirectPage() {
  return null;
}
