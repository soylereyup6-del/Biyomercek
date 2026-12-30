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

## Bitki hücresi aşamaları
1. 3B hücre modeli: tamamlandı (src/scripts/bitki-3b.ts).
2. Organellerin ayrıntılı modelleri: tamamlandı (src/scripts/organel-model.ts).
3. Modele tıklama ve süreç animasyonları: kodlandı (src/scripts/organel-surec.ts), kullanıcı en son kontrol edecek.
4. Son kalite, mobil, performans: kodlandı, kontrol bekliyor. Bilimsel metinler kaynakla doğrulanmadı.

5. Kendiliğinden ilerleyen ayrıntılı mekanizmalar: ribozom, çekirdek, mitokondri, kloroplast kodlandı (src/scripts/mekanizma.ts). Kalan: ER, Golgi, koful, zar, duvar, peroksizom. Genel hücre hareketi eklendi.

## Açık işler
/sahne için 12 hayvan modeli eksik (lisans beklemede). Görseller yerele indirilmeli.
