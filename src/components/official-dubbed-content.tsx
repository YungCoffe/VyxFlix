'use client'

import { useState } from 'react'
import { FileText, Film, Play, ShieldCheck, Tv, Volume2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useLanguage } from '@/lib/i18n'
import { VERIFIED_PTBR_CONTENT } from '@/lib/verified-ptbr-content'
import { getVimeoEmbedUrl } from '@/lib/vimeo-embed'

const LOCAL_PLAYERS: Record<string, { video: string; subtitle?: string; language?: string; mime?: string; crossOrigin?: 'anonymous' }> = {
  sintel: {
    video: 'https://video.blender.org/object-storage/web_videos/0eb052d0-fd51-43e6-aa33-ecdbf77a5d40-720.mp4',
    subtitle: '/subtitles/sintel-pt.vtt',
    language: 'pt',
  },
  'tears-of-steel': {
    video: 'https://video.blender.org/object-storage/web_videos/8533ea43-4271-4a57-9694-e9d0b35e1aa1-720.mp4',
    subtitle: '/subtitles/tears-of-steel-pt-br.vtt',
    language: 'pt-BR',
  },
  'sprite-fright': {
    video: 'https://video.blender.org/object-storage/web_videos/a69d68a5-a0e0-4a80-9d66-49f093c97aaf-804.mp4',
    subtitle: '/subtitles/sprite-fright-pt-pt.vtt',
    language: 'pt-PT',
  },
  'cafune-2005': {
    video: 'https://archive.org/download/Cafune/cafune-001.mp4',
  },
  'labios-sem-beijos': {
    video: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/L%C3%A1bios_sem_Beijos_%281930%29_-_Humberto_Mauro_-_Filme_Brasileiro_Completo.webm',
    subtitle: '/subtitles/labios-sem-beijos-pt-br.vtt',
    language: 'pt-BR',
    mime: 'video/webm',
    crossOrigin: 'anonymous',
  },
  'limite-1931': {
    video: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Limite_%281931%29.webm',
    mime: 'video/webm',
  },
}

function getYouTubeEmbedUrl(href: string): string | null {
  try {
    const url = new URL(href)
    const keys = [...url.searchParams.keys()]
    const explicitPort = /^https:\/\/[^/?#]*:\d+(?:[/?#]|$)/i.test(href)
    if (url.protocol !== 'https:' || url.hostname !== 'www.youtube.com' || url.username || url.password || url.port || explicitPort || url.hash) return null

    if (url.pathname === '/watch' && keys.length === 1 && keys[0] === 'v') {
      const id = url.searchParams.get('v')
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null
    }

    if (url.pathname === '/playlist' && keys.length === 1 && keys[0] === 'list') {
      const list = url.searchParams.get('list')
      return list && /^[A-Za-z0-9_-]{10,100}$/.test(list)
        ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}`
        : null
    }

    return null
  } catch {
    return null
  }
}

export function OfficialDubbedContent() {
  const { t, language } = useLanguage()
  const english = language === 'en'
  const officialMedia = VERIFIED_PTBR_CONTENT
  const [playingId, setPlayingId] = useState<string | null>(null)
  const playing = officialMedia.find(item => item.id === playingId)
  const playback = playingId ? LOCAL_PLAYERS[playingId] : undefined
  const embeddedPlayback = playing && !playback ? getYouTubeEmbedUrl(playing.watchUrl) ?? getVimeoEmbedUrl(playing.watchUrl) : null

  return (
    <section
      id="official-dubbed-content"
      aria-labelledby="official-dubbed-content-title"
      className="mx-4 max-w-screen-2xl scroll-mt-[88px] sm:mx-6 lg:mx-auto lg:w-[calc(100%-4rem)]"
    >
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2 text-primary">
            <ShieldCheck className="size-4" aria-hidden="true" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">{t('Fontes verificadas')}</span>
          </div>
          <h2 id="official-dubbed-content-title" className="font-display text-h3 font-semibold tracking-tight">
            {t('Conteúdo completo em português')}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            {english ? 'Only complete films and seasons with Portuguese audio or subtitles. Each title shows its source, license and credits.' : 'Somente filmes completos e temporadas completas com áudio ou legendas em português. Cada título mostra sua fonte, licença e créditos.'}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-border/60 px-2.5 py-1 font-mono text-caption text-muted-foreground">{officialMedia.length}</span>
      </div>

      {officialMedia.length === 0 ? (
        <div role="status" className="rounded-2xl border border-border/60 bg-card/50 px-5 py-8 text-center text-sm text-muted-foreground">
          {t('Nenhum conteúdo foi incluído: só entram filmes completos ou temporadas completas com português comprovado e direitos identificados.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {officialMedia.map(item => (
            <article
              key={item.id}
              id={`verified-${item.id}`}
              className="group relative scroll-mt-24 overflow-hidden rounded-2xl border border-border/60 bg-card/80 shadow-lg shadow-black/5 transition-colors hover:border-primary/35"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.08] opacity-70" />
              <div className="relative flex min-h-[190px] gap-4 p-4 sm:gap-5 sm:p-5">
                <div className="relative flex w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-primary/25 via-card to-accent/30 sm:w-28">
                  {item.contentType === 'movie' ? (
                    <Film className="size-10 text-primary/80 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                  ) : (
                    <Tv className="size-10 text-primary/80 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                  )}
                  <span className="absolute bottom-2 right-2 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 font-mono text-[10px] text-white/90">PT</span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-h4 font-semibold tracking-tight">{item.title}</h3>
                    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-[10px] text-primary">{t(item.kind)}</Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">{english ? item.summaryEn : item.summary}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                    {item.languageType === 'audio' ? <Volume2 className="size-4" aria-hidden="true" /> : <FileText className="size-4" aria-hidden="true" />}
                    {english ? item.languageLabelEn : item.languageLabel}
                  </p>

                  <div className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                    <p>
                      <span className="font-semibold text-foreground/80">{t('Fonte')}:</span>{' '}
                      <a href={item.channelUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{item.channel}</a>
                    </p>
                    <p>
                      <span className="font-semibold text-foreground/80">{t('Licença/direitos')}:</span>{' '}
                      {item.licenseUrl ? (
                        <a href={item.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{english ? item.licenseEn : item.license}</a>
                      ) : (english ? item.licenseEn : item.license)}
                    </p>
                    <p><span className="font-semibold text-foreground/80">{t('Crédito')}:</span> {english ? item.creditEn : item.credit}</p>
                    {item.subtitleSource && (
                      <p>
                        <span className="font-semibold text-foreground/80">{t('Legenda')}:</span>{' '}
                        {item.subtitleSourceUrl ? (
                          <a href={item.subtitleSourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{english ? item.subtitleSourceEn : item.subtitleSource}</a>
                        ) : (english ? item.subtitleSourceEn : item.subtitleSource)}
                        {item.subtitleLicense && <>{' '}— {item.subtitleLicenseUrl ? <a href={item.subtitleLicenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{english ? item.subtitleLicenseEn : item.subtitleLicense}</a> : (english ? item.subtitleLicenseEn : item.subtitleLicense)}</>}
                      </p>
                    )}
                    <p>{english ? item.rightsNoteEn : item.rightsNote}</p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    {LOCAL_PLAYERS[item.id] ? (
                      <Button size="sm" className="rounded-full" onClick={() => setPlayingId(item.id)}>
                        <Play className="mr-1.5 size-4 fill-current" aria-hidden="true" />{english ? (LOCAL_PLAYERS[item.id]?.subtitle ? 'Watch with subtitles' : 'Watch in VyxFlix') : (LOCAL_PLAYERS[item.id]?.subtitle ? 'Assistir com legenda' : 'Assistir no VyxFlix')}
                      </Button>
                    ) : (getYouTubeEmbedUrl(item.watchUrl) ?? getVimeoEmbedUrl(item.watchUrl)) ? (
                      <Button size="sm" className="rounded-full" onClick={() => setPlayingId(item.id)}>
                        <Play className="mr-1.5 size-4 fill-current" aria-hidden="true" />{english ? 'Watch in VyxFlix' : 'Assistir no VyxFlix'}
                      </Button>
                    ) : (
                      <Button size="sm" className="rounded-full" disabled>
                        <Play className="mr-1.5 size-4 fill-current" aria-hidden="true" />{english ? 'Unavailable in site player' : 'Indisponível no player do site'}
                      </Button>
                    )}
                    <span className="inline-flex min-h-9 items-center px-3 text-xs text-muted-foreground">{t('Fonte e créditos')}: {item.channel}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        {english ? 'Videos remain hosted by their original services and play through the embedded player when available. The provider may request verification.' : 'Os vídeos permanecem hospedados nos serviços de origem e são exibidos no player incorporado quando disponíveis. O provedor pode solicitar verificação.'}
      </p>
      <Dialog open={!!playing && (!!playback || !!embeddedPlayback)} onOpenChange={open => { if (!open) setPlayingId(null) }}>
        {playing && (playback || embeddedPlayback) && (
          <DialogContent className="max-h-[92vh] w-[95vw] max-w-4xl overflow-y-auto">
            <DialogTitle>{playing.title}</DialogTitle>
            {playback ? (
              <video key={playing.id} controls playsInline preload="metadata" crossOrigin={playback.crossOrigin} className="aspect-video w-full rounded-lg bg-black">
                <source src={playback.video} type={playback.mime ?? 'video/mp4'} />
                {playback.subtitle && playback.language && (
                  <track kind="subtitles" src={playback.subtitle} srcLang={playback.language} label={english ? 'Portuguese' : 'Português'} default />
                )}
                {english ? 'Your browser cannot play this video.' : 'Seu navegador não consegue reproduzir este vídeo.'}
              </video>
            ) : embeddedPlayback ? (
              <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                <iframe
                  src={embeddedPlayback}
                  title={`${playing.title} — ${english ? 'embedded playback in VyxFlix' : 'reprodução incorporada no VyxFlix'}`}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            ) : null}
            <p className="text-xs text-muted-foreground">{english ? playing.creditEn : playing.credit}</p>
            <p className="text-xs text-muted-foreground">{english ? playing.licenseEn : playing.license} · {playing.channel}</p>
            {playing.subtitleSource && <p className="text-xs text-muted-foreground">{t('Legenda')}: {english ? playing.subtitleSourceEn : playing.subtitleSource} · {english ? playing.subtitleLicenseEn : playing.subtitleLicense}</p>}
            <p className="text-xs text-muted-foreground">{playback ? (english ? 'Playback remains inside VyxFlix using video hosted by the source.' : 'A reprodução permanece no VyxFlix, usando o vídeo hospedado pela fonte.') : (english ? 'Playback remains inside VyxFlix using the official embedded player.' : 'A reprodução permanece no VyxFlix pelo player oficial incorporado.')}</p>
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
