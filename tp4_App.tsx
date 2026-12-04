import React, { useState } from 'react';
import {
  SafeAreaView, View, Text, TextInput, Pressable,
  FlatList, StyleSheet, Alert
} from 'react-native';

type Tache = {
  id: number;
  titre: string;
  faite: boolean;
};

type CarteTacheProps = {
  item: Tache;
  onBasculer: (id: number) => void;
  onSupprimer: (id: number) => void;
};

function CarteTache({ item, onBasculer, onSupprimer }: CarteTacheProps) {
  return (
    <View style={styles.carte}>
      <View style={styles.infoTache}>
        <Text style={[styles.titreTache, item.faite && styles.titreBarre]}>
          {item.titre}
        </Text>
        <View style={[styles.badge, item.faite ? styles.badgeFait : styles.badgeAFaire]}>
          <Text style={styles.texteBadge}>{item.faite ? 'Terminee' : 'A faire'}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[styles.boutonAction, styles.boutonBasculer]}
          onPress={() => onBasculer(item.id)}
        >
          <Text style={styles.texteBoutonAction}>
            {item.faite ? 'Retablir' : 'Terminer'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.boutonAction, styles.boutonSupprimer]}
          onPress={() => onSupprimer(item.id)}
        >
          <Text style={styles.texteBoutonAction}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const [titre, setTitre] = useState('');
  const [prochainId, setProchainId] = useState(3);
  const [taches, setTaches] = useState<Tache[]>([
    { id: 1, titre: 'Lire le cours', faite: false },
    { id: 2, titre: 'Reviser JSX', faite: true },
  ]);

  const total = taches.length;
  const terminees = taches.filter((t) => t.faite).length;
  const restantes = total - terminees;

  function ajouterTache() {
    const propre = titre.trim();
    if (propre.length === 0) {
      Alert.alert('Erreur', 'Veuillez saisir un titre de tache valide.');
      return;
    }

    const nouvelle: Tache = {
      id: prochainId,
      titre: propre,
      faite: false,
    };

    setTaches((anciennes) => [...anciennes, nouvelle]);
    setProchainId((id) => id + 1);
    setTitre('');
  }

  function basculerTache(id: number) {
    setTaches((anciennes) =>
      anciennes.map((t) => (t.id === id ? { ...t, faite: !t.faite } : t))
    );
  }

  function supprimerTache(id: number) {
    setTaches((anciennes) => anciennes.filter((t) => t.id !== id));
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titrePrincipal}>CampusTasks</Text>
        <Text style={styles.sousTitre}>Gestion des taches - IAIL S5</Text>
      </View>

      <View style={styles.formulaire}>
        <TextInput
          style={styles.champSaisie}
          placeholder="Nouvelle tache..."
          value={titre}
          onChangeText={setTitre}
        />
        <Pressable style={styles.boutonAjouter} onPress={ajouterTache}>
          <Text style={styles.texteBoutonAjouter}>Ajouter</Text>
        </Pressable>
      </View>

      <View style={styles.barreStats}>
        <Text style={styles.texteStat}>Total : {total}</Text>
        <Text style={styles.texteStat}>Terminees : {terminees}</Text>
        <Text style={styles.texteStat}>Restantes : {restantes}</Text>
      </View>

      <FlatList
        data={taches}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CarteTache
            item={item}
            onBasculer={basculerTache}
            onSupprimer={supprimerTache}
          />
        )}
        contentContainerStyle={styles.listeContenu}
        ListEmptyComponent={
          <View style={styles.blocVide}>
            <Text style={styles.texteVide}>Aucune tache pour le moment.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F7FD', paddingTop: 40 },
  header: { paddingHorizontal: 20, marginBottom: 15 },
  titrePrincipal: { fontSize: 26, fontWeight: 'bold', color: '#00235C' },
  sousTitre: { fontSize: 14, color: '#4C5360', marginTop: 3 },
  formulaire: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 15, gap: 8 },
  champSaisie: {
    flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1,
    borderColor: '#D8E6F8', borderRadius: 10, paddingHorizontal: 14,
    paddingVertical: 10, fontSize: 15, color: '#00235C'
  },
  boutonAjouter: {
    backgroundColor: '#00235C', paddingHorizontal: 18,
    borderRadius: 10, justifyContent: 'center', alignItems: 'center'
  },
  texteBoutonAjouter: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  barreStats: {
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: '#DCEBFF', paddingVertical: 10, marginHorizontal: 16,
    borderRadius: 10, marginBottom: 15
  },
  texteStat: { color: '#00235C', fontWeight: '600', fontSize: 13 },
  listeContenu: { paddingHorizontal: 16, paddingBottom: 20 },
  carte: {
    backgroundColor: '#FFFFFF', borderRadius: 12, padding: 15,
    marginBottom: 10, borderWidth: 1, borderColor: '#D8E6F8'
  },
  infoTache: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titreTache: { fontSize: 16, fontWeight: 'bold', color: '#00235C', flex: 1, marginRight: 10 },
  titreBarre: { textDecorationLine: 'line-through', color: '#888888' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeAFaire: { backgroundColor: '#FFEAD5' },
  badgeFait: { backgroundColor: '#D6F5E7' },
  texteBadge: { fontSize: 11, fontWeight: 'bold', color: '#00235C' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  boutonAction: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  boutonBasculer: { backgroundColor: '#E8F1FF' },
  boutonSupprimer: { backgroundColor: '#FFE5E5' },
  texteBoutonAction: { fontSize: 12, fontWeight: '600', color: '#00235C' },
  blocVide: { padding: 30, alignItems: 'center' },
  texteVide: { fontSize: 15, color: '#888888' }
});
