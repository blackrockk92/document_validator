# 🤖 AI Document Validation Workflow Setup

## 📋 Áttekintés

Most már rendelkezésre állnak AI-alapú document validation workflow-k, amelyek képesek:

- ✅ **PDF szöveg kinyerésére**
- ✅ **AI-alapú tartalom elemzésre**
- ✅ **Document típus egyezés ellenőrzésére**
- ✅ **Részletes validációs jelentés készítésére**

## 🚀 Elérhető Workflow Verziók

### 1. `n8n-workflow-with-ai.json` - OpenAI Node verzió
- Használja az N8N beépített OpenAI node-ját
- Egyszerűbb konfiguráció
- Kevesebb testreszabási lehetőség

### 2. `n8n-workflow-ai-flexible.json` - HTTP Request verzió (AJÁNLOTT)
- HTTP Request node-ot használ az AI API hívásokhoz
- Rugalmasabb és testreszabhatóbb
- Részletesebb hibakezelés
- Fejlettebb keyword matching fallback

## ⚙️ Beállítási Lépések

### 1. OpenAI API Kulcs Beszerzése
```bash
# Menj a https://platform.openai.com/api-keys oldalra
# Készíts egy új API kulcsot
# Mentsd el biztonságos helyen
```

### 2. N8N Credential Beállítása
1. Nyisd meg N8N-et: http://localhost:5678
2. Menj a **Settings** > **Credentials** menübe
3. Kattints **Add Credential**
4. Válaszd ki **HTTP Header Auth**
5. Állítsd be:
   - **Name**: `OpenAI API Key`
   - **Header Name**: `Authorization`
   - **Header Value**: `Bearer YOUR_OPENAI_API_KEY_HERE`

### 3. Workflow Importálása
```bash
# Ajánlott verzió:
cp n8n-workflow-ai-flexible.json workflow-to-import.json

# Alternatív verzió:
cp n8n-workflow-with-ai.json workflow-to-import.json
```

1. N8N-ben kattints **Import from File**
2. Válaszd ki a workflow fájlt
3. Aktiváld a workflow-t

### 4. Credential Hozzárendelése
1. Nyisd meg az importált workflow-t
2. Kattints az **AI Document Analyzer (HTTP)** node-ra
3. A **Credentials** résznél válaszd ki az **OpenAI API Key** credential-t
4. Mentsd el a workflow-t

## 🔧 AI Validáció Logikája

### Főbb Funkciók:

1. **Document Típus Egyezés**:
   - Összehasonlítja a várt document típust a tartalommal
   - Példa: "Invoice" típusnál keres számla-specifikus kifejezéseket

2. **Confidence Score**:
   - 0.0 - 1.0 skálán értékeli az egyezést
   - 0.5 felett érvényes a dokumentum

3. **Keyword Matching Fallback**:
   - Ha az AI nem elérhető, keyword matching használata
   - Document típusonként specifikus szavak keresése

4. **Részletes Analízis**:
   - Szószám ellenőrzés
   - Red flag detektálás
   - Tartalmi konzisztencia vizsgálat

### Támogatott Document Típusok:

- 📄 **Invoice/Bill**: számla kulcsszavak
- 📋 **Contract**: szerződés elemek
- 🧾 **Receipt**: nyugta jelzők
- 📊 **Report**: jelentés struktúra
- 🎖️ **Certificate**: tanúsítvány elemek
- 📜 **License**: engedély tartalom
- 💳 **Statement**: kimutatás formátum

## 🧪 Tesztelés

### 1. Egyszerű Teszt
```bash
curl -X POST http://localhost:5678/webhook/87c04fdf-8cba-4a97-85f3-28d01e0ac092 \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n    \"documentId\": \"test-ai-123\",\n    \"fileName\": \"test-invoice.pdf\",\n    \"originalName\": \"test-invoice.pdf\",\n    \"filePath\": \"/uploads/test-invoice.pdf\",\n    \"fileSize\": 12345,\n    \"mimeType\": \"application/pdf\",\n    \"documentType\": \"Invoice\",\n    \"uploadedBy\": \"Test User\",\n    \"callbackUrl\": \"http://localhost:3000/api/documents/validate-callback\",\n    \"fileContentUrl\": \"https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf\"\n  }'\n```

### 2. Alkalmazáson Keresztüli Teszt
1. Menj a http://localhost:3000/upload oldalra
2. Válassz egy PDF fájlt
3. Állítsd be a document típust (pl. "Invoice")
4. Töltsd fel
5. Figyeld a console log-okat

## 📊 Eredmény Formátum

Az AI workflow ezt a formátumot küldí vissza:

```json
{
  \"documentId\": \"xxx\",
  \"isValid\": true/false,
  \"validationNotes\": \"🤖 AI Document Analysis\\nExpected Type: Invoice\\nDetected Type: Invoice\\nMatch Result: ✅ MATCH\\nConfidence: 85.5%\\nWord Count: 234\\n\\n📝 AI Reasoning:\\nDocument contains typical invoice elements...\",
  \"validatedAt\": \"2025-01-15T10:30:00.000Z\"
}
```

## ⚡ Optimalizációs Tippek

### 1. AI Model Beállítások
```json
{
  \"model\": \"gpt-3.5-turbo\",  // Gyors és olcsó
  \"temperature\": 0.1,          // Konzisztens válaszok
  \"max_tokens\": 500           // Elég a validációhoz
}
```

### 2. Költség Optimalizáció
- Csak a szöveg első 2000 karakterét küldd az AI-nak
- Használj keyword matching fallback-et
- Állíts be rate limiting-et

### 3. Teljesítmény Javítás
- Cache-elj gyakori document típusokat
- Használj párhuzamos feldolgozást
- Optimalizáld a PDF szöveg kinyerést

## 🚨 Hibakezelés

### Gyakori Problémák:

1. **AI API Hiba**:
   - Automatikus fallback keyword matching-re
   - Részletes hibaüzenet logging

2. **PDF Szöveg Kinyerés Sikertelen**:
   - Ellenőrzi a fájl érvényességét
   - Alternative OCR módszerek

3. **Network Timeout**:
   - 30 másodperces timeout beállítás
   - Retry logic implementálása

## 🔐 Biztonság

- API kulcsok biztonságos tárolása N8N credentials-ben
- Szöveg tartalom limitálása (max 2000 karakter AI-nak)
- Validation eredmények sanitizálása
- Rate limiting alkalmazása

## 📈 Monitoring

### Fontos Metrikák:
- AI API hívások száma
- Validation sikerességi arány
- Átlagos feldolgozási idő
- Költségek követése

### Log Monitoring:
```bash
# N8N execution logs figyelése
tail -f ~/.n8n/logs/n8n.log

# Next.js console logs
# Lásd a development server output-ját
```

---

**Most már teljes AI-alapú document validation rendszered van! 🎉**

Az AI agent képes eldönteni, hogy a fájl típusa megegyezik-e a tartalommal, és részletes analízist ad róla.