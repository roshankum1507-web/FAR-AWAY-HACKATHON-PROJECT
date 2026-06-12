export default function Background3D() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="mesh absolute inset-0"></div>
      <div className="orb orb-cyan"></div>
      <div className="orb orb-pink"></div>
      <div className="orb orb-gold"></div>
      <div className="stars"></div>
    </div>
  )
}
