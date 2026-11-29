import fs from 'node:fs';
import path from 'node:path';

const stringsPath = path.resolve('android/app/src/main/res/values/strings.xml');
if (fs.existsSync(stringsPath)) {
  const xml = `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">व्रत</string>
    <string name="title_activity_main">व्रत — काशी पंचांग</string>
    <string name="package_name">com.vrat.kashipanchang</string>
    <string name="custom_url_scheme">com.vrat.kashipanchang</string>
</resources>
`;
  fs.writeFileSync(stringsPath, xml, 'utf8');
  console.log('Patched strings.xml with Hindi app name: व्रत');
}

const stylesPath = path.resolve('android/app/src/main/res/values/styles.xml');
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, 'utf8');
  if (!styles.includes('android:statusBarColor')) {
    styles = styles.replace(
      '</style>',
      `        <item name="android:statusBarColor">#C85A17</item>
        <item name="android:navigationBarColor">#FFFFFF</item>
    </style>`
    );
    fs.writeFileSync(stylesPath, styles, 'utf8');
    console.log('Patched styles.xml with saffron status bar theme');
  }
}
