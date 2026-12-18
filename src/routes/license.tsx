import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/license")({
  component: RedirectPage,
});

function RedirectPage() {
  return null;
}
