import assert from 'node:assert/strict'
import test from 'node:test'
import { getVimeoEmbedUrl } from '../src/lib/vimeo-embed.ts'

test('maps a Vimeo video page to the official player', () => {
  assert.equal(getVimeoEmbedUrl('https://vimeo.com/123222594'), 'https://player.vimeo.com/video/123222594')
})

test('rejects noncanonical and malicious URLs', () => {
  for (const url of [
    'http://vimeo.com/123222594',
    'https://vimeo.com:443/123222594',
    'https://user@vimeo.com/123222594',
    'https://vimeo.com.evil.example/123222594',
    'https://evil.example/vimeo.com/123222594',
    'https://vimeo.com/123222594?autoplay=1',
    'https://vimeo.com/123222594#fragment',
    'https://vimeo.com/123222594/extra',
    'https://vimeo.com/abc',
    'https://player.vimeo.com/video/123222594',
    ' https://vimeo.com/123222594',
  ]) assert.equal(getVimeoEmbedUrl(url), null, url)
})
