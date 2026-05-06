# PROGRESS: Fix Table Layout & Vietnamese Font

**✅ Đã hiểu:**
- Backend chạy OK, login `admin/123456` OK
- Table patients.html: columns "Họ và tên, Giới tính, Chẩn đoán" layout lỗi (cột không đều)
- Font lỗi "Ph?m Qu?c Khánh" → encoding UTF-8

**Kế hoạch sửa TABLE:**

| Step | File | Thay đổi |
|------|------|----------|
| 1 | backend/src/main/resources/application.properties | Thêm UTF-8 charset |
| 2 | frontend/pages/patients.html | Fix table header typo nếu có |
| 3 | frontend/css/patients.css | Add column widths & responsive |

**Follow-up:** `cd backend && mvnw spring-boot:run` restart

**Approve để bắt đầu? (Yes/No)**

