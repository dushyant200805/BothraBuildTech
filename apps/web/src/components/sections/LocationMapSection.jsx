const MAP_ADDRESS =
  'BOTHRA INTERNATIONAL, M.I.A, E-230, IInd Phase, MIA 2nd Phase, Basni, Jodhpur, Rajasthan 342005'

export default function LocationMapSection({ address = MAP_ADDRESS }) {
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`

  return (
    <section className="section" aria-label="Office location map" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
      <div className="wrap">
        <div style={{ marginBottom: '24px', maxWidth: '720px' }}>
          <span className="eyebrow">Our Location</span>
          <h2 style={{ marginTop: '8px', marginBottom: '8px' }}>Find us in Jodhpur</h2>
          <p style={{ margin: 0, opacity: 0.78 }}>{address}</p>
        </div>
        <div
          style={{
            width: '100%',
            height: '420px',
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid rgba(15, 23, 42, 0.1)',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.06)',
          }}
        >
          <iframe
            title="Bothra International Location Map"
            src={mapSrc}
            width="100%"
            height="100%"
            style={{ border: 0, display: 'block' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}
