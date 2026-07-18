# KẾ HOẠCH TRIỂN KHAI BÀI THI MMA301 - SPRING 26 (FOODS)

[cite_start]**Thời gian:** 85 Phút [cite: 301] | [cite_start]**Chiến thuật:** Expo Router & Strict Data [cite: 372, 426]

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
└── utils/
    └── storage.ts              # TẠO MỚI: Xử lý AsyncStorage
```

---

## BƯỚC 1: KHỞI TẠO & CẤU HÌNH API (10 Phút)

1. [cite_start]**Khởi tạo dự án:** Mở terminal chạy lệnh `npx create-expo-app <StudentCode>` để sinh ra template Expo Router mặc định[cite: 414, 426].
2. [cite_start]**Biến môi trường:** Tạo file `.env` và cấu hình `EXPO_PUBLIC_API_URL`[cite: 304]. [cite_start]Tuyệt đối không hardcode URL để tránh bị 0 điểm[cite: 305].
3. [cite_start]**MockAPI:** Tạo resource và import dữ liệu từ `data.json`[cite: 309].
4. [cite_start]**Strict Service (`src/services/foodService.ts`):** Viết hàm lấy dữ liệu phụ thuộc hoàn toàn vào `.env`, tự động ném lỗi trực tiếp nếu thất bại thay vì dùng fallback[cite: 366, 374].

---

## BƯỚC 2: TÁI CẤU TRÚC EXPO ROUTER (5 Phút)

[cite_start]Tận dụng tối đa thư mục `app/` có sẵn để tiết kiệm thời gian[cite: 433]:

1. [cite_start]**Tab Navigator (`app/(tabs)/_layout.tsx`):** Cấu hình lại 3 tab chính: Home, Favorite, và Gourmet[cite: 430].
2. [cite_start]**Màn hình Home:** Sử dụng trực tiếp file `app/(tabs)/index.tsx`[cite: 434].
3. [cite_start]**Màn hình Favorite:** Đổi tên file `explore.tsx` có sẵn thành `favorite.tsx`[cite: 434].
4. [cite_start]**Màn hình Gourmet & Detail:** Tạo mới file `app/(tabs)/gourmet.tsx` và `app/detail.tsx` (đặt file detail bên ngoài `(tabs)` để hiển thị full màn hình)[cite: 427].

---

## BƯỚC 3: MÀN HÌNH CỐT LÕI - HOME & DETAIL (25 Phút)

### 3.1 Màn hình Home (`index.tsx`)

- [cite_start]**Lấy dữ liệu & Sắp xếp:** Fetch API và áp dụng `.sort((a, b) => b.calories - a.calories)` để sắp xếp giảm dần theo calories ngay lập tức[cite: 309, 322].
- **Hiển thị Item:**
  - [cite_start]Convert rating sang dạng chuỗi sao: `const stars = '★'.repeat(item.rating)`[cite: 310, 323].
  - [cite_start]Nếu `isVegetarian` là true, hiển thị nổi bật bằng icon[cite: 310].
- **Lọc (Filter):** Triển khai bộ lọc theo quốc gia (`nation`)[cite: 309].
- [cite_start]**Điều hướng:** Sử dụng hook `useRouter` để điều hướng, đồng thời dùng `JSON.stringify` để ép kiểu object `food` thành chuỗi và truyền qua params[cite: 431, 432].

### 3.2 Màn hình Detail (`detail.tsx`)

- [cite_start]**Nhận dữ liệu:** Khôi phục object từ chuỗi truyền sang bằng `JSON.parse`[cite: 432].
- **Màu Calories:** Dùng `if/else` để đổi màu hiển thị calories: 700-900 (Xanh lá), 901-1300 (Vàng), >1300 (Đỏ)[cite: 312].

---

## BƯỚC 4: LƯU TRỮ LOCAL & MÀN HÌNH FAVORITE (20 Phút)

### 4.1 Utils Storage

- [cite_start]Tạo file `src/utils/storage.ts` chứa các hàm thao tác với `AsyncStorage` (lưu, xóa đơn lẻ, xóa toàn bộ)[cite: 326, 427].

### 4.2 Màn hình Favorite (`favorite.tsx`)

- [cite_start]Đọc và hiển thị danh sách từ AsyncStorage[cite: 313].
- **Hộp thoại xác nhận (Alert.alert):** Yêu cầu bắt buộc là phải có hộp thoại xác nhận khi xóa một item hoặc xóa tất cả[cite: 314]. Xóa xong giao diện phải tự cập nhật ngay[cite: 314]. Việc quên bọc Alert sẽ khiến bạn mất toàn bộ điểm phần này[cite: 329].

---

## BƯỚC 5: BỘ LỌC ĐA ĐIỀU KIỆN - GOURMET (15 Phút)

- [cite_start]**Lọc 3 điều kiện:** Thực hiện hàm `.filter()` để tìm các món ăn thỏa mãn: `isVegetarian === true` & `rating >= 4` & `calories > 800`[cite: 315].
- [cite_start]**Sắp xếp A-Z:** Áp dụng hàm `a.nation.localeCompare(b.nation)` để sắp xếp chuỗi quốc gia tăng dần[cite: 316].
- **Tái sử dụng logic:** Tích hợp nút thao tác Favorite (kèm hộp thoại Alert) và chức năng điều hướng sang Detail tương tự các màn hình khác[cite: 315].

---

## BƯỚC 6: ĐÓNG GÓI & NỘP BÀI (10 Phút)

1. Tắt Metro Bundler (Ctrl + C)[cite: 332].
2. Kiểm tra ứng dụng lần cuối để đảm bảo không dính lỗi biên dịch (Compilation/Syntax Error)[cite: 306].
3. Đổi tên thư mục gốc của dự án chính xác thành `MMA301PE_SP26_StudentCode` (Ví dụ: `MMA301PE_SP26_SE181234`)[cite: 303].
4. Xóa thư mục `node_modules` cho nhẹ máy rồi nén thành file `.zip` nộp bài lên hệ thống[cite: 333].
