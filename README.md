# Document Management System

AI-alapú dokumentum validáló és kezelő rendszer.

## Funkciók

### ✅ Implementált funkciók

1. **Dokumentumtár** (`/`)
   - Feltöltött dokumentumok megtekintése kártyás nézetben
   - Keresés dokumentum név, típus vagy feltöltő szerint
   - Szűrés validációs státusz alapján (Összes, Validáció alatt, Validált, Hibás)
   - Statisztikák megjelenítése
   - Real-time frissítés

2. **Dokumentum feltöltés** (`/upload`)
   - Drag & drop fájl feltöltés
   - Dokumentum típus kiválasztása
   - Feltöltő név megadása
   - Támogatott formátumok: PDF, DOC, DOCX, TXT, JPG, PNG
   - Sikeres/hiba üzenetek

3. **AI Agent Validáció**
   - Automatikus dokumentum validáció feltöltés után
   - Szimuláció: 70% eséllyel validált, 30% eséllyel hibás
   - 2 másodperces késleltetéssel szimulálja a feldolgozást
   - Validációs megjegyzések tárolása

4. **Chat interfész** (`/chat`)
   - Interaktív chat a rendszerrel
   - Dokumentum statistikák lekérdezése
   - Típusok listázása
   - Segítség és információk
   - Valós idejű üzenetek

5. **Karbantartó felület** (`/maintenance`)
   - Dokumentum típusok hozzáadása
   - Dokumentum típusok szerkesztése
   - Dokumentum típusok törlése (ha nincs használatban)
   - Törlés megerősítése

6. **Dokumentum törlés**
   - Dokumentumok törlése bármilyen validációs státusszal
   - Megerősítő dialógus törlés előtt
   - Fizikai fájl és adatbázis rekord egyidejű törlése
   - Optimista UI frissítés

## Technológiai Stack

- **Frontend**: Next.js 14 (App Router)
- **Adatbázis**: SQLite + Prisma ORM
- **Validáció**: Zod schema validation
- **Forms**: React Hook Form
- **Date**: date-fns
- **Icons**: Lucide React
- **Styling**: Tailwind CSS

## Telepítés és futtatás

### 1. Függőségek telepítése
```bash
npm install
```

### 2. Adatbázis inicializálása
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### 3. Fejlesztői szerver indítása
```bash
npm run dev
```

Az alkalmazás elérhető: http://localhost:3000

## Státuszok

- **PENDING**: Feltöltés után, validáció alatt
- **VALIDATED**: AI Agent sikeresen validálta
- **INVALID**: AI Agent hibásnak találta

## Design Rendszer

A teljes alkalmazás egy egységes Tailwind CSS design rendszert követ a Design Guidelines dokumentum alapján.
# document_validator
