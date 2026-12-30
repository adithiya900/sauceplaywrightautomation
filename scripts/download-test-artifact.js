const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const projectRoot = path.resolve(__dirname, '..');
const downloadsDirectory = path.join(projectRoot, 'downloads');
const artifacts = {
  html: {
    label: 'Playwright HTML report',
    source: path.join(projectRoot, 'playwright-report', 'index.html')
  },
  junit: {
    label: 'JUnit XML report',
    source: path.join(projectRoot, 'test-results', 'junit.xml')
  },
  pdf: {
    label: 'PDF test report',
    source: path.join(projectRoot, 'reports', 'saucedemo-test-report.pdf')
  }
};

const aliases = {
  html: 'html',
  'html-report': 'html',
  'index.html': 'html',
  junit: 'junit',
  'junit.xml': 'junit',
  xml: 'junit',
  pdf: 'pdf',
  'pdf-report': 'pdf',
  'saucedemo-test-report.pdf': 'pdf'
};

function printUsage() {
  console.log('Usage: npm run test:download -- --file <html|junit|pdf>');
  console.log('       npm run test:download -- --list');
  console.log('');
  console.log('Available artifacts:');
  for (const [name, artifact] of Object.entries(artifacts)) {
    console.log(`  ${name.padEnd(6)} ${artifact.label}`);
  }
}

function parseArguments(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--list') options.list = true;
    else if (argument === '--help' || argument === '-h') options.help = true;
    else if (argument === '--file' || argument === '-f') {
      options.file = argv[index + 1];
      index += 1;
    }
  }
  return options;
}

function resolveArtifactName(value) {
  if (!value) return null;
  return aliases[value.trim().toLowerCase()] || null;
}

function copyArtifact(name) {
  const artifact = artifacts[name];
  if (!fs.existsSync(artifact.source)) {
    throw new Error(
      `${artifact.label} was not found at ${path.relative(projectRoot, artifact.source)}. Run the relevant tests or npm run test:pdf first.`
    );
  }

  fs.mkdirSync(downloadsDirectory, { recursive: true });
  const destination = path.join(downloadsDirectory, path.basename(artifact.source));
  fs.copyFileSync(artifact.source, destination);
  console.log(`Downloaded ${artifact.label}: ${destination}`);
}

function askForArtifact() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.question('Which test artifact would you like to download (html, junit, or pdf)? ', (answer) => {
    rl.close();
    const name = resolveArtifactName(answer);
    if (!name) {
      console.error(`Unknown artifact: ${answer || '(empty)'}`);
      printUsage();
      process.exitCode = 1;
      return;
    }
    try {
      copyArtifact(name);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  });
}

const options = parseArguments(process.argv.slice(2));

if (options.help) {
  printUsage();
} else if (options.list) {
  printUsage();
} else if (options.file) {
  const name = resolveArtifactName(options.file);
  if (!name) {
    console.error(`Unknown artifact: ${options.file}`);
    printUsage();
    process.exitCode = 1;
  } else {
    try {
      copyArtifact(name);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
} else {
  askForArtifact();
}
