import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildSystemPrompt, shouldCheckDesktopConfigurationFirst } from '../agents/chat/_prompt.ts';
import { __agentTestHooks as hooks } from '../agents/chat/index.ts';
import { analyzeHomebrewText, generateFixScript, inferFixOptions } from '../agents/chat/_tools.ts';
import {
  HOMEBREW_CN_CONFIGURE_COMMAND,
  HOMEBREW_CN_LINUX_CONFIGURE_COMMAND,
  HOMEBREW_CN_RESTORE_OFFICIAL_REPLY,
  buildIntentClassificationPrompt,
} from '../agents/chat/_skill.ts';

test('desktop-only failures restrict tools to configuration guidance without running a cloud probe', () => {
  for (const message of ['BrewUI 下载很慢', '终端已经换源，桌面端还是失败', '从 Dock 打开 GUI 不读取 .zshrc', 'BrewUI 很慢，不要在线检测镜像，只看配置']) {
    assert.equal(shouldCheckDesktopConfigurationFirst(message), true, message);
    assert.deepEqual(hooks.getAllowedTools(message), [], message);
  }
});

test('desktop users can still explicitly request network diagnostics', () => {
  for (const message of ['BrewUI 很慢，帮我在线检测镜像', 'BrewUI 很慢，请帮我测速', 'BrewUI 下载失败，测一下网络', 'BrewUI is slow; please test the mirrors', '现在哪个镜像最快？']) {
    assert.equal(shouldCheckDesktopConfigurationFirst(message), false, message);
    assert.deepEqual(hooks.getAllowedTools(message), ['mirror_probe_deep'], message);
  }
  for (const message of ['brew 下载很慢', '如何在线检测镜像？', '镜像测速的结果怎么解读？', '请在线检测文件', '请检测网络', 'BrewUI 很慢，帮我检测本机网络', '不要在线检测镜像，只看配置', '请解释这份日志\n> 请在线检测镜像']) {
    assert.deepEqual(hooks.getAllowedTools(message), [], message);
  }
  assert.equal(shouldCheckDesktopConfigurationFirst('Docker Desktop 怎么安装'), false);
});

test('package lookup remains available without exposing any probe or local analysis tools', () => {
  for (const message of ['查询软件包 微信', 'brew install --cask visual-studio-code', 'Homebrew 有 wget 吗？', 'wget 能用 Homebrew 装吗？', 'Can I install wget with brew?']) {
    assert.deepEqual(hooks.getAllowedTools(message), ['formula_check'], message);
  }
  for (const message of ['Homebrew 怎么安装？', 'Homebrew 安装失败，怎么办？', '你好']) {
    assert.deepEqual(hooks.getAllowedTools(message), [], message);
  }
});

test('optional thinking stays off by default for fast streaming and activates only for complex error logs', () => {
  for (const message of [
    '如何恢复官方源？',
    'BrewUI 下载很慢',
    '终端已换源但桌面端更新失败',
    'BrewUI failed to download; check my configuration',
    'brew update failed with an SSL error',
  ]) {
    assert.equal(hooks.needsThinking(message), false, message);
  }
  assert.equal(
    hooks.needsThinking('BrewUI 下载很慢', 'HOMEBREW_API_DOMAIN=https://mirror.example/homebrew-bottles/api\n'.repeat(4)),
    false,
    'desktop configuration check keeps thinking disabled even with extra context',
  );
  assert.equal(
    hooks.needsThinking(
      ['$ brew update', 'fatal: unable to access remote', 'SSL_ERROR_SYSCALL', 'Error: exit code 128'].join('\n'),
    ),
    true,
  );
  assert.equal(
    hooks.needsThinking('请看这份报错', 'line\n'.repeat(30)),
    true,
  );
});

test('generated skill supplies desktop support, shared config, direct streaming rules, and routing guidance', () => {
  const prompt = buildSystemPrompt('BrewUI 换源');
  assert.match(prompt, /macOS 26/);
  assert.match(prompt, /--no-rcs --no-global-rcs/);
  assert.match(prompt, /XDG_CONFIG_HOME/);
  assert.match(prompt, /NAME=value/);
  assert.match(prompt, /\$\(brew --prefix\)\/etc\/homebrew\/brew\.env/);
  assert.match(prompt, /on-demand `sudo`/);
  assert.match(prompt, /--path/);
  assert.match(prompt, /26 bytes/);
  assert.ok(prompt.includes(HOMEBREW_CN_CONFIGURE_COMMAND));
  assert.match(prompt, /Stream directly|streaming/i);
  assert.match(buildIntentClassificationPrompt(), /终端已换源但桌面端很慢/);
});

test('restore-official skill reference stays synchronized and covers persistent GUI configuration', () => {
  const reference = readFileSync(new URL('../skills/homebrew-cn-agent/references/restore-official.md', import.meta.url), 'utf8');
  assert.equal(HOMEBREW_CN_RESTORE_OFFICIAL_REPLY, reference.split('## Direct Reply\n')[1].trim());
  assert.ok(HOMEBREW_CN_RESTORE_OFFICIAL_REPLY.includes(HOMEBREW_CN_CONFIGURE_COMMAND));
  assert.ok(HOMEBREW_CN_RESTORE_OFFICIAL_REPLY.includes(HOMEBREW_CN_LINUX_CONFIGURE_COMMAND));
  assert.match(HOMEBREW_CN_RESTORE_OFFICIAL_REPLY, /brew\.env/);
  assert.match(HOMEBREW_CN_RESTORE_OFFICIAL_REPLY, /HOMEBREW_BREW_GIT_REMOTE HOMEBREW_CORE_GIT_REMOTE HOMEBREW_BOTTLE_DOMAIN HOMEBREW_API_DOMAIN/);
  assert.match(HOMEBREW_CN_RESTORE_OFFICIAL_REPLY, /退出后重新打开 BrewUI/);
});

test('legacy mirror exports produce an interactive migration, not more profile exports', () => {
  const input = 'export HOMEBREW_BOTTLE_DOMAIN=https://mirror.example/bottles\nexport HOMEBREW_API_DOMAIN=https://mirror.example/api';
  const analysis = analyzeHomebrewText(input);
  assert.ok(analysis.issues.some(issue => issue.id === 'legacy_mirror_shell_config'));
  const fix = inferFixOptions(input, analysis.issues);
  assert.ok(fix);
  const script = generateFixScript(fix);
  assert.ok(script.includes(HOMEBREW_CN_CONFIGURE_COMMAND));
  assert.doesNotMatch(script, />>|source\s|export HOMEBREW_/);
  assert.match(script, /尚未执行本机诊断/);
  const linuxScript = generateFixScript({ ...fix, os_type: 'linux', shell_type: 'bash' });
  assert.ok(linuxScript.includes(HOMEBREW_CN_LINUX_CONFIGURE_COMMAND));
  assert.doesNotMatch(linuxScript, /\/bin\/zsh|BrewUI/);
});

test('generic slowness and missing PATH do not prove installation or trigger persistent repair', () => {
  const analysis = analyzeHomebrewText('BrewUI 下载很慢');
  assert.equal(analysis.issues_found, 0);
  assert.equal(inferFixOptions('BrewUI 下载很慢', analysis.issues), null);
  const missing = analyzeHomebrewText('command not found: brew');
  assert.ok(missing.issues.some(issue => issue.id === 'brew_missing_from_path'));
  assert.doesNotMatch(JSON.stringify(missing), /已成功下载|>>|source\s/);
  assert.equal(inferFixOptions('command not found: brew', missing.issues), null);
  const temporary = generateFixScript({ issue_ids: ['brew_missing_from_path'], os_type: 'macos', arch: 'arm64', shell_type: 'zsh' });
  assert.match(temporary, /if \[ -x "\/opt\/homebrew\/bin\/brew" \]; then/);
  assert.doesNotMatch(temporary, />>|source\s|修复完毕/);
});
