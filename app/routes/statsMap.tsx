import type { Route } from "./+types/home";
import StatsMap  from "../components/map/map";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Stats map" },
    { name: "description", content: "Stats map" },
  ];
}

export default function Map() {
  return <StatsMap />;
}
