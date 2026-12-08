import { Icon } from '@/shared/ui/Icon'

export function Orbit() {
  return <div className="orbit-art" aria-hidden="true">
    <div className="orbit-grid" />
    <div className="orbit-ring orbit-outer" />
    <div className="orbit-ring orbit-middle" />
    <div className="orbit-ring orbit-inner" />
    <div className="orbit-core"><Icon name="rocket" size={66} /></div>
    <i className="orbital-dot dot-one" /><i className="orbital-dot dot-two" /><i className="orbital-dot dot-three" />
    <span className="orbit-star star-one">✦</span><span className="orbit-star star-two">✦</span><span className="orbit-star star-three">✧</span>
  </div>
}
