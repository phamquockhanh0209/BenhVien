# 🧪 API Testing Guide - Hospital Management System

## 🚀 Bước 1: Start Backend Server

```bash
cd backend
mvn clean spring-boot:run
```

Chờ khi nhìn thấy:
```
═══════════════════════════════════════════
🚀 Backend sẵn sàng! API endpoints:
   GET  /api/patients
   GET  /api/doctors
   GET  /api/appointments
   GET  /api/users
═════════════════════════════════════════════
```

**Server chạy tại:** http://localhost:8080

---

## 🧪 Bước 2: Test API Endpoints

### **PATIENTS ENDPOINTS**

#### GET All Patients (với pagination)
```bash
curl -X GET "http://localhost:8080/api/patients?page=0&size=10&sort=id,asc"
```

#### GET Patients với filtering
```bash
curl -X GET "http://localhost:8080/api/patients?name=Nguyễn&gender=Nam"
```

#### GET Patient by ID
```bash
curl -X GET "http://localhost:8080/api/patients/1"
```

#### CREATE Patient
```bash
curl -X POST "http://localhost:8080/api/patients" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Phạm Đức Anh",
    "dob": "1992-07-15",
    "age": 32,
    "gender": "Nam",
    "phone": "0944567890",
    "address": "Hải Phòng",
    "diagnosis": "Tiểu đường"
  }'
```

#### UPDATE Patient
```bash
curl -X PUT "http://localhost:8080/api/patients/1" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nguyễn Văn A - Updated",
    "diagnosis": "Cảm cúm nặng"
  }'
```

#### DELETE Patient
```bash
curl -X DELETE "http://localhost:8080/api/patients/3"
```

---

### **DOCTORS ENDPOINTS**

#### GET All Doctors
```bash
curl -X GET "http://localhost:8080/api/doctors?page=0&size=10"
```

#### GET Doctors by Specialty
```bash
curl -X GET "http://localhost:8080/api/doctors?specialty=Tim"
```

#### GET Doctor by ID
```bash
curl -X GET "http://localhost:8080/api/doctors/1"
```

#### CREATE Doctor
```bash
curl -X POST "http://localhost:8080/api/doctors" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "BS. Võ Thị Thanh Hương",
    "specialty": "Da liễu",
    "phone": "0935555555"
  }'
```

#### UPDATE Doctor
```bash
curl -X PUT "http://localhost:8080/api/doctors/1" \
  -H "Content-Type: application/json" \
  -d '{
    "specialty": "Tim mạch & Huyết áp"
  }'
```

#### DELETE Doctor
```bash
curl -X DELETE "http://localhost:8080/api/doctors/4"
```

---

### **APPOINTMENTS ENDPOINTS**

#### GET All Appointments
```bash
curl -X GET "http://localhost:8080/api/appointments?page=0&size=10&sort=dateTime,desc"
```

#### GET Appointments by Status
```bash
curl -X GET "http://localhost:8080/api/appointments?status=PENDING"
```

#### GET Appointments của Patient
```bash
curl -X GET "http://localhost:8080/api/appointments?patientId=1"
```

#### GET Appointment by ID
```bash
curl -X GET "http://localhost:8080/api/appointments/1"
```

#### CREATE Appointment
```bash
curl -X POST "http://localhost:8080/api/appointments" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": 2,
    "doctorId": 3,
    "dateTime": "2024-12-28T15:30:00",
    "status": "PENDING"
  }'
```

#### UPDATE Appointment
```bash
curl -X PUT "http://localhost:8080/api/appointments/1" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "CONFIRMED",
    "dateTime": "2024-12-25T11:00:00"
  }'
```

#### DELETE Appointment
```bash
curl -X DELETE "http://localhost:8080/api/appointments/2"
```

---

### **USERS ENDPOINTS**

#### GET All Users
```bash
curl -X GET "http://localhost:8080/api/users?page=0&size=10"
```

#### GET Users by Role
```bash
curl -X GET "http://localhost:8080/api/users?role=DOCTOR"
```

#### GET User by ID
```bash
curl -X GET "http://localhost:8080/api/users/1"
```

#### GET User by Username
```bash
curl -X GET "http://localhost:8080/api/users/search/admin"
```

#### CREATE User
```bash
curl -X POST "http://localhost:8080/api/users" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "nurse1",
    "password": "secure123456",
    "role": "STAFF"
  }'
```

#### UPDATE User
```bash
curl -X PUT "http://localhost:8080/api/users/1" \
  -H "Content-Type: application/json" \
  -d '{
    "password": "newpassword123456"
  }'
```

#### DELETE User
```bash
curl -X DELETE "http://localhost:8080/api/users/4"
```

---

## 📊 Expected Test Results

| Endpoint | Method | Status | Notes |
|----------|--------|--------|-------|
| /api/patients | GET | 200 | Trả về list paged |
| /api/patients | POST | 200 | Tạo mới bệnh nhân |
| /api/patients/1 | GET | 200 | Get chi tiết |
| /api/patients/1 | PUT | 200 | Update thành công |
| /api/patients/1 | DELETE | 200 | Xóa thành công |
| /api/doctors | GET | 200 | Trả về list bác sĩ |
| /api/appointments | GET | 200 | Trả về list hẹn |
| /api/users | GET | 200 | Trả về list users |

---

## ⚡ Tips

1. **Test với Postman:** Ngoài curl, có thể dùng Postman import các requests trên
2. **Pagination:** Thay `page=0` và `size=10` để test
3. **Sorting:** Thay `sort=name,asc` thành `sort=name,desc` để đảo ngược
4. **Filtering:** Combine nhiều parameters: `?status=PENDING&patientId=1&doctorId=2`
5. **Time Format:** DateTime phải theo ISO 8601: `2024-12-25T10:30:00`

---

## 🐛 Troubleshooting

**Lỗi: Connection refused**
- Kiểm tra SQL Server chạy: `SELECT 1` từ SSMS
- Check application.properties có đúng password không

**Lỗi: 404 Not Found**
- Verify endpoint URL chính xác
- Check controller được @RestController annotated

**Lỗi: 400 Bad Request**
- Kiểm tra JSON format trong request body
- Verify DateTime format: YYYY-MM-DDTHH:mm:ss

---

**Status:** ✅ Tất cả endpoints sẵn sàng test!