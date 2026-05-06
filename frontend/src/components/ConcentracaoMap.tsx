import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.heat'

interface HeatData {
  lat: number
  lng: number
  intensity: number
}

interface ConcentracaoMapProps {
  data: HeatData[]
  center?: [number, number]
  zoom?: number
  height?: string
}

export function ConcentracaoMap({ 
  data, 
  center = [-2.9022, -41.7766], // Default to Parnaíba, PI
  zoom = 13, 
  height = '400px' 
}: ConcentracaoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const heatLayerRef = useRef<any>(null)

  // Initialize Map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current, {
      scrollWheelZoom: false, // Better UX inside dashboards
      attributionControl: false
    }).setView(center, zoom)
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map)

    mapInstanceRef.current = map

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, []) // Solo al montar

  // Update View when center/zoom changes
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.setView(center, zoom, { animate: true })
    }
  }, [center, zoom])

  // Update Heatmap Data
  useEffect(() => {
    if (!mapInstanceRef.current) return

    if (heatLayerRef.current) {
      mapInstanceRef.current.removeLayer(heatLayerRef.current)
      heatLayerRef.current = null
    }

    if (Array.isArray(data) && data.length > 0) {
      try {
        const validPoints = data.filter(p => 
          p && 
          typeof p.lat === 'number' && !isNaN(p.lat) && 
          typeof p.lng === 'number' && !isNaN(p.lng)
        );

        if (validPoints.length > 0) {
          const points = validPoints.map(p => [p.lat, p.lng, p.intensity || 0.5])
          // @ts-ignore - leaflet.heat adds this to L
          heatLayerRef.current = (L as any).heatLayer(points, {
            radius: 25,
            blur: 15,
            maxZoom: 17,
            gradient: {
              0.4: '#00A3FF',
              0.6: '#0056A3',
              0.8: '#FFD700',
              1.0: '#FF0000'
            }
          }).addTo(mapInstanceRef.current)

          // Auto-adjust bounds if there's enough data
          if (validPoints.length > 1) {
            const bounds = L.latLngBounds(validPoints.map(p => [p.lat, p.lng]))
            if (bounds.isValid()) {
              mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 })
            }
          } else {
            mapInstanceRef.current.setView([validPoints[0].lat, validPoints[0].lng], 15)
          }
        }
      } catch (err) {
        console.error('Erro ao processar dados do mapa de calor:', err)
      }
    }
  }, [data])

  return (
    <div 
      ref={mapRef} 
      style={{ 
        height, 
        width: '100%', 
        borderRadius: '16px',
        zIndex: 0,
        border: '1px solid #e2e8f0'
      }}
      className="leaflet-container"
    />
  )
}

export default ConcentracaoMap
