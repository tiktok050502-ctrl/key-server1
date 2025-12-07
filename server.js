// server.js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Giả lập Database trong bộ nhớ 
// (Lưu ý: Dữ liệu sẽ mất khi Server khởi động lại. Cần dùng MongoDB để lưu lâu dài)
let keys = [];

// API: Lấy danh sách key (Dành cho Admin Panel)
app.get('/api/keys', (req, res) => {
  res.json(keys);
});

// API: Tạo key mới (Dành cho Admin Panel)
app.post('/api/keys', (req, res) => {
  const newKey = req.body;
  // Kiểm tra trùng
  if (!keys.find(k => k.key === newKey.key)) {
     keys.push(newKey);
  }
  res.json({ success: true, key: newKey });
});

// API: Xóa key (Dành cho Admin Panel)
app.delete('/api/keys/:id', (req, res) => {
  const { id } = req.params;
  keys = keys.filter(k => k.id !== id);
  console.log('Deleted key:', id);
  res.json({ success: true });
});

// API: Xác thực key (Dành cho App Khách)
app.post('/api/verify', (req, res) => {
  const { key } = req.body;
  
  if (!key) return res.status(400).json({ valid: false, message: 'Chưa nhập Key.' });

  // 1. Tìm key trong database
  // Lưu ý: Key gửi lên cần UpperCase để so sánh
  const foundKey = keys.find(k => k.key === key.toUpperCase());
  
  if (!foundKey) {
    return res.status(403).json({ valid: false, message: 'Key không tồn tại hoặc đã bị xóa.' });
  }

  // 2. Kiểm tra hết hạn
  if (foundKey.expiresAt && Date.now() > foundKey.expiresAt) {
    return res.status(403).json({ valid: false, message: 'Key đã hết hạn.' });
  }

  res.json({ valid: true, expiresAt: foundKey.expiresAt });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
