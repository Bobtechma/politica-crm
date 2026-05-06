import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface Regiao {
  id: string
  nome: string
  tipo: string
  latitude?: number | null
  longitude?: number | null
  poligono?: object | null
  cor?: string | null
  responsavel?: {
    nomeCompleto: string
  }
}

interface RegiaoMapProps {
  regioes: Regiao[]
  center?: [number, number]
  zoom?: number
  height?: string
}

const coresPredefinidas = [
  '#1E3A8A', // navy
  '#334155', // slate
  '#F59E0B', // amber
  '#10B981', // emerald
  '#3B82F6', // blue
  '#EF4444', // red
  '#6366F1', // indigo
  '#14B8A6', // teal
]

const getCorRegiao = (index: number) => coresPredefinidas[index % coresPredefinidas.length]

export function RegiaoMap({ regioes, center = [-23.55, -46.63], zoom = 10, height = '400px' }: RegiaoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView(center, zoom)
    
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
  }, [center, zoom])

  useEffect(() => {
    if (!mapInstanceRef.current) return

    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    regioes.forEach((regiao, index) => {
      const lat = regiao.latitude || -23.55 + (Math.random() * 0.1 - 0.05)
      const lng = regiao.longitude || -46.63 + (Math.random() * 0.1 - 0.05)
      const cor = regiao.cor || getCorRegiao(index)
      
      const circle = L.circle([lat, lng], {
        radius: 1500,
        color: cor,
        fillColor: cor,
        fillOpacity: 0.3,
        weight: 2
      }).addTo(mapInstanceRef.current!)

      circle.bindPopup(`
        <div style="min-width: 150px;">
          <strong style="color: ${cor};">${regiao.nome}</strong><br/>
          <span style="font-size: 12px;">${regiao.tipo}</span><br/>
          ${regiao.responsavel ? `<span style="font-size: 11px;">Responsável: ${regiao.responsavel.nomeCompleto}</span>` : ''}
        </div>
      `)

      markersRef.current.push(circle as unknown as L.Marker)
    })

    if (regioes.length > 0 && mapInstanceRef.current) {
      const group = L.featureGroup(markersRef.current)
      mapInstanceRef.current.fitBounds(group.getBounds(), { padding: [50, 50] })
    }
  }, [regioes])

  return (
    <div 
      ref={mapRef} 
      style={{ 
        height, 
        width: '100%', 
        borderRadius: '12px',
        zIndex: 0
      }}
      className="leaflet-container"
    />
  )
}

export default RegiaoMap