import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { games, getGame } from "@/data/games";

const SnakeGamePage = dynamic(() =>
  import("@/components/games/snake/snake-game-page").then(
    (module) => module.SnakeGamePage,
  ),
  { loading: GameLoadingCard },
);
const TicTacToePage = dynamic(() =>
  import("@/components/games/tic-tac-toe/tic-tac-toe-page").then(
    (module) => module.TicTacToePage,
  ),
  { loading: GameLoadingCard },
);
const LudoPage = dynamic(() =>
  import("@/components/games/ludo/ludo-page").then((module) => module.LudoPage),
  { loading: GameLoadingCard },
);

function GameLoadingCard() {
  return (
    <main className="flex-1">
      <PageContainer className="py-8 md:py-12">
        <Card
          role="status"
          aria-live="polite"
          className="grid min-h-64 place-items-center p-6 text-center"
        >
          <div>
            <div className="mx-auto size-12 animate-pulse rounded-md border border-cyan-300/30 bg-cyan-300/10" />
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
              Loading game
            </p>
          </div>
        </Card>
      </PageContainer>
    </main>
  );
}

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export default async function GamePage({
  params,
}: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const game = getGame(slug);

  if (!game) {
    notFound();
  }

  switch (game.slug) {
    case "snake":
      return <SnakeGamePage />;
    case "tic-tac-toe":
      return <TicTacToePage />;
    case "ludo":
      return <LudoPage />;
  }
}
