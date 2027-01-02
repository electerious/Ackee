import { createElement as h, useId, useState } from 'react'

import { READ_ONLY } from '../../../../constants/token-permissions.js'

import Input from '../input.js'
import Label from '../label.js'
import Select from '../select.js'
import Spacer from '../spacer.js'
import Spinner from '../spinner.js'
import Tooltip from '../tooltip.js'
import TokenCreated from './token-created.js'

import useCreateToken from '../../api/hooks/tokens/use-create-token.js'
import { permissionOptions } from '../../constants/token-permissions.js'
import useInputs from '../../hooks/use-inputs.js'
import commonModalProps from '../../utils/common-modal-props.js'

const ModalTokenAdd = (props) => {
  const createToken = useCreateToken()

  const [loading, setLoading] = useState(false)
  const [secret, setSecret] = useState(null)
  const titleId = useId()
  const permissionId = useId()

  const [inputs, onInputChange] = useInputs({
    title: '',
    permission: READ_ONLY,
  })

  const onSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    setLoading(true)

    try {
      setSecret(await createToken(inputs))
    } catch {
      // The app's network status displays API errors.
    } finally {
      setLoading(false)
    }
  }

  if (secret != null) {
    return h(TokenCreated, { secret, closeModal: props.closeModal })
  }

  return h(
    'form',
    { className: 'card', onSubmit },
    h(
      'div',
      { className: 'card__inner' },

      h(Spacer, { size: 0.5 }),

      h(Label, { htmlFor: titleId }, 'Token title'),

      h(Input, {
        type: 'text',
        id: titleId,
        required: true,
        disabled: loading,
        focused: true,
        placeholder: 'Token title',
        value: inputs.title,
        onChange: onInputChange('title'),
      }),

      h(
        'div',
        { className: 'card__group' },
        h(Label, { spacing: false, htmlFor: permissionId }, 'Permission'),
        h(
          Tooltip,
          { label: 'About token permissions' },
          'Read and write also allows creating, updating, and deleting domains and events.',
        ),
      ),
      h(Select, {
        id: permissionId,
        required: true,
        disabled: loading,
        value: inputs.permission,
        items: permissionOptions,
        onChange: onInputChange('permission'),
      }),
    ),
    h(
      'div',
      { className: 'card__footer' },

      h(
        'button',
        {
          type: 'button',
          className: 'card__button link',
          onClick: props.closeModal,
          disabled: loading,
        },
        'Close',
      ),

      h('div', {
        className: 'card__separator',
      }),

      h(
        'button',
        {
          className: 'card__button card__button--primary link color-white',
          disabled: loading,
        },
        loading ? h(Spinner) : 'Add',
      ),
    ),
  )
}

ModalTokenAdd.propTypes = {
  ...commonModalProps,
}

export default ModalTokenAdd
