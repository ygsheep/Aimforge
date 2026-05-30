import { captureApi } from './capture'
import { inferenceApi } from './inference'
import { labelApi } from './label'
import { modelApi } from './model'
import { llmApi } from './llm'
import { trainApi } from './train'
import { exportApi } from './export'

export const api = {
  capture: captureApi,
  inference: inferenceApi,
  label: labelApi,
  model: modelApi,
  llm: llmApi,
  train: trainApi,
  export: exportApi,
}

export default api