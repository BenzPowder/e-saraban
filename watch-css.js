const { exec } = require('child_process');
const chokidar = require('chokidar');

// Watch for changes in resources/views and resources/css
const watcher = chokidar.watch(['resources/views/**/*.blade.php', 'resources/css/**/*.css'], {
  ignored: /(^|[\/\\]\\.)/,
  persistent: true
});

// Log when files change
watcher.on('change', (path) => {
  console.log(`File ${path} has been changed. Recompiling CSS...`);
  
  // Recompile CSS
  exec('npx tailwindcss -i ./public/css/app.css -o ./public/css/compiled.css --minify', (error, stdout, stderr) => {
    if (error) {
      console.error(`Error: ${error.message}`);
      return;
    }
    if (stderr) {
      console.error(`stderr: ${stderr}`);
      return;
    }
    console.log(`CSS recompiled at ${new Date().toLocaleTimeString()}`);
  });
});

console.log('Watching for file changes. Press Ctrl+C to stop.');
