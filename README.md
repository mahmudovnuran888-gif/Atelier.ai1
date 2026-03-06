# 🏛️ Atelier AI Ekosistemi

Atelier şirkəti üçün hazırlanmış AI agent paneli.
Corian, Kvars, Sinter satış biznesini avtomatlaşdırır.

---

## 📦 Agentlər

| Agent | Funksiya |
|---|---|
| ✦ Ana Panel (Orkestrator) | CEO briffinqi + ümumi baxış |
| 📊 Hesabat Agenti | Həftəlik satış analizi |
| ⚙ Sifariş İzləmə | Status + WhatsApp bildirişi |
| 🏭 Anbar Agenti | Kritik stok xəbərdarlığı |
| 💬 Müştəri Xidməti | Avtomatik cavab botu |

---

## 🚀 Vercel-də Yayımlamaq (Pulsuz)

### Addım 1 — GitHub Hesabı
1. [github.com](https://github.com) saytına gedin
2. "Sign up" ilə pulsuz hesab açın

### Addım 2 — Layihəni Yükləyin
1. GitHub-da "New repository" basın
2. Ad verin: `atelier-ai`
3. Bu qovluqdakı bütün faylları yükləyin ("Upload files")

### Addım 3 — Vercel Hesabı
1. [vercel.com](https://vercel.com) saytına gedin
2. "Continue with GitHub" ilə qeydiyyatdan keçin

### Addım 4 — Deploy Edin
1. Vercel-də "New Project" basın
2. `atelier-ai` repozitoriyasını seçin
3. **Environment Variables** bölməsində əlavə edin:
   ```
   REACT_APP_ANTHROPIC_API_KEY = sk-ant-...sizin-açarınız...
   ```
4. "Deploy" basın — 2 dəqiqəyə hazır olur! ✅

### Addım 5 — API Açarı Almaq
1. [console.anthropic.com](https://console.anthropic.com) saytına gedin
2. Hesab açın (kredit kartı lazımdır, amma $5 pulsuz kredit verilir)
3. "API Keys" → "Create Key" basın
4. Açarı kopyalayın → Vercel-dəki environment variable-a əlavə edin

---

## 💰 Aylıq Xərc

| Xidmət | Xərc |
|---|---|
| Vercel Hosting | **Pulsuz** |
| Domen (atelier.az) | ~20 AZN/il |
| Claude API | ~$20-50/ay (istifadəyə görə) |

---

## 🔧 Yerli İşlətmək (Test üçün)

```bash
# 1. Node.js yükləyin: nodejs.org
# 2. Bu qovluqda terminal açın
npm install
npm start
# Brauzer avtomatik açılır: http://localhost:3000
```

---

## 📱 Logix İnteqrasiyası

Hazırda CSV export ilə işləyir:
1. Logix-dən Export → CSV faylı saxlayın
2. Tətbiqdə "Fayl Yüklə" düyməsinə basın
3. Agent avtomatik analiz edir

---

## 🆘 Kömək lazımdır?

Hər hansı texniki problem olduqda Claude ilə məsləhətləşin.
