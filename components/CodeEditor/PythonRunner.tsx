import React, { useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

export interface PythonRunnerRef {
  runCode: (code: string) => void;
}

interface PythonRunnerProps {
  onOutput: (output: string) => void;
  onError: (error: string) => void;
  onGameCommands: (commands: string) => void;
  onReady?: () => void;
}

// HTML with Pyodide loaded from CDN for Python execution
const PYODIDE_HTML = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js"></script>
</head>
<body>
<script>
let pyodide = null;
let isReady = false;

// Game command collector
const gameCommands = [];

// Override game functions
const GAME_SETUP = \`
import sys
from io import StringIO

_game_commands = []

def move(n=1):
    for _ in range(n):
        _game_commands.append("move(1)")

def turn_right():
    _game_commands.append("turn_right()")

def turn_left():
    _game_commands.append("turn_left()")

def place_block(block_type="dirt"):
    _game_commands.append(f'place_block("{block_type}")')

def mine():
    _game_commands.append("mine()")

def say(message):
    _game_commands.append(f'say("{message}")')
    print(f"史蒂夫说：{message}")

def jump():
    _game_commands.append("jump()")

def get_commands():
    return "\\n".join(_game_commands)
\`;

async function init() {
  try {
    pyodide = await loadPyodide();
    isReady = true;
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));
  } catch (e) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', data: 'Failed to load Python: ' + e.message }));
  }
}

async function runCode(code) {
  if (!isReady) return;

  try {
    // Redirect stdout
    pyodide.runPython(\`
import sys
from io import StringIO
_stdout = StringIO()
sys.stdout = _stdout
    \`);

    // Reset game commands
    pyodide.runPython(GAME_SETUP);

    // Run user code
    pyodide.runPython(code);

    // Get output
    const output = pyodide.runPython('_stdout.getvalue()');
    sys.stdout = sys.__stdout__;

    // Get game commands
    const commands = pyodide.runPython('get_commands()');

    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'output',
      data: output || '',
      commands: commands || ''
    }));
  } catch (e) {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'error',
      data: e.message || String(e)
    }));
  }
}

window.runCode = runCode;
init();
</script>
</body>
</html>
`;

export const PythonRunner = forwardRef<PythonRunnerRef, PythonRunnerProps>(
  ({ onOutput, onError, onGameCommands, onReady }, ref) => {
    const webviewRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
      runCode: (code: string) => {
        webviewRef.current?.injectJavaScript(
          `runCode(${JSON.stringify(code)}); true;`
        );
      },
    }));

    const handleMessage = useCallback(
      (event: { nativeEvent: { data: string } }) => {
        try {
          const msg = JSON.parse(event.nativeEvent.data);
          if (msg.type === 'ready') {
            onReady?.();
          } else if (msg.type === 'output') {
            onOutput(msg.data ?? '');
            if (msg.commands) onGameCommands(msg.commands);
          } else if (msg.type === 'error') {
            onError(msg.data ?? 'Unknown error');
          }
        } catch {
          // ignore parse errors
        }
      },
      [onOutput, onError, onGameCommands, onReady]
    );

    return (
      <View style={styles.hidden}>
        <WebView
          ref={webviewRef}
          source={{ html: PYODIDE_HTML }}
          onMessage={handleMessage}
          javaScriptEnabled
          originWhitelist={['*']}
          style={styles.webview}
        />
      </View>
    );
  }
);

PythonRunner.displayName = 'PythonRunner';

const styles = StyleSheet.create({
  hidden: {
    width: 0,
    height: 0,
    overflow: 'hidden',
  },
  webview: {
    width: 1,
    height: 1,
  },
});
