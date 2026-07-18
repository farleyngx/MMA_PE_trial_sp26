# KẾ HOẠCH TRIỂN KHAI BÀI THI MMA301 - SPRING 26 (FOODS)

**Thời gian:** 85 Phút | **Chiến thuật:** Expo Router & Strict Data

---

## STRUCTURE TREE:

```
MMA301PE_SP26_SE181234/
├── .env                        # BẮT BUỘC: Chứa biến EXPO_PUBLIC_API_URL [cite: 135]
├── app/
│   ├── _layout.tsx             # (Giữ nguyên) Stack gốc chứa Tabs và Detail
│   ├── (tabs)/
│   │   ├── _layout.tsx         # SỬA: Cấu hình 3 Tabs (Home, Favorite, Gourmet)
│   │   ├── index.tsx           # SỬA: Biến thành HomeScreen
│   │   ├── favorite.tsx        # ĐỔI TÊN từ explore.tsx: Biến thành FavoriteScreen
│   │   └── gourmet.tsx         # TẠO MỚI: Biến thành GourmetScreen
│   └── detail.tsx              # TẠO MỚI: Màn hình Detail (Nằm ngoài tabs để full màn hình)
├── components/
│   └── FoodItem.tsx            # TẠO MỚI: Component dùng chung cho cả 3 màn hình
├── services/
│   └── foodService.ts          # TẠO MỚI: Tầng gọi API thuần túy
├── types/
│   └── food.ts                 # TẠO MỚI: Định nghĩa kiểu dữ liệu
└── utils/
    └── storage.ts              # TẠO MỚI: Xử lý AsyncStorage
```

---

## STRUCTURE COMMAND LINE

```
  Chạy đoạn lệnh sau trong PowerShell tại thư mục gốc dự án:

# 1. Tạo các thư mục mới (services, utils, types)
    New-Item -ItemType Directory -Force -Path services, utils, types

# 2. Đổi tên explore.tsx thành favorite.tsx
    if (Test-Path "app/(tabs)/explore.tsx") { Rename-Item -Path "app/(tabs)/explore.tsx" -NewName "favorite.tsx" }

# 3. Sinh sẵn các tệp nguồn cần thiết
    New-Item -ItemType File -Force -Path .env, app/detail.tsx, "app/(tabs)/gourmet.tsx", components/FoodItem.tsx, services/foodService.ts, types/food.ts, utils/storage.ts

# 4. Xóa toàn bộ file/folder mặc định thừa của Expo template
    Remove-Item -Recurse -Force -ErrorAction SilentlyContinue app/modal.tsx, hooks, constants, components/ui, components/external-link.tsx, components/haptic-tab.tsx, components/hello-wave.tsx, components/parallax-scroll-view.tsx, components/themed-text.tsx, components/themed-view.tsx
```

---

## BƯỚC 1: KHỞI TẠO & CẤU HÌNH API (10 Phút)

1. **Khởi tạo dự án:** Mở terminal chạy lệnh `npx create-expo-app <StudentCode>` để sinh ra template Expo Router mặc định.
2. **Biến môi trường:** Tạo file `.env` và cấu hình `EXPO_PUBLIC_API_URL. Tuyệt đối không hardcode URL để tránh bị 0 điểm.
3. **MockAPI:** Tạo resource và import dữ liệu từ `data.json.
4. **Strict Service (`src/services/foodService.ts`):** Viết hàm lấy dữ liệu phụ thuộc hoàn toàn vào `.env`, tự động ném lỗi trực tiếp nếu thất bại thay vì dùng fallback.

---

## BƯỚC 2: TÁI CẤU TRÚC EXPO ROUTER (5 Phút)

Tận dụng tối đa thư mục `app/` có sẵn để tiết kiệm thời gian:

1. **Tab Navigator (`app/(tabs)/_layout.tsx`):** Cấu hình lại 3 tab chính: Home, Favorite, và Gourmet.
2. **Màn hình Home:** Sử dụng trực tiếp file `app/(tabs)/index.tsx.
3. **Màn hình Favorite:** Đổi tên file `explore.tsx` có sẵn thành `favorite.tsx.
4. **Màn hình Gourmet & Detail:** Tạo mới file `app/(tabs)/gourmet.tsx` và `app/detail.tsx` (đặt file detail bên ngoài `(tabs)` để hiển thị full màn hình).

---

## BƯỚC 3: MÀN HÌNH CỐT LÕI - HOME & DETAIL (25 Phút)

### 3.1 Màn hình Home (`index.tsx`)

- **Lấy dữ liệu & Sắp xếp:** Fetch API và áp dụng `.sort((a, b) => b.calories - a.calories)` để sắp xếp giảm dần theo calories ngay lập tức.
- **Hiển thị Item:**
  - Convert rating sang dạng chuỗi sao: `const stars = '★'.repeat(item.rating).
  - Nếu `isVegetarian` là true, hiển thị nổi bật bằng icon.
- **Lọc (Filter):** Triển khai bộ lọc theo quốc gia (`nation`).
- **Điều hướng:** Sử dụng hook `useRouter` để điều hướng, đồng thời dùng `JSON.stringify` để ép kiểu object `food` thành chuỗi và truyền qua params.

### 3.2 Màn hình Detail (`detail.tsx`)

- **Nhận dữ liệu:** Khôi phục object từ chuỗi truyền sang bằng `JSON.parse.
- **Màu Calories:** Dùng `if/else` để đổi màu hiển thị calories: 700-900 (Xanh lá), 901-1300 (Vàng), >1300 (Đỏ).

---

## BƯỚC 4: LƯU TRỮ LOCAL & MÀN HÌNH FAVORITE (20 Phút)

### 4.1 Utils Storage

- Tạo file `src/utils/storage.ts` chứa các hàm thao tác với `AsyncStorage` (lưu, xóa đơn lẻ, xóa toàn bộ).

### 4.2 Màn hình Favorite (`favorite.tsx`)

- Đọc và hiển thị danh sách từ AsyncStorage.
- **Hộp thoại xác nhận (Alert.alert):** Yêu cầu bắt buộc là phải có hộp thoại xác nhận khi xóa một item hoặc xóa tất cả. Xóa xong giao diện phải tự cập nhật ngay. Việc quên bọc Alert sẽ khiến bạn mất toàn bộ điểm phần này.

---

## BƯỚC 5: BỘ LỌC ĐA ĐIỀU KIỆN - GOURMET (15 Phút)

- **Lọc 3 điều kiện:** Thực hiện hàm `.filter()` để tìm các món ăn thỏa mãn: `isVegetarian === true` & `rating >= 4` & `calories > 800.
- **Sắp xếp A-Z:** Áp dụng hàm `a.nation.localeCompare(b.nation)` để sắp xếp chuỗi quốc gia tăng dần.
- **Tái sử dụng logic:** Tích hợp nút thao tác Favorite (kèm hộp thoại Alert) và chức năng điều hướng sang Detail tương tự các màn hình khác.

---

## BƯỚC 6: ĐÓNG GÓI & NỘP BÀI (10 Phút)

1. Tắt Metro Bundler (Ctrl + C).
2. Kiểm tra ứng dụng lần cuối để đảm bảo không dính lỗi biên dịch (Compilation/Syntax Error).
3. Đổi tên thư mục gốc của dự án chính xác thành `MMA301PE_SP26_StudentCode` (Ví dụ: `MMA301PE_SP26_SE181234`).
4. Xóa thư mục `node_modules` cho nhẹ máy rồi nén thành file `.zip` nộp bài lên hệ thống.
