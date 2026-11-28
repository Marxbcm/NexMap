
import React, { useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator
} from 'react-native';

import * as Location from 'expo-location';

export default function App() {

  const [tela, setTela] = useState('localizacao');
  const [localizacao, setLocalizacao] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  // Buscar localização atual
  async function buscarLocalizacao() {

    try {

      setCarregando(true);
      setErro('');

      // Solicitar permissão
      const permissao =
        await Location.requestForegroundPermissionsAsync();

      if (permissao.status !== 'granted') {
        setErro('Permissão de localização não concedida.');
        return;
      }

      // Obter coordenadas do GPS
      const resultado =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });

      const latitude = resultado.coords.latitude;
      const longitude = resultado.coords.longitude;

      // Consultar endereço aproximado
      let endereco = 'Endereço não disponível';

      try {

        const dadosEndereco =
          await Location.reverseGeocodeAsync({
            latitude,
            longitude
          });

        if (dadosEndereco.length > 0) {

          const dados = dadosEndereco[0];

          endereco = [
            dados.street,
            dados.streetNumber,
            dados.district,
            dados.city,
            dados.region
          ].filter(Boolean).join(', ');

          if (!endereco) {
            endereco = 'Endereço não identificado';
          }
        }

      } catch (erroEndereco) {
        console.log('Erro ao consultar endereço:', erroEndereco);
      }

      // Criar registro
      const registro = {
        id: Date.now().toString(),
        latitude,
        longitude,
        endereco,
        data: new Date().toLocaleString('pt-BR')
      };

      setLocalizacao(registro);

      // Adicionar ao histórico
      setHistorico(anterior => [
        registro,
        ...anterior
      ]);

    } catch (erro) {

      console.log('Erro na localização:', erro);

      setErro(
        'Não foi possível obter sua localização. Verifique se o GPS está ativado.'
      );

    } finally {

      setCarregando(false);

    }
  }

  // Tela de localização
  function TelaLocalizacao() {

    return (
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.titulo}>
          MEU LOCALIZADOR
        </Text>

        <Text style={styles.subtitulo}>
          Descubra sua localização atual
        </Text>

        <View style={styles.card}>

          <Text style={styles.cardTitulo}>
            Minha localização
          </Text>

          {localizacao ? (

            <View>

              <Text style={styles.informacao}>
                Latitude
              </Text>

              <Text style={styles.valor}>
                {localizacao.latitude.toFixed(6)}
              </Text>

              <Text style={styles.informacao}>
                Longitude
              </Text>

              <Text style={styles.valor}>
                {localizacao.longitude.toFixed(6)}
              </Text>

              <Text style={styles.informacao}>
                Endereço aproximado
              </Text>

              <Text style={styles.endereco}>
                {localizacao.endereco}
              </Text>

              <Text style={styles.data}>
                Consultado em: {localizacao.data}
              </Text>

            </View>

          ) : (

            <Text style={styles.mensagem}>
              Você ainda não consultou sua localização.
            </Text>

          )}

        </View>

        {erro !== '' && (
          <Text style={styles.erro}>
            {erro}
          </Text>
        )}

        <TouchableOpacity
          style={styles.botao}
          onPress={buscarLocalizacao}
          disabled={carregando}
        >

          {carregando ? (

            <ActivityIndicator color="#FFFFFF" />

          ) : (

            <Text style={styles.textoBotao}>
              BUSCAR MINHA LOCALIZAÇÃO
            </Text>

          )}

        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={() => setTela('historico')}
        >

          <Text style={styles.textoBotao}>
            VER HISTÓRICO
          </Text>

        </TouchableOpacity>

      </ScrollView>
    );
  }

  // Tela de histórico
  function TelaHistorico() {

    return (
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.titulo}>
          HISTÓRICO
        </Text>

        <Text style={styles.subtitulo}>
          Localizações consultadas
        </Text>

        {historico.length === 0 ? (

          <Text style={styles.mensagem}>
            Nenhuma localização foi consultada ainda.
          </Text>

        ) : (

          historico.map(item => (

            <View key={item.id} style={styles.card}>

              <Text style={styles.cardTitulo}>
                Localização consultada
              </Text>

              <Text style={styles.informacao}>
                Latitude: {item.latitude.toFixed(6)}
              </Text>

              <Text style={styles.informacao}>
                Longitude: {item.longitude.toFixed(6)}
              </Text>

              <Text style={styles.endereco}>
                {item.endereco}
              </Text>

              <Text style={styles.data}>
                {item.data}
              </Text>

            </View>

          ))

        )}

        <TouchableOpacity
          style={styles.botao}
          onPress={() => setTela('localizacao')}
        >

          <Text style={styles.textoBotao}>
            VOLTAR
          </Text>

        </TouchableOpacity>

      </ScrollView>
    );
  }

  return tela === 'localizacao'
    ? <TelaLocalizacao />
    : <TelaHistorico />;

}

// Estilização
const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    backgroundColor: '#F2F4F8',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },

  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#202B46',
    marginBottom: 10
  },

  subtitulo: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 25,
    textAlign: 'center'
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    width: '100%',
    marginBottom: 15,
    elevation: 3
  },

  cardTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#202B46',
    marginBottom: 15
  },

  informacao: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 10
  },

  valor: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#E67E22',
    marginTop: 3
  },

  endereco: {
    fontSize: 16,
    color: '#202B46',
    marginTop: 5
  },

  data: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 12
  },

  mensagem: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginVertical: 20
  },

  erro: {
    color: '#DC2626',
    textAlign: 'center',
    marginVertical: 10
  },

  botao: {
    backgroundColor: '#E67E22',
    padding: 17,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 10
  },

  botaoSecundario: {
    backgroundColor: '#202B46',
    padding: 17,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 10
  },

  textoBotao: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14
  }

});
