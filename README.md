# MERCEK // SÖKÜM VE BİÇİM ARŞİVİ

Pasif yıldız puanlaması ve boş övgü incelemeleri yerine **aktif geri çağırma**, **nedensel mekanizma haritalama (`A → B → C`)**, **maddi konum röntgeni** ve **biçimsel sinema laboratuvarı** disiplinlerini zorunlu kılan sunucusuz (zero-backend) statik web uygulaması.

## Temel Mimari & Özellikler

- **Çift Editoryal Tema:** *Karanlık Oda* (`#0D0D0C`, mat obsidyen + konstrüktivist vermilyon `#D94E34`) ve *Monografi Kâğıdı* (`#F3EFE6`, kuşesiz kemik kâğıt + keskin matbaa mürekkebi).
- **Ön-Yüklü 4 Hatlı Müfredat (Faz 1–4):**
  - `KUR` — Marksist Kuram & Politik İktisat
  - `EDB` — Materyalist Edebiyat
  - `EST` — Artsy Estetik & Üslup
  - `SİN` & `SİN-TR` — Dünya Biçimsel Sinema Kanonu & Türkiye Sineması 12 Filmlik Biçimsel Kanon
- **3 Yönlendirmeli Söküm Sihirbazı ve Korkuluklar:**
  - **Mod A (`KUR`):** Çelikleştirilmiş ana tez, `A → B → C` nedensel zincir kurucu, 10 kartlık Yöntem Çekmecesi, açık/gizli öncül zorunluluk testi ve epistemik statü kalibrasyonu.
  - **Mod B (`EDB` & `EST`):** Sol/Sağ kenarlı kurumsal röntgen & yüzey mekaniği, gerçek zamanlı **Joker Sıfat Yasağı** denetleyicisi ve yapıştırma kilitli **Sentaks Antolojisi**.
  - **Mod C (`SİN` & `SİN-TR`):** Kör Zaman Kodu Defteri (`22 kapı eşiği` → `[00:22:00] kapı eşiği`), 5 Reji Parametresi ve 20 Dakikalık Geri Sarma Laboratuvarı (Mute & Blind Test + otomatik Ortalama Plan Süresi hesaplayıcı).
- **Çift Bağlantı Zorunluluğu & 2B Takımyıldız Ağı:** `Somutlama / Çapraz Bağ` (düz çizgi) ve `Karşı-Ateş Bağı` (kesikli vermilyon) eksik kartlar *Yetim Kart* olarak işaretlenir.
- **60sn Sprezzatura Provası:** Kapalı kitap geri sayım sayacı ve tarayıcı `MediaRecorder` ses kaydı ile dolgu kelime denetimi.
- **3 Katmanlı Veri Sürekliliği:**
  1. Dexie (`IndexedDB`) ile 1.5 saniyede bir yerel otomatik kayıt
  2. İsteğe bağlı özel/genel GitHub deposuna REST API üzerinden `Pull / Push` bulut senkronizasyonu
  3. Tek tıkla `.json` yedekleme ve `[[WikiLink]]` destekli **Obsidian Markdown `.zip`** dışa aktarımı

## Geliştirme ve Derleme

```bash
npm install
npm run dev
npm run build
```

`main` dalına yapılan her gönderim `.github/workflows/deploy.yml` iş akışı ile otomatik olarak **GitHub Pages** üzerine dağıtılır.