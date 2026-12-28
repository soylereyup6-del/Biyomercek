# PROJECT_CONTEXT
Son güncelleme: 22 Aralık 2026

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
Astro, React, TypeScript, Three.js, SVG + GSAP, Blender, Figma, Git/GitHub.

## Tamamlanan özellikler
Boş Astro projesi kullanıcının bilgisayarında çalışıyor (Belgeler\biyoloji-platformu\biyomercek). Node 26, npm 11.21.3. Git henüz yüklenemedi.

## Mevcut durum ve sıradaki adım
index.astro içinde ana sayfa, mikroskop, bitki hücresi (10 organel), hayvan hücresi (8 organel) ve fark tablosu var. Derleme başarılı, tarayıcı testi bekliyor. Sıradaki: telefon testi, bilimsel kaynak kontrolü, organel animasyonlarını zenginleştirme. Kullanıcı tercihi: kod parça parça değil, tam dosya; adımlar büyük olsun. Siteyi açmak için: biyomercek klasöründe npm run dev.

## Açık sorular
Haftalık süre, taslak onayı. İşletim sistemi: Windows.
