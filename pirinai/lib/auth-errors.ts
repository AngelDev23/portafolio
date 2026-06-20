const GENERIC_AUTH_ERROR =
  "No pudimos completar la operación. Revisa los datos e inténtalo otra vez."

const AUTH_ERROR_TRANSLATIONS: Array<[RegExp, string]> = [
  [
    /invalid login credentials|invalid credentials|email not confirmed/i,
    "Email o contraseña incorrectos. Revisa tus datos e inténtalo otra vez.",
  ],
  [
    /user already registered|already registered|already exists|duplicate/i,
    "Ya existe una cuenta con ese email. Intenta iniciar sesión.",
  ],
  [
    /password.*short|weak password|password should be/i,
    "La contraseña no cumple los requisitos mínimos. Usa una contraseña más segura.",
  ],
  [
    /invalid email|email address.*invalid/i,
    "El email no parece válido. Revisa que esté escrito correctamente.",
  ],
  [
    /rate limit|too many|over request/i,
    "Has hecho demasiados intentos. Espera un momento y vuelve a probar.",
  ],
  [
    /signup.*disabled|signups not allowed/i,
    "El registro no está disponible ahora mismo. Contacta con soporte.",
  ],
  [
    /session|token|otp|expired|invalid grant/i,
    "La sesión ha caducado o el enlace ya no es válido. Inicia sesión otra vez.",
  ],
  [
    /network|fetch|failed to fetch/i,
    "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo otra vez.",
  ],
]

export function getFriendlyAuthError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : ""

  if (!message) return GENERIC_AUTH_ERROR

  const match = AUTH_ERROR_TRANSLATIONS.find(([pattern]) => pattern.test(message))
  return match?.[1] ?? GENERIC_AUTH_ERROR
}