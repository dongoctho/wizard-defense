# Wizard Defense

Trò chơi web Pháp sư chống Robot lấy cảm hứng từ Magic Touch: Wizard for Hire.

## Chơi ngay

Mở `index.html` trong trình duyệt hoặc truy cập link deploy.

## Cách chơi

1. Robot sẽ rơi từ trên xuống
2. Nhìn vào biểu tượng trên robot
3. Vẽ ký hiệu đó trên màn hình (tam giác ▽, vòng tròn ○, tia sét ⚡, chữ V, ngôi sao ☆, chữ X ✕)
4. Phá hủy robot trước khi chúng chạm đất

## Tính năng

- 6 loại ký hiệu gesture recognition
- Hệ thống combo điểm
- Độ khó tăng dần theo wave
- Hiệu ứng nổ và âm thanh
- Lưu high score trên LocalStorage

## Deploy lên Vercel

```bash
npx vercel --prod
```

## Deploy lên Netlify

```bash
npx netlify deploy --dir=. --prod
```

## Cấu trúc dự án

```
wizard-defense/
├── index.html          # Entry point
├── css/style.css       # Styles
├── src/
│   ├── main.js         # Bootstrap Phaser
│   ├── config.js       # Constants
│   ├── scenes/         # Game scenes
│   ├── entities/       # Wizard, Robot, Particles
│   ├── systems/        # Gesture, Audio, Score
│   ├── ui/             # HUD, Buttons
│   └── utils/          # Math, Color, Storage
```

## Tech Stack

- HTML5 Canvas
- Phaser 3 (CDN)
- JavaScript ES6+
- Web Audio API
