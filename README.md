# QA Speak — Mobile-First IT & Healthcare QA English PWA

Ứng dụng học và thi tiếng Anh chuyên ngành Senior Healthcare QA / Automation / Security cho điện thoại (iOS & Android PWA), bám sát 100% 8 học phần **KAN-20 → KAN-27 (`ENG-01` → `ENG-08`)** trên Jira Board `KAN`.

## Tính năng chính
- **Lộ trình 60 phút / ngày (16 ngày):** Checklist 4 chặng (10p + 15p + 15p + 20p), đồng hồ bấm giờ tích hợp, streak theo ngày.
- **Đầy đủ 8 học phần Jira (`KAN-20` → `KAN-27`):** Từ vựng có phát âm EN-US, mẫu câu chuẩn Native IT, bẫy Vinglish cần tránh.
- **Thi Pass Gate (≥ 80/100 → `Done`):**
  - Đủ các dạng bài thi thực tế: Dịch câu IT, Stand-up 60s bấm giờ + Mic, viết Bug Report `NM109`, Đóng vai 3 lượt với Dev/PM (`ENG-02`, `ENG-05`), phân biệt HTTP & đọc log HL7/EDI + 6 MCQ (`ENG-03`), Review PR diff chuẩn nhãn `blocking:/suggestion:/nit:` (`ENG-04`), đặt ≥5 câu hỏi AI Booking (`ENG-06`), Email BLUF ≤ 150 từ (`ENG-07`), Mock Interview 5 câu 4 tiêu chí (`ENG-08`).
  - **Chấm điểm Hybrid:** Kết hợp **AI Gemini Examiner** (nhập key miễn phí trong `Jira & Key`) + **Offline Rubric Engine** tự động khi không có key hoặc học offline.
- **Tích hợp Jira Board (`luongbaonguyen12.atlassian.net`):**
  - Mở thẳng từng ticket `KAN-20..KAN-27` để kéo `Done` thủ công.
  - Hỗ trợ nhập Email + Atlassian API Token để bấm **1 chạm** tự chuyển ticket sang `Done` và ghi comment điểm thi lên Jira.

## Chạy nhanh trên điện thoại

### Cách 1: Dùng ngay qua Wi-Fi nội bộ
```bash
npm install
npm run dev
```
Sau đó mở `http://<IP-máy-tính>:3000` trên Safari (iPhone) hoặc Chrome (Android), bấm **Add to Home Screen** để cài như app thật.

### Cách 2: Deploy miễn phí lên Vercel (khuyên dùng để bật Mic ổn định qua HTTPS!)
> Lưu ý: Trình duyệt di động yêu cầu **HTTPS** để bật Microphone (`SpeechRecognition`) và cài PWA hoàn chỉnh. Deploy lên Vercel hoàn toàn miễn phí và có HTTPS sẵn!

1. Push repo lên GitHub.
2. Import vào [vercel.com](https://vercel.com) → Deploy (không cần cấu hình gì thêm).
3. Mở link `https://<app-cua-ban>.vercel.app` trên điện thoại → **Add to Home Screen**.
