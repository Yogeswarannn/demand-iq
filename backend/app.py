from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import requests
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json"
}

def db(table, params=""):
    url = f"{SUPABASE_URL}/rest/v1/{table}{params}"
    return requests.get(url, headers=HEADERS).json()

# ─── PRODUCTS ───────────────────────────────────────────
@app.route("/products", methods=["GET"])
def get_products():
    data = db("products", "?select=*,categories(name)")
    return jsonify(data)

# ─── PREDICTIONS ────────────────────────────────────────
@app.route("/predictions", methods=["GET"])
def get_predictions():
    data = db("demand_predictions")
    return jsonify(data)

# ─── INVENTORY ──────────────────────────────────────────
@app.route("/inventory", methods=["GET"])
def get_inventory():
    data = db("low_stock_alerts")
    return jsonify(data)

# ─── SALES ──────────────────────────────────────────────
@app.route("/sales", methods=["GET"])
def get_sales():
    data = db("sales", "?select=*,products(name)")
    return jsonify(data)

@app.route("/sales", methods=["POST"])
def add_sale():
    body = request.json
    url = f"{SUPABASE_URL}/rest/v1/sales"
    res = requests.post(url, headers=HEADERS, json={
        "product_id": body["product_id"],
        "units_sold": body["units_sold"],
        "sale_date": body["sale_date"]
    })
    return jsonify({"message": "Sale added!"}), 201

# ─── CATEGORIES ─────────────────────────────────────────
@app.route("/categories", methods=["GET"])
def get_categories():
    data = db("categories")
    return jsonify(data)

# ─── ADD PRODUCT ────────────────────────────────────────
@app.route("/products", methods=["POST"])
def add_product():
    body = request.json
    url = f"{SUPABASE_URL}/rest/v1/products"
    res = requests.post(url, headers=HEADERS, json={
        "name": body["name"],
        "category_id": body["category_id"],
        "price": body["price"],
        "unit": body.get("unit", "piece")
    })
    return jsonify({"message": "Product added!"}), 201

# ─── EDIT PRODUCT ───────────────────────────────────────
@app.route("/products/<id>", methods=["PATCH"])
def edit_product(id):
    body = request.json
    url = f"{SUPABASE_URL}/rest/v1/products?id=eq.{id}"
    res = requests.patch(url, headers=HEADERS, json=body)
    return jsonify({"message": "Product updated!"})

# ─── DELETE PRODUCT ─────────────────────────────────────
@app.route("/products/<id>", methods=["DELETE"])
def delete_product(id):
    url = f"{SUPABASE_URL}/rest/v1/products?id=eq.{id}"
    res = requests.delete(url, headers=HEADERS)
    return jsonify({"message": "Product deleted!"})

# ─── REORDER INVENTORY ──────────────────────────────────
@app.route("/inventory/reorder/<product_name>", methods=["POST"])
def reorder(product_name):
    body = request.json
    quantity = body.get("quantity", 100)
    
    # Get product id from name
    product = requests.get(
        f"{SUPABASE_URL}/rest/v1/products?name=eq.{product_name}&select=id",
        headers=HEADERS
    ).json()
    
    if not product:
        return jsonify({"error": "Product not found"}), 404
    
    product_id = product[0]["id"]
    
    # Get current stock
    inv = requests.get(
        f"{SUPABASE_URL}/rest/v1/inventory?product_id=eq.{product_id}&select=current_stock",
        headers=HEADERS
    ).json()
    
    current = inv[0]["current_stock"]
    new_stock = current + quantity
    
    # Update stock
    requests.patch(
        f"{SUPABASE_URL}/rest/v1/inventory?product_id=eq.{product_id}",
        headers=HEADERS,
        json={"current_stock": new_stock, "last_updated": "now()"}
    )
    
    return jsonify({"message": f"Reordered {quantity} units!", "new_stock": new_stock})

if __name__ == "__main__":
    app.run(debug=True)