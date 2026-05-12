import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, copyFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbDir = join(__dirname);
const dbPath = join(dbDir, 'petopia.db');
const backupPath = join(dbDir, 'database.json.bak');

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Backup existing JSON database if not already backed up
const jsonPath = join(dbDir, 'database.json');
if (existsSync(jsonPath) && !existsSync(backupPath)) {
  try {
    copyFileSync(jsonPath, backupPath);
    console.log('Backed up existing database.json to database.json.bak');
  } catch (e) {
    console.log('Could not backup database.json:', e.message);
  }
}

// Initialize schema
export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      phone TEXT UNIQUE NOT NULL,
      passwordHash TEXT DEFAULT '',
      name TEXT NOT NULL,
      avatar TEXT DEFAULT '',
      role TEXT DEFAULT 'owner',
      creditScore INTEGER DEFAULT 100,
      points INTEGER DEFAULT 100,
      walletBalance REAL DEFAULT 0,
      addresses TEXT DEFAULT '[]',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pets (
      id TEXT PRIMARY KEY,
      ownerId TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT DEFAULT '其他',
      breed TEXT DEFAULT '',
      gender TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      vaccineCert TEXT DEFAULT '',
      medical TEXT DEFAULT '',
      personality TEXT DEFAULT '',
      age TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (ownerId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS caregivers (
      id TEXT PRIMARY KEY,
      userId TEXT UNIQUE NOT NULL,
      name TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      idCard TEXT DEFAULT '',
      idCardHandheld TEXT DEFAULT '',
      backgroundCheckDoc TEXT DEFAULT '',
      vaccineCert TEXT DEFAULT '',
      certified INTEGER DEFAULT 0,
      bio TEXT DEFAULT '',
      rating REAL DEFAULT 0,
      totalOrders INTEGER DEFAULT 0,
      distance TEXT DEFAULT '0 mi',
      certifiedAt TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      ownerId TEXT NOT NULL,
      caregiverId TEXT,
      petIds TEXT DEFAULT '[]',
      petNames TEXT DEFAULT '[]',
      serviceType TEXT DEFAULT 'feed',
      serviceConfig TEXT DEFAULT '{}',
      address TEXT DEFAULT '',
      scheduledTime TEXT DEFAULT '',
      specialNeedType TEXT DEFAULT 'none',
      otherNeedDesc TEXT DEFAULT '',
      customTip REAL DEFAULT 0,
      camPrice REAL DEFAULT 0,
      status TEXT DEFAULT 'pending',
      sopStage TEXT DEFAULT 'pending',
      price REAL DEFAULT 0,
      holidaySurcharge REAL DEFAULT 0,
      totalPrice REAL DEFAULT 0,
      isHoliday INTEGER DEFAULT 0,
      riskExceed INTEGER DEFAULT 0,
      videoUrl TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      completedAt TEXT,
      FOREIGN KEY (ownerId) REFERENCES users(id),
      FOREIGN KEY (caregiverId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      balance REAL DEFAULT 0,
      description TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      participants TEXT DEFAULT '[]',
      lastMessage TEXT DEFAULT '',
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversationId TEXT NOT NULL,
      senderId TEXT NOT NULL,
      content TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (conversationId) REFERENCES conversations(id),
      FOREIGN KEY (senderId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      authorId TEXT NOT NULL,
      content TEXT DEFAULT '',
      images TEXT DEFAULT '[]',
      videos TEXT DEFAULT '[]',
      tags TEXT DEFAULT '[]',
      likes INTEGER DEFAULT 0,
      likedBy TEXT DEFAULT '[]',
      type TEXT DEFAULT 'normal',
      deleted INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (authorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      postId TEXT NOT NULL,
      authorId TEXT NOT NULL,
      authorName TEXT DEFAULT '',
      authorAvatar TEXT DEFAULT '',
      content TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (postId) REFERENCES posts(id),
      FOREIGN KEY (authorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS market (
      id TEXT PRIMARY KEY,
      sellerId TEXT NOT NULL,
      title TEXT DEFAULT '',
      description TEXT DEFAULT '',
      price REAL DEFAULT 0,
      priceType TEXT DEFAULT 'cash',
      images TEXT DEFAULT '[]',
      status TEXT DEFAULT 'available',
      tag TEXT DEFAULT 'sale',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (sellerId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS follows (
      id TEXT PRIMARY KEY,
      followerId TEXT NOT NULL,
      followingId TEXT NOT NULL,
      createdAt TEXT DEFAULT (datetime('now')),
      UNIQUE(followerId, followingId)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      authorId TEXT NOT NULL,
      targetId TEXT NOT NULL,
      rating INTEGER DEFAULT 5,
      content TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_pets_ownerId ON pets(ownerId);
    CREATE INDEX IF NOT EXISTS idx_orders_ownerId ON orders(ownerId);
    CREATE INDEX IF NOT EXISTS idx_orders_caregiverId ON orders(caregiverId);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_transactions_userId ON transactions(userId);
    CREATE INDEX IF NOT EXISTS idx_messages_conversationId ON messages(conversationId);
    CREATE INDEX IF NOT EXISTS idx_posts_authorId ON posts(authorId);
    CREATE INDEX IF NOT EXISTS idx_market_sellerId ON market(sellerId);
  `);

  // Migration: Add missing columns to existing tables
  const migrateTable = (table, column, type) => {
    try {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
      console.log(`Migrated: Added ${column} to ${table}`);
    } catch (e) {
      // Column already exists or other error - ignore
    }
  };

  // Posts table migrations
  migrateTable('posts', 'videos', 'TEXT DEFAULT \'[]\'');
  migrateTable('posts', 'likedBy', 'TEXT DEFAULT \'[]\'');
  migrateTable('posts', 'type', 'TEXT DEFAULT \'normal\'');
  migrateTable('posts', 'deleted', 'INTEGER DEFAULT 0');
  migrateTable('posts', 'updatedAt', 'TEXT');

  // Comments table migrations
  migrateTable('comments', 'authorName', 'TEXT DEFAULT \'\'');
  migrateTable('comments', 'authorAvatar', 'TEXT DEFAULT \'\'');

  // Market table migrations
  migrateTable('market', 'priceType', 'TEXT DEFAULT \'cash\'');
  migrateTable('market', 'tag', 'TEXT DEFAULT \'sale\'');
  migrateTable('market', 'images', 'TEXT DEFAULT \'[]\'');

  // Users table migrations
  migrateTable('users', 'favorites', 'TEXT DEFAULT \'[]\'');

  // Conversations table migrations
  migrateTable('conversations', 'type', 'TEXT DEFAULT \'private\'');

  // Orders table migrations
  migrateTable('orders', 'serviceLog', 'TEXT DEFAULT \'\'');
  migrateTable('orders', 'orderType', 'TEXT DEFAULT \'caregiver\'');
  migrateTable('orders', 'storeId', 'TEXT DEFAULT \'\'');
  migrateTable('orders', 'boardingFee', 'REAL DEFAULT 0');
  migrateTable('orders', 'pickupFee', 'REAL DEFAULT 0');
  migrateTable('orders', 'productsTotal', 'REAL DEFAULT 0');
  migrateTable('orders', 'insuranceFee', 'REAL DEFAULT 0');
  migrateTable('orders', 'pickupEnabled', 'INTEGER DEFAULT 0');
  migrateTable('orders', 'selectedProducts', 'TEXT DEFAULT \'{}\'');

  // Reviews table migrations
  migrateTable('reviews', 'tags', 'TEXT DEFAULT \'[]\'');
  migrateTable('reviews', 'dimensionRatings', 'TEXT DEFAULT \'{}\'');

  // Caregivers table migrations
  migrateTable('caregivers', 'reviewCount', 'INTEGER DEFAULT 0');

  // Pet stores table
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS pet_stores (
        id TEXT PRIMARY KEY,
        userId TEXT,
        name TEXT NOT NULL,
        avatar TEXT DEFAULT '',
        photos TEXT DEFAULT '[]',
        address TEXT DEFAULT '',
        phone TEXT DEFAULT '',
        bio TEXT DEFAULT '',
        serviceTypes TEXT DEFAULT '["boarding","pickup"]',
        rating REAL DEFAULT 0,
        totalOrders INTEGER DEFAULT 0,
        reviewCount INTEGER DEFAULT 0,
        openingHours TEXT DEFAULT '{"weekday":"09:00-21:00","weekend":"10:00-22:00"}',
        certified INTEGER DEFAULT 0,
        createdAt TEXT DEFAULT (datetime('now')),
        updatedAt TEXT DEFAULT (datetime('now'))
      )
    `);
    console.log('Created pet_stores table');
  } catch (e) {
    // Table already exists
  }

  // Pet store products table
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS store_products (
        id TEXT PRIMARY KEY,
        storeId TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        price REAL DEFAULT 0,
        originalPrice REAL DEFAULT 0,
        images TEXT DEFAULT '[]',
        stock INTEGER DEFAULT 100,
        category TEXT DEFAULT 'food',
        createdAt TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (storeId) REFERENCES pet_stores(id)
      )
    `);
    console.log('Created store_products table');
  } catch (e) {
    // Table already exists
  }

  // Follows table
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS follows (
        id TEXT PRIMARY KEY,
        followerId TEXT NOT NULL,
        followingId TEXT NOT NULL,
        createdAt TEXT DEFAULT (datetime('now')),
        UNIQUE(followerId, followingId)
      )
    `);
    console.log('Created follows table');
  } catch (e) {
    // Table already exists or other error
  }

  // Seed pet stores data if table is empty
  const storeCount = db.prepare('SELECT COUNT(*) as count FROM pet_stores').get();
  if (storeCount.count === 0) {
    const seedStores = [
      {
        id: 'store001',
        name: '萌爪宠物乐园',
        avatar: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=200',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800',
          'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800',
          'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800',
          'https://images.unsplash.com/photo-1601758174491-45d9c4c9d3f3?w=800'
        ]),
        address: '朝阳区建国路88号SOHO现代城B座1层',
        phone: '010-88888801',
        bio: '专业宠物寄养中心，提供24小时贴心服务。拥有独立寄养空间、中央空调、新风系统，让您的爱宠住得舒适。',
        serviceTypes: JSON.stringify(['boarding', 'pickup', 'grooming']),
        rating: 4.8,
        totalOrders: 328,
        reviewCount: 156,
        certified: 1
      },
      {
        id: 'store002',
        name: '汪星人客栈',
        avatar: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
          'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=800',
          'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800'
        ]),
        address: '海淀区中关村大街12号当代商城3层',
        phone: '010-88888802',
        bio: '专注犬只寄养二十年，拥有专业训犬师团队。提供上门接送、定制食谱、全天候视频监控服务。',
        serviceTypes: JSON.stringify(['boarding', 'pickup', 'training']),
        rating: 4.6,
        totalOrders: 256,
        reviewCount: 98,
        certified: 1
      },
      {
        id: 'store003',
        name: '猫咪共和国',
        avatar: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=200',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800',
          'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=800',
          'https://images.unsplash.com/photo-1598935898639-81586f7d2129?w=800',
          'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800'
        ]),
        address: '东城区东直门外大街46号东方银座B1层',
        phone: '010-88888803',
        bio: '专为猫咪打造的高端寄养空间。每个房间配备猫爬架、观景窗、私密睡眠舱。24小时恒温恒氧，让猫咪享受皇室待遇。',
        serviceTypes: JSON.stringify(['boarding', 'pickup', 'spa']),
        rating: 4.9,
        totalOrders: 189,
        reviewCount: 87,
        certified: 1
      },
      {
        id: 'store004',
        name: '爱宠生活馆',
        avatar: 'https://images.unsplash.com/photo-1587764379873-97837921fd44?w=200',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1587764379873-97837921fd44?w=800',
          'https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?w=800',
          'https://images.unsplash.com/photo-1625794084867-8ddd239946b1?w=800',
          'https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a?w=800'
        ]),
        address: '西城区金融街18号金融中心2层',
        phone: '010-88888804',
        bio: '综合型宠物生活馆，提供寄养、洗澡、美容、宠物商品一站式服务。进口天然粮专区，放心选购。',
        serviceTypes: JSON.stringify(['boarding', 'pickup', 'grooming', 'shop']),
        rating: 4.5,
        totalOrders: 412,
        reviewCount: 203,
        certified: 1
      },
      {
        id: 'store005',
        name: '毛孩子托儿所',
        avatar: 'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?w=200',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?w=800',
          'https://images.unsplash.com/photo-1558788353-f76d92427f16?w=800',
          'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?w=800',
          'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800'
        ]),
        address: '丰台区马家堡西路22号时代风帆2层',
        phone: '010-88888805',
        bio: '社区型宠物寄养，家一样的温暖。店主是资深铲屎官，理解每一只宠物的需求。价格实惠，服务贴心。',
        serviceTypes: JSON.stringify(['boarding', 'pickup']),
        rating: 4.7,
        totalOrders: 178,
        reviewCount: 65,
        certified: 1
      }
    ];

    const insertStore = db.prepare(`
      INSERT INTO pet_stores (id, name, avatar, photos, address, phone, bio, serviceTypes, rating, totalOrders, reviewCount, certified)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const store of seedStores) {
      insertStore.run(store.id, store.name, store.avatar, store.photos, store.address, store.phone, store.bio, store.serviceTypes, store.rating, store.totalOrders, store.reviewCount, store.certified);
    }
    console.log('Seeded pet stores data');

    // Seed store products
    const seedProducts = [
      { id: 'prod001', storeId: 'store001', name: '皇家宠物奶糕', description: '幼猫幼犬专用，营养均衡', price: 128, originalPrice: 158, images: JSON.stringify(['https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400']), stock: 50, category: 'food' },
      { id: 'prod002', storeId: 'store001', name: '全自动饮水机', description: '循环活水，激发宠物饮水欲', price: 199, originalPrice: 259, images: JSON.stringify(['https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400']), stock: 30, category: 'supplies' },
      { id: 'prod003', storeId: 'store001', name: '智能定时喂食器', description: '手机APP控制，定时定量', price: 299, originalPrice: 399, images: JSON.stringify(['https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400']), stock: 25, category: 'supplies' },
      { id: 'prod004', storeId: 'store002', name: '天然鲜肉狗粮10kg', description: '牛肉配方，增强免疫力', price: 358, originalPrice: 428, images: JSON.stringify(['https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400']), stock: 40, category: 'food' },
      { id: 'prod005', storeId: 'store002', name: '户外牵引绳套装', description: '防爆冲设计，安全舒适', price: 89, originalPrice: 129, images: JSON.stringify(['https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400']), stock: 60, category: 'supplies' },
      { id: 'prod006', storeId: 'store003', name: '猫薄荷玩具礼盒', description: '天然安全，猫咪疯狂迷恋', price: 68, originalPrice: 88, images: JSON.stringify(['https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400']), stock: 80, category: 'toys' },
      { id: 'prod007', storeId: 'store003', name: '高端猫爬架', description: '实木材质，多层设计', price: 899, originalPrice: 1199, images: JSON.stringify(['https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=400']), stock: 10, category: 'furniture' },
      { id: 'prod008', storeId: 'store004', name: '进口天然猫粮', description: '无谷物配方，关爱肠胃', price: 268, originalPrice: 318, images: JSON.stringify(['https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400']), stock: 45, category: 'food' },
      { id: 'prod009', storeId: 'store004', name: '宠物外出背包', description: '透气舒适，大容量设计', price: 159, originalPrice: 199, images: JSON.stringify(['https://images.unsplash.com/photo-1587764379873-97837921fd44?w=400']), stock: 35, category: 'supplies' },
      { id: 'prod010', storeId: 'store005', name: '小狗尿垫训练套装', description: '快速吸水，除臭抑菌', price: 49, originalPrice: 69, images: JSON.stringify(['https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400']), stock: 100, category: 'supplies' }
    ];

    const insertProduct = db.prepare(`
      INSERT INTO store_products (id, storeId, name, description, price, originalPrice, images, stock, category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const product of seedProducts) {
      insertProduct.run(product.id, product.storeId, product.name, product.description, product.price, product.originalPrice, product.images, product.stock, product.category);
    }
    console.log('Seeded store products data');
  }

  // Seed caregivers data if table is empty
  const caregiverCount = db.prepare('SELECT COUNT(*) as count FROM caregivers').get();
  if (caregiverCount.count === 0) {
    const seedCaregivers = [
      {
        id: 'cg001',
        userId: 'user_cg001',
        name: '李婷婷',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=litting',
        bio: '资深猫奴，5年宠托经验。擅长猫咪日常护理、喂药，熟悉各类猫咪性格。',
        rating: 4.9,
        totalOrders: 328,
        distance: '0.8',
        reviewCount: 156,
        certified: 1
      },
      {
        id: 'cg002',
        userId: 'user_cg002',
        name: '王建国',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangjianguo',
        bio: '专业训犬师，擅长狗狗行为纠正。耐心满分，让每只狗狗都乖乖听话。',
        rating: 4.7,
        totalOrders: 256,
        distance: '1.5',
        reviewCount: 98,
        certified: 1
      },
      {
        id: 'cg003',
        userId: 'user_cg003',
        name: '张小燕',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangxiaoyan',
        bio: '动物医学专业背景，持证宠物护士。提供专业伤口护理、健康监测服务。',
        rating: 5.0,
        totalOrders: 189,
        distance: '2.3',
        reviewCount: 87,
        certified: 1
      },
      {
        id: 'cg004',
        userId: 'user_cg004',
        name: '陈大明',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chendaming',
        bio: '全品类宠托师，猫狗鼠兔都能照顾。有急救技能，紧急情况不慌张。',
        rating: 4.6,
        totalOrders: 412,
        distance: '4.2',
        reviewCount: 203,
        certified: 1
      },
    ];

    const insertCaregiverUser = db.prepare(`
      INSERT OR IGNORE INTO users (id, phone, name, avatar, role, creditScore, points)
      VALUES (?, ?, ?, ?, 'caregiver', 100, 100)
    `);

    const insertCaregiver = db.prepare(`
      INSERT INTO caregivers (id, userId, name, avatar, bio, rating, totalOrders, distance, reviewCount, certified)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const cg of seedCaregivers) {
      insertCaregiverUser.run(cg.userId, `1380000${cg.id.slice(-3)}`, cg.name, cg.avatar);
      insertCaregiver.run(cg.id, cg.userId, cg.name, cg.avatar, cg.bio, cg.rating, cg.totalOrders, cg.distance, cg.reviewCount, cg.certified);
    }
    console.log('Seeded caregivers data');
  }

  console.log('SQLite database initialized');
}

// Session store (in-memory is fine for sessions)
export const sessions = new Map();

// Helper to generate IDs
export function generateId(prefix) {
  return `${prefix}${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
}

// JSON parse helper for stored JSON strings
export function parseJson(str, defaultValue = []) {
  try {
    return JSON.parse(str);
  } catch {
    return defaultValue;
  }
}

// Serialize value for storage
export function serialize(val) {
  if (typeof val === 'object') {
    return JSON.stringify(val);
  }
  return val;
}

export default db;