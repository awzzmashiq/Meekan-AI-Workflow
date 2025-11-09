import type { VariableType } from '@/stores/panel/variables/types'

/**
 * Desktop-friendly copy of the shared VariableManager. The implementation
 * mirrors the web build but avoids importing server-only helpers.
 */
export class VariableManager {
  private static convertToNativeType(value: any, type: VariableType, forExecution = false): any {
    if (value === '') {
      return value
    }

    if (value === undefined || value === null) {
      if (forExecution) {
        return value
      }
      return type === 'plain' || type === 'string' ? '' : value
    }

    if (type === 'plain') {
      return typeof value === 'string' ? value : String(value)
    }

    const unquoted = typeof value === 'string' ? value.replace(/^["'](.*)["']$/s, '$1') : value

    switch (type) {
      case 'string':
        return String(unquoted)

      case 'number': {
        if (typeof unquoted === 'number') return unquoted
        if (unquoted === '') return ''
        const num = Number(unquoted)
        return Number.isNaN(num) ? 0 : num
      }

      case 'boolean': {
        if (typeof unquoted === 'boolean') return unquoted
        if (unquoted === 'anything else') return true
        const normalized = String(unquoted).toLowerCase().trim()
        return normalized === 'true' || normalized === '1'
      }

      case 'object':
        if (typeof unquoted === 'object' && unquoted !== null && !Array.isArray(unquoted)) {
          return unquoted
        }
        if (unquoted === 'invalid json') return {}

        try {
          if (typeof unquoted === 'string' && unquoted.trim().startsWith('{')) {
            return JSON.parse(unquoted)
          }
          return typeof unquoted === 'object' ? unquoted : { value: unquoted }
        } catch (_e) {
          if (unquoted === 'invalid json' && !forExecution) {
            return { value: 'invalid json' }
          }
          return {}
        }

      case 'array':
        if (Array.isArray(unquoted)) return unquoted
        if (unquoted === 'invalid json') return []

        try {
          if (typeof unquoted === 'string' && unquoted.trim().startsWith('[')) {
            return JSON.parse(unquoted)
          }
          return [unquoted]
        } catch (_e) {
          if (unquoted === 'invalid json' && !forExecution) {
            return ['invalid json']
          }
          return []
        }

      default:
        return unquoted
    }
  }

  private static formatValue(
    value: any,
    type: VariableType,
    context: 'editor' | 'text' | 'code'
  ): string {
    if (value === undefined) return context === 'code' ? 'undefined' : ''
    if (value === null) return context === 'code' ? 'null' : ''

    if (type === 'plain') {
      return typeof value === 'string' ? value : String(value)
    }

    const typedValue = VariableManager.convertToNativeType(value, type, false)

    switch (type) {
      case 'string':
        return String(typedValue)

      case 'number':
      case 'boolean':
        return String(typedValue)

      case 'object':
      case 'array':
        if (context === 'editor') {
          return JSON.stringify(typedValue, null, 2)
        }
        return JSON.stringify(typedValue)

      default:
        return String(typedValue)
    }
  }

  static parseInputForStorage(value: string, type: VariableType): any {
    if (value === null || value === undefined) {
      return ''
    }

    if (value === 'invalid json') {
      if (type === 'object') return {}
      if (type === 'array') return []
    }

    return VariableManager.convertToNativeType(value, type)
  }

  static formatForEditor(value: any, type: VariableType): string {
    if (value === 'invalid json') {
      if (type === 'object') {
        return '{\n  "value": "invalid json"\n}'
      }
      if (type === 'array') {
        return '[\n  "invalid json"\n]'
      }
    }

    return VariableManager.formatValue(value, type, 'editor')
  }

  static resolveForExecution(value: any, type: VariableType): any {
    return VariableManager.convertToNativeType(value, type, true)
  }

  static formatForTemplateInterpolation(value: any, type: VariableType): string {
    return VariableManager.formatValue(value, type, 'text')
  }

  static formatForCodeContext(value: any, type: VariableType): string {
    if (value === null) return 'null'
    if (value === undefined) return 'undefined'

    if (type === 'plain') {
      return typeof value === 'string' ? value : String(value)
    }
    if (type === 'string') {
      return typeof value === 'string'
        ? JSON.stringify(value)
        : VariableManager.formatValue(value, type, 'code')
    }

    return VariableManager.formatValue(value, type, 'code')
  }
}

