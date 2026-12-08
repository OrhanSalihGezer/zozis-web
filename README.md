# React + Vite

## Vercel ve Firebase

- Vercel Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Firebase Authentication içinde Email/Password sağlayıcısını aç.
- Firebase Authentication > Settings > Authorized domains içine Vercel alan adını ekle.
- `firestore.rules` kurallarını kullandığın `ai-studio-ce75f3e8-8260-438e-a3ad-7233f286c275` Firestore veritabanına yayımla.
- Notlar `users/{uid}/app/notes` belgesinde; eski tarayıcı notları bulut belgesi boşsa ilk girişte aktarılır.
- Ana sayfadaki Windows uygulama düğmesi GitHub Releases içindeki en yeni `.exe` dosyasını `/api/latest-exe` üzerinden bulur; bağlantı bir saat önbellekte kalır.
- `/download` sayfası ziyaretçinin işletim sistemini algılar; Windows indirmesi hazır, macOS ve Linux indirmeleri beklemede.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
