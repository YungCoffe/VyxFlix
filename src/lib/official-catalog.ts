/**
 * Small manually verified list of official external watch pages.
 * These links are never embedded or passed through the VyxFlix player.
 * Portuguese dubbing/original audio is identified from the publisher's page;
 * playback and the actual audio track are not tested by VyxFlix.
 */
export type OfficialCatalogKind = 'Filme' | 'Série'
export type OfficialCatalogAccess = 'Grátis' | 'Assinatura'

export interface OfficialCatalogItem {
  title: string
  kind: OfficialCatalogKind
  platform: 'NetMovies' | 'Netflix'
  language: string
  access: OfficialCatalogAccess
  href: string
  duration?: string
}

export const OFFICIAL_CATALOG: OfficialCatalogItem[] = [
  {
    title: 'Viagem ao Centro da Terra (Descent)',
    kind: 'Filme',
    platform: 'NetMovies',
    duration: '1h 29min 56s',
    language: 'A página oficial identifica o filme completo com #filmecompletodubladoemportuguês e #filmeemportuguês; reprodução não testada.',
    access: 'Grátis',
    href: 'https://www.youtube.com/watch?v=jqU7zumuop0',
  },
  {
    title: 'RAULS (2026)',
    kind: 'Série',
    platform: 'Netflix',
    language: 'A Netflix informa 8 episódios e áudio original em português; exige assinatura e não é hospedada pelo VyxFlix.',
    access: 'Assinatura',
    href: 'https://www.netflix.com/br/title/81942854',
  },
]
