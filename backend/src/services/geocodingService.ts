import axios from 'axios';
import { logger } from '../utils/logger.js';

export interface Coordenadas {
  lat: number;
  lng: number;
}

export class GeocodingService {
  /**
   * Converte endereÃ§o em coordenadas usando OpenStreetMap (Nominatim)
   */
  static async geocode(endereco: string, bairro: string, cidade: string, estado: string): Promise<Coordenadas | null> {
    try {
      const query = `${endereco}, ${bairro}, ${cidade}, ${estado}, Brasil`;
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;

      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'SysPolitica/1.0 (contato@campanha.com)'
        }
      });

      if (response.data && response.data.length > 0) {
        const { lat, lon } = response.data[0];
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lon);

        if (isNaN(latitude) || isNaN(longitude)) {
          logger.warn('Coordenadas invÃ¡lidas recebidas do Nominatim', { lat, lon });
          return null;
        }

        return {
          lat: latitude,
          lng: longitude
        };
      }

      logger.warn('Nenhuma coordenada encontrada para o endereÃ§o', { query });
      return null;
    } catch (error: any) {
      logger.error('Erro ao buscar coordenadas (Nominatim)', { error: error.message });
      return null;
    }
  }
}
