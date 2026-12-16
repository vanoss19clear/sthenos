import { MobileCustomizeToday } from '../components/mobile/MobileCustomizeToday'

export function CustomizeToday() {
  return (
    <>
      <div className="md:hidden">
        <MobileCustomizeToday />
      </div>
      <div className="hidden md:block mx-auto max-w-[720px] px-5 py-24">
        <p className="text-steel">Customization is available on mobile.</p>
      </div>
    </>
  )
}
