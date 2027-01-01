"use client";
import StatusPage from "@/components/StatusPage";

const Error = ({ reset }: { error: Error & { digest?: string }; reset: () => void }) => {
  return (
    <StatusPage
      title="This page couldn't load"
      message="If you were opening a document, it may have been deleted, or you may not have access to it."
      onRetry={reset}
    />
  );
};

export default Error;
