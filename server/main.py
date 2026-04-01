from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import sqlite3, uuid
from pathlib import Path
from datetime import datetime, timedelta

app = FastAPI(title="Tekel Bayi POS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

DB_PATH = Path(__file__).resolve().parent.parent / "db" / "tekel.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def add_log(db, tip, aciklama, detay=""):
    db.execute("INSERT INTO islem_loglari (islem_tipi, aciklama, detay) VALUES (?, ?, ?)", (tip, aciklama, detay))

# === MODELS ===
class LoginRequest(BaseModel):
    pin: str

class ProductCreate(BaseModel):
    ad: str
    barkod: Optional[str] = None
    fiyat: float
    stok_adet: int
    kategori: str = "Genel"
    resim_url: Optional[str] = ""

class ProductUpdate(BaseModel):
    fiyat: float
    stok_adet: int
    kategori: str
    resim_url: Optional[str] = ""

class SaleItem(BaseModel):
    urun_id: int
    adet: int

class SaleCreate(BaseModel):
    items: List[SaleItem]
    odeme_tipi: str = "Nakit"
    musteri_id: Optional[int] = None

class CustomerCreate(BaseModel):
    ad_soyad: str
    telefon: Optional[str] = None

class PaymentCreate(BaseModel):
    tutar: float
    aciklama: Optional[str] = "Tahsilat"

class ExpenseCreate(BaseModel):
    baslik: str
    tutar: float
    kategori: str = "Diger"
    aciklama: Optional[str] = ""

# === AUTH ===
@app.post("/login")
def login(req: LoginRequest):
    if req.pin == "1234":
        return {"success": True, "token": "mock_token_1234"}
    raise HTTPException(status_code=401, detail="Hatali PIN")

# === PRODUCTS ===
@app.get("/products")
def get_products(db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("SELECT * FROM urunler WHERE aktif = 1 ORDER BY kategori, ad ASC")
    return [dict(r) for r in cur.fetchall()]

@app.post("/products")
def create_product(p: ProductCreate, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "INSERT INTO urunler (ad, barkod, fiyat, stok_adet, kategori, resim_url, aktif) VALUES (?, ?, ?, ?, ?, ?, 1)",
        (p.ad, p.barkod, p.fiyat, p.stok_adet, p.kategori, p.resim_url)
    )
    add_log(db, "Stok", f"Yeni urun eklendi: {p.ad}", f"Fiyat: {p.fiyat}, Stok: {p.stok_adet}")
    db.commit()
    return {"message": "Urun eklendi"}

@app.put("/products/{id}")
def update_product(id: int, p: ProductUpdate, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("UPDATE urunler SET fiyat=?, stok_adet=?, kategori=?, resim_url=? WHERE id=?",
                (p.fiyat, p.stok_adet, p.kategori, p.resim_url, id))
    add_log(db, "Stok", f"Urun guncellendi (ID:{id})", f"Yeni fiyat: {p.fiyat}, Stok: {p.stok_adet}")
    db.commit()
    return {"message": "Guncellendi"}

@app.delete("/products/{id}")
def delete_product(id: int, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("UPDATE urunler SET aktif=0 WHERE id=?", (id,))
    add_log(db, "Stok", f"Urun silindi (ID:{id})")
    db.commit()
    return {"message": "Silindi"}

# === SALES ===
@app.post("/sales")
def create_sale(sale: SaleCreate, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    fis_no = f"FIS-{uuid.uuid4().hex[:8].upper()}"
    toplam_fis = 0

    for item in sale.items:
        cur.execute("SELECT stok_adet, fiyat, ad FROM urunler WHERE id=? AND aktif=1", (item.urun_id,))
        product = cur.fetchone()
        if not product:
            raise HTTPException(status_code=404, detail=f"Urun bulunamadi: {item.urun_id}")
        if product["stok_adet"] < item.adet:
            raise HTTPException(status_code=400, detail=f"Stok yetersiz: {product['ad']}")

        tutar = product["fiyat"] * item.adet
        toplam_fis += tutar

        cur.execute("UPDATE urunler SET stok_adet = stok_adet - ? WHERE id=?", (item.adet, item.urun_id))
        cur.execute(
            "INSERT INTO satislar (fis_no, urun_id, adet, birim_fiyat, toplam_tutar, odeme_tipi, musteri_id) VALUES (?,?,?,?,?,?,?)",
            (fis_no, item.urun_id, item.adet, product["fiyat"], tutar, sale.odeme_tipi, sale.musteri_id)
        )

    if sale.odeme_tipi == "Veresiye" and sale.musteri_id:
        cur.execute("UPDATE musteriler SET aktif_borc = aktif_borc + ? WHERE id=?", (toplam_fis, sale.musteri_id))

    add_log(db, "Satis", f"Satis yapildi: {fis_no} ({sale.odeme_tipi})", f"Toplam: {toplam_fis:.2f} TL")
    db.commit()
    return {"message": "Basarili", "fis_no": fis_no, "toplam": toplam_fis}

@app.get("/sales/history")
def sales_history(period: str = "today", db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    today = datetime.now().strftime("%Y-%m-%d")

    if period == "today":
        where = f"date(s.created_at) = '{today}'"
    elif period == "week":
        week_ago = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
        where = f"date(s.created_at) >= '{week_ago}'"
    elif period == "month":
        month_ago = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        where = f"date(s.created_at) >= '{month_ago}'"
    else:
        where = "1=1"

    cur.execute(f"""
        SELECT s.id, s.fis_no, u.ad as urun_adi, s.adet, s.birim_fiyat, s.toplam_tutar,
               s.odeme_tipi, m.ad_soyad as musteri_adi, s.created_at
        FROM satislar s
        JOIN urunler u ON s.urun_id = u.id
        LEFT JOIN musteriler m ON s.musteri_id = m.id
        WHERE {where}
        ORDER BY s.created_at DESC
        LIMIT 500
    """)
    rows = [dict(r) for r in cur.fetchall()]

    cur.execute(f"SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar s WHERE {where}")
    total = cur.fetchone()[0]

    return {"sales": rows, "total": total}

# === CUSTOMERS ===
@app.get("/customers")
def get_customers(db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("SELECT * FROM musteriler ORDER BY ad_soyad ASC")
    return [dict(r) for r in cur.fetchall()]

@app.post("/customers")
def create_customer(c: CustomerCreate, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("INSERT INTO musteriler (ad_soyad, telefon) VALUES (?, ?)", (c.ad_soyad, c.telefon))
    add_log(db, "Musteri", f"Yeni musteri eklendi: {c.ad_soyad}")
    db.commit()
    return {"message": "Musteri eklendi"}

@app.post("/customers/{id}/pay")
def pay_debt(id: int, p: PaymentCreate, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("UPDATE musteriler SET aktif_borc = MAX(aktif_borc - ?, 0) WHERE id=?", (p.tutar, id))
    cur.execute("INSERT INTO tahsilatlar (musteri_id, tutar, aciklama) VALUES (?,?,?)", (id, p.tutar, p.aciklama))
    add_log(db, "Tahsilat", f"Tahsilat alindi (Musteri ID:{id})", f"Tutar: {p.tutar:.2f} TL")
    db.commit()
    return {"message": "Tahsilat eklendi"}

# === EXPENSES ===
@app.get("/expenses")
def get_expenses(period: str = "month", db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    if period == "month":
        start = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    elif period == "week":
        start = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
    else:
        start = "2000-01-01"

    cur.execute("SELECT * FROM giderler WHERE date(created_at) >= ? ORDER BY created_at DESC", (start,))
    rows = [dict(r) for r in cur.fetchall()]
    cur.execute("SELECT COALESCE(SUM(tutar),0) FROM giderler WHERE date(created_at) >= ?", (start,))
    total = cur.fetchone()[0]
    return {"expenses": rows, "total": total}

@app.post("/expenses")
def create_expense(e: ExpenseCreate, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("INSERT INTO giderler (baslik, tutar, kategori, aciklama) VALUES (?,?,?,?)",
                (e.baslik, e.tutar, e.kategori, e.aciklama))
    add_log(db, "Gider", f"Gider eklendi: {e.baslik}", f"Tutar: {e.tutar:.2f} TL | Kategori: {e.kategori}")
    db.commit()
    return {"message": "Gider eklendi"}

# === LOGS ===
@app.get("/logs")
def get_logs(db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("SELECT * FROM islem_loglari ORDER BY created_at DESC LIMIT 200")
    return [dict(r) for r in cur.fetchall()]

# === NOTIFICATIONS ===
@app.get("/notifications")
def get_notifications(db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    notifs = []

    # Kritik stok
    cur.execute("SELECT ad, stok_adet FROM urunler WHERE aktif=1 AND stok_adet < 15 ORDER BY stok_adet ASC")
    for r in cur.fetchall():
        notifs.append({"type": "warning", "title": "Kritik Stok", "message": f"{r['ad']} sadece {r['stok_adet']} adet kaldi!", "time": "Simdi"})

    # Yüksek borç
    cur.execute("SELECT ad_soyad, aktif_borc FROM musteriler WHERE aktif_borc > 500 ORDER BY aktif_borc DESC")
    for r in cur.fetchall():
        notifs.append({"type": "danger", "title": "Yuksek Borc", "message": f"{r['ad_soyad']}: {r['aktif_borc']:.0f} TL borc!", "time": "Simdi"})

    return notifs[:20]

# === DASHBOARD ===
@app.get("/dashboard")
def get_dashboard(db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    today = datetime.now().strftime("%Y-%m-%d")

    cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at)=?", (today,))
    bugun_ciro = cur.fetchone()[0]

    cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at) = date('now','-1 day')")
    dun_ciro = cur.fetchone()[0]
    artis = 0 if dun_ciro == 0 else ((bugun_ciro - dun_ciro) / dun_ciro) * 100

    cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at)=? AND odeme_tipi='Nakit'", (today,))
    nakit = cur.fetchone()[0]
    cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at)=? AND odeme_tipi='Kredi Kart\u0131'", (today,))
    kart = cur.fetchone()[0]

    cur.execute("SELECT COUNT(*) FROM urunler WHERE stok_adet < 10 AND aktif=1")
    kritik = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM urunler WHERE aktif=1")
    toplam_urun = cur.fetchone()[0]
    cur.execute("SELECT COUNT(DISTINCT fis_no) FROM satislar WHERE date(created_at)=?", (today,))
    bugun_islem = cur.fetchone()[0]

    # 30 gün ciro
    cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at) >= date('now','-30 day')")
    aylik_ciro = cur.fetchone()[0]
    cur.execute("SELECT COALESCE(SUM(tutar),0) FROM giderler WHERE date(created_at) >= date('now','-30 day')")
    aylik_gider = cur.fetchone()[0]
    kar = aylik_ciro - aylik_gider

    # Veresiye toplam
    cur.execute("SELECT COALESCE(SUM(aktif_borc),0) FROM musteriler")
    toplam_borc = cur.fetchone()[0]

    # 7 günlük grafik
    chart_data = []
    for i in range(6, -1, -1):
        d = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
        cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at)=?", (d,))
        chart_data.append({"date": d, "ciro": cur.fetchone()[0]})

    # Kategori dağılımı
    cur.execute("SELECT u.kategori, COALESCE(SUM(s.toplam_tutar),0) as val FROM satislar s JOIN urunler u ON s.urun_id=u.id WHERE date(s.created_at) >= date('now','-30 day') GROUP BY u.kategori ORDER BY val DESC")
    pie_data = [{"kategori": r["kategori"], "value": r["val"]} for r in cur.fetchall()]

    # Son 5 satış
    cur.execute("""
        SELECT s.fis_no, u.ad, s.adet, s.toplam_tutar, s.odeme_tipi, s.created_at
        FROM satislar s JOIN urunler u ON s.urun_id=u.id
        ORDER BY s.created_at DESC LIMIT 5
    """)
    son_satislar = [dict(r) for r in cur.fetchall()]

    return {
        "bugunku_ciro": bugun_ciro,
        "ciro_artis": artis,
        "nakit_kasa": nakit,
        "kart_kasa": kart,
        "kritik_stok_sayisi": kritik,
        "toplam_urun": toplam_urun,
        "bugun_islem_sayisi": bugun_islem,
        "aylik_ciro": aylik_ciro,
        "aylik_gider": aylik_gider,
        "kar_zarar": kar,
        "toplam_veresiye": toplam_borc,
        "chart_data": chart_data,
        "pie_data": pie_data or [{"kategori": "Veri Yok", "value": 1}],
        "son_satislar": son_satislar,
    }

# === ASSISTANT ===
@app.get("/assistant_insights")
def assistant_insights(db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    insights = []

    cur.execute("SELECT ad, stok_adet FROM urunler WHERE aktif=1 AND stok_adet < 15 ORDER BY stok_adet ASC LIMIT 3")
    for r in cur.fetchall():
        insights.append({"type": "warning", "text": f"{r['ad']} stogu sadece {r['stok_adet']} adet kaldi. Toptanciyi ara!"})

    today = datetime.now().strftime("%Y-%m-%d")
    cur.execute("SELECT u.ad, SUM(s.adet) as t FROM satislar s JOIN urunler u ON s.urun_id=u.id WHERE date(s.created_at)=? GROUP BY u.id ORDER BY t DESC LIMIT 1", (today,))
    top = cur.fetchone()
    if top:
        insights.append({"type": "success", "text": f"Bugunun yildizi {top['ad']}! Tam {top['t']} adet satildi."})

    cur.execute("SELECT COUNT(*), COALESCE(SUM(aktif_borc),0) FROM musteriler WHERE aktif_borc > 0")
    debt = cur.fetchone()
    if debt and debt[1] > 0:
        insights.append({"type": "info", "text": f"Defterde {debt[0]} musterinin toplam {debt[1]:.0f} TL acik hesabi var."})

    cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at)=?", (today,))
    bugun = cur.fetchone()[0]
    cur.execute("SELECT COALESCE(SUM(toplam_tutar),0) FROM satislar WHERE date(created_at) = date('now','-7 day')")
    gecen_hafta = cur.fetchone()[0]
    if gecen_hafta > 0:
        fark = ((bugun - gecen_hafta) / gecen_hafta) * 100
        if fark > 0:
            insights.append({"type": "success", "text": f"Bugunun cirosu gecen haftanin ayni gunune gore %{fark:.0f} daha yuksek!"})
        else:
            insights.append({"type": "warning", "text": f"Dikkat! Bugun gecen haftaya gore %{abs(fark):.0f} dusuk seyrediyor."})

    return {"insights": insights}
