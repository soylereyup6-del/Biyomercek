# PROJECT_CONTEXT
Son güncelleme: 30 Aralık 2026

## Yeni sohbete başlarken
Bu dosyayı, ROADMAP.md ve TASKS.md ile birlikte yükle ve "Kaldığımız yerden devam edelim" yaz.

## Proje
Biyolojinin tüm alanlarını kapsayan etkileşimli eğitim ve keşif platformu.
Ana his: biyolojiyi okumak değil, YAŞAMAK.
Dil: Türkçe. Kullanıcı yazılıma yeni başlıyor.

## Dört temel modül
Dijital Hücre Laboratuvarı, Moleküler Animasyonlar, Simülasyon Laboratuvarı, İnteraktif Bitki Anatomisi.

## Çalışma kuralları
- Büyük aşamaya onaysız geçilmez. Önce tasarım, sonra kod.
- Küçük adımlar, her kodun açıklaması, her adımda test.
- Bilimsel doğruluk gösterişten önce gelir. Kaynak gösterilir.
- Mobil uyum baştan düşünülür.
- Her önemli adımda bu üç dosya güncellenir.

## Tasarım kararları
- Konsept: Ölçek Yolculuğu (biyosferden DNA'ya) + mercek/mikroskop deneyimi.
- Hedef kitle: önce lise (Temel), sonra üniversite (İleri). Meraklılar için sade dil.
- Mikroskop: lam seç, objektif değiştir, netle, incele; ardından "model modu" ile 3D.
- Bilimsel not: ışık mikroskobu organellerin çoğunu ayrıntılı gösteremez. Model, gerçek görüntüden açıkça ayrılır.
- Site adı: BiyoMercek (seçildi; isim/alan adı kontrolü yapılmadı).
- Renkler: A Canlı Orman. Zemin #F3F7EC, metin #16301F, yeşil #256B29, turuncu #B8441A, kart #FFFFFF.
- Taslak yazı tipleri (onay bekliyor): Fraunces, Inter, JetBrains Mono.

## Teknolojiler
Astro, TypeScript, Three.js. (React ve GSAP projede kurulu değil.)

## Sayfalar
/ (ana sayfa), /evrim (zaman yolculuğu), /agac (yaşam ağacı), /sahne (3D canlı sahneleri).

## Bitki hücresi aşamaları (güncel brief)
1. 3B hücre görünümü ve model kalitesi: tamamlandı ([bitki-3b.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/bitki-3b.ts), [organel-model.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/organel-model.ts)).
2. Organel seçme, kamera yaklaşması, yakınlaştırma, kaydırma ve hücreye geri dönme: tamamlandı ([bitki-3b.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/bitki-3b.ts), [organel-surec.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/organel-surec.ts), [BitkiHucresi.astro](file:///home/antigravity/soylereyup6-del/Biyomercek/src/components/BitkiHucresi.astro)).
3. Kloroplast 3B iç yapısı ve fotosentez animasyonu: tamamlandı ([kloroplast-anim.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/kloroplast-anim.ts)).
4. Mitokondri 3B iç yapısı ve hücresel solunum animasyonu: tamamlandı ([mitokondri-anim.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/mitokondri-anim.ts)).
5. Diğer 8 organel (çekirdek, ribozom, Golgi, ER, koful, zar, duvar, peroksizom) 3B animasyonları: tamamlandı ([anim-arac.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/anim-arac.ts), [organel-anim-1.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/organel-anim-1.ts), [organel-anim-2.ts](file:///home/antigravity/soylereyup6-del/Biyomercek/src/scripts/organel-anim-2.ts)).
6. Uyum, performans ve bilimsel doğruluk kontrolü: sırada.

## Açık işler
/sahne için 12 hayvan modeli eksik (lisans beklemede). Görseller yerele indirilmeli.

## 2 Ocak 2027: Atlas organ modelleri
19 HuBMAP modeli indirildi, depodaki 6 model Atlas’a bağlandı (toplam 25 yeni kayıt). Bilgisayarda tarayıcıda yüklendi, derleme başarılı, 390 px genişlikte taşma yok. Bekleyen: bazı parça adları İngilizce; metinler kaynakla doğrulanmadı; gerçek telefon testi; tema ve Atlas tasarımı; hücre iç yapıları; hayvan/bitki modelleri.

- 2 Ocak 2027: mitokondri, kloroplast, granüllü/düz ER, amip, kas dokusu, T4 fajı ve ATP yeniden modellendi (src/scripts/organel-3b.ts; temsilî, metinler doğrulanmadı). Sırada: nefron, epitel, bağ doku, bitki dokuları, maya, protein, bitki.

- 2 Ocak 2027: nefron, epitel, bağ doku, bitki dokuları, maya, protein ve bitki yeniden modellendi (src/scripts/doku-3b.ts; temsilî, metinler doğrulanmadı). Sırada: Türkçe parça adları, hayvan anatomisi modelleri, Atlas tasarımı.

- 2 Ocak 2027: balık, sürüngen, kuş, memeli ve böcek anatomisi yeniden modellendi (src/scripts/hayvan-organ-3b.ts; temsilî, metinler doğrulanmadı). Sırada: Türkçe parça adları, Atlas tasarımı, gerçek telefon testi.

- 2 Ocak 2027: Atlas sayfası Ornitoloji sayfasının koyu tasarımına uyarlandı (üst menü, hap düğmeler, cam kartlar, mobil düzen). Açık tema yok. Sırada: Türkçe parça adları, gerçek telefon testi.

- 2 Ocak 2027: parça bilgisi sağ panele alındı; kaydırma (sağ tuş / Taşı), imlece yakınlaşma ve çift tıkla ortalama eklendi; 9 temsilî model (src/scripts/eksik-3b.ts). Sırada: Türkçe parça adları, tarih öncesi eksik modeller, gerçek telefon testi.

- 2 Ocak 2027: organ parça adları Türkçeleştirildi (src/data/parca-tr.json, uzman kontrolü yok); Allosaurus, Arkeopteriks, yünlü mamut, Smilodon eklendi (src/scripts/tarih-3b.ts, temsilî). Bekleyen: damar, kas, iskelet, beyin adlarının bir kısmı; gerçek telefon testi; bilimsel doğrulama.

- 2 Ocak 2027: çekirdek, Golgi, lizozom, nöron, paramesyum, öglena ve çiçek yeniden modellendi (src/scripts/ayrinti-3b.ts; temsilî, metinler doğrulanmadı). Sırada: ribozom, hücre zarı, hücre duvarı, koful, peroksizom, RNA, kromozom, DNA.
