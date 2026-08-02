import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-rais flex min-h-[70vh] flex-col items-center justify-center gap-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="text-4xl">Page Not Found</h1>
      <p className="max-w-md text-stone">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Button asChild size="lg">
        <Link href="/collections">Continue Shopping</Link>
      </Button>
    </div>
  );
}
