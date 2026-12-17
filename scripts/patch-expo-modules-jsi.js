const fs = require('node:fs');
const path = require('node:path');

const packageRoot = path.join(
  __dirname,
  '..',
  'node_modules',
  'expo-modules-jsi',
);

const sourcePath = path.join(
  packageRoot,
  'apple',
  'Sources',
  'ExpoModulesJSI',
  'Runtime',
  'Values',
  'JavaScriptObject.swift',
);
const buildScriptPath = path.join(packageRoot, 'apple', 'scripts', 'build-xcframework.sh');

if (!fs.existsSync(sourcePath) || !fs.existsSync(buildScriptPath)) {
  console.log('expo-modules-jsi is not installed; skipping its iOS compatibility patch.');
  process.exit(0);
}

let source = fs.readFileSync(sourcePath, 'utf8');
if (!source.includes('let slotAddress = UInt(bitPattern: slot)')) {
  const slotDeclaration = '    nonisolated(unsafe) let slot = buffer.baseAddress!\n';
  const encodeCall = '        try encode(JavaScriptValue.Slot(slot), runtime)';
  if (source.split(slotDeclaration).length !== 2 || source.split(encodeCall).length !== 2) {
    console.error('Could not apply the Expo JSI Swift concurrency patch: dependency source changed.');
    process.exit(1);
  }
  source = source.replace(slotDeclaration, `${slotDeclaration}    let slotAddress = UInt(bitPattern: slot)\n`);
  source = source.replace(
    encodeCall,
    `        // Capture the pointer's Sendable address rather than its non-Sendable wrapper.\n        let isolatedSlot = UnsafeMutablePointer<facebook.jsi.Value>(bitPattern: slotAddress)!\n        try encode(JavaScriptValue.Slot(isolatedSlot), runtime)`,
  );
  fs.writeFileSync(sourcePath, source);
}

let buildScript = fs.readFileSync(buildScriptPath, 'utf8');
if (!buildScript.includes('CODE_SIGNING_ALLOWED=NO')) {
  const signingSetting = '    SKIP_INSTALL=NO \\\n';
  if (!buildScript.includes(signingSetting)) {
    console.error('Could not apply the Expo JSI signing patch: build script changed.');
    process.exit(1);
  }
  buildScript = buildScript.replace(signingSetting, `${signingSetting}    CODE_SIGNING_ALLOWED=NO \\\n`);
  fs.writeFileSync(buildScriptPath, buildScript);
}

console.log('Expo JSI iOS compatibility patches are applied.');
