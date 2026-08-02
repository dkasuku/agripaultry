from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from datetime import datetime, timezone
import uuid as uuid_lib
import json
import os

load_dotenv()

app = Flask(__name__)
CORS(app)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "postgresql://localhost:5432/dopeduka")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
# Managed Postgres drops idle connections, which otherwise surface as a 500 on
# the first request after a quiet spell. Test the connection before handing it
# out, and retire it well before the provider does.
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
    "pool_pre_ping": True,
    "pool_recycle": 280,
}
db = SQLAlchemy(app)


# ── Models ───────────────────────────────────────────────────────────────────

product_category = db.Table(
    "product_category",
    db.Column("product_id", db.String(36), db.ForeignKey("product.id"), primary_key=True),
    db.Column("category_id", db.String(36), db.ForeignKey("category.id"), primary_key=True),
)


class Category(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    name = db.Column(db.String(120), nullable=False, unique=True)
    slug = db.Column(db.String(140), nullable=False, unique=True)
    description = db.Column(db.Text, nullable=True)
    image_url = db.Column(db.String(500), nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "description": self.description,
            "image_url": self.image_url,
            "is_active": self.is_active,
        }


class Product(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    slug = db.Column(db.String(220), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Float, nullable=False, default=0)
    sales_price = db.Column(db.Float, nullable=True)
    currency = db.Column(db.String(10), default="KES")
    sku = db.Column(db.String(100), nullable=True)
    barcode = db.Column(db.String(100), nullable=True)
    images = db.Column(db.Text, nullable=True)  # JSON array as string
    status = db.Column(db.String(20), default="active")  # active, draft, inactive
    stock = db.Column(db.Integer, default=0)
    low_stock_threshold = db.Column(db.Integer, default=5)
    # "sale" for stock that is ready today, "rental" for pre-ordered batches.
    product_type = db.Column(db.String(20), default="sale")
    rental_terms = db.Column(db.Text, nullable=True)
    # Which channels the product appears in. Hidden from both = shop record only.
    visible_on_site = db.Column(db.Boolean, default=True)
    visible_in_pos = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
    categories = db.relationship("Category", secondary=product_category, backref="products")

    def to_dict(self):
        import json

        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "description": self.description,
            "price": self.price,
            "sales_price": self.sales_price,
            "currency": self.currency,
            "sku": self.sku,
            "barcode": self.barcode,
            "images": json.loads(self.images) if self.images else [],
            "status": self.status,
            "stock": self.stock,
            "low_stock_threshold": self.low_stock_threshold,
            "product_type": self.product_type or "sale",
            "rental_terms": self.rental_terms,
            "visible_on_site": True if self.visible_on_site is None else self.visible_on_site,
            "visible_in_pos": True if self.visible_in_pos is None else self.visible_in_pos,
            "categories": [c.name for c in self.categories],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Sale(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    receipt_no = db.Column(db.String(50), unique=True, nullable=False)
    total = db.Column(db.Float, nullable=False, default=0)
    subtotal = db.Column(db.Float, nullable=False, default=0)
    tax = db.Column(db.Float, default=0)
    discount = db.Column(db.Float, default=0)
    delivery_fee = db.Column(db.Float, default=0)
    fulfilment = db.Column(db.String(20), default="pickup")
    delivery_address = db.Column(db.String(500), nullable=True)
    payment_method = db.Column(db.String(30), default="cash")
    customer_name = db.Column(db.String(200), nullable=True)
    customer_phone = db.Column(db.String(50), nullable=True)
    status = db.Column(db.String(20), default="completed")
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    items = db.relationship("SaleItem", backref="sale", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "receipt_no": self.receipt_no,
            "total": self.total,
            "subtotal": self.subtotal,
            "tax": self.tax,
            "discount": self.discount,
            "delivery_fee": self.delivery_fee or 0,
            "fulfilment": self.fulfilment or "pickup",
            "delivery_address": self.delivery_address,
            "payment_method": self.payment_method,
            "customer_name": self.customer_name,
            "customer_phone": self.customer_phone,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "items": [item.to_dict() for item in self.items],
        }


class SaleItem(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    sale_id = db.Column(db.String(36), db.ForeignKey("sale.id"), nullable=False)
    product_id = db.Column(db.String(36), db.ForeignKey("product.id"), nullable=True)
    product_name = db.Column(db.String(200), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price = db.Column(db.Float, nullable=False, default=0)
    total = db.Column(db.Float, nullable=False, default=0)

    def to_dict(self):
        return {
            "id": self.id,
            "product_id": self.product_id,
            "product_name": self.product_name,
            "quantity": self.quantity,
            "unit_price": self.unit_price,
            "total": self.total,
        }


class StockMovement(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    product_id = db.Column(db.String(36), db.ForeignKey("product.id"), nullable=False)
    type = db.Column(db.String(20), nullable=False)  # restock, sale, adjustment, removal
    quantity = db.Column(db.Integer, nullable=False)
    reason = db.Column(db.String(300), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "product_id": self.product_id,
            "type": self.type,
            "quantity": self.quantity,
            "reason": self.reason,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


# Ordered stages a delivery moves through. "cancelled" is terminal but off-track.
DELIVERY_STAGES = ["received", "confirmed", "packed", "out_for_delivery", "delivered"]
DELIVERY_STATUSES = DELIVERY_STAGES + ["cancelled"]


class Delivery(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    order_ref = db.Column(db.String(50), unique=True, nullable=False, index=True)
    receipt_no = db.Column(db.String(50), nullable=True)
    customer_name = db.Column(db.String(200), nullable=True)
    customer_phone = db.Column(db.String(50), nullable=True, index=True)
    customer_email = db.Column(db.String(200), nullable=True)
    address = db.Column(db.String(500), nullable=True)
    city = db.Column(db.String(120), nullable=True)
    notes = db.Column(db.Text, nullable=True)
    lat = db.Column(db.Float, nullable=True)
    lng = db.Column(db.Float, nullable=True)
    distance_km = db.Column(db.Float, nullable=True)
    fulfilment = db.Column(db.String(20), default="delivery")  # delivery, pickup
    delivery_fee = db.Column(db.Float, default=0)
    subtotal = db.Column(db.Float, default=0)
    total = db.Column(db.Float, default=0)
    items_json = db.Column(db.Text, nullable=True)  # JSON array as string
    payment_method = db.Column(db.String(30), nullable=True)
    payment_status = db.Column(db.String(60), nullable=True)
    status = db.Column(db.String(30), default="received", index=True)
    rider_name = db.Column(db.String(120), nullable=True)
    rider_phone = db.Column(db.String(50), nullable=True)
    eta = db.Column(db.String(120), nullable=True)
    events_json = db.Column(db.Text, nullable=True)  # JSON array of {status, note, at}
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def events(self):
        try:
            return json.loads(self.events_json) if self.events_json else []
        except (ValueError, TypeError):
            return []

    def add_event(self, status, note=None):
        history = self.events()
        history.append(
            {
                "status": status,
                "note": note,
                "at": datetime.now(timezone.utc).isoformat(),
            }
        )
        self.events_json = json.dumps(history)

    def items(self):
        try:
            return json.loads(self.items_json) if self.items_json else []
        except (ValueError, TypeError):
            return []

    def to_dict(self, public=False):
        """`public` trims the payload down to what the shopper needs on /track."""
        data = {
            "order_ref": self.order_ref,
            "status": self.status,
            "fulfilment": self.fulfilment,
            "customer_name": self.customer_name,
            "address": self.address,
            "city": self.city,
            "distance_km": self.distance_km,
            "delivery_fee": self.delivery_fee,
            "subtotal": self.subtotal,
            "total": self.total,
            "items": self.items(),
            "payment_method": self.payment_method,
            "payment_status": self.payment_status,
            "rider_name": self.rider_name,
            "rider_phone": self.rider_phone,
            "eta": self.eta,
            "events": self.events(),
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
        if not public:
            data.update(
                {
                    "id": self.id,
                    "receipt_no": self.receipt_no,
                    "customer_phone": self.customer_phone,
                    "customer_email": self.customer_email,
                    "notes": self.notes,
                    "lat": self.lat,
                    "lng": self.lng,
                }
            )
        return data


# ── Helpers ──────────────────────────────────────────────────────────────────

def gen_id():
    return str(uuid_lib.uuid4())


def slugify(text):
    return text.lower().strip().replace(" ", "-").replace("/", "-")


def get_or_create_category(name):
    cat = Category.query.filter_by(name=name).first()
    if cat:
        return cat
    cat = Category(id=gen_id(), name=name, slug=slugify(name))
    db.session.add(cat)
    db.session.commit()
    return cat


# ── Category routes ──────────────────────────────────────────────────────────

@app.get("/api/categories")
def list_categories():
    cats = Category.query.filter_by(is_active=True).all()
    return jsonify([c.to_dict() for c in cats])


@app.post("/api/categories")
def create_category():
    data = request.get_json(force=True)
    cat = Category(
        id=gen_id(),
        name=data["name"],
        slug=slugify(data.get("slug", data["name"])),
        description=data.get("description"),
        image_url=data.get("image_url"),
    )
    db.session.add(cat)
    db.session.commit()
    return jsonify(cat.to_dict()), 201


@app.put("/api/categories/<cat_id>")
def update_category(cat_id):
    cat = Category.query.get_or_404(cat_id)
    data = request.get_json(force=True)
    cat.name = data.get("name", cat.name)
    cat.slug = slugify(data.get("slug", cat.slug))
    cat.description = data.get("description", cat.description)
    cat.image_url = data.get("image_url", cat.image_url)
    cat.is_active = data.get("is_active", cat.is_active)
    db.session.commit()
    return jsonify(cat.to_dict())


@app.delete("/api/categories/<cat_id>")
def delete_category(cat_id):
    cat = Category.query.get_or_404(cat_id)
    cat.is_active = False
    db.session.commit()
    return jsonify({"ok": True})


# ── Product routes ───────────────────────────────────────────────────────────

@app.get("/api/products")
def list_products():
    query = Product.query
    status = request.args.get("status")
    search = request.args.get("search")
    category = request.args.get("category")
    if status and status != "all":
        query = query.filter_by(status=status)
    if search:
        query = query.filter(Product.name.ilike(f"%{search}%"))
    if category and category != "all":
        query = query.join(Product.categories).filter(Category.slug == slugify(category))

    # channel=site / channel=pos hides anything the shop has switched off for
    # that surface. Admin omits it and sees everything.
    channel = request.args.get("channel")
    if channel == "site":
        query = query.filter(Product.visible_on_site.isnot(False))
    elif channel == "pos":
        query = query.filter(Product.visible_in_pos.isnot(False))

    product_type = request.args.get("product_type")
    if product_type and product_type != "all":
        if product_type == "sale":
            query = query.filter(db.or_(Product.product_type == "sale", Product.product_type.is_(None)))
        else:
            query = query.filter(Product.product_type == product_type)

    products = query.order_by(Product.created_at.desc()).all()
    return jsonify([p.to_dict() for p in products])


@app.get("/api/products/<product_id>")
def get_product(product_id):
    product = Product.query.get_or_404(product_id)
    return jsonify(product.to_dict())


@app.post("/api/products")
def create_product():
    data = request.get_json(force=True)
    import json

    product = Product(
        id=gen_id(),
        name=data["name"],
        slug=slugify(data["name"]),
        description=data.get("description"),
        price=float(data.get("price", 0)),
        sales_price=float(data["sales_price"]) if data.get("sales_price") else None,
        currency=data.get("currency", "KES"),
        sku=data.get("sku"),
        barcode=data.get("barcode"),
        images=json.dumps(data.get("images", [])),
        status=data.get("status", "active"),
        stock=int(data.get("stock", 0)),
        low_stock_threshold=int(data.get("low_stock_threshold", 5)),
        product_type=data.get("product_type", "sale"),
        rental_terms=data.get("rental_terms"),
        visible_on_site=bool(data.get("visible_on_site", True)),
        visible_in_pos=bool(data.get("visible_in_pos", True)),
    )
    for cat_name in data.get("categories", []):
        product.categories.append(get_or_create_category(cat_name))
    db.session.add(product)
    db.session.commit()
    return jsonify(product.to_dict()), 201


@app.put("/api/products/<product_id>")
def update_product(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json(force=True)
    import json

    product.name = data.get("name", product.name)
    product.slug = slugify(data.get("slug", product.slug))
    product.description = data.get("description", product.description)
    product.price = float(data.get("price", product.price))
    product.sales_price = float(data["sales_price"]) if data.get("sales_price") else None
    product.currency = data.get("currency", product.currency)
    product.sku = data.get("sku", product.sku)
    product.barcode = data.get("barcode", product.barcode)
    product.images = json.dumps(data.get("images", []))
    product.status = data.get("status", product.status)
    product.stock = int(data.get("stock", product.stock))
    product.low_stock_threshold = int(data.get("low_stock_threshold", product.low_stock_threshold))
    product.product_type = data.get("product_type", product.product_type)
    product.rental_terms = data.get("rental_terms", product.rental_terms)
    if "visible_on_site" in data:
        product.visible_on_site = bool(data["visible_on_site"])
    if "visible_in_pos" in data:
        product.visible_in_pos = bool(data["visible_in_pos"])
    if "categories" in data:
        product.categories = []
        for cat_name in data["categories"]:
            product.categories.append(get_or_create_category(cat_name))
    db.session.commit()
    return jsonify(product.to_dict())


@app.delete("/api/products/<product_id>")
def delete_product(product_id):
    product = Product.query.get_or_404(product_id)
    db.session.delete(product)
    db.session.commit()
    return jsonify({"ok": True})


# ── Inventory / Stock routes ─────────────────────────────────────────────────

@app.get("/api/inventory")
def list_inventory():
    products = Product.query.order_by(Product.name).all()
    result = []
    for p in products:
        result.append({
            "id": p.id,
            "name": p.name,
            "sku": p.sku,
            "stock": p.stock,
            "low_stock_threshold": p.low_stock_threshold,
            "status": p.status,
            "is_low": p.stock <= p.low_stock_threshold,
            "price": p.price,
            "sales_price": p.sales_price,
        })
    return jsonify(result)


@app.post("/api/inventory/restock/<product_id>")
def restock_product(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json(force=True)
    qty = int(data.get("quantity", 0))
    reason = data.get("reason", "Manual restock")
    product.stock += qty
    movement = StockMovement(
        id=gen_id(),
        product_id=product.id,
        type="restock",
        quantity=qty,
        reason=reason,
    )
    db.session.add(movement)
    db.session.commit()
    return jsonify(product.to_dict())


@app.post("/api/inventory/adjust/<product_id>")
def adjust_stock(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json(force=True)
    new_stock = int(data.get("stock", product.stock))
    reason = data.get("reason", "Stock adjustment")
    diff = new_stock - product.stock
    product.stock = new_stock
    movement = StockMovement(
        id=gen_id(),
        product_id=product.id,
        type="adjustment",
        quantity=diff,
        reason=reason,
    )
    db.session.add(movement)
    db.session.commit()
    return jsonify(product.to_dict())


@app.get("/api/inventory/movements/<product_id>")
def stock_movements(product_id):
    movements = (
        StockMovement.query
        .filter_by(product_id=product_id)
        .order_by(StockMovement.created_at.desc())
        .limit(50)
        .all()
    )
    return jsonify([m.to_dict() for m in movements])


# ── POS / Sales routes ───────────────────────────────────────────────────────

@app.post("/api/sales")
def create_sale():
    data = request.get_json(force=True)
    items = data.get("items", [])
    if not items:
        return jsonify({"error": "No items in sale"}), 400

    subtotal = 0.0
    sale_items = []
    for item in items:
        product = Product.query.get(item.get("product_id"))
        if not product:
            return jsonify({"error": f"Product not found: {item.get('product_id')}"}), 404
        qty = int(item.get("quantity", 1))
        unit_price = float(item.get("unit_price", product.sales_price or product.price))
        line_total = unit_price * qty
        subtotal += line_total
        si = SaleItem(
            id=gen_id(),
            product_id=product.id,
            product_name=product.name,
            quantity=qty,
            unit_price=unit_price,
            total=line_total,
        )
        sale_items.append(si)
        product.stock -= qty
        movement = StockMovement(
            id=gen_id(),
            product_id=product.id,
            type="sale",
            quantity=-qty,
            reason=f"Sale receipt",
        )
        db.session.add(movement)

    tax = float(data.get("tax", 0))
    discount = float(data.get("discount", 0))
    delivery_fee = float(data.get("delivery_fee", 0) or 0)
    total = subtotal + tax + delivery_fee - discount
    receipt_no = f"R{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}"

    sale = Sale(
        id=gen_id(),
        receipt_no=receipt_no,
        total=total,
        subtotal=subtotal,
        tax=tax,
        discount=discount,
        delivery_fee=delivery_fee,
        fulfilment=data.get("fulfilment", "pickup"),
        delivery_address=data.get("delivery_address"),
        payment_method=data.get("payment_method", "cash"),
        customer_name=data.get("customer_name"),
        customer_phone=data.get("customer_phone"),
    )
    sale.items = sale_items
    db.session.add(sale)
    db.session.commit()
    return jsonify(sale.to_dict()), 201


@app.get("/api/sales")
def list_sales():
    sales = Sale.query.order_by(Sale.created_at.desc()).limit(100).all()
    return jsonify([s.to_dict() for s in sales])


@app.get("/api/sales/<sale_id>")
def get_sale(sale_id):
    sale = Sale.query.get_or_404(sale_id)
    return jsonify(sale.to_dict())


# ── Image uploads (Backblaze B2, S3-compatible) ──────────────────────────────

# Widest edge we keep. Bigger than any storefront slot, small enough to stay light.
MAX_IMAGE_EDGE = 1400
MAX_UPLOAD_BYTES = 10 * 1024 * 1024


def b2_settings():
    return {
        "key_id": os.environ.get("B2_KEY_ID"),
        "app_key": os.environ.get("B2_APPLICATION_KEY"),
        "bucket": os.environ.get("B2_BUCKET"),
        "endpoint": os.environ.get("B2_ENDPOINT"),  # e.g. https://s3.us-west-004.backblazeb2.com
        # Public base for reads. Set to a Cloudflare custom domain to get free egress.
        "public_base": os.environ.get("B2_PUBLIC_BASE"),
    }


def b2_configured():
    s = b2_settings()
    return all([s["key_id"], s["app_key"], s["bucket"], s["endpoint"]])


def b2_client():
    import boto3

    s = b2_settings()
    return boto3.client(
        "s3",
        endpoint_url=s["endpoint"],
        aws_access_key_id=s["key_id"],
        aws_secret_access_key=s["app_key"],
    )


def public_url_for(key):
    s = b2_settings()
    if s["public_base"]:
        return f"{s['public_base'].rstrip('/')}/{key}"
    return f"{s['endpoint'].rstrip('/')}/{s['bucket']}/{key}"


def store_image(raw_bytes, prefix="products"):
    """Resizes to WebP and puts it in the bucket. Returns the public URL."""
    from io import BytesIO
    from PIL import Image

    image = Image.open(BytesIO(raw_bytes))
    if image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGB")
    image.thumbnail((MAX_IMAGE_EDGE, MAX_IMAGE_EDGE), Image.LANCZOS)

    buffer = BytesIO()
    image.save(buffer, format="WEBP", quality=82, method=6)
    buffer.seek(0)

    key = f"{prefix}/{gen_id()}.webp"
    b2_client().put_object(
        Bucket=b2_settings()["bucket"],
        Key=key,
        Body=buffer.getvalue(),
        ContentType="image/webp",
        CacheControl="public, max-age=31536000, immutable",
    )
    return public_url_for(key)


@app.get("/api/uploads/config")
def upload_config():
    return jsonify({"uploads_enabled": b2_configured()})


@app.post("/api/uploads")
def upload_image():
    if not b2_configured():
        return jsonify({"error": "Image storage is not configured. Set the B2_* environment variables."}), 503

    uploaded = request.files.get("file")
    if not uploaded:
        return jsonify({"error": "No file was sent."}), 400

    raw = uploaded.read()
    if not raw:
        return jsonify({"error": "The file was empty."}), 400
    if len(raw) > MAX_UPLOAD_BYTES:
        return jsonify({"error": "That image is larger than 10MB."}), 413

    try:
        url = store_image(raw)
    except Exception as exc:  # noqa: BLE001 - surfaced to the admin UI
        return jsonify({"error": f"Upload failed: {exc}"}), 502

    return jsonify({"url": url}), 201


# ── Delivery tracking ────────────────────────────────────────────────────────

def phone_digits(value):
    """Last 9 digits, so 0724126009 / +254724126009 / 254724126009 all match."""
    digits = "".join(ch for ch in str(value or "") if ch.isdigit())
    return digits[-9:]


@app.post("/api/deliveries")
def create_delivery():
    data = request.get_json(force=True) or {}
    order_ref = (data.get("order_ref") or "").strip()
    if not order_ref:
        return jsonify({"error": "order_ref is required"}), 400

    existing = Delivery.query.filter_by(order_ref=order_ref).first()
    if existing:
        return jsonify(existing.to_dict()), 200

    delivery = Delivery(
        id=gen_id(),
        order_ref=order_ref,
        receipt_no=data.get("receipt_no"),
        customer_name=data.get("customer_name"),
        customer_phone=data.get("customer_phone"),
        customer_email=data.get("customer_email"),
        address=data.get("address"),
        city=data.get("city"),
        notes=data.get("notes"),
        lat=data.get("lat"),
        lng=data.get("lng"),
        distance_km=data.get("distance_km"),
        fulfilment=data.get("fulfilment", "delivery"),
        delivery_fee=float(data.get("delivery_fee", 0) or 0),
        subtotal=float(data.get("subtotal", 0) or 0),
        total=float(data.get("total", 0) or 0),
        items_json=json.dumps(data.get("items", [])),
        payment_method=data.get("payment_method"),
        payment_status=data.get("payment_status"),
        status="received",
    )
    delivery.add_event("received", "Order received on the website")
    db.session.add(delivery)
    db.session.commit()
    return jsonify(delivery.to_dict()), 201


@app.get("/api/deliveries/track")
def track_delivery():
    """Public lookup. The phone number acts as the shared secret for the ref."""
    order_ref = (request.args.get("ref") or "").strip()
    phone = (request.args.get("phone") or "").strip()
    if not order_ref or not phone:
        return jsonify({"error": "An order number and phone number are both required."}), 400

    delivery = Delivery.query.filter(db.func.lower(Delivery.order_ref) == order_ref.lower()).first()
    if not delivery or phone_digits(delivery.customer_phone) != phone_digits(phone):
        return jsonify({"error": "No order matches that number and phone. Check both and try again."}), 404

    return jsonify(delivery.to_dict(public=True))


@app.get("/api/deliveries")
def list_deliveries():
    query = Delivery.query
    status = request.args.get("status")
    if status:
        query = query.filter_by(status=status)
    deliveries = query.order_by(Delivery.created_at.desc()).limit(200).all()
    return jsonify([d.to_dict() for d in deliveries])


@app.patch("/api/deliveries/<delivery_id>")
def update_delivery(delivery_id):
    delivery = Delivery.query.get_or_404(delivery_id)
    data = request.get_json(force=True) or {}

    status = data.get("status")
    if status:
        if status not in DELIVERY_STATUSES:
            return jsonify({"error": f"Unknown status: {status}"}), 400
        if status != delivery.status:
            delivery.status = status
            delivery.add_event(status, data.get("note"))
        elif data.get("note"):
            delivery.add_event(status, data.get("note"))

    for field in ("rider_name", "rider_phone", "eta", "notes"):
        if field in data:
            setattr(delivery, field, data.get(field))

    db.session.commit()
    return jsonify(delivery.to_dict())


# ── Dashboard / Stats ────────────────────────────────────────────────────────

@app.get("/api/stats")
def stats():
    total_products = Product.query.count()
    total_categories = Category.query.filter_by(is_active=True).count()
    low_stock = Product.query.filter(Product.stock <= Product.low_stock_threshold).count()
    out_of_stock = Product.query.filter_by(stock=0).count()
    total_sales = Sale.query.count()
    revenue = db.session.query(db.func.coalesce(db.func.sum(Sale.total), 0)).scalar()
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_sales = Sale.query.filter(Sale.created_at >= today_start).count()
    today_revenue = (
        db.session.query(db.func.coalesce(db.func.sum(Sale.total), 0))
        .filter(Sale.created_at >= today_start)
        .scalar()
    )
    return jsonify({
        "total_products": total_products,
        "total_categories": total_categories,
        "low_stock": low_stock,
        "out_of_stock": out_of_stock,
        "total_sales": total_sales,
        "revenue": float(revenue),
        "today_sales": today_sales,
        "today_revenue": float(today_revenue),
    })


# ── Store info ───────────────────────────────────────────────────────────────

@app.get("/api/store")
def store_info():
    return jsonify({
        "id": "dopeduka",
        "name": "DopeDuka",
        "description": "Vaccinated poultry, goats, sheep and rabbits with the feeds to raise them. Farm-gate prices, expert advice, secure checkout.",
        "currency": "KES",
        "logo": "/Phoneplacelg.png",
        "email": "hello@dopeduka.co.ke",
        "phone": "+254724126009",
    })


# ── Init / Seed ──────────────────────────────────────────────────────────────

def seed_data():
    """Seed initial categories and products if DB is empty."""
    if Category.query.first():
        return

    categories_data = [
        "Chicks", "Chicken", "Ducks & Turkeys", "Eggs",
        "Goats", "Sheep", "Rabbits", "Animal Feeds", "Farm Inputs",
    ]
    cats = {}
    for name in categories_data:
        cat = Category(id=gen_id(), name=name, slug=slugify(name))
        db.session.add(cat)
        cats[name] = cat

    import json

    def art(key):
        return [f"/products/agri/{key}.svg"]

    # product_type "rental" marks pre-orders: stock hatched, selected or
    # slaughtered to order and collected on a confirmed date.
    products_data = [
        # Chicks
        {"name": "Improved Kienyeji Day-Old Chicks", "categories": ["Chicks"], "price": 130, "sales_price": 120, "stock": 900, "sku": "CHK-KIE-DOC", "product_type": "rental", "rental_terms": "Booked per batch of 50 \u00b7 collect on the hatch date", "description": "Vaccinated improved kienyeji day-old chicks from a KEBS-certified hatchery", "images": art("kienyeji-chicks")},
        {"name": "Layer Day-Old Chicks (Isa Brown)", "categories": ["Chicks"], "price": 160, "sales_price": 145, "stock": 700, "sku": "CHK-LAY-DOC", "product_type": "rental", "rental_terms": "Booked per batch of 50 \u00b7 collect on the hatch date", "description": "Isa Brown layer chicks bred for high egg output", "images": art("day-old-chicks")},
        {"name": "Broiler Day-Old Chicks", "categories": ["Chicks"], "price": 110, "sales_price": 99, "stock": 1200, "sku": "CHK-BRO-DOC", "product_type": "rental", "rental_terms": "Booked per batch of 100 \u00b7 collect on the hatch date", "description": "Fast-growing broiler chicks ready for market in six weeks", "images": art("broiler-chicks")},
        {"name": "One-Month-Old Kienyeji Chicks", "categories": ["Chicks"], "price": 320, "sales_price": 295, "stock": 380, "sku": "CHK-KIE-1M", "description": "Brooded for four weeks and fully vaccinated", "images": art("kienyeji-chicks")},
        {"name": "Two-Month-Old Kienyeji Growers", "categories": ["Chicks", "Chicken"], "price": 550, "sales_price": 520, "stock": 210, "sku": "CHK-GRW-2M", "description": "Strong growers past the risky brooding weeks", "images": art("growers")},

        # Chicken
        {"name": "Point-of-Lay Pullets (18 Weeks)", "categories": ["Chicken"], "price": 1250, "sales_price": 1150, "stock": 160, "sku": "PLT-POL-18", "description": "Isa Brown pullets laying within a fortnight of arrival", "images": art("layer-hen")},
        {"name": "Mature Kienyeji Hen (Live)", "categories": ["Chicken"], "price": 1400, "sales_price": 1300, "stock": 95, "sku": "PLT-KIE-HEN", "description": "Free-range kienyeji hens raised on grain and greens", "images": art("kienyeji-hen")},
        {"name": "Kienyeji Cockerel (Live)", "categories": ["Chicken"], "price": 1600, "sales_price": 1500, "stock": 60, "sku": "PLT-KIE-CCK", "description": "Well-built cockerels for breeding stock or the pot", "images": art("cockerel")},
        {"name": "Live Broiler (1.8 - 2.2 kg)", "categories": ["Chicken"], "price": 900, "sales_price": 850, "stock": 240, "sku": "PLT-BRO-LIV", "description": "Market-weight broilers reared without growth hormones", "images": art("broiler")},
        {"name": "Dressed Broiler Chicken (Whole)", "categories": ["Chicken"], "price": 780, "sales_price": 720, "stock": 130, "sku": "PLT-BRO-DRS", "description": "Cleaned, chilled and vacuum-packed whole broiler", "images": art("dressed-chicken")},
        {"name": "Dressed Kienyeji Chicken (Whole)", "categories": ["Chicken"], "price": 1350, "sales_price": 1250, "stock": 70, "sku": "PLT-KIE-DRS", "description": "Firmer meat and deeper flavour than commercial birds", "images": art("dressed-kienyeji")},

        # Ducks & Turkeys
        {"name": "Day-Old Ducklings (Pekin)", "categories": ["Ducks & Turkeys"], "price": 220, "sales_price": 200, "stock": 300, "sku": "DUK-PEK-DOC", "product_type": "rental", "rental_terms": "Booked per batch of 25 \u00b7 collect on the hatch date", "description": "Pekin ducklings that grow fast on very little concentrated feed", "images": art("ducklings")},
        {"name": "Mature Duck (Live)", "categories": ["Ducks & Turkeys"], "price": 1300, "sales_price": 1200, "stock": 85, "sku": "DUK-MAT-LIV", "description": "Full-grown table ducks, free-range reared", "images": art("duck")},
        {"name": "Muscovy Duck (Live)", "categories": ["Ducks & Turkeys"], "price": 1600, "sales_price": 1500, "stock": 50, "sku": "DUK-MUS-LIV", "description": "Large Muscovy ducks, excellent brooders and foragers", "images": art("muscovy-duck")},
        {"name": "Turkey Poults (4 Weeks)", "categories": ["Ducks & Turkeys"], "price": 850, "sales_price": 790, "stock": 140, "sku": "TRK-PLT-4W", "product_type": "rental", "rental_terms": "Booked per batch of 10 \u00b7 reared to 4 weeks before collection", "description": "Poults carried through the fragile first month", "images": art("turkey-poults")},
        {"name": "Mature Turkey (Live, 6 - 9 kg)", "categories": ["Ducks & Turkeys"], "price": 5500, "sales_price": 5200, "stock": 40, "sku": "TRK-MAT-LIV", "description": "Grown table turkeys for festive season and events", "images": art("turkey")},
        {"name": "Laying Quail (Pair)", "categories": ["Ducks & Turkeys"], "price": 900, "sales_price": 850, "stock": 70, "sku": "QAL-LAY-PR", "description": "Point-of-lay quail that start laying at six weeks", "images": art("quail")},

        # Eggs
        {"name": "Kienyeji Eggs - Tray of 30", "categories": ["Eggs"], "price": 620, "sales_price": 580, "stock": 240, "sku": "EGG-KIE-T30", "description": "Free-range kienyeji eggs with deep golden yolks", "images": art("egg-tray")},
        {"name": "Grade A Eggs - Tray of 30", "categories": ["Eggs"], "price": 480, "sales_price": 450, "stock": 420, "sku": "EGG-GRA-T30", "description": "Clean, uniform Grade A table eggs candled before packing", "images": art("egg-tray-white")},
        {"name": "Eggs - Full Crate (12 Trays)", "categories": ["Eggs"], "price": 5400, "sales_price": 5100, "stock": 85, "sku": "EGG-CRATE-12", "product_type": "rental", "rental_terms": "Wholesale crate \u00b7 packed to order for shops and bakeries", "description": "Full crate of 360 Grade A eggs at wholesale rates", "images": art("egg-crate")},
        {"name": "Fertilised Hatching Eggs (Kienyeji)", "categories": ["Eggs"], "price": 45, "sales_price": 40, "stock": 600, "sku": "EGG-FRT-KIE", "product_type": "rental", "rental_terms": "Booked per 50 \u00b7 collected within 5 days of laying", "description": "Hatch rates above 80% when set within a week", "images": art("fertilised-eggs")},
        {"name": "Duck Eggs - Tray of 30", "categories": ["Eggs"], "price": 900, "sales_price": 850, "stock": 90, "sku": "EGG-DUK-T30", "description": "Large duck eggs with rich yolks, a baker's favourite", "images": art("egg-tray")},
        {"name": "Quail Eggs - Pack of 30", "categories": ["Eggs"], "price": 900, "sales_price": 840, "stock": 55, "sku": "EGG-QAL-P30", "description": "Speckled quail eggs prized for their nutrient density", "images": art("quail-eggs")},

        # Goats
        {"name": "Galla Doe (Breeding, 12 Months)", "categories": ["Goats"], "price": 14000, "sales_price": 13000, "stock": 24, "sku": "GOT-GAL-DOE", "product_type": "rental", "rental_terms": "Selected to order \u00b7 viewing arranged before collection", "description": "Galla does from a closed flock with good twinning and growth", "images": art("goat")},
        {"name": "Toggenburg Dairy Doe (In Milk)", "categories": ["Goats"], "price": 32000, "sales_price": 30000, "stock": 12, "sku": "GOT-TOG-DOE", "product_type": "rental", "rental_terms": "Selected to order \u00b7 milk records shared before purchase", "description": "Toggenburg does giving 2 - 3 litres a day on good fodder", "images": art("dairy-goat")},
        {"name": "Weaned Goat Kid (3 Months)", "categories": ["Goats"], "price": 6500, "sales_price": 6000, "stock": 45, "sku": "GOT-KID-3M", "description": "Weaned, dewormed kids ready to grow out on browse", "images": art("goat-kid")},
        {"name": "Breeding Buck (Galla, 18 Months)", "categories": ["Goats"], "price": 24000, "sales_price": 22000, "stock": 10, "sku": "GOT-GAL-BCK", "product_type": "rental", "rental_terms": "Selected to order \u00b7 pedigree and health record provided", "description": "Proven Galla bucks for upgrading a local flock", "images": art("billy-goat")},
        {"name": "Mature Meat Goat (Live, 30 - 35 kg)", "categories": ["Goats"], "price": 15000, "sales_price": 14000, "stock": 35, "sku": "GOT-MET-LIV", "description": "Grown meat goats for ceremonies, butcheries and events", "images": art("goat")},
        {"name": "Dressed Goat Carcass (Whole)", "categories": ["Goats"], "price": 13500, "sales_price": 12500, "stock": 18, "sku": "GOT-DRS-WHL", "product_type": "rental", "rental_terms": "Slaughtered to order \u00b7 24 hours notice, delivered chilled", "description": "Whole dressed goat, cut to your specification", "images": art("goat-meat")},

        # Sheep
        {"name": "Dorper Ewe (Breeding, 12 Months)", "categories": ["Sheep"], "price": 16000, "sales_price": 15000, "stock": 22, "sku": "SHP-DOR-EWE", "product_type": "rental", "rental_terms": "Selected to order \u00b7 viewing arranged before collection", "description": "Dorper ewes that gain weight quickly and shed their wool", "images": art("ewe")},
        {"name": "Dorper Ram (Breeding, 18 Months)", "categories": ["Sheep"], "price": 30000, "sales_price": 28000, "stock": 8, "sku": "SHP-DOR-RAM", "product_type": "rental", "rental_terms": "Selected to order \u00b7 pedigree and health record provided", "description": "Heavy-framed rams; one ram serves about thirty ewes", "images": art("ram")},
        {"name": "Weaned Lamb (3 Months)", "categories": ["Sheep"], "price": 7500, "sales_price": 7000, "stock": 40, "sku": "SHP-LMB-3M", "description": "Weaned, vaccinated lambs ready to grow out on pasture", "images": art("lamb")},
        {"name": "Mature Sheep (Live, 35 - 45 kg)", "categories": ["Sheep"], "price": 17000, "sales_price": 16000, "stock": 30, "sku": "SHP-MAT-LIV", "description": "Finished sheep for ceremonies and butcheries", "images": art("sheep")},
        {"name": "Dressed Mutton Carcass (Whole)", "categories": ["Sheep"], "price": 15500, "sales_price": 14500, "stock": 15, "sku": "SHP-DRS-WHL", "product_type": "rental", "rental_terms": "Slaughtered to order \u00b7 24 hours notice, delivered chilled", "description": "Whole dressed sheep, butchered to your cut list", "images": art("mutton")},

        # Rabbits
        {"name": "New Zealand White Doe (Breeding)", "categories": ["Rabbits"], "price": 3500, "sales_price": 3200, "stock": 40, "sku": "RAB-NZW-DOE", "description": "Proven does: six litters a year on very little feed", "images": art("rabbit")},
        {"name": "Breeding Buck (California)", "categories": ["Rabbits"], "price": 4000, "sales_price": 3700, "stock": 20, "sku": "RAB-CAL-BCK", "description": "Bucks kept unrelated to our does to avoid inbreeding", "images": art("rabbit")},
        {"name": "Table Rabbit (Live, 2.5 kg)", "categories": ["Rabbits"], "price": 2200, "sales_price": 2000, "stock": 60, "sku": "RAB-TBL-LIV", "description": "Lean white meat at the lowest feed cost per kilo", "images": art("rabbit")},

        # Animal Feeds
        {"name": "Chick Mash 20 kg", "categories": ["Animal Feeds"], "price": 1600, "sales_price": 1500, "stock": 140, "sku": "FED-CHK-20", "description": "Starter mash for the first eight weeks, 20% crude protein", "images": art("chick-mash")},
        {"name": "Growers Mash 50 kg", "categories": ["Animal Feeds"], "price": 3400, "sales_price": 3200, "stock": 90, "sku": "FED-GRW-50", "description": "Balanced ration for birds between eight and eighteen weeks", "images": art("growers-mash")},
        {"name": "Layers Mash 50 kg", "categories": ["Animal Feeds"], "price": 3600, "sales_price": 3400, "stock": 110, "sku": "FED-LAY-50", "description": "Calcium-rich ration to hold peak lay and keep shells hard", "images": art("layers-mash")},
        {"name": "Broiler Finisher 50 kg", "categories": ["Animal Feeds"], "price": 3800, "sales_price": 3600, "stock": 100, "sku": "FED-BRO-50", "description": "High-energy finisher for the last three weeks", "images": art("broiler-feed")},
        {"name": "Goat & Sheep Dairy Meal 70 kg", "categories": ["Animal Feeds"], "price": 3200, "sales_price": 3000, "stock": 80, "sku": "FED-DRY-70", "description": "Concentrate for milking does and finishing lambs", "images": art("dairy-meal")},
        {"name": "Boma Rhodes Hay Bale", "categories": ["Animal Feeds"], "price": 400, "sales_price": 350, "stock": 300, "sku": "FED-HAY-BL", "description": "Cured at flowering so the protein is still in the leaf", "images": art("hay")},
        {"name": "Lucerne Hay Bale", "categories": ["Animal Feeds"], "price": 900, "sales_price": 850, "stock": 120, "sku": "FED-LUC-BL", "description": "High-protein lucerne for milking does and growing lambs", "images": art("lucerne")},
        {"name": "Mineral Lick Block 5 kg", "categories": ["Animal Feeds", "Farm Inputs"], "price": 750, "sales_price": 690, "stock": 150, "sku": "FED-MIN-5K", "description": "Free-access block covering what browse leaves short", "images": art("mineral-lick")},

        # Farm Inputs
        {"name": "Poultry Drinker 5 L", "categories": ["Farm Inputs"], "price": 650, "sales_price": 590, "stock": 130, "sku": "INP-DRK-5L", "description": "Food-grade vacuum drinker serving about fifty birds", "images": art("drinker")},
        {"name": "Tube Feeder 10 kg", "categories": ["Farm Inputs"], "price": 890, "sales_price": 820, "stock": 110, "sku": "INP-FDR-10", "description": "Hanging feeder with an anti-scratch lip that cuts spillage", "images": art("feeder")},
    ]

    for pd in products_data:
        product = Product(
            id=gen_id(),
            name=pd["name"],
            slug=slugify(pd["name"]),
            description=pd.get("description"),
            price=pd["price"],
            sales_price=pd.get("sales_price"),
            currency="KES",
            sku=pd.get("sku"),
            images=json.dumps(pd.get("images", [])),
            status="active",
            stock=pd.get("stock", 0),
            low_stock_threshold=5,
            product_type=pd.get("product_type", "sale"),
            rental_terms=pd.get("rental_terms"),
        )
        for cat_name in pd.get("categories", []):
            product.categories.append(cats[cat_name])
        db.session.add(product)

    db.session.commit()
    print(f"Seeded {len(categories_data)} categories and {len(products_data)} products")


@app.post("/api/reseed-images")
def reseed_images():
    """Update all product images to match seed data."""
    import json

    image_map = {
        "Improved Kienyeji Day-Old Chicks": ["/products/agri/kienyeji-chicks.svg"],
        "Layer Day-Old Chicks (Isa Brown)": ["/products/agri/day-old-chicks.svg"],
        "Broiler Day-Old Chicks": ["/products/agri/broiler-chicks.svg"],
        "One-Month-Old Kienyeji Chicks": ["/products/agri/kienyeji-chicks.svg"],
        "Two-Month-Old Kienyeji Growers": ["/products/agri/growers.svg"],
        "Point-of-Lay Pullets (18 Weeks)": ["/products/agri/layer-hen.svg"],
        "Mature Kienyeji Hen (Live)": ["/products/agri/kienyeji-hen.svg"],
        "Kienyeji Cockerel (Live)": ["/products/agri/cockerel.svg"],
        "Live Broiler (1.8 - 2.2 kg)": ["/products/agri/broiler.svg"],
        "Dressed Broiler Chicken (Whole)": ["/products/agri/dressed-chicken.svg"],
        "Dressed Kienyeji Chicken (Whole)": ["/products/agri/dressed-kienyeji.svg"],
        "Day-Old Ducklings (Pekin)": ["/products/agri/ducklings.svg"],
        "Mature Duck (Live)": ["/products/agri/duck.svg"],
        "Muscovy Duck (Live)": ["/products/agri/muscovy-duck.svg"],
        "Turkey Poults (4 Weeks)": ["/products/agri/turkey-poults.svg"],
        "Mature Turkey (Live, 6 - 9 kg)": ["/products/agri/turkey.svg"],
        "Laying Quail (Pair)": ["/products/agri/quail.svg"],
        "Kienyeji Eggs - Tray of 30": ["/products/agri/egg-tray.svg"],
        "Grade A Eggs - Tray of 30": ["/products/agri/egg-tray-white.svg"],
        "Eggs - Full Crate (12 Trays)": ["/products/agri/egg-crate.svg"],
        "Fertilised Hatching Eggs (Kienyeji)": ["/products/agri/fertilised-eggs.svg"],
        "Duck Eggs - Tray of 30": ["/products/agri/egg-tray.svg"],
        "Quail Eggs - Pack of 30": ["/products/agri/quail-eggs.svg"],
        "Galla Doe (Breeding, 12 Months)": ["/products/agri/goat.svg"],
        "Toggenburg Dairy Doe (In Milk)": ["/products/agri/dairy-goat.svg"],
        "Weaned Goat Kid (3 Months)": ["/products/agri/goat-kid.svg"],
        "Breeding Buck (Galla, 18 Months)": ["/products/agri/billy-goat.svg"],
        "Mature Meat Goat (Live, 30 - 35 kg)": ["/products/agri/goat.svg"],
        "Dressed Goat Carcass (Whole)": ["/products/agri/goat-meat.svg"],
        "Dorper Ewe (Breeding, 12 Months)": ["/products/agri/ewe.svg"],
        "Dorper Ram (Breeding, 18 Months)": ["/products/agri/ram.svg"],
        "Weaned Lamb (3 Months)": ["/products/agri/lamb.svg"],
        "Mature Sheep (Live, 35 - 45 kg)": ["/products/agri/sheep.svg"],
        "Dressed Mutton Carcass (Whole)": ["/products/agri/mutton.svg"],
        "New Zealand White Doe (Breeding)": ["/products/agri/rabbit.svg"],
        "Breeding Buck (California)": ["/products/agri/rabbit.svg"],
        "Table Rabbit (Live, 2.5 kg)": ["/products/agri/rabbit.svg"],
        "Chick Mash 20 kg": ["/products/agri/chick-mash.svg"],
        "Growers Mash 50 kg": ["/products/agri/growers-mash.svg"],
        "Layers Mash 50 kg": ["/products/agri/layers-mash.svg"],
        "Broiler Finisher 50 kg": ["/products/agri/broiler-feed.svg"],
        "Goat & Sheep Dairy Meal 70 kg": ["/products/agri/dairy-meal.svg"],
        "Boma Rhodes Hay Bale": ["/products/agri/hay.svg"],
        "Lucerne Hay Bale": ["/products/agri/lucerne.svg"],
        "Mineral Lick Block 5 kg": ["/products/agri/mineral-lick.svg"],
        "Poultry Drinker 5 L": ["/products/agri/drinker.svg"],
        "Tube Feeder 10 kg": ["/products/agri/feeder.svg"],
    }
    updated = 0
    for name, images in image_map.items():
        product = Product.query.filter_by(name=name).first()
        if product:
            product.images = json.dumps(images)
            updated += 1
    db.session.commit()
    return jsonify({"updated": updated})


def run_migrations():
    """
    create_all() only creates missing tables, never missing columns. Adds any
    column this build expects but the live database predates. Idempotent.
    """
    wanted = {
        "product": [
            ("product_type", "VARCHAR(20) DEFAULT 'sale'"),
            ("rental_terms", "TEXT"),
            ("visible_on_site", "BOOLEAN DEFAULT TRUE"),
            ("visible_in_pos", "BOOLEAN DEFAULT TRUE"),
        ],
        "sale": [
            ("delivery_fee", "DOUBLE PRECISION DEFAULT 0"),
            ("fulfilment", "VARCHAR(20) DEFAULT 'pickup'"),
            ("delivery_address", "VARCHAR(500)"),
        ],
    }

    inspector = db.inspect(db.engine)
    existing_tables = set(inspector.get_table_names())

    for table, columns in wanted.items():
        if table not in existing_tables:
            continue
        present = {c["name"] for c in inspector.get_columns(table)}
        for name, ddl in columns:
            if name in present:
                continue
            db.session.execute(db.text(f"ALTER TABLE {table} ADD COLUMN {name} {ddl}"))
            print(f"[migration] {table}.{name} added")
        db.session.commit()

    # Backfill rows written before the columns existed.
    db.session.execute(
        db.text(
            "UPDATE product SET product_type = 'sale' WHERE product_type IS NULL"
        )
    )
    db.session.execute(
        db.text(
            "UPDATE product SET visible_on_site = TRUE WHERE visible_on_site IS NULL"
        )
    )
    db.session.execute(
        db.text("UPDATE product SET visible_in_pos = TRUE WHERE visible_in_pos IS NULL")
    )
    db.session.commit()


with app.app_context():
    db.create_all()
    run_migrations()
    seed_data()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
