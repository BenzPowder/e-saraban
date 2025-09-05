const fs = require('fs');
const path = require('path');

// Create public/css directory if it doesn't exist
const cssDir = path.join(__dirname, 'public', 'css');
if (!fs.existsSync(cssDir)) {
    fs.mkdirSync(cssDir, { recursive: true });
}

// Create public/js directory if it doesn't exist
const jsDir = path.join(__dirname, 'public', 'js');
if (!fs.existsSync(jsDir)) {
    fs.mkdirSync(jsDir, { recursive: true });
}

// Create a simple CSS file with Tailwind directives
const cssContent = `@tailwind base;
@tailwind components;
@tailwind utilities;`;

// Create a simple JS file with Alpine.js
const jsContent = `import 'alpinejs';

// Your custom JavaScript code here
console.log('App.js loaded');`;

// Write CSS file
fs.writeFileSync(path.join(cssDir, 'app.css'), cssContent);

// Write JS file
fs.writeFileSync(path.join(jsDir, 'app.js'), jsContent);

console.log('Basic asset files created successfully!');
console.log('Please run: npx tailwindcss -i ./public/css/app.css -o ./public/css/compiled.css --watch');
console.log('And include compiled.css in your HTML instead of app.css');
