import * as lucide from 'lucide-react';

const icons = [
  'ShieldCheck',
  'LogOut',
  'ArrowLeft',
  'Users',
  'ShieldAlert',
  'PlusCircle',
  'Trash2',
  'KeyRound',
  'Mail',
  'Lock'
];

console.log('Testing Lucide icon imports:');
for (const icon of icons) {
  if (lucide[icon]) {
    console.log(`  - ${icon}: OK`);
  } else {
    console.error(`  - ${icon}: MISSING!`);
  }
}
