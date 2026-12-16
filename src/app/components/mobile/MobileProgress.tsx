import { useApi } from '../../lib/useApi'
import { useI18n } from '../../lib/i18n'
import { ProgressChart } from '../ProgressChart'
import type { ProgressRecord } from '../../../shared/types'

export function MobileProgress() {
  const { t } = useI18n()
  const { data, loading, error, reload } = useApi<{ records: ProgressRecord[] }>('/me/progress')

  return (
    <div className="min-h-screen bg-midnight text-bone md:hidden">
      <div className="px-5 pt-[calc(env(safe-area-inset-top,0px)+16px)] pb-4">
        <h1 className="font-display text-[34px] leading-none tracking-tight">{t('progress.title')}</h1>
      </div>
      <div className="px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {loading ? <p className="text-bone/60">{t('common.loading')}</p> : error ? (
          <button type="button" onClick={reload} className="text-ember">{t('common.retry')}</button>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#141411] p-4">
              <ProgressChart records={data?.records ?? []} />
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#141411] p-4">
              <p className="text-[12px] text-bone/50">{t('progress.records')}</p>
              <p className="mt-1 text-[22px] font-bold text-ember">{data?.records.length ?? 0}</p>
            </div>
            {(data?.records ?? []).length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141411] p-6 text-center text-[13px] text-bone/50">
                {t('progress.noRecords')}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
