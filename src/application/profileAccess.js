export function getProfileAccessMessage(error) {
  if (error?.code === "permission-denied" || error?.code === "unauthenticated") {
    return "ClarityOS could not access this profile. Sign out and sign in again. If the problem continues, contact support.";
  }
  if (error?.code === "unavailable" || error?.code === "network-request-failed") {
    return "ClarityOS could not load your profile. Check your connection and try again.";
  }
  return "ClarityOS could not load your profile. Try again, or sign out and sign in again.";
}
