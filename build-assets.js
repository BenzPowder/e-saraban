const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

// Create public directory if it doesn't exist
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir);
}

// Create public/css directory if it doesn't exist
const cssDir = path.join(publicDir, 'css');
if (!fs.existsSync(cssDir)) {
    fs.mkdirSync(cssDir, { recursive: true });
}

// Create public/js directory if it doesn't exist
const jsDir = path.join(publicDir, 'js');
if (!fs.existsSync(jsDir)) {
    fs.mkdirSync(jsDir, { recursive: true });
}

// Simple CSS file with Tailwind directives
const cssContent = `@tailwind base;
@tailwind components;
@tailwind utilities;`;

// Simple JS file with Alpine.js
const jsContent = `import Alpine from 'alpinejs';

window.Alpine = Alpine;

Alpine.start();`;

// Write CSS file
fs.writeFileSync(path.join(cssDir, 'app.css'), cssContent);

// Write JS file
fs.writeFileSync(path.join(jsDir, 'app.js'), jsContent);

console.log('Basic asset files created successfully!');

// Install required packages
console.log('Installing required packages...');
try {
    execSync('npm install -D tailwindcss postcss autoprefixer alpinejs', { stdio: 'inherit' });
    
    // Initialize Tailwind CSS
    if (!fs.existsSync('tailwind.config.js')) {
        execSync('npx tailwindcss init -p', { stdio: 'inherit' });
    }
    
    console.log('Packages installed successfully!');
} catch (error) {
    console.error('Error installing packages:', error.message);
}
