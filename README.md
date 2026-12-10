# Website KTCT có chatbot

Website chuyên đề Kinh tế chính trị về vụ án và quyết định ân xá Lee Jae-yong. Chatbot dùng nội dung trong `knowledge/kttc.txt` làm ngữ cảnh trả lời.

## Chạy trên máy

1. Cài Node.js.
2. Tạo `.env` trong thư mục này với dòng `GEMINI_API_KEY=khóa_của_bạn`.
3. Chạy `npm install`, rồi `npm start`.
4. Mở `http://localhost:3000`.

Không tải `.env` hoặc `node_modules` lên GitHub. `.env.example` chỉ là mẫu tên biến, không chứa khóa thật.

## Đưa website lên mạng

Ứng dụng cần máy chủ Node.js chạy `server.js`; GitHub Pages chỉ phục vụ trang tĩnh nên không chạy được API chatbot. Có thể nối repository này với dịch vụ host Node.js như Render, đặt biến môi trường `GEMINI_API_KEY` trong phần cài đặt dịch vụ và dùng lệnh chạy `npm start`.