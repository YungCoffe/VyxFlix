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
    summary: 'Drama completo (1h13min14s) publicado pelo canal NetMovies Drama; o canal identifica o filme como dublado e a Apple TV Brasil confirma áudio em português brasileiro.',
    summaryEn: 'Complete drama (1h13m14s) published by NetMovies Drama; the channel labels it dubbed and Apple TV Brazil confirms Brazilian Portuguese audio.',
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
  {
    id: 'beyblade-burst-turbo',
    title: 'BEYBLADE BURST TURBO',
    kind: 'Temporada completa · 51 episódios',
    contentType: 'anime',
    summary: 'Temporada completa (episódios 1–51; 51/51) na playlist oficial em sequência. Episódios integrais e português foram conferidos no início, meio e final da temporada.',
    summaryEn: 'Complete season (episodes 1–51; 51/51) in sequence on the official playlist. Full-episode length and Portuguese were checked at the beginning, middle, and end of the season.',
    channel: 'BEYBLADE Português Brasil — Canal Oficial',
    channelUrl: 'https://www.youtube.com/@brasilbeybladeofficial/about',
    watchUrl: 'https://www.youtube.com/playlist?list=PLDVswHbe5EyV9qZX1KXJJijGVFtjIUoy2',
    languageType: 'audio',
    languageLabel: 'Áudio dublado em português brasileiro (PT-BR)',
    languageLabelEn: 'Brazilian Portuguese (PT-BR) audio dubbing',
    license: 'Todos os direitos reservados aos titulares. A playlist é exibida pelo player oficial incorporado do YouTube.',
    licenseEn: 'All rights reserved by the rights holders. The playlist is shown through the official embedded YouTube player.',
    credit: '© Hiro Morita, BBBProject, TV TOKYO. Publicação no canal oficial BEYBLADE Português Brasil; ficha da ADK Emotions: BEYBLADE BURST TURBO, 51 episódios.',
    creditEn: '© Hiro Morita, BBBProject, TV TOKYO. Published on the official BEYBLADE Português Brasil channel; ADK Emotions lists BEYBLADE BURST TURBO with 51 episodes.',
    rightsNote: 'O VyxFlix incorpora o player da playlist oficial; não baixa nem hospeda os episódios.',
    rightsNoteEn: 'VyxFlix embeds the official playlist player; it does not download or host the episodes.',
  },
  {
    id: 'beyblade-burst-quaddrive',
    title: 'BEYBLADE BURST QUADDRIVE',
    kind: 'Temporada completa · 26 episódios',
    contentType: 'anime',
    summary: 'Temporada completa (episódios 1–26; 26/26) na playlist oficial em sequência. Episódios integrais e português foram conferidos nos episódios 1, 20 e 26.',
    summaryEn: 'Complete season (episodes 1–26; 26/26) in sequence on the official playlist. Full-episode length and Portuguese were checked in episodes 1, 20, and 26.',
    channel: 'BEYBLADE Português Brasil — Canal Oficial',
    channelUrl: 'https://www.youtube.com/@brasilbeybladeofficial/about',
    watchUrl: 'https://www.youtube.com/playlist?list=PLDVswHbe5EyWZjh4AHb_Eh7h8k9w4xFrD',
    languageType: 'audio',
    languageLabel: 'Áudio dublado em português brasileiro (PT-BR)',
    languageLabelEn: 'Brazilian Portuguese (PT-BR) audio dubbing',
    license: 'Todos os direitos reservados aos titulares. A playlist é exibida pelo player oficial incorporado do YouTube.',
    licenseEn: 'All rights reserved by the rights holders. The playlist is shown through the official embedded YouTube player.',
    credit: '© Hiro Morita, BBBProject, TV TOKYO. Publicação no canal oficial BEYBLADE Português Brasil; ficha da ADK Emotions: BEYBLADE BURST QUADDRIVE, 26 episódios.',
    creditEn: '© Hiro Morita, BBBProject, TV TOKYO. Published on the official BEYBLADE Português Brasil channel; ADK Emotions lists BEYBLADE BURST QUADDRIVE with 26 episodes.',
    rightsNote: 'O VyxFlix incorpora o player da playlist oficial; não baixa nem hospeda os episódios.',
    rightsNoteEn: 'VyxFlix embeds the official playlist player; it does not download or host the episodes.',
  },
]
