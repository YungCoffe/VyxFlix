const approvedExternalLinks = new Set([
  'https://pluto.tv/br/shows/death-note-br/',
  'https://pluto.tv/br/shows/my-deer-friend-nokotan-ptv1/',
  'https://pluto.tv/br/shows/devil-may-cry-br/',
  'https://pluto.tv/br/shows/b-daman-crossfire-br/',
  'https://pluto.tv/br/shows/naruto-br/',
  'https://pluto.tv/br/shows/hunter-x-hunter-br/',
  'https://pluto.tv/br/shows/inuyasha-br/',
  'https://pluto.tv/br/shows/inuyasha-the-final-act-br/',
  'https://pluto.tv/br/shows/yashahime-princess-half-demon-br/season/1/',
  'https://pluto.tv/br/shows/yashahime-br/season/2/',
  'https://pluto.tv/br/movies/651ace6d3e6938001a5acbdc/',
  'https://pluto.tv/br/movies/651b2f5205bcdf001ac3767a/',
  'https://pluto.tv/br/movies/651aeea62a6001001a34bbf6/',
  'https://pluto.tv/br/movies/651aebdd91ee7c001a4bca1f/',
  'https://pluto.tv/br/movies/651ae79ea78f0d001a3e4ca3/',
  'https://pluto.tv/br/movies/651af2dad193e8001be0e9ff/',
  'https://pluto.tv/br/movies/6830a41412cab50db628d8f7/',
  'https://pluto.tv/br/movies/6830a29ba8cdcdbb7dbb0b81/',
  'https://pluto.tv/br/movies/6830a3f112cab50db6254c0d/',
  'https://www.youtube.com/watch?v=mLczK9zHgVw',
  'https://www.youtube.com/watch?v=UboKqML7Vwo',
  'https://www.youtube.com/watch?v=RwsBU8YFw5E',
  'https://www.youtube.com/watch?v=Pc2Itb1Wp7E',
  'https://www.youtube.com/watch?v=MqiGr5cPP9o',
  'https://www.youtube.com/watch?v=R9Xvr7PwrP4',
  'https://www.youtube.com/watch?v=uMwRS4Wbs1k',
  'https://www.youtube.com/watch?v=69wDIzrJ3wo',
  'https://www.youtube.com/watch?v=l-M1cW4R3mk',
  'https://www.youtube.com/watch?v=nnePXc9oHsI',
  'https://www.youtube.com/watch?v=jLu452tIIWg',
  'https://www.youtube.com/watch?v=glCpzdwdTAQ',
  'https://www.youtube.com/watch?v=AstJ6tlufhU',
  'https://revistaconexaoliteratura.com.br/o-deus-de-prata-hq-ficcao-cientifica-gratis-ademir-pascale/',
  'https://www.blogsushipop.com/post/blue-fighter-hq-completa',
  'https://livroaberto.ufpa.br/items/f0e4816c-84ac-49cd-9845-e4b73d9e3522',
])

const films = [
  { title: 'Betão Ronca Ferro', details: 'Anunciado como filme completo · 1h 43min 51s · áudio em português', source: 'Museu Mazzaropi — canal oficial', href: 'https://www.youtube.com/watch?v=mLczK9zHgVw' },
  { title: 'Zé do Periquito', details: 'Anunciado como filme completo · 1h 27min 10s · áudio em português', source: 'Museu Mazzaropi — canal oficial', href: 'https://www.youtube.com/watch?v=UboKqML7Vwo' },
  { title: 'Corgi: Top Dog', details: 'Anunciado como filme completo dublado · 1h 24min 31s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=RwsBU8YFw5E' },
  { title: 'Playmobil: O Filme', details: 'Anunciado como filme completo dublado · 1h 38min 56s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=Pc2Itb1Wp7E' },
  { title: 'Amigos Alienígenas', details: 'Anunciado como filme completo dublado · 1h 25min 42s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=MqiGr5cPP9o' },
  { title: 'Para Sempre Natal', details: 'Anunciado como filme completo dublado · 1h 18min 46s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=R9Xvr7PwrP4' },
  { title: 'A Garota Artificial', details: 'Anunciado como filme completo dublado · 1h 32min 54s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=uMwRS4Wbs1k' },
  { title: 'A Cozinha do Amor', details: 'Anunciado como filme completo dublado · 1h 30min 09s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=69wDIzrJ3wo' },
  { title: 'Viajantes Destemidos', details: 'Anunciado como filme completo dublado · 1h 34min 37s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=l-M1cW4R3mk' },
  { title: 'Fora de Alcance', details: 'Anunciado como filme completo dublado · 1h 31min 07s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=nnePXc9oHsI' },
  { title: 'O Piloto: Uma Batalha pela Sobrevivência', details: 'Anunciado como filme completo dublado · 1h 45min 16s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=jLu452tIIWg' },
  { title: 'O Preço da Liberdade', details: 'Anunciado como filme completo dublado · 1h 39min 03s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=glCpzdwdTAQ' },
  { title: 'Recém Chegada', details: 'Anunciado como filme completo dublado · 1h 36min 25s', source: 'Filmelier TV BR', href: 'https://www.youtube.com/watch?v=AstJ6tlufhU' },
]

const comics = [
  { title: 'O Deus de Prata', details: 'HQ completa gratuita em português · PDF de 32 páginas, com conto e extras', source: 'Revista Conexão Literatura · publicação de Ademir Pascale', href: 'https://revistaconexaoliteratura.com.br/o-deus-de-prata-hq-ficcao-cientifica-gratis-ademir-pascale/' },
  { title: 'Blue Fighter', details: 'Saga integral anunciada na página; para completude, acesse os PDFs das Fases 1 e 2 reunidos nela', source: 'Blog Sushi POP · autor Alexandre Nagado', href: 'https://www.blogsushipop.com/post/blue-fighter-hq-completa' },
  { title: 'Saburo', details: 'HQ completa em português · e-book de acesso aberto, 133 páginas', source: 'Livro Aberto · UFPA / PPGArtes', href: 'https://livroaberto.ufpa.br/items/f0e4816c-84ac-49cd-9845-e4b73d9e3522' },
]

const anime = [
  { title: 'Death Note', details: 'Série de 37 episódios listados na Pluto TV. Dublagem em português informada por fonte independente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/death-note-br/' },
  { title: 'Minha Amiga Nokotan é um Cervo', details: 'Os 12 episódios estão listados. Fonte independente informou dublagem em português; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/my-deer-friend-nokotan-ptv1/' },
  { title: 'Devil May Cry (2007)', details: 'Os 12 episódios estão listados. Fonte independente indica legendas em português na Pluto; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/devil-may-cry-br/' },
  { title: 'B-Daman Crossfire', details: '26 episódios da edição internacional listados, reunindo os 52 episódios curtos japoneses. Dublagem informada por fonte independente; reprodução não testada.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/b-daman-crossfire-br/' },
  { title: 'Naruto clássico', details: '220 episódios listados, sem incluir Shippuden. Dublagem em português informada historicamente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/naruto-br/' },
  { title: 'Hunter x Hunter (2011)', details: '148 episódios listados em três temporadas. Dublagem em português informada historicamente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/hunter-x-hunter-br/' },
  { title: 'Inuyasha clássico', details: 'Série original de 167 episódios, com sete temporadas listadas. Dublagem informada historicamente; áudio e reprodução não testados. Final Act é separado.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/inuyasha-br/' },
  { title: 'Inuyasha: The Final Act', details: 'Continuação com 26 episódios listados. Dublagem informada historicamente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/inuyasha-the-final-act-br/' },
  { title: 'Yashahime: temporada 1', details: '24 episódios listados; a segunda temporada está em outro link. Dublagem informada historicamente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/yashahime-princess-half-demon-br/season/1/' },
  { title: 'Yashahime: temporada 2', details: '24 episódios listados; a primeira temporada está em outro link. Fonte independente informa áudio em português; reprodução não testada.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/shows/yashahime-br/season/2/' },
]

const animeFilms = [
  { title: 'Naruto Shippuden: O Filme', details: 'Filme de 2007 listado grátis. Dublagem informada por fonte independente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/651ace6d3e6938001a5acbdc/' },
  { title: 'Naruto Shippuden: Laços', details: 'Filme de 2008 listado grátis. Dublagem informada por fonte independente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/651b2f5205bcdf001ac3767a/' },
  { title: 'Naruto Shippuden: A Vontade do Fogo', details: 'Filme de 2009 listado grátis. Dublagem informada por fonte independente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/651aeea62a6001001a34bbf6/' },
  { title: 'Naruto Shippuden: A Torre Perdida', details: 'Filme de 2010 listado grátis. Dublagem informada por fonte independente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/651aebdd91ee7c001a4bca1f/' },
  { title: 'Naruto Shippuden: Prisão de Sangue', details: 'Filme de 2011 listado grátis. Dublagem informada por fonte independente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/651ae79ea78f0d001a3e4ca3/' },
  { title: 'The Last: Naruto O Filme', details: 'Filme de 2014 listado grátis. Dublagem informada por fonte independente; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/651af2dad193e8001be0e9ff/' },
  { title: 'Bleach: Fade to Black', details: 'Filme de 2008 listado grátis. Ficha independente associa dublagem à Pluto; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/6830a41412cab50db628d8f7/' },
  { title: 'Hunter x Hunter: Phantom Rouge', details: 'Filme de 2013 listado grátis. Ficha independente associa dublagem à Pluto; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/6830a29ba8cdcdbb7dbb0b81/' },
  { title: 'Hunter x Hunter: A Última Missão', details: 'Filme de 2013 listado grátis. Ficha independente associa dublagem à Pluto; áudio e reprodução não testados.', source: 'Pluto TV · grátis com anúncios', href: 'https://pluto.tv/br/movies/6830a3f112cab50db6254c0d/' },
]

function getApprovedHref(href) {
  try {
    const parsed = new URL(href)
    return parsed.protocol === 'https:' && approvedExternalLinks.has(parsed.href) ? parsed.href : null
  } catch {
    return null
  }
}

function CatalogSection({ id, title, description, items, badge }) {
  return (
    <section aria-labelledby={`${id}-title`} className="space-y-5">
      <div className="space-y-1">
        <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map(item => {
          const href = getApprovedHref(item.href)
          if (!href) return null
          return (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="group flex h-full min-h-40 flex-col justify-between gap-6 rounded-2xl border border-border/70 bg-card/70 p-5 transition-colors hover:border-primary/50 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">{badge}</p>
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary">{item.title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{item.details}</p>
                </div>
                <div className="flex items-end justify-between gap-3 border-t border-border/60 pt-3">
                  <span className="text-xs text-muted-foreground">{item.source}</span>
                  <span className="shrink-0 text-sm font-medium text-primary">Abrir ↗</span>
                </div>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function VerifiedCatalogExpansion() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8 sm:space-y-16">
      <CatalogSection id="filmes-adicionais" title="Filmes" description="A origem oficial anuncia estes títulos como filmes completos dublados e gratuitos. Não comprovamos a integralidade dos vídeos nem testamos a reprodução." items={films} badge="Completo anunciado na origem" />
      <CatalogSection id="animes" title="Animes" description="Links oficiais para séries e temporadas listadas. Disponibilidade e idioma podem mudar; a reprodução não foi testada." items={anime} badge="Episódios listados" />
      <CatalogSection id="filmes-de-anime" title="Filmes de anime" description="Filmes individuais listados na Pluto TV, não as séries inteiras. Fontes independentes informam dublagem; disponibilidade, áudio e reprodução não foram testados." items={animeFilms} badge="Filme listado" />
      <CatalogSection id="quadrinhos" title="Quadrinhos" description="Leitura completa e gratuita segundo as páginas oficiais ou autorais; Blue Fighter requer os PDFs das duas fases, ambos reunidos na página indicada." items={comics} badge="HQ completa e gratuita" />
    </div>
  )
}
