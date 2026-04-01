-- Tekel Bayi Stok ve Satış Yönetim Sistemi
-- Gelişmiş Şema V4 — Dünya Sınıfı

CREATE TABLE IF NOT EXISTS urunler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ad TEXT NOT NULL,
    barkod TEXT UNIQUE,
    fiyat REAL NOT NULL CHECK (fiyat >= 0),
    stok_adet INTEGER NOT NULL CHECK (stok_adet >= 0),
    kategori TEXT NOT NULL DEFAULT 'Genel',
    resim_url TEXT,
    aktif INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS musteriler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ad_soyad TEXT NOT NULL,
    telefon TEXT,
    aktif_borc REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS satislar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fis_no TEXT,
    urun_id INTEGER NOT NULL,
    adet INTEGER NOT NULL CHECK (adet > 0),
    birim_fiyat REAL NOT NULL CHECK (birim_fiyat >= 0),
    toplam_tutar REAL NOT NULL CHECK (toplam_tutar >= 0),
    odeme_tipi TEXT NOT NULL DEFAULT 'Nakit',
    musteri_id INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (urun_id) REFERENCES urunler(id),
    FOREIGN KEY (musteri_id) REFERENCES musteriler(id)
);

CREATE TABLE IF NOT EXISTS tahsilatlar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    musteri_id INTEGER NOT NULL,
    tutar REAL NOT NULL CHECK (tutar > 0),
    aciklama TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (musteri_id) REFERENCES musteriler(id)
);

CREATE TABLE IF NOT EXISTS giderler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    baslik TEXT NOT NULL,
    tutar REAL NOT NULL CHECK (tutar > 0),
    kategori TEXT NOT NULL DEFAULT 'Diğer',
    aciklama TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS islem_loglari (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    islem_tipi TEXT NOT NULL,
    aciklama TEXT NOT NULL,
    detay TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_satislar_tarih ON satislar(created_at);
CREATE INDEX IF NOT EXISTS idx_satislar_urun ON satislar(urun_id);
CREATE INDEX IF NOT EXISTS idx_satislar_musteri ON satislar(musteri_id);
CREATE INDEX IF NOT EXISTS idx_urunler_barkod ON urunler(barkod);
CREATE INDEX IF NOT EXISTS idx_loglar_tarih ON islem_loglari(created_at);
CREATE INDEX IF NOT EXISTS idx_giderler_tarih ON giderler(created_at);
