import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { STATUS } from '@/constants/status';
import { Colors } from '@/constants/theme';
import type { PropsMapa } from './mapa-view';

export function MapaLeaflet({ coordenadas, ocorrencias, onSelecionar, style }: PropsMapa) {
  const elemento = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const pinos = useRef<L.LayerGroup | null>(null);
  const ruas = useRef<L.TileLayer | null>(null);
  const posicao = useRef<L.CircleMarker | null>(null);
  const enquadrou = useRef(false);
  const selecionar = useRef(onSelecionar);
  const [erroRuas, setErroRuas] = useState(false);

  useEffect(() => { selecionar.current = onSelecionar; }, [onSelecionar]);
  useEffect(() => {
    if (!elemento.current) return;
    const instancia = L.map(elemento.current, { zoomControl: false }).setView([-14.235, -51.925], 4);
    mapa.current = instancia;
    L.control.zoom({ position: 'bottomleft', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(instancia);
    ruas.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).on('tileerror', () => setErroRuas(true)).on('tileload', () => setErroRuas(false)).addTo(instancia);
    pinos.current = L.layerGroup().addTo(instancia);
    const observador = new ResizeObserver(() => instancia.invalidateSize({ pan: false }));
    observador.observe(elemento.current);
    return () => {
      observador.disconnect();
      instancia.remove();
      mapa.current = null; pinos.current = null; ruas.current = null; posicao.current = null;
      enquadrou.current = false;
    };
  }, []);

  useEffect(() => {
    const instancia = mapa.current;
    if (!instancia || !pinos.current) return;
    pinos.current.clearLayers();
    for (const item of ocorrencias) {
      const situacao = STATUS[item.status];
      const icone = L.divIcon({
        className: '', iconSize: [30, 40], iconAnchor: [15, 39], popupAnchor: [0, -35],
        html: '<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 39C12 33 1 23 1 15a14 14 0 0 1 28 0c0 8-11 18-14 24Z" fill="' + situacao.cor + '" stroke="white" stroke-width="2"/><circle cx="15" cy="15" r="5" fill="white"/></svg>',
      });
      const conteudo = document.createElement('div');
      const titulo = document.createElement('strong'); titulo.textContent = item.titulo;
      const status = document.createElement('p'); status.textContent = situacao.rotulo; status.style.color = situacao.cor;
      const detalhes = document.createElement('button'); detalhes.textContent = 'Ver detalhes do reporte';
      detalhes.type = 'button'; detalhes.style.cssText = 'cursor:pointer;padding:8px 12px;border-radius:8px;border:1px solid #108348;background:white;color:#108348';
      detalhes.onclick = () => selecionar.current?.(item.id);
      conteudo.append(titulo, status, detalhes);
      L.marker([item.latitude, item.longitude], { icon: icone, title: 'Reporte: ' + item.titulo,
        alt: 'Reporte: ' + item.titulo }).bindPopup(conteudo).addTo(pinos.current);
    }
    if (posicao.current) { instancia.removeLayer(posicao.current); posicao.current = null; }
    if (coordenadas) {
      posicao.current = L.circleMarker([coordenadas.latitude, coordenadas.longitude], {
        radius: 7, color: 'white', weight: 3, fillColor: '#2563eb', fillOpacity: 1,
      }).bindTooltip('Você está aqui').addTo(instancia);
    }
    if (!enquadrou.current && ocorrencias.length) {
      instancia.fitBounds(L.latLngBounds(ocorrencias.map((item) => [item.latitude, item.longitude] as L.LatLngTuple)), { padding: [50, 50], maxZoom: 16, animate: false });
      enquadrou.current = true;
    } else if (!enquadrou.current && coordenadas) {
      instancia.setView([coordenadas.latitude, coordenadas.longitude], 14, { animate: false });
    }
  }, [coordenadas, ocorrencias]);

  function mostrarPinos() {
    if (!ocorrencias.length) return;
    mapa.current?.fitBounds(L.latLngBounds(ocorrencias.map((item) => [item.latitude, item.longitude] as L.LatLngTuple)), { padding: [50, 50], maxZoom: 16 });
  }
  return <View style={[style, { minHeight: 180, zIndex: 0 }]}>
    <div ref={elemento} role="region" aria-label="Mapa de reportes" style={{ position: 'absolute', inset: 0, isolation: 'isolate' }} />
    <View style={{ position: 'absolute', top: 12, right: 12, gap: 6 }}>
      <Pressable accessibilityRole="button" disabled={!ocorrencias.length} onPress={mostrarPinos}
        style={{ backgroundColor: 'white', borderRadius: 8, padding: 9, opacity: ocorrencias.length ? 1 : 0.5 }}>
        <Text style={{ color: Colors.text, fontSize: 12 }}>Mostrar todos os pinos</Text>
      </Pressable>
      <Pressable accessibilityRole="button" disabled={!coordenadas}
        onPress={() => { if (coordenadas) mapa.current?.setView([coordenadas.latitude, coordenadas.longitude], 16); }}
        style={{ backgroundColor: 'white', borderRadius: 8, padding: 9, opacity: coordenadas ? 1 : 0.5 }}>
        <Text style={{ color: Colors.text, fontSize: 12 }}>Minha localização</Text>
      </Pressable>
    </View>
    {erroRuas && <View style={{ position: 'absolute', bottom: 44, left: 52, right: 80, padding: 8, backgroundColor: 'white', borderRadius: 8 }}>
      <Text accessibilityRole="alert" style={{ color: Colors.muted, fontSize: 12 }}>Algumas ruas não carregaram. Confira sua internet.</Text>
      <Pressable accessibilityRole="button" onPress={() => { setErroRuas(false); ruas.current?.redraw(); }}>
        <Text style={{ color: Colors.green, fontWeight: '700', paddingVertical: 6 }}>Recarregar ruas</Text>
      </Pressable>
    </View>}
  </View>;
}
