# Portfolio — Lê Bảo Hoàng

Trang portfolio phong cách **Hybrid Dark-to-Light Creative Studio** (mở đầu Dark Cinematic Showreel, chuyển vùng trưng bày Editorial Paper sáng tương phản cao, chốt bằng Dark Contact Footer), trưng bày TVC quảng cáo, Motion Graphics, Kinetic Typography, Documentary Shorts và Ấn phẩm Thiết kế & In ấn. Chạy tĩnh 100% — mở trực tiếp `index.html` hoặc deploy ngay lên **GitHub Pages** không cần bước build.

## Stack & Thư viện tích hợp
- **Tailwind CSS** — Hệ thống layout & design tokens (`obsidian`, `paper`, `accent`).
- **GSAP 3 + ScrollTrigger + Flip** — Chuyển động mở đầu, cuộn theo nhịp, đổi lọc mượt, magnetic button & custom cursor (`PLAY` / `ZOOM`).
- **Lenis** — Cuộn trang quán tính mượt đồng bộ với `ScrollTrigger`.
- **Plyr** — Trình phát video Cinema tối giản, đồng bộ màu nhận diện.
- **PhotoSwipe v5** — Trình xem ảnh thiết kế full-res hỗ trợ zoom con lăn, pinch-to-zoom, kéo pan 360° & vuốt chạm mobile.
- **Lucide Icons** — Hệ thống icon vector sắc nét đồng bộ.

## Cấu trúc thư mục
- `index.html`, `styles.css`, `app.js` — Giao diện Hybrid Dark-to-Light, Adaptive Glass Navbar, Video Cinema Modal, PhotoSwipe Gallery & Deep Linking (`#project=<id>`).
- `data/projects.js` — Danh sách toàn bộ dự án kèm kích thước ảnh (`w`, `h`) cho PhotoSwipe.
- `assets/videos/` — Video MP4 chuẩn web (H.264, `faststart`).
- `assets/posters/` — Ảnh đại diện WebP của từng video.
- `assets/images/` & `assets/thumbs/` — Ảnh thiết kế & in ấn (WebP bản full và thumbnail).
- `tools/build-media.py` — Script nén tối ưu video, render PDF và chuyển đổi ảnh WebP.

## Đưa lên GitHub Pages
```bash
git init
git add .
git commit -m "Redesign portfolio with Hybrid Dark-to-Light & Pro Stack"
git branch -M main
git remote add origin https://github.com/<username>/<repo-name>.git
git push -u origin main
```
Sau đó vào **Repository → Settings → Pages → Source: Deploy from a branch (`main` / `/ (root)`)** để nhận đường link công khai.
