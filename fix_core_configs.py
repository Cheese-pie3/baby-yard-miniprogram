from pathlib import Path
import json
base = Path('D:/baby-yard')
app = {
  'pages': [
    'pages/index/index',
    'pages/setup/setup',
    'pages/publish/publish',
    'pages/milestone/milestone',
    'pages/care/care',
    'pages/family/family',
    'pages/profile/profile',
    'pages/join/join',
    'pages/requests/requests'
  ],
  'window': {
    'navigationBarTitleText': '????',
    'navigationBarBackgroundColor': '#FFF9F1',
    'navigationBarTextStyle': 'black',
    'backgroundColor': '#FFF9F1'
  },
  'tabBar': {
    'color': '#9A8B7F',
    'selectedColor': '#D9855B',
    'backgroundColor': '#FFFFFF',
    'borderStyle': 'white',
    'list': [
      {'pagePath': 'pages/index/index', 'text': '??'},
      {'pagePath': 'pages/milestone/milestone', 'text': '??'},
      {'pagePath': 'pages/care/care', 'text': '??'},
      {'pagePath': 'pages/family/family', 'text': '??'},
      {'pagePath': 'pages/profile/profile', 'text': '??'}
    ]
  },
  'style': 'v2',
  'sitemapLocation': 'sitemap.json'
}
(base / 'miniprogram/app.json').write_text(json.dumps(app, ensure_ascii=True, indent=2) + '\n', encoding='ascii')

project = {
  'description': '???????????',
  'miniprogramRoot': 'miniprogram/',
  'cloudfunctionRoot': 'cloudfunctions/',
  'packOptions': {'ignore': [], 'include': []},
  'setting': {
    'urlCheck': True,
    'es6': True,
    'enhance': True,
    'postcss': True,
    'preloadBackgroundData': False,
    'minified': True,
    'coverView': True,
    'autoAudits': False,
    'showShadowRootInWxmlPanel': False,
    'uglifyFileName': False,
    'checkInvalidKey': True,
    'uploadWithSourceMap': True,
    'compileHotReLoad': False,
    'useMultiFrameRuntime': True,
    'useApiHook': True,
    'useApiHostProcess': True,
    'babelSetting': {'ignore': [], 'disablePlugins': [], 'outputPath': ''},
    'useIsolateContext': False,
    'packNpmManually': False,
    'packNpmRelationList': [],
    'minifyWXSS': True,
    'disableUseStrict': False,
    'minifyWXML': True,
    'showES6CompileOption': False,
    'useCompilerPlugins': False,
    'ignoreUploadUnusedFiles': True,
    'useStaticServer': True,
    'compileWorklet': False,
    'localPlugins': False,
    'condition': False,
    'swc': False,
    'disableSWC': True
  },
  'compileType': 'miniprogram',
  'libVersion': 'latest',
  'appid': 'wx6591cb3e4b15f1d3',
  'projectname': 'baby-yard',
  'simulatorType': 'wechat',
  'simulatorPluginLibVersion': {},
  'condition': {},
  'editorSetting': {'tabIndent': 'insertSpaces', 'tabSize': 2},
  'srcMiniprogramRoot': 'miniprogram/'
}
(base / 'project.config.json').write_text(json.dumps(project, ensure_ascii=True, indent=2) + '\n', encoding='ascii')
