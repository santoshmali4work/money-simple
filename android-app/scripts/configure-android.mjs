import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const androidRoot = path.resolve('android');
async function findMainActivity(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = await findMainActivity(full);
      if (found) return found;
    } else if (entry.name === 'MainActivity.java') {
      return full;
    }
  }
  return null;
}

const file = await findMainActivity(path.join(androidRoot, 'app', 'src', 'main', 'java'));
if (!file) throw new Error('Generated MainActivity.java was not found.');
const current = await readFile(file, 'utf8');
const packageLine = current.match(/^package\\s+[^;]+;/m)?.[0];
if (!packageLine) throw new Error('Could not determine MainActivity package name.');

const source = `${packageLine}

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsetsController;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private void applyMoneySimpleStatusBar() {
        getWindow().setStatusBarColor(Color.rgb(247, 248, 245));
        View decor = getWindow().getDecorView();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsAppearance(
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS,
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                );
            }
        } else {
            decor.setSystemUiVisibility(
                decor.getSystemUiVisibility() | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
            );
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        applyMoneySimpleStatusBar();
    }

    @Override
    public void onResume() {
        super.onResume();
        applyMoneySimpleStatusBar();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyMoneySimpleStatusBar();
    }
}
`;
await writeFile(file, source);
console.log('Applied persistent native dark status-bar icons using WindowInsetsController with legacy fallback.');
