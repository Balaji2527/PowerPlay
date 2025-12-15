# PowerPlay E-Commerce Platform

A full-featured e-commerce application with shopping cart, payment processing, and order management.

## 📁 Project Structure

```
Project_Clg3/
│
├── frontend/              # Frontend (HTML, CSS, JavaScript)
│   ├── index.html        # Homepage with products
│   ├── login.html        # Firebase authentication
│   ├── cart.html         # Shopping cart
│   ├── payment.html      # Checkout & payment
│   ├── orders.html       # Order history
│   ├── tracking.html     # Order tracking
│   ├── receipt.html      # Order receipts
│   └── js/
│       ├── app.js        # Main application logic
│       └── firebase_config.js  # Firebase configuration
│
├── backend/              # Backend (Python Flask)
│   ├── app.py           # Main Flask application
│   ├── requirements.txt # Python dependencies
│   └── venv/            # Virtual environment (auto-created)
│
├── database/            # Database
│   └── powerplay.db    # SQLite database (auto-created)
│
├── RUN.bat             # Quick start script
└── README.md           # This file
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+ ([Download here](https://www.python.org/downloads/))

### Running the Application

**Option 1: Double-click (Easiest)**
```
RUN.bat
```

**Option 2: Command Line**
```cmd
cd backend
pip install -r requirements.txt
python app.py
```

**Option 3: Step by Step**
```cmd
# 1. Install dependencies
cd backend
pip install Flask Flask-CORS Flask-SQLAlchemy

# 2. Run the server
python app.py

# 3. Open browser
http://localhost:8080
```

## ✨ Features

### 🛒 Shopping Cart
- Add products to cart
- Update quantities
- Remove items
- Real-time cart badge updates
- Stock validation

### 📦 Product Management
- Browse product catalog
- Stock tracking
- Product ratings
- Product images

### 💳 Checkout & Payment
- Multiple payment methods (Card, UPI, COD)
- Shipping address form
- Order summary
- Tax calculation

### 📋 Order Management
- View order history
- Track orders
- Cancel orders
- Download receipts

### 🔐 Authentication
- Firebase authentication
- Google Sign-In
- Email/Password login

## 🔧 Technology Stack

### Frontend
- HTML5, CSS3, JavaScript
- Tailwind CSS
- Firebase Authentication

### Backend
- Python 3.8+
- Flask (Web Framework)
- Flask-CORS (Cross-Origin Resource Sharing)
- Flask-SQLAlchemy (ORM)

### Database
- SQLite (File-based database)

## 📡 API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get single product

### Cart
- `POST /api/cart` - Add item to cart
- `GET /api/cart?userId={userId}` - Get user's cart
- `PUT /api/cart/{id}` - Update quantity
- `DELETE /api/cart/{id}` - Remove item
- `DELETE /api/cart/clear?userId={userId}` - Clear cart

### Orders
- `POST /api/orders/buy-now` - Direct purchase
- `POST /api/orders/place-order` - Checkout cart
- `GET /api/orders?userId={userId}` - Get user orders
- `GET /api/orders/{id}` - Get single order
- `POST /api/orders/{id}/cancel` - Cancel order

## 💾 Database Schema

### Products Table
- id, title, description, price, image_url, rating, stock

### Cart Items Table
- id, user_id, product_id, product_name, product_image, price, quantity

### Orders Table
- id, order_id, user_id, product_name, product_image, total_amount, status, order_date

## 🎯 User Workflows

### Shopping Cart Purchase
1. Browse products → Add to cart → View cart → Checkout → Place order

### Direct Purchase
1. Browse products → Buy now → Confirm → Order placed

### Order Management
1. View orders → Track/Cancel/Receipt

## 🛑 Stopping the Server

Press `Ctrl + C` in the terminal

## 🔄 Restarting

Just run `RUN.bat` again or `python backend/app.py`

## 📝 Configuration

### Firebase Setup
Edit `frontend/js/firebase_config.js` with your Firebase credentials:
```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    // ... other config
};
```

### Port Configuration
Edit `backend/app.py` to change port (default: 8080):
```python
app.run(host='0.0.0.0', port=8080, debug=True)
```

## 🐛 Troubleshooting

### Python not found
Install Python from https://www.python.org/downloads/
✅ Check "Add Python to PATH" during installation

### Port 8080 in use
Change port in `backend/app.py` or stop the conflicting process

### Database errors
Delete `database/powerplay.db` and restart to reset

### Import errors
Install dependencies:
```cmd
pip install -r backend/requirements.txt
```

## 📊 Sample Data

The application automatically creates 14 sample products on first run:
- Electronics (iPhone, Samsung, PlayStation, etc.)
- Fashion (Levis, Adidas, Ray-Ban)
- Home (Coffee Maker, Vacuum, Instant Pot)

## 🎨 Customization

### Adding Products
Edit `backend/app.py` in the `init_db()` function

### Styling
Frontend uses Tailwind CSS - classes can be edited in HTML files

### Colors
Primary: `#FF9900` (Orange)
Secondary: `#232F3E` (Navy)

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

PowerPlay E-Commerce Team

## 🙏 Acknowledgments

- Firebase for authentication
- Flask for backend framework
- Tailwind CSS for styling
