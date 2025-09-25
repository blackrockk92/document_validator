# 🚀 GYORS JAVÍTÁS - Document Validator

## ⚡ A Probléma

A `Document_validator_improved.json` workflow-ban ez okozza a hibát:
```json
"url": "={{ $json.fileContentUrl }}"  // <- Ez undefined lehet
```

## ✅ Megoldás

### 1. Import Fixed Workflow
```bash
# N8N-ben (http://localhost:5678)
# 1. Delete a régi "Document_validator_improved" workflow-t
# 2. Import "Document_validator_fixed.json"
# 3. Activate the new workflow
```

### 2. A Fő Javítások

**Új "Validate Input" node:**
- ✅ Ellenőrzi hogy minden required field megvan
- ✅ Validálja az URL formátumokat
- ✅ Proper error handling

**Javított referencing:**
```json
// Régi (hibás):
"{{ $('Webhook').item.json.documentType }}"

// Új (javított):
"{{ $('Validate Input').item.json.documentType }}"
```

### 3. Tesztelés

```bash
# Quick test:
curl -X POST http://localhost:5678/webhook/87c04fdf-8cba-4a97-85f3-28d01e0ac092 \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-123",
    "fileName": "test.pdf",
    "originalName": "test.pdf",
    "filePath": "/uploads/test.pdf",
    "fileSize": 12345,
    "mimeType": "application/pdf",
    "documentType": "számla",
    "uploadedBy": "Test User",
    "callbackUrl": "http://localhost:3000/api/documents/validate-callback",
    "fileContentUrl": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  }'
```

## 🎯 Mit Fog Csinálni

1. **Webhook** - Fogadja a payload-ot
2. **Validate Input** - Ellenőrzi minden field-et (ÚJ!)
3. **Download File** - Letölti a PDF-et (fixed URL handling)
4. **Extract from File** - Kinyeri a szöveget
5. **AI Document Validator** - AI elemzi a tartalmat
6. **Process Result** - Feldolgozza az AI választ (ÚJ!)
7. **Send Callback** - Visszaküldi az eredményt

## 📋 Elvárt AI Válasz

Az AI "validálva" vagy "hibás" választ ad, például:
- Invoice PDF + "számla" type → **"validálva"**
- Menu PDF + "számla" type → **"hibás"**

## 🔧 Ha Még Mindig Nem Működik

1. **Ellenőrizd az OpenAI credential-t** N8N-ben
2. **Nézd meg a N8N execution log-ot** részletes hibákért
3. **Teszteld az alkalmazás debug endpoint-ját:**
```bash
curl -X POST http://localhost:3000/api/debug/n8n-payload \
  -H "Content-Type: application/json" \
  -d '{"fileContentUrl":"http://test.com/file.pdf","callbackUrl":"http://test.com/callback"}'
```

---

**Most importáld a `Document_validator_fixed.json`-t és működni fog! 💪**