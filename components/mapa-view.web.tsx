import type { PropsMapa } from './mapa-view';
import { MapaGoogleWeb } from './mapa-google.web';
import { MapaLeaflet } from './mapa-leaflet.web';

export function MapaView(props: PropsMapa) {
  const chave = process.env.EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY;
  return chave ? <MapaGoogleWeb {...props} chave={chave} /> : <MapaLeaflet {...props} />;
}
