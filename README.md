# Login Character Interaction Demos

This repository contains three versions of the same account/password login interface with an interactive character scene.

![image-20260610230036721](C:\Users\Jack\AppData\Roaming\Typora\typora-user-images\image-20260610230036721.png)

## Versions

- `login-demo-static`: static HTML, CSS, and JavaScript demo.
- `login-demo-react`: React + Vite + TypeScript + Tailwind implementation.
- `login-demo-vue`: Vue 3 + Vite implementation.

The three versions share the same interaction model: the character scene follows the pointer by default, briefly reacts while the user types, and keeps the password-visible pose when the password field contains text and visibility is enabled.

## Project Structure

```text
.
|-- login-demo-static/
|   |-- demo.html
|   `-- assets/
|       |-- css/demo.css
|       `-- js/character-scene.js
|-- login-demo-react/
|   |-- src/
|   |-- package.json
|   `-- vite.config.ts
|-- login-demo-vue/
|   |-- src/
|   |-- package.json
|   `-- vite.config.js
`-- PROJECT_CONTEXT.md
```

## Requirements

- Node.js 18 or newer
- npm

## Static Demo

Open this file directly in a browser:

```text
login-demo-static/demo.html
```

To check JavaScript syntax:

```powershell
node --check .\login-demo-static\assets\js\character-scene.js
```

## React Demo

```powershell
cd .\login-demo-react
npm install
npm run dev
```

Build:

```powershell
npm run build
```

## Vue 3 Demo

```powershell
cd .\login-demo-vue
npm install
npm run dev
```

Build:

```powershell
npm run build
```

## Notes

- `node_modules`, build output, logs, and TypeScript build cache files are intentionally ignored.
- The React implementation includes simulated local authentication, forgot-password, and dashboard flows.
- The Vue implementation keeps the same login flow in a lightweight single-component app structure.
- See `PROJECT_CONTEXT.md` for historical context and detailed interaction rules.
