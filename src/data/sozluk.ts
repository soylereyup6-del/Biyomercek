// Terim sözlüğü (lise düzeyi). Arama ve Sözlük bölümü buradan beslenir.
export const SOZLUK: [string, string][] = `Adaptasyon|Canlının çevresinde hayatta kalma ve üreme şansını artıran kalıtsal özellik.
Alel|Bir genin farklı biçimlerinden her biri.
Amino asit|Proteinlerin yapı birimi.
ATP|Hücrede enerji aktarımında kullanılan molekül.
Bakteri|Zarla çevrili çekirdeği olmayan tek hücreli canlı.
Çekirdek|Ökaryot hücrede kalıtsal maddenin büyük bölümünü barındıran, çift zarlı yapı.
Difüzyon|Moleküllerin çok yoğun ortamdan az yoğun ortama kendiliğinden yayılması.
DNA|Kalıtsal bilgiyi taşıyan, çoğunlukla çift sarmal nükleik asit.
Doğal seçilim|Kalıtsal özellikler nedeniyle bazı bireylerin daha çok yavru bırakması.
Ekosistem|Canlıların birbirleriyle ve cansız çevreyle etkileştiği sistem.
Endosimbiyoz|Bir hücrenin başka bir hücrenin içinde ortak yaşaması; mitokondri ve kloroplastın kökeni.
Enzim|Tepkimeleri hızlandıran biyolojik katalizör; çoğu proteindir.
Eritrosit (alyuvar)|Oksijen taşınmasında görevli kan hücresi.
Evrim|Popülasyonların kalıtsal özelliklerinin kuşaklar boyunca değişmesi.
Filogeni|Canlı gruplarının evrimsel akrabalık geçmişi.
Fosil|Geçmişte yaşamış canlıların korunmuş kalıntısı ya da izi.
Fotosentez|Işık enerjisiyle karbondioksit ve sudan organik madde üretilmesi.
Gamet|Eşeyli üremede görev alan haploit üreme hücresi.
Gen|Belirli bir ürünün (protein ya da RNA) bilgisini taşıyan DNA bölümü.
Genom|Bir canlının kalıtsal bilgisinin tamamı.
Golgi aygıtı|Protein ve lipitleri işleyen, paketleyen ve yönlendiren organel.
Homeostazi|İç ortamın belirli sınırlar içinde dengede tutulması.
Jeolojik zaman|Dünya’nın tarihinin eon, era, dönem ve çağlara bölünmesi.
Klorofil|Fotosentezde ışığı soğuran yeşil pigment.
Kloroplast|Bitki ve alglerde fotosentezin yapıldığı organel.
Kromozom|DNA ve proteinlerden oluşan, kalıtsal bilgiyi taşıyan yapı.
Ksilem|Bitkide su ve mineralleri taşıyan doku.
Floem|Bitkide şeker ve diğer organik maddeleri taşıyan doku.
Lizozom|Sindirim enzimleri taşıyan zarlı organel.
Lökosit (akyuvar)|Bağışıklıkta görevli kan hücresi.
Makrovida|Mikroskopta kaba netlik ayarı yapar.
Mikrovida|Mikroskopta ince netlik ayarı yapar.
Mayoz|Kromozom sayısını yarıya indiren, gamet ya da spor oluşturan bölünme.
Mitoz|Kromozom sayısı korunarak çekirdeğin bölünmesi.
Mitokondri|Oksijenli solunumla ATP üretiminin büyük bölümünün gerçekleştiği organel.
Mutasyon|Kalıtsal maddenin diziliminde meydana gelen değişiklik.
Objektif|Mikroskopta preparata yakın olan mercek.
Oküler|Mikroskopta göze yakın olan mercek.
Ortak ata|İki ya da daha çok soyun ayrıldığı atasal topluluk.
Osmoz|Suyun seçici geçirgen zardan net geçişi.
Ökaryot|Zarla çevrili çekirdeği olan hücre ya da canlı.
Prokaryot|Zarla çevrili çekirdeği olmayan hücre ya da canlı.
Popülasyon|Aynı alanda yaşayan aynı türden bireyler topluluğu.
Protein|Amino asit zincirlerinden oluşan, pek çok hücresel işi yapan molekül.
Revolver|Mikroskopta objektifleri taşıyan döner parça.
Ribozom|Protein sentezinin gerçekleştiği yapı.
RNA|Riboz içeren, çoğunlukla tek zincirli nükleik asit.
Takson|Sınıflandırmada adlandırılmış her bir canlı grubu.
Transkripsiyon|DNA’daki bilginin RNA’ya aktarılması.
Translasyon|mRNA’daki bilgiye göre protein üretilmesi.
Trombosit (kan pulcuğu)|Kanın pıhtılaşmasında görevli hücre parçası.
Tür|Sınıflandırmanın temel birimi; tanımı canlı grubuna göre değişebilir.
Vakuol (koful)|Zarla çevrili depo kesesi.
Yok oluş|Bir türün ya da grubun yeryüzünden tümüyle silinmesi.`.split("\n").map((s) => s.split("|") as [string, string]).sort((a, b) => a[0].localeCompare(b[0], "tr"));
