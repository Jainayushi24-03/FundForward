"use client";
import { Button } from "../components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main role="alert">
    <h1>We couldn't load this page.</h1>
    <Button onClick={reset}>Try again</Button>
  </main>;
}
