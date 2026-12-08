const fs = require('fs');

const files = [
  'components/Hero.js',
  'components/WhatIDo.js',
  'components/ExperienceSection.js',
  'components/EducationCertificationsSection.js',
  'components/EntrepreneurialExperience.js',
  'components/ThinkingNotes.js',
  'components/ContactSection.js',
  'components/Footer.js',
  'components/SkillsSection.js',
  'components/ToolsSystems.js',
  'components/WhereIAmBuilding.js'
];

files.forEach(f => {
  if (!fs.existsSync('C:/workspace/' + f)) return;
  const content = fs.readFileSync('C:/workspace/' + f, 'utf8');
  const ids = [];
  const regex = /id=["']([^"']+)["']/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    ids.push(match[1]);
  }
  const h2s = [];
  const h2Regex = /<h2[^>]*>([\s\S]*?)<\/h2>/g;
  while ((match = h2Regex.exec(content)) !== null) {
    h2s.push(match[1].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' '));
  }
  console.log(f);
  console.log('  IDs:', ids);
  console.log('  H2s:', h2s);
});
