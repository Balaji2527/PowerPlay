# PowerPlay E-Commerce - QuickStart Guide

## 🚀 Getting Started

### Step 1: Ensure Application is Running
Your Spring Boot application should be running. Check the terminal for:
```
Started AmazonCloneApplication in X.XXX seconds
```

### Step 2: Access the Application
Open your browser and navigate to:
```
http://localhost:8080/index.html
```

## 📝 Testing the Complete E-Commerce Flow

### Test 1: Shopping Cart Flow (Recommended)

1. **Browse Products**
   - Go to http://localhost:8080/index.html
   - Login with your Firebase credentials
   - View products with stock indicators

2. **Add Items to Cart**
   - Click "Add to Cart" on multiple products
   - Watch the cart badge update in the navigation (orange circle with number)
   - You'll see a green notification "✓ Added to cart!"

3. **View & Manage Cart**
   - Click the cart icon in navigation
   - You'll be taken to http://localhost:8080/cart.html
   - Use + and - buttons to adjust quantities
   - Click "Remove" to delete items
   - See real-time subtotal updates

4. **Checkout Process**
   - Click "Proceed to Checkout"
   - Fill in shipping address (sample data is fine)
   - Select payment method (Card, UPI, or Cash on Delivery)
   - Review order summary on the right
   - Click "Place Order"

5. **Order Confirmation**
   - Success modal appears
   - Click "View Orders"
   - See your order with status "Ordered"
   - Notice stock has decreased on products

### Test 2: Buy Now Flow (Direct Purchase)

1. **Quick Purchase**
   - From homepage, click "Buy Now" on any product
   - Confirm the purchase in the dialog
   - Immediately redirected to Orders page
   - Order is created with unique ID (PWP-XXXXXXXX)
   - Product stock is automatically reduced

### Test 3: Order Management

1. **View Orders**
   - Click "Your Orders" in navigation
   - See all your orders listed

2. **Track Order**
   - Click "Track Package"
   - View delivery status progress

3. **View Receipt**
   - Click "View Receipt"
   - See detailed order information

4. **Cancel Order**
   - Click "Cancel Order" (only available for Ordered/Shipped status)
   - Confirm cancellation
   - Order status changes to "Cancelled"

### Test 4: Stock Management

1. **Check Stock Levels**
   - Products show "X left in stock" on homepage
   - Out of stock items show "Out of Stock" badge
   - Buttons are disabled for out-of-stock items

2. **Test Stock Validation**
   - Try adding more items to cart than available stock
   - System will show error message
   - Order placement is prevented if stock insufficient

## 🎯 Key URLs

| Page | URL | Purpose |
|------|-----|---------|
| Home | http://localhost:8080/index.html | Browse products |
| Login | http://localhost:8080/login.html | User authentication |
| Cart | http://localhost:8080/cart.html | Shopping cart |
| Checkout | http://localhost:8080/payment.html | Payment & order placement |
| Orders | http://localhost:8080/orders.html | View all orders |
| Tracking | http://localhost:8080/tracking.html?id=X | Track specific order |
| Receipt | http://localhost:8080/receipt.html?id=X | View receipt |

## 🧪 Test Scenarios

### Scenario A: Complete Cart Purchase
```
1. Add 3 different products to cart
2. Go to cart
3. Change quantity of one product to 2
4. Remove one product
5. Proceed to checkout
6. Fill form and place order
7. ✅ Result: Multiple orders created, cart cleared, stock reduced
```

### Scenario B: Stock Limit Test
```
1. Find a product with low stock (e.g., 10 items)
2. Try to add 11 items to cart
3. ❌ Expected: Error message
4. Add 5 items instead
5. In cart, try to change quantity to 15
6. ❌ Expected: Error message about stock
```

### Scenario C: Order Cancellation
```
1. Place an order
2. Go to Orders page
3. Click "Cancel Order"
4. Confirm cancellation
5. ✅ Result: Status changes to "Cancelled"
6. Try to cancel a delivered order
7. ❌ Expected: Cannot cancel (button not shown)
```

## 🐛 Troubleshooting

### Problem: Products not loading
**Solution**: Check if Spring Boot backend is running on port 8080

### Problem: Login not working
**Solution**: Ensure Firebase configuration is set up in `js/firebase_config.js`

### Problem: Cart badge not updating
**Solution**: Refresh the page or check browser console for errors

### Problem: "Cannot add to cart"
**Solution**: Check if product is in stock, login first

### Problem: "Failed to place order"
**Solution**: Ensure cart has items and stock is available

## 📊 Database Tables to Check

After testing, you can verify in H2 console (http://localhost:8080/h2-console):

1. **PRODUCTS** - Check stock values decreasing
2. **CART_ITEMS** - See active cart items
3. **ORDERS** - View all placed orders

## ✅ Success Criteria

You'll know everything is working when:

- ✅ You can add products to cart
- ✅ Cart badge shows correct count
- ✅ You can update/remove cart items
- ✅ Checkout process completes successfully
- ✅ Orders appear in "My Orders"
- ✅ Stock decreases after purchase
- ✅ Buy Now creates immediate orders
- ✅ Cancel Order changes status
- ✅ Out of stock products are disabled
- ✅ Stock validation prevents overselling

## 🎉 Congratulations!

You now have a fully functional e-commerce platform with:
- 🛒 Shopping Cart
- 📦 Stock Management
- 💳 Payment Processing
- 📝 Order Management
- ❌ Order Cancellation
- 🔍 Order Tracking
- 🧾 Receipt Generation

Happy Testing! 🚀
