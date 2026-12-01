# Birthday Surprise 5.1 — Bản chỉnh sửa nội dung

Phiên bản 5.1 giữ nguyên thiết kế và cơ chế tương tác của 5.0, thay lời dẫn, lời chúc, chú thích ảnh và lá thư bằng giọng điệu chân thành, trưởng thành.

Nâng cấp trực tiếp từ `birthday-surprise-cinematic-v4.zip`, không tạo ứng dụng/framework mới. Người gửi Dylan; người nhận Trần Hồng Yến; mật mã `1122006`. Sáu ảnh WebP và sáu ảnh gốc được giữ nguyên từng byte.

## Chạy và triển khai

Yêu cầu Node.js 20 trở lên; không có dependency npm cần cài.

```sh
npm run dev
npm test
npm run build
npm run verify
npm run preview
```

Mở URL do máy chủ in ra. `npm run preview` phục vụ bản `dist/` ở cổng 4173. Nếu đang chạy máy chủ khác trên cổng này, dừng nó trước. Không mở `index.html` bằng `file://` vì ứng dụng dùng ES modules. Đưa toàn bộ **nội dung** thư mục `dist/` lên static host HTTPS. Không chỉ upload một file HTML. Không cần CDN, API hoặc dịch vụ thứ ba để chạy.

## Nội dung và tài nguyên

- `src/config/site.js`: người gửi/người nhận, mật mã, sáu ảnh, vị trí crop, chú thích/lời nhắn, nội dung thư, nhạc, đường dẫn illustration và nhịp kể.
- `public/assets/images/`: sáu ảnh sử dụng; `photo-originals/`: ảnh gốc.
- `public/assets/illustrations/`: atlas watercolor tạo riêng, Open Doodles SVG, giấy phép và ghi nhận nguồn.
- `public/assets/fonts/`: bốn font đầy đủ tiếng Việt cùng giấy phép SIL OFL. Tên file cũ được giữ để tương thích; hậu tố `latin` trong tên **không còn phản ánh phạm vi ký tự**.
- `public/assets/sound/`: bản nhạc tổng hợp acoustic gốc của 4.0, được giữ lại. `assets.music` trống mặc định để không yêu cầu `sound.wav` vốn không có trong ZIP.

Nếu thay nhạc, đặt file trong thư mục sound rồi sửa `assets.music`. Thử lại trên thiết bị người nhận. Muốn thay font, giữ bốn vai trò font và chạy `python3 scripts/audit-fonts.py` (công cụ bảo trì tùy chọn cần fontTools/Brotli).

## Hành trình

Mật mã → mở quà → lời chúc → album sáu ảnh → hai lời nhắn → nến → khoảng lặng → phong bì → thư → kết thúc.

- Ảnh: chạm để phóng to; Escape/nút đóng để trở lại; đồng hồ dừng khi mở ảnh.
- Lời nhắn sau ảnh: mở sẽ tạm dừng; gấp lại tiếp tục nếu trước đó đang phát.
- Nến: chờ người nhận nhấn “Thổi nến”, không yêu cầu microphone.
- Phong bì: có chỉ dẫn nhìn thấy được; mở dấu sáp, nắp và giấy theo một chuỗi thời gian.
- Thư: viết theo grapheme tiếng Việt; có “Đọc ngay toàn bộ”; tạm dừng bằng thanh điều khiển. Khi tự cuộn lên đọc, tính năng bám nét chữ nhường quyền cho người đọc; “Tiếp tục theo dõi” bật lại.
- Thư hoàn tất **không tự chuyển cảnh**. Người đọc chọn “Gấp thư lại”. Màn cuối có đọc lại thư hoặc phát lại toàn bộ.
- Mute, pause, visibility/page lifecycle và replay dùng chung trạng thái; không tạo audio element mới mỗi cảnh.

## Kiến trúc

`timeline.js` giữ FilmClock, kế hoạch grapheme và mốc tương tác; `main.js` điều phối vòng đời cảnh; `scenes.js` render markup; `styles.css` chứa một hệ thiết kế thay cho các lớp override 4.0; `motion.js` giữ chuyển cảnh mask; `audio.js` quản lý một soundtrack, Web Audio gain và cue; `typography.js` chọn font theo cmap.

Phong bì và nến dùng lớp HTML/SVG để chuyển động từng bộ phận; quà, bánh, hoa và gấu dùng illustration raster. Không dùng emoji trang trí. Không giả lập dữ liệu kỷ niệm hoặc mốc gặp gỡ chưa được cung cấp.

## Kiểm thử và giới hạn

Xem `REPORT-V5.md` để có kết quả, nguyên nhân lỗi và giới hạn nghiệm thu. Bộ kiểm thử browser nằm tại `/tests/qa.html` khi chạy **dev**, không đi vào dist. Trên trang QA, chọn kích thước rồi Run full regression; đợi dòng COMPLETE trước khi đổi kích thước. Scene inspector chỉ phục vụ kiểm tra bố cục, không thay cho toàn bộ luồng thực.

Bộ test này không thay thế iPhone/Android thật hoặc Safari/WebKit. Chế độ Reduced motion CSS trong QA tắt animation/transition để kiểm tra luồng, không giả lập cài đặt OS. Ứng dụng chính đọc `prefers-reduced-motion` thật.

Mật mã phía client là một phần của trải nghiệm bất ngờ, không phải cơ chế bảo mật cho ảnh. Nếu cần hạn chế người xem, dùng kiểm soát truy cập của host. Gói này chưa được publish lên host công khai.
