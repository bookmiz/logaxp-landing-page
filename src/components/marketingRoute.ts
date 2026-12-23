export function isMarketingPage(pathname: string) {
  return /^\/(?:$|(?:about|blog|contact|contact-us|demo|hr|privacy|products|services|showcases|terms)(?:\/|$))/.test(pathname);
}
