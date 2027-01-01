import { Skeleton } from "@/components/ui/skeleton";

const AuthFormSkeleton = () => {
  return (
    <div className="w-full max-w-81">
      <p role="status" className="sr-only">
        Loading the sign-in form
      </p>
      <Skeleton className="mx-auto h-6 w-60 max-w-full" />
      <div className="mt-8 grid grid-cols-2 gap-2">
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
      </div>
      <Skeleton className="mt-14 h-4 w-24" />
      <Skeleton className="mt-2 h-11" />
      <Skeleton className="mt-8 h-11" />
    </div>
  );
};

export default AuthFormSkeleton;
