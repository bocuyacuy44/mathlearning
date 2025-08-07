# Windows Setup Guide - Math Training App

## 🚨 Masalah yang Sering Terjadi di Windows

### 1. Python Dependencies Error (Rust/Compiler Issues)
### 2. npm Command Not Found

---

## 🛠️ Solusi Cepat

### **Opsi 1: Menggunakan Fix Script**
```bash
python install_fix.py
```

### **Opsi 2: Manual Installation**

#### A. Setup Python Dependencies
```bash
# 1. Update pip dulu
python -m pip install --upgrade pip

# 2. Install dependencies satu per satu
cd backend
python -m pip install fastapi
python -m pip install "uvicorn[standard]"
python -m pip install sqlalchemy
python -m pip install psycopg2-binary
python -m pip install alembic
python -m pip install "python-jose[cryptography]"
python -m pip install "passlib[bcrypt]"
python -m pip install python-multipart
python -m pip install pydantic
python -m pip install python-decouple
```

#### B. Setup Node.js Dependencies
```bash
# Kembali ke root directory
cd ..

# Cek npm tersedia
npm --version

# Jika npm tidak ditemukan, gunakan path lengkap:
"C:\Program Files\nodejs\npm.cmd" --version

# Install dependencies
npm install
```

---

## 🔧 Perbaikan Masalah Spesifik

### **Masalah: Pydantic-core butuh Rust**

**Solusi 1 - Gunakan pre-compiled wheel:**
```bash
python -m pip install --prefer-binary pydantic
```

**Solusi 2 - Downgrade ke Python 3.11:**
Python 3.13 masih terlalu baru, beberapa package belum compatible.

**Solusi 3 - Install Rust (jika mau compile sendiri):**
- Download dari: https://rustup.rs/
- Restart terminal setelah install

### **Masalah: npm command not found**

**Solusi 1 - Reinstall Node.js:**
1. Download dari https://nodejs.org (LTS version)
2. ✅ Centang "Add to PATH" saat install
3. Restart terminal

**Solusi 2 - Manual PATH fix:**
```bash
# Cek dimana Node.js terinstall
where node

# Contoh output: C:\Program Files\nodejs\node.exe
# Maka npm ada di: C:\Program Files\nodejs\npm.cmd

# Gunakan path lengkap:
"C:\Program Files\nodejs\npm.cmd" install
```

**Solusi 3 - Menggunakan PowerShell as Administrator:**
```powershell
# Buka PowerShell as Administrator
$env:PATH += ";C:\Program Files\nodejs"
npm --version
npm install
```

---

## 🚀 Setup Database Manual

### 1. **Pastikan PostgreSQL Running**
```bash
# Check service
sc query postgresql-x64-17

# Start service jika belum running
net start postgresql-x64-17
```

### 2. **Buat Database**
```bash
# Login ke PostgreSQL
psql -U postgres

# Atau dengan password prompt:
psql -U postgres -W
```

```sql
-- Buat database
CREATE DATABASE mathtraining_db;

-- Keluar
\q
```

### 3. **Update Environment Variables**
Edit file `backend\.env`:
```env
# Sesuaikan dengan setup PostgreSQL Anda
DATABASE_URL=postgresql://postgres:your_password@localhost/mathtraining_db
SECRET_KEY=your-super-secret-jwt-key-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

---

## 🏃‍♂️ Menjalankan Aplikasi

### **Backend**
```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

### **Frontend** (Terminal baru)
```bash
# Di root directory
npm run dev
```

### **Atau menggunakan script launcher:**
```bash
python run_full_app.py
```

---

## 🧪 Test Setup

### **Test Backend**
```bash
# Akses API documentation
# Buka: http://localhost:8001/docs
```

### **Test Frontend**
```bash
# Akses aplikasi
# Buka: http://localhost:5173
```

### **Test Database Connection**
```bash
cd backend
python -c "
from database import engine
try:
    connection = engine.connect()
    print('✅ Database OK!')
    connection.close()
except Exception as e:
    print(f'❌ Database Error: {e}')
"
```

---

## 🆘 Troubleshooting

### **Error: "Microsoft Visual C++ 14.0 is required"**
**Solusi:** Install Microsoft C++ Build Tools
- Download: https://visualstudio.microsoft.com/visual-cpp-build-tools/
- Pilih "C++ build tools" saat install

### **Error: "psycopg2 installation error"**
**Solusi:** Gunakan psycopg2-binary
```bash
python -m pip install psycopg2-binary
```

### **Error: "Port already in use"**
**Solusi:** Kill process yang menggunakan port
```bash
# Kill process di port 8001
netstat -ano | findstr :8001
taskkill /PID [PID_NUMBER] /F

# Kill process di port 5173
netstat -ano | findstr :5173
taskkill /PID [PID_NUMBER] /F
```

### **Error: "Permission denied" saat install**
**Solusi:** Jalankan terminal sebagai Administrator

### **Error: "Database connection refused"**
**Solusi:** 
1. Check PostgreSQL service running
2. Verify database exists
3. Check connection string di .env
4. Test manual connection: `psql -U postgres -d mathtraining_db`

---

## 📞 Bantuan Lebih Lanjut

Jika masih ada masalah, coba urutan ini:

1. **Restart terminal/command prompt**
2. **Check Python version:** `python --version` (sebaiknya 3.11)
3. **Check Node version:** `node --version` (sebaiknya 18+)
4. **Check PostgreSQL:** `psql --version`
5. **Run fix script:** `python install_fix.py`

**Jika semua gagal, gunakan setup alternatif dengan Docker atau WSL2.**