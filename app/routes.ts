import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("experience/:company", "routes/experience.company.tsx"),
  route("experience/:company/:project", "routes/experience.company.project.tsx"),
] satisfies RouteConfig;
