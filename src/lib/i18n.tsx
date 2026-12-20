'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react'

type Language = 'pt-BR' | 'en'

type Messages = Record<string, string>

const en: Messages = {
  'Interface language': 'Interface language',
  'Idioma da interface': 'Interface language',
  'Sair do Discord': 'Sign out of Discord',
  'Português (Brasil)': 'Português (Brasil)', English: 'English',
  Início: 'Home', Filmes: 'Movies', Séries: 'TV shows', 'Buscar títulos': 'Search titles', 'Buscar conteúdo verificado': 'Search verified content',
  'Buscar títulos, pessoas…': 'Search titles, people…', 'Buscar conteúdo verificado…': 'Search verified content…', 'Buscar…': 'Search…', Explorar: 'Browse',
  'Explorar catálogo': 'Browse catalog', 'Explorar catálogo com filtros': 'Browse catalog with filters',
  'Lista para assistir': 'Watchlist', Histórico: 'History', Configurações: 'Settings',
  Anime: 'Anime', 'Alternar navegação': 'Toggle navigation', 'Em destaque': 'Featured', Filme: 'Movie', Série: 'TV show',
  'Assistir agora': 'Watch now', 'Mais informações': 'More info', 'Ir para o destaque': 'Go to featured title',
  'Continuar assistindo': 'Continue watching', 'Seu histórico está vazio': 'Your history is empty',
  'Escolha um filme ou uma série para começar. Seu progresso ficará salvo aqui para você continuar de onde parou.': 'Choose a movie or TV show to get started. Your progress will be saved here so you can pick up where you left off.',
  'Explorar em alta': 'Explore trending', 'Minha lista': 'My list', 'Sua lista está vazia': 'Your list is empty',
  'Toque no botão + em qualquer pôster para salvar títulos e assistir depois.': 'Tap the + button on any poster to save titles to watch later.',
  'Descobrir títulos': 'Discover titles', 'Recomendados para você': 'Recommended for you',
  'Em alta nesta semana': 'Trending this week', 'Filmes populares': 'Popular movies', 'Séries populares': 'Popular TV shows',
  'Destaques de anime': 'Anime highlights', 'Filmes mais bem avaliados': 'Top-rated movies',
  'Séries mais bem avaliadas': 'Top-rated TV shows', 'Filmes em alta': 'Trending movies', 'Séries em alta': 'Trending TV shows',
  'Em breve': 'Coming soon', 'EXPANDA SUA CONFIGURAÇÃO': 'EXPAND YOUR SETUP',
  'Conecte seu ': 'Connect your ', 'armazenamento em nuvem': 'cloud storage',
  'Conecte sua conta Real-Debrid, Premiumize ou AllDebrid para reproduzir conteúdo da nuvem em alta velocidade. Combine com uma instância própria do Jackett ou Prowlarr para indexar sua biblioteca de mídia.': 'Connect your Real-Debrid, Premiumize, or AllDebrid account to stream cloud content at high speed. Pair it with your own Jackett or Prowlarr instance to index your media library.',
  'Configurar fontes': 'Configure sources', 'Preparando sua jornada': 'Preparing your journey',
  'Não foi possível carregar a página': 'Could not load the page', 'Não foi possível acessar o TMDB. Verifique sua conexão e tente novamente.': 'Could not reach TMDB. Check your connection and try again.',
  'Tentar novamente': 'Try again', 'Busque filmes e séries… (use type:movie year:2024 nos filtros avançados)': 'Search movies and TV… (try type:movie year:2024 in advanced filters)',
  'Filtros avançados': 'Advanced filters', 'Limpar filtros': 'Clear filters', Tipo: 'Type', Todos: 'All', Ano: 'Year', Qualquer: 'Any',
  Gênero: 'Genre', 'Digite pelo menos 2 caracteres…': 'Enter at least 2 characters…', 'Nenhum resultado encontrado.': 'No results found.',
  'Digite ou use os filtros para buscar': 'Type or use filters to search', resultado: 'result', resultados: 'results',
  'Idioma original': 'Original language', 'Idioma original do título': 'Title original language', 'Qualquer idioma': 'Any language',
  'Idioma e legendas': 'Language and subtitles', 'Idioma original (TMDB)': 'Original language (TMDB)',
  'Não informado no TMDB': 'Not listed by TMDB', 'Áudio PT-BR no player': 'PT-BR audio in the player',
  'Legendas PT-BR no player': 'PT-BR subtitles in the player',
  'Disponibilidade não confirmada': 'Availability not confirmed',
  'O idioma original é um dado do catálogo; as faixas de áudio e legenda dependem da fonte externa. Confira as opções no player.': 'The original language is catalog metadata; audio and subtitle tracks depend on the external source. Check the player options.',
  'Fontes oficiais': 'Official sources',
  'Fontes verificadas': 'Verified sources',
  'Conteúdo completo em português': 'Complete content in Portuguese',
  'Somente filmes completos e temporadas completas com áudio ou legendas em português. Cada título mostra sua fonte, licença e créditos; a reprodução continua na fonte externa.': 'Only full movies and complete seasons with Portuguese audio or subtitles. Each title shows its source, license, and credits; playback continues at the external source.',
  'Nenhum conteúdo foi incluído: só entram filmes completos ou temporadas completas com português comprovado e direitos identificados.': 'No content is included: only full movies or complete seasons with verified Portuguese and identified rights qualify.',
  'Temporada completa · 51 episódios': 'Complete season · 51 episodes',
  'Temporada completa · 26 episódios': 'Complete season · 26 episodes',
  Fonte: 'Source', 'Licença/direitos': 'License/rights', Crédito: 'Credit', Legenda: 'Subtitle',
  'ver termos': 'view terms',
  'Abrir reprodução na fonte': 'Open playback source',
  'Ver fonte e créditos': 'View source and credits',
  'As reproduções permanecem nos serviços de origem; o VyxFlix não hospeda nem altera os arquivos.': 'Playback remains on the originating services; VyxFlix does not host or alter the files.',
  'Conteúdo com áudio dublado em PT-BR': 'Content with Brazilian Portuguese dubbing',
  'Filmes e episódios completos publicados em canais oficiais. O VyxFlix direciona para a reprodução na fonte.': 'Full movies and episodes published on official channels. VyxFlix links to playback at the source.',
  'Somente filmes completos e temporadas completas, publicados em canais oficiais. O VyxFlix direciona para a reprodução na fonte.': 'Only full movies and complete seasons published on official channels. VyxFlix links to playback at the source.',
  'Nenhum conteúdo foi incluído: só entram filmes completos e temporadas completas com dublagem PT-BR confirmada em fonte oficial.': 'No content is included: only full movies and complete seasons with officially confirmed Brazilian Portuguese dubbing qualify.',
  'Filme completo': 'Full movie',
  'Anime · episódio completo': 'Anime · full episode',
  'Drama publicado pela Looke/NetMovies. A página oficial identifica o filme como dublado e traz transcrição em português.': 'Drama film published by Looke/NetMovies. The official page labels it dubbed and provides a Portuguese transcript.',
  'Episódio publicado pela Crunchyroll Brasil; o título e a página oficial indicam dublagem, com áudio em português.': 'Episode published by Crunchyroll Brasil; the official title and page indicate dubbing, with Portuguese audio.',
  'Episódio publicado pela Crunchyroll Brasil e identificado como dublado; a transcrição oficial está em português brasileiro.': 'Episode published by Crunchyroll Brasil and identified as dubbed; the official transcript is in Brazilian Portuguese.',
  'Dublado em português brasileiro': 'Dubbed in Brazilian Portuguese',
  'Canal oficial': 'Official channel',
  'Assistir na página oficial': 'Watch on the official page',
  'Ver canal oficial': 'View official channel',
  'Os vídeos permanecem nos canais oficiais; o VyxFlix não hospeda nem altera os arquivos.': 'Videos remain on the official channels; VyxFlix does not host or alter the files.',
  'Idioma original (TMDB):': 'Original language (TMDB):', 'Áudio PT-BR: não confirmado': 'PT-BR audio: not confirmed',
  'Legendas PT-BR: não confirmadas': 'PT-BR subtitles: not confirmed',
  'Assinatura': 'Subscription', 'Grátis': 'Free', 'Grátis com anúncios': 'Free with ads',
  'Qualquer ano': 'Any year', 'Mais populares': 'Most popular', 'Menos populares': 'Least popular', 'Melhor avaliados': 'Highest rated',
  'Pior avaliados': 'Lowest rated', 'Mais recentes': 'Newest', 'Mais antigos': 'Oldest', 'Maior bilheteria': 'Highest grossing',
  'Limpar (': 'Clear (', 'Nenhum título corresponde a estes filtros.': 'No titles match these filters.', Anterior: 'Previous',
  Próxima: 'Next', Página: 'Page', títulos: 'titles', Fontes: 'Sources', 'Carregando…': 'Loading…', Player: 'Player',
  'Temporada ': 'Season ', ' · Episódio ': ' · Episode ', 'Áudio e legendas: use os controles do player externo, se essas opções estiverem disponíveis.': 'Audio and subtitles: use the external player controls if those options are available.',
  'Atalhos de teclado': 'Keyboard shortcuts', 'Reproduzir / Pausar': 'Play / Pause', 'Tela cheia': 'Full screen', Silenciar: 'Mute',
  'Avançar/voltar ±10 s': 'Seek ±10 sec', 'Volume ±10%': 'Volume ±10%', 'Ir para 0% a 90%': 'Jump to 0%–90%',
  'Carregando fontes…': 'Loading sources…', 'Nenhuma fonte disponível para este título.': 'No sources available for this title.',
  'Fonte automática': 'Automatic source', 'Não foi possível conectar às fontes disponíveis.': 'Could not connect to the available sources.',
  'Fontes de streaming': 'Streaming sources', 'Plano grátis': 'Free plan',
  'Inclui o player principal. O cargo Premium no Discord libera os demais players e fontes extras.': 'Includes the primary player. Discord Premium role unlocks other players and additional sources.',
  'Conectar Discord': 'Connect Discord', 'Cargo Premium não encontrado neste servidor. Após recebê-lo, atualize a página.': 'Premium role not found on this server. Refresh after receiving it.',
  'Acesso Premium': 'Premium access', 'Adquirir Premium': 'Get Premium',
  'Entre no servidor VyxFlix, obtenha o cargo Premium e conecte sua conta Discord para verificarmos seu acesso.': 'Join the VyxFlix server, get the Premium role, and connect your Discord account so we can verify your access.',
  'Não foi possível confirmar seu cargo Premium no Discord agora. Tente novamente em instantes.': 'We could not confirm your Discord Premium role right now. Please try again shortly.',
  'A verificação do cargo Premium ainda não está configurada. Tente novamente mais tarde.': 'Premium role verification is not configured yet. Please try again later.',
  'Não encontramos o cargo Premium para esta conta no servidor VyxFlix. Confirme se conectou a conta certa e se ela está no servidor.': 'We could not find the Premium role for this account in the VyxFlix server. Confirm that you connected the right account and that it is in the server.',
  'Entre no servidor': 'Join the server', 'Obtenha o cargo Premium': 'Get the Premium role',
  'Conecte Discord para verificação': 'Connect Discord for verification',
  'Título disponível no acesso Premium': 'Title available with Premium access',
  'Título disponível com Premium': 'Title available with Premium', Premium: 'Premium',
  'Não foi possível confirmar o cargo agora; o player grátis continua disponível.': 'Could not verify the role right now; the free player remains available.',
  'A configuração do cargo Premium ainda precisa ser concluída pelo administrador.': 'The administrator still needs to finish configuring the Premium role.',
  'Este tipo de fonte ainda não é compatível.': 'This source type is not supported yet.', Incorporado: 'Embedded', RECOMENDADO: 'RECOMMENDED',
  'Buscando torrents via ': 'Searching torrents via ', 'Consultando o scraper configurado em busca de torrents em cache. Isso costuma levar de 2 a 5 segundos.': 'Checking the configured scraper for cached torrents. This usually takes 2–5 seconds.',
  'Escolha um torrent': 'Choose a torrent', ' resultados do scraper · resolvendo via ': ' scraper results · resolving via ',
  'Não foi possível resolver a transmissão': 'Could not resolve the stream',
  'Verifique se sua chave de API Debrid é válida e se há um endpoint de scraper configurado em Configurações.': 'Check that your Debrid API key is valid and a scraper endpoint is configured in Settings.',
  'Configure seu provedor Debrid em Configurações para resolver transmissões diretas.': 'Configure your Debrid provider in Settings to resolve direct streams.',
  'A seguir': 'Up next', 'Próximo episódio': 'Next episode', Fechar: 'Close', Temporada: 'Season', Episódio: 'Episode',
  'Filtrar por idioma original': 'Filter by original language', 'Fontes de mídia': 'Media sources',
  Ação: 'Action', Aventura: 'Adventure', Animação: 'Animation', Comédia: 'Comedy', Crime: 'Crime', Drama: 'Drama',
  Fantasia: 'Fantasy', Terror: 'Horror', Mistério: 'Mystery', Romance: 'Romance', 'Ficção científica': 'Science fiction', Suspense: 'Thriller',
  Documentário: 'Documentary', Família: 'Family', História: 'History', Música: 'Music', Telefilme: 'TV movie', Guerra: 'War', Faroeste: 'Western',
  Português: 'Portuguese', Inglês: 'English', Espanhol: 'Spanish', Japonês: 'Japanese', Coreano: 'Korean',
  Francês: 'French', Alemão: 'German', Italiano: 'Italian', Hindi: 'Hindi', Chinês: 'Chinese',
  Busca: 'Search',
  'Carregando episódios…': 'Loading episodes…', 'de': 'of',
  'Não foi possível carregar o player': 'Could not load the player',
  'Scroll left': 'Scroll left', 'Scroll right': 'Scroll right',
  'Removed from watchlist': 'Removed from watchlist', 'Added to watchlist': 'Added to watchlist',
  'Failed to update watchlist': 'Failed to update watchlist', 'Remove from watchlist': 'Remove from watchlist', 'Add to watchlist': 'Add to watchlist',
}

interface LanguageContextValue { language: Language; setLanguage: (language: Language) => void; t: (text: string) => string }
const LanguageContext = createContext<LanguageContextValue>({ language: 'pt-BR', setLanguage: () => {}, t: text => text })
const STORAGE_KEY = 'vyxflix-language'
let sessionLanguage: Language = 'pt-BR'

function subscribe(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  window.addEventListener('vyxflix-language-change', onStoreChange)
  return () => {
    window.removeEventListener('storage', onStoreChange)
    window.removeEventListener('vyxflix-language-change', onStoreChange)
  }
}

function getLanguageSnapshot(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'pt-BR') return saved
  } catch { /* storage may be unavailable */ }
  return sessionLanguage
}

function getServerLanguageSnapshot(): Language { return 'pt-BR' }

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribe, getLanguageSnapshot, getServerLanguageSnapshot)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = useCallback((next: Language) => {
    sessionLanguage = next
    try { window.localStorage.setItem(STORAGE_KEY, next) } catch { /* keep current session preference */ }
    window.dispatchEvent(new Event('vyxflix-language-change'))
  }, [])
  const t = useCallback((text: string) => language === 'en' ? (en[text] ?? text) : text, [language])
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() { return useContext(LanguageContext) }
export type { Language }
