// =====================================================
// app.js - GreenCart AngularJS Application
// Module definition + all controllers
// =====================================================

var app = angular.module('GreenCartApp', []);

// ─────────────────────────────────────────────
// Configuration: Base API URL
// ─────────────────────────────────────────────
app.constant('API_URL', 'http://localhost/greencart/backend/');

// ─────────────────────────────────────────────
// AuthController - Login & Register
// ─────────────────────────────────────────────
app.controller('AuthController', function($scope, $http, API_URL) {

    $scope.loginData    = {};
    $scope.registerData = {};
    $scope.authMessage  = '';
    $scope.authError    = false;
    $scope.activeTab    = 'login'; // 'login' or 'register'

    $scope.setTab = function(tab) {
        $scope.activeTab  = tab;
        $scope.authMessage = '';
    };

    // ── Login ──
    $scope.login = function() {
        $scope.authMessage = '';

        // Admin hardcoded check
        if ($scope.loginData.email === 'admin@gmail.com' &&
            $scope.loginData.password === 'admin123') {
            localStorage.setItem('admin', JSON.stringify({ email: 'admin@gmail.com', name: 'Admin' }));
            localStorage.removeItem('user');
            window.location.href = 'admin.html';
            return;
        }

        $http.post(API_URL + 'login.php', $scope.loginData)
            .then(function(res) {
                if (res.data.success) {
                    localStorage.setItem('user', JSON.stringify(res.data.user));
                    localStorage.removeItem('admin');
                    window.location.href = 'index.html';
                } else {
                    $scope.authMessage = res.data.message;
                    $scope.authError   = true;
                }
            })
            .catch(function() {
                $scope.authMessage = 'Server error. Please try again.';
                $scope.authError   = true;
            });
    };

    // ── Register ──
    $scope.register = function() {
        $scope.authMessage = '';

        if ($scope.registerData.password !== $scope.registerData.confirmPassword) {
            $scope.authMessage = 'Passwords do not match.';
            $scope.authError   = true;
            return;
        }

        var payload = {
            name:     $scope.registerData.name,
            email:    $scope.registerData.email,
            password: $scope.registerData.password
        };

        $http.post(API_URL + 'register.php', payload)
            .then(function(res) {
                $scope.authError   = !res.data.success;
                $scope.authMessage  = res.data.message;
                if (res.data.success) {
                    $scope.registerData = {};
                    // Auto-switch to login tab
                    setTimeout(function() { $scope.setTab('login'); $scope.$apply(); }, 1500);
                }
            })
            .catch(function() {
                $scope.authMessage = 'Server error. Please try again.';
                $scope.authError   = true;
            });
    };
});

// ─────────────────────────────────────────────
// MainController - Products, Cart, Orders
// ─────────────────────────────────────────────
app.controller('MainController', function($scope, $http, API_URL) {

    // ── Session ──
    var userData = localStorage.getItem('user');
    $scope.currentUser = userData ? JSON.parse(userData) : null;
    $scope.isLoggedIn  = !!$scope.currentUser;

    // ── State ──
    $scope.products      = [];
    $scope.cart          = [];
    $scope.orders        = [];
    $scope.activeSection = 'shop';  // 'shop' | 'cart' | 'orders'
    $scope.orderMessage  = '';
    $scope.orderError    = false;
    $scope.loadingOrders = false;
    $scope.searchQuery   = '';

    // ── Load Products ──
    $scope.loadProducts = function() {
        $http.get(API_URL + 'getProducts.php')
            .then(function(res) {
                if (res.data.success) {
                    $scope.products = res.data.products;
                }
            })
            .catch(function() {
                console.error('Failed to load products');
            });
    };

    $scope.loadProducts();

    // ── Add to Cart ──
    $scope.addToCart = function(product) {
        if (!$scope.isLoggedIn) {
            alert('Please login to add items to cart.');
            window.location.href = 'auth.html';
            return;
        }

        var existing = $scope.cart.find(function(item) {
            return item.product_id === product.id;
        });

        if (existing) {
            existing.quantity++;
        } else {
            $scope.cart.push({
                product_id: product.id,
                name:       product.name,
                price:      product.price,
                quantity:   1
            });
        }

        // Visual feedback
        $scope.flashAdded = product.id;
        setTimeout(function() { $scope.flashAdded = null; $scope.$apply(); }, 800);
    };

    // ── Remove from Cart ──
    $scope.removeFromCart = function(index) {
        $scope.cart.splice(index, 1);
    };

    // ── Update Quantity ──
    $scope.updateQty = function(item, delta) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            var idx = $scope.cart.indexOf(item);
            $scope.cart.splice(idx, 1);
        }
    };

    // ── Cart Total ──
    $scope.cartTotal = function() {
        return $scope.cart.reduce(function(sum, item) {
            return sum + (item.price * item.quantity);
        }, 0);
    };

    // ── Cart Count ──
    $scope.cartCount = function() {
        return $scope.cart.reduce(function(sum, item) {
            return sum + item.quantity;
        }, 0);
    };

    // ── Place Order ──
    $scope.placeOrder = function() {
        if ($scope.cart.length === 0) {
            $scope.orderMessage = 'Your cart is empty!';
            $scope.orderError   = true;
            return;
        }

        var payload = {
            user_id: $scope.currentUser.id,
            items:   $scope.cart.map(function(item) {
                return {
                    product_id: item.product_id,
                    quantity:   item.quantity
                };
            })
        };

        $http.post(API_URL + 'saveOrder.php', payload)
            .then(function(res) {
                if (res.data.success) {
                    $scope.orderMessage = '✓ Order #' + res.data.order_id + ' placed! Total: ₹' + res.data.total.toFixed(2);
                    $scope.orderError   = false;
                    $scope.cart         = [];
                    // Switch to orders section after 1.5s
                    setTimeout(function() {
                        $scope.showSection('orders');
                        $scope.$apply();
                    }, 1500);
                } else {
                    $scope.orderMessage = res.data.message;
                    $scope.orderError   = true;
                }
            })
            .catch(function() {
                $scope.orderMessage = 'Failed to place order. Try again.';
                $scope.orderError   = true;
            });
    };

    // ── Load Order History ──
    $scope.loadOrders = function() {
        if (!$scope.isLoggedIn) return;
        $scope.loadingOrders = true;

        $http.get(API_URL + 'getOrders.php', { params: { user_id: $scope.currentUser.id } })
            .then(function(res) {
                if (res.data.success) {
                    $scope.orders = res.data.orders;
                }
                $scope.loadingOrders = false;
            })
            .catch(function() {
                $scope.loadingOrders = false;
            });
    };

    // ── Section Navigation ──
    $scope.showSection = function(section) {
        $scope.activeSection = section;
        $scope.orderMessage  = '';
        if (section === 'orders') $scope.loadOrders();
    };

    // ── Logout ──
    $scope.logout = function() {
        localStorage.removeItem('user');
        localStorage.removeItem('admin');
        window.location.href = 'auth.html';
    };
});

// ─────────────────────────────────────────────
// AdminController - Product & Order Management
// ─────────────────────────────────────────────
app.controller('AdminController', function($scope, $http, API_URL) {

    // Guard: redirect if not admin
    var adminData = localStorage.getItem('admin');
    if (!adminData) {
        window.location.href = 'auth.html';
        return;
    }
    $scope.admin       = JSON.parse(adminData);
    $scope.activeTab   = 'products'; // 'products' | 'orders'
    $scope.products    = [];
    $scope.allOrders   = [];
    $scope.newProduct  = {};
    $scope.adminMsg    = '';
    $scope.adminError  = false;

    // ── Load Products ──
    $scope.loadProducts = function() {
        $http.get(API_URL + 'getProducts.php')
            .then(function(res) {
                if (res.data.success) $scope.products = res.data.products;
            });
    };

    // ── Add Product ──
    $scope.addProduct = function() {
        $scope.adminMsg = '';
        if (!$scope.newProduct.name || !$scope.newProduct.price) {
            $scope.adminMsg   = 'Please fill in product name and price.';
            $scope.adminError = true;
            return;
        }

        $http.post(API_URL + 'addProduct.php', $scope.newProduct)
            .then(function(res) {
                $scope.adminError = !res.data.success;
                $scope.adminMsg   = res.data.message;
                if (res.data.success) {
                    $scope.newProduct = {};
                    $scope.loadProducts();
                }
            });
    };

    // ── Delete Product ──
    $scope.deleteProduct = function(productId, productName) {
        if (!confirm('Delete "' + productName + '"?')) return;

        $http.post(API_URL + 'deleteProduct.php', { product_id: productId })
            .then(function(res) {
                $scope.adminError = !res.data.success;
                $scope.adminMsg   = res.data.message;
                if (res.data.success) $scope.loadProducts();
            });
    };

    // ── Load All Orders ──
    $scope.loadAllOrders = function() {
        $http.get(API_URL + 'getAllOrders.php')
            .then(function(res) {
                if (res.data.success) $scope.allOrders = res.data.orders;
            });
    };

    // ── Tab Switch ──
    $scope.switchTab = function(tab) {
        $scope.activeTab = tab;
        $scope.adminMsg  = '';
        if (tab === 'orders') $scope.loadAllOrders();
    };

    // ── Logout ──
    $scope.logout = function() {
        localStorage.removeItem('admin');
        window.location.href = 'auth.html';
    };

    // Init
    $scope.loadProducts();
});
