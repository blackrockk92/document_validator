# n8n Integráció Dokumentáció

## Áttekintés

A dokumentum kezelő rendszer integrálva van az n8n workflow automatizálással, amely AI alapú dokumentum validációt biztosít. Amikor egy felhasználó feltölt egy új fájlt, a rendszer automatikusan elküld egy webhook hívást az n8n workflow-nak, amely AI Agent segítségével ellenőrzi a fájl tartalmát.

## Konfiguráció

### Környezeti változók

A `.env` fájlban állítsd be a következő változókat:

```env
N8N_WEBHOOK_URL="https://your-n8n-instance.com/webhook/your-webhook-id"
N8N_WEBHOOK_SECRET="optional-webhook-secret"
```

- **N8N_WEBHOOK_URL**: Az n8n webhook URL amelyre a validációs kérések mennek
- **N8N_WEBHOOK_SECRET**: Opcionális webhook titkosítás az biztonság érdekében

### n8n Workflow beállítása

1. Hozz létre egy új workflow-t n8n-ben
2. Add hozzá egy Webhook trigger node-ot
3. Konfiguráld a webhook-ot hogy fogadja a POST kéréseket
4. Add hozzá az AI Agent node-ot a dokumentum validáláshoz
5. Add hozzá egy HTTP Request node-ot a callback-hez

## API Dokumentáció

### Webhook hívás (Kimenő)

Amikor egy dokumentum feltöltésre kerül, a rendszer elküld egy POST kérést az n8n webhook-ra:

**URL:** `N8N_WEBHOOK_URL` környezeti változó értéke

**Headers:**
- `Content-Type: application/json`
- `Authorization: Bearer {N8N_WEBHOOK_SECRET}` (ha konfigurálva van)

**Body:**
```json
{
  "documentId": "document-uuid",
  "fileName": "2024-01-01-document.pdf",
  "originalName": "document.pdf",
  "filePath": "/uploads/2024-01-01-document.pdf",
  "fileSize": 1024000,
  "mimeType": "application/pdf",
  "documentType": "Invoice",
  "uploadedBy": "John Doe",
  "callbackUrl": "https://your-app.com/api/documents/validate-callback",
  "fileContentUrl": "https://your-app.com/api/uploads/uploads/2024-01-01-document.pdf"
}
```

### Callback endpoint (Bejövő)

Az n8n workflow a validáció befejezése után hívja meg ezt az endpoint-ot:

**URL:** `POST /api/documents/validate-callback`

**Headers:**
- `Content-Type: application/json`
- `Authorization: Bearer {N8N_WEBHOOK_SECRET}` (ha konfigurálva van)

**Body:**
```json
{
  "documentId": "document-uuid",
  "isValid": true,
  "validationNotes": "Document validated successfully by AI agent",
  "validatedAt": "2024-01-01T12:00:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "document": {
    "id": "document-uuid",
    "fileName": "2024-01-01-document.pdf",
    "validationStatus": "VALIDATED",
    "validatedAt": "2024-01-01T12:00:00Z",
    "validationNotes": "Document validated successfully by AI agent"
  },
  "message": "Validation result processed successfully"
}
```

## Működés

1. **Fájl feltöltés**: Felhasználó feltölt egy dokumentumot
2. **Adatbázis mentés**: Dokumentum elmentésre kerül `PENDING` státusszal
3. **n8n hívás**: Webhook kérés küldése az n8n workflow-nak
4. **AI validáció**: n8n AI Agent elemzi a dokumentumot
5. **Callback**: n8n visszahívja az eredménnyel
6. **Státusz frissítés**: Dokumentum státusza frissítve lesz `VALIDATED` vagy `INVALID`-ra

## Hibakezelés

### n8n szolgáltatás nem elérhető

Ha az n8n webhook hívás sikertelen:
- A dokumentum `INVALID` státuszra állítva lesz
- A validációs megjegyzés tartalmazza a hiba okát

### n8n nincs konfigurálva

Ha `N8N_WEBHOOK_URL` nincs beállítva:
- A dokumentum automatikusan `VALIDATED` státuszra áll (backward compatibility)
- Figyelmeztetés kerül a konzolra

### Érvénytelen callback

A callback endpoint ellenőrzi:
- Webhook secret helyességét (ha konfigurálva van)
- Kötelező mezők meglétét
- Dokumentum létezését az adatbázisban

## Fejlesztés és tesztelés

### Lokális tesztelés

1. Állítsd be az n8n webhook URL-t egy test endpoint-ra (pl. ngrok)
2. Konfiguráld a webhook secret-et
3. Teszteld a fájl feltöltést és ellenőrizd a webhook hívást

### Unit tesztek

```bash
npm test src/lib/__tests__/n8n.test.ts
```

### Manuális tesztelés

1. Töltsd fel egy dokumentumot az `/upload` oldalon
2. Ellenőrizd a konzol log-okat a webhook hívásért
3. Szimuláld az n8n callback-et a `/api/documents/validate-callback` endpoint-on

## Biztonsági megfontolások

- Használj HTTPS-t mindkét irányban
- Konfiguráld a webhook secret-et a production környezetben
- Validáld a bejövő callback adatokat
- Rate limit-eld a callback endpoint-ot

## Hibaelhárítás

### Gyakori problémák

1. **"N8N webhook URL is not configured"**
   - Ellenőrizd hogy `N8N_WEBHOOK_URL` be van állítva a `.env` fájlban

2. **"Invalid webhook secret"**
   - Ellenőrizd hogy a callback Authorization header megegyezik a `N8N_WEBHOOK_SECRET`-tel

3. **"Document not found"**
   - A callback-ben szereplő documentId nem létezik az adatbázisban

4. **Webhook timeout**
   - Ellenőrizd hogy az n8n instance elérhető-e
   - Nézd meg az n8n workflow log-jait

### Log monitoring

A következő log üzenetek segítik a hibakeresést:

```
N8N validation triggered for document {documentId}
Document {documentId} validation completed: {VALID|INVALID}
N8N validation trigger failed: {error}
N8N service is not enabled, skipping validation
```