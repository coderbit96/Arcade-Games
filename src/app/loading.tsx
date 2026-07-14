import { LoadingAnimation } from "@/components/ui/loading-animation";

export default function Loading() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-20">
      <LoadingAnimation />
    </main>
  );
}
