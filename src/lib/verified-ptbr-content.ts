export type VerifiedPtBrContent = {
  id: string
  title: string
  kind: string
  contentType: 'movie' | 'anime'
  summary: string
  summaryEn: string
  channel: string
  channelUrl: string
  watchUrl: string
  languageType: 'audio' | 'subtitles'
  languageLabel: string
  languageLabelEn: string
  license: string
  licenseEn: string
  licenseUrl?: string
  credit: string
  creditEn: string
  rightsNote: string
  rightsNoteEn: string
  subtitleSource?: string
  subtitleSourceEn?: string
  subtitleSourceUrl?: string
  subtitleLicense?: string
  subtitleLicenseEn?: string
  subtitleLicenseUrl?: string
}

export const VERIFIED_PTBR_CONTENT: readonly VerifiedPtBrContent[] = [
  {
    id: 'um-novo-recomeco',
    title: 'Um Novo Recomeço (Painted Horses)',
    kind: 'Filme completo',
    contentType: 'movie',
    summary: 'Drama completo (1h29min50s), publicado pelo canal oficial Looke; a publicação identifica dublagem em português.',
    summaryEn: 'Complete drama (1h29m50s), published by the official Looke channel and identified as dubbed in Portuguese.',
    channel: 'Looke / NetMovies',
    channelUrl: 'https://www.youtube.com/@looke',
    watchUrl: 'https://www.youtube.com/watch?v=WLlUFDnu3J4',
    languageType: 'audio',
    languageLabel: 'Áudio dublado em português brasileiro',
    languageLabelEn: 'Brazilian Portuguese audio dubbing',
    license: 'Todos os direitos reservados aos titulares. O vídeo é exibido pelo player oficial incorporado do YouTube.',
    licenseEn: 'All rights reserved by the rights holders. The video is shown through the official embedded YouTube player.',
    credit: 'Fonte oficial: Looke / NetMovies. A ficha do canal não identifica o titular autoral original.',
    creditEn: 'Official source: Looke / NetMovies. The channel listing does not identify the original copyright holder.',
    rightsNote: 'O VyxFlix incorpora o player oficial; não hospeda nem altera o filme.',
    rightsNoteEn: 'VyxFlix embeds the official player; it does not host or alter the film.',
  },
  {
    id: 'a-escolha-de-amanda',
    title: 'A Escolha de Amanda (Damaged Goods)',
    kind: 'Filme completo',
    contentType: 'movie',
    summary: 'Filme completo (1h13min14s) publicado pelo canal NetMovies Drama; a transcrição da versão integral contém falas em português e identifica a versão brasileira.',
    summaryEn: 'Complete film (1h13m14s) published by NetMovies Drama; the full-version transcript contains Portuguese dialogue and identifies the Brazilian version.',
    channel: 'NetMovies Drama',
    channelUrl: 'https://www.youtube.com/@NetMoviesDrama/about',
    watchUrl: 'https://www.youtube.com/watch?v=eboX_eNEKfQ',
    languageType: 'audio',
    languageLabel: 'Áudio dublado em português brasileiro',
    languageLabelEn: 'Brazilian Portuguese audio dubbing',
    license: 'Todos os direitos reservados aos titulares. O vídeo é exibido pelo player oficial incorporado do YouTube.',
    licenseEn: 'All rights reserved by the rights holders. The video is shown through the official embedded YouTube player.',
    credit: 'Fonte oficial de streaming: NetMovies Drama. O titular autoral original não é identificado na ficha do canal.',
    creditEn: 'Official streaming source: NetMovies Drama. The channel listing does not identify the original copyright holder.',
    rightsNote: 'O VyxFlix incorpora o player oficial do NetMovies no YouTube; não hospeda nem copia o filme.',
    rightsNoteEn: 'VyxFlix embeds NetMovies’ official YouTube player; it does not host or copy the film.',
  },
  {
    id: 'p2-sem-saida',
    title: 'P2: Sem Saída (P2)',
    kind: 'Filme completo',
    contentType: 'movie',
    summary: 'Suspense completo (1h37min39s) publicado pelo canal oficial NetMovies; publicação identificada como dublada e Apple TV Brasil confirma áudio em português brasileiro.',
    summaryEn: 'Complete thriller (1h37m39s) published by the official NetMovies channel; the upload is labeled dubbed and Apple TV Brazil confirms Brazilian Portuguese audio.',
    channel: 'NetMovies',
    channelUrl: 'https://www.youtube.com/@NetMoviesDrama/about',
    watchUrl: 'https://www.youtube.com/watch?v=m9WPemT17VE',
    languageType: 'audio',
    languageLabel: 'Áudio dublado em português brasileiro',
    languageLabelEn: 'Brazilian Portuguese audio dubbing',
    license: 'Todos os direitos reservados aos titulares. O vídeo é exibido pelo player oficial incorporado do YouTube.',
    licenseEn: 'All rights reserved by the rights holders. The video is shown through the official embedded YouTube player.',
    credit: 'Fonte oficial de streaming: NetMovies. O titular autoral original não é identificado na ficha do canal.',
    creditEn: 'Official streaming source: NetMovies. The channel listing does not identify the original copyright holder.',
    rightsNote: 'O VyxFlix incorpora o player oficial do NetMovies no YouTube; não hospeda nem copia o filme.',
    rightsNoteEn: 'VyxFlix embeds NetMovies’ official YouTube player; it does not host or copy the film.',
  },
]
