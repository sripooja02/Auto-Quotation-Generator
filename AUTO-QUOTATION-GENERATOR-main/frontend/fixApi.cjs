const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  fs.readdirSync(dir).forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      filelist = walkSync(filePath, filelist);
    } else if (filePath.endsWith('.js') || filePath.endsWith('.jsx')) {
      filelist.push(filePath);
    }
  });
  return filelist;
};

const srcDir = path.join(process.cwd(), 'src');
const files = walkSync(srcDir);

files.forEach(file => {
  if (file.includes('axiosInstance.js')) return; // skip

  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  // Replace hardcoded localhost
  if (content.includes('http://localhost:5000')) {
    content = content.replace(/http:\/\/localhost:5000/g, '');
    changed = true;
  }

  if (content.includes('axios.get') || content.includes('axios.post') || content.includes('axios.put') || content.includes('axios.delete')) {
    // Determine the relative path to axiosInstance.js
    const isApiFolder = file.includes('src\\\\api') || file.includes('src/api');
    const importPath = isApiFolder ? './axiosInstance' : '../api/axiosInstance';
    
    // Replace import axios from 'axios' with import axiosInstance
    if (content.match(/import\s+axios\s+from\s+['"]axios['"];?/)) {
      content = content.replace(/import\s+axios\s+from\s+['"]axios['"];?/, `import axiosInstance from "${importPath}";`);
    } else if (!content.includes('axiosInstance')) {
      content = `import axiosInstance from "${importPath}";\n` + content;
    }

    // Replace axios. calls with axiosInstance.
    content = content.replace(/axios\.get/g, 'axiosInstance.get');
    content = content.replace(/axios\.post/g, 'axiosInstance.post');
    content = content.replace(/axios\.put/g, 'axiosInstance.put');
    content = content.replace(/axios\.delete/g, 'axiosInstance.delete');
    
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated ' + file);
  }
});
console.log('Done!');
