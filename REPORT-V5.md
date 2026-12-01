# Báo cáo nâng cấp Birthday Surprise 5.0

Ngày thực hiện: 01/12/2026. Cơ sở duy nhất: ZIP Birthday Surprise 4.0 được cung cấp.

## Thay đổi đã triển khai

1. **Mở đầu:** cover hai cột chuyển thành bố cục dọc trên mobile; quà watercolor, password input `type=password` + `inputmode=numeric`, giới hạn 7 số, gợi ý ngày sinh không hiển thị đáp án, thông báo sai và phản hồi rung nhẹ. `visualViewport` cung cấp chiều cao vùng nhìn thấy; khi bàn phím làm vùng nhìn giảm, trang ẩn hình trang trí và ưu tiên form.
2. **Nội dung:** viết lại lời chúc, caption, lời nhắn và thư theo giọng anh–vợ/em. Tên đầy đủ vẫn giữ trong config, tiêu đề là “Chúc mừng sinh nhật, vợ yêu!”. Bỏ các mốc kể chuyện mang hàm ý sự kiện chưa được xác nhận.
3. **Thiết kế:** palette blush/kem, sage, lavender, champagne theo cảnh; cover, collage, scrapbook, postcard wishes, bàn bánh, phong bì và giấy thư có bố cục khác nhau. Sáu ảnh có lớp ảnh phụ, nhãn viết tay và minh họa.
4. **Đồ họa:** atlas watercolor nền alpha tạo riêng gồm quà, bánh, hoa, gấu. Open Doodles CC0 được tải và tích hợp ở cảnh khoảng lặng; thêm nguồn, giấy phép. Bốn font gốc được thay bằng bản đầy đủ ký tự tiếng Việt, có OFL. Tất cả runtime assets nằm trong dự án.
5. **Tương tác:** modal ảnh, ghi chú sau ảnh, checkpoint thổi nến, checkpoint mở thư, đọc ngay toàn bộ, nhường cuộn cho người đọc, đọc lại thư, phát lại toàn bộ.
6. **Chuyển động:** mask chuyển cảnh theo loại cảnh, ảnh lật/rơi/xòe album, typography reveal, SVG path, các lớp parallax theo con trỏ, ánh sáng và hạt lấp lánh, nến và confetti, chuỗi dấu sáp–nắp–giấy, nét ký kết thúc. Đây là chuyển động CSS/WAAPI có easing và keyframe; không bổ sung thư viện mô phỏng vật lý hoặc Lottie chỉ để tăng số hiệu ứng.
7. **Âm thanh:** giữ bản nhạc original 4.0; một media element; Web Audio gain cho mức âm theo cảnh và cue tổng hợp; khởi tạo trong gesture mở quà; pause, mute, resume, replay và visibility lifecycle. Oscillator được dọn sau khi kết thúc.
8. **Mã nguồn:** giữ ES modules, FilmClock, grapheme planner, transition engine, build và server; thay scene markup/stylesheet cần thiết; bỏ đồ họa CSS cũ không còn dùng. Cấu hình ảnh, nhạc, nội dung chính và thời gian vẫn tập trung.

## Nguyên nhân và cách xử lý

| Vấn đề quan sát được ở mã 4.0 | Nguyên nhân | Xử lý 5.0 |
|---|---|---|
| Tiếng Việt không dùng đúng font chủ đạo | WOFF2 chỉ chứa Latin; lựa chọn font toàn câu rơi về system | Cung cấp đủ cmap tiếng Việt của cả bốn family và kiểm tra thực tế |
| Giấy thư thay đổi chiều cao khi viết | Đoạn ẩn/hiện, thêm text làm reflow; gán scrollTop=scrollHeight mỗi lần | Spacer không đọc bởi screen reader giữ kích thước; lớp mực hiện dần; bám vị trí cuối mực; người đọc có thể giành quyền cuộn |
| Không biết phải chạm phong bì | Chỉ có aria-label, thiếu câu hướng dẫn nhìn thấy | Chỉ dẫn rõ “Chạm để mở thư”, button thật và trạng thái mở |
| Trải nghiệm xem thụ động | Nến tự tắt theo thời gian | Checkpoint theo hành động, không tự bỏ qua kể cả frame nhảy xa |
| Đọc thư chưa xong đã kết thúc | Timeline tự rời thư | Checkpoint cuối thư, đóng thư chủ động |
| Phong bì/animation khó bảo trì | Stylesheet có nhiều lớp override, trạng thái dựa thời điểm | Một stylesheet thiết kế mới; một nguồn thời gian; trạng thái đã hoàn thành và gate rõ ràng |
| Yêu cầu nhạc không có trong ZIP | Config trỏ `sound.wav` thiếu rồi mới dựa source sau | Trỏ trực tiếp bản acoustic thực có; đường dẫn nhạc tùy chọn để trống |
| Chữ ký mất ở mốc chính xác (phát hiện trong QA 5.0) | So sánh local time sau phép trừ floating point | So sánh cùng mốc absolute time với checkpoint; test đọc-all/read-again |
| Atlas mất sau khi tập trung hóa đường dẫn (phát hiện trong QA 5.0) | URL CSS custom property tương đối được resolve theo stylesheet | Resolve từ document base thành URL tuyệt đối; kiểm tra decode và CSS URL |

## Kết quả xác nhận

- `npm test`: **12/12 đạt**: timeline liền mạch, sáu ảnh theo thứ tự, clock pause/reset, grapheme NFC, bảo toàn nội dung, input số, escaping, glyph coverage, checkpoint không bị bỏ qua, khung thư dành trước chỗ cho chữ.
- FontTools: **không thiếu** bộ chữ tiếng Việt hoa/thường kiểm tra ở cả bốn font.
- `npm run build`: đạt.
- `npm run verify`: đạt; so sánh SHA-256 bản sao source/assets trong dist và xác nhận mọi đường dẫn asset từ config tồn tại.
- Chromium browser QA: **60 assertion đạt** trên 320×568, 390×844, 844×390; **62 assertion đạt** trên 1440×900 sau khi bổ sung decode atlas và kiểm tra URL CSS. Bản kiểm thử cuối tại 390×844 với animation/transition CSS bị tắt đạt **62 assertion**.
- Luồng QA gồm sáu ảnh thực, mở/đóng modal, ghi chú hiển thị khi pause, nến chờ thao tác, phong bì chờ thao tác, viết tiếng Việt, pause mực, kích thước đoạn ổn định, giấy trong viewport, đọc toàn bộ, chữ ký Dylan, đóng thư, đọc lại, replay xóa checkpoint, mute/unmute.
- Quan sát trực tiếp giao diện cover desktop, phong bì, giấy thư, album mobile. Nhập sai/đúng mật mã và bấm thổi nến/mở thư bằng UI thực.
- Không có lỗi JavaScript ứng dụng trong bộ regression; trình duyệt có log lỗi từ extension của môi trường, không từ mã website.
- Không lưu hay truyền ảnh cá nhân sang dịch vụ đồ họa; atlas được tạo không dùng ảnh người nhận làm đầu vào.

## Giới hạn còn lại — chưa được xác nhận

- Không có iPhone/Android vật lý trong phiên làm việc. `inputmode=numeric` và bố cục visual viewport đã được triển khai, nhưng chưa kiểm chứng bàn phím OS thực, zoom/keyboard animation, notch và audio route trên thiết bị thật.
- Chưa chạy Safari/WebKit hoặc Firefox. QA là Chromium với viewport iframe, không được xem là chứng nhận tương thích mọi trình duyệt.
- Chế độ tắt animation trong QA là CSS override; chưa thử thay đổi thiết lập reduced motion của hệ điều hành thật. Mã production có media query và listener `prefers-reduced-motion`.
- Chưa đo FPS/GPU/battery trên điện thoại yếu hoặc mạng di động chậm. Atlas PNG khoảng 2.5 MiB được preload; đây là asset lớn nhất. Không có benchmark đảm bảo 60 fps.
- Điều khiển Web Audio/media đã kiểm tra theo trạng thái; chưa đánh giá chủ quan chất lượng âm/độ cân bằng qua loa điện thoại thật. Autoplay có thể yêu cầu một thao tác bật lại âm thanh tùy browser/OS.
- Không dùng micro để thổi nến; tương tác là chạm có chủ đích. Không có vật lý mô phỏng thực hoặc morph giữa hình dạng SVG phức tạp; chuyển động được đạo diễn bằng easing/keyframe.
- Gói ZIP là sản phẩm bàn giao local/source + production build; chưa triển khai lên dịch vụ hosting công khai.

## Nguồn nghiên cứu và quyền sử dụng

- Input keyboard: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode
- Visual viewport: https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport
- Open Doodles official license: https://www.opendoodles.com/about
- Google Fonts source / OFL: xem `public/assets/fonts/SOURCES.md` và thư mục `licenses/`.
- Artwork sinh cho dự án: xem `public/assets/illustrations/GENERATED-ART.md`; không gán nhầm giấy phép CC0 cho artwork này.
