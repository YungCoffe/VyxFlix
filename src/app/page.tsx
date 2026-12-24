'use client'

import { ArrowUpRight, Crown, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { OfficialDubbedContent } from '@/components/official-dubbed-content'
import { OfficialCatalogRow } from '@/components/official-catalog-row'
import { LicensedSeriesRow } from '@/components/licensed-series-row'
import { VerifiedCatalogExpansion } from '@/components/verified-catalog-expansion'
import { useLanguage } from '@/lib/i18n'

export default function Home() {
  const { t } = useLanguage()

  return (
    <div className="flex-1 space-y-10 py-8">
      <OfficialDubbedContent />
      <OfficialCatalogRow />
      <LicensedSeriesRow />
      <VerifiedCatalogExpansion />

      <section
        aria-labelledby="premium-promotion-title"
        className="mx-4 overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-5 shadow-lg shadow-black/10 sm:mx-6 sm:p-7 lg:mx-8"
      >
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <p className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              <Crown className="size-4" aria-hidden="true" />
              {t('Acesso Premium')}
            </p>
            <h2 id="premium-promotion-title" className="font-display text-h3 font-semibold tracking-tight">
              {t('Adquirir Premium')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('Entre no servidor VyxFlix, obtenha o cargo Premium e conecte sua conta Discord para verificarmos seu acesso.')}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-2"><span className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-primary">1</span>{t('Entre no servidor')}</span>
              <span className="inline-flex items-center gap-2"><span className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-primary">2</span>{t('Obtenha o cargo Premium')}</span>
              <span className="inline-flex items-center gap-2"><span className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-primary">3</span>{t('Conecte Discord para verificação')}</span>
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row lg:min-w-[250px] lg:flex-col">
            <Button asChild size="lg" className="w-full rounded-full shadow-gold sm:flex-1">
              <a href="https://discord.gg/n4PWmQRGuB" target="_blank" rel="noopener noreferrer">
                {t('Adquirir Premium')}<ArrowUpRight className="ml-2 size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full rounded-full bg-background/50 sm:flex-1">
              <a href="/api/auth/discord/start">
                <ShieldCheck className="mr-2 size-4" aria-hidden="true" />{t('Conectar Discord')}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
