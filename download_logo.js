import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function download() {
  try {
    const url = 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Amrita-vishwa-vidyapeetham-logo.svg';
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const filePath = path.join(__dirname, 'public', 'amrita-logo.svg');
    fs.writeFileSync(filePath, buffer);
    console.log('Downloaded successfully to', filePath);
  } catch (err) {
    console.error('Failed to download:', err);
  }
}

download();
