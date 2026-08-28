import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const url = 'https://amrita.edu/wp-content/uploads/2024/01/Amrita-Vishwa-Vidyapeetham_Logo.png';
const filePath = path.join(__dirname, 'public', 'amrita-logo.png');

https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
  if (res.statusCode === 200) {
    const file = fs.createWriteStream(filePath);
    res.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log('Downloaded successfully to', filePath);
    });
  } else {
    console.log(`Failed with status code: ${res.statusCode}`);
  }
}).on('error', (err) => {
  console.error('Error:', err);
});
