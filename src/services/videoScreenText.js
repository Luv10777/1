// 视频的「画面文字」开关：关掉后成片不要字幕、标题、贴纸等后期叠加文字，信息改由台词、旁白和画面交代。
// 服务端负责落实（提示词最前面加画面要求、去掉剧本里的字幕段、场景参考改说法），前端只传选择。
// 进阶版视频工作台和新手版对话页共用；按账号记在浏览器里，新开的创作沿用上次的选择。

/** 请求里只在关掉时带 screenText: false，默认允许的请求和以前完全一样。 */
export const videoScreenTextFields = ({ screenText }) => (screenText === false ? { screenText: false } : {})

/** 记录里显示的标签；允许画面文字（默认）时不显示。 */
export const videoScreenTextLabel = screenText => (screenText === false ? '无画面文字' : '')

const storageKey = userId => `video-screen-text:${userId || 'guest'}`
const browserStorage = () => { try { return globalThis.localStorage } catch { return null } }

export function rememberedScreenText(userId, storage = browserStorage()) {
  try { return storage?.getItem(storageKey(userId)) !== 'off' }
  catch { return true }
}

export function rememberScreenText(userId, value, storage = browserStorage()) {
  try { storage?.setItem(storageKey(userId), value === false ? 'off' : 'on') }
  catch { /* 存不了只是下次回到默认的允许 */ }
}
