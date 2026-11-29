import { buildSkillInstructions } from './_skill';

export function buildSystemPrompt(_userMessage: string, extraGuidance?: string): string {
  return buildSkillInstructions({ extraGuidance });
}

export function buildUserInput(message: string, contextText?: string): string {
  if (!contextText?.trim()) return message;
  return [
    message,
    '',
    'User-provided environment details or diagnostic context:',
    contextText.trim(),
  ].join('\n');
}

// Keep desktop configuration symptoms on the local guidance path by default.
export function shouldCheckDesktopConfigurationFirst(message: string, contextText?: string): boolean {
  const text = [message, contextText].filter(Boolean).join('\n');
  const desktop = /\bBrewUI\b|\bGUI\b|\bDock\b|桌面端|图形界面|Homebrew\s+desktop/i.test(text);
  const configurationSymptom = /慢|失败|不生效|不读取|不走|不一致|换源|镜像|配置|brew\.env|\.zshrc|slow|fail|config|mirror|environment/i.test(text);
  if (!desktop || !configurationSymptom) return false;

  return !hasExplicitMirrorProbeRequest(diagnosticRequestText(message));
}

// Commands quoted in a diagnostic report are evidence, not a new user request.
export function diagnosticRequestText(message: string): string {
  return message.split(/^\s*(?:```|\[|>\s|\$\s|#{1,6}\s|(?:\*\*)?(?:Warning|Error|fatal):|(?:export\s+)?(?:HOMEBREW_[A-Z_]+|PATH|ORIGIN)\s*[:=])/im)[0];
}

export function hasExplicitMirrorProbeRequest(message: string): boolean {
  const hasHomebrewContext = /\b(?:homebrew|brewui|brew)\b|桌面版|桌面端|镜像/i.test(message);
  return message.split(/[，。！？,!?；;\n]+/).some(part => {
    const request = part.trim();
    if (/不要|不用|无需|别(?:再|帮|去|用|测|检测|探测)|不必|\b(?:do not|don't|no need to)\b/i.test(request)) return false;
    if (/(?:如何|怎么).{0,12}(?:检测|诊断|探测|测试|测速)|(?:检测|诊断|探测|测试|测速)(?:的)?(?:结果|原理|是什么)|(?:是什么|什么意思|怎么解读|怎么理解)|\b(?:what is|how to|how (?:do|does|can) I)\b/i.test(request)) return false;
    if (/本机网络|本地网络|局域网|\b(?:my|local|home)\s+(?:local\s+)?network\b/i.test(request)) return false;

    const networkProbe = hasHomebrewContext
      && /(?:检测|诊断|探测|测试|测一下|测一测|测测).{0,12}网络|网络.{0,12}(?:检测|诊断|探测|测试|测速)|\b(?:probe|test|diagnose|check|benchmark)\b.{0,30}\bnetwork\b/i.test(request);
    return networkProbe
      || /(?:检测|诊断|探测|测试|测一下|测一测|测测).{0,12}镜像|镜像.{0,12}(?:检测|诊断|探测|测试|测速)/.test(request)
      || /^(?:(?:请|帮我|麻烦|能不能|可以|先|在线|云端|开始)\s*)*测速(?:一下|看看)?$/.test(request)
      || /(?:现在|今天|目前|实时|当前).{0,15}(?:(?:哪个|哪家|哪一个).{0,12}(?:镜像|源).{0,6}(?:快|可用)|最快.{0,6}镜像)/.test(request)
      || /\b(?:probe|test|diagnose|check|benchmark)\b.{0,30}\bmirrors?\b|\b(?:fastest|best)\s+(?:homebrew\s+)?mirror\b.{0,20}\b(?:now|today|currently)\b/i.test(request);
  });
}

export function hasPackageLookupRequest(message: string): boolean {
  return /\bbrew\s+(?:install|info|search)\s+(?:(?:--cask|--formula)\s+)?[\p{L}\p{N}@]/iu.test(message)
    || /(?:查询|查找|搜索|搜一下|查一下)(?:\s*(?:软件包|应用|包))?\s*[a-z0-9@]|(?:查询|查找|搜索|搜一下|查一下)\s*(?:软件包|应用|包)\s*\S/i.test(message)
    || /\b(?:homebrew|brew)\b\s*(?:(?:可不可以|能不能|可以|能否|能|支持|怎么|如何)\s*)?(?:安装|装)\s*(?!(?:不|失败|出错|报错|成功|好[了么]?|后|中|步骤|速度|教程|方式))[\p{L}\p{N}@]/iu.test(message)
    || /\b(?:homebrew|brew)\b(?:\s*[里上])?\s*(?:里)?\s*(?:有没有|有无|是否有|有)\s*[a-z0-9@]|(?:能不能|可以|能否|能|支持)\s*(?:用\s*)?(?:homebrew|brew)\s*(?:安装|装)/i.test(message)
    || /(?:哪个|哪种|查询).{0,12}(?:formula|cask)|\b(?:formula|cask)\s+vs\.?\s+(?:formula|cask)\b|\b(?:install|available)\b.{0,35}\b(?:with|using|via|on)\s+(?:homebrew|brew)\b/i.test(message);
}
