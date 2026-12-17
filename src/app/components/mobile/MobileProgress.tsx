import { useApi } from '../../lib/useApi'
import { useI18n } from '../../lib/i18n'
import { ProgressChart } from '../ProgressChart'
import type { ProgressRecord } from '../../../shared/types'
import { MobileHeader } from './MobileHeader'

export function MobileProgress() {
  const { t } = useI18n()
  const { data, loading, error, reload } = useApi<{ records: ProgressRecord[] }>('/me/progress')

  return (
    <div className="min-h-screen bg-[#0A0908] text-bone md:hidden">
      <MobileHeader />
      <div className="px-5 pt-2 pb-4">
        <h1 className="font-display text-[30px] uppercase leading-none tracking-tight text-bone">{t('progress.title')}</h1>
      </div>
      <div className="px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {loading ? <p className="text-bone/60">{t('common.loading')}</p> : error ? (
          <button type="button" onClick={reload} className="text-[#D2502A]">{t('common.retry')}</button>
        ) : (
          <div className="space-y-4">
            <div className="rounded-[20px] border border-white/8 bg-[#14120F] p-4">
              <ProgressChart records={data?.records ?? []} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[16px] border border-white/8 bg-[#14120F] p-4">
                <p className="text-[11px] uppercase tracking-wider text-bone/50">{t('progress.records')}</p>
                <p className="mt-1 font-display text-[22px] font-bold text-[#C9962E]">{data?.records.length ?? 0}</p>
              </div>
              <div className="rounded-[16px] border border-[#C6F36B]/40 bg-[#14120F] p-4">
                <p className="text-[11px] uppercase tracking-wider text-bone/50">{t('common.total')}</p>
                <p className="mt-1 font-display text-[22px] font-bold text-[#C6F36B]">{data?.records.length ?? 0}</p>
              </div>
            </div>
            {(data?.records ?? []).length === 0 ? (
              <div className="rounded-[20px] border border-white/8 bg-[#14120F] p-6 text-center text-[13px] text-bone/50">
                {t('progress.noRecords')}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
