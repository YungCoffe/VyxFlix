/** Convert only public Vimeo video pages into official player URLs. */
export function getVimeoEmbedUrl(href: string): string | null {
  // Reject credentials, ports, query strings, fragments and non-numeric paths.
  const match = /^https:\/\/vimeo\.com\/([0-9]+)$/.exec(href)
  return match ? `https://player.vimeo.com/video/${match[1]}` : null
}
