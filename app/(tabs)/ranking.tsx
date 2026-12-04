import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, LoginStatus } from '@/components/AppComponents';
import { useAuth } from '@/components/AuthContext';
import { useRanking } from '@/hooks/use-ranking';
import { PONTOS_POR_REPORTE } from '@/services/dados-ranking';
import { Colors } from '@/constants/theme';

export default function RankingScreen() {
  const { user } = useAuth();
  const { ranking, carregando, erro, recarregar } = useRanking();
  const meu = ranking.find((item) => item.idNotificante === user?.uid);
  return <SafeAreaView style={styles.safe} edges={['top']}>
    <View style={styles.header}>
      <Text style={styles.title}>Ranking</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Atualizar ranking" disabled={carregando}
        onPress={() => void recarregar()} hitSlop={12}>
        <Ionicons name="refresh-outline" size={24} color={Colors.green} />
      </Pressable>
    </View>
    <FlatList data={erro ? [] : ranking} keyExtractor={(item) => item.idNotificante}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={carregando} onRefresh={() => void recarregar()} tintColor={Colors.green} />}
      ListHeaderComponent={<View style={styles.intro}>
        <LoginStatus />
        <Text style={styles.subtitle}>Quem mais contribui com reportes no aplicativo.</Text>
        <Text style={styles.subtitle}>{PONTOS_POR_REPORTE} pontos por reporte enviado, em qualquer situação. Empates compartilham a posição.</Text>
        <Text style={styles.subtitle}>Todos os reportes, de todas as cidades. Puxe para atualizar.</Text>
        {user && !carregando && !erro && <Card>
          <Text style={styles.name}>{meu ? 'Sua posição: ' + meu.posicao + 'º · ' + meu.pontos + ' pontos' : 'Você ainda não tem reportes.'}</Text>
          <Text style={styles.meta}>{meu ? 'Continue ajudando a cidade com novos reportes.' : 'Envie seu primeiro reporte para participar.'}</Text>
        </Card>}
        {!user && <Button title="Entrar para participar" outline onPress={() => router.push('/(tabs)')} />}
        {erro && <View style={styles.intro}>
          <Text accessibilityRole="alert" style={styles.error}>{erro}</Text>
          <Button title="Tentar novamente" outline onPress={() => void recarregar()} />
        </View>}
      </View>}
      ListEmptyComponent={carregando ? <ActivityIndicator accessibilityLabel="Carregando ranking" color={Colors.green} />
        : !erro ? <Text style={styles.empty}>Nenhum participante ainda. O primeiro reporte começa o ranking.</Text> : null}
      renderItem={({ item }) => {
        const souEu = item.idNotificante === user?.uid;
        return <View accessibilityLabel={'Participante do ranking: ' + (souEu ? 'Você' : item.idNotificante)}>
          <Card style={[styles.row, ...(souEu ? [styles.mine] : [])]}>
            <View style={styles.position}><Text style={styles.positionText}>{item.posicao}º</Text></View>
            <View style={styles.person}>
              <Text style={styles.name}>{souEu ? 'Você' : 'Colaborador ' + item.idNotificante.slice(0, 8)}</Text>
              <Text style={styles.meta}>{item.reportes} {item.reportes === 1 ? 'reporte enviado' : 'reportes enviados'}</Text>
            </View>
            <Text style={styles.points}>{item.pontos} pts</Text>
          </Card>
        </View>;
      }} />
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title: { fontSize: 22, fontWeight: '900', color: Colors.text },
  content: { padding: 16, gap: 10, flexGrow: 1 }, intro: { gap: 12, marginBottom: 6 },
  subtitle: { color: Colors.muted, fontSize: 13, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mine: { borderColor: Colors.green, backgroundColor: Colors.greenSoft }, person: { flex: 1 },
  position: { minWidth: 38, minHeight: 38, borderRadius: 19, backgroundColor: Colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  positionText: { color: Colors.green, fontWeight: '900' },
  name: { color: Colors.text, fontWeight: '800', fontSize: 14 },
  meta: { marginTop: 4, color: Colors.muted, fontSize: 12 },
  points: { color: Colors.green, fontWeight: '800', fontSize: 14 },
  error: { color: Colors.red, lineHeight: 20 }, empty: { color: Colors.muted, textAlign: 'center', paddingVertical: 24 },
});
