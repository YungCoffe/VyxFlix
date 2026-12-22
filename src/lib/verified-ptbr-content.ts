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
    id: 'tears-of-steel',
    title: 'Tears of Steel',
    kind: 'Curta-metragem completo',
    contentType: 'movie',
    summary: 'Curta-metragem completo de ficção científica (12min14s), da Blender Foundation, com legendas em português brasileiro.',
    summaryEn: 'Complete science-fiction short film (12m14s) by the Blender Foundation, with Brazilian Portuguese subtitles.',
    channel: 'Blender Foundation / Mango Open Movie',
    channelUrl: 'https://mango.blender.org/download/',
    watchUrl: 'https://video.blender.org/object-storage/web_videos/8533ea43-4271-4a57-9694-e9d0b35e1aa1-720.mp4',
    languageType: 'subtitles',
    languageLabel: 'Legendas em português brasileiro',
    languageLabelEn: 'Brazilian Portuguese subtitles',
    license: 'Creative Commons Atribuição 3.0 (CC BY 3.0).',
    licenseEn: 'Creative Commons Attribution 3.0 (CC BY 3.0).',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    credit: '(CC) Blender Foundation | mango.blender.org',
    creditEn: '(CC) Blender Foundation | mango.blender.org',
    rightsNote: 'Filme hospedado pela Blender Foundation. A legenda oficial foi convertida de SRT para WebVTT, sem alterar o texto.',
    rightsNoteEn: 'Film hosted by the Blender Foundation. The official subtitles were converted from SRT to WebVTT without changing the text.',
    subtitleSource: 'Blender Foundation / Mango Open Movie (PT-BR)',
    subtitleSourceEn: 'Blender Foundation / Mango Open Movie (Brazilian Portuguese)',
    subtitleSourceUrl: 'https://download.blender.org/demo/movies/ToS/subtitles/TOS-PT-BR.srt',
    subtitleLicense: 'CC BY 3.0',
    subtitleLicenseEn: 'CC BY 3.0',
    subtitleLicenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  {
    id: 'sprite-fright',
    title: 'Sprite Fright',
    kind: 'Curta-metragem completo',
    contentType: 'movie',
    summary: 'Curta-metragem completo de animação, terror e comédia (10min30s), da Blender Foundation, com legenda em português de Portugal.',
    summaryEn: 'Complete animated horror-comedy short (10m30s) by the Blender Foundation, with European Portuguese subtitles.',
    channel: 'Blender Foundation / Blender Studio',
    channelUrl: 'https://studio.blender.org/projects/sprite-fright/pages/about/',
    watchUrl: 'https://video.blender.org/object-storage/web_videos/a69d68a5-a0e0-4a80-9d66-49f093c97aaf-804.mp4',
    languageType: 'subtitles',
    languageLabel: 'Legendas em português de Portugal',
    languageLabelEn: 'European Portuguese subtitles',
    license: 'Creative Commons Atribuição 1.0 (CC BY 1.0), conforme o projeto oficial.',
    licenseEn: 'Creative Commons Attribution 1.0 (CC BY 1.0), according to the official project.',
    licenseUrl: 'https://creativecommons.org/licenses/by/1.0/',
    credit: '(CC) Blender Foundation | studio.blender.org',
    creditEn: '(CC) Blender Foundation | studio.blender.org',
    rightsNote: 'Legenda contribuída por Pacha Tchernof no Wikimedia Commons, convertida de SRT para WebVTT; duas falas traduzidas foram acrescentadas pelo VyxFlix.',
    rightsNoteEn: 'Subtitles contributed by Pacha Tchernof on Wikimedia Commons, converted from SRT to WebVTT; VyxFlix added translations for two lines.',
    subtitleSource: 'Pacha Tchernof / Wikimedia Commons (PT-PT); adaptação: VyxFlix',
    subtitleSourceEn: 'Pacha Tchernof / Wikimedia Commons (European Portuguese); adapted by VyxFlix',
    subtitleSourceUrl: 'https://commons.wikimedia.org/w/index.php?title=TimedText:Sprite_Fright_-_Blender_Open_Movie-full_movie.webm.pt.srt&action=history',
    subtitleLicense: 'CC BY-SA 4.0',
    subtitleLicenseEn: 'CC BY-SA 4.0',
    subtitleLicenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    id: 'labios-sem-beijos',
    title: 'Lábios sem Beijos',
    kind: 'Longa-metragem completo',
    contentType: 'movie',
    summary: 'Filme brasileiro mudo de Humberto Mauro (1930), com intertítulos em português e legenda em português brasileiro. Esta cópia de 1h12min29s não tem áudio.',
    summaryEn: 'Brazilian silent film by Humberto Mauro (1930), with Portuguese intertitles and Brazilian Portuguese subtitles. This 1h12m29s copy has no audio.',
    channel: 'Wikimedia Commons / Velho Cinema',
    channelUrl: 'https://commons.wikimedia.org/wiki/File:L%C3%A1bios_sem_Beijos_(1930)_-_Humberto_Mauro_-_Filme_Brasileiro_Completo.webm',
    watchUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/L%C3%A1bios_sem_Beijos_%281930%29_-_Humberto_Mauro_-_Filme_Brasileiro_Completo.webm',
    languageType: 'subtitles',
    languageLabel: 'Intertítulos e legenda em português brasileiro',
    languageLabelEn: 'Portuguese intertitles and Brazilian Portuguese subtitles',
    license: 'Domínio público no Brasil e nos Estados Unidos, segundo o Wikimedia Commons.',
    licenseEn: 'Public domain in Brazil and the United States, according to Wikimedia Commons.',
    licenseUrl: 'https://commons.wikimedia.org/wiki/File:L%C3%A1bios_sem_Beijos_(1930)_-_Humberto_Mauro_-_Filme_Brasileiro_Completo.webm',
    credit: 'Direção: Humberto Mauro; produção: Cinédia. Cópia: Velho Cinema, via Wikimedia Commons (Sturm).',
    creditEn: 'Directed by Humberto Mauro; produced by Cinédia. Copy: Velho Cinema, via Wikimedia Commons (Sturm).',
    rightsNote: 'Cópia silenciosa. Legenda de Sturm convertida de SRT para WebVTT, com correções de texto e ajustes de sincronia pelo VyxFlix.',
    rightsNoteEn: 'Silent copy. Subtitles by Sturm converted from SRT to WebVTT, with text corrections and timing adjustments by VyxFlix.',
    subtitleSource: 'Sturm / Wikimedia Commons (PT-BR); adaptação: VyxFlix',
    subtitleSourceEn: 'Sturm / Wikimedia Commons (Brazilian Portuguese); adapted by VyxFlix',
    subtitleSourceUrl: 'https://commons.wikimedia.org/w/index.php?title=TimedText:L%C3%A1bios_sem_Beijos_(1930)_-_Humberto_Mauro_-_Filme_Brasileiro_Completo.webm.pt-br.srt&action=history',
    subtitleLicense: 'CC BY-SA 4.0',
    subtitleLicenseEn: 'CC BY-SA 4.0',
    subtitleLicenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    id: 'a-lei-da-agua',
    title: 'A Lei da Água — Novo Código Florestal',
    kind: 'Longa-metragem completo',
    contentType: 'movie',
    summary: 'Documentário brasileiro (2015) sobre a relação entre o Código Florestal e a água. Cópia da produtora com 1h19min23s e áudio original em português.',
    summaryEn: 'Brazilian documentary (2015) about the Forest Code and water. The producer’s copy runs 1h19m23s and has original Portuguese audio.',
    channel: 'Cinedelia / Vimeo',
    channelUrl: 'https://vimeo.com/123222594',
    watchUrl: 'https://vimeo.com/123222594',
    languageType: 'audio',
    languageLabel: 'Áudio original em português brasileiro',
    languageLabelEn: 'Original Brazilian Portuguese audio',
    license: 'Disponibilizado gratuitamente pela produtora no Vimeo; reprodução pelo player oficial.',
    licenseEn: 'Made freely available by the producer on Vimeo; playback through the official player.',
    licenseUrl: 'https://vimeo.com/123222594',
    credit: 'Direção: André D’Elia; produção: Cinedelia; coprodução: O2 Filmes; produção executiva: André D’Elia e Fernando Meirelles.',
    creditEn: 'Directed by André D’Elia; produced by Cinedelia; co-produced by O2 Filmes; executive producers: André D’Elia and Fernando Meirelles.',
    rightsNote: 'O vídeo permanece hospedado no Vimeo e é exibido pelo player incorporado da fonte.',
    rightsNoteEn: 'The video remains hosted on Vimeo and is shown through the source’s embedded player.',
  },
  {
    id: 'araguaia',
    title: 'Araguaia',
    kind: 'Longa-metragem completo',
    contentType: 'movie',
    summary: 'Documentário brasileiro de 2018 sobre a Guerrilha do Araguaia, com cerca de 95 minutos e áudio original em português.',
    summaryEn: 'A 2018 Brazilian documentary about the Araguaia guerrilla movement, approximately 95 minutes long, with original Portuguese audio.',
    channel: 'HL Filmes / Vimeo',
    channelUrl: 'https://vimeo.com/285279964',
    watchUrl: 'https://vimeo.com/285279964',
    languageType: 'audio',
    languageLabel: 'Áudio original em português brasileiro',
    languageLabelEn: 'Original Brazilian Portuguese audio',
    license: 'Disponibilizado gratuitamente pela produtora no Vimeo; reprodução pelo player oficial.',
    licenseEn: 'Made freely available by the producer on Vimeo; playback through the official player.',
    licenseUrl: 'https://vimeo.com/285279964',
    credit: 'Direção e roteiro: Hermes Leal; narração: Paulo Betti; produção: HL Filmes.',
    creditEn: 'Directed and written by Hermes Leal; narrated by Paulo Betti; produced by HL Filmes.',
    rightsNote: 'O vídeo permanece hospedado no Vimeo e é exibido pelo player incorporado da fonte.',
    rightsNoteEn: 'The video remains hosted on Vimeo and is shown through the source’s embedded player.',
  },
  {
    id: 'sobre-futebol-e-barreiras',
    title: 'Sobre Futebol e Barreiras',
    kind: 'Longa-metragem completo',
    contentType: 'movie',
    summary: 'Documentário brasileiro de 2011 sobre futebol e o conflito entre israelenses e palestinos. Cópia de 1h52min58s com legendas em português.',
    summaryEn: 'A 2011 Brazilian documentary about football and the Israeli-Palestinian conflict. This 1h52m58s copy has Portuguese subtitles.',
    channel: 'Jose Tm / Vimeo',
    channelUrl: 'https://vimeo.com/88321370',
    watchUrl: 'https://vimeo.com/88321370',
    languageType: 'subtitles',
    languageLabel: 'Legendas em português na imagem',
    languageLabelEn: 'Portuguese subtitles in the picture',
    license: 'Disponibilizado gratuitamente no canal de um dos diretores, com reprodução pelo player oficial do Vimeo.',
    licenseEn: 'Made freely available on one of the directors’ channels, with playback through the official Vimeo player.',
    licenseUrl: 'https://vimeo.com/88321370',
    credit: 'Direção: José Menezes, Lucas Justiniano, Arturo Hartmann e João Carlos Assumpção; produção: Gal Buitoni e Luiz Ferraz.',
    creditEn: 'Directed by José Menezes, Lucas Justiniano, Arturo Hartmann and João Carlos Assumpção; produced by Gal Buitoni and Luiz Ferraz.',
    rightsNote: 'A cópia com legenda permanece hospedada no Vimeo e é exibida pelo player incorporado da fonte.',
    rightsNoteEn: 'The subtitled copy remains hosted on Vimeo and is shown through the source’s embedded player.',
    subtitleSource: 'Cópia legendada publicada no canal Jose Tm / Vimeo',
    subtitleSourceEn: 'Subtitled copy published on the Jose Tm / Vimeo channel',
    subtitleSourceUrl: 'https://vimeo.com/88321370',
    subtitleLicense: 'Integrada à cópia exibida',
    subtitleLicenseEn: 'Included in the displayed copy',
  },
]
