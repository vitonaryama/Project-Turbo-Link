# TurboLink — ISP Management System

Aplikasi manajemen ISP fullstack untuk Kelompok 4 PBO — Telkom University Purwokerto 2026.

## Tech Stack

| Layer    | Teknologi                              |
|----------|----------------------------------------|
| Frontend | React.js 18 + Vite + Tailwind CSS 3   |
| Backend  | Java 17 + Spring Boot 3.2             |
| Database | MySQL (XAMPP)                          |
| Auth     | JWT + BCrypt                           |

---

## Struktur Folder

```
TurboLink/
├── frontend/          # React.js + Vite + Tailwind
├── backend/           # Spring Boot Java
├── database/          # SQL schema & seed
└── README.md
```

---

## Cara Menjalankan

### 1. Persiapan Database (XAMPP)

1. Buka **XAMPP Control Panel**, Start **Apache** dan **MySQL**
2. Buka browser → `http://localhost/phpmyadmin`
3. Buat database baru bernama `turbolink`
4. Import file `database/turbolink.sql`

> **PENTING — Update password default:**
> Karena data SQL menggunakan `$2a$10$dummyhash` (bukan hash sungguhan),
> jalankan query berikut di phpMyAdmin setelah import:

```sql
-- Password semua akun demo diset ke "password"
UPDATE users SET password = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGBhwxnOQcB2KvTcxPvz4MFhLPu' WHERE 1=1;
```
*(Hash BCrypt untuk string "password")*

---

### 2. Menjalankan Backend (Spring Boot)

**Prasyarat:** Java 17+, Maven 3.8+

```bash
cd backend

# Build & jalankan
./mvnw spring-boot:run

# Atau dengan Maven langsung
mvn spring-boot:run
```

Backend berjalan di: `http://localhost:8080`

**Cek koneksi DB:** Pastikan `src/main/resources/application.properties` sesuai:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/turbolink
spring.datasource.username=root
spring.datasource.password=        # kosong jika XAMPP default
```

---

### 3. Menjalankan Frontend (React + Vite)

**Prasyarat:** Node.js 18+

```bash
cd frontend

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Frontend berjalan di: `http://localhost:5173`

---

## Akun Demo

Setelah import SQL dan update password, gunakan akun berikut:

| Role      | Email                      | Password  |
|-----------|----------------------------|-----------|
| Admin     | admin@turbolink.com        | password  |
| Pelanggan | customer@turbolink.com     | password  |
| Teknisi   | tech@turbolink.com         | password  |

---

## API Endpoints

### Auth
| Method | Endpoint            | Deskripsi      |
|--------|---------------------|----------------|
| POST   | /api/auth/login     | Login          |
| POST   | /api/auth/register  | Register       |

### Packages
| Method | Endpoint              | Akses  |
|--------|-----------------------|--------|
| GET    | /api/packages/public  | Public |
| GET    | /api/packages         | Auth   |
| POST   | /api/packages         | Admin  |
| PUT    | /api/packages/{id}    | Admin  |
| DELETE | /api/packages/{id}    | Admin  |

### Customers
| Method | Endpoint                    | Akses |
|--------|-----------------------------|-------|
| GET    | /api/customers              | Auth  |
| GET    | /api/customers/{id}         | Auth  |
| GET    | /api/customers/user/{uid}   | Auth  |
| PUT    | /api/customers/{id}         | Auth  |
| DELETE | /api/customers/{id}         | Admin |

### Subscriptions
| Method | Endpoint                           | Akses |
|--------|------------------------------------|-------|
| GET    | /api/subscriptions                 | Auth  |
| GET    | /api/subscriptions/customer/{cid}  | Auth  |
| POST   | /api/subscriptions                 | Auth  |
| PATCH  | /api/subscriptions/{id}/status     | Admin |

### Bills
| Method | Endpoint                          | Akses |
|--------|-----------------------------------|-------|
| GET    | /api/bills                        | Auth  |
| GET    | /api/bills/subscription/{sid}     | Auth  |
| PATCH  | /api/bills/{id}/status            | Admin |

### Payments
| Method | Endpoint       | Akses |
|--------|----------------|-------|
| GET    | /api/payments  | Auth  |
| POST   | /api/payments  | Auth  |

### Tickets
| Method | Endpoint                        | Akses |
|--------|---------------------------------|-------|
| GET    | /api/tickets                    | Auth  |
| GET    | /api/tickets/customer/{cid}     | Auth  |
| GET    | /api/tickets/technician/{tid}   | Auth  |
| POST   | /api/tickets                    | Auth  |
| PATCH  | /api/tickets/{id}/assign        | Admin |
| PATCH  | /api/tickets/{id}/status        | Auth  |
| DELETE | /api/tickets/{id}               | Admin |

### Installations
| Method | Endpoint                            | Akses |
|--------|-------------------------------------|-------|
| GET    | /api/installations                  | Auth  |
| GET    | /api/installations/customer/{cid}   | Auth  |
| GET    | /api/installations/technician/{tid} | Auth  |
| POST   | /api/installations                  | Admin |
| PATCH  | /api/installations/{id}/status      | Auth  |
| DELETE | /api/installations/{id}             | Admin |

---

## Fitur Per Role

### Admin
- Dashboard dengan statistik dan grafik pendapatan
- Kelola paket internet (CRUD lengkap)
- Kelola data pelanggan (lihat, edit, hapus)
- Kelola langganan (tambah, lihat status)
- Kelola tagihan (update status)
- Penjadwalan instalasi (tambah, update, hapus)
- Tiket gangguan (assign teknisi, update status)
- Kelola data teknisi

### Customer (Pelanggan)
- Dashboard ringkasan langganan & tagihan
- Lihat & pilih paket internet
- Lihat & bayar tagihan
- Buat & pantau tiket gangguan

### Technician (Teknisi)
- Dashboard tugas aktif
- Lihat & update status tiket yang ditugaskan
- Lihat & update status jadwal instalasi

---

## Konsep OOP yang Diimplementasikan

| Konsep        | Implementasi                                              |
|---------------|-----------------------------------------------------------|
| Abstraction   | `User` entity sebagai base, JWT abstraction di security   |
| Inheritance   | Customer, Technician extends User (via relasi OneToOne)   |
| Encapsulation | Semua field `private` dengan getter/setter via Lombok      |
| Polymorphism  | Service layer dengan method overriding per role           |
| Association   | Customer ↔ Subscription ↔ Bill ↔ Payment                  |
| Aggregation   | Admin mengelola Package (Package tetap ada jika Admin hapus)|

---

## Anggota Kelompok & Pembagian

| Nama                          | NIM           | Fitur                                       |
|-------------------------------|---------------|---------------------------------------------|
| Muhamad Naufal Ammar          | 103112430036  | Hapus Data & Manajemen Akun Pelanggan       |
| Mochammad Fathurizal Pamungkas| 103112430045  | Login & Register (Admin, Customer, Teknisi) |
| Vito Naryama Pramudito        | 103112430058  | Lihat Data & Dashboard Admin/Customer Portal|
| Mario Sebastian Barus         | 103112430145  | Filter Data, Tiket & Penjadwalan Instalasi  |
| Muhammad Fathammubina         | 103112430188  | Tambah Paket & Pendaftaran Pelanggan        |
| Rasya Syahri Ramadhan         | 103112430189  | Edit Data Pelanggan, Paket, dan Tagihan     |
