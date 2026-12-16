const js = require('@eslint/js')
const stylistic = require('@stylistic/eslint-plugin')
const globals = require('globals')

const names = (text, access) => Object.fromEntries(text.trim().split(/\s+/).map(name => [name, access]))

// The panel's files share their variables and functions, but ESLint reads one file at a time.
// These are the names that are defined in one file and used in another.

const interfaceNames = {
  ...names(`
    CSInterface SystemPath
    CEP TRANSLATE ISMAC PANELPATH MYDOCS LC AIVERSION VERSION TIMER INTMS STANDBYMS
    elapse elapseGroup elapseGroupEnd ELAPSEDEPTH
    LERT VARTOCEP CSSVARTOCEP GETREMOTEFILE GETLOCALFILE SETDIMACCENT STANDBYCALLBACK
    showMore showLess
    bottomDiv closedDiv mainDiv moreDiv newsDiv standbyDiv standbyBanner
    linkLess linkMore logoArt pwikaLogo wifiOff
  `, 'readonly'),
  ...names('INTERFACE ISPAGE LASTPATH LC OPENER SITEURL STYLE SYNCPATH', 'writable')
}

const scriptNames = {
  // from Illustrator
  ...names(`
    $ app alert selection File Folder Image Window RGBColor ZOrderMethod
    ExportOptionsWebOptimizedSVG ExportType IllustratorSaveOptions RasterImageLocation
    SVGCSSPropertyLocation SVGFontSubsetting SVGFontType SVGIdType
  `, 'readonly'),
  // sent by the interface, with VARTOCEP
  ...names('AIVERSION INTERFACE ISMAC LC PANELVERSION STARTUPTIME USEDHEAP', 'readonly'),
  ...names('LASTPATH SITEURL SYNCPATH', 'writable'),
  // Illustrator's colors, sent with CSSVARTOCEP
  ...names(`
    panelBg0 panelBorder1 checkedBox0 checkedBox1 checkedBox2 checkedBox3
    fieldContents0 labelText1 inputField2 inputField3 hamburger2 hamburger3
  `, 'readonly'),
  // from the other scripts
  ...names('TRANSLATE CONCATENATEPATH ISWEBPAGE STRCONTAINSSYNC', 'readonly'),
  ...names('ERRORS REPAIRS WARNINGS IMAGESMODIFIED IMAGESFIXED IMAGESFAILED STARTMS', 'writable')
}

// ExtendScript doesn't add the semicolon that is missing after "break" and "continue", as the
// standard says it should: the whole file is refused, and its functions don't exist.

const semicolonAfterJump = {
  meta: { fixable: 'code', schema: [] },
  create (context) {
    const check = (node) => {
      const last = context.sourceCode.getLastToken(node)
      const next = context.sourceCode.getTokenAfter(node)
      if (last.value === ';' || !next || next.value === '}') return

      context.report({
        node,
        message: 'Illustrator needs a semicolon here.',
        fix: fixer => fixer.insertTextAfter(last, ';')
      })
    }
    return { BreakStatement: check, ContinueStatement: check }
  }
}

module.exports = [
  // written by other people
  { ignores: ['illustrator-panel/CSXS/CSInterface.js', 'illustrator-panel/jsx/json.jsx', 'untracked/'] },

  js.configs.recommended,

  // StandardJS's layout: two spaces, single quotes, no semicolons
  stylistic.configs.customize({
    indent: 2,
    quotes: 'single',
    semi: false,
    braceStyle: '1tbs',
    commaDangle: 'never',
    arrowParens: false
  }),

  {
    files: ['eslint.config.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node }
  },
  {
    files: ['illustrator-panel/js/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...interfaceNames } }
  },
  {
    // ExtendScript is a JavaScript from 1999: anything newer is an error
    files: ['illustrator-panel/jsx/*.jsx'],
    languageOptions: { ecmaVersion: 3, sourceType: 'script', globals: scriptNames }
  },
  {
    rules: {
      '@stylistic/space-before-function-paren': ['error', 'always'],
      // //@target is an instruction for Illustrator, not a comment
      '@stylistic/spaced-comment': ['error', 'always', { line: { markers: ['@target illustrator'] }, block: { balanced: true } }],
      '@stylistic/max-statements-per-line': 'off',
      // "local": a function that looks unused may be called from another file
      'no-unused-vars': ['error', { vars: 'local', args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      // declaring the same var twice is harmless
      'no-redeclare': 'off'
    }
  },
  {
    files: ['illustrator-panel/jsx/*.jsx'],
    plugins: { pwika: { rules: { 'semicolon-after-jump': semicolonAfterJump } } },
    rules: {
      'pwika/semicolon-after-jump': 'error',
      '@stylistic/semi': 'off' // it would remove them
    }
  }
]
