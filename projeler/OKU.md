# Proje ekleme

Projeler `projeler.json` dosyasından okunur. Liste boşken sitede "Projeler yakında burada." yazar.

Her proje için görselleri `projeler/<kod>/` klasörüne koyun ve listeye şu alanlarla bir kayıt ekleyin:

| Alan | Açıklama |
| --- | --- |
| `kod` | Adreste görünen kısa ad: küçük harf, Türkçe karakter ve boşluk yok |
| `ad` | Proje adı |
| `kategori` | `Konut`, `Ticari` veya `Konsept` |
| `yer`, `yil` | İsteğe bağlı, metin |
| `kapak` | Görsel: `dosya`, `aciklama`, `en`, `boy` |
| `metin` | Paragraf listesi |
| `galeri` | Görsel listesi, `kapak` ile aynı alanlar |

Müşteri adı yazılmaz.
