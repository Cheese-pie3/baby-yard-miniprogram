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
    'navigationBarTitleText': '\u5b9d\u5b9d\u5c0f\u9662',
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
      {'pagePath': 'pages/index/index', 'text': '\u52a8\u6001'},
      {'pagePath': 'pages/milestone/milestone', 'text': '\u7eaa\u5ff5'},
      {'pagePath': 'pages/care/care', 'text': '\u7167\u62a4'},
      {'pagePath': 'pages/family/family', 'text': '\u5bb6\u4eba'},
      {'pagePath': 'pages/profile/profile', 'text': '\u5b9d\u5b9d'}
    ]
  },
  'style': 'v2',
  'sitemapLocation': 'sitemap.json'
}
(base / 'miniprogram/app.json').write_text(json.dumps(app, ensure_ascii=True, indent=2) + '\n', encoding='ascii')
project = {
  'description': '\u5b9d\u5b9d\u5c0f\u9662\u9879\u76ee\u914d\u7f6e\u6587\u4ef6\u3002',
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
