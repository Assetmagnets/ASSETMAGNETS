const fs = require('fs');
const filePath = 'client/src/pages/CoursesPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
content = content.replace(
  '  CheckCircle,\r\n  X,',
  '  CheckCircle,\r\n  AlertCircle,\r\n  X,'
);
fs.writeFileSync(filePath, content);
console.log('Done - AlertCircle import added'); 
  