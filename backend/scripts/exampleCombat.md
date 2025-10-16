# Exemple de Combat Narratif

## Scénario : Bandits sur la route

### Contexte
Le personnage voyage sur une route forestière quand il tombe sur 3 bandits qui bloquent le chemin.

### Choix disponibles

#### 1. Attaquer frontalement (Force)
- **Difficulté** : 12
- **Jet** : 1d20 + modificateur de Force

**Si Succès :**
- Narrative : "Votre attaque est foudroyante ! Les bandits fuient."
- Récompenses : 50 XP, 2 or, 5 argent, 20 cuivre
- Conséquences : -10 PV

**Si Critique (nat 20) :**
- Narrative : "Coup magistral ! Le chef se rend."
- Récompenses : 100 XP, 5 or, Épée en Acier (rare)

**Si Échec :**
- Narrative : "Vous êtes submergé par le nombre."
- Conséquences : -30 PV, perte de 2 argent et 50 cuivre

#### 2. Négocier (Charisme)
- **Difficulté** : 14
- **Jet** : 1d20 + modificateur de Charisme

**Si Succès :**
- Narrative : "Le chef accepte un compromis."
- Récompenses : 40 XP
- Coût : 3 argent

**Si Échec :**
- Narrative : "Ils vous dépouillent et vous laissent partir."
- Conséquences : -15 PV, perte de 1 or et 5 argent

#### 3. Contourner discrètement (Dextérité)
- **Difficulté** : 13
- **Jet** : 1d20 + modificateur de Dextérité

**Si Succès :**
- Narrative : "Vous passez inaperçu et trouvez une bourse."
- Récompenses : 30 XP, 8 argent, 40 cuivre

**Si Échec :**
- Narrative : "Une branche craque ! Vous fuyez épuisé."
- Conséquences : -20 PV

## Calcul du jet

```javascript
// Exemple : Guerrier avec Force 15 attaque
const force = 15;
const modificateur = Math.floor((force - 10) / 2); // +2
const diceRoll = Math.floor(Math.random() * 20) + 1; // 1d20
const total = diceRoll + modificateur;

// Si dice = 15
// Total = 15 + 2 = 17
// 17 >= 12 (difficulté) → SUCCÈS !
```

## Exemple de résolution complète

**Personnage** : Aragorn (Guerrier niveau 1)
- Force : 15 (mod +2)
- PV actuels : 100/100
- Monnaie : 10 or, 50 argent, 100 cuivre

**Action** : Attaquer frontalement

**Jet** :
- Dé : 15
- Modificateur : +2
- Total : 17
- Difficulté : 12
- **SUCCÈS !**

**Résultats** :
- Narrative affichée : "Votre attaque est foudroyante ! Les bandits fuient."
- +50 XP (total : 50/100)
- +2 or, +5 argent, +20 cuivre
  - Nouvelle monnaie : 12 or, 55 argent, 120 cuivre
  - Conversion auto : 12 or, 56 argent, 20 cuivre
- -10 PV (total : 90/100)
