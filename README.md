# Carlos De la Cruz, portfolio

Static one-page site built with React and Vite.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

- All the copy lives in `src/content.js`.
- Layout and interactions are in `src/App.jsx`, styles in `src/styles.css`.
- The robot is an original 3D model. `art/robot.py` builds and renders every scene with Blender's Python module; the renders are exported as WebP to `public/img`.
