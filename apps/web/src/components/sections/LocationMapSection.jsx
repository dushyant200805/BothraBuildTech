const MAP_ADDRESS =
  'BOTHRA INTERNATIONAL, M.I.A, E-230, IInd Phase, MIA 2nd Phase, Basni, Jodhpur, Rajasthan 342005'

export default function LocationMapSection({ address = MAP_ADDRESS }) {
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

  return (
    <section className="w-full" aria-label="Office location map" style={{ width: '100%', padding: 0, margin: 0 }}>
      <div style={{ position: 'relative', width: '100%', height: '420px', overflow: 'hidden' }}>
        <iframe
          title="Bothra International Location Map"
          src={mapSrc}
          width="100%"
          height="100%"
          style={{ position: 'absolute', inset: 0, border: 0, display: 'block', width: '100%', height: '100%', pointerEvents: 'none' }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <a
          href={mapLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open this location in Google Maps"
          style={{ position: 'absolute', inset: 0, display: 'block', cursor: 'pointer' }}
        />
      </div>
    </section>
  )
}
