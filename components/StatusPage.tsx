import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";

interface StatusPageProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

const StatusPage = ({ title, message, onRetry }: StatusPageProps) => {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-white px-6 text-center">
      <Image src="/logo.svg" alt="Quill" width={48} height={48} />
      <h1 className="mt-6 text-2xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-md text-muted-foreground">{message}</p>
      <div className="mt-6 flex gap-3">
        <Button asChild variant={onRetry ? "outline" : "default"}>
          <Link href="/">Go to documents</Link>
        </Button>
        {onRetry && <Button onClick={onRetry}>Try again</Button>}
      </div>
    </main>
  );
};

export default StatusPage;
