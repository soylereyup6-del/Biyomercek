# Biyoloji Platformu: ROADMAP
Son güncelleme: 22 Aralık 2026

## Proje durumu
- Aşama: 0 (Planlama ve tasarım kararları)
- Kod: henüz yazılmadı
- Kararlar: konsept A + mikroskop; önce lise, sonra üniversite
- Bekleyen kararlar: site adı, haftalık süre, bilgisayarın işletim sistemi

## Vizyon
Biyolojinin okunmakla kalmayıp keşfedildiği, bilimsel olarak kaynaklı, etkileşimli bir platform.

## Aşamalar (her aşama onayla başlar)
| # | Aşama | Çıktı | Durum |
|---|---|---|---|
| 0 | Planlama ve marka kararları | Konsept ✅, ad ve palet bekliyor | 🟡 |
| 1 | Tasarım (Figma / görsel taslak) | Ana sayfa mobil + masaüstü | ⬜ |
| 2 | Kurulum ve temel eğitim | Çalışan boş proje, GitHub | ⬜ |
| 3 | Ana sayfa ve altyapı | İlk yayın | ⬜ |
| 4 | Kategori ve konu şablonu | Örnek konu: Hücre zarı | ⬜ |
| 5 | Dijital Hücre Laboratuvarı | Mikroskop deneyimi (önce bitki hücresi), sonra 3D hücreler | ⬜ |
| 6 | Moleküler Animasyonlar | İlk süreç: DNA replikasyonu | ⬜ |
| 7 | Simülasyon Laboratuvarı | İlk: doğal seçilim | ⬜ |
| 8 | İnteraktif Bitki Anatomisi | İlk: yaprak kesiti | ⬜ |
| 9 | Diğer alanlar | Sırayla içerik | ⬜ |

Mobil uyum, performans, bilimsel kontrol ve testler her aşamanın içinde yapılır.

## Teknolojiler (öneri kabul edildi)
Astro + React + TypeScript, Three.js (React Three Fiber), SVG + GSAP, Blender, Figma, Git/GitHub.
Lottie ve Rive: ihtiyaç doğarsa.

## Kural: bir görev ne zaman ✅ olur?
Çalışıyor, telefonda denendi, (bilimsel içerikse) kaynakla kontrol edildi ve kullanıcı onayladı.

## 2 Ocak 2027: Atlas organ modelleri
19 HuBMAP modeli indirildi, depodaki 6 model Atlas’a bağlandı (toplam 25 yeni kayıt). Bilgisayarda tarayıcıda yüklendi, derleme başarılı, 390 px genişlikte taşma yok. Bekleyen: bazı parça adları İngilizce; metinler kaynakla doğrulanmadı; gerçek telefon testi; tema ve Atlas tasarımı; hücre iç yapıları; hayvan/bitki modelleri.

- 2 Ocak 2027: mitokondri, kloroplast, granüllü/düz ER, amip, kas dokusu, T4 fajı ve ATP yeniden modellendi (src/scripts/organel-3b.ts; temsilî, metinler doğrulanmadı). Sırada: nefron, epitel, bağ doku, bitki dokuları, maya, protein, bitki.

- 2 Ocak 2027: nefron, epitel, bağ doku, bitki dokuları, maya, protein ve bitki yeniden modellendi (src/scripts/doku-3b.ts; temsilî, metinler doğrulanmadı). Sırada: Türkçe parça adları, hayvan anatomisi modelleri, Atlas tasarımı.

- 2 Ocak 2027: balık, sürüngen, kuş, memeli ve böcek anatomisi yeniden modellendi (src/scripts/hayvan-organ-3b.ts; temsilî, metinler doğrulanmadı). Sırada: Türkçe parça adları, Atlas tasarımı, gerçek telefon testi.

- 2 Ocak 2027: Atlas sayfası Ornitoloji sayfasının koyu tasarımına uyarlandı (üst menü, hap düğmeler, cam kartlar, mobil düzen). Açık tema yok. Sırada: Türkçe parça adları, gerçek telefon testi.

- 2 Ocak 2027: parça bilgisi sağ panele alındı; kaydırma (sağ tuş / Taşı), imlece yakınlaşma ve çift tıkla ortalama eklendi; 9 temsilî model (src/scripts/eksik-3b.ts). Sırada: Türkçe parça adları, tarih öncesi eksik modeller, gerçek telefon testi.

- 2 Ocak 2027: organ parça adları Türkçeleştirildi (src/data/parca-tr.json, uzman kontrolü yok); Allosaurus, Arkeopteriks, yünlü mamut, Smilodon eklendi (src/scripts/tarih-3b.ts, temsilî). Bekleyen: damar, kas, iskelet, beyin adlarının bir kısmı; gerçek telefon testi; bilimsel doğrulama.

- 2 Ocak 2027: çekirdek, Golgi, lizozom, nöron, paramesyum, öglena ve çiçek yeniden modellendi (src/scripts/ayrinti-3b.ts; temsilî, metinler doğrulanmadı). Sırada: ribozom, hücre zarı, hücre duvarı, koful, peroksizom, RNA, kromozom, DNA.
