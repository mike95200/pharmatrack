PharmaTrack - Prototype React (Vite)
=====================================
Ceci est un prototype interactif de l'application **PharmaTrack** pour le suivi des caisses pharmaceutiques.

Caractéristiques:
- Application web (PWA friendly) prototype
- Espace Admin: création de caisses, tableau, génération de QR code (PNG)
- Espace Livreur: scanner QR via la caméra (html5-qrcode), enregistrement GPS, marquer livré
- Stockage local via localStorage (simule un backend)

Prérequis:
- Node.js 18+ recommandé
- npm

Installation et test:
1. Depuis ce dossier, installe les dépendances:
   npm install

2. Démarre le serveur de développement:
   npm run dev

3. Ouvre l'URL fournie par Vite dans ton navigateur:
   - Sur PC: choisir le rôle Administrateur
   - Sur smartphone (même réseau Wi‑Fi): choisir Livreurs, autoriser caméra et géolocalisation

Notes:
- Le scanner QR attend un QR contenant un JSON: {"boxId":"BX-001"} ou simplement le texte de l'ID.
- Pour production: remplacer localStorage par Firestore / Supabase, ajouter authentification, HTTPS, stockage d'images, etc.

Dépendances clés:
- qrcode
- html5-qrcode
- react-icons
