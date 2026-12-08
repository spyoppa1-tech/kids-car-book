# 자동차 도감

어린이(8세 전후)를 위한 자동차 도감 웹사이트입니다. 태블릿 위주, 휴대폰 보조.

- 사이트: https://spyoppa1-tech.github.io/kids-car-book/
- 만드는 방향: [docs/PROMPT.md](docs/PROMPT.md)
- 작업 순서: [docs/순서도.md](docs/순서도.md)
- 설계: [docs/설계제안.md](docs/설계제안.md)
- 데이터 넣는 법: [data/README.md](data/README.md)

## 개발

```bash
npm install
npm run dev        # 개발 서버
npm run validate   # 차량 데이터 검사
npm test           # 기능 테스트
npm run build      # 배포용 빌드 (데이터 검사 포함)
```

`main`에 합쳐지면 GitHub Actions가 검사 → 빌드 → GitHub Pages 배포를 자동으로 합니다.

글꼴: 주아(Jua), 고운돋움(Gowun Dodum) — SIL Open Font License 1.1 (`public/fonts/`).
