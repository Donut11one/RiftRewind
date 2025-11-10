import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  // { file: "routes/statsMap.tsx" },
  route("statsMap", "routes/statsMap.tsx"),
] satisfies RouteConfig;
