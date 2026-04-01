# Tekel Bayi ve Kasa Yönetim Sistemi (POS) 🛒

![Proje Durumu](https://img.shields.io/badge/Proje_Durumu-Geliştirme_Aşamasında-orange?style=flat-square)
![Sürüm](https://img.shields.io/badge/Sürüm-v1.0.0--beta-blue?style=flat-square)
![Dil](https://img.shields.io/badge/Dil-TypeScript_%7C_Python-yellow?style=flat-square)

Tekel Bayi ve Kasa Yönetim Sistemi, perakende satış noktalarının (özellikle tekel bayileri, büfe ve mini marketler) günlük satış, stok takibi, veresiye yönetimi ve finansal analiz ihtiyaçlarını karşılamak üzere geliştirilmiş, modern web teknolojileri tabanlı bir POS (Point of Sale) otomasyonudur. 

Proje, güncel UI/UX pratiklerini (Glassmorphism, karanlık tema, animasyonlar) barındıran zengin bir ön yüze ve yüksek performanslı asenkron bir arka uca (FastAPI) sahiptir.


## 🎯 Proje Amacı ve Kapsamı
Bu projenin temel amacı, karmaşık, eski nesil ve yavaş çalışan masaüstü stok programlarının yerini alacak; internet tarayıcısı (Chrome, Safari vb.) üzerinden tablet, telefon veya bilgisayardan erişilebilen **Platform Bağımsız, Hızlı ve Modern** bir otomasyon yaratmaktır.

### Temel Özellikler
- 💳 **Hızlı Satış Ekranı:** Barkod veya dokunmatik ekran uyumlu kategorik (Sigara, Bira, Atıştırmalık vs.) hızlı ürün seçimi.
- 📦 **Stok & Envanter Yönetimi:** Ürün ekleme, stok güncelleme, kritik stok uyarıları sağlama.
- 📓 **Veresiye / Müşteri Takibi:** Müşteri bazlı açık hesap limit takibi, borç tahsilatı ve hesap özeti (PDF/Excel dışa aktarım potansiyeli).
- 📊 **Finans ve Gider Yönetimi:** Kira, fatura, personel vb. günlük/Aylık giderlerin takibi ve net kar analizi.
- 🤖 **Akıllı Yapay Zeka Asistanı:** Sistemdeki verileri analiz eden, logları okuyan, sohbet arayüzü ile ciro tahmini ve asistanlık yapan entegre AI modülü.
- 🔒 **Güvenlik ve Loglama:** Kasiyer PIN girişi ile yetkilendirme (Örn: 1234), kritik işlemlerin (satış silme, hesap sıfırlama) veritabanı seviyesinde loglanması.


---

## 📸 Ekran Görüntüleri ve Arayüz Tasarımı

Sistem arayüzü, göz yormayan *Dark Mode* destekli ve uzun kasiyer mesailerine uygun şekilde tasarlanmıştır.

### Ana Satış Ekranı (POS)
Menüler arası hızlı geçiş, gerçek ürün fotoğraflarının otomatik yüklenmesi.

![Ana Ekran](docs/images/pos_main.png)

### Kategorisel Ürün Listeleme
Ürünler akıllı olarak Sigara, Alkolsüz, Atıştırmalık vb. şeklinde sekmelere ayrılmıştır.

| **Sigara Kategorisi** | **Alkolsüz İçecekler** |
|:---:|:---:|
| <img src="docs/images/pos_sigara.png" width="400" /> | <img src="docs/images/pos_alkolsuz.png" width="400" /> |

| **Bira / Alkol Grubu** | **Atıştırmalık ve Cipsler** |
|:---:|:---:|
| <img src="docs/images/pos_bira.png" width="400" /> | <img src="docs/images/pos_atistirmalik.png" width="400" /> |

---

## 🛠️ Kullanılan Teknolojiler ve Mimari Dökümü

Bu proje "Client-Server" (İstemci-Sunucu) mimarisi ile inşa edilmiştir.

### Frontend (Ara Yüz / İstemci)
*   **React.js (Vite):** Yüksek performanslı render bileşenleri ve hızlı derleme (Hot Module Replacement) mimarisi.
*   **TypeScript:** Statik tip güvenliği sayesinde sıfır hata toleransı.
*   **Tailwind CSS:** Hızlı, ölçeklenebilir ve responsive (mobil uyumlu) utility-first tasarım çerçevesi. Farklı ekran boyutlarına kusursuz adaptasyon sağlar.
*   **Framer Motion:** Tıklama, geçiş ve bildirimlerin fluid (akıcı) animasyonlarını yöneten fizik tabanlı animasyon kütüphanesi.
*   **Lucide React:** Modern ve temiz vektörel ikon seti.

### Backend (Arka Plan / Sunucu)
*   **Python (FastAPI):** Çok yüksek hızlı ve asenkron yeteneklere sahip, modern web framework. RESTful API isteklerini milisaniyeler içinde cevaplar.
*   **SQLite:** Herhangi bir ekstra sunucu kurumuna ihtiyaç duymayan, hafif, dosya tabanlı ve güvenilir yerel SQL veritabanı.
*   **SQLAlchemy / Pydantic:** Veritabanı ile Python objeleri arasındaki köprüyü (ORM) sağlayan, veri doğrulama altyapısı.


---

## 📝 VİZE RAPORU: 1 - 5. Hafta Geliştirme Özeti (SPRINT PROGRESS)

Bu bölüm, dönem vizeleri referans alınarak 1. haftadan vizelere (5. hafta) kadar olan süreçte akademik proje geliştirmesinde yapılan mühendislik, tasarım ve kodlama adımlarını belgelemektedir.

### 1. Hafta: Gereksinim Analizi ve Mimari Tasarım
*   **Durum:** Sorunun tespiti ve kullanılacak teknoloji yığınına karar verilmesi.
*   **Yapılanlar:** 
    * Piyasada varolan Tekel ve Büfe otomasyonlarının (eski Delphi veya C# tabanlı sistemler) eksikleri analiz edildi (Arayüz kötülüğü, bulut/mobil entegrasyonu zorluğu).
    * Yeni projenin React + FastAPI mimarisiyle modern bir Web Uygulaması olarak planlanmasına karar verildi. Sistemin **Veritabanı Şeması (ER Diyagramı konsepti)** çizildi (Ürünler tablosu, Satışlar, Veresiye, Loglar, Giderler).
    * Temel proje dizinleri (`/tekel-bayi-ui` ve `/server`) ayağa kaldırıldı.

### 2. Hafta: Veritabanı ve Backend API Geliştirmesi
*   **Durum:** İş mantığını yönetecek API endpointlerinin ve tablolaların oluşturulması.
*   **Yapılanlar:**
    * `db/schema.sql` tasarlanıp inşa edildi. Barkod yapısı, ürün adı, fiyat, maliyet, kategori gibi veri tiplemeleri ayarlandı.
    * `main.py` üzerinden FastAPI başlatıldı ve CORS ayarları yapılarak Frontend'in erişimine açıldı.
    * `GET /api/products` ve `POST /api/sales` gibi kritik REST API rotaları yazılarak, postman/swagger üzerinden test edildi. 
    * Dummy (Örnek) 50 adet barkod ve ürün (Efes, sigara türleri vb.) veritabanına `init_db.py` scriptiyle eklendi.

### 3. Hafta: Frontend Bileşenlerinin (UI) Oluşturulması ve Yönlendirme
*   **Durum:** Görsel iskeletin ve etkileşimin kodlanması.
*   **Yapılanlar:**
    * Vite ile TypeScript + React projesi kuruldu. Sayfa yönlendirmeleri için layout (Sidebar ve TopBar) oluşturuldu.
    * **POS Ekranı (Satis.tsx):** Sepete ürün ekleme, sepeti temizleme, adet artırma ve tahsilat adımlarının UI katmanı kodlandı.
    * **State Management (Durum Yönetimi):** Satış sepetindeki (Cart) ürünlerin tutulduğu ve anlık genel toplam hesaplaması yapan Hook'lar (`useState`, `useEffect`) implement edildi.

### 4. Hafta: Akıllı Loglama, Veresiye Sitemi ve PIN Güvenliği
*   **Durum:** İşletme modüllerinin ve güvenliğin prototiplenmesi.
*   **Yapılanlar:**
    * Kasiyer onayı isteyen işlemler (Silme işlemi vs.) için bir PIN doğrulama modalı (Z-Raporu/Güvenlik Modülü ekranı) entegre edildi.
    * Müşteri borç takibini sağlayan `Veresiye.tsx` ve borç kapama logiği yazıldı. Her ödeme silindiğinde veya eklendiğinde **Loglar** tablosuna tarih damgasıyla yazılması zorunlu kılındı (Denetim izi / Audit Trail).
    * `NotificationCenter` (Bildirim Merkezi) bileşeni yazılarak kullanıcının her başarılı barkod okumasında, veya hata durumlarında anında görsel bildirim alması sağlandı.

### 5. Hafta (Vize Öncesi Son Sprint): Gerçek Veri Entagrasyonu & Otomatik Resim Sistemi
*   **Durum:** Prototipin gerçeğe dönüştürülmesi ve vizeler için mükemmelleştirilmesi.
*   **Yapılanlar:**
    * Veritabanındaki "test" ürün fotoğrafları problemi çözüldü. Piyasada satılan 50 farklı gerçek ürün (Sigaralar, İçecekler, Bira markaları) için **Wikimedia Commons, DuckDuckGo API ve Unsplash** gibi açık veri kaynaklarından ürün listesine uygun scriptler yazılarak (`download_final.py`, `download_unsplash.py`), gerçek fotoğraflar çekildi ve yerel `/public/images/products/` havuzuna haritalandı.
    * Eğer bir sisteme dışarıdan resimsiz bir ürün girilirse diye; ürünün adını Hash algoritmasından geçirerek kendisine ait renk gradyanını üreten Akıllı Fallback Resmi üreten bir sistem kodlanarak Arayüz Hataları sıfırlandı. 

---

## 🚀 Kurulum ve Çalıştırma

Projeyi yerel makinede çalıştırmak için bilgisayarda `Node.js` (Frontend için) ve `Python` (Backend için) kurulu olmalıdır.

**1. Sunucuyu (Backend) Başlatmak:**
```bash
# Proje ana dizininde:
cd server
pip install fastapi uvicorn sqlite3
python main.py
# Sunucu 127.0.0.1:8000 portunda dinlemeye başlar.
```

**2. Arayüzü (Frontend) Başlatmak:**
```bash
# Başka bir terminalde:
cd tekel-bayi-ui
npm install
npm run dev
# React arayüzü localhost:5173 portunda çalışmaya başlar.
```

*Sisteme dahil olan kolay kurulum batch dosyası `baslat.bat` çift tıklanarak da iki servis aynı anda başlatılabilir.*

---
**Geliştirici:** Mustafa (Akmustafa703@gmail.com) | **Danışman:** [TBD]
Mühendislik projesi olarak eğitim amaçlı açık kaynak kodlu inşa edilmiştir.
