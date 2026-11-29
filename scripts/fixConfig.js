const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'client', 'src', 'config', 'contractConfig.js');
let content = fs.readFileSync(configPath, 'utf8');

const badPart = `export const getExplorerTxUrl = (txHash) => \${EXPLORER_URL}/tx/;
export const getExplorerAddressUrl = (address) => \${EXPLORER_URL}/address/;`;

const goodPart = `export const getExplorerTxUrl = (txHash) => \`\${EXPLORER_URL}/tx/\${txHash}\`;
export const getExplorerAddressUrl = (address) => \`\${EXPLORER_URL}/address/\${address}\`;`;

content = content.replace(badPart, goodPart);
fs.writeFileSync(configPath, content, 'utf8');
console.log('REPLACED_OK');
