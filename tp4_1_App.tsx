import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type CarteDepenseProps = {
  depense: Depense;
  onBasculer: (id: number) => void;
  onModifier: (depense: Depense) => void;
  onSupprimer: (id: number) => void;
};

function CarteDepense({
  depense,
  onBasculer,
  onModifier,
  onSupprimer,
}: CarteDepenseProps) {
  return (
    <View style={styles.carte}>
      <View style={styles.enteteCarte}>
        <View style={styles.infoLibelle}>
          <Text style={styles.titreDepense}>{depense.libelle}</Text>
          <View style={styles.aligneSousTitre}>
            <Text style={styles.tagCategorie}>{depense.categorie}</Text>
            <Text style={styles.separateur}>|</Text>
            <View
              style={[
                styles.badge,
                depense.validee ? styles.badgeValidee : styles.badgeAttente,
              ]}
            >
              <Text style={styles.texteBadge}>
                {depense.validee ? 'Validée' : 'En attente'}
              </Text>
            </View>
          </View>
        </View>
        <Text style={styles.montantDepense}>
          {depense.montant.toFixed(2)} MAD
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[styles.boutonAction, styles.boutonStatut]}
          onPress={() => onBasculer(depense.id)}
        >
          <Text style={styles.texteBoutonAction}>
            {depense.validee ? 'Annuler validation' : 'Valider'}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.boutonAction, styles.boutonModifier]}
          onPress={() => onModifier(depense)}
        >
          <Text style={styles.texteBoutonAction}>Modifier</Text>
        </Pressable>
        <Pressable
          style={[styles.boutonAction, styles.boutonSupprimer]}
          onPress={() => onSupprimer(depense.id)}
        >
          <Text style={styles.texteBoutonAction}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const BUDGET_INITIAL = 200;

  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const [libelle, setLibelle] = useState('');
  const [montantTexte, setMontantTexte] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [idEnEdition, setIdEnEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

  const totalDepensesCount = depenses.length;
  const montantTotal = depenses.reduce((acc, d) => acc + d.montant, 0);
  const montantValide = depenses
    .filter((d) => d.validee)
    .reduce((acc, d) => acc + d.montant, 0);
  const montantEnAttente = depenses
    .filter((d) => !d.validee)
    .reduce((acc, d) => acc + d.montant, 0);
  const budgetRestant = BUDGET_INITIAL - montantTotal;

  const depensesAffichees =
    filtre === 'En attente'
      ? depenses.filter((d) => !d.validee)
      : depenses;

  function validerSaisie() {
    const libellePropre = libelle.trim();
    if (libellePropre.length === 0) {
      Alert.alert('Erreur de saisie', 'Le libellé ne peut pas être vide.');
      return { valide: false, libellePropre: '', montantNum: 0 };
    }

    const montantFormate = montantTexte.replace(',', '.');
    const montantNum = Number(montantFormate);

    if (isNaN(montantNum) || !Number.isFinite(montantNum) || montantNum <= 0) {
      Alert.alert(
        'Erreur de saisie',
        'Veuillez saisir un montant numérique strictement positif.'
      );
      return { valide: false, libellePropre: '', montantNum: 0 };
    }

    const parties = montantFormate.split('.');
    if (parties.length > 2 || (parties[1] && parties[1].length > 2)) {
      Alert.alert(
        'Erreur de format',
        'Le montant ne peut pas dépasser 2 chiffres après la virgule.'
      );
      return { valide: false, libellePropre: '', montantNum: 0 };
    }

    return {
      valide: true,
      libellePropre,
      montantNum: Number(montantNum.toFixed(2)),
    };
  }

  function enregistrerDepense() {
    const check = validerSaisie();
    if (!check.valide) return;

    if (idEnEdition !== null) {
      setDepenses((anciennes) =>
        anciennes.map((d) =>
          d.id === idEnEdition
            ? {
                ...d,
                libelle: check.libellePropre,
                montant: check.montantNum,
                categorie,
              }
            : d
        )
      );
      setIdEnEdition(null);
    } else {
      const nouveauId =
        depenses.length > 0 ? Math.max(...depenses.map((d) => d.id)) + 1 : 1;
      const nouvelleDepense: Depense = {
        id: nouveauId,
        libelle: check.libellePropre,
        montant: check.montantNum,
        categorie,
        validee: false,
      };
      setDepenses((anciennes) => [...anciennes, nouvelleDepense]);
    }

    reinitialiserFormulaire();
  }

  function reinitialiserFormulaire() {
    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setIdEnEdition(null);
  }

  function commencerEdition(depense: Depense) {
    setLibelle(depense.libelle);
    setMontantTexte(String(depense.montant));
    setCategorie(depense.categorie);
    setIdEnEdition(depense.id);
  }

  function basculerValidation(id: number) {
    setDepenses((anciennes) =>
      anciennes.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
  }

  function supprimerDepense(id: number) {
    setDepenses((anciennes) => anciennes.filter((d) => d.id !== id));
    if (idEnEdition === id) {
      reinitialiserFormulaire();
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titrePrincipal}>CampusBudget</Text>
        <Text style={styles.sousTitre}>Mes dépenses étudiantes - IAIL S5</Text>
      </View>

      <View style={styles.carteBudget}>
        <View style={styles.rangeeBudgetMain}>
          <Text style={styles.labelTotal}>Total dépensé :</Text>
          <Text style={styles.valeurTotal}>
            {montantTotal.toFixed(2)} MAD
          </Text>
        </View>

        <View style={styles.rangeeBudgetStatut}>
          {budgetRestant >= 0 ? (
            <Text style={styles.texteBudgetRestant}>
              Budget restant :{' '}
              <Text style={styles.valeurPositifs}>
                {budgetRestant.toFixed(2)} MAD
              </Text>
            </Text>
          ) : (
            <Text style={styles.texteBudgetDepasse}>
              Budget dépassé de :{' '}
              <Text style={styles.valeurNegatifs}>
                {Math.abs(budgetRestant).toFixed(2)} MAD
              </Text>
            </Text>
          )}
        </View>

        <View style={styles.detailsVentilation}>
          <Text style={styles.texteVentilation}>
            Validées : {montantValide.toFixed(2)} MAD
          </Text>
          <Text style={styles.texteVentilation}>|</Text>
          <Text style={styles.texteVentilation}>
            En attente : {montantEnAttente.toFixed(2)} MAD
          </Text>
        </View>
      </View>

      <View style={styles.formulaire}>
        <Text style={styles.titreFormulaire}>
          {idEnEdition !== null ? 'Modifier la dépense' : 'Ajouter une dépense'}
        </Text>

        <TextInput
          style={styles.champSaisie}
          placeholder="Libellé (ex. Cahier)"
          value={libelle}
          onChangeText={setLibelle}
        />

        <TextInput
          style={styles.champSaisie}
          placeholder="Montant en MAD (ex. 35.50)"
          value={montantTexte}
          onChangeText={setMontantTexte}
          keyboardType="numeric"
        />

        <View style={styles.rangeeCategories}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.boutonCategorie,
                categorie === cat && styles.boutonCategorieSelectionnee,
              ]}
              onPress={() => setCategorie(cat)}
            >
              <Text
                style={[
                  styles.texteCategorie,
                  categorie === cat && styles.texteCategorieSelectionnee,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.rangeeBoutonsForm}>
          <Pressable
            style={styles.boutonEnregistrer}
            onPress={enregistrerDepense}
          >
            <Text style={styles.texteBoutonEnregistrer}>
              {idEnEdition !== null ? 'Enregistrer' : 'Ajouter'}
            </Text>
          </Pressable>
          {idEnEdition !== null && (
            <Pressable
              style={styles.boutonAnnuler}
              onPress={reinitialiserFormulaire}
            >
              <Text style={styles.texteBoutonAnnuler}>Annuler</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.barreFiltres}>
        <Text style={styles.labelFiltre}>Affichage :</Text>
        <Pressable
          style={[
            styles.boutonFiltre,
            filtre === 'Toutes' && styles.boutonFiltreActif,
          ]}
          onPress={() => setFiltre('Toutes')}
        >
          <Text
            style={[
              styles.texteFiltre,
              filtre === 'Toutes' && styles.texteFiltreActif,
            ]}
          >
            Toutes ({totalDepensesCount})
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.boutonFiltre,
            filtre === 'En attente' && styles.boutonFiltreActif,
          ]}
          onPress={() => setFiltre('En attente')}
        >
          <Text
            style={[
              styles.texteFiltre,
              filtre === 'En attente' && styles.texteFiltreActif,
            ]}
          >
            En attente ({depenses.filter((d) => !d.validee).length})
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={depensesAffichees}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CarteDepense
            depense={item}
            onBasculer={basculerValidation}
            onModifier={commencerEdition}
            onSupprimer={supprimerDepense}
          />
        )}
        contentContainerStyle={styles.listeContenu}
        ListEmptyComponent={
          <View style={styles.blocVide}>
            <Text style={styles.texteVide}>Aucune dépense à afficher.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F7FD',
    paddingTop: 35,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  titrePrincipal: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#00235C',
  },
  sousTitre: {
    fontSize: 13,
    color: '#4C5360',
    marginTop: 2,
  },
  carteBudget: {
    backgroundColor: '#DCEBFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#B8CEE8',
  },
  rangeeBudgetMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  labelTotal: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#00235C',
  },
  valeurTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00235C',
  },
  rangeeBudgetStatut: {
    marginBottom: 6,
  },
  texteBudgetRestant: {
    fontSize: 14,
    color: '#00235C',
  },
  texteBudgetDepasse: {
    fontSize: 14,
    color: '#990000',
    fontWeight: 'bold',
  },
  valeurPositifs: {
    fontWeight: 'bold',
    color: '#167049',
  },
  valeurNegatifs: {
    fontWeight: 'bold',
    color: '#D93025',
  },
  detailsVentilation: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  texteVentilation: {
    fontSize: 12,
    color: '#3D4A5C',
  },
  formulaire: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D8E6F8',
  },
  titreFormulaire: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00235C',
    marginBottom: 8,
  },
  champSaisie: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#00235C',
    marginBottom: 8,
  },
  rangeeCategories: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  boutonCategorie: {
    flex: 1,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  boutonCategorieSelectionnee: {
    backgroundColor: '#00235C',
    borderColor: '#00235C',
  },
  texteCategorie: {
    fontSize: 12,
    color: '#334155',
  },
  texteCategorieSelectionnee: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  rangeeBoutonsForm: {
    flexDirection: 'row',
    gap: 8,
  },
  boutonEnregistrer: {
    flex: 1,
    backgroundColor: '#00235C',
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  texteBoutonEnregistrer: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  boutonAnnuler: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  texteBoutonAnnuler: {
    color: '#334155',
    fontWeight: '600',
    fontSize: 14,
  },
  barreFiltres: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 8,
  },
  labelFiltre: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  boutonFiltre: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  boutonFiltreActif: {
    backgroundColor: '#00235C',
  },
  texteFiltre: {
    fontSize: 12,
    color: '#334155',
  },
  texteFiltreActif: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  listeContenu: {
    paddingHorizontal: 16,
    paddingBottom: 25,
  },
  carte: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#D8E6F8',
  },
  enteteCarte: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  infoLibelle: {
    flex: 1,
    paddingRight: 8,
  },
  titreDepense: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00235C',
    marginBottom: 3,
  },
  aligneSousTitre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tagCategorie: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  separateur: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  montantDepense: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00235C',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeAttente: {
    backgroundColor: '#FFEAD5',
  },
  badgeValidee: {
    backgroundColor: '#D6F5E7',
  },
  texteBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#00235C',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
  },
  boutonAction: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  boutonStatut: {
    backgroundColor: '#E2E8F0',
  },
  boutonModifier: {
    backgroundColor: '#E0F2FE',
  },
  boutonSupprimer: {
    backgroundColor: '#FFE5E5',
  },
  texteBoutonAction: {
    fontSize: 11,
    fontWeight: '600',
    color: '#00235C',
  },
  blocVide: {
    padding: 30,
    alignItems: 'center',
  },
  texteVide: {
    fontSize: 14,
    color: '#64748B',
  },
});
