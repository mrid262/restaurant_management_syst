const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'restaurant_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database error:', err.message);
  } else {
    console.log('✅ Database connected!');
  }
});

// ==========================================
// ROUTES (ALL BEFORE app.listen!)
// ==========================================

// Basic
app.get('/', (req, res) => {
  res.json({ message: 'API running!' });
});

// PRODUCTS
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name as category_name, c.station 
      FROM products p 
      JOIN categories c ON p.category_id = c.id
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/auth/register', async (req, res) => {
  const { email, password, role, firstName, lastName, phone, salary } = req.body;
  
  try {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const userResult = await pool.query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
      [email, hashedPassword, role]
    );
    
    const userId = userResult.rows[0].id;
    
    // Create employee
    await pool.query(
      'INSERT INTO employees (user_id, first_name, last_name, phone, salary) VALUES ($1, $2, $3, $4, $5)',
      [userId, firstName, lastName, phone || null, salary || null]
    );
    
    res.status(201).json({ message: 'Employee created', userId });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/products', async (req, res) => {
  const { categoryId, name, description, price, cost, costPrice, isAvailable } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO products (category_id, name, description, price, cost_price, is_available) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [categoryId, name, description, price, costPrice || cost || 0, isAvailable !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, price, isAvailable } = req.body;
  try {
    const result = await pool.query(
      'UPDATE products SET name = $1, description = $2, price = $3, is_available = $4 WHERE id = $5 RETURNING *',
      [name, description, price, isAvailable, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// TABLES
app.get('/api/tables', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tables ORDER BY table_number');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/tables/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE tables SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tables', async (req, res) => {
  const { tableNumber, capacity, location } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO tables (table_number, capacity, location) VALUES ($1, $2, $3) RETURNING *',
      [tableNumber, capacity, location]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CATEGORIES
app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/categories', async (req, res) => {
  const { name, type, station } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO categories (name, type, station) VALUES ($1, $2, $3) RETURNING *',
      [name, type, station]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AUTH
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const bcrypt = require('bcryptjs');
    const valid = await bcrypt.compare(password, user.password_hash);
    
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { userId: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const result = await pool.query('SELECT id, email, role FROM users WHERE id = $1', [decoded.userId]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// EMPLOYEES
app.get('/api/employees', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.*, u.email, u.role, u.is_active 
      FROM employees e 
      JOIN users u ON e.user_id = u.id
      ORDER BY e.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { email, password, role, firstName, lastName, phone, salary } = req.body;
  
  try {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const userResult = await pool.query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
      [email, hashedPassword, role]
    );
    
    const userId = userResult.rows[0].id;
    
    await pool.query(
      'INSERT INTO employees (user_id, first_name, last_name, phone, salary) VALUES ($1, $2, $3, $4, $5)',
      [userId, firstName, lastName, phone || null, salary || null]
    );
    
    res.status(201).json({ message: 'Employee created', userId });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/employees/:id', async (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, phone, salary, isActive } = req.body;
  
  try {
    await pool.query(
      'UPDATE employees SET first_name = $1, last_name = $2, phone = $3, salary = $4 WHERE id = $5',
      [firstName, lastName, phone, salary, id]
    );
    
    if (isActive !== undefined) {
      await pool.query(
        'UPDATE users SET is_active = $1 WHERE id = (SELECT user_id FROM employees WHERE id = $2)',
        [isActive, id]
      );
    }
    
    res.json({ message: 'Employee updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ORDERS
app.get('/api/orders', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT o.*, t.table_number, e.first_name as waiter_name 
      FROM orders o 
      JOIN tables t ON o.table_id = t.id 
      LEFT JOIN employees e ON o.waiter_id = e.id
      ORDER BY o.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    const itemsResult = await pool.query(`
      SELECT oi.*, p.name as product_name 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = $1
    `, [req.params.id]);
    
    res.json({ ...orderResult.rows[0], items: itemsResult.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  const { tableId, waiterId, items, notes } = req.body;
  
  try {
    const date = new Date().toISOString().slice(0,10).replace(/-/g,'');
    const countResult = await pool.query("SELECT COUNT(*) FROM orders WHERE created_at::date = CURRENT_DATE");
    const count = parseInt(countResult.rows[0].count) + 1;
    const orderNumber = `ORD-${date}-${count.toString().padStart(3, '0')}`;
    
    let totalAmount = 0;
    for (const item of items) {
      const product = await pool.query('SELECT price FROM products WHERE id = $1', [item.productId]);
      totalAmount += parseFloat(product.rows[0].price) * item.quantity;
    }
    
    const orderResult = await pool.query(
      'INSERT INTO orders (table_id, waiter_id, order_number, total_amount, notes) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [tableId, waiterId, orderNumber, totalAmount, notes || '']
    );
    
    const orderId = orderResult.rows[0].id;
    
    for (const item of items) {
      const product = await pool.query('SELECT price, category_id FROM products WHERE id = $1', [item.productId]);
      const category = await pool.query('SELECT station FROM categories WHERE id = $1', [product.rows[0].category_id]);
      
      await pool.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price, station, notes) VALUES ($1, $2, $3, $4, $5, $6)',
        [orderId, item.productId, item.quantity, product.rows[0].price, category.rows[0].station, item.specialInstructions || '']
      );
    }
    
    await pool.query('UPDATE tables SET status = $1 WHERE id = $2', ['occupied', tableId]);
    
    res.status(201).json({ message: 'Order created', order: orderResult.rows[0] });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/orders/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ORDER ITEMS (Kitchen/Bar)
app.get('/api/order-items/station/:station', async (req, res) => {
  const { station } = req.params;
  try {
    const result = await pool.query(`
      SELECT oi.*, p.name as product_name, o.table_id, o.order_number, o.created_at as order_time
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      JOIN orders o ON oi.order_id = o.id 
      WHERE oi.station = $1 AND oi.status IN ('pending', 'preparing', 'ready')
      ORDER BY o.created_at ASC
    `, [station]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/order-items/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE order_items SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// REPORTS
app.get('/api/reports/dashboard', async (req, res) => {
  try {
    const todaySales = await pool.query("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE created_at::date = CURRENT_DATE AND status != 'cancelled'");
    const todayOrders = await pool.query("SELECT COUNT(*) as count FROM orders WHERE created_at::date = CURRENT_DATE");
    const activeOrders = await pool.query("SELECT COUNT(*) as count FROM orders WHERE status IN ('pending', 'preparing', 'ready')");
    const pendingKitchen = await pool.query("SELECT COUNT(*) as count FROM order_items WHERE station = 'kitchen' AND status = 'pending'");
    const pendingBar = await pool.query("SELECT COUNT(*) as count FROM order_items WHERE station = 'bar' AND status = 'pending'");
    
    res.json({
      todaySales: parseFloat(todaySales.rows[0].total),
      todayOrders: parseInt(todayOrders.rows[0].count),
      activeOrders: parseInt(activeOrders.rows[0].count),
      pendingKitchen: parseInt(pendingKitchen.rows[0].count),
      pendingBar: parseInt(pendingBar.rows[0].count),
      lowStockItems: 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// START SERVER (MUST BE LAST!)
// ==========================================

app.listen(PORT, () => {
  console.log(`Server on port ${PORT}`);
});

// ============================================
// DELETE PRODUCT
// ============================================
app.delete('/api/products/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// UPDATE TABLE STATUS (free/occupy table)
// ============================================
app.put('/api/tables/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE tables SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update table status error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// PROCESS PAYMENT
// ============================================
app.post('/api/orders/:id/payment', async (req, res) => {
  const { paymentMethod, tipAmount, discountAmount } = req.body;
  try {
    const orderResult = await pool.query(
      'SELECT * FROM orders WHERE id = $1',
      [req.params.id]
    );
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    const order = orderResult.rows[0];
    const subtotal = parseFloat(order.total_amount || 0);
    const tax = subtotal * 0.1;
    const tip = parseFloat(tipAmount) || 0;
    const discount = parseFloat(discountAmount) || 0;
    const finalTotal = subtotal + tax + tip - discount;
    
    const result = await pool.query(
      `UPDATE orders 
       SET status = 'paid', 
           payment_method = $1,
           tip_amount = $2,
           discount_amount = $3,
           final_total = $4
       WHERE id = $5 RETURNING *`,
      [paymentMethod, tip, discount, finalTotal, req.params.id]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ error: error.message });
  }
});
// ============================================
// GET ORDERS WITH ITEMS (for cashier)
// ============================================
app.get('/api/orders', async (req, res) => {
  try {
    const ordersResult = await pool.query(
      'SELECT o.*, t.table_number FROM orders o JOIN tables t ON o.table_id = t.id ORDER BY o.created_at DESC'
    );
    
    const orders = await Promise.all(
      ordersResult.rows.map(async (order) => {
        const itemsResult = await pool.query(
          `SELECT oi.*, p.name as product_name, p.price as product_price 
           FROM order_items oi 
           JOIN products p ON oi.product_id = p.id 
           WHERE oi.order_id = $1`,
          [order.id]
        );
        return {
          ...order,
          items: itemsResult.rows,
        };
      })
    );
    
    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// UPDATE ORDER STATUS (cashier marks paid)
// ============================================
app.put('/api/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: error.message });
  }
});