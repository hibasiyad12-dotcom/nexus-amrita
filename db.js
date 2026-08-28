import sqlite3 from 'sqlite3';
import bcrypt from 'bcrypt';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

export const initDb = () => {
  return new Promise((resolve, reject) => {
    db.serialize(async () => {
      // Users Table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL,
          semester TEXT,
          profile_pic TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      // Attempt to add column for existing databases (ignore error if it exists)
      db.run('ALTER TABLE users ADD COLUMN profile_pic TEXT', (err) => {
         // silently ignore if column already exists
      });
      db.run('ALTER TABLE users ADD COLUMN active_session_id TEXT', (err) => {
         // silently ignore if column already exists
      });
      db.run('ALTER TABLE users ADD COLUMN bio TEXT', (err) => {
         // silently ignore if column already exists
      });

      // Posts Table
      db.run(`
        CREATE TABLE IF NOT EXISTS posts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          category TEXT NOT NULL,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          image_url TEXT,
          media_url TEXT,
          media_type TEXT,
          moderation_status TEXT DEFAULT 'approved',
          flagged_reason TEXT,
          report_count INTEGER DEFAULT 0,
          is_deleted BOOLEAN DEFAULT 0,
          is_admin_post BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);
      
      // Alter table for existing data
      db.run('ALTER TABLE posts ADD COLUMN media_url TEXT', () => {});
      db.run('ALTER TABLE posts ADD COLUMN media_type TEXT', () => {});
      db.run('ALTER TABLE posts ADD COLUMN moderation_status TEXT DEFAULT "approved"', () => {});
      db.run('ALTER TABLE posts ADD COLUMN flagged_reason TEXT', () => {});
      db.run('ALTER TABLE posts ADD COLUMN is_anonymous BOOLEAN DEFAULT 0', () => {});
      db.run('ALTER TABLE comments ADD COLUMN is_anonymous BOOLEAN DEFAULT 0', () => {});

      // Messages Table
      db.run(`
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          sender_id INTEGER NOT NULL,
          receiver_id INTEGER NOT NULL,
          body TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (sender_id) REFERENCES users(id),
          FOREIGN KEY (receiver_id) REFERENCES users(id)
        )
      `);

      // Comments Table
      db.run(`
        CREATE TABLE IF NOT EXISTS comments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          post_id INTEGER NOT NULL,
          user_id INTEGER NOT NULL,
          body TEXT NOT NULL,
          report_count INTEGER DEFAULT 0,
          is_deleted BOOLEAN DEFAULT 0,
          is_admin_comment BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (post_id) REFERENCES posts(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Post Likes Table
      db.run(`
        CREATE TABLE IF NOT EXISTS post_likes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          post_id INTEGER NOT NULL,
          user_id INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(post_id, user_id),
          FOREIGN KEY (post_id) REFERENCES posts(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Reports Table
      db.run(`
        CREATE TABLE IF NOT EXISTS reports (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          target_type TEXT NOT NULL, -- 'post' or 'comment'
          target_id INTEGER NOT NULL,
          reporter_user_id INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(target_type, target_id, reporter_user_id)
        )
      `);

      // Moderation Blocklist Table
      db.run(`
        CREATE TABLE IF NOT EXISTS blocklist (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          word TEXT UNIQUE NOT NULL
        )
      `);

      // Notifications Table
      db.run(`
        CREATE TABLE IF NOT EXISTS notifications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          type TEXT NOT NULL,
          message TEXT NOT NULL,
          link TEXT,
          is_read BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Categories Table
      db.run(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL
        )
      `, () => {
        // Seed default categories
        const defaultCategories = ['Hostel', 'College / Academics', 'Faculty', 'Food', 'Placement'];
        defaultCategories.forEach(cat => {
          db.run(`INSERT OR IGNORE INTO categories (name) VALUES (?)`, [cat]);
        });
      });

      // Seed initial admin user if not exists
      const adminEmail = 'admin@amrita.edu';
      const adminPasswordHash = await bcrypt.hash('181522293643505712012015', 10);
      
      db.get('SELECT id FROM users WHERE email = ?', [adminEmail], (err, row) => {
        if (!row) {
          db.run(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['Admin', adminEmail, adminPasswordHash, 'admin']
          );
        }
      });

      // Seed some default bad words
      const defaultBadWords = ['idiot', 'fool', 'ugly', 'stupid', 'dumb'];
      defaultBadWords.forEach(word => {
        db.run(`INSERT OR IGNORE INTO blocklist (word) VALUES (?)`, [word]);
      });
      
      resolve();
    });
  });
};

export default db;
