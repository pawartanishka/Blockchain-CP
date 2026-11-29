const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'client', 'src', 'config', 'contractConfig.js');
let content = fs.readFileSync(filePath, 'utf8');

const target = "export const CHARITY_CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';";
const replacement = "export const CHARITY_CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a';";

content = content.replace(target, replacement);
fs.writeFileSync(filePath, content, 'utf8');
console.log('SUCCESSFULLY_BOUND_ADDRESS');
