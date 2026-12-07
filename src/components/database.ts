import * as SQLite from 'expo-sqlite';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initPromise: Promise<void> | null = null;

const getDb = (): Promise<SQLite.SQLiteDatabase> => {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('myDatabase.db').catch(
      (error) => {
        dbPromise = null;
        throw error;
      }
    );
  }

  return dbPromise;
};

export type Category = {
  id: number;
  name: string;
};

export type UserRole = 'admin' | 'user';

export type Product = {
  id: number;
  name: string;
  price: number;
  img: string;
  categoryId: number;
};

export type User = {
  id: number;
  username: string;
  password?: string;
  role: UserRole;
  displayName?: string;
  email?: string;
  phone?: string;
  address?: string;
};

export type CartItem = Product & { quantity: number };

export type Order = {
  id: number;
  userId: number;
  total: number;
  createdAt: string;
  recipient?: string;
  phone?: string;
  address?: string;
  paymentMethod?: string;
  status?: string;
};

export type AdminOrder = Order & {
  username?: string;
  userDisplayName?: string;
};

export type OrderItem = {
  id: number;
  productId: number;
  name: string;
  price: number;
  quantity: number;
};

export const initialUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 2,
    username: 'nguyenvana',
    password: '123456',
    role: 'user',
  },
  {
    id: 3,
    username: 'tranthib',
    password: '123456',
    role: 'user',
  },
  {
    id: 4,
    username: 'levanc',
    password: '123456',
    role: 'user',
  },
  {
    id: 5,
    username: 'phamthid',
    password: '123456',
    role: 'user',
  },
  {
    id: 6,
    username: 'testuser',
    password: 'test123',
    role: 'user',
  },
];

const initialCategories: Category[] = [
  { id: 1, name: 'Bánh kem' },
  { id: 2, name: 'Bánh ngọt' },
  { id: 3, name: 'Bánh mặn' },
  { id: 4, name: 'Mũ' },
  { id: 5, name: 'Túi' },
];

  const initialProducts: Product[] = [
  {
    id: 1,
    name: 'Bánh kem dâu',
    price: 250000,
    img: 'banhkemdau',
    categoryId: 1,
  },
  {
    id: 2,
    name: 'Bánh kem đêm sao',
    price: 300000,
    img: 'banhkemdemsao',
    categoryId: 1,
  },
  {
    id: 3,
    name: 'Bánh kem gấu',
    price: 200000,
    img: 'banhkemgau',
    categoryId: 1,
  },
  {
    id: 4,
    name: 'Bánh kem hoa cúc',
    price: 350000,
    img: 'banhkemhoacuc',
    categoryId: 1,
  },
  {
    id: 5,
    name: 'Bánh kem hoa đào',
    price: 400000,
    img: 'banhkemhoadao',
    categoryId: 1,
  },
  {
    id: 6,
    name: 'Bánh kem hoa hướng dương',
    price: 250000,
    img: 'banhkemhoahuongduong',
    categoryId: 1,
  },
  {
    id: 7,
    name: 'Bánh kem nho',
    price: 300000,
    img: 'banhkemnho',
    categoryId: 1,
  },
  {
    id: 8,
    name: 'Bánh kem tulip',
    price: 300000,
    img: 'banhkemtulip',
    categoryId: 1,
  },
];

// Khởi tạo các bảng còn thiếu và bổ sung dữ liệu mẫu nếu chưa có.
export const initDatabase = async (
  onSuccess?: () => void
): Promise<void> => {
  if (initPromise) {
    await initPromise;
    onSuccess?.();
    return;
  }

  initPromise = (async () => {
    const database = await getDb();

    await database.execAsync('PRAGMA foreign_keys = ON;');

    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY,
        name TEXT
      );

      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price REAL,
        img TEXT,
        categoryId INTEGER,
        FOREIGN KEY (categoryId) REFERENCES categories(id)
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT,
        displayName TEXT,
        email TEXT,
        phone TEXT,
        address TEXT
      );

      CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        productId INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        UNIQUE (userId, productId),
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        total REAL NOT NULL,
        createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        recipient TEXT,
        phone TEXT,
        address TEXT,
        paymentMethod TEXT,
        status TEXT DEFAULT 'Chờ xác nhận',
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId INTEGER NOT NULL,
        productId INTEGER NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
      );
    `);

    const userColumns = await database.getAllAsync<{ name: string }>(
      'PRAGMA table_info(users);'
    );
    const existingColumns = new Set(userColumns.map((column) => column.name));
    for (const column of ['displayName', 'email', 'phone', 'address']) {
      if (!existingColumns.has(column)) {
        await database.execAsync(`ALTER TABLE users ADD COLUMN ${column} TEXT;`);
      }
    }
    const orderColumns = await database.getAllAsync<{ name: string }>(
      'PRAGMA table_info(orders);'
    );
    const existingOrderColumns = new Set(orderColumns.map((column) => column.name));
    for (const column of ['recipient', 'phone', 'address', 'paymentMethod', 'status']) {
      if (!existingOrderColumns.has(column)) {
        await database.execAsync(`ALTER TABLE orders ADD COLUMN ${column} TEXT;`);
      }
    }

    const categoryCount = await database.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM categories;'
    );
    if (categoryCount?.count === 0) {
      for (const category of initialCategories) {
        await database.runAsync(
          'INSERT INTO categories (id, name) VALUES (?, ?);',
          [category.id, category.name]
        );
      }
    }

    const productCount = await database.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM products;'
    );
    if (productCount?.count === 0) {
      for (const product of initialProducts) {
        await database.runAsync(
          `INSERT INTO products
           (id, name, price, img, categoryId)
           VALUES (?, ?, ?, ?, ?);`,
          [
            product.id,
            product.name,
            product.price,
            product.img,
            product.categoryId,
          ]
        );
      }
    }

    const userCount = await database.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM users;'
    );
    if (userCount?.count === 0) {
      for (const user of initialUsers) {
        await database.runAsync(
          `INSERT INTO users (username, password, role)
           VALUES (?, ?, ?);`,
          [user.username, user.password ?? '', user.role]
        );
      }
    } else {
      await database.runAsync(
        `INSERT OR IGNORE INTO users (username, password, role)
         VALUES (?, ?, ?);`,
        ['admin', 'admin123', 'admin']
      );
    }

    console.log('Database initialized successfully');
  })().catch((error) => {
    initPromise = null;
    console.error('initDatabase error:', error);
    throw error;
  });

  await initPromise;
  onSuccess?.();
};

// ==================== CATEGORIES ====================

export const fetchCategories = async (): Promise<Category[]> => {
  const database = await getDb();
  return database.getAllAsync<Category>(
    'SELECT * FROM categories ORDER BY name;'
  );
};

// ==================== PRODUCTS ====================

export const fetchProducts = async (): Promise<Product[]> => {
  const database = await getDb();
  return database.getAllAsync<Product>(
    'SELECT * FROM products ORDER BY id DESC;'
  );
};

export const fetchProductById = async (
  id: number
): Promise<Product | null> => {
  const database = await getDb();
  const product = await database.getFirstAsync<Product>(
    'SELECT * FROM products WHERE id = ?;',
    [id]
  );
  return product ?? null;
};

export const addProduct = async (
  product: Omit<Product, 'id'>
): Promise<void> => {
  try {
    const database = await getDb();
    await database.runAsync(
      `INSERT INTO products (name, price, img, categoryId)
       VALUES (?, ?, ?, ?);`,
      [product.name, product.price, product.img, product.categoryId]
    );
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

export const updateProduct = async (
  product: Product
): Promise<void> => {
  try {
    const database = await getDb();

    await database.runAsync(
      `UPDATE products
       SET name = ?, price = ?, categoryId = ?, img = ?
       WHERE id = ?;`,
      [
        product.name,
        product.price,
        product.categoryId,
        product.img,
        product.id,
      ]
    );
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

export const deleteProduct = async (id: number): Promise<void> => {
  try {
    const database = await getDb();
    await database.runAsync(
      'DELETE FROM products WHERE id = ?;',
      [id]
    );
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

export const fetchProductsByCategory = async (
  categoryId: number
): Promise<Product[]> => {
  const database = await getDb();
  return database.getAllAsync<Product>(
    'SELECT * FROM products WHERE categoryId = ? ORDER BY id DESC;',
    [categoryId]
  );
};

export const searchProductsByNameOrCategory = async (
  keyword: string
): Promise<Product[]> => {
  const database = await getDb();
  return database.getAllAsync<Product>(
    `SELECT products.*
     FROM products
     JOIN categories ON products.categoryId = categories.id
     WHERE products.name LIKE ? OR categories.name LIKE ?
     ORDER BY products.id DESC;`,
    [`%${keyword}%`, `%${keyword}%`]
  );
};

// ==================== USERS ====================

export const addCategory = async (name: string): Promise<void> => {
  const database = await getDb();
  const duplicate = await database.getFirstAsync<{ id: number }>(
    'SELECT id FROM categories WHERE name = ? COLLATE NOCASE;',
    [name.trim()]
  );
  if (duplicate) {
    throw new Error('Tên danh mục đã tồn tại.');
  }
  await database.runAsync(
    'INSERT INTO categories (name) VALUES (?);',
    [name.trim()]
  );
};

export const updateCategory = async (category: Category): Promise<void> => {
  const database = await getDb();
  const duplicate = await database.getFirstAsync<{ id: number }>(
    'SELECT id FROM categories WHERE name = ? COLLATE NOCASE AND id != ?;',
    [category.name.trim(), category.id]
  );
  if (duplicate) {
    throw new Error('Tên danh mục đã tồn tại.');
  }
  await database.runAsync(
    'UPDATE categories SET name = ? WHERE id = ?;',
    [category.name.trim(), category.id]
  );
};

export const deleteCategory = async (id: number): Promise<void> => {
  const database = await getDb();
  const product = await database.getFirstAsync<{ id: number }>(
    'SELECT id FROM products WHERE categoryId = ? LIMIT 1;',
    [id]
  );
  if (product) {
    throw new Error('Không thể xóa danh mục đang có sản phẩm.');
  }
  await database.runAsync('DELETE FROM categories WHERE id = ?;', [id]);
};

export const fetchUserById = async (id: number): Promise<User | null> => {
  const database = await getDb();
  const user = await database.getFirstAsync<User>(
    `SELECT id, username, '' AS password, role,
            displayName, email, phone, address
     FROM users WHERE id = ?;`,
    [id]
  );
  return user ?? null;
};

export const updateUserProfile = async (
  id: number,
  profile: Pick<User, 'displayName' | 'email' | 'phone' | 'address'>
): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `UPDATE users
     SET displayName = ?, email = ?, phone = ?, address = ?
     WHERE id = ?;`,
    [
      profile.displayName?.trim() ?? '',
      profile.email?.trim() ?? '',
      profile.phone?.trim() ?? '',
      profile.address?.trim() ?? '',
      id,
    ]
  );
};

export const fetchCart = async (userId: number): Promise<CartItem[]> => {
  const database = await getDb();
  return database.getAllAsync<CartItem>(
    `SELECT products.id, products.name, products.price, products.img,
            products.categoryId, cart_items.quantity
     FROM cart_items
     JOIN products ON products.id = cart_items.productId
     WHERE cart_items.userId = ?
     ORDER BY cart_items.id DESC;`,
    [userId]
  );
};

export const addToCart = async (
  userId: number,
  productId: number
): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO cart_items (userId, productId, quantity)
     VALUES (?, ?, 1)
     ON CONFLICT (userId, productId)
     DO UPDATE SET quantity = quantity + 1;`,
    [userId, productId]
  );
};

export const updateCartQuantity = async (
  userId: number,
  productId: number,
  quantity: number
): Promise<void> => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Số lượng phải lớn hơn 0.');
  }
  const database = await getDb();
  await database.runAsync(
    'UPDATE cart_items SET quantity = ? WHERE userId = ? AND productId = ?;',
    [quantity, userId, productId]
  );
};

export const removeFromCart = async (
  userId: number,
  productId: number
): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    'DELETE FROM cart_items WHERE userId = ? AND productId = ?;',
    [userId, productId]
  );
};

export const placeOrder = async (
  userId: number,
  shipping: {
    recipient: string;
    phone: string;
    address: string;
    paymentMethod?: string;
  }
): Promise<number> => {
  const database = await getDb();
  let orderId = 0;

  await database.withTransactionAsync(async () => {
    const cart = await fetchCart(userId);
    if (cart.length === 0) {
      throw new Error('Giỏ hàng đang trống.');
    }
    if (!shipping.phone.trim() || !shipping.address.trim()) {
      throw new Error('Vui lòng cập nhật số điện thoại và địa chỉ giao hàng.');
    }

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const result = await database.runAsync(
      `INSERT INTO orders (userId, total, createdAt, recipient, phone, address, paymentMethod, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        userId,
        total,
        new Date().toISOString(),
        shipping.recipient.trim(),
        shipping.phone.trim(),
        shipping.address.trim(),
        shipping.paymentMethod?.trim() || 'Thanh toán khi nhận hàng (COD)',
        'Chờ xác nhận',
      ]
    );
    orderId = result.lastInsertRowId;

    for (const item of cart) {
      await database.runAsync(
        `INSERT INTO order_items (orderId, productId, name, price, quantity)
         VALUES (?, ?, ?, ?, ?);`,
        [orderId, item.id, item.name, item.price, item.quantity]
      );
    }

    await database.runAsync('DELETE FROM cart_items WHERE userId = ?;', [userId]);
  });

  return orderId;
};

export const fetchOrders = async (userId: number): Promise<Order[]> => {
  const database = await getDb();
  return database.getAllAsync<Order>(
    'SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC, id DESC;',
    [userId]
  );
};

export const fetchOrder = async (
  userId: number,
  orderId: number
): Promise<{ order: Order; items: OrderItem[] } | null> => {
  const database = await getDb();
  const order = await database.getFirstAsync<Order>(
    'SELECT * FROM orders WHERE id = ? AND userId = ?;',
    [orderId, userId]
  );
  if (!order) {
    return null;
  }
  const items = await database.getAllAsync<OrderItem>(
    'SELECT id, productId, name, price, quantity FROM order_items WHERE orderId = ?;',
    [orderId]
  );
  return { order, items };
};

// ==================== ADMIN ORDERS ====================

export const fetchAllOrders = async (): Promise<AdminOrder[]> => {
  const database = await getDb();
  return database.getAllAsync<AdminOrder>(
    `SELECT orders.*, users.username, users.displayName AS userDisplayName
     FROM orders
     LEFT JOIN users ON orders.userId = users.id
     ORDER BY orders.createdAt DESC, orders.id DESC;`
  );
};

export const fetchOrderAdmin = async (
  orderId: number
): Promise<{ order: AdminOrder; items: OrderItem[] } | null> => {
  const database = await getDb();
  const order = await database.getFirstAsync<AdminOrder>(
    `SELECT orders.*, users.username, users.displayName AS userDisplayName
     FROM orders
     LEFT JOIN users ON orders.userId = users.id
     WHERE orders.id = ?;`,
    [orderId]
  );
  if (!order) {
    return null;
  }
  const items = await database.getAllAsync<OrderItem>(
    'SELECT id, productId, name, price, quantity FROM order_items WHERE orderId = ?;',
    [orderId]
  );
  return { order, items };
};

export const updateOrderStatus = async (
  orderId: number,
  status: string
): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    'UPDATE orders SET status = ? WHERE id = ?;',
    [status, orderId]
  );
};

export const deleteOrder = async (orderId: number): Promise<void> => {
  const database = await getDb();
  await database.withTransactionAsync(async () => {
    await database.runAsync('DELETE FROM order_items WHERE orderId = ?;', [orderId]);
    await database.runAsync('DELETE FROM orders WHERE id = ?;', [orderId]);
  });
};

// Đăng ký tài khoản
export const registerUser = async (
  username: string,
  password: string
): Promise<boolean> => {
  try {
    await initDatabase();
    const database = await getDb();
    const cleanUsername = username.trim();
    const existingUser = await database.getFirstAsync<User>(
      'SELECT * FROM users WHERE username = ? COLLATE NOCASE;',
      [cleanUsername]
    );
    if (existingUser) {
      throw new Error('Tên đăng nhập đã tồn tại!');
    }
    await database.runAsync(
      `INSERT INTO users (username, password, role)
       VALUES (?, ?, ?);`,
      [cleanUsername, password, 'user']
    );
    return true;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};
// Đăng nhập
export const loginUser = async (
  username: string,
  password: string
): Promise<User | null> => {
  try {
    await initDatabase();
    const database = await getDb();

    const user = await database.getFirstAsync<User>(
      `SELECT id, username, role, displayName, email, phone, address
       FROM users
       WHERE username = ? AND password = ?;`,
      [username.trim(), password]
    );

    return user ?? null;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

// Thêm user (dành cho quản trị viên)
export const addUser = async (
  username: string,
  password: string,
  role: UserRole
): Promise<boolean> => {
  try {
    const database = await getDb();
    const existing = await database.getFirstAsync<{ id: number }>(
      'SELECT id FROM users WHERE username = ?;',
      [username.trim()]
    );
    if (existing) {
      return false;
    }

    await database.runAsync(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?);',
      [username.trim(), password, role]
    );

    return true;
  } catch (error) {
    console.error('Error adding user:', error);
    throw error;
  }
};

// Cập nhật user
export const updateUser = async (user: User): Promise<void> => {
  try {
    const database = await getDb();

    await database.runAsync(
      `UPDATE users
       SET username = ?, password = CASE WHEN ? = '' THEN password ELSE ? END, role = ?
       WHERE id = ?;`,
      [user.username, user.password ?? '', user.password ?? '', user.role, user.id]
    );
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

// Xóa user
export const deleteUser = async (id: number): Promise<void> => {
  try {
    const database = await getDb();

    await database.runAsync(
      'DELETE FROM users WHERE id = ?;',
      [id]
    );
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

// Lấy danh sách user
export const fetchUsers = async (): Promise<User[]> => {
  const database = await getDb();
  return database.getAllAsync<User>(
    `SELECT id, username, '' AS password, role,
            displayName, email, phone, address
     FROM users ORDER BY id;`
  );
};

// Lấy user theo thông tin đăng nhập (giữ tương thích code cũ)
export const getUserByCredentials = async (
  username: string,
  password: string
): Promise<User | null> => {
  return loginUser(username, password);
};

// Lấy user theo ID
export const getUserById = async (
  id: number
): Promise<User | null> => {
  try {
    const database = await getDb();

    return await database.getFirstAsync<User>(
      'SELECT * FROM users WHERE id = ?;',
      [id]
    );
  } catch (error) {
    console.error('Error getting user by id:', error);
    return null;
  }
};
