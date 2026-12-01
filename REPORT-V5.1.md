# Birthday Surprise 5.1 — Chỉnh sửa nội dung

Cơ sở: birthday-surprise-cinematic-v5(1).zip. Giữ nguyên sáu ảnh, tài nguyên, CSS, motion, typography, audio, timeline và cơ chế tương tác. Chỉnh `src/config/site.js`, các lời dẫn và nhãn tương tác trong `src/scenes.js`, `src/main.js`; cập nhật phiên bản package/lockfile và README. Không thêm dependency. Nội dung viết theo giọng chồng gửi vợ, bỏ các câu trêu đùa, tập trung vào lời chúc sức khỏe, bình an, những dự định, sự trân trọng và trách nhiệm. Không thêm kỷ niệm hoặc ngày tháng chưa được cung cấp. Thời lượng thư tự tính theo nội dung mới bằng engine sẵn có; người nhận vẫn tự quyết định khi nào gấp thư.

Kiểm thử thực tế: npm test 12/12; npm run build và npm run verify thành công. Chromium không cho truy cập localhost (ERR_BLOCKED_BY_ADMINISTRATOR), nên không xác nhận được bố cục trực quan của nội dung mới bằng browser QA. Báo cáo 5.0 được giữ để tham khảo lịch sử, không phải kết quả kiểm thử mới.
