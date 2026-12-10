import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PILLARS, PILLAR_BY_SLUG, type PillarSlug } from "@/data/pillars";
import PillarStub from "@/components/PillarStub";
import CareerPage from "@/components/career/CareerPage";
import ExplorationPage from "@/components/exploration/ExplorationPage";
import ArtsPage from "@/components/arts/ArtsPage";
import HealthPage from "@/components/health/HealthPage";
import AthleticsPage from "@/components/athletics/AthleticsPage";
import FriendsPage from "@/components/friends/FriendsPage";
import FamilyPage from "@/components/family/FamilyPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return PILLARS.map((p) => ({ pillar: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[pillar]">): Promise<Metadata> {
  const { pillar } = await params;
  const p = PILLAR_BY_SLUG[pillar as PillarSlug];
  return { title: p ? `${p.name} — AZ` : "AZ" };
}

export default async function PillarPage({ params }: PageProps<"/[pillar]">) {
  const { pillar } = await params;
  if (!(pillar in PILLAR_BY_SLUG)) notFound();
  if (pillar === "career") return <CareerPage />;
  if (pillar === "exploration") return <ExplorationPage />;
  if (pillar === "arts") return <ArtsPage />;
  if (pillar === "health") return <HealthPage />;
  if (pillar === "athletics") return <AthleticsPage />;
  if (pillar === "friends") return <FriendsPage />;
  if (pillar === "family") return <FamilyPage />;
  return <PillarStub slug={pillar as PillarSlug} />;
}
