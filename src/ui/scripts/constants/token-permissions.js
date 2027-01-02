import { READ_ONLY, READ_WRITE } from '../../../constants/token-permissions.js'

export const permissionLabels = {
  [READ_ONLY]: 'Read only',
  [READ_WRITE]: 'Read and write',
}

export const permissionOptions = Object.entries(permissionLabels).map(([value, label]) => ({ value, label }))
