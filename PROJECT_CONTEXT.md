# Project Context

## Current Workspace

The active project directory was renamed from:

```text
D:\doc\code\Login\login_codex
```

to:

```text
D:\doc\code\Login\login
```

If a Codex session still points to the old path, reopen or switch the workspace to the new path.

## Project Structure

```text
D:\doc\code\Login\login
├─ character-interaction-optimized
│  ├─ demo.html
│  └─ assets
│     ├─ css
│     │  └─ demo.css
│     └─ js
│        └─ character-scene.js
├─ login-demo-vite
│  ├─ index.html
│  ├─ package.json
│  ├─ vite.config.ts
│  ├─ tailwind.config.ts
│  ├─ tsconfig.json
│  ├─ src
│  │  ├─ App.tsx
│  │  ├─ main.tsx
│  │  ├─ index.css
│  │  ├─ hooks
│  │  │  └─ use-auth.tsx
│  │  ├─ pages
│  │  │  ├─ LoginPage.tsx
│  │  │  ├─ ForgotPasswordPage.tsx
│  │  │  └─ DashboardPage.tsx
│  │  └─ components
│  │     ├─ AnimatedCharacters.tsx
│  │     ├─ InteractiveHoverButton.tsx
│  │     ├─ ThemeProvider.tsx
│  │     └─ ui
│  └─ dist
└─ login-demo-vue3
   ├─ index.html
   ├─ package.json
   ├─ vite.config.js
   ├─ src
   │  ├─ App.vue
   │  ├─ main.js
   │  ├─ style.css
   │  └─ components
   │     └─ AnimatedCharacters.vue
   └─ dist
```

## Versions

There are three implementations of the same login interface:

1. `character-interaction-optimized`
   - Static HTML/CSS/JS version.
   - Best for copying into ordinary web projects.

2. `login-demo-vite`
   - React + Vite + TypeScript + Tailwind version.
   - Uses a local simulated auth context.

3. `login-demo-vue3`
   - Vue 3 + Vite version.
   - Lightweight implementation with local component state.

## Shared UI Requirements Already Applied

All versions were optimized around the same requirements:

- Use a generic account/password login screen.
- Remove CareerCompass branding.
- Remove Google/social login.
- Remove demo/debug panels and demo text.
- Remove external font/image dependencies.
- Use Chinese login copy:
  - `账号登录`
  - `请输入账号和密码进入系统`
  - `账号`
  - `密码`
  - `记住账号`
  - `忘记密码？`
  - `登录`
- Use an icon button for password visibility instead of text.
- Keep the password visibility icon vertically centered in the password input.
- Keep the left-side animated characters as the visual asset.
- Provide generic forgot-password and login-success flows where applicable.

## Character Interaction Rules

The character animation behavior has been tuned several times. Preserve these rules:

1. Pointer follow is the default interaction.
2. While the user is actively typing, characters may enter a short input reaction.
3. When the user stops typing, hidden-password/input reactions should expire after about 700ms and return to pointer-follow behavior.
4. If the password has data and password visibility is turned on, characters must continue holding the password-visible/back-away pose even after:
   - the user stops typing,
   - the cursor leaves the input,
   - the mouse moves away.
5. Hidden-password reaction should not stay locked just because the password field contains data.

Important implementation details:

- Static version:
  - File: `character-interaction-optimized/assets/js/character-scene.js`
  - `passwordVisible` is now a long-lived state whenever `password.length > 0 && password.visible`.
  - `passwordHidden` is only active during the short typing window.

- React version:
  - File: `login-demo-vite/src/components/AnimatedCharacters.tsx`
  - `isShowingPassword = passwordLength > 0 && showPassword`.
  - `isHidingPassword` is tied to the short input window.

- Vue version:
  - File: `login-demo-vue3/src/components/AnimatedCharacters.vue`
  - `isShowingPassword` is computed from `passwordLength > 0 && showPassword`.
  - `isHidingPassword` is tied to active password typing.

## Build Commands

Static version:

```powershell
node --check .\character-interaction-optimized\assets\js\character-scene.js
```

React version:

```powershell
cd D:\doc\code\Login\login\login-demo-vite
npm.cmd run build
```

Vue 3 version:

```powershell
cd D:\doc\code\Login\login\login-demo-vue3
npm.cmd run build
```

## Dev Server Commands

React:

```powershell
cd D:\doc\code\Login\login\login-demo-vite
npm.cmd run dev -- --host 127.0.0.1 --port 5173
```

Vue 3:

```powershell
cd D:\doc\code\Login\login\login-demo-vue3
npm.cmd run dev -- --host 127.0.0.1 --port 5174
```

## Last Known Verification

- Static JS syntax check passed.
- React build passed after the latest password-visible behavior update.
- Vue 3 build passed after initial creation.
- `login-demo-vue3` dependencies were installed with `npm.cmd install`.

## Notes For Future Work

- The old workspace path no longer exists.
- Use absolute or workspace-relative paths under `D:\doc\code\Login\login`.
- Do not reintroduce external branding, Google login, external font links, or demo/debug panels unless explicitly requested.
- If changing animation behavior, update all three versions consistently.
