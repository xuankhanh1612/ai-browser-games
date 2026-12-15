import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RunPlayer } from "@/components/run-player";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  gameDefinitions,
  getGameDefinition,
  getRunLeaders,
  getRunsByGame,
  type GameSlug
} from "@/lib/games";
import { shareImage } from "@/lib/site";
import styles from "./game.module.css";

type GamePageProps = {
  params: Promise<{ game: string }>;
};

export function generateStaticParams() {
  // Only export pages for games that already have committed runs — a newly
  // added game definition must not 404 the static build before its data is
  // generated (pnpm generate:games-together / generate:games-other).
  const byGame = getRunsByGame();
  return gameDefinitions
    .filter((game) => (byGame[game.slug] ?? []).length > 0)
    .map((game) => ({ game: game.slug }));
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { game: slug } = await params;
  const game = getGameDefinition(slug);

  if (!game) {
    return {};
  }

  return {
    title: game.title,
    description: game.description,
    alternates: { canonical: `/${game.slug}` },
    openGraph: {
      title: `${game.title} · AI Browser Games`,
      description: game.description,
      url: `/${game.slug}`,
      // A child openGraph replaces the layout's, so the share image must be
      // restated here (see shareImage in lib/site.ts).
      images: [shareImage]
    }
  };
}

// The page is statically exported (GitHub Pages), so it cannot read
// searchParams here. RunPlayer picks up ?model=<id> on the client instead.
export default async function GamePage({ params }: GamePageProps) {
  const { game: slug } = await params;
  const game = getGameDefinition(slug);

  if (!game) {
    notFound();
  }

  const runs = getRunsByGame()[game.slug as GameSlug];

  if (!runs || runs.length === 0) {
    notFound();
  }

  const figIndex = gameDefinitions.findIndex((g) => g.slug === game.slug) + 1;
  const initialId = getRunLeaders(runs).cheapest?.id ?? runs[0].id;

  return (
    <div className={styles.shell}>
      <SiteHeader />

      <main>
        <section className={styles.chapterHead}>
          <Link href={`/?game=${game.slug}#explore`} className={styles.back}>
            ← All builds
          </Link>
          <p className={styles.eyebrow}>
            Fig. {String(figIndex).padStart(2, "0")} / {game.name}
          </p>
          <h1 className={styles.title}>{game.title}</h1>
          <p className={styles.description}>{game.description}</p>
        </section>

        <RunPlayer runs={runs} initialId={initialId} />
      </main>

      <SiteFooter />
    </div>
  );
}
