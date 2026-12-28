import { useState } from 'react'
import { MapPin, ExternalLink } from 'lucide-react'

const MAP_ADDRESS =
  'BOTHRA INTERNATIONAL, M.I.A, E-230, IInd Phase, MIA 2nd Phase, Basni, Jodhpur, Rajasthan 342005'

export default function LocationMapSection({ address = MAP_ADDRESS }) {
  const [mapLoaded, setMapLoaded] = useState(false)
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

  return (
    <section className="w-full" aria-label="Office location map" style={{ width: '100%', padding: 0, margin: 0 }}>
      <div style={{ position: 'relative', width: '100%', height: '420px', overflow: 'hidden', background: 'var(--bg-secondary, #0f172a)' }}>
        {/* Clean themed Location Card placeholder while Google Map loads */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            padding: '24px',
            textAlign: 'center',
            color: 'var(--text-primary)',
            opacity: mapLoaded ? 0 : 1,
            transition: 'opacity 0.35s ease',
            pointerEvents: 'none',
          }}
        >
          <MapPin size={28} style={{ color: 'var(--sandstone, #c89d66)' }} />
          <strong style={{ fontSize: '1.05rem' }}>Bothra International</strong>
          <span style={{ maxWidth: '460px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>{address}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--sandstone, #c89d66)' }}>
            Open in Google Maps <ExternalLink size={14} />
          </span>
        </div>

        <iframe
          title="Bothra International Location Map"
          src={mapSrc}
          width="100%"
          height="100%"
          onLoad={() => setMapLoaded(true)}
          style={{
            position: 'absolute',
            inset: 0,
            border: 0,
            display: 'block',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            opacity: mapLoaded ? 1 : 0,
            transition: 'opacity 0.4s ease',
          }}
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <a
          href={mapLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open this location in Google Maps"
          style={{ position: 'absolute', inset: 0, display: 'block', cursor: 'pointer', zIndex: 2 }}
        />
      </div>
    </section>
  )
}
