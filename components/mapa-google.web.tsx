import { APIProvider, APILoadingStatus, AdvancedMarker, ControlPosition, InfoWindow,
  Map as GoogleMap, Pin, useApiLoadingStatus, useMap } from '@vis.gl/react-google-maps';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { STATUS } from '@/constants/status';
import { Colors } from '@/constants/theme';
import type { PropsMapa } from './mapa-view';

function ajustarPinos(mapa: google.maps.Map, ocorrencias: PropsMapa['ocorrencias']) {
  if (!ocorrencias.length) return;
  const limites = new google.maps.LatLngBounds();
  ocorrencias.forEach((item) => limites.extend({ lat: item.latitude, lng: item.longitude }));
  mapa.fitBounds(limites, 48);
}

function ConteudoGoogle({ coordenadas, ocorrencias, onSelecionar }: PropsMapa) {
  const mapa = useMap();
  const carregamento = useApiLoadingStatus();
  const enquadrou = useRef(false);
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const selecionado = ocorrencias.find((item) => item.id === idSelecionado);
  useEffect(() => {
    if (!mapa || enquadrou.current) return;
    if (ocorrencias.length) { ajustarPinos(mapa, ocorrencias); enquadrou.current = true; }
    else if (coordenadas) {
      mapa.setCenter({ lat: coordenadas.latitude, lng: coordenadas.longitude }); mapa.setZoom(14);
    }
  }, [mapa, ocorrencias, coordenadas]);
  const falhou = carregamento === APILoadingStatus.FAILED || carregamento === APILoadingStatus.AUTH_FAILURE;
  return <>
    <GoogleMap mapId={process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID'}
      defaultCenter={{ lat: -14.235, lng: -51.925 }} defaultZoom={4} maxZoom={19}
      gestureHandling="greedy" streetViewControl={false} mapTypeControl={false}
      zoomControlOptions={{ position: ControlPosition.LEFT_BOTTOM }}
      style={{ position: 'absolute', inset: 0 }} onClick={() => setIdSelecionado(null)}>
      {ocorrencias.map((item) => <AdvancedMarker key={item.id} title={'Reporte: ' + item.titulo}
        position={{ lat: item.latitude, lng: item.longitude }} onClick={() => setIdSelecionado(item.id)}>
        <Pin background={STATUS[item.status].cor} borderColor="white" glyphColor="white" />
      </AdvancedMarker>)}
      {coordenadas && <AdvancedMarker title="Você está aqui" position={{ lat: coordenadas.latitude, lng: coordenadas.longitude }}>
        <span style={{ display: 'block', width: 16, height: 16, borderRadius: '50%', background: '#2563eb', border: '3px solid white' }} />
      </AdvancedMarker>}
      {selecionado && <InfoWindow position={{ lat: selecionado.latitude, lng: selecionado.longitude }}
        onCloseClick={() => setIdSelecionado(null)}>
        <div><strong>{selecionado.titulo}</strong>
          <p style={{ color: STATUS[selecionado.status].cor }}>{STATUS[selecionado.status].rotulo}</p>
          <button type="button" onClick={() => onSelecionar?.(selecionado.id)}>Ver detalhes do reporte</button>
        </div>
      </InfoWindow>}
    </GoogleMap>
    <View style={{ position: 'absolute', top: 12, right: 12, gap: 6 }}>
      <Pressable accessibilityRole="button" disabled={!mapa || !ocorrencias.length}
        onPress={() => { if (mapa) ajustarPinos(mapa, ocorrencias); }} style={{ backgroundColor: 'white', borderRadius: 8, padding: 9 }}>
        <Text style={{ color: Colors.text, fontSize: 12 }}>Mostrar todos os pinos</Text>
      </Pressable>
      <Pressable accessibilityRole="button" disabled={!mapa || !coordenadas}
        onPress={() => { if (mapa && coordenadas) { mapa.setCenter({ lat: coordenadas.latitude, lng: coordenadas.longitude }); mapa.setZoom(16); } }}
        style={{ backgroundColor: 'white', borderRadius: 8, padding: 9, opacity: coordenadas ? 1 : 0.5 }}>
        <Text style={{ color: Colors.text, fontSize: 12 }}>Minha localização</Text>
      </Pressable>
    </View>
    {carregamento !== APILoadingStatus.LOADED && <View style={{ position: 'absolute', bottom: 36, left: 52, right: 80, backgroundColor: 'white', padding: 12, borderRadius: 10, gap: 8 }}>
      {falhou ? <Text accessibilityRole="alert" style={{ color: Colors.red }}>Não foi possível abrir o Google Maps. Confira a conexão e a configuração da chave web.</Text>
        : <><ActivityIndicator color={Colors.green} /><Text style={{ color: Colors.text }}>Carregando Google Maps...</Text></>}
    </View>}
  </>;
}

export function MapaGoogleWeb({ chave, style, ...props }: PropsMapa & { chave: string }) {
  return <View style={[style, { minHeight: 180, zIndex: 0 }]} accessibilityLabel="Mapa Google de reportes">
    <APIProvider apiKey={chave} language="pt-BR" region="BR" version="quarterly">
      <ConteudoGoogle {...props} />
    </APIProvider>
  </View>;
}
