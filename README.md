# QR Code Scanner - Extension Raycast

Une extension Raycast pour scanner des QR codes en utilisant la caméra de votre MacBook.

## Fonctionnalités

- Scan automatique de QR codes via la caméra intégrée
- Détection automatique des URLs et ouverture dans le navigateur
- Copie automatique du contenu dans le presse-papier
- Interface visuelle avec progression en temps réel
- Préférences configurables (timeout, auto-ouverture URLs, auto-copie)
- Gestion d'erreurs robuste avec messages clairs

## Prérequis

### 1. Python 3

Vérifiez que Python 3 est installé:

```bash
python3 --version
```

Si Python 3 n'est pas installé, installez-le via Homebrew:

```bash
brew install python3
```

### 2. Dépendances Python

Installez les dépendances Python nécessaires:

```bash
pip3 install -r requirements.txt
```

Ou manuellement:

```bash
pip3 install opencv-python pyzbar
```

### 3. ZBar (requis pour pyzbar)

Sur macOS, installez ZBar via Homebrew:

```bash
brew install zbar
```

### 4. Permissions caméra

L'extension nécessite l'accès à la caméra. Lors de la première utilisation, macOS demandera l'autorisation. Si le scanner ne fonctionne pas:

1. Ouvrez **Préférences Système** > **Sécurité et confidentialité** > **Caméra**
2. Assurez-vous que **Raycast** ou **Terminal** (selon comment vous lancez l'extension) a l'autorisation

## Installation

### Développement local

1. Clonez ou naviguez vers ce dossier
2. Installez les dépendances Node.js:

```bash
npm install
```

3. Développez l'extension:

```bash
npm run dev
```

4. Dans Raycast, recherchez "Scan QR Code"

### Construction

Pour construire l'extension:

```bash
npm run build
```

## Utilisation

1. Ouvrez Raycast (Cmd + Space par défaut)
2. Tapez "Scan QR Code"
3. Appuyez sur Entrée
4. Placez un QR code devant votre caméra
5. L'extension détectera automatiquement le QR code et:
   - Affichera le contenu
   - Copiera le contenu dans le presse-papier (si activé)
   - Ouvrira l'URL dans le navigateur si c'est une URL (si activé)

## Configuration

Accédez aux préférences de l'extension dans Raycast:

- **Scan Timeout**: Durée maximale d'attente pour la détection (défaut: 12 secondes)
- **Auto-open URLs**: Ouvrir automatiquement les URLs détectées (défaut: activé)
- **Auto-copy to Clipboard**: Copier automatiquement le contenu (défaut: activé)

## Structure du projet

```
qrcode-scanner-raycast/
├── package.json              # Configuration Raycast et dépendances Node.js
├── requirements.txt          # Dépendances Python
├── README.md                 # Ce fichier
├── src/
│   ├── scan-qrcode.tsx      # Interface Raycast (TypeScript/React)
│   └── scripts/
│       └── qr_scanner.py    # Script Python de scan de QR codes
```

## Améliorations par rapport au script original

1. **Interface utilisateur professionnelle**: Vue Raycast avec progression en temps réel
2. **Gestion d'erreurs améliorée**: Messages d'erreur clairs et gestion des cas limites
3. **Configuration flexible**: Préférences Raycast pour personnaliser le comportement
4. **Performance optimisée**:
   - Configuration de la caméra pour de meilleures performances
   - Délai de warm-up de la caméra
   - Réduction de l'utilisation CPU
5. **Sortie structurée**: JSON pour une communication robuste entre Python et TypeScript
6. **Feedback utilisateur**: Progression en temps réel et métadonnées détaillées
7. **Actions contextuelles**: Ouvrir, copier, coller selon le type de contenu

## Dépannage

### "Impossible d'ouvrir la caméra"

- Vérifiez les permissions caméra dans Préférences Système
- Fermez les autres applications utilisant la caméra
- Redémarrez Raycast

### "Python 3 n'est pas installé"

```bash
brew install python3
```

### Erreurs d'import Python

```bash
pip3 install --upgrade opencv-python pyzbar
brew install zbar
```

### La caméra s'allume mais ne détecte rien

- Assurez-vous que le QR code est bien visible et net
- Rapprochez ou éloignez le QR code de la caméra
- Augmentez le timeout dans les préférences
- Vérifiez l'éclairage (évitez les reflets)

## Licence

MIT

## Contribution

Les contributions sont les bienvenues! N'hésitez pas à ouvrir des issues ou des pull requests.
