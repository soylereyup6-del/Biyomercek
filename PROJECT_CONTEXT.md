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
