import { MethodCardDefinition } from '../types/vault';

export const METHOD_CARDS: MethodCardDefinition[] = [
  {
    id: 'YNT-01',
    number: 1,
    title: 'Argüman Mimarisi',
    shortDesc: 'Öncül, ara mekanizma ve sonuç basamaklarını retorik süsten arındırarak çıplak iskelete indirger.',
    trapWarning: 'Betimleyici özeti argüman sanma; hangi öncül düşerse sonucun çökeceğini saptamadan geçme.',
    controlQuestions: [
      'Metnin sonuç hükmünü taşıyan zorunlu yüklenici sütun (ana öncül) hangisidir?',
      'Yazar korelasyon veya tarihsel eşzamanlılığı nedensel mekanizma gibi mi sunuyor?',
      'Ara halka çıkarıldığında argüman hâlâ ayakta kalabiliyor mu, yoksa sıçrama mı yapıyor?'
    ]
  },
  {
    id: 'YNT-02',
    number: 2,
    title: 'Çelikleştirme (Steelman)',
    shortDesc: 'Karşıt veya incelenen tezi en zayıf karikatürüyle değil, mümkün olan en tutarlı ve güçlü formülasyonuyla yeniden kurar.',
    trapWarning: 'Korkuluk (strawman) devirerek kazanılan kolay zafer analitik körlük üretir.',
    controlQuestions: [
      'Yazarın zayıf bıraktığı bir örneği eleyip tezi en güçlü ampirik zemine çektiğinde iddia hâlâ sarsılıyor mu?',
      'Muhatabın kendisi bu tek cümlelik özeti okusa "evet, tam olarak bunu kastediyorum" der mi?',
      'Eleştirin yazarın dil sürçmesine mi, yoksa argümanın yapısal çekirdeğine mi yöneliyor?'
    ]
  },
  {
    id: 'YNT-03',
    number: 3,
    title: 'Sokratik Çelişki',
    shortDesc: 'Metnin kabul ettiği iki ayrı öncülün aynı anda doğru olamayacağını veya kendi mantıksal uzantısında öz-yıkıma uğradığını gösterir.',
    trapWarning: 'Dışarıdan kendi normatif değerini dayatma; çelişkiyi yazarın kendi kabullerinden türet.',
    controlQuestions: [
      'Yazarın A bölümünde savunduğu ilke uç noktasına taşındığında B bölümündeki politika önerisini imkânsız kılıyor mu?',
      'Metin kendi koyduğu ölçütü rakibine uygularken kendisine muafiyet mi tanıyor?',
      'Aynı kurumsal aktöre hem mutlak özerklik hem de yapısal belirlenim mi atfediliyor?'
    ]
  },
  {
    id: 'YNT-04',
    number: 4,
    title: 'İçkin Eleştiri (Immanent Critique)',
    shortDesc: 'Bir kuramı veya toplumsal biçimi kendi koyduğu içsel ölçütler, vaatler ve rasyonalite iddiaları üzerinden sınar.',
    trapWarning: 'Tarih-dışı ahlaki yargılama yerine biçimin kendi ürettiği içsel tıkanma noktasını yakala.',
    controlQuestions: [
      'İncelenen kurumsal düzen kendi ilan ettiği rasyonaliteyi gerçekleştirirken hangi yapısal engeli bizzat üretiyor?',
      'Metnin vaat ettiği açıklayıcı bütünlük hangi somut vakada kendi kavramlarıyla konuşamaz hâle geliyor?',
      'Normatif iddia ile maddi işleyiş arasındaki yarık arızi mi, yoksa sistemin işleyiş koşulu mu?'
    ]
  },
  {
    id: 'YNT-05',
    number: 5,
    title: 'Soykütüksel Eleştiri',
    shortDesc: 'Doğal, ezeli veya teknik-tarafsız görünen bir kavramın hangi somut tarihsel çatışma ve kurumsal kapatma anında doğduğunu izler.',
    trapWarning: 'Köken yanılgısına (genetic fallacy) düşme: bir kavramın kirli doğuşu onun bugünkü işlevini tek başına çürütmez, işlev dönüşümünü göster.',
    controlQuestions: [
      'Bu "teknik" kategori hangi tarihsel kriz veya sınıf uzlaşması anında siyasi alanı kapatmak için icat edildi?',
      'Kavramın doğal kabul edilmesi hangi alternatif kurumsal olasılıkları görünmez kılıyor?',
      'Başlangıçtaki kurucu şiddet veya dışlama bugünkü rutin prosedürde nasıl kurumsallaşmış?'
    ]
  },
  {
    id: 'YNT-06',
    number: 6,
    title: 'Kavramsal Mühendislik / Ayrıştırma',
    shortDesc: 'Tek bir torba kavramın içine sıkıştırılmış farklı mekanizmaları keskin analitik alt-kategorilere ayırır.',
    trapWarning: 'Sözlük tanımı kavgası yapma; yalnızca farklı nedensel sonuçlar doğuran ayrımları kes.',
    controlQuestions: [
      'Yazarın tek bir kavramla ("devlet", "popülizm", "piyasa") örttüğü olgu aslında birbiriyle çatışan kaç ayrı mekanizma içeriyor?',
      'Bu torba kavram ikiye ayrıldığında hangi görünürdeki paradoks kendiliğinden çözülüyor?',
      'Yeni ayrım somut olarak farklı bir ampirik öngörü üretiyor mu?'
    ]
  },
  {
    id: 'YNT-07',
    number: 7,
    title: 'Düşünce Deneyi / Karşı-Olgusal Sınama',
    shortDesc: 'İddia edilen temel değişken sabit tutulup veya çıkarılıp karşı-olgusal (counterfactual) senaryo kurularak nedensel ağırlığı tartar.',
    trapWarning: 'Tarihsel bağlamdan kopuk fantastik varsayım kurma; ceteris paribus koşulunu kurumsal gerçekliğe bağlı tut.',
    controlQuestions: [
      'Yazarın başat sebep ilan ettiği X faktörü olmasaydı, kurumsal teşvik yapısı yine de aynı sonucu üretir miydi?',
      'Benzer başlangıç koşullarına sahip ama farklı sonuç üretmiş karşılaştırmalı bir tarihsel ikiz vaka var mı?',
      'Mekanizma tersine çevrildiğinde sonuç simetrik olarak geri sarılabilir mi, yoksa mandal etkisi (ratchet effect) mi var?'
    ]
  },
  {
    id: 'YNT-08',
    number: 8,
    title: 'Paradigma Değişimi / Analiz Birimi Kaydırma',
    shortDesc: 'Bireysel niyet veya ulusal ölçekte kilitlenen tartışmayı analiz birimini (dünya-sistemi, firma bilançosu, yeniden-üretim hanesi) kaydırarak çözer.',
    trapWarning: 'Mikro-temelleri tamamen buharlaştıran kaba bütüncüllüğe savrulma; ölçekler arası aktarım kayışını göster.',
    controlQuestions: [
      'Ulus-devlet ölçeğinde "anomali" gibi görünen olgu, küresel değer zinciri veya sermaye akımı ölçeğinde rasyonel bir işbölümü mü?',
      'Bireysel psikolojiyle açıklanan davranış aslında hangi kurumsal bilanço kısıtının zorunlu çıktısı?',
      'Analiz birimini değiştirdiğimizde kimin maliyeti kimin rantı olarak yeniden görünüyor?'
    ]
  },
  {
    id: 'YNT-09',
    number: 9,
    title: 'Konjonktür ve Maddi Konum Analizi',
    shortDesc: 'Soyut eğilim yasalarını belirli bir tarihsel konjonktürdeki güç dengesi, kurumsal seçicilik ve sınıf fraksiyonları üzerinden somutlar.',
    trapWarning: 'Her krizden otomatik devrim veya çöküş türeten ekonomist determinizmden kaçın.',
    controlQuestions: [
      'Bu kuramsal müdahale hangi somut politik yenilgi veya kurumsal tıkanma konjonktürüne yanıt olarak yazıldı?',
      'Sermayenin veya emek gücünün hangi spesifik fraksiyonu bu düzenlemeden rant devşiriyor, hangisi tasfiye ediliyor?',
      'Yapısal kriz ile siyasi temsil krizi arasındaki zaman uyumsuzluğunu (asenkroni) hangi kurumsal tampon yönetiyor?'
    ]
  },
  {
    id: 'YNT-10',
    number: 10,
    title: 'Özgünlük ve Açıklayıcı Kazanç Denetimi',
    shortDesc: 'Yeni jargonun ardında gerçekten önceki kuramların açıklayamadığı ek bir ampirik/nedensel kazanç olup olmadığını denetler.',
    trapWarning: 'Yeni terminolojiyi yeni açıklama sanma; Ockham usturasını kurumsal mekanizmaya uygula.',
    controlQuestions: [
      'Yazarın icat ettiği yeni kavram silinip klasik politik iktisat terimleri yazıldığında herhangi bir açıklayıcı güç kayboluyor mu?',
      'Bu metin mevcut literatürün açıklayamadığı hangi somut bilmeceyi daha az varsayımla çözüyor?',
      'Kuram geçmişi geriye dönük yeniden adlandırmakla mı yetiniyor, yoksa sınanabilir öngörü riski alıyor mu?'
    ]
  }
];
