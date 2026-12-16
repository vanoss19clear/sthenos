import { Programs } from './Programs'
import { MobileExplore } from '../components/mobile/MobileExplore'

export function Explore() {
  return (
    <>
      <div className="md:hidden">
        <MobileExplore />
      </div>
      <div className="hidden md:block">
        <Programs />
      </div>
    </>
  )
}
