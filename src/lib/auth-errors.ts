/**
 * Map raw Supabase auth error messages to friendly user-facing copy.
 * Falls back to the original message when no specific match is found.
 */
export function friendlyAuthError(message: string | undefined | null): string {
  if (!message) return "Something went wrong. Please try again.";
  const m = message.toLowerCase();

  if (m.includes("invalid login credentials"))
    return "That email and password don't match. Double-check and try again.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email first. Check your inbox for the link.";
  if (
    m.includes("user already registered") ||
    m.includes("already been registered") ||
    m.includes("already registered")
  )
    return "An account with this email already exists. Try logging in instead.";
  if (m.includes("password should be at least"))
    return "Password is too short. Use at least 8 characters.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts. Please wait a moment and try again.";
  if (m.includes("network") || m.includes("failed to fetch"))
    return "Network error. Check your connection and try again.";
  if (m.includes("invalid email"))
    return "That doesn't look like a valid email address.";
  if (m.includes("signups not allowed") || m.includes("signup is disabled"))
    return "Sign-ups are temporarily disabled. Please try again later.";

  return message;
}
