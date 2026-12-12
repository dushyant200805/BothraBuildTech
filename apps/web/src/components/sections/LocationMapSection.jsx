const MAP_ADDRESS =
  'BOTHRA INTERNATIONAL, M.I.A, E-230, IInd Phase, MIA 2nd Phase, Basni, Jodhpur, Rajasthan 342005'

export default function LocationMapSection({ address = MAP_ADDRESS }) {
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`

  return (
    <section className="w-full" aria-label="Office location map" style={{ width: '100%', padding: 0, margin: 0 }}>
      <div className="wrap" style={{ paddingTop: '48px', paddingBottom: '20px' }}>
        <span className="eyebrow">Our Location</span>
        <h2 style={{ marginTop: '8px', marginBottom: '8px' }}>Find us in Jodhpur</h2>
        <p style={{ margin: 0, opacity: 0.78 }}>{address}</p>
      </div>
      <div style={{ width: '100%', height: '450px', overflow: 'hidden' }}>
        <iframe
          title="Bothra International Location Map"
          src={mapSrc}
          width="100%"
          height="100%"
          style={{ border: 0, display: 'block', width: '100%' }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  )
}
