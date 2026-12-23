export function isMarketingPage(pathname: string) {
  return /^\/(?:$|(?:about|blog|contact|contact-us|demo|hr|privacy|products|services|showcases|terms)(?:\/|$))/.test(pathname);
}

export function isAccountPage(pathname: string) {
  return /^\/(?:admin|auth|verify-email|accept-invitation)(?:\/|$)/.test(pathname);
}
