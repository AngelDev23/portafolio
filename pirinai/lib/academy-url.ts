export const ACADEMY_PRODUCTION_URL = "https://academia.pirinai.com"

export function getAcademyMarketingHref() {
  if (process.env.NODE_ENV === "development") return "/academia"
  return ACADEMY_PRODUCTION_URL
}

export function getAcademyCoursesHref() {
  if (process.env.NODE_ENV === "development") return "/academia#courses"
  return `${ACADEMY_PRODUCTION_URL}/#courses`
}

export function getAcademyCourseHref(path: string) {
  if (process.env.NODE_ENV !== "development") return path
  return `/academia${path}`
}

export function getAcademyDisplayHost() {
  if (process.env.NODE_ENV === "development") return "localhost:3000/academia"
  return "academia.pirinai.com"
}