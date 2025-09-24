# Dokumentum Törlés Funkció

## Áttekintés

A dokumentum kezelő rendszerben lehetőség van a feltöltött dokumentumok törlésére bármilyen validációs státusszal (PENDING, VALIDATED, INVALID).

## Funkcionális követelmények

### ✅ Implementált funkciók

1. **Törlés gomb megjelenítése**
   - Minden dokumentum kártyán megjelenik egy piros törlés ikon
   - A gomb csak akkor látható, ha az `onDelete` callback át van adva

2. **Megerősítő dialógus**
   - Törlés gomb megnyomásakor modal dialógus jelenik meg
   - Megjeleníti a törlendő dokumentum részleteit
   - "Mégse" és "Törlés" opciókkal

3. **API endpoint**
   - `DELETE /api/documents/[id]` endpoint
   - Fizikai fájl törlése a szerverről
   - Adatbázis rekord törlése
   - Hibakezelés minden szinten

4. **UI frissítés**
   - Sikeres törlés után optimista UI frissítés
   - Dokumentum eltűnik a listából anélkül, hogy újra kellene tölteni

## Technikai implementáció

### Backend (API Route)

**Fájl:** `src/app/api/documents/[id]/route.ts`

```typescript
export async function DELETE(request: NextRequest, { params }: { params: { id: string } })
```

**Funkciók:**
1. Dokumentum keresése az adatbázisban
2. Fizikai fájl törlése (`fs.unlink`)
3. Adatbázis rekord törlése
4. Hibakezelés és logging

**Hibakezelés:**
- 400: Hiányzó document ID
- 404: Dokumentum nem található
- 500: Szerver vagy adatbázis hiba

### Frontend (Komponens)

**Fájl:** `src/components/DocumentCard.tsx`

**Új funkciók:**
- `showDeleteDialog` state a modal kezeléséhez
- `isDeleting` state a törlés folyamat alatt
- `onDelete` callback prop a szülő komponens értesítéséhez

**UI elemek:**
- Törlés gomb (piros színű, `Trash2` ikon)
- Modal dialógus overlay-el
- Törlés folyamat jelzője

### Szülő komponens frissítése

**Fájl:** `src/app/page.tsx`

**Új funkció:**
```typescript
const handleDocumentDelete = (documentId: string) => {
  setDocuments(prevDocuments =>
    prevDocuments.filter(doc => doc.id !== documentId)
  )
}
```

## Biztonsági megfontolások

1. **Cascade törlés**
   - Csak a document rekord törlése (DocumentType megmarad)
   - Orphan fájlok kezelése

2. **Jogosultság ellenőrzés**
   - Jelenleg nincs implementálva
   - Jövőbeli fejlesztés: felhasználó alapú jogosultságok

3. **Soft delete vs Hard delete**
   - Jelenlegi implementáció: Hard delete
   - Fizikai fájl és adatbázis rekord végleges törlése

## Tesztelés

### Unit tesztek

**Fájl:** `src/app/api/documents/__tests__/delete.test.ts`

**Tesztelt esetek:**
1. ✅ Sikeres törlés (fájl + adatbázis)
2. ✅ Dokumentum nem található (404)
3. ✅ Hiányzó document ID (400)
4. ✅ Fizikai fájl törlés sikertelen (folytatás adatbázis törléssel)
5. ✅ Adatbázis hiba kezelése
6. ✅ Nem létező fájl kezelése

### Manuális tesztelés

1. **Törlés folyamat tesztje:**
   - Dokumentum feltöltése
   - Törlés gomb megnyomása
   - Megerősítő dialógus használata
   - UI frissítés ellenőrzése

2. **Hibakezelés tesztje:**
   - Szerver leállítása törlés közben
   - Hálózati kapcsolat megszakítása
   - Nem létező dokumentum törlési kísérlete

## API Dokumentáció

### DELETE `/api/documents/[id]`

**Request:**
- Method: DELETE
- Path parameter: `id` (string) - dokumentum UUID

**Response sikeres törlés esetén (200):**
```json
{
  "success": true,
  "message": "Document deleted successfully",
  "deletedDocument": {
    "id": "doc-uuid",
    "originalName": "document.pdf",
    "fileName": "timestamp-document.pdf"
  }
}
```

**Response hibás esetén:**
```json
// 404 - Not Found
{
  "error": "Document not found"
}

// 400 - Bad Request
{
  "error": "Document ID is required"
}

// 500 - Server Error
{
  "error": "Failed to delete document"
}
```

## Jövőbeli fejlesztések

1. **Soft delete implementáció**
   - `deletedAt` timestamp mező hozzáadása
   - "Kuka" nézet törölt dokumentumokhoz
   - Restore funkció

2. **Batch törlés**
   - Több dokumentum egyidejű kijelölése
   - Tömeges törlés funkció

3. **Jogosultság rendszer**
   - Csak a feltöltő törölhesse a dokumentumot
   - Admin jogosultság minden dokumentumhoz

4. **Audit log**
   - Törlési műveletek naplózása
   - Ki, mikor, mit törölt

## Használat

1. **Dokumentum törlése:**
   - Menj a főoldalra (`/`)
   - Keresd meg a törölni kívánt dokumentumot
   - Kattints a piros törlés gombra
   - Erősítsd meg a törölést a dialógusban

2. **Törlés megszakítása:**
   - Nyomj "Mégse" gombot a dialógusban
   - Vagy kattints a dialóguson kívülre

A funkció minden dokumentummal működik, függetlenül a validációs státusztól.