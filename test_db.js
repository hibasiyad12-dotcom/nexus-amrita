import db from './db.js';

db.all('SELECT * FROM users', [], (err, rows) => {
  if (err) {
    console.error(err);
  } else {
    console.log(rows);
  }
});
