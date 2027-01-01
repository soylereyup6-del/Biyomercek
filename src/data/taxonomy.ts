import kuslar from "./kuslar.json" with { type: "json" };
import aileler from "./aileler.json" with { type: "json" };
// Yeni takson eklemek için bir satır ekle. Alanlar | ile, liste öğeleri ; ile ayrılır:
// id|parent_id|rank|Türkçe|Latince|kısa açıklama|sinapomorfiler|etimoloji|kardeş grup notu|örnekler/ekoloji|ayrışma (myö, tahmini)
const satirlar = `
luca||root|Son Evrensel Ortak Ata|LUCA|Bugünkü tüm canlıların son ortak atası; ilk canlı olmak zorunda değildir.|Genetik kod;Ribozom;ATP kullanımı|Last Universal Common Ancestor|||
bac|luca|domain|Bakteriler|Bacteria|Çekirdeksiz, çok çeşitli mikroorganizmalar.|Peptidoglikan duvar (çoğunda);Ester bağlı zar lipitleri|Yunanca bakterion: küçük çubuk|Arkeler ve ökaryotların soyundan en erken ayrılan kol.|Ayrıştırıcılar;azot bağlayıcılar|
arc|luca|domain|Arkeler|Archaea|Çekirdeksiz; moleküler makineleri ökaryotlara benzer.|Eter bağlı zar lipitleri|Yunanca arkhaios: eski|Ökaryotlara yakındır. Yeni veriler ökaryotların Asgard arkeleri içinden çıktığını destekler (iki domain görüşü).|Metan üretimi;uç ortamlar|
euk|luca|domain|Ökaryotlar|Eukarya|Hücrelerinde çekirdek bulunur.|Çekirdek;Mitokondri;Hücre iskeleti ve iç zar sistemi|Yunanca eu (gerçek) + karyon (çekirdek)|Arkelerle akrabadır; mitokondri bir alfaproteobakteriden gelir.|Üreticiler, tüketiciler, ayrıştırıcılar|
pseu|pdati|phylum|Proteobakteriler|Pseudomonadota|Gram negatif, metabolik olarak çeşitli grup.|Gram negatif zarf|||Bağırsak ve toprak bakterileri|
ecoli|pseu|species|Koli basili|Escherichia coli|Bağırsakta yaşayan model bakteri.||Theodor Escherich’in adından||K vitamini üretimi|
bacil|bdati|phylum|Firmikütler|Bacillota|Çoğu Gram pozitif bakteri.|Kalın peptidoglikan;Bazılarında endospor|||Fermantasyon|
lacto|bacil|species|Yoğurt bakterisi|Lactobacillus delbrueckii|Sütü fermente eder.||Latince lac: süt||Yoğurt yapımı|
cyan|bdati|phylum|Siyanobakteriler|Cyanobacteriota|Oksijen üreten fotosentez yapar.|Oksijenli fotosentez;Tilakoit|Yunanca kyanos: mavi|Kloroplast bu soydan bir bakteriden gelir.|Birincil üretim|
arth|cyan|species|Spirulina|Arthrospira platensis|Sarmal, fotosentetik bakteri.||||Besin takviyesi|
eury|mbati|phylum|Metanojenler ve halofiller|Euryarchaeota|Metan üretenleri ve tuz sevenleri içerir.|Metanojenez (bir bölümünde)|||Karbon döngüsü|
mbs|eury|species|Bağırsak metanojeni|Methanobrevibacter smithii|İnsan bağırsağında metan üretir.||||Hidrojeni tüketir|
tpro|tpati|phylum|Termoproteotlar|Thermoproteota|Birçoğu sıcak ortamlarda yaşar.||||Kükürt döngüsü|
sulf|tpro|species|Kaplıca arkesi|Sulfolobus acidocaldarius|Sıcak ve asitli kaynaklarda yaşar.||||Uç ortam örneği|
asg|promati|phylum|Asgard arkeleri|Asgardarchaeota|Ökaryotlara en yakın bilinen arkeler.|Ökaryot benzeri protein genleri|İskandinav mitolojisindeki Asgard|Ökaryotların en yakın akrabaları.|Deniz tabanı tortulları|
amor|euk|supergroup|Amorf ökaryotlar|Amorphea|Opisthokonta ve Amoebozoa’yı birleştirir.||||
diaf|euk|supergroup|Diaforetikler|Diaphoretickes|Archaeplastida ve SAR’ı kapsayan büyük soy.||||
disc|euk|supergroup|Diskobalar|Discoba|Excavata artık doğal bir grup sayılmaz.|Beslenme oluğu (bir bölümünde)|||Öglena, tripanozom|
eugl|disc|species|Öglena|Euglena gracilis|Kamçılı, fotosentez yapabilen tek hücreli.||||Tatlı su üreticisi|
meta|euk|supergroup|Metamonadlar|Metamonada|Çoğu oksijensiz ortamda yaşar.|İndirgenmiş mitokondri|||Parazit ve ortakçılar|
giar|meta|species|Giardia|Giardia intestinalis|İnce bağırsak paraziti.||||İshal etkeni|
opis|amor|supergroup|Arka kamçılılar|Opisthokonta|Hayvanlar, mantarlar ve yakınları.|Arkada tek kamçı (ata durumu)|Yunanca opisthen (arka) + kontos (direk)|Amoebozoa’ya kardeş.||
amoe|amor|supergroup|Amebozoalar|Amoebozoa|Loblu amipler ve cıvık mantarlar. Amip biçimi başka gruplarda da bağımsız evrimleşmiştir.|Lob biçimli yalancı ayak|Yunanca amoibe: değişim|Opisthokonta’ya kardeş.|Bakteri avcıları|
amip|amoe|species|Dev amip|Amoeba proteus|Klasik amip örneği.||||Avcı|
plan|diaf|kingdom|Bitkiler ve yeşil algler|Viridiplantae|Klorofil a ve b taşır.|Klorofil b;Plastitte nişasta|Latince viridis: yeşil|Archaeplastida içinde kırmızı alglere akraba.|Karasal birincil üretim|
rhod|diaf|kingdom|Kırmızı algler|Rhodophyta|Çoğu denizel, kırmızı pigmentli.|Fikoeritrin;Kamçı yok|Yunanca rhodon: gül|Yeşil soya akraba.|Resifler, agar|
sar|diaf|supergroup|SAR grubu|SAR|Stramenopiller, alveolatlar ve rizaryalar.|Esas olarak DNA verileriyle tanımlanır|Üç grubun baş harfleri||Diatomlar, paramesyum, foraminifer|
para|sar|species|Terliksi hayvan|Paramecium caudatum|Kirpikli tek hücreli.|Alveol kesecikleri|||Bakteri tüketir|
plas|sar|species|Sıtma paraziti|Plasmodium falciparum|Sivrisinekle bulaşan parazit.||||Sıtma etkeni|
bryo|plan|phylum|Karayosunları|Bryophyta|Damarsız kara bitkileri.|Embriyo korunması||Damarlı bitkilerle ortak atadan gelir.|Toprak nemi|470
trac|plan|supergroup|Damarlı bitkiler|Tracheophyta|İletim dokulu bitkiler.|Ksilem ve floem;Lignin|||Ormanlar|430
pino|trac|class|Kozalaklılar|Pinopsida|Tohumu kozalakta, açıkta.|Tohum;Polen|Latince pinus: çam|Çiçekli bitkilere kardeş soy (açık tohumlular).|İğne yapraklı orman|
pinus|pino|species|Kızılçam|Pinus brutia|Akdeniz çamı.||||Orman ağacı|
angi|trac|class|Çiçekli bitkiler|Magnoliopsida|Tohum meyve içinde gelişir.|Çiçek;Meyve;Çift döllenme||Açık tohumlulara kardeş.|Besin bitkileri|
trit|angi|species|Buğday|Triticum aestivum|Tek çenekli tahıl.||||Temel besin|
fung|opis|kingdom|Mantarlar|Fungi|Besini dışarıda sindirip emer.|Kitinli duvar;Emerek beslenme|Latince fungus: mantar|Bitkilere değil, hayvanların soyuna (Holozoa) kardeştir.|Ayrıştırıcılar, mikoriza|1100
asco|fung|phylum|Askılı mantarlar|Ascomycota|Sporlar keseciklerde oluşur.|Askus|Yunanca askos: kese|Basidiomycota’ya kardeş.|Maya, küf|
sace|asco|species|Ekmek mayası|Saccharomyces cerevisiae|Tomurcuklanan tek hücreli mantar.||Yunanca sakkharon (şeker) + mykes (mantar)||Fermantasyon|
basi|fung|phylum|Şapkalı mantarlar|Basidiomycota|Sporlar bazidyumda oluşur.|Bazidyum||Ascomycota’ya kardeş.|Odun çürütücüler|
agar|basi|species|Kültür mantarı|Agaricus bisporus|Yenen şapkalı mantar.||||Besin|
holo|opis|supergroup|Holozoalar|Holozoa|Hayvanlar ve tek hücreli yakınları.|||Mantar soyuna kardeş.||
koan|choz|class|Yakalı kamçılılar|Choanoflagellata|Hayvanların en yakın tek hücreli akrabaları.|Yakalı hücre|Yunanca khoane: huni|Animalia’ya kardeş.|Bakteri süzücüler|
anim|choz|kingdom|Hayvanlar|Animalia|Çok hücreli, besinini dışarıdan alan canlılar.|Kolajen;Hayvana özgü hücre bağlantıları|Latince anima: nefes, can|Koanoflagellatlara kardeş.|Tüketiciler|700
pori|anim|phylum|Süngerler|Porifera|Gerçek dokuları olmayan süzücüler.|Gözenekli gövde|Latince: gözenek taşıyan|Diğer hayvanlardan erken ayrılır (tartışmalı).|Su süzme|
cnid|anim|phylum|Sölenterler|Cnidaria|Denizanası, mercan, hidra.|Knidosit (yakıcı hücre)|Yunanca knide: ısırgan|Bilateria’ya kardeş.|Mercan resifleri|
bila|anim|supergroup|İki yanlı simetrililer|Bilateria|Sağ ve sol yanı olan hayvanlar.|İki yanlı simetri;Üç embriyo tabakası|||
moll|spir|phylum|Yumuşakçalar|Mollusca|Salyangoz, midye, ahtapot.|Manto|Latince mollis: yumuşak|Halkalı solucanlara yakın.|Süzücü, avcı|
arth2|ecdy|phylum|Eklem bacaklılar|Arthropoda|Böcekler, örümcekler, kabuklular.|Kitinli dış iskelet;Eklemli üyeler|Yunanca arthron (eklem) + pous (ayak)|Nematodlarla aynı kabuk değiştirenler grubunda.|Tozlaşma|
apis|apidae|species|Bal arısı|Apis mellifera|Sosyal böcek.||||Tozlaştırıcı|
echi|deut|phylum|Derisi dikenliler|Echinodermata|Denizyıldızı, deniz kestanesi.|Su kanal sistemi|Yunanca: dikenli deri|Yarı kordalılara kardeş; birlikte kordalılara yakındır.|Deniz tabanı|
chor|deut|phylum|Kordalılar|Chordata|Omurgalılar ve yakınları.|Notokord;Sırtta sinir kordonu|Latince chorda: ip|Derisi dikenli + yarı kordalı grubuna kardeş.||
aves|arko|class|Kuşlar|Aves|Tüylü, yaşayan dinozorlar.|Tüy;Amniyotik yumurta|Latince avis: kuş|Yaşayan en yakın akrabası timsahlar.|Tohum yayıcılar|
pass|passeriformes|species|Serçe|Passer domesticus|Yaygın ötücü kuş.||||Böcek ve tohum tüketir|
mamm|amni|class|Memeliler|Mammalia|Sütle besleyen omurgalılar.|Süt bezi;Kıl;Üç orta kulak kemiği|Latince mamma: meme|Sürüngen ve kuş soyuna kardeş.||320
ceta|artiodactyla|order|Balinalar ve yunuslar|Cetacea|Suya dönmüş memeliler.|Yüzgeçleşmiş ön üyeler|Yunanca ketos: deniz canavarı|Su aygırlarına en yakın.|Deniz besin ağı|
bala|ceta|species|Mavi balina|Balaenoptera musculus|Bilinen en büyük hayvanlardan.|Balen (süzme levhası)|||Kril süzer|
prim|mamm|order|Primatlar|Primates|Kavrayan el, öne bakan gözler.|Tırnak;Karşı konabilen başparmak (çoğunda)|Latince primus: birinci|||
homi|prim|family|İnsansılar|Hominidae|İnsan, şempanze, goril, orangutan.|Büyük beyin;Kuyruksuzluk|||Orman tohum yayıcıları|
homo|homi|genus|İnsan cinsi|Homo|İnsan ve soyu tükenmiş yakınları.|Alet kullanımında artış|Latince homo: insan|Şempanze cinsi Pan’a en yakın.||
sapi|homo|species|İnsan|Homo sapiens|Günümüz insanı.|Çıkıntılı çene|Latince sapiens: bilge||Ekosistemleri güçlü biçimde değiştirir|0.3
filo|holo|supergroup|Filozoalar|Filozoa|İnce uzantılı Holozoalar ve hayvanlar.|İnce hücre uzantıları|||
caps|filo|species|Kapsaspora|Capsaspora owczarzaki|Filasterea üyesi tek hücreli.||||Hayvan kökeni araştırmaları|
choz|filo|supergroup|Koanozoalar|Choanozoa|Yakalı kamçılılar ve hayvanlar.|Yakalı hücre yapısı|Yunanca khoane (huni) + zoon (hayvan)||
mono|koan|species|Monosiga|Monosiga brevicollis|Tek hücreli yakalı kamçılı.||||Model organizma|
salp|koan|species|Salpingoeca|Salpingoeca rosetta|Koloni kurabilen yakalı kamçılı.||||Çok hücreliliğin kökeni|
amni|tetr|supergroup|Amniyotlar|Amniota|Embriyosu amniyon zarıyla korunur.|Amniyotik yumurta|||
saur|amni|class|Sauropsitler|Sauropsida|Sürüngenler ve kuşlar. Kuşlar çıkarılırsa Reptilia parafiletik olur.||Yunanca sauros: kertenkele|Memelilerin soyuna kardeş.||
kert|saur|species|Yeşil kertenkele|Lacerta viridis|Pullu bir sürüngen.||||Böcek avcısı|
arko|saur|supergroup|Arkozorlar|Archosauria|Timsahlar, dinozorlar ve kuşlar.|Göz önünde ek kafatası açıklığı|Yunanca: egemen sürüngenler|Kertenkele soyuna kardeş.||
tims|crocodilia|species|Nil timsahı|Crocodylus niloticus|Büyük sucul avcı.||||Tatlı su avcısı|
`;
const ek = `aves g: Eski çeneliler=Palaeognathae; Yeni çeneliler=Neognathae
palaeognathae o: Devekuşları=Struthioniformes; Nandular=Rheiformes; Tinamular=Tinamiformes; Emu ve kasuarlar=Casuariiformes; Kiviler=Apterygiformes
neognathae g: Tavuk ve kaz soyu=Galloanserae; Diğer yeni kuşlar=Neoaves
neoaves g: Kara kuşları=Telluraves; Su kuşları soyu=Aequornithes; Flamingo ve batağan soyu=Mirandornithes; Güvercin soyu=Columbimorphae; Toy ve guguk soyu=Otidimorphae; Çobanaldatan ve ebabil soyu=Strisores
telluraves g: Avustralya kökenli kara kuşları=Australaves; Gökkuzgun ve ağaçkakan soyu=Coraciimorphae
mirandornithes o: Flamingolar=Phoenicopteriformes; Batağanlar=Podicipediformes
columbimorphae o: Bağırtlaklar=Pterocliformes; Mesitler=Mesitornithiformes
otidimorphae o: Toylar=Otidiformes; Guguklar=Cuculiformes; Turakolar=Musophagiformes
strisores o: Çobanaldatanlar=Caprimulgiformes; Ebabiller=Apodiformes; Kurbağaağızlar=Podargiformes; Potular=Nyctibiiformes; Yağkuşları=Steatornithiformes; Baykuş çobanaldatanları=Aegotheliformes
aequornithes o: Dalgıçlar=Gaviiformes; Fırtınakuşları=Procellariiformes; Leylekler=Ciconiiformes; Sümsükler ve karabataklar=Suliformes; Pelikan ve balıkçıllar=Pelecaniformes
neoaves o: Turnalar ve yelveler=Gruiformes; Yağmurkuşları ve martılar=Charadriiformes; Hoatzin=Opisthocomiformes; Güneş balabanı soyu=Eurypygiformes; Tropik kuşları=Phaethontiformes
australaves o: Seriemalar=Cariamiformes; Doğanlar=Falconiformes
coraciimorphae o: Farekuşları=Coliiformes; Kurol=Leptosomiformes; Trogonlar=Trogoniformes; İbibik ve boynuzgagalar=Bucerotiformes; Yalıçapkını ve arıkuşları=Coraciiformes; Ağaçkakanlar=Piciformes
actinopterygii o: Sazansılar=Cypriniformes; Somonsular=Salmoniformes; Balon balıkları=Tetraodontiformes; Ringamsılar=Clupeiformes; Yayın balıkları=Siluriformes; Morinalar=Gadiformes; Yılan balıkları=Anguilliformes
salmoniformes s: Alabalık=Salmo trutta
clupeiformes s: Hamsi=Engraulis encrasicolus
tetraodontiformes s: Fugu=Takifugu rubripes
chondrichthyes o: Köpek balıkları ve vatozlar=Elasmobranchii; Kimeralar=Holocephali
sarcopterygii o: Sölakantlar=Coelacanthiformes; Akciğerli balıklar=Dipnoi
coelacanthiformes s: Sölakant=Latimeria chalumnae
testudines s: Deniz kaplumbağası=Caretta caretta
squamata s: Bukalemun=Chamaeleo chamaeleon; Boynuzlu engerek=Vipera ammodytes
arko o: Timsahlar=Crocodilia
angi o: Manolyalar=Magnoliales; Anasonsular=Austrobaileyales; Zambaklar=Liliales; Söğütler takımı=Malpighiales; Turunçgiller takımı=Sapindales; Maydanozlar=Apiales; Taşkırangiller takımı=Saxifragales
saxifragales s: Sığla=Liquidambar orientalis
fung p: Arbüsküler mikorizalar=Glomeromycota
asco s: Penisilyum=Penicillium chrysogenum; Siyah küf=Aspergillus niger; Kuzu göbeği=Morchella esculenta
mucoromycota s: Ekmek küfü=Rhizopus stolonifer
bila p: Ksenasölomorflar=Xenacoelomorpha
ecdy p: Kadife solucanlar=Onychophora
spir p: Rotiferler=Rotifera; Kolsu ayaklılar=Brachiopoda
insecta o: Gümüşçünler=Zygentoma; Kıl kuyruklular=Archaeognatha; Mayıs sinekleri=Ephemeroptera; Yusufçuklar=Odonata; Taş sinekleri=Plecoptera; Çekirgeler ve cırcır böcekleri=Orthoptera; Hamam böcekleri ve termitler=Blattodea; Peygamber develeri=Mantodea; Çubuk böcekleri=Phasmatodea; Kulağakaçanlar=Dermaptera; Örücü ayaklılar=Embioptera; Buz böcekleri=Grylloblattodea; Gladyatör böcekleri=Mantophasmatodea; Melek böcekleri=Zoraptera; Yarım kanatlılar=Hemiptera; Bitler=Psocodea; Kirpik kanatlılar=Thysanoptera; Zar kanatlılar=Hymenoptera; Sinir kanatlılar=Neuroptera; Geniş kanatlılar=Megaloptera; Deve boyunlu sinekler=Raphidioptera; Bükük kanatlılar=Strepsiptera; Akrep sinekleri=Mecoptera; Pireler=Siphonaptera; Tüylü kanatlılar=Trichoptera
coleoptera f: Uğur böcekleri=Coccinellidae; Bokböcekleri=Scarabaeidae; Hortumlu böcekler=Curculionidae; Koşucu böcekler=Carabidae; Teke böcekleri=Cerambycidae
coccinellidae s: Yedi noktalı uğur böceği=Coccinella septempunctata
lepidoptera f: Fırça ayaklı kelebekler=Nymphalidae; İpek güveleri=Bombycidae
nymphalidae s: Kral kelebeği=Danaus plexippus
bombycidae s: İpek böceği=Bombyx mori
hymenoptera f: Karıncalar=Formicidae; Arılar=Apidae; Yaban arıları=Vespidae
diptera f: Sivrisinekler=Culicidae; Ev sinekleri=Muscidae
muscidae s: Karasinek=Musca domestica
odonata s: İmparator yusufçuk=Anax imperator
orthoptera s: Çöl çekirgesi=Schistocerca gregaria
blattodea s: Amerikan hamam böceği=Periplaneta americana
mantodea s: Peygamber devesi=Mantis religiosa
hemiptera s: Tahtakurusu=Cimex lectularius
psocodea s: Baş biti=Pediculus humanus
siphonaptera s: Kedi piresi=Ctenocephalides felis
chelicerata c: Örümceğimsiler=Arachnida; At nalı yengeçleri=Merostomata
arachnida o: Örümcekler=Araneae; Akrepler=Scorpiones; Keneler=Ixodida; Otbiçenler=Opiliones
myriapoda c: Çıyanlar=Chilopoda; Kırkayaklar=Diplopoda
pancrustacea c: Kürek ayaklılar=Copepoda; Midyemsi kabuklular=Thecostraca
mamm o: Tavşanlar=Lagomorpha; Tek toynaklılar=Perissodactyla; Böcekçiller=Eulipotyphla; Deniz inekleri=Sirenia; Pangolinler=Pholidota; Zırhlılar=Cingulata
aves o: Ötücü kuşlar=Passeriformes; Tavuksular=Galliformes; Kazsılar=Anseriformes; Gündüz yırtıcıları=Accipitriformes; Baykuşlar=Strigiformes; Penguenler=Sphenisciformes; Güvercinler=Columbiformes; Papağanlar=Psittaciformes
bac k: Basilatlar=Bacillati; Psödomonadatlar=Pseudomonadati; Fusobakteriatlar=Fusobacteriati; Termotogatlar=Thermotogati
bdati p: Aktinobakteriler=Actinomycetota; Deinokoklar=Deinococcota; Yeşil kükürtsüz bakteriler=Chloroflexota; Mikoplazmalar=Mycoplasmatota
pdati p: Bakteroidler=Bacteroidota; Spiroketler=Spirochaetota; Verrukomikroplar=Verrucomicrobiota; Klamidyalar=Chlamydiota; Kampilobakterler=Campylobacterota
fdati p: Fusobakteriler=Fusobacteriota
tdati p: Termotogalar=Thermotogota
pseu c: Alfaproteobakteriler=Alphaproteobacteria; Betaproteobakteriler=Betaproteobacteria; Gammaproteobakteriler=Gammaproteobacteria
alphaproteobacteria s: Riketsiya=Rickettsia prowazekii; Rizobiyum=Rhizobium leguminosarum; Agrobakteriyum=Agrobacterium tumefaciens
betaproteobacteria s: Nitrozomonas=Nitrosomonas europaea
gammaproteobacteria s: Kolera etkeni=Vibrio cholerae
campylobacterota s: Helikobakter=Helicobacter pylori
bacil s: Saman basili=Bacillus subtilis; Tetanos basili=Clostridium tetani; Stafilokok=Staphylococcus aureus
actinomycetota s: Streptomises=Streptomyces coelicolor; Verem basili=Mycobacterium tuberculosis
cyan s: Nostok=Nostoc punctiforme; Proklorokok=Prochlorococcus marinus
arc k: Metanobakteriatlar=Methanobacteriati; Termoproteatlar=Thermoproteati; Nanobdellatlar=Nanobdellati; Prometearkeatlar=Promethearchaeati
mbati s: Tuz arkesi=Halobacterium salinarum; Termokok=Thermococcus kodakarensis
nanobdellati s: Nanoarke=Nanoarchaeum equitans
asg s: Prometearkeum=Promethearchaeum syntrophicum
disc s: Tripanozom=Trypanosoma brucei; Beyin yiyen amip=Naegleria fowleri
meta s: Trikomonas=Trichomonas vaginalis
amoe s: Cıvık mantar=Physarum polycephalum; Sosyal amip=Dictyostelium discoideum; Dizanteri amibi=Entamoeba histolytica
diaf g: Haptofitler=Haptista; Kriptistler=Cryptista
haptista s: Kokolitofor=Emiliania huxleyi
sar g: Stramenopiller=Stramenopiles; Alveolatlar=Alveolata; Rizaryalar=Rhizaria
stramenopiles c: Diatomeler=Bacillariophyta; Esmer algler=Phaeophyceae; Su küfleri=Oomycota
rhizaria p: Foraminiferler=Foraminifera
plan p: Klorofitler=Chlorophyta; Karofitler=Charophyta; Ciğerotları=Marchantiophyta; Boynuzotları=Anthocerotophyta
trac c: Kibritotları=Lycopodiopsida; Eğreltiler ve atkuyrukları=Polypodiopsida; Sikaslar=Cycadopsida; Ginkgolar=Ginkgoopsida; Gnetumlar=Gnetopsida
ginkgoopsida s: Mabet ağacı=Ginkgo biloba
pino s: Toros sediri=Cedrus libani
angi o: Amborellalar=Amborellales; Nilüferler=Nymphaeales; Defneler=Laurales; Buğdaygiller takımı=Poales; Kuşkonmazlar=Asparagales; Palmiyeler=Arecales; Düğün çiçekleri=Ranunculales; Güller=Rosales; Baklagiller takımı=Fabales; Lahanalar=Brassicales; Kayınlar=Fagales; Papatyalar=Asterales; Ballıbabalar=Lamiales; Patlıcanlar=Solanales
brassicales s: Fare teresi=Arabidopsis thaliana
fung p: Kitridler=Chytridiomycota; Mukormikotlar=Mucoromycota
asco s: Nörospora=Neurospora crassa
basi s: Sinek mantarı=Amanita muscaria
anim p: Taraklılar=Ctenophora; Plakozoalar=Placozoa
cnid c: Mercan ve anemonlar=Anthozoa; Gerçek denizanaları=Scyphozoa; Hidrozoalar=Hydrozoa
bila g: İlk ağızlılar=Protostomia; İkincil ağızlılar=Deuterostomia
protostomia g: Kabuk değiştirenler=Ecdysozoa; Spiraller=Spiralia
ecdy p: Yuvarlak solucanlar=Nematoda; Su ayıları=Tardigrada
nematoda s: Model solucan=Caenorhabditis elegans
arth2 g: Keliserliler=Chelicerata; Çok ayaklılar=Myriapoda; Pankrustasealar=Pancrustacea; Trilobitler=Trilobita
pancrustacea c: Böcekler=Insecta; Yumuşak kabuklular=Malacostraca
insecta o: Kın kanatlılar=Coleoptera; Pul kanatlılar=Lepidoptera; Çift kanatlılar=Diptera
diptera s: Sirke sineği=Drosophila melanogaster
spir p: Yassı solucanlar=Platyhelminthes; Halkalı solucanlar=Annelida
moll c: Karından bacaklılar=Gastropoda; Çift kabuklular=Bivalvia; Kafadan bacaklılar=Cephalopoda
echi c: Denizyıldızları=Asteroidea; Deniz kestaneleri=Echinoidea; Deniz hıyarları=Holothuroidea
deut p: Yarı kordalılar=Hemichordata
chor g: Başı kordalılar=Cephalochordata; Gömlekliler=Tunicata; Omurgalılar=Vertebrata
vertebrata g: Çenesizler=Cyclostomata; Çeneliler=Gnathostomata
gnathostomata c: Kıkırdaklı balıklar=Chondrichthyes; Kemikliler=Osteichthyes
osteichthyes c: Işınsal yüzgeçliler=Actinopterygii; Et yüzgeçliler=Sarcopterygii
cypriniformes s: Zebra balığı=Danio rerio
sarcopterygii g: Dört üyeliler=Tetrapoda
tetr c: İki yaşamlılar=Amphibia
amphibia o: Kuyruklu kurbağalar=Urodela; Kuyruksuz kurbağalar=Anura
saur o: Kaplumbağalar=Testudines; Pullular=Squamata
arko s: Tiranozor=Tyrannosaurus rex
galliformes s: Tavuk=Gallus gallus
mamm o: Tek delikliler=Monotremata; Keseliler=Marsupialia; Kemiriciler=Rodentia; Etçiller=Carnivora; Yarasalar=Chiroptera; Hortumlular=Proboscidea; Çift toynaklılar ve balinalar=Artiodactyla
rodentia s: Fare=Mus musculus
carnivora s: Kurt=Canis lupus; Aslan=Panthera leo
homi s: Şempanze=Pan troglodytes`;
export type Takson = { id: string; parent_id: string; rank: string; name_tr: string; name_la: string; short_desc: string; synapomorphies: string[]; etymology: string; sister_group_hint: string; examples: string[]; divergence_mya?: number; children: Takson[] };
export const taksonlar: Takson[] = satirlar.trim().split("\n").map((s) => {
  const [id, parent_id, rank, name_tr, name_la, short_desc, syn, etymology, sister_group_hint, ex, mya] = s.split("|");
  const liste = (x = "") => x.split(";").filter(Boolean);
  return { id, parent_id, rank, name_tr, name_la, short_desc, synapomorphies: liste(syn), etymology, sister_group_hint, examples: liste(ex), divergence_mya: mya ? Number(mya) : undefined, children: [] };
});
const rankAd: Record<string, string> = { k: "kingdom", p: "phylum", c: "class", o: "order", f: "family", g: "supergroup", s: "species" };
const takma: Record<string, string> = { bacillati: "bdati", pseudomonadati: "pdati", fusobacteriati: "fdati", thermotogati: "tdati", methanobacteriati: "mbati", thermoproteati: "tpati", promethearchaeati: "promati", protostomia: "prot", deuterostomia: "deut", ecdysozoa: "ecdy", spiralia: "spir", tetrapoda: "tetr" };
for (const satir of ek.split("\n")) {
  const [bas, liste] = satir.split(": ");
  const [ust, r] = bas.split(" ");
  for (const oge of liste.split("; ")) {
    const [name_tr, name_la] = oge.split("=");
    const k = name_la.toLowerCase().replaceAll(" ", "-");
    taksonlar.push({ id: takma[k] ?? k, parent_id: takma[ust] ?? ust, rank: rankAd[r], name_tr, name_la, short_desc: "", synapomorphies: [], etymology: "", sister_group_hint: "", examples: [], children: [] });
  }
}
const aciklama = Object.fromEntries(`cypriniformes=Sazan ve zebra balığı.
salmoniformes=Somon ve alabalıklar.
tetraodontiformes=Balon balığı ve yakınları.
clupeiformes=Ringa, sardalya ve hamsi.
siluriformes=Bıyıklı yayın balıkları.
gadiformes=Morina ve yakınları.
anguilliformes=Uzun gövdeli yılan balıkları.
salmo-trutta=Soğuk, temiz suların balığı.
engraulis-encrasicolus=Karadeniz’in bilinen sürü balığı.
takifugu-rubripes=Küçük genomuyla araştırmalarda kullanılır.
elasmobranchii=Köpek balığı ve vatozlar.
holocephali=Derin deniz kimeraları.
coelacanthiformes=Uzun süre soyu tükendi sanılan balıklar.
dipnoi=Akciğerle hava soluyabilir.
latimeria-chalumnae=1938’de canlı bulunan sölakant.
caretta-caretta=Türkiye kıyılarında yuva yapar.
chamaeleo-chamaeleon=Renk değiştiren kertenkele.
vipera-ammodytes=Burnunda çıkıntı olan zehirli yılan.
crocodilia=Timsah ve aligatorlar.
magnoliales=Manolya ve yakınları.
austrobaileyales=Erken ayrılan çiçekli soy.
liliales=Zambak ve lale.
malpighiales=Söğüt, kavak ve menekşe.
sapindales=Turunçgiller ve akçaağaç.
apiales=Maydanoz, havuç, sarmaşık.
saxifragales=Taşkıran ve sığla.
liquidambar-orientalis=Güneybatı Anadolu’da doğal yayılır.
glomeromycota=Bitki köküyle mikoriza kurar.
penicillium-chrysogenum=Penisilin üretiminde kullanılır.
aspergillus-niger=Sitrik asit üretiminde kullanılır.
morchella-esculenta=Petekli şapkalı yenen mantar.
rhizopus-stolonifer=Bayat ekmekte sık görülür.
xenacoelomorpha=Basit yapılı, iki yanlı deniz hayvanları.
onychophora=Yumuşak gövdeli, çok bacaklı orman hayvanları.
rotifera=Kirpikli çarkla beslenen mikroskobik hayvanlar.
brachiopoda=İki kabuklu ama yumuşakça olmayan hayvanlar.
archaeognatha=Kanatsız; sıçrayabilen ilkel yapılı böcekler.
plecoptera=Nimfleri temiz akarsularda yaşar.
dermaptera=Karın ucunda kıskaç taşır.
embioptera=Ön ayaklarından ipek salgılar.
grylloblattodea=Soğuk dağlık yerlerde yaşayan kanatsız böcekler.
mantophasmatodea=Afrika’da bilinen kanatsız avcılar.
zoraptera=Çok küçük, çürük odunda topluca yaşar.
thysanoptera=Saçak kanatlı, küçük bitki zararlıları.
megaloptera=Larvaları suda yaşayan avcılar.
raphidioptera=Uzun boyun görünümlü orman avcıları.
strepsiptera=Başka böceklerin içinde asalak yaşar.
mecoptera=Bazı erkeklerde karın ucu akrep kuyruğuna benzer.
coccinellidae=Birçoğu yaprak bitiyle beslenir.
scarabaeidae=Yelpaze biçimli antenli kın kanatlılar.
curculionidae=Uzamış hortumlarıyla bitkilerde beslenir.
carabidae=Çoğu yerde avlanan yırtıcıdır.
cerambycidae=Çok uzun antenli; larvaları odun yer.
coccinella-septempunctata=Yaprak biti avcısı.
nymphalidae=Ön bacakları küçülmüş kelebekler.
bombycidae=İpek böceğini içeren güve ailesi.
danaus-plexippus=Uzun mesafeli göçüyle bilinir.
bombyx-mori=İpek üretimi için evcilleştirilmiştir.
formicidae=Koloniler halinde yaşayan toplumsal böcekler.
apidae=Bal arıları ve yaban tüylü arıları içerir.
vespidae=İnce belli; birçoğu avcıdır.
culicidae=Dişilerin çoğu kan emer; hastalık taşıyabilir.
muscidae=Karasinek ve yakınları.
musca-domestica=İnsan yerleşimlerinde yaygın sinek.
anax-imperator=Büyük ve hızlı bir yusufçuk.
schistocerca-gregaria=Sürü oluşturup ürünlere zarar verebilir.
periplaneta-americana=Dünyaya yayılmış büyük hamam böceği.
mantis-religiosa=Pusuda bekleyen avcı.
cimex-lectularius=Kanla beslenen ev parazitidir.
pediculus-humanus=İnsana özgü dış parazit.
ctenocephalides-felis=Kedi ve köpeklerde yaygın pire.
arachnida=Dört çift yürüme bacaklı keliserliler.
merostomata=Denizde yaşayan, çok eski bir soyun bugünkü üyeleri.
araneae=İpek üretir, çoğu zehirle avlanır.
scorpiones=Kıskaçlı ve kuyruk ucu iğneli.
ixodida=Kanla beslenir, hastalık bulaştırabilir.
opiliones=Gövdesi tek parça görünen, çoğu uzun bacaklı.
chilopoda=Her gövde halkasında bir çift bacak; zehirli avcılar.
diplopoda=Çoğu halkada iki çift bacak; döküntü ayrıştırır.
copepoda=Planktonun önemli küçük kabukluları.
thecostraca=Erginleri bir yere yapışık yaşayabilen kabuklular.
lagomorpha=Üst çenede iki çift kesici diş.
perissodactyla=At, gergedan ve tapirler.
eulipotyphla=Kirpi, köstebek ve sivri fareler.
sirenia=Suda yaşayan otçul memeliler.
pholidota=Vücudu keratin pullarla kaplı.
cingulata=Kemik plakalı zırh taşıyan armadillolar.
passeriformes=Tüneme ayaklı; kuş türlerinin yarıdan fazlası.
galliformes=Çoğunlukla yerde beslenen kuşlar.
anseriformes=Ördek, kaz ve kuğular.
accipitriformes=Kartal, şahin ve akbabalar.
strigiformes=Çoğu gece avlanan, sessiz uçan kuşlar.
sphenisciformes=Uçamayan, yüzmeye uyarlanmış kuşlar.
columbiformes=Güvercin ve kumrular.
psittaciformes=Kıvrık gagalı, çoğu güçlü ses taklitçisi.
fdati=Fusobakterileri içeren krallık.
tdati=Termotogaları içeren krallık.
chloroflexota=Bazıları oksijensiz fotosentez yapar.
verrucomicrobiota=Toprakta, suda ve bağırsakta yaşayan bakteriler.
fusobacteriota=Çoğu oksijensiz ortamda yaşar.
thermotogota=Sıcağı seven, dış kılıflı bakteriler.
betaproteobacteria=Azot döngüsüne katılan türler içerir.
gammaproteobacteria=E. coli ve Vibrio gibi bilinen bakterileri içerir.
rickettsia-prowazekii=Hücre içi yaşar; epidemik tifüs etkeni.
rhizobium-leguminosarum=Baklagil köklerinde azot bağlar.
agrobacterium-tumefaciens=Bitkide ur yapar; gen aktarımında kullanılır.
nitrosomonas-europaea=Amonyağı nitrite yükseltger.
vibrio-cholerae=Kolera etkeni.
helicobacter-pylori=Midede yaşar; ülserle ilişkilidir.
bacillus-subtilis=Toprak bakterisi, endospor oluşturur.
clostridium-tetani=Oksijensiz ortamda çoğalır; tetanos etkeni.
staphylococcus-aureus=Deride bulunabilir, enfeksiyon yapabilir.
streptomyces-coelicolor=Antibiyotik araştırmalarında model.
mycobacterium-tuberculosis=Verem etkeni.
nostoc-punctiforme=Azot bağlayabilen siyanobakteri.
prochlorococcus-marinus=Okyanuslarda çok bol, çok küçük üretici.
halobacterium-salinarum=Çok tuzlu sularda yaşar.
thermococcus-kodakarensis=Sıcak su kaynaklarından bir arke.
nanoarchaeum-equitans=Başka bir arkeye bağlı yaşayan minik arke.
promethearchaeum-syntrophicum=Kültürde üretilen ilk Asgard arkelerinden.
trypanosoma-brucei=Çeçe sineğiyle bulaşır; uyku hastalığı etkeni.
naegleria-fowleri=Ilık tatlı suda yaşar; nadir ama ağır beyin enfeksiyonu yapar.
trichomonas-vaginalis=Cinsel yolla bulaşan parazit.
physarum-polycephalum=Dev, çok çekirdekli hücre oluşturur.
dictyostelium-discoideum=Açlıkta hücreleri birleşip çok hücreli yapı kurar.
entamoeba-histolytica=Amipli dizanteri etkeni.
haptista=Kokolitoforları da içeren tek hücreliler grubu.
cryptista=Çoğu kamçılı algler ve yakınları.
emiliania-huxleyi=Kalsiyum karbonat plakalı deniz algi.
stramenopiles=Diatom, esmer alg ve su küflerini içerir.
alveolata=Zar altında keseciklere sahip tek hücreliler.
rhizaria=Çoğu ince yalancı ayaklı tek hücreliler.
bacillariophyta=Silisli kabuklu, önemli okyanus üreticileri.
phaeophyceae=Dev deniz yosunlarını içeren çok hücreli algler.
oomycota=Mantara benzer ama mantar değildir.
foraminifera=Kabukları fosil kayıtta çok önemlidir.
chlorophyta=Yeşil alglerin büyük bir kolu.
charophyta=Kara bitkilerine en yakın algleri içerir; tek başına parafiletiktir.
marchantiophyta=Yassı ya da yapraksı, damarsız bitkiler.
anthocerotophyta=Boynuza benzer sporofitli damarsız bitkiler.
lycopodiopsida=Küçük tek damarlı yapraklı, sporla üreyen bitkiler.
polypodiopsida=Sporla üreyen damarlı bitkiler.
cycadopsida=Palmiyeye benzeyen açık tohumlular.
ginkgoopsida=Günümüze tek türle ulaşan soy.
gnetopsida=Ephedra ve Gnetum gibi açık tohumlular.
ginkgo-biloba=Yelpaze yapraklı yaşayan fosil olarak anılır.
cedrus-libani=Toroslarda orman kuran sedir.
amborellales=Diğer çiçekli bitkilerden en erken ayrılan soy.
nymphaeales=Su bitkisi olan erken çiçekli soy.
laurales=Defne ve yakınları.
poales=Tahıllar ve sazlar.
asparagales=Orkide, soğan ve kuşkonmaz.
arecales=Palmiyeler.
ranunculales=Düğün çiçeği ve gelincik.
rosales=Gül, elma ve incir.
fabales=Baklagilleri içerir.
brassicales=Lahana, turp ve hardal.
fagales=Meşe, kayın, ceviz.
asterales=Papatya ve ayçiçeği.
lamiales=Nane, kekik ve zeytin.
solanales=Domates, patates, biber.
arabidopsis-thaliana=Bitki genetiğinin model türü.
chytridiomycota=Kamçılı sporu olan mantarlar.
mucoromycota=Ekmek küfü Rhizopus bu gruptandır.
neurospora-crassa=Genetik araştırmalarında model küf.
amanita-muscaria=Kırmızı şapkalı, zehirli mantar.
ctenophora=Taraklı kirpik sıralarıyla yüzer; konumu tartışmalıdır.
placozoa=Çok basit, yassı deniz hayvanları.
anthozoa=Polip olarak yaşar.
scyphozoa=Medüz evresi baskındır.
hydrozoa=Birçoğunda polip ve medüz evreleri vardır.
prot=Büyük bölümü ilk ağızlı gelişim gösteren soy; moleküler verilerle tanımlanır.
deut=Tipik olarak ilk açıklık anüse dönüşür.
ecdy=Dış örtüsünü değiştirerek büyür.
spir=Yumuşakça, halkalı ve yassı solucanları içerir.
nematoda=İnce silindirik; toprakta çok boldur.
tardigrada=Kuruyarak zorlu koşullara dayanabilir.
caenorhabditis-elegans=Gelişim biyolojisinin model solucanı.
chelicerata=Ağız önünde keliser taşır.
myriapoda=Uzun gövdeli, çok bacaklı eklem bacaklılar.
pancrustacea=Kabuklular ve altı bacaklılar birlikte.
trilobita=Paleozoik denizlerinde yaşamış, Permiyen sonunda tükenmiş.
insecta=Üç gövde bölümü ve altı bacak.
malacostraca=Yengeç, karides ve tespih böceği.
drosophila-melanogaster=Genetiğin model sineği.
platyhelminthes=Vücut boşluğu olmayan yassı hayvanlar.
annelida=Halkalı gövdeli solucanlar.
gastropoda=Salyangoz ve sümüklü böcekler.
bivalvia=İki kapaklı kabuk.
cephalopoda=Kollu, gelişmiş sinir sistemli yumuşakçalar.
asteroidea=Kollu, tüp ayaklı avcılar.
echinoidea=Dikenli, sert kabuklu.
holothuroidea=Uzun, yumuşak gövdeli dip canlıları.
hemichordata=Palamut solucanları ve yakınları.
cephalochordata=Amfiyoksus; notokord boyunca uzanır.
tunicata=Larvada notokord bulunur.
vertebrata=Omurga ve kafatası taşıyan soy.
cyclostomata=Taş emen ve sülük balığı benzeri çenesizler.
gnathostomata=Çeneli omurgalılar.
chondrichthyes=Köpek balığı ve vatozlar; iskelet kıkırdaktır.
osteichthyes=Kemik iskeletliler; kara omurgalılarını da kapsar.
actinopterygii=Yüzgeçleri ışınlarla desteklenen balıklar.
sarcopterygii=Etli yüzgeçliler; dört üyeliler bu soydandır.
danio-rerio=Gelişim araştırmalarında model balık.
tetr=Dört üyeli omurgalı soyu.
amphibia=Çoğunda larva suda, ergin karada yaşar.
urodela=Semenderler.
anura=Erginde kuyruk yoktur.
testudines=Kabuklu sürüngenler.
squamata=Kertenkele ve yılanlar.
tyrannosaurus-rex=Kretase sonunda yaşamış büyük teropod.
gallus-gallus=Evcil tavuğun ait olduğu tür.
monotremata=Yumurtlayan memeliler.
marsupialia=Yavru gelişimini çoğunlukla kesede tamamlar.
rodentia=Sürekli büyüyen kesici dişler.
carnivora=Kedi, köpek, ayı ve foklar.
chiroptera=Gerçek uçuş yapan memeliler.
proboscidea=Filler.
artiodactyla=Geviş getirenler, domuzlar, su aygırları ve balinalar.
mus-musculus=Biyomedikalde model tür.
canis-lupus=Köpeğin de bağlı olduğu tür.
panthera-leo=Sürü halinde yaşayan büyük kedi.
pan-troglodytes=İnsanın yaşayan en yakın akrabalarından.
zygentoma=Kanatsız, pullu küçük böcekler.
ephemeroptera=Larvaları suda yaşar, erginleri çok kısa ömürlüdür.
odonata=Yırtıcıdır; larvaları suda gelişir.
orthoptera=Arka bacakları çoğunlukla sıçramaya uyarlanmıştır.
blattodea=Termitler de bu takımdadır; birçoğu ölü bitki maddesini ayrıştırır.
mantodea=Ön bacakları yakalayıcı olan avcılar.
phasmatodea=Dal ve yaprağı taklit eder.
hemiptera=Delici emici ağız parçaları taşır.
hymenoptera=Arı, karınca ve yaban arıları; birçoğu toplumsaldır.
coleoptera=Ön kanatları sertleşmiştir; tür sayısı en yüksek böcek takımıdır.
lepidoptera=Kelebek ve güveler; kanatları pullarla kaplıdır.
diptera=Tek çift işlevsel kanat; arka kanatlar denge organına (halter) dönüşmüştür.
siphonaptera=Kanatsız, sıçrayan dış parazitler.
psocodea=Kitap bitleri ve asalak bitler.
trichoptera=Larvaları suda ipekle kılıf yapar.
neuroptera=Ağ damarlı kanatlar; birçoğu yaprak biti avlar.
bac=Çekirdeksiz, çok çeşitli mikroorganizmalar.
pdati=Çift zarlı (Gram negatif) birçok şubeyi toplayan krallık.
bdati=Gram pozitifler, siyanobakteriler ve akrabalarını içeren krallık.
actinomycetota=Birçok antibiyotiğin kaynağı olan Streptomyces bu şubededir.
bacteroidota=Bağırsak florasında bol bulunur, karmaşık şekerleri parçalar.
spirochaetota=Sarmal gövdeli, içten kamçılı bakteriler.
chlamydiota=Yalnız konak hücre içinde çoğalır.
deinococcota=Radyasyona veya sıcağa çok dayanıklı türler içerir.
mycoplasmatota=Hücre duvarı yoktur.
campylobacterota=Eskiden Epsilonproteobakteriler sayılırdı.
alphaproteobacteria=Mitokondrinin atası bu grupla akrabadır.
mbati=Metanojenleri ve tuz sever arkeleri kapsar.
tpati=Sıcak ortam arkelerini de içeren krallık.
nanobdellati=Çok küçük, çoğu başka hücreye bağımlı arkeler.
promati=Asgard arkelerini içeren krallık.`.split("\n").map((x) => x.split("=")));
taksonlar.forEach((t) => { t.short_desc ||= aciklama[t.id] ?? ""; });
const ozellik = Object.fromEntries(`pdati=Çift zarlı hücre zarfı (çoğunda)
bdati=Ortak gen dizisi verileriyle tanımlanır
spirochaetota=Periplazmik kamçı
chlamydiota=Zorunlu hücre içi yaşam döngüsü
mycoplasmatota=Hücre duvarı yokluğu
deinococcota=Güçlü DNA onarımı
haptista=Haptonema (bir bölümünde)
alveolata=Zar altı alveol kesecikleri
stramenopiles=Tüylü kamçı
rhizaria=İnce yalancı ayaklar
bacillariophyta=Silisli hücre duvarı
phaeophyceae=Fukoksantin pigmenti
chlorophyta=Klorofil a ve b
marchantiophyta=Baskın gametofit
bryo=Dallanmayan sporofit;Embriyo korunması
lycopodiopsida=Tek damarlı mikrofil
polypodiopsida=Damarlı bitkide sporla üreme
cycadopsida=Tohum;Hareketli sperm
ginkgoopsida=Hareketli sperm;Yelpaze yaprak
asco=Askus
glomeromycota=Arbüsküler mikoriza
chytridiomycota=Kamçılı spor
ctenophora=Taraklı kirpik sıraları
placozoa=İki hücre tabakalı yassı gövde
anthozoa=Yalnız polip evresi
nematoda=Deri değiştirme;Yalancı vücut boşluğu
tardigrada=Dört çift kısa bacak
chelicerata=Keliser
myriapoda=Anten ve çok sayıda bacak
insecta=Üç çift bacak;Baş, göğüs, karın
coleoptera=Elitra (sert ön kanat)
lepidoptera=Pullu kanatlar
diptera=Halter
hymenoptera=Çengellerle kenetlenen iki çift zar kanat
hemiptera=Delici emici hortum
odonata=Alt dudaktan oluşan yakalama maskesi (larvada)
orthoptera=Sıçrayıcı arka bacak
dermaptera=Karın ucunda kıskaç
siphonaptera=Yanlardan basık gövde
araneae=İpek memeleri
scorpiones=İğneli kuyruk;Kıskaç
platyhelminthes=Yassı, vücut boşluksuz gövde
annelida=Halkalı bölmeli gövde
gastropoda=Torsiyon
bivalvia=Menteşeli iki kabuk
cephalopoda=Kollar ve sifon
asteroidea=Kollara uzanan tüp ayaklar
vertebrata=Omur;Kafatası
gnathostomata=Çene
chondrichthyes=Kıkırdak iskelet
osteichthyes=Kemik iskelet
actinopterygii=Işınlı yüzgeç
sarcopterygii=Etli, kemik destekli yüzgeç
tetr=Parmaklı dört üye
amphibia=Nemli, geçirgen deri
anura=Kuyruksuz ergin;Uzun arka bacak
testudines=Kabuk
squamata=Pullu deri değiştirme
crocodilia=Dört odacıklı kalp
monotremata=Yumurta ve süt bezi
marsupialia=Kesede gelişim (çoğunda)
rodentia=Sürekli büyüyen bir çift kesici diş
carnivora=Kesici (karnasiyal) dişler
chiroptera=El kanadı
proboscidea=Hortum
artiodactyla=Çift makaralı aşık kemiği
passeriformes=Tüneyen ayak yapısı
strigiformes=Öne bakan gözler;Sessiz uçuş tüyü
poales=Rüzgârla tozlaşmaya uyum (çoğunda)
fabales=Baklagillerde azot bağlayan kök yumrusu
asterales=Kömeç çiçek (papatyagillerde)`.split("\n").map((x) => x.split("=")));
taksonlar.forEach((t) => { if (!t.synapomorphies.length && ozellik[t.id]) t.synapomorphies = ozellik[t.id].split(";"); });
const tasinan: Record<string, string> = { passeriformes: "australaves", psittaciformes: "australaves", galliformes: "galloanserae", anseriformes: "galloanserae", accipitriformes: "telluraves", strigiformes: "telluraves", sphenisciformes: "aequornithes", columbiformes: "columbimorphae" };
taksonlar.forEach((t) => { t.parent_id = tasinan[t.id] ?? t.parent_id; });
// Latince ada göre bul, yoksa ekle (kuş verisi ve indirilen familyalar için)
const adla = new Map(taksonlar.map((t) => [t.name_la, t]));
function bulEkle(name_la: string, name_tr: string, rank: string, parent_id: string, short_desc: string): Takson {
  let t = adla.get(name_la);
  if (!t) {
    t = { id: name_la.toLowerCase().replaceAll(" ", "-"), parent_id, rank, name_tr, name_la, short_desc, synapomorphies: [], etymology: "", sister_group_hint: "", examples: [], children: [] };
    taksonlar.push(t); adla.set(name_la, t);
  }
  return t;
}
for (const k of kuslar as { latince: string; turkce?: string; takim: string; familya: string }[]) {
  if (!k.latince) continue;
  const takim = k.takim === "Belirsiz" ? adla.get("Aves")! : bulEkle(k.takim, k.takim, "order", "aves", "Kuş takımı.");
  const aile = k.familya === "Belirsiz" ? takim : bulEkle(k.familya, k.familya, "family", takim.id, "Türkiye’de gözlenen türleri olan kuş ailesi.");
  const tur = bulEkle(k.latince, k.turkce ?? k.latince, "species", aile.id, "Türkiye’de GBIF gözlem kaydı olan kuş.");
  tur.parent_id = aile.id;
}
for (const [familya, takim, sinif, sube] of aileler as string[][]) {
  const ust = adla.get(takim) ?? adla.get(sinif) ?? adla.get(sube);
  if (!ust) continue;
  const o = takim && ust.name_la !== takim ? bulEkle(takim, takim, "order", ust.id, "GBIF omurga sınıflamasındaki takım.") : ust;
  bulEkle(familya, familya, "family", o.id, "GBIF omurga sınıflamasındaki familya.");
}
const harita = new Map(taksonlar.map((t) => [t.id, t]));
taksonlar.forEach((t) => harita.get(t.parent_id)?.children.push(t));
// Eski ve eş anlamlı adlar (aramada ve kartta kullanılır)
export const esAnlam: Record<string, string> = { disc: "Excavata (eski grubun bir kolu)", meta: "Excavata (eski grubun bir kolu)", pseu: "Proteobacteria", bacil: "Firmicutes", saur: "Reptilia", euk: "Protista (ökaryot âlem ve süpergruplarına dağıtıldı)", cyan: "mavi-yeşil algler" };
export const model = new Set(["ecoli", "sace", "arabidopsis-thaliana", "caenorhabditis-elegans", "drosophila-melanogaster", "danio-rerio", "mus-musculus", "bacillus-subtilis", "neurospora-crassa"]);
export const soyuTukenmis = new Set(["trilobita", "tyrannosaurus-rex"]);
export const yanilgi: Record<string, string> = {
  vertebrata: "Omurgasızlar doğal bir grup değildir; yalnız omurgalı olmayan hayvanlara verilen ortak addır.",
  fung: "Mantarlar bitki değildir; hayvan soyuna bitkilerden daha yakındır.",
  aves: "Kuşlar teropod dinozorların içinden çıkar.",
  saur: "Klasik Reptilia kuşları dışarıda bıraktığı için parafiletiktir.",
  sapi: "İnsan şempanzeden türemedi; ikisinin ortak atası vardır.",
  bac: "Bakterilerin çoğu hastalık yapmaz.",
};
