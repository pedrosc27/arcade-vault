import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    // The form reads the URL, so it is not prerendered. The empty wrapper keeps its space.
    <Suspense fallback={<div className="av-auth-wrap" />}>
      <AuthForm />
    </Suspense>
  );
}
