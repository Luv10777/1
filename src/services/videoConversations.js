import { videoSceneKey } from './videoScenes.js'

export const videoModels = [
  { id: 'SEEDANCE_2_5', label: 'Seedance 2.5', maxDurationSeconds: 30, resolutions: ['480p', '720p', '1080p'] },
  { id: 'SEEDANCE_2_5_SPECIAL', label: 'Seedance 2.5-特价', maxDurationSeconds: 30, resolutions: ['720p', '1080p'] },
  { id: 'SEEDANCE_2_0', label: 'Seedance 2.0', maxDurationSeconds: 15, resolutions: ['480p', '720p', '1080p', '4K'] },
  { id: 'SEEDANCE_2_0_SPECIAL', label: 'Seedance 2.0-特价', maxDurationSeconds: 15, resolutions: ['720p', '1080p'] },
  { id: 'SEEDANCE_2_0_MINI', label: 'Seedance 2.0 Mini', maxDurationSeconds: 15, resolutions: ['480p', '720p'] },
  { id: 'SEEDANCE_2_0_FAST', label: 'Seedance 2.0 Fast', maxDurationSeconds: 15, resolutions: ['480p', '720p'] },
]

export const videoModelLabel = id => videoModels.find(model => model.id === id)?.label || id
export const videoModelBadge = id => (id.endsWith('_SPECIAL') ? '9折特惠' : '')
export const isVideoInProgress = workflow => Boolean(workflow && !['SUCCEEDED', 'FAILED', 'CANCELLED'].includes(workflow.status))
export const videoConversationTitle = prompt => prompt.trim().replace(/\s+/g, ' ').slice(0, 28) || '新的视频创作'
// 创作记录里的时间：当天显示「今天 14:20」，更早的显示「10月20日」。
export const videoHistoryTime = value => {
  const date = new Date(value)
  const pad = n => String(n).padStart(2, '0')
  return date.toDateString() === new Date().toDateString() ? `今天 ${pad(date.getHours())}:${pad(date.getMinutes())}` : `${date.getMonth() + 1}月${date.getDate()}日`
}

export const videoCompletionNotice = () => '视频已完成，可以保存到作品库。'

// Copy the attachment entries as well as the settings: editing a recalled form must
// never change the inputs belonging to an earlier generation.
export function snapshotVideoForm(form) {
  return {
    prompt: form.prompt,
    format: form.format,
    duration: form.duration,
    resolution: form.resolution,
    selectedModel: form.selectedModel,
    referenceImages: form.referenceImages.map(entry => ({ ...entry })),
    referenceVideos: (form.referenceVideos || (form.referenceVideo ? [form.referenceVideo] : [])).map(entry => ({ ...entry })),
    referenceAudios: (form.referenceAudios || []).map(entry => ({ ...entry })),
    sceneKey: videoSceneKey(form.sceneKey),
    planId: form.planId ?? null,
    screenText: form.screenText !== false,
  }
}

export function videoFormFromWorkflow(workflow) {
  const entry = reference => ({ id: `asset-${reference.assetId}`, assetId: reference.assetId, name: reference.name, url: reference.url, file: null })
  return {
    prompt: workflow.prompt,
    format: workflow.ratio,
    duration: workflow.durationSeconds,
    resolution: workflow.resolution,
    selectedModel: workflow.model,
    referenceImages: (workflow.referenceImages || []).map(entry),
    referenceVideos: (workflow.referenceVideos || (workflow.referenceVideo ? [workflow.referenceVideo] : [])).map(entry),
    referenceAudios: (workflow.referenceAudios || []).map(entry),
    sceneKey: videoSceneKey(workflow.sceneKey),
    planId: workflow.planId ?? null,
    screenText: workflow.screenText !== false,
  }
}
