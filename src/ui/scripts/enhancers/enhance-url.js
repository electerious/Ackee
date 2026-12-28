export default (url) => {
  // Link to Twitter search for t.co redirects, omitting query parameters from the search term.
  return url.hostname === 't.co'
    ? new URL(`https://twitter.com/search?q=${encodeURIComponent(url.origin + url.pathname)}`)
    : url
}
