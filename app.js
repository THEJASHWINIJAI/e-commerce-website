const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: 'major-project-key', resave: false, saveUninitialized: true }));

// Mock Databases
let products = [
    { id: 1, name: "Wireless Headphones", price: 99, desc: "Noise cancelling Bluetooth headphones.", stock: 10 },
    { id: 2, name: "Smart Watch", price: 199, desc: "Track your fitness and sleep.", stock: 5 }
];
let users = [];
let orders = [];

// MIDDLEWARE: Check if user is logged in
const redirectLogin = (req, res, next) => { if (!req.session.userId) res.redirect('/login'); else next(); };

// --- USER ROUTES ---
app.get('/', (req, res) => res.render('dashboard', { products, user: req.session.user }));

app.get('/register', (req, res) => res.render('register'));
app.post('/register', (req, res) => {
    users.push({ id: users.length + 1, ...req.body });
    res.redirect('/login');
});

app.get('/login', (req, res) => res.render('login'));
app.post('/login', (req, res) => {
    const user = users.find(u => u.email === req.body.email && u.password === req.body.password);
    if (user) { 
        req.session.userId = user.id; 
        req.session.user = user.name;
        res.redirect('/'); 
    } else { res.send("Invalid Credentials"); }
});

app.get('/product/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);
    res.render('product', { product });
});

app.post('/add-to-cart', (req, res) => {
    if (!req.session.cart) req.session.cart = [];
    req.session.cart.push(req.body.productId);
    res.redirect('/cart');
});

app.get('/cart', (req, res) => {
    let cartItems = products.filter(p => req.session.cart?.includes(p.id.toString()));
    res.render('cart', { cartItems });
});

app.post('/place-order', (req, res) => {
    orders.push({ user: req.session.user, items: req.session.cart, status: "Pending (COD)", date: new Date().toLocaleDateString() });
    req.session.cart = [];
    res.render('orders', { orders: orders.filter(o => o.user === req.session.user), msg: "Order Placed Successfully!" });
});

app.get('/logout', (req, res) => { req.session.destroy(); res.redirect('/login'); });

// --- ADMIN ROUTES ---
app.get('/admin', (req, res) => res.render('admin', { products, orders, customers: users }));

app.post('/admin/add-product', (req, res) => {
    products.push({ id: products.length + 1, name: req.body.name, price: req.body.price, desc: req.body.desc });
    res.redirect('/admin');
});

app.listen(3000, () => console.log('Server running at http://localhost:3000'));