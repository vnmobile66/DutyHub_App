# DUTY HUB – ỨNG DỤNG QUẢN LÝ LỊCH TRỰC ĐA NỀN TẢNG (EXPO / REACT NATIVE)

Ứng dụng di động quản lý lịch trực nội bộ dành cho cơ quan, tổ chức hành chính và doanh nghiệp. Phát triển bằng **React Native, Expo SDK 58, Expo Router, TypeScript, TanStack Query, Zustand, Axios, React Hook Form, Zod, Expo SecureStore, Expo Print và Expo Sharing**.

---

## I. TỔNG QUAN TÍNH NĂNG VÀ PHÂN QUYỀN HỆ THỐNG

Hệ thống phân quyền nghiêm ngặt với 2 vai trò: **HR (Quản trị viên)** và **USER (Cán bộ nhân viên)**.

### 1. Phân quyền HR (Quản trị viên)
- **Dashboard Quản trị**: Thống kê số lượng nhân sự, số ngày ca trực trong tháng, số ngày đủ/thiếu/vượt người, ca trực và danh sách nhân sự trực hôm nay.
- **Quản lý lịch trực (Duty Calendar)**:
  - Xem theo **Tuần (Weekly - mặc định)**, **Tháng (Monthly)** và **Danh sách (List View)**.
  - Thiết lập số lượng nhân sự yêu cầu cho từng ngày độc lập.
  - Phân công nhân sự, ngăn chặn trùng lặp nhân sự trong cùng một ngày.
  - Tự động tính toán trạng thái: *Chưa phân công (Xám)*, *Thiếu nhân sự (Đỏ)*, *Đủ nhân sự (Xanh)*, *Vượt số lượng (Cam)*.
  - Hỗ trợ tạo lịch hàng loạt cho khoảng ngày (*Batch Duty*).
  - Sửa và xóa ca trực với hộp thoại xác nhận an toàn.
- **Quản lý nhân sự (User Management CRUD)**:
  - Xem danh sách nhân viên, tìm kiếm theo tên, mã NV, phòng ban, lọc theo vai trò.
  - Tạo mới tài khoản và cấp mật khẩu ban đầu (User không có quyền tự đăng ký).
  - Chỉnh sửa thông tin cán bộ, khóa / mở khóa tài khoản, cấp lại mật khẩu ban đầu, xóa tài khoản.
- **Báo cáo & Xuất PDF (Reports & PDF Export)**:
  - Thống kê lịch trực theo Tuần, Tháng, Quý, Năm.
  - Bảng xếp hạng số ca trực của từng nhân viên.
  - **Xuất file PDF khổ A4** chuẩn văn bản hành chính Việt Nam (Unicode đầy đủ, tiêu đề cơ quan, bảng chi tiết ngày, số ca nhân sự, chữ ký lãnh đạo và người lập biểu) và chia sẻ qua hệ điều hành.
- **Hồ sơ cá nhân & Đổi mật khẩu**: Cập nhật thông tin liên hệ được phép, đổi mật khẩu và đăng xuất.

### 2. Phân quyền USER (Người dùng thông thường)
- **Xem lịch trực (Read-only)**:
  - Xem lịch trực toàn cơ quan theo Tuần, Tháng, Danh sách.
  - Làm nổi bật ca trực của chính mình (*Ca của bạn*).
  - Xem danh sách đồng nghiệp cùng ca trực, số lượng yêu cầu và số lượng thực tế.
  - Tuyệt đối không thể tạo, sửa, xóa, phân công lịch hoặc thay đổi số lượng yêu cầu.
- **Hồ sơ cá nhân**:
  - Xem thông tin cán bộ, mã nhân viên, phòng ban, chức vụ.
  - Cập nhật số điện thoại cá nhân, địa chỉ.
  - Đổi mật khẩu tài khoản.
  - Đăng xuất.

---

## II. CẤU TRÚC THƯ MỤC SOURCE CODE

```
DutyHub/
├── app/                                 # Expo Router (File-based Navigation)
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   └── login.tsx                    # Đăng nhập chuẩn Enterprise
│   ├── (hr)/                            # Không gian bảo vệ HR (RBAC Route Guard)
│   │   ├── _layout.tsx                  # HR Bottom Tabs (5 tabs)
│   │   ├── dashboard.tsx                # Dashboard thống kê
│   │   ├── calendar/index.tsx           # Lịch trực (Tuần/Tháng/DS + Modal phân công)
│   │   ├── users/index.tsx              # CRUD nhân viên & cấp tài khoản
│   │   ├── reports/index.tsx            # Báo cáo & Xuất file PDF A4
│   │   └── profile.tsx                  # Hồ sơ HR & đổi mật khẩu
│   ├── (user)/                          # Không gian bảo vệ USER (RBAC Route Guard)
│   │   ├── _layout.tsx                  # USER Bottom Tabs (2 tabs: Lịch trực & Cá nhân)
│   │   ├── calendar/index.tsx           # Lịch trực cơ quan (Read-only)
│   │   └── profile.tsx                  # Hồ sơ cá nhân & đổi mật khẩu
│   ├── _layout.tsx                      # Root Layout, QueryClient, Toast Container
│   └── index.tsx                        # Entry splash & auto route guard
├── src/
│   ├── components/
│   │   ├── common/                      # Button, Input, Card, Badge, ConfirmDialog, SelectPersonnelModal
│   │   ├── feedback/                    # Toast, EmptyState, SkeletonLoader
│   │   └── layout/                      # ScreenHeader
│   ├── features/
│   │   ├── duty-calendar/               # WeeklyView, MonthlyView, ListView, DayDetailModal, Header
│   │   ├── duty-management/             # BatchDutyModal
│   │   ├── user-management/             # UserListItem, CreateUserModal, UserDetailModal
│   │   ├── reports/                     # ReportsView
│   │   └── profile/                     # ProfileView, ChangePasswordModal
│   ├── hooks/
│   │   ├── useDutyData.ts               # TanStack Query hooks cho lịch trực
│   │   ├── useUserData.ts               # TanStack Query hooks cho nhân sự
│   │   └── useReportsData.ts            # TanStack Query hooks cho báo cáo
│   ├── schemas/                         # Zod validation schemas
│   ├── services/
│   │   ├── api/                         # Axios client, interceptors, endpoints
│   │   ├── auth/                        # authService
│   │   ├── duty/                        # dutyService
│   │   ├── users/                       # userService
│   │   ├── storage/                     # SecureStore wrapper
│   │   └── reports/                     # reportService + pdfGenerator (Expo Print & Sharing)
│   ├── stores/                          # Zustand stores (useAuthStore, useToastStore)
│   ├── theme/                           # Bảng màu, typography, khoảng cách
│   ├── types/                           # TypeScript interfaces
│   └── utils/                           # dateUtils, dutyStatusUtils
├── .env.example
├── app.json
├── package.json
└── tsconfig.json
```

---

## III. THIẾT KẾ REST API CHO BACKEND (NODE.JS / EXPRESS / MONGODB)

Hệ thống Mobile kết nối thông qua REST API Service Layer với cấu hình `EXPO_PUBLIC_API_URL`.

### 1. Authentication Endpoints
- `POST /api/auth/login`
  - Body: `{ username, password }`
  - Response: `{ token, user }`
- `POST /api/auth/logout`
  - Headers: `Authorization: Bearer <token>`
- `GET /api/auth/me`
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ user }`
- `POST /api/auth/change-password`
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ currentPassword, newPassword }`

### 2. User Endpoints (Chỉ HR truy cập)
- `GET /api/users?search=&role=&status=&limit=&page=`
  - Response: `{ users: User[], total: number }`
- `GET /api/users/:id`
  - Response: `{ user: User }`
- `POST /api/users`
  - Body: `{ employeeCode, fullName, email, phoneNumber, role, department, position, initialPassword }`
- `PATCH /api/users/:id`
  - Body: `{ fullName, email, phoneNumber, role, department, position, address }`
- `PATCH /api/users/:id/lock`
  - Body: `{ status: "LOCKED" | "ACTIVE" }`
- `POST /api/users/:id/reset-password`
  - Body: `{ newPassword?: string }`
- `DELETE /api/users/:id`

### 3. Duty Schedules Endpoints
- `GET /api/duty-schedules?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
  - Response: `DutySchedule[]`
- `GET /api/duty-schedules/:id`
  - Response: `DutySchedule`
- `GET /api/duty-schedules/date/:date`
  - Response: `DutySchedule`
- `POST /api/duty-schedules` (Chỉ HR)
  - Body: `{ date: "YYYY-MM-DD", requiredPersonnel: number, assignedUserIds: string[], notes?: string }`
- `PATCH /api/duty-schedules/:id` (Chỉ HR)
  - Body: `{ requiredPersonnel?: number, assignedUserIds?: string[], notes?: string }`
- `DELETE /api/duty-schedules/:id` (Chỉ HR)
- `POST /api/duty-schedules/batch` (Chỉ HR)
  - Body: `{ startDate: "YYYY-MM-DD", endDate: "YYYY-MM-DD", requiredPersonnel: number, notes?: string }`

### 4. Reports Endpoints
- `GET /api/reports/duty-summary?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
  - Response: `DutyReportSummary`

---

## IV. HƯỚNG DẪN CÀI ĐẶT VÀ CHẠY DỰ ÁN

### 1. Cấu hình biến môi trường
Tạo file `.env` từ `.env.example`:
```bash
cp .env.example .env
```
Nội dung file `.env`:
```ini
EXPO_PUBLIC_API_URL=http://<IP_MAY_TINH_HOAC_DOMAIN>:5000/api
```

### 2. Cài đặt phụ thuộc
```bash
npm install
```

### 3. Chạy môi trường phát triển (Expo Dev Server)
```bash
npx expo start
```
- Quét mã QR bằng ứng dụng **Expo Go** trên thiết bị Android hoặc iOS.
- Hoặc bấm phím `a` để chạy trên Android Emulator.
- Hoặc bấm phím `i` để chạy trên iOS Simulator (yêu cầu macOS).

---

## V. HƯỚNG DẪN BUILD ỨNG DỤNG (EAS BUILD)

### 1. Cài đặt EAS CLI
```bash
npm install -g eas-cli
eas login
```

### 2. Khởi tạo cấu hình EAS
```bash
eas build:configure
```

### 3. Build APK cài trực tiếp cho Android
```bash
eas build -p android --profile preview
```

### 4. Build AAB phát hành Google Play Store
```bash
eas build -p android --profile production
```

### 5. Build iOS (IPA cho TestFlight / App Store)
```bash
eas build -p ios --profile production
```

---

## VI. BẢO MẬT & KIỂM THỬ ĐÃ THỰC HIỆN

- ✅ **TypeScript 100% Strict**: `npx tsc --noEmit` đạt 0 lỗi.
- ✅ **Expo Doctor**: 20/20 tiêu chí tương thích đạt chuẩn SDK 58.
- ✅ **Lưu trữ bảo mật**: JWT Token được mã hóa trên Keychain (iOS) và Keystore (Android) qua Expo SecureStore.
- ✅ **RBAC 3 lớp**: Phân quyền tại Giao diện, Navigation Route Guard và HTTP Interceptor.
- ✅ **Xuất báo cáo PDF A4**: Kiểm tra kết xuất định dạng tiếng Việt Unicode có dấu, bố cục bảng và chia sẻ qua Expo Print & Sharing.
