# Coffee House Manager ☕

Web app quản lý quán cafe — chạy hoàn toàn trên trình duyệt (không cần server, không cần cài đặt gì), dữ liệu lưu bằng `localStorage`.

## Tính năng

- **Tổng quan** — số đơn hôm nay, doanh thu hôm nay, nguyên liệu sắp hết, tiến độ công việc.
- **Kho hàng** — theo dõi tồn kho nguyên liệu, ngưỡng cảnh báo hết hàng, nhập thêm hàng nhanh.
- **Công thức** — định nghĩa món + định lượng nguyên liệu, tự tính giá vốn và lãi gộp.
- **Đơn hàng** — tạo đơn bằng cách chọn món, tự động trừ kho theo công thức, xem lịch sử đơn theo ngày.
- **Quy trình nhân viên** — checklist công việc theo ca (sáng/chung/tối), theo dõi ai đã hoàn thành và lúc nào, thêm việc phát sinh trong ngày.
- **Nhân viên** — quản lý danh sách nhân viên.
- **Cài đặt** — sao lưu / khôi phục dữ liệu ra file `.json`, đặt lại dữ liệu mẫu, xóa toàn bộ dữ liệu.

## Cách chạy

Không cần cài Node.js hay bất kỳ công cụ nào. Chỉ cần mở file `index.html` bằng trình duyệt (double-click hoặc kéo thả vào Chrome/Edge).

Muốn chạy qua local server (tùy chọn, không bắt buộc):

```bash
python -m http.server 8000
```

rồi mở `http://localhost:8000`.

## Lưu ý về dữ liệu

Toàn bộ dữ liệu (kho hàng, công thức, đơn hàng, checklist...) được lưu trong `localStorage` của **trình duyệt trên máy đang dùng**. Điều này có nghĩa là:

- Dữ liệu **không tự động đồng bộ** giữa các máy/trình duyệt khác nhau.
- Xóa cache/lịch sử trình duyệt có thể làm mất dữ liệu.
- Nên vào mục **Cài đặt → Sao lưu dữ liệu** để tải file backup định kỳ.

## Cấu trúc project

```
coffee-house-manager/
├── index.html          # layout chính + sidebar điều hướng
├── css/style.css        # toàn bộ giao diện
└── js/
    ├── store.js          # data layer (localStorage, CRUD, seed data)
    ├── ui.js              # helpers dùng chung (toast, modal, format)
    ├── main.js            # router điều hướng giữa các trang
    ├── dashboard.js
    ├── stock.js
    ├── recipes.js
    ├── orders.js
    ├── workflow.js
    ├── employees.js
    └── settings.js
```

## Công nghệ

HTML/CSS/JavaScript thuần (vanilla), không dùng framework hay build tool.
