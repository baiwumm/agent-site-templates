// Shared Chrome/Edge launcher for screenshot and gallery verification scripts.
export async function launchBrowser(chromium) {
  const channels = [...new Set([process.env.PREVIEW_BROWSER, 'chrome', 'msedge'].filter(Boolean))];
  const failures = [];

  for (const channel of channels) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch (error) {
      failures.push(`${channel}: ${String(error.message).split('\n')[0]}`);
    }
  }

  throw new Error(
    [
      'could not launch Chrome or Edge. Install one, set PREVIEW_BROWSER=chrome|msedge, or install Playwright\'s browser.',
      ...failures.map((line) => `  ${line}`),
    ].join('\n'),
  );
}
