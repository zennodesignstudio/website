# Projeler

Projeler `projeler.js` dosyasından okunur. Sitede listedeki sırayla görünür.

Yeni proje için görselleri `projeler/<kod>/` klasörüne koyun ve listeye şu alanlarla bir kayıt ekleyin:

| Alan | Açıklama |
| --- | --- |
| `kod` | Adreste görünen kısa ad: küçük harf, Türkçe karakter ve boşluk yok |
| `ad` | Proje adı |
| `altbaslik` | Örnek: `İç Mekân Tasarımı` |
| `kategori` | `Konut`, `Ticari` veya `Konsept` |
| `yer`, `yil` | Konum ve yıl. Boş kalırsa sitede görünmez |
| `metin` | Paragraf listesi. İlk paragraf büyük yazılır |
| `galeri` | Görsel listesi. İlk görsel kapaktır |
| `animasyon` | İsteğe bağlı. `sira` (Animasyonlar bölümündeki yeri), `dosya` (1080 piksel H.264 MP4), `kucuk` (telefon için 720 piksel), `kapak`, `en`, `boy`, `aciklama`, `aciklamaEn` |
| `tur` | İsteğe bağlı 360 tur. `kapak`, `aciklama`, `aciklamaEn` ve iki `noktalar` kaydı: `ad`, `adEn`, `dosya` (5000x2500 eş dikdörtgen görsel), `kucuk` (4096x2048), `yon` (görselin ortasının baktığı yön, derece), `bakis` (açılıştaki yön ve eğim), `gecis` (diğer noktanın yönü ve eğimi) |
| `en` | İngilizce sayfa için `altbaslik`, `metin` ve `gorseller` (görsel açıklamaları, `galeri` ile aynı sırada). Yoksa Türkçesi görünür |

Her görselde `dosya` (uzun kenarı 1800 piksel), `kucuk` (900 piksel), `aciklama`, `en` ve `boy` bulunur.

Müşteri adı yazılmaz.
