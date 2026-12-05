import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("features/dashboard/pages/dashboard.tsx"),
  route("/survey/all", "features/survey/pages/all-survey.tsx"),
  route("/survey/create", "features/survey/pages/create-survey.tsx"),
  route("/survey/:surveyId", "features/survey/pages/survey.tsx"),
  route("/survey/:surveyId/result", "features/survey/pages/survey-result.tsx"),
  route("/archive/finished", "features/archive/pages/finished-survey.tsx"),
  route("/profile/survey", "features/profile/pages/my-survey.tsx"),
  route("/profile/response", "features/profile/pages/my-response.tsx"),
] satisfies RouteConfig;
