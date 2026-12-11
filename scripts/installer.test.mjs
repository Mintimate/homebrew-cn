import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, realpathSync, rmSync, existsSync, chmodSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const installer = fileURLToPath(new URL('../install.sh', import.meta.url));
const installerSource = readFileSync(installer, 'utf8');
const shells = ['/bin/bash', '/bin/zsh'].filter(existsSync);

// Every command runs in a disposable HOME/prefix with a mock brew and git.
// No actual Homebrew install, network request, sudo or user dotfile is touched.
function fixture(t, shell) {
  const root = mkdtempSync(join(tmpdir(), 'homebrew-cn-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const home = join(root, 'user');
  const prefix = join(root, 'prefix');
  const mockBin = join(root, 'mock-bin');
  for (const directory of [home, prefix, mockBin, join(prefix, 'bin'), join(prefix, '.git')]) mkdirSync(directory, { recursive: true });
  const log = join(root, 'calls.log');
  writeFileSync(log, '');
  function put(path, contents, executable = false) {
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, contents);
    if (executable) chmodSync(path, 0o755);
  }
  put(join(prefix, 'bin/brew'), `#!/bin/bash
printf 'brew %s\\n' "$*" >> "$TEST_LOG"
case "$1" in
  --prefix) printf '%s\\n' "$TEST_PREFIX" ;;
  --repo) printf '%s\\n' "$TEST_PREFIX" ;;
  --version)
    printf '%s\\n' "\${TEST_VERSION_OUTPUT-Homebrew 7.0.0}"
    if [[ -n "\${TEST_VERSION_ERROR:-}" ]]; then printf '%s\\n' "$TEST_VERSION_ERROR" >&2; fi
    exit "\${TEST_VERSION_STATUS:-0}" ;;
  update) echo 'mock update diagnostic' >&2; exit "\${TEST_UPDATE_STATUS:-0}" ;;
  *) echo "unexpected brew operation: $*" >&2; exit 90 ;;
esac
`, true);
  put(join(mockBin, 'git'), `#!/bin/bash
printf 'git %s\\n' "$*" >> "$TEST_LOG"
if [[ "$1" == ls-remote ]]; then
  [[ "\${TEST_MAIN:-present}" == present ]] || exit 2
  printf 'abc123\\trefs/heads/main\\n'
fi
if [[ "$1" == -C && "$3" == init ]]; then mkdir -p "$2/.git"; fi
if [[ "$1" == -C && "$3" == checkout && -n "\${TEST_BREW_TEMPLATE:-}" ]]; then
  mkdir -p "$2/bin"
  cp "$TEST_BREW_TEMPLATE" "$2/bin/brew"
  chmod +x "$2/bin/brew"
fi
exit 0
`, true);
  put(join(mockBin, 'sw_vers'), '#!/bin/bash\nprintf "%s\\n" "${TEST_MACOS:-26.0}"\n', true);
  put(join(mockBin, 'id'), '#!/bin/bash\nif [[ "$1" == -u ]]; then printf "%s\\n" "${TEST_UID:-501}"; else /usr/bin/id "$@"; fi\n', true);
  put(join(mockBin, 'sudo'), '#!/bin/bash\nprintf "sudo %s\\n" "$*" >> "$TEST_LOG"\necho "unexpected sudo" >&2\nexit 90\n', true);
  const env = {
    PATH: `${mockBin}:/usr/bin:/bin:/usr/sbin:/sbin`,
    HOME: home,
    SHELL: shell,
    INSTALLER_FILE: installer,
    TEST_PREFIX: prefix,
    TEST_LOG: log,
  };
  const bootstrap = `source "$INSTALLER_FILE"
get_homebrew_prefix() { printf '%s\\n' "$TEST_PREFIX"; }
detect_os() { echo macos; }
detect_arch() { echo arm64; }
preflight_check() { echo 'unexpected preflight' >&2; return 90; }
`;
  return {
    root, home, prefix, env, put, mockBin,
    run(code, overrides = {}) {
      return spawnSync(shell, ['-c', bootstrap + code], {
        cwd: root,
        env: { ...env, ...overrides },
        // Bash can treat a socket-backed stdin as remote and read .bashrc before the test code.
        stdio: ['ignore', 'pipe', 'pipe'],
        encoding: 'utf8',
        timeout: 10_000,
      });
    },
    contents: (path) => readFileSync(path, 'utf8'),
    calls: () => readFileSync(log, 'utf8'),
  };
}

function ok(result) {
  assert.equal(result.status, 0, `${result.error || ''}\n${result.stdout}\n${result.stderr}`);
}

for (const shell of shells) {
  const label = shell.split('/').at(-1);
  test(`${label}: direct and curl-style -c entry points forward arguments`, (t) => {
    const f = fixture(t, shell);
    for (const args of [[installer, '--help'], ['-c', installerSource, '--', '--help']]) {
      const result = spawnSync(shell, args, { cwd: f.root, env: f.env, encoding: 'utf8', timeout: 10_000 });
      ok(result);
      assert.match(result.stdout, /--configure/);
      assert.match(result.stdout, /-p, --path/);
      assert.equal(f.calls(), '');
    }
    const result = f.run('echo sourced');
    ok(result);
    assert.equal(result.stdout.trim(), 'sourced');
  });

  test(`${label}: root cannot install, configure or uninstall, but can read help`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, '.zshrc');
    const envFile = join(f.prefix, 'etc/homebrew/brew.env');
    const profileContents = 'export EDITOR=vim\n';
    const envContents = 'HOMEBREW_API_DOMAIN=https://old.example/api\n';
    f.put(profile, profileContents);
    f.put(envFile, envContents);
    const homeFiles = readdirSync(f.home);
    const configFiles = readdirSync(join(f.prefix, 'etc/homebrew'));
    for (const args of ['', '--path /opt/brew', '--configure', '--configure --path /opt/brew', '--uninstall', '-u']) {
      const result = f.run(`
detect_os() { echo 'unexpected OS detection' >&2; return 90; }
find_existing_homebrew() { echo 'unexpected brew discovery' >&2; return 90; }
main ${args}
`, { TEST_UID: '0' });
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stdout, /root/);
      assert.match(result.stdout, /普通用户/);
      assert.doesNotMatch(result.stdout, /安装验证通过|安装\/配置完成/);
      assert.doesNotMatch(result.stderr, /unexpected/);
      assert.equal(f.calls(), '');
      assert.equal(f.contents(profile), profileContents);
      assert.equal(f.contents(envFile), envContents);
      assert.deepEqual(readdirSync(f.home), homeFiles);
      assert.deepEqual(readdirSync(join(f.prefix, 'etc/homebrew')), configFiles);
    }
    for (const args of [[installer, '--help'], ['-c', installerSource, '--', '--help']]) {
      const result = spawnSync(shell, args, { cwd: f.root, env: { ...f.env, TEST_UID: '0' }, encoding: 'utf8', timeout: 10_000 });
      ok(result);
      assert.match(result.stdout, /--configure/);
    }
    assert.equal(f.calls(), '');
  });

  test(`${label}: configure migrates shell and user/XDG env without losing unrelated settings; repeat is idempotent`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, label === 'zsh' ? '.zshrc' : '.bash_profile');
    const xdg = join(f.home, 'xdg');
    const userEnv = join(f.home, '.homebrew/brew.env');
    const xdgEnv = join(xdg, 'homebrew/brew.env');
    const prefixEnv = join(f.prefix, 'etc/homebrew/brew.env');
    f.put(profile, '# unrelated\nexport EDITOR=vim\n# Homebrew 镜像配置 (TUNA)\nexport HOMEBREW_API_DOMAIN="https://old.example/api"\n');
    f.put(userEnv, 'HOMEBREW_API_DOMAIN=https://old-user.example/api\nHOMEBREW_NO_ANALYTICS=1\n');
    f.put(xdgEnv, 'HOMEBREW_BOTTLE_DOMAIN=https://old-xdg.example\nHOMEBREW_NO_ENV_HINTS=1\n');
    f.put(prefixEnv, 'HOMEBREW_NO_AUTO_UPDATE=1\nHOMEBREW_API_DOMAIN=https://old-prefix.example/api\n');
    const result = f.run("main --configure <<<'1'", { XDG_CONFIG_HOME: xdg });
    ok(result);
    assert.match(result.stdout, /未更新或升级已有 Homebrew/);
    assert.match(f.contents(profile), /export EDITOR=vim/);
    assert.doesNotMatch(f.contents(profile), /HOMEBREW_API_DOMAIN/);
    assert.equal(f.contents(userEnv), 'HOMEBREW_NO_ANALYTICS=1\n');
    assert.equal(f.contents(xdgEnv), 'HOMEBREW_NO_ENV_HINTS=1\n');
    assert.match(f.contents(prefixEnv), /HOMEBREW_NO_AUTO_UPDATE=1/);
    assert.match(f.contents(prefixEnv), /^HOMEBREW_API_DOMAIN=https:\/\/mirrors\.ustc\.edu\.cn\/homebrew-bottles\/api$/m);
    assert.doesNotMatch(f.contents(prefixEnv), /export |HOMEBREW_CORE_GIT_REMOTE|HOMEBREW_CASK_GIT_REMOTE/);
    assert.doesNotMatch(f.calls(), /brew update|git .*fetch|checkout|reset/);
    const before = [profile, prefixEnv, userEnv, xdgEnv].map(f.contents);
    const profileBackups = readdirSync(f.home).filter(name => name.startsWith(`${profile.split('/').at(-1)}.homebrew-cn-backup.`));
    assert.ok(profileBackups.length);
    ok(f.run("main --configure <<<'1'", { XDG_CONFIG_HOME: xdg }));
    assert.deepEqual([profile, prefixEnv, userEnv, xdgEnv].map(f.contents), before);
    assert.equal(readdirSync(f.home).filter(name => name.startsWith(`${profile.split('/').at(-1)}.homebrew-cn-backup.`)).length, profileBackups.length);
  });

  test(`${label}: declining mirror configuration reports the installed version and leaves the installation untouched`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, label === 'zsh' ? '.zshrc' : '.bash_profile');
    const envFile = join(f.prefix, 'etc/homebrew/brew.env');
    const profileContents = 'export EDITOR=vim\n';
    const envContents = 'HOMEBREW_API_DOMAIN=https://old.example/api\n';
    f.put(profile, profileContents);
    f.put(envFile, envContents);
    const homeFiles = readdirSync(f.home);
    const configFiles = readdirSync(join(f.prefix, 'etc/homebrew'));

    const result = f.run("main <<<'n'");
    ok(result);
    const output = result.stdout.replace(/\x1b\[[0-9;]*m/g, '');
    assert.ok(output.includes(`[信息] 已安装 Homebrew 7.0.0，路径：${f.prefix}`), output);
    assert.match(output, /本次仅调整镜像配置，不升级 Homebrew 或已安装的软件。/);
    assert.ok(output.indexOf('已安装 Homebrew 7.0.0') < output.indexOf('是否继续配置镜像？[Y/n]:'), output);
    assert.match(output, /已取消配置/);
    assert.doesNotMatch(output, /请选择镜像源|安装\/配置完成/);
    assert.equal(f.calls(), 'brew --prefix\nbrew --repo\nbrew --version\n');
    assert.equal(f.contents(profile), profileContents);
    assert.equal(f.contents(envFile), envContents);
    assert.deepEqual(readdirSync(f.home), homeFiles);
    assert.deepEqual(readdirSync(join(f.prefix, 'etc/homebrew')), configFiles);
  });

  test(`${label}: a broken installed brew exits before confirmation, mirror selection or configuration writes`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, label === 'zsh' ? '.zshrc' : '.bash_profile');
    const envFile = join(f.prefix, 'etc/homebrew/brew.env');
    const profileContents = 'export EDITOR=vim\n';
    const envContents = 'HOMEBREW_API_DOMAIN=https://old.example/api\n';
    f.put(profile, profileContents);
    f.put(envFile, envContents);
    const homeFiles = readdirSync(f.home);
    const configFiles = readdirSync(join(f.prefix, 'etc/homebrew'));

    for (const args of ['', '--configure']) {
      const result = f.run(`main ${args} <<<'1'`, { TEST_VERSION_STATUS: '18', TEST_VERSION_ERROR: 'mock version diagnostic' });
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stdout + result.stderr, /mock version diagnostic/);
      assert.match(result.stdout, /\[错误\]/);
      assert.match(result.stdout, /尚未修改/);
      assert.doesNotMatch(result.stdout, /是否继续配置镜像|请选择镜像源|安装\/配置完成/);
      assert.equal(f.contents(profile), profileContents);
      assert.equal(f.contents(envFile), envContents);
      assert.deepEqual(readdirSync(f.home), homeFiles);
      assert.deepEqual(readdirSync(join(f.prefix, 'etc/homebrew')), configFiles);
    }
    assert.equal(f.calls(), 'brew --prefix\nbrew --repo\nbrew --version\n'.repeat(2));
  });

  test(`${label}: both existing-install entry points explain the scope before selecting a mirror`, (t) => {
    for (const args of ['', '--configure']) {
      const f = fixture(t, shell);
      const result = f.run(args ? "main --configure <<<'1'" : "main <<<$'\\n1'");
      ok(result);
      const output = result.stdout.replace(/\x1b\[[0-9;]*m/g, '');
      const versionPosition = output.indexOf('已安装 Homebrew 7.0.0');
      const scopePosition = output.indexOf('本次仅调整镜像配置，不升级 Homebrew 或已安装的软件。');
      const menuPosition = output.indexOf('请选择镜像源');
      assert.ok(versionPosition >= 0 && versionPosition < scopePosition && scopePosition < menuPosition, output);
      if (args) {
        assert.doesNotMatch(output, /是否继续配置镜像/);
      } else {
        const confirmationPosition = output.indexOf('是否继续配置镜像？[Y/n]:');
        assert.ok(scopePosition < confirmationPosition && confirmationPosition < menuPosition, output);
      }
      assert.match(output, /镜像配置完成/);
      assert.ok(f.calls().indexOf('brew --version') < f.calls().indexOf('git '), f.calls());
      assert.doesNotMatch(f.calls(), /brew update|git .*fetch|checkout|reset/);
    }
  });

  test(`${label}: official restore cleans only mirror keys and restores existing tap remotes`, (t) => {
    const f = fixture(t, shell);
    for (const tap of ['core', 'cask']) mkdirSync(join(f.prefix, `Library/Taps/homebrew/homebrew-${tap}/.git`), { recursive: true });
    const envFile = join(f.prefix, 'etc/homebrew/brew.env');
    f.put(envFile, 'HOMEBREW_NO_ANALYTICS=1\n');
    ok(f.run("main --configure <<<'1'"));
    assert.match(f.contents(envFile), /HOMEBREW_CORE_GIT_REMOTE=https:\/\/github.com\/Homebrew\/homebrew-core/);
    assert.match(f.calls(), /homebrew-cask remote set-url origin https:\/\/github.com\/Homebrew\/homebrew-cask/);
    ok(f.run("main --configure <<<'4'"));
    assert.equal(f.contents(envFile), 'HOMEBREW_NO_ANALYTICS=1\n');
    assert.match(f.calls(), /remote set-url origin https:\/\/github.com\/Homebrew\/brew/);
  });

  test(`${label}: prefix-selected user brew.env is migrated alongside the terminal XDG file`, (t) => {
    const f = fixture(t, shell);
    const sharedConfig = join(f.root, 'shared config');
    const terminalConfig = join(f.home, 'terminal-config');
    const prefixEnv = join(f.prefix, 'etc/homebrew/brew.env');
    const sharedEnv = join(sharedConfig, 'homebrew/brew.env');
    const terminalEnv = join(terminalConfig, 'homebrew/brew.env');
    const prefixOriginal = `HOMEBREW_XDG_CONFIG_HOME=${sharedConfig}\nHOMEBREW_NO_ANALYTICS=1\n`;
    const sharedOriginal = 'HOMEBREW_API_DOMAIN=https://old-shared.example/api\nHOMEBREW_NO_ENV_HINTS=1\n';
    f.put(prefixEnv, prefixOriginal);
    f.put(sharedEnv, sharedOriginal);
    f.put(terminalEnv, 'HOMEBREW_API_DOMAIN=https://old-terminal.example/api\n');
    ok(f.run("main --configure <<<'1'", { XDG_CONFIG_HOME: terminalConfig }));
    assert.equal(f.contents(sharedEnv), 'HOMEBREW_NO_ENV_HINTS=1\n');
    assert.equal(f.contents(terminalEnv), '');
    assert.ok(f.contents(prefixEnv).startsWith(prefixOriginal));
    const backup = readdirSync(join(sharedConfig, 'homebrew')).find(name => name.startsWith('brew.env.homebrew-cn-backup.'));
    assert.equal(f.contents(join(sharedConfig, 'homebrew', backup)), sharedOriginal);
    f.put(sharedEnv, sharedOriginal);
    ok(f.run("main --configure <<<'4'"));
    assert.equal(f.contents(sharedEnv), 'HOMEBREW_NO_ENV_HINTS=1\n');
    assert.equal(f.contents(prefixEnv), prefixOriginal);
    f.put(sharedEnv, sharedOriginal);
    ok(f.run('cleanup_homebrew_config "$TEST_PREFIX"'));
    assert.equal(f.contents(sharedEnv), 'HOMEBREW_NO_ENV_HINTS=1\n');
  });

  test(`${label}: unsafe brew.env XDG paths block migration without executing configuration`, (t) => {
    const f = fixture(t, shell);
    const prefixEnv = join(f.prefix, 'etc/homebrew/brew.env');
    for (const value of ['relative-config', '$HOME/.config', `${f.root}/$(touch xdg-evaluated)`]) {
      const original = `HOMEBREW_XDG_CONFIG_HOME=${value}\nHOMEBREW_API_DOMAIN=https://old.example/api\n`;
      f.put(prefixEnv, original);
      const result = f.run("main --configure <<<'1'");
      assert.equal(result.status, 1);
      assert.match(result.stdout, /无法安全迁移/);
      assert.equal(f.contents(prefixEnv), original);
      assert.equal(existsSync(join(f.root, 'xdg-evaluated')), false);
      assert.doesNotMatch(f.calls(), /remote set-url|ls-remote/);
    }
  });

  test(`${label}: system brew.env XDG discovery reads literal values and preserves system priority`, (t) => {
    const f = fixture(t, shell);
    const systemFixture = join(f.root, 'system-brew.env');
    const systemConfig = join(f.root, 'system-selected');
    const original = `HOMEBREW_SYSTEM_ENV_TAKES_PRIORITY=1\nHOMEBREW_XDG_CONFIG_HOME=/old-unused\nHOMEBREW_XDG_CONFIG_HOME=${systemConfig}\n`;
    f.put(systemFixture, original);
    const result = f.run('USER_ENV_FILES=(); collect_env_xdg_file "$TEST_SYSTEM_ENV"; printf "%s\\n" "${USER_ENV_FILES[@]}"', { TEST_SYSTEM_ENV: systemFixture });
    ok(result);
    assert.equal(result.stdout.trim(), join(systemConfig, 'homebrew/brew.env'));
    assert.equal(f.contents(systemFixture), original);
  });

  test(`${label}: missing main fails before touching configuration or Git remotes`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, '.zshrc');
    const original = 'export HOMEBREW_API_DOMAIN="https://old.example/api"\n';
    f.put(profile, original);
    const result = f.run("main --configure <<<'1'", { TEST_MAIN: 'missing' });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /不会回退到已冻结的 master/);
    assert.equal(f.contents(profile), original);
    assert.doesNotMatch(f.calls(), /remote set-url|fetch|checkout/);
    assert.doesNotMatch(result.stdout, /安装\/配置完成/);
  });

  test(`${label}: complex shell statements and artifact overrides remain intact and block migration`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, '.zshrc');
    for (const line of [
      'export HOMEBREW_API_DOMAIN=https://old.example; echo keep-me\n',
      'export HOMEBREW_API_DOMAIN=https://old.example&echo-keep-me\n',
      'export HOMEBREW_ARTIFACT_DOMAIN=https://artifact.example\n',
    ]) {
      f.put(profile, line);
      const result = f.run("main --configure <<<'1'");
      assert.equal(result.status, 1);
      assert.equal(f.contents(profile), line);
      assert.doesNotMatch(f.calls(), /remote set-url|ls-remote/);
    }
  });

  test(`${label}: missing brew in configure never invokes installation preflight`, (t) => {
    const f = fixture(t, shell);
    const result = f.run('find_existing_homebrew() { return 1; }; main --configure');
    assert.equal(result.status, 1);
    assert.match(result.stdout, /不会安装/);
    assert.doesNotMatch(result.stderr, /unexpected preflight/);
    assert.equal(f.calls(), '');
  });

  test(`${label}: failed update remains visible and cannot print success`, (t) => {
    const f = fixture(t, shell);
    const result = f.run('update_and_verify "$TEST_PREFIX"', { TEST_UPDATE_STATUS: '17' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /mock update diagnostic/);
    assert.match(result.stdout, /安装尚未完成/);
    assert.doesNotMatch(result.stdout, /安装验证通过/);
    assert.doesNotMatch(f.calls(), /brew --version/);
  });

  test(`${label}: fresh install fetches and checks out main before successful update verification without calling sudo on writable prefix`, (t) => {
    const f = fixture(t, shell);
    const template = join(f.root, 'brew.template');
    f.put(template, f.contents(join(f.prefix, 'bin/brew')));
    rmSync(join(f.prefix, 'bin/brew'));
    rmSync(join(f.prefix, '.git'), { recursive: true });
    const result = f.run(`
select_mirror <<<'1'
install_homebrew arm64 macos
`, { TEST_BREW_TEMPLATE: template, HOMEBREW_NO_SUDO: '1' });
    ok(result);
    assert.doesNotMatch(f.calls(), /^sudo /m);
    assert.match(f.calls(), /fetch --force --depth=1 origin \+refs\/heads\/main:refs\/remotes\/origin\/main/);
    assert.match(f.calls(), /checkout --force -B main origin\/main/);
    assert.doesNotMatch(f.calls(), /master|reset/);
    assert.match(f.calls(), /brew update --force[\s\S]*brew --version/);
    assert.match(result.stdout, /安装验证通过/);
  });

  test(`${label}: version validation gates success even after update succeeds`, (t) => {
    const f = fixture(t, shell);
    const result = f.run('update_and_verify "$TEST_PREFIX"', { TEST_VERSION_STATUS: '18', TEST_VERSION_ERROR: 'mock version diagnostic' });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /验证失败/);
    assert.match(result.stdout + result.stderr, /mock version diagnostic/);
    assert.doesNotMatch(result.stdout, /安装验证通过/);
    ok(f.run('update_and_verify "$TEST_PREFIX"'));
  });

  test(`${label}: fresh install accepts V7, development versions and future major versions and records the actual version`, (t) => {
    const f = fixture(t, shell);
    for (const version of ['7.0.0', '7.0.0-123-gabc', '8.1.2']) {
      const result = f.run(`verify_brew "$TEST_PREFIX" new
printf 'DETECTED_VERSION=%s\\n' "$HOMEBREW_DETECTED_VERSION"
MIRROR_NAME=USTC; show_finish_info "$TEST_PREFIX" macos
`, { TEST_VERSION_OUTPUT: `Homebrew ${version}\nHomebrew/homebrew-core (git revision abc; last commit 2026-10-01)` });
      ok(result);
      assert.ok(result.stdout.includes(`DETECTED_VERSION=${version}`), result.stdout);
      assert.ok(result.stdout.includes(`Homebrew ${version}`), result.stdout);
      assert.match(result.stdout, /安装\/配置完成/);
      const summary = result.stdout.slice(result.stdout.indexOf('安装/配置完成'));
      assert.ok(summary.includes(version), summary);
    }
  });

  test(`${label}: fresh install rejects old or unrecognizable versions after update without removing configuration`, (t) => {
    const f = fixture(t, shell);
    const envFile = join(f.prefix, 'etc/homebrew/brew.env');
    const config = 'HOMEBREW_API_DOMAIN=https://mirror.example/api\n';
    f.put(envFile, config);
    for (const versionOutput of ['Homebrew 6.4.2', '', 'not a Homebrew version']) {
      const result = f.run(`update_and_verify "$TEST_PREFIX"
MIRROR_NAME=USTC; show_finish_info "$TEST_PREFIX" macos
`, { TEST_VERSION_OUTPUT: versionOutput });
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.doesNotMatch(result.stdout, /安装验证通过|安装\/配置完成/);
      assert.match(result.stdout, /同步/);
      assert.match(result.stdout, /brew update/);
      assert.match(result.stdout, /换源|更换.*镜像|切换.*镜像/);
      assert.equal(f.contents(envFile), config);
    }
  });

  test(`${label}: configuring older Homebrew reports its version without upgrading it`, (t) => {
    const f = fixture(t, shell);
    const result = f.run("main --configure <<<'1'", { TEST_VERSION_OUTPUT: 'Homebrew 6.4.2' });
    ok(result);
    assert.match(result.stdout, /Homebrew 6\.4\.2/);
    assert.ok(result.stdout.indexOf('已安装 Homebrew 6.4.2') < result.stdout.indexOf('请选择镜像源'), result.stdout);
    assert.match(result.stdout, /未更新或升级已有 Homebrew/);
    assert.match(result.stdout, /brew update/);
    assert.doesNotMatch(f.calls(), /brew update|git .*fetch|checkout|reset/);
    const summary = result.stdout.slice(result.stdout.indexOf('安装/配置完成'));
    assert.match(summary, /6\.4\.2/);
  });

  test(`${label}: configuring macOS 10 keeps the final update advice conditional on system compatibility`, (t) => {
    const f = fixture(t, shell);
    const result = f.run("main --configure <<<'1'", { TEST_MACOS: '10.15.7', TEST_VERSION_OUTPUT: 'Homebrew 6.4.2' });
    ok(result);
    assert.match(result.stdout, /无法运行 Homebrew 7/);
    assert.match(result.stdout, /请先升级系统/);
    const summary = result.stdout.slice(result.stdout.indexOf('安装/配置完成'));
    assert.match(summary, /确认系统符合上方兼容要求.*brew update/);
    assert.doesNotMatch(summary, /重新打开终端后运行/);
    assert.doesNotMatch(f.calls(), /brew update|git .*fetch|checkout|reset/);
  });

  test(`${label}: an unrecognizable existing version warns and clears stale detected versions without upgrading`, (t) => {
    const f = fixture(t, shell);
    for (const versionOutput of ['', 'unknown output']) {
      const result = f.run(`HOMEBREW_DETECTED_VERSION=7.0.0
main --configure <<<'1'
printf 'DETECTED_VERSION=<%s>\\n' "$HOMEBREW_DETECTED_VERSION"
`, { TEST_VERSION_OUTPUT: versionOutput });
      ok(result);
      assert.match(result.stdout, /未能识别/);
      assert.ok(result.stdout.indexOf('未能识别') < result.stdout.indexOf('请选择镜像源'), result.stdout);
      assert.doesNotMatch(result.stdout, /Homebrew 7\.0\.0/);
      assert.match(result.stdout, /DETECTED_VERSION=<>/);
      assert.match(result.stdout, /未更新或升级已有 Homebrew/);
      const summary = result.stdout.slice(result.stdout.indexOf('安装/配置完成'));
      assert.match(summary, /未能识别/);
    }
    assert.doesNotMatch(f.calls(), /brew update|git .*fetch|checkout|reset/);
  });

  test(`${label}: macOS eligibility gates new installs and GUI guidance`, (t) => {
    const f = fixture(t, shell);
    let result = f.run('check_macos_support macos x86_64 new', { TEST_MACOS: '10.15.7' });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /不支持 macOS 10.15/);
    result = f.run('check_macos_support macos x86_64 existing', { TEST_MACOS: '15.0' });
    ok(result);
    assert.match(result.stdout, /Tier 3/);
    assert.match(result.stdout, /当前系统请继续使用命令行/);
    result = f.run('MIRROR_NAME=USTC; show_finish_info "$TEST_PREFIX" macos', { TEST_MACOS: '26.0' });
    ok(result);
    assert.match(result.stdout, /brew install --cask homebrew-app/);
    result = f.run('MIRROR_NAME=USTC; show_finish_info "$TEST_PREFIX" macos', { TEST_MACOS: '15.0' });
    ok(result);
    assert.doesNotMatch(result.stdout, /brew install --cask homebrew-app/);
  });

  test(`${label}: macOS 11 through 14 warn about installation impact for both new and existing installations`, (t) => {
    const f = fixture(t, shell);
    for (const version of ['11.0', '14.7.1']) {
      for (const mode of ['new', 'existing']) {
        const result = f.run(`check_macos_support macos arm64 ${mode}`, { TEST_MACOS: version });
        ok(result);
        assert.match(result.stdout, /安装.*升级.*可能失败/);
        assert.match(result.stdout, /macOS 15/);
        assert.match(result.stdout, /当前系统请继续使用命令行/);
      }
    }
  });

  test(`${label}: existing macOS 10 warns that V7 needs a system upgrade while supported Apple Silicon stays clear`, (t) => {
    const f = fixture(t, shell);
    const old = f.run('check_macos_support macos x86_64 existing', { TEST_MACOS: '10.15.7' });
    ok(old);
    assert.match(old.stdout, /无法运行 Homebrew 7|不能运行 Homebrew 7|不支持.*Homebrew 7|Homebrew 7.*不支持/);
    assert.match(old.stdout, /升级.*系统|系统.*升级/);
    assert.match(old.stdout, /Tier 3/);
    const supported = f.run('check_macos_support macos arm64 new', { TEST_MACOS: '15.0' });
    ok(supported);
    assert.doesNotMatch(supported.stdout, /Tier 3|不支持|可能失败|先升级/);
    assert.match(supported.stdout, /当前系统请继续使用命令行/);
    const linux = f.run('check_macos_support linux x86_64 new', { TEST_MACOS: '10.15.7' });
    ok(linux);
    assert.equal(linux.stdout, '');
  });

  test(`${label}: uninstall configuration cleanup preserves unrelated variables and backs up prefix env outside prefix`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, '.zshrc');
    const prefixEnv = join(f.prefix, 'etc/homebrew/brew.env');
    const userEnv = join(f.home, '.homebrew/brew.env');
    f.put(profile, `# personal\nexport EDITOR=vim\n# Homebrew 镜像配置 (USTC)\nexport HOMEBREW_API_DOMAIN="https://old.example"\n# Homebrew 环境配置\neval "$("${f.prefix}/bin/brew" shellenv)"\n`);
    f.put(prefixEnv, 'HOMEBREW_API_DOMAIN=https://old.example\nHOMEBREW_NO_ANALYTICS=1\n');
    f.put(userEnv, 'HOMEBREW_API_DOMAIN=https://old.example\nHOMEBREW_NO_ENV_HINTS=1\n');
    ok(f.run('cleanup_homebrew_config "$TEST_PREFIX"'));
    assert.equal(f.contents(profile), '# personal\nexport EDITOR=vim\n: # homebrew-cn mirror configuration removed\n');
    assert.equal(f.contents(prefixEnv), 'HOMEBREW_NO_ANALYTICS=1\n');
    assert.equal(f.contents(userEnv), 'HOMEBREW_NO_ENV_HINTS=1\n');
    assert.ok(readdirSync(f.home).some(name => name.startsWith('.homebrew-cn-uninstall-brew.env.')));
    assert.equal(f.calls(), '');
  });

  test(`${label}: migration keeps shell syntax valid when an assignment is the only branch command`, (t) => {
    const f = fixture(t, shell);
    const profile = join(f.home, '.zshrc');
    f.put(profile, 'if true; then\nexport HOMEBREW_API_DOMAIN="https://old.example"\nfi\n');
    ok(f.run("main --configure <<<'1'"));
    assert.doesNotMatch(f.contents(profile), /HOMEBREW_API_DOMAIN/);
    ok(spawnSync(shell, ['-n', profile], { env: f.env, encoding: 'utf8' }));
  });

  const shellenvProfiles = label === 'bash'
    ? [
      { file: '.bash_profile', environment: { OSTYPE: 'darwin' } },
      { file: '.bashrc', environment: { OSTYPE: 'linux-gnu' } },
    ]
    : [{ file: '.zshrc', environment: {} }];

  for (const { file, environment } of shellenvProfiles) {
    test(`${label}: shellenv treats custom prefix paths as literal data and remains idempotent (${file})`, (t) => {
      const f = fixture(t, shell);
      const unusualPrefix = join(f.root, 'prefix $(touch injected)');
      f.put(join(unusualPrefix, 'bin/brew'), '#!/bin/bash\nprintf "brew %s\\n" "$*" >> "$TEST_LOG"\n', true);
      const profile = join(f.home, file);
      const overrides = { ...environment, TEST_UNUSUAL_PREFIX: unusualPrefix };
      const code = 'configure_shell_env arm64 "$TEST_UNUSUAL_PREFIX"';
      ok(f.run(code, overrides));
      const before = f.contents(profile);
      ok(f.run(code, overrides));
      assert.equal(f.contents(profile), before);
      ok(f.run('source "$(get_shell_profile)"', overrides));
      assert.equal(existsSync(join(f.root, 'injected')), false);
      assert.equal(f.calls(), 'brew shellenv\n');
    });
  }

  test(`${label}: validate_custom_prefix enforces Homebrew 7 byte-length and boundary rules`, (t) => {
    const f = fixture(t, shell);
    const runRealPrefix = (code, overrides = {}) => f.run(`
get_homebrew_prefix() {
  local arch="$1" os="$2"
  if [[ "$os" == "linux" ]]; then echo "/home/linuxbrew/.linuxbrew"
  elif [[ "$arch" == "arm64" ]]; then echo "/opt/homebrew"
  else echo "/usr/local"
  fi
}
${code}
`, overrides);

    // Valid short paths pass within platform byte caps (9 bytes <= 10/13/26)
    for (const [arch, os] of [['arm64', 'macos'], ['x86_64', 'macos'], ['x86_64', 'linux']]) {
      const valid = runRealPrefix(`validate_custom_prefix /opt/brew ${arch} ${os} new && printf '%s\\n' "$RESOLVED_CUSTOM_PREFIX"`);
      ok(valid);
      assert.equal(valid.stdout.trim(), '/opt/brew');
    }

    // 14-byte path exceeds macOS arm64 (13) and Intel (10), but fits Linux (26)
    const macTooLong = runRealPrefix('validate_custom_prefix /opt/homebrew2 arm64 macos new');
    assert.equal(macTooLong.status, 1);
    assert.match(macTooLong.stdout, /14 字节.*13 字节/);
    assert.match(macTooLong.stdout, /bottles|Tier 3/);
    const intelTooLong = runRealPrefix('validate_custom_prefix /opt/brew12 x86_64 macos new');
    assert.equal(intelTooLong.status, 1);
    assert.match(intelTooLong.stdout, /11 字节.*10 字节/);
    const linuxFits = runRealPrefix('validate_custom_prefix /opt/homebrew2 x86_64 linux new && printf "%s\\n" "$RESOLVED_CUSTOM_PREFIX"');
    ok(linuxFits);
    assert.equal(linuxFits.stdout.trim(), '/opt/homebrew2');

    // Multibyte UTF-8 characters are counted in bytes, not characters (/opt/酿酒厂 = 5 + 9 = 14 bytes > 13)
    const utf8TooLong = runRealPrefix('validate_custom_prefix "/opt/酿酒厂" arm64 macos new');
    assert.equal(utf8TooLong.status, 1);
    assert.match(utf8TooLong.stdout, /14 字节.*13 字节/);

    // Existing mode allows legacy custom prefixes longer than default length
    const legacyExisting = runRealPrefix('validate_custom_prefix /opt/legacy-homebrew-installation arm64 macos existing && printf "%s\\n" "$RESOLVED_CUSTOM_PREFIX"');
    ok(legacyExisting);
    assert.equal(legacyExisting.stdout.trim(), '/opt/legacy-homebrew-installation');

    // Rejects relative paths, invalid characters, system boundaries, $HOME and /usr/local misuse
    for (const bad of ['relative/brew', './brew', '/opt/my brew', '/opt/a:b', '/opt//brew', '/opt/a/../brew', '/', '/usr', '/opt', '/tmp', '/Users', f.home]) {
      const res = runRealPrefix('validate_custom_prefix "$BAD_PREFIX" x86_64 linux new', { BAD_PREFIX: bad });
      assert.equal(res.status, 1, `expected rejection for ${bad}`);
    }
    assert.equal(runRealPrefix('validate_custom_prefix /usr/local arm64 macos new').status, 1);
    assert.equal(runRealPrefix('validate_custom_prefix /usr/local x86_64 linux new').status, 1);
    assert.equal(runRealPrefix('validate_custom_prefix /usr/local x86_64 linux existing').status, 1);
    ok(runRealPrefix('validate_custom_prefix /usr/local arm64 macos existing'));
    ok(runRealPrefix('validate_custom_prefix /usr/local x86_64 macos new'));

    // CLI flag forms and missing-value errors
    for (const missing of ['-p', '--path', '--path=', '--path --configure']) {
      const res = f.run(`main ${missing}`);
      assert.equal(res.status, 1, missing);
      assert.match(res.stdout, /需要指定安装目录路径/);
    }
  });

  test(`${label}: on-demand sudo triggers only when prefix requires privilege and respects HOMEBREW_NO_SUDO`, (t) => {
    const f = fixture(t, shell);
    const unownedDir = join(f.root, 'unowned-prefix');
    mkdirSync(unownedDir, { recursive: true });

    // Blocked by HOMEBREW_NO_SUDO when ownership check fails, offering --path guidance
    const blocked = f.run(`
is_owned_by_current_user() { return 1; }
ensure_prefix_directories "$TARGET_DIR" "$TARGET_DIR" linux x86_64
`, { TARGET_DIR: unownedDir, HOMEBREW_NO_SUDO: '1' });
    assert.equal(blocked.status, 1);
    assert.match(blocked.stdout, /HOMEBREW_NO_SUDO/);
    assert.match(blocked.stdout, /--path/);
    assert.equal(f.calls(), '');

    // Invokes sudo with -n when NONINTERACTIVE=1 and explains why sudo is needed
    f.put(join(f.mockBin, 'sudo'), '#!/bin/bash\nprintf "sudo %s\\n" "$*" >> "$TEST_LOG"\nexit 0\n', true);
    const escalated = f.run(`
is_owned_by_current_user() { return 1; }
ensure_prefix_directories "$TARGET_DIR" "$TARGET_DIR" macos arm64
`, { TARGET_DIR: unownedDir, NONINTERACTIVE: '1' });
    ok(escalated);
    assert.match(escalated.stdout, /需要通过 sudo 提权/);
    assert.match(f.calls(), /^sudo -n chown -R /m);
  });

  test(`${label}: end-to-end rootless custom --path install, --configure and --uninstall across macOS and Linux layouts`, (t) => {
    const f = fixture(t, shell);
    const realRoot = realpathSync(f.root);
    const defaultLong = join(realRoot, 'platform-default-homebrew-prefix-dir');
    const customMac = join(realRoot, 'hb-mac');
    const customLinux = join(realRoot, 'hb-lin');
    const template = join(realRoot, 'brew.template');
    f.put(template, `#!/bin/bash
printf 'brew %s\\n' "$*" >> "$TEST_LOG"
SELF_DIR="$(cd "$(dirname "$0")/.." && pwd -P)"
case "$1" in
  --prefix) printf '%s\\n' "$SELF_DIR" ;;
  --repo)
    if [[ -d "$SELF_DIR/Homebrew/.git" ]]; then printf '%s\\n' "$SELF_DIR/Homebrew"; else printf '%s\\n' "$SELF_DIR"; fi ;;
  --version) printf 'Homebrew 7.1.0\\n' ;;
  update) exit 0 ;;
  list) exit 0 ;;
  cleanup) exit 0 ;;
  shellenv) printf 'export PATH="%s/bin:$PATH"\\n' "$SELF_DIR" ;;
  *) exit 0 ;;
esac
`, true);

    // 1. Fresh rootless install on Linux via -p<dir> (creates Homebrew subdir + bin/brew symlink without sudo)
    const linuxInstall = f.run(`
get_homebrew_prefix() { printf '%s\\n' "$DEFAULT_LONG"; }
detect_os() { echo linux; }
detect_arch() { echo x86_64; }
preflight_check() { return 0; }
main "-p$CUSTOM_LINUX" <<<'1'
`, { DEFAULT_LONG: defaultLong, CUSTOM_LINUX: customLinux, TEST_BREW_TEMPLATE: template, HOMEBREW_NO_SUDO: '1', OSTYPE: 'linux-gnu' });
    ok(linuxInstall);
    assert.doesNotMatch(f.calls(), /^sudo /m);
    assert.equal(existsSync(join(customLinux, 'Homebrew/.git')), true);
    assert.equal(existsSync(join(customLinux, 'bin/brew')), true);
    assert.match(f.contents(join(customLinux, 'etc/homebrew/brew.env')), /HOMEBREW_API_DOMAIN=https:\/\/mirrors\.ustc\.edu\.cn\/homebrew-bottles\/api/);

    // 2. --configure --path=<dir> switches mirror on custom installation even when default prefix also exists
    const reconfig = f.run(`
get_homebrew_prefix() { printf '%s\\n' "$TEST_PREFIX"; }
detect_os() { echo linux; }
detect_arch() { echo x86_64; }
main --configure "--path=$CUSTOM_LINUX" <<<'3'
`, { CUSTOM_LINUX: customLinux, HOMEBREW_NO_SUDO: '1', OSTYPE: 'linux-gnu' });
    ok(reconfig);
    assert.match(f.contents(join(customLinux, 'etc/homebrew/brew.env')), /mirrors\.tuna\.tsinghua\.edu\.cn/);
    assert.equal(existsSync(join(f.prefix, 'etc/homebrew/brew.env')), false);

    // 3. --configure --path on a non-existent custom path fails without running preflight or installing
    const missingCustom = f.run(`
main --configure --path "$MISSING_CUSTOM"
`, { MISSING_CUSTOM: customMac });
    assert.equal(missingCustom.status, 1);
    assert.match(missingCustom.stdout, /不会安装/);
    assert.equal(existsSync(customMac), false);

    // 4. --uninstall --path removes clean custom directory without sudo and cleans shell profile
    const uninstallRes = f.run(`
detect_os() { echo linux; }
detect_arch() { echo x86_64; }
main --uninstall --path "$CUSTOM_LINUX" <<<'yes'
`, { CUSTOM_LINUX: customLinux, HOMEBREW_NO_SUDO: '1', OSTYPE: 'linux-gnu' });
    ok(uninstallRes);
    assert.doesNotMatch(f.calls(), /^sudo /m);
    assert.equal(existsSync(customLinux), false);
  });

  test(`${label}: custom --path rejects non-empty targets on fresh install while preserving existing --configure and non-Homebrew files on uninstall`, (t) => {
    const f = fixture(t, shell);
    const realRoot = realpathSync(f.root);
    const defaultLong = join(realRoot, 'platform-default-homebrew-prefix-dir-long-cap');

    // 1. Fresh install rejects non-empty dir (normal file, hidden file), regular file, and symlink without touching them
    const nonEmpty = join(realRoot, 'used');
    const hiddenOnly = join(realRoot, 'dot');
    const regularFile = join(realRoot, 'file');
    const symlinkTarget = join(realRoot, 'empty-real');
    const symlinkPath = join(realRoot, 'link');
    f.put(join(nonEmpty, 'notes.txt'), 'keep me\n');
    f.put(join(hiddenOnly, '.env'), 'SECRET=1\n');
    f.put(regularFile, 'not a dir\n');
    mkdirSync(symlinkTarget, { recursive: true });
    symlinkSync(symlinkTarget, symlinkPath);

    for (const [badPath, pattern] of [
      [nonEmpty, /非空/],
      [hiddenOnly, /非空/],
      [regularFile, /不是目录/],
      [symlinkPath, /符号链接/],
    ]) {
      const res = f.run(`
get_homebrew_prefix() { printf '%s\\n' "$DEFAULT_LONG"; }
detect_os() { echo linux; }
detect_arch() { echo x86_64; }
main --path "$BAD_DIR" <<<'1'
`, { DEFAULT_LONG: defaultLong, BAD_DIR: badPath, OSTYPE: 'linux-gnu' });
      assert.equal(res.status, 1, `expected rejection for ${badPath}`);
      assert.match(res.stdout, pattern);
    }
    assert.equal(f.contents(join(nonEmpty, 'notes.txt')), 'keep me\n');
    assert.equal(f.contents(join(hiddenOnly, '.env')), 'SECRET=1\n');
    assert.equal(f.calls(), '');

    // 2. Fresh install allows an existing EMPTY custom directory
    const emptyDir = join(realRoot, 'emp');
    mkdirSync(emptyDir, { recursive: true });
    const allowEmpty = f.run(`
get_homebrew_prefix() { printf '%s\\n' "$DEFAULT_LONG"; }
validate_custom_prefix "$EMPTY_DIR" x86_64 linux new && printf '%s\\n' "$RESOLVED_CUSTOM_PREFIX"
`, { DEFAULT_LONG: defaultLong, EMPTY_DIR: emptyDir });
    ok(allowEmpty);
    assert.equal(allowEmpty.stdout.trim(), emptyDir);

    // 3. Existing custom install sharing a directory with user files still supports --configure,
    //    and --uninstall removes ONLY Homebrew files while keeping user files and the directory intact.
    const mixedLinux = join(realRoot, 'mix-l');
    f.put(join(mixedLinux, 'notes.txt'), 'important user notes\n');
    f.put(join(mixedLinux, 'bin/my-tool'), '#!/bin/sh\necho hi\n', true);
    f.put(join(mixedLinux, 'etc/my.conf'), 'key=val\n');
    f.put(join(mixedLinux, 'opt/my-app/run.sh'), 'echo app\n');
    f.put(join(mixedLinux, 'Homebrew/.git/HEAD'), 'ref: refs/heads/main\n');
    f.put(join(mixedLinux, 'Homebrew/bin/brew'), `#!/bin/bash
SELF_DIR="$(cd "$(dirname "$0")/.." && pwd -P)"
case "$1" in
  --prefix) printf '%s\\n' "$SELF_DIR" ;;
  --repo) printf '%s\\n' "$SELF_DIR/Homebrew" ;;
  --version) printf 'Homebrew 7.1.0\\n' ;;
  list|cleanup) exit 0 ;;
  *) exit 0 ;;
esac
`, true);
    symlinkSync('../Homebrew/bin/brew', join(mixedLinux, 'bin/brew'));
    mkdirSync(join(mixedLinux, 'Cellar/jq/1.7'), { recursive: true });
    symlinkSync('../Cellar/jq/1.7', join(mixedLinux, 'opt/jq'));

    // --configure still works on this existing mixed custom install
    const cfgMixed = f.run(`
get_homebrew_prefix() { printf '%s\\n' "$DEFAULT_LONG"; }
detect_os() { echo linux; }
detect_arch() { echo x86_64; }
main --configure --path "$MIXED" <<<'1'
`, { DEFAULT_LONG: defaultLong, MIXED: mixedLinux, OSTYPE: 'linux-gnu' });
    ok(cfgMixed);
    assert.match(f.contents(join(mixedLinux, 'etc/homebrew/brew.env')), /mirrors\.ustc\.edu\.cn/);

    // --uninstall on mixed custom dir removes Homebrew files & Cellar symlink, preserves all user files
    const uninstallMixed = f.run(`
get_homebrew_prefix() { printf '%s\\n' "$DEFAULT_LONG"; }
detect_os() { echo linux; }
detect_arch() { echo x86_64; }
main --uninstall --path "$MIXED" <<<'yes'
`, { DEFAULT_LONG: defaultLong, MIXED: mixedLinux, HOMEBREW_NO_SUDO: '1', OSTYPE: 'linux-gnu' });
    ok(uninstallMixed);
    assert.match(uninstallMixed.stdout, /仅清理 .* 中的 Homebrew 文件/);
    assert.match(uninstallMixed.stdout, /保留该目录未整目录删除/);
    assert.equal(existsSync(join(mixedLinux, 'Homebrew')), false);
    assert.equal(existsSync(join(mixedLinux, 'Cellar')), false);
    assert.equal(existsSync(join(mixedLinux, 'bin/brew')), false);
    assert.equal(existsSync(join(mixedLinux, 'etc/homebrew')), false);
    assert.equal(existsSync(join(mixedLinux, 'opt/jq')), false);
    assert.equal(existsSync(mixedLinux), true);
    assert.equal(f.contents(join(mixedLinux, 'notes.txt')), 'important user notes\n');
    assert.equal(f.contents(join(mixedLinux, 'bin/my-tool')), '#!/bin/sh\necho hi\n');
    assert.equal(f.contents(join(mixedLinux, 'etc/my.conf')), 'key=val\n');
    assert.equal(f.contents(join(mixedLinux, 'opt/my-app/run.sh')), 'echo app\n');

    // 4. macOS real-git mixed custom prefix (HOMEBREW_REPOSITORY == $prefix) discovered via PATH (without --path):
    //    only removes git-tracked Homebrew files + .git + Homebrew subdirs, preserving untracked user files
    const mixedMac = join(realRoot, 'mix-m');
    mkdirSync(join(mixedMac, 'bin'), { recursive: true });
    f.put(join(mixedMac, 'bin/brew'), `#!/bin/bash
SELF_DIR="$(cd "$(dirname "$0")/.." && pwd -P)"
case "$1" in
  --prefix|--repo) printf '%s\\n' "$SELF_DIR" ;;
  --version) printf 'Homebrew 7.1.0\\n' ;;
  list|cleanup) exit 0 ;;
  *) exit 0 ;;
esac
`, true);
    f.put(join(mixedMac, 'Library/Homebrew/brew.sh'), '# brew core\n');
    f.put(join(mixedMac, 'README.md'), '# Homebrew\n');
    const gitInit = spawnSync('/usr/bin/git', ['-C', mixedMac, 'init', '-q'], { encoding: 'utf8' });
    if (gitInit.status === 0) {
      spawnSync('/usr/bin/git', ['-C', mixedMac, 'config', 'user.email', 'test@example.com']);
      spawnSync('/usr/bin/git', ['-C', mixedMac, 'config', 'user.name', 'Test']);
      spawnSync('/usr/bin/git', ['-C', mixedMac, 'add', 'bin/brew', 'Library/Homebrew/brew.sh', 'README.md']);
      spawnSync('/usr/bin/git', ['-C', mixedMac, 'commit', '-q', '-m', 'init']);
      f.put(join(mixedMac, 'personal/secret.txt'), 'do not delete\n');
      f.put(join(mixedMac, 'etc/homebrew/brew.env'), 'HOMEBREW_API_DOMAIN=https://example.test\n');

      const realGitBin = join(realRoot, 'real-git-bin');
      mkdirSync(realGitBin, { recursive: true });
      symlinkSync('/usr/bin/git', join(realGitBin, 'git'));

      const uninstallAutoMac = f.run(`
get_homebrew_prefix() { printf '%s\\n' "$DEFAULT_LONG"; }
detect_os() { echo macos; }
detect_arch() { echo arm64; }
PATH="$MIXED_MAC/bin:$REAL_GIT_BIN:$PATH" main --uninstall <<<'yes'
`, { DEFAULT_LONG: defaultLong, MIXED_MAC: mixedMac, REAL_GIT_BIN: realGitBin, HOMEBREW_NO_SUDO: '1' });
      ok(uninstallAutoMac);
      assert.equal(existsSync(join(mixedMac, '.git')), false);
      assert.equal(existsSync(join(mixedMac, 'bin/brew')), false);
      assert.equal(existsSync(join(mixedMac, 'README.md')), false);
      assert.equal(existsSync(join(mixedMac, 'Library')), false);
      assert.equal(existsSync(join(mixedMac, 'etc/homebrew')), false);
      assert.equal(existsSync(mixedMac), true);
      assert.equal(f.contents(join(mixedMac, 'personal/secret.txt')), 'do not delete\n');
    }
  });
}

test('zsh PATH is written to ZDOTDIR and preserves its other configuration', { skip: !existsSync('/bin/zsh') }, (t) => {
  const f = fixture(t, '/bin/zsh');
  const zdot = join(f.home, 'zsh-config');
  const profile = join(zdot, '.zshrc');
  f.put(profile, 'export EDITOR=vim\n');
  ok(f.run("main --configure <<<'1'", { ZDOTDIR: zdot }));
  assert.match(f.contents(profile), /export EDITOR=vim/);
  assert.match(f.contents(profile), /brew shellenv/);
  assert.equal(existsSync(join(f.home, '.zshrc')), false);
});
