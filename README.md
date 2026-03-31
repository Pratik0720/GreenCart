# 🛒 GreenCart — Full Stack Grocery Ordering Web App

GreenCart is a dynamic full-stack web application that allows users to browse grocery products, manage a cart, place orders, and track order history. The system also includes an admin panel for managing products and monitoring orders.

---

## 🚀 Features

### 👤 User Features

* 🔐 User Registration & Login (secure password hashing)
* 🛍️ Browse products dynamically
* 🛒 Add to cart with quantity management
* 📦 Place orders
* 📜 View order history
* 🔓 Logout functionality
* 🔒 Session handling using localStorage

---

### 👨‍💼 Admin Features

* 🔑 Admin login (role-based access)
* ➕ Add new products
* 🗑️ Delete products
* 📊 View all orders
* 📦 Monitor user activity

---

## 🧱 Tech Stack

| Layer    | Technology                       |
| -------- | -------------------------------- |
| Frontend | HTML, CSS, JavaScript, AngularJS |
| Backend  | PHP (Core PHP)                   |
| Database | MySQL                            |
| Server   | XAMPP (Apache + MySQL)           |

---

## 🗄️ Database Schema

* **users** (id, name, email, password)
* **products** (id, name, price)
* **orders** (id, user_id, total, created_at)
* **order_items** (id, order_id, product_id, quantity)

---

## ⚙️ How It Works

1. User registers and logs in
2. Products are fetched dynamically from backend
3. User adds items to cart
4. Order is placed and stored in database
5. User can view past orders
6. Admin manages products and views all orders

---

## 📁 Project Structure

```
greencart/
├── backend/
│   ├── db.php
│   ├── register.php
│   ├── login.php
│   ├── getProducts.php
│   ├── saveOrder.php
│   ├── getOrders.php
│   ├── addProduct.php
│   ├── deleteProduct.php
│   ├── getAllOrders.php
│
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│
├── assets/
```

---

## 🛠️ Setup Instructions

1. Install XAMPP
2. Start Apache & MySQL
3. Place project folder in:

   ```
   C:\xampp\htdocs\
   ```
4. Import database using phpMyAdmin
5. Open browser:

   ```
   http://localhost/greencart/frontend/index.html
   ```

---

## 🔐 Security Features

* Password hashing using `password_hash()`
* Password verification using `password_verify()`
* Basic session management using localStorage

---

## 🎯 Key Concepts Used

* REST-like API development (PHP)
* AngularJS data binding (`ng-repeat`, `ng-model`)
* Client-server communication using `$http`
* CRUD operations
* Relational database design

---

## 📸 Demo (Optional)

*Add screenshots or GIFs here*

---

## 🌟 Future Improvements

* Payment gateway integration
* JWT-based authentication
* Responsive UI (Bootstrap / Tailwind)
* Search & filtering
* Admin dashboard analytics

---

## 👨‍💻 Author

**Pratik Gangurde**

* 🎓 Computer Engineering Student
* 💻 Android & Web Developer
* 🔗 LinkedIn: https://linkedin.com/in/pratik-gangurde-299b7431b

---

## ⭐ If you like this project

Give it a ⭐ on GitHub and share your feedback!
