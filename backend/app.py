from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import uuid
import os

# Get the base directory
basedir = os.path.abspath(os.path.dirname(__file__))

app = Flask(__name__, static_folder=os.path.join(basedir, '..', 'frontend'))
CORS(app)

# Database configuration - store in database folder
db_path = os.path.join(basedir, '..', 'database', 'powerplay.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# ==================== MODELS ====================

class Product(db.Model):
    __tablename__ = 'products'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Float, nullable=False)
    image_url = db.Column(db.String(500))
    rating = db.Column(db.Float)
    stock = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'price': self.price,
            'imageUrl': self.image_url,
            'rating': self.rating,
            'stock': self.stock
        }


class CartItem(db.Model):
    __tablename__ = 'cart_items'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(100), nullable=False)
    product_id = db.Column(db.Integer, nullable=False)
    product_name = db.Column(db.String(200))
    product_image = db.Column(db.String(500))
    price = db.Column(db.Float)
    quantity = db.Column(db.Integer, default=1)

    def to_dict(self):
        return {
            'id': self.id,
            'userId': self.user_id,
            'productId': self.product_id,
            'productName': self.product_name,
            'productImage': self.product_image,
            'price': self.price,
            'quantity': self.quantity,
            'subtotal': self.price * self.quantity
        }


class Order(db.Model):
    __tablename__ = 'orders'
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.String(50), unique=True, nullable=False)
    user_id = db.Column(db.String(100), nullable=False)
    product_name = db.Column(db.String(200))
    product_image = db.Column(db.String(500))
    total_amount = db.Column(db.Float)
    status = db.Column(db.String(50), default='Ordered')
    order_date = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'orderId': self.order_id,
            'userId': self.user_id,
            'productName': self.product_name,
            'productImage': self.product_image,
            'totalAmount': self.total_amount,
            'status': self.status,
            'orderDate': self.order_date.isoformat()
        }


# ==================== ROUTES - STATIC FILES ====================

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)


# ==================== PRODUCT ENDPOINTS ====================

@app.route('/api/products', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([p.to_dict() for p in products])


@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    product = Product.query.get_or_404(product_id)
    return jsonify(product.to_dict())


# ==================== CART ENDPOINTS ====================

@app.route('/api/cart', methods=['POST'])
def add_to_cart():
    data = request.json
    user_id = data.get('userId')
    product_id = data.get('productId')
    
    # Check product stock
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'success': False, 'message': 'Product not found'}), 400
    
    if product.stock < 1:
        return jsonify({'success': False, 'message': 'Product out of stock'}), 400
    
    # Check if item already in cart
    existing_item = CartItem.query.filter_by(
        user_id=user_id, 
        product_id=product_id
    ).first()
    
    if existing_item:
        new_quantity = existing_item.quantity + 1
        if new_quantity > product.stock:
            return jsonify({'success': False, 'message': 'Not enough stock available'}), 400
        existing_item.quantity = new_quantity
        db.session.commit()
        return jsonify({'success': True, 'message': 'Quantity updated', 'cartItem': existing_item.to_dict()})
    else:
        new_item = CartItem(
            user_id=user_id,
            product_id=product_id,
            product_name=data.get('productName'),
            product_image=data.get('productImage'),
            price=data.get('price'),
            quantity=1
        )
        db.session.add(new_item)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Item added to cart', 'cartItem': new_item.to_dict()})


@app.route('/api/cart', methods=['GET'])
def get_cart():
    user_id = request.args.get('userId')
    cart_items = CartItem.query.filter_by(user_id=user_id).all()
    return jsonify([item.to_dict() for item in cart_items])


@app.route('/api/cart/<int:cart_id>', methods=['PUT'])
def update_cart_quantity(cart_id):
    data = request.json
    quantity = data.get('quantity')
    
    cart_item = CartItem.query.get_or_404(cart_id)
    product = Product.query.get(cart_item.product_id)
    
    if product and quantity > product.stock:
        return jsonify({
            'success': False, 
            'message': f'Not enough stock available. Only {product.stock} items left.'
        }), 400
    
    cart_item.quantity = quantity
    db.session.commit()
    return jsonify({'success': True, 'cartItem': cart_item.to_dict()})


@app.route('/api/cart/<int:cart_id>', methods=['DELETE'])
def remove_from_cart(cart_id):
    cart_item = CartItem.query.get_or_404(cart_id)
    db.session.delete(cart_item)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Item removed from cart'})


@app.route('/api/cart/clear', methods=['DELETE'])
def clear_cart():
    user_id = request.args.get('userId')
    CartItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({'success': True, 'message': 'Cart cleared'})


# ==================== ORDER ENDPOINTS ====================

@app.route('/api/orders/buy-now', methods=['POST'])
def buy_now():
    data = request.json
    product_id = data.get('productId')
    user_id = data.get('userId')
    
    # Check stock
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'success': False, 'message': 'Product not found'}), 400
    
    if product.stock < 1:
        return jsonify({'success': False, 'message': 'Product out of stock'}), 400
    
    # Reduce stock
    product.stock -= 1
    
    # Create order
    order = Order(
        order_id=f"PWP-{uuid.uuid4().hex[:8].upper()}",
        user_id=user_id,
        product_name=data.get('productName'),
        product_image=data.get('productImage'),
        total_amount=data.get('totalAmount'),
        status='Ordered'
    )
    
    db.session.add(order)
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'Order placed successfully', 'order': order.to_dict()})


@app.route('/api/orders/place-order', methods=['POST'])
def place_order():
    data = request.json
    user_id = data.get('userId')
    
    cart_items = CartItem.query.filter_by(user_id=user_id).all()
    if not cart_items:
        return jsonify({'success': False, 'message': 'Cart is empty'}), 400
    
    # Check stock for all items
    for item in cart_items:
        product = Product.query.get(item.product_id)
        if not product:
            return jsonify({'success': False, 'message': f'Product {item.product_name} not found'}), 400
        if product.stock < item.quantity:
            return jsonify({
                'success': False, 
                'message': f'Not enough stock for {item.product_name}. Only {product.stock} available.'
            }), 400
    
    # Create orders and reduce stock
    for item in cart_items:
        product = Product.query.get(item.product_id)
        product.stock -= item.quantity
        
        order = Order(
            order_id=f"PWP-{uuid.uuid4().hex[:8].upper()}",
            user_id=user_id,
            product_name=f"{item.product_name} (Qty: {item.quantity})",
            product_image=item.product_image,
            total_amount=item.price * item.quantity,
            status='Ordered'
        )
        db.session.add(order)
    
    # Clear cart
    CartItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'Orders placed successfully'})


@app.route('/api/orders', methods=['GET'])
def get_orders():
    user_id = request.args.get('userId')
    orders = Order.query.filter_by(user_id=user_id).order_by(Order.order_date.desc()).all()
    return jsonify([order.to_dict() for order in orders])


@app.route('/api/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    order = Order.query.get_or_404(order_id)
    return jsonify(order.to_dict())


@app.route('/api/orders/<int:order_id>/cancel', methods=['POST'])
def cancel_order(order_id):
    order = Order.query.get_or_404(order_id)
    
    if order.status not in ['Ordered', 'Shipped']:
        return jsonify({
            'success': False, 
            'message': 'Cannot cancel order at this stage'
        }), 400
    
    order.status = 'Cancelled'
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'Order cancelled successfully', 'order': order.to_dict()})


# ==================== INITIALIZE DATABASE ====================

def init_db():
    with app.app_context():
        db.create_all()
        
        # Seed products if empty
        if Product.query.count() == 0:
            products = [
                Product(title="Apple iPhone 15 Pro Max", description="Titanium design, A17 Pro chip, 48MP Main camera.", 
                       price=1199.99, image_url="https://m.media-amazon.com/images/I/81+h9mcl06L._AC_SL1500_.jpg", rating=4.8, stock=25),
                Product(title="Samsung Galaxy S24 Ultra", description="Galaxy AI is here. 200MP camera, Titanium Frame.", 
                       price=1299.99, image_url="https://m.media-amazon.com/images/I/71P0B0AeaHL._AC_SL1500_.jpg", rating=4.7, stock=30),
                Product(title="Sony WH-1000XM5 Headphones", description="Noise canceling, 30-hour battery life.", 
                       price=348.00, image_url="https://m.media-amazon.com/images/I/51SKmu2G9FL._AC_SL1000_.jpg", rating=4.6, stock=50),
                Product(title="PlayStation 5 Console", description="Lightning speed, haptic feedback, adaptive triggers.", 
                       price=499.00, image_url="https://m.media-amazon.com/images/I/51051FiD9UL._SL1000_.jpg", rating=4.9, stock=15),
                Product(title="MacBook Air 15-inch M3", description="Supercharged by M3, up to 18 hours battery.", 
                       price=1299.00, image_url="https://m.media-amazon.com/images/I/71S4sIPFvBL._AC_SL1500_.jpg", rating=4.8, stock=20),
                Product(title="Amazon Echo Dot (5th Gen)", description="Best sounding Echo Dot yet.", 
                       price=49.99, image_url="https://m.media-amazon.com/images/I/61j3seJjY6L._AC_SL1000_.jpg", rating=4.5, stock=100),
                Product(title="Fitbit Charge 6", description="Fitness tracker with Google essentials.", 
                       price=159.95, image_url="https://m.media-amazon.com/images/I/61b91w+wTmL._AC_SL1500_.jpg", rating=4.2, stock=45),
                Product(title="Kindle Paperwhite", description="Now with a 6.8\" display and adjustable warm light.", 
                       price=139.99, image_url="https://m.media-amazon.com/images/I/51p4-12L2tL._AC_SL1000_.jpg", rating=4.8, stock=60),
                Product(title="Levi's Men's 501 Original Fit Jeans", description="Classic straight leg jeans.", 
                       price=59.99, image_url="https://m.media-amazon.com/images/I/61-s24-3+LL._AC_MX679_.jpg", rating=4.4, stock=75),
                Product(title="Adidas Men's Essentials Hoodie", description="Cozy fleece hoodie for everyday wear.", 
                       price=45.00, image_url="https://m.media-amazon.com/images/I/51+u1gqk8+L._AC_MX679_.jpg", rating=4.6, stock=80),
                Product(title="Ray-Ban Classic Aviator Sunglasses", description="Iconic style, crystal lenses.", 
                       price=163.00, image_url="https://m.media-amazon.com/images/I/51m3K2u2wIL._AC_UY1000_.jpg", rating=4.7, stock=40),
                Product(title="Keurig K-Elite Coffee Maker", description="Single serve coffee maker with iced coffee capability.", 
                       price=119.00, image_url="https://m.media-amazon.com/images/I/71bZ+l0eT+L._AC_SL1500_.jpg", rating=4.7, stock=35),
                Product(title="Dyson V15 Detect Vacuum", description="Laser reveals microscopic dust.", 
                       price=649.99, image_url="https://m.media-amazon.com/images/I/61Q6g4fD1jL._AC_SL1000_.jpg", rating=4.6, stock=10),
                Product(title="Instant Pot Duo 7-in-1", description="Pressure cooker, slow cooker, rice cooker.", 
                       price=79.95, image_url="https://m.media-amazon.com/images/I/71WtwEvYDOS._AC_SL1500_.jpg", rating=4.8, stock=55),
            ]
            db.session.add_all(products)
            db.session.commit()
            print("✅ Database initialized with sample products!")


if __name__ == '__main__':
    init_db()
    print("\n" + "="*50)
    print("🚀 PowerPlay E-Commerce Server Starting...")
    print("="*50)
    print("📍 Access at: http://localhost:8080")
    print("="*50 + "\n")
    app.run(host='0.0.0.0', port=8080, debug=True)
