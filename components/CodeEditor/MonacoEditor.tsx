import React, { useRef, useCallback } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { WebView } from 'react-native-webview';

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  height?: number;
}

function buildEditorHTML(initialCode: string, language: string, readOnly: boolean): string {
  const escapedCode = JSON.stringify(initialCode);
  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #1e1e1e; overflow: hidden; }
#editor { width: 100vw; height: 100vh; }
</style>
</head>
<body>
<div id="editor"></div>
<script src="https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js"></script>
<script>
require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' }});
require(['vs/editor/editor.main'], function() {
  const editor = monaco.editor.create(document.getElementById('editor'), {
    value: ${escapedCode},
    language: '${language}',
    theme: 'vs-dark',
    readOnly: ${readOnly},
    fontSize: 14,
    lineHeight: 22,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    lineNumbers: 'on',
    folding: false,
    automaticLayout: true,
    padding: { top: 10, bottom: 10 },
    fontFamily: 'monospace',
    scrollbar: { vertical: 'visible', horizontal: 'visible' },
    overviewRulerLanes: 0,
    renderLineHighlight: 'line',
    cursorBlinking: 'smooth',
  });

  editor.onDidChangeModelContent(function() {
    const value = editor.getValue();
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'change', value }));
  });

  window.setCode = function(code) {
    editor.setValue(code);
  };

  window.getCode = function() {
    return editor.getValue();
  };
});
</script>
</body>
</html>
`;
}

export function MonacoEditor({ value, onChange, language = 'python', readOnly = false, height = 280 }: MonacoEditorProps) {
  const webviewRef = useRef<WebView>(null);
  const isInternalChange = useRef(false);
  const { width } = useWindowDimensions();

  const handleMessage = useCallback(
    (event: { nativeEvent: { data: string } }) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data);
        if (msg.type === 'change') {
          isInternalChange.current = true;
          onChange(msg.value);
          isInternalChange.current = false;
        }
      } catch {
        // ignore
      }
    },
    [onChange]
  );

  const html = buildEditorHTML(value, language, readOnly);

  return (
    <View style={[styles.container, { height, width }]}>
      <WebView
        ref={webviewRef}
        source={{ html }}
        onMessage={handleMessage}
        javaScriptEnabled
        originWhitelist={['*']}
        scrollEnabled={false}
        style={styles.webview}
        injectedJavaScriptBeforeContentLoaded=""
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#1e1e1e',
  },
  webview: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
});
