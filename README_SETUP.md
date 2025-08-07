# Math Training App - Panduan Setup

Aplikasi ini telah dimigrasi dari Supabase ke PostgreSQL lokal dengan FastAPI sebagai backend.

## Tech Stack
- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI (Python) 
- **Database**: PostgreSQL

## Cara Menjalankan Project

### 1. Setup Database PostgreSQL

Pastikan PostgreSQL sudah terinstall di sistem Anda, lalu buat database baru:

```sql
-- Login ke PostgreSQL sebagai superuser
sudo -u postgres psql

-- Atau di Windows:
-- psql -U postgres

-- Buat database baru
CREATE DATABASE mathtraining_db;

-- Buat user baru (opsional, bisa gunakan postgres user yang sudah ada)
CREATE USER mathapp WITH ENCRYPTED PASSWORD 'mathpass';
GRANT ALL PRIVILEGES ON DATABASE mathtraining_db TO mathapp;

-- Keluar dari psql
\q
```

### 2. Setup Backend

1. **Masuk ke folder backend:**
   ```bash
   cd backend
   ```

2. **Setup environment variables:**
   Edit file `backend/.env` dan sesuaikan dengan konfigurasi PostgreSQL Anda:
   ```env
   # Sesuaikan dengan setup PostgreSQL Anda
   DATABASE_URL=postgresql://postgres:your_postgres_password@localhost/mathtraining_db
   
   # Atau jika membuat user baru:
   # DATABASE_URL=postgresql://mathapp:mathpass@localhost/mathtraining_db
   
   SECRET_KEY=your-super-secret-jwt-key-change-this-in-production-abc123def456
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

3. **Install dependencies Python:**
   
   Pastikan Python 3.8+ terinstall, lalu:
   ```bash
   # Buat virtual environment (recommended)
   python -m venv venv
   
   # Aktivasi virtual environment
   # Linux/Mac:
   source venv/bin/activate
   # Windows:
   # venv\Scripts\activate
   
   # Install dependencies
   pip install -r requirements.txt
   ```

4. **Test koneksi database:**
   ```bash
   python -c "
   from database import engine
   try:
       connection = engine.connect()
       print('✅ Database connection successful!')
       connection.close()
   except Exception as e:
       print(f'❌ Database connection failed: {e}')
   "
   ```

5. **Jalankan backend server:**
   ```bash
   python -m uvicorn main:app --host 0.0.0.0 --port 8001 --reload
   ```
   
   Backend akan berjalan di: http://localhost:8001
   
   API Documentation: http://localhost:8001/docs

### 3. Setup Frontend

1. **Masuk ke root directory:**
   ```bash
   cd ..  # keluar dari folder backend
   ```

2. **Install dependencies Node.js:**
   
   Pastikan Node.js 16+ terinstall, lalu:
   ```bash
   # Menggunakan yarn (recommended)
   yarn install
   
   # Atau menggunakan npm
   # npm install
   ```

3. **Pastikan file environment sudah ada:**
   File `.env` di root project sudah dibuat dengan isi:
   ```env
   VITE_API_BASE_URL=http://localhost:8001
   ```

4. **Jalankan frontend:**
   ```bash
   # Menggunakan yarn
   yarn dev
   
   # Atau menggunakan npm
   # npm run dev
   ```
   
   Frontend akan berjalan di: http://localhost:5173

## Verifikasi Setup

### 1. Backend API Test
Buka browser dan akses:
- http://localhost:8001 - Harus muncul `{"message": "Math Training API is running!"}`
- http://localhost:8001/docs - API documentation dengan Swagger UI

### 2. Frontend Test
- Buka http://localhost:5173
- Harus muncul halaman login/register
- Test registrasi user baru
- Test login dengan user yang sudah dibuat

## Cara Kerja Aplikasi

### Authentication Flow
1. **Register**: `POST /api/auth/register` - Buat akun baru
2. **Login**: `POST /api/auth/login` - Login dan dapatkan JWT token
3. **Protected Routes**: Gunakan JWT token di header `Authorization: Bearer <token>`

### Main Features
- **User Stats**: `GET /api/stats` - Ambil statistik pengguna
- **Game Results**: `POST /api/stats/game-result` - Submit hasil game
- **Daily Progress**: `GET /api/progress` - Progress harian
- **Admin Panel**: `GET /api/admin/users` - Panel admin (admin only)

## Struktur Database

### Tables:
1. **users** - Data pengguna
   - id (string/uuid), email, full_name, hashed_password, role, is_active, timestamps

2. **user_stats** - Statistik pengguna  
   - id, user_id, total_problems, correct_answers, streaks, badges, last_play_date

3. **daily_progress** - Progress harian
   - id, user_id, date, problems_solved, correct_answers, average_time, completed

## Troubleshooting

### Backend Issues

**1. Database connection error:**
```
psycopg2.OperationalError: connection to server at "localhost" failed
```
**Solusi:**
- Pastikan PostgreSQL service berjalan: `sudo systemctl start postgresql`
- Check apakah database sudah dibuat: `psql -U postgres -l`
- Verifikasi connection string di `.env`

**2. Module import error:**
```
ModuleNotFoundError: No module named 'fastapi'
```
**Solusi:**
- Aktifkan virtual environment: `source venv/bin/activate`
- Install ulang dependencies: `pip install -r requirements.txt`

**3. Authentication error:**
```
Could not validate credentials
```
**Solusi:**
- Pastikan JWT token valid dan belum expired
- Check SECRET_KEY di `.env`

### Frontend Issues

**1. API connection error:**
```
Network error or server unavailable
```
**Solusi:**
- Pastikan backend berjalan di port 8001
- Check VITE_API_BASE_URL di `.env`
- Verifikasi CORS settings di backend

**2. Build error:**
```
Module not found
```
**Solusi:**
- Hapus node_modules: `rm -rf node_modules`
- Install ulang: `yarn install` atau `npm install`

## Development Commands

### Backend:
```bash
cd backend

# Development dengan auto-reload
python -m uvicorn main:app --reload --port 8001

# Production mode
python -m uvicorn main:app --host 0.0.0.0 --port 8001

# Check database
python -c "from database import engine; print(engine.url)"
```

### Frontend:
```bash
# Development
yarn dev

# Build for production
yarn build

# Preview production build
yarn preview

# Type checking
yarn tsc --noEmit
```

## Testing

### Manual Testing

1. **Registration Flow:**
   - Buka http://localhost:5173
   - Klik "Buat Akun Baru"
   - Isi form dan submit
   - Verifikasi user tersimpan di database

2. **Login Flow:**
   - Login dengan credentials yang baru dibuat
   - Verifikasi redirect ke dashboard
   - Check token tersimpan di localStorage

3. **Game Flow:**
   - Main game matematika
   - Submit hasil
   - Check stats terupdate di database

### Database Testing
```bash
# Login ke database
psql -U postgres -d mathtraining_db

# Check tables
\dt

# Check users
SELECT * FROM users;

# Check user stats  
SELECT * FROM user_stats;

# Exit
\q
```

## Production Deployment

### Backend
- Gunakan production WSGI server seperti Gunicorn
- Set environment variables untuk production
- Setup reverse proxy dengan Nginx
- Enable HTTPS

### Frontend  
- Build production: `yarn build`
- Deploy static files ke web server
- Update VITE_API_BASE_URL untuk production API URL

### Database
- Gunakan managed PostgreSQL service
- Setup backup rutin
- Configure connection pooling
- Monitor performance

## Migrasi Data (Jika Ada Data Lama)

Jika Anda memiliki data dari Supabase yang perlu dimigrasi:

1. Export data dari Supabase dalam format JSON/CSV
2. Buat script migrasi untuk convert format
3. Import ke PostgreSQL menggunakan script atau tools

Contoh script migrasi akan disediakan jika dibutuhkan.

---

**Kontak Support:** Jika mengalami kesulitan, silakan hubungi developer atau buat issue di repository.